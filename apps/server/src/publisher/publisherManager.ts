import crypto from "node:crypto";
import path from "node:path";
import type { SQLRecord } from "node:sqlite";
import {
  BRIDGE_PROVIDER_CAPABILITIES,
  ContentLanguage,
  ContentTone,
  getProjectDuration,
  JobLogEntry,
  PostVisibility,
  Project,
  PublishJobState,
  QueueJobView,
  ScheduledPostRecord,
  SocialPlatform,
} from "@storia/schema";
import type { ExportManager } from "../exporter.js";
import { redactSecrets } from "../secretVault.js";
import type { ProjectStorage } from "../storage.js";
import { OAuthManager } from "./accountsService.js";
import { PublishProvider } from "./adapters/registry.js";
import { AdapterError } from "./adapters/types.js";
import { AnalyticsService } from "./analyticsService.js";
import { PublishBridgeService } from "./bridgeService.js";
import { PublisherDatabase, safeJsonParse } from "./db.js";
import { ExportTemplateService } from "./exportTemplates.js";
import { MetadataGeneratorService } from "./metadataGenerator.js";
import { buildPostDedupeKey, rowToScheduledPost, SmartSchedulerService } from "./smartScheduler.js";

export interface PublisherEvent {
  type:
    | "publisher.account.updated"
    | "publisher.job.updated"
    | "publisher.calendar.updated"
    | "publisher.analytics.synced";
  payload: Record<string, unknown>;
}

interface MediaStageTokenEntry {
  artifactFilePath: string;
  expiresAtMs: number;
}

function rowToQueueJob(row: SQLRecord): QueueJobView {
  return {
    id: String(row.id),
    scheduledPostId: String(row.scheduled_post_id),
    projectId: String(row.project_id ?? ""),
    projectName: String(row.project_name ?? row.project_id ?? ""),
    accountId: String(row.account_id),
    accountDisplayName: String(row.account_display_name ?? ""),
    platform: String(row.platform) as SocialPlatform,
    state: String(row.state) as PublishJobState,
    priority: Number(row.priority ?? 50),
    idempotencyKey: String(row.idempotency_key),
    runAfter: String(row.run_after),
    attempt: Number(row.attempt ?? 0),
    maxAttempts: Number(row.max_attempts ?? 5),
    progressPct: Number(row.progress_pct ?? 0),
    stage: String(row.stage ?? "queued"),
    lastErrorCode: typeof row.last_error_code === "string" ? row.last_error_code : null,
    lastErrorMessage: typeof row.last_error_message === "string" ? row.last_error_message : null,
    rateLimitResetAt: typeof row.rate_limit_reset_at === "string" ? row.rate_limit_reset_at : null,
    externalUrl: typeof row.external_url === "string" ? row.external_url : null,
    title: String(row.post_title ?? ""),
    startedAt: typeof row.started_at === "string" ? row.started_at : null,
    completedAt: typeof row.completed_at === "string" ? row.completed_at : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export class PublisherManager {
  readonly db: PublisherDatabase;
  readonly provider: PublishProvider;
  readonly accounts: OAuthManager;
  readonly bridges: PublishBridgeService;
  readonly metadata: MetadataGeneratorService;
  readonly exportTemplates: ExportTemplateService;
  readonly scheduler: SmartSchedulerService;
  readonly analytics: AnalyticsService;

  private readonly workerId = `wrk_${crypto.randomBytes(4).toString("hex")}`;
  private readonly mediaStageTokens = new Map<string, MediaStageTokenEntry>();
  private readonly activeJobIds = new Set<string>();
  private readonly canceledJobIds = new Set<string>();
  private readonly activeJobExportIds = new Map<string, string>();
  private tickTimer: NodeJS.Timeout | null = null;
  private analyticsTimer: NodeJS.Timeout | null = null;
  private tokenRefreshTimer: NodeJS.Timeout | null = null;
  private tokenRefreshStartupTimer: NodeJS.Timeout | null = null;
  private activeExecutions = 0;
  private readonly maxConcurrentUploads = 2;

  constructor(
    private readonly opts: {
      dbPath?: string;
      storage: ProjectStorage;
      exportManager: ExportManager;
      getPublicTunnelOrigin?: () => string | null;
      onEvent?: (evt: PublisherEvent) => void;
      startBackgroundTimers?: boolean;
      bridgeFetchImpl?: typeof fetch;
      oauthFetchImpl?: typeof fetch;
    },
  ) {
    this.db = new PublisherDatabase(opts.dbPath);
    this.provider = new PublishProvider();
    this.accounts = new OAuthManager(this.db, this.provider, opts.oauthFetchImpl);
    this.bridges = new PublishBridgeService(this.db, this.accounts, {
      fetchImpl: opts.bridgeFetchImpl,
    });
    this.accounts.setBridgeValidator((secrets) => this.bridges.validateBridgeAccount(secrets));
    this.metadata = new MetadataGeneratorService(this.db);
    this.exportTemplates = new ExportTemplateService(this.db, opts.exportManager);
    this.scheduler = new SmartSchedulerService(this.db, this.accounts, this.metadata);
    this.analytics = new AnalyticsService(this.db, this.accounts, this.provider);

    this.recoverStaleLeases();

    if (opts.startBackgroundTimers !== false) {
      this.start();
    }
  }

  start(): void {
    if (!this.tickTimer) {
      this.tickTimer = setInterval(() => {
        void this.processDueJobs().catch(() => {});
      }, 3000);
      this.tickTimer.unref?.();
    }
    if (!this.analyticsTimer) {
      this.analyticsTimer = setInterval(() => {
        void this.analytics
          .syncAll(false)
          .then((r) => {
            if (r.synced > 0) {
              this.emit({ type: "publisher.analytics.synced", payload: r });
            }
          })
          .catch(() => {});
      }, 60_000);
      this.analyticsTimer.unref?.();
    }
    const runTokenRefreshSweep = () => {
      void this.accounts
        .refreshExpiringAccounts()
        .then((r) => {
          for (const accountId of r.refreshedAccountIds) {
            this.emit({
              type: "publisher.account.updated",
              payload: { accountId, status: "connected", reason: "auto_refreshed" },
            });
          }
        })
        .catch(() => {});
    };
    if (!this.tokenRefreshStartupTimer) {
      this.tokenRefreshStartupTimer = setTimeout(() => {
        this.tokenRefreshStartupTimer = null;
        runTokenRefreshSweep();
      }, 5_000);
      this.tokenRefreshStartupTimer.unref?.();
    }
    if (!this.tokenRefreshTimer) {
      // 10-minute sweep paired with the 15-minute standard lead window (and 7-day Meta window)
      // keeps short-lived native OAuth tokens (YouTube 1h, X 2h, TikTok 24h) and Meta 60-day tokens fresh even while idle in the tray.
      this.tokenRefreshTimer = setInterval(runTokenRefreshSweep, 10 * 60_000);
      this.tokenRefreshTimer.unref?.();
    }
  }

  stop(): void {
    if (this.tickTimer) {
      clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
    if (this.analyticsTimer) {
      clearInterval(this.analyticsTimer);
      this.analyticsTimer = null;
    }
    if (this.tokenRefreshStartupTimer) {
      clearTimeout(this.tokenRefreshStartupTimer);
      this.tokenRefreshStartupTimer = null;
    }
    if (this.tokenRefreshTimer) {
      clearInterval(this.tokenRefreshTimer);
      this.tokenRefreshTimer = null;
    }
    this.db.close();
  }

  emit(evt: PublisherEvent): void {
    try {
      this.opts.onEvent?.(evt);
    } catch {
      // Ignore listener failure
    }
  }

  /**
   * Resolves a temporary signed media-stage file path (used by Meta/Instagram Graph API
   * when pulling a local rendered MP4 over Storia's active Cloudflare Tunnel).
   */
  resolveMediaStageToken(rawToken: string): string | null {
    const token = rawToken.replace(/\.mp4$/i, "");
    const now = Date.now();
    for (const [k, v] of this.mediaStageTokens.entries()) {
      if (v.expiresAtMs <= now) this.mediaStageTokens.delete(k);
    }
    const entry = this.mediaStageTokens.get(token);
    if (!entry || entry.expiresAtMs <= now) return null;
    return entry.artifactFilePath;
  }

  private createMediaStageUrl(filePath: string): string | null {
    const publicOrigin = this.opts.getPublicTunnelOrigin?.();
    if (!publicOrigin || !publicOrigin.startsWith("https://")) return null;
    const token = crypto.randomBytes(24).toString("base64url");
    this.mediaStageTokens.set(token, {
      artifactFilePath: filePath,
      expiresAtMs: Date.now() + 15 * 60 * 1000,
    });
    return `${publicOrigin.replace(/\/+$/, "")}/api/publisher/media-stage/${token}.mp4`;
  }

  /**
   * Automatically detects when a project transitions to `status = "completed"`.
   * Generates platform metadata and adds configured target accounts to the publishing queue.
   */
  async onProjectStatusTransition(prevStatus: string | undefined, project: Project): Promise<{
    triggered: boolean;
    createdPosts: ScheduledPostRecord[];
  }> {
    if (project.status !== "completed" || prevStatus === "completed") {
      return { triggered: false, createdPosts: [] };
    }
    if (!project.autoPublish?.enabled) {
      return { triggered: false, createdPosts: [] };
    }

    const connected = this.accounts.listAccounts();
    const targetIds =
      project.autoPublish.targetAccountIds.length > 0
        ? project.autoPublish.targetAccountIds
        : connected.map((a) => a.id);
    if (targetIds.length === 0) {
      return { triggered: false, createdPosts: [] };
    }

    const mode = project.autoPublish.scheduleMode ?? "draft_queue";
    const created = await this.createAndEnqueuePosts({
      project,
      accountIds: targetIds,
      immediate: mode === "immediate",
      useSmartScheduler: mode === "smart_schedule",
      asDraft: mode === "draft_queue",
      exportTemplateId: project.autoPublish.exportTemplateId ?? null,
      tone: project.autoPublish.tone ?? "viral",
      language: project.autoPublish.language ?? "en",
      createdBy: "auto_complete",
    });

    return { triggered: true, createdPosts: created.posts };
  }

  async createAndEnqueuePosts(opts: {
    project: Project;
    accountIds: string[];
    immediate?: boolean;
    scheduledAt?: string | null;
    useSmartScheduler?: boolean;
    asDraft?: boolean;
    timezone?: string;
    priority?: number;
    exportTemplateId?: string | null;
    tone?: ContentTone;
    language?: ContentLanguage;
    visibility?: PostVisibility;
    metadataOverrides?: Partial<
      Record<
        SocialPlatform,
        { title?: string; caption?: string; description?: string; hashtags?: string[]; keywords?: string[]; cta?: string }
      >
    >;
    platformOptions?: Record<string, unknown>;
    createdBy?: "user" | "auto_complete" | "campaign" | "mcp";
  }): Promise<{ posts: ScheduledPostRecord[]; jobs: QueueJobView[] }> {
    const validAccounts = opts.accountIds
      .map((id) => this.accounts.getAccountPublic(id))
      .filter((a): a is NonNullable<typeof a> => Boolean(a));
    if (validAccounts.length === 0) {
      throw new Error("Select at least one connected social account.");
    }

    const tone: ContentTone = opts.tone ?? "viral";
    const language: ContentLanguage = opts.language ?? "en";
    const uniquePlatforms = [...new Set(validAccounts.map((a) => a.platform))];
    const generated = this.metadata.generateForPlatforms({
      project: opts.project,
      platforms: uniquePlatforms,
      tone,
      language,
    });
    const genMap = new Map(generated.map((g) => [g.platform, g]));

    const now = new Date().toISOString();
    const createdPosts: ScheduledPostRecord[] = [];
    const createdJobs: QueueJobView[] = [];

    for (const acc of validAccounts) {
      const baseMeta = genMap.get(acc.platform)!;
      const ov = opts.metadataOverrides?.[acc.platform];
      let scheduledAt: string | null = opts.scheduledAt ?? null;
      let smartScore: number | null = baseMeta.hookScore;

      if (opts.immediate) {
        scheduledAt = now;
      } else if (!scheduledAt && opts.useSmartScheduler) {
        const rec = this.scheduler.recommendSlots({
          accountIds: [acc.id],
          daysAhead: 7,
          count: 1,
        });
        const top = rec.recommendations[0];
        scheduledAt = top?.recommendedIsoUtc ?? new Date(Date.now() + 3600_000).toISOString();
        smartScore = top?.score ?? baseMeta.hookScore;
      }

      const status = opts.asDraft
        ? "draft"
        : opts.immediate
          ? "pending"
          : scheduledAt
            ? "scheduled"
            : "pending";
      const postId = `post_${crypto.randomBytes(8).toString("hex")}`;
      const dedupeKey = buildPostDedupeKey({
        projectId: opts.project.id,
        accountId: acc.id,
        scheduledAt: opts.immediate ? now : scheduledAt,
        uniqueSalt: opts.immediate || opts.asDraft ? postId : undefined,
      });

      this.db.run(
        `INSERT INTO scheduled_posts (
          id, project_id, account_id, platform, export_template_id,
          status, priority, scheduled_at, timezone, title, caption, description,
          hashtags_json, keywords_json, cta, tone, language, visibility,
          platform_options_json, dedupe_key, smart_score, created_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        postId,
        opts.project.id,
        acc.id,
        acc.platform,
        opts.exportTemplateId ?? null,
        status,
        opts.priority ?? (opts.immediate ? 80 : 50),
        scheduledAt,
        opts.timezone ?? "UTC",
        ov?.title?.trim() || baseMeta.title,
        ov?.caption?.trim() || baseMeta.caption,
        ov?.description?.trim() || baseMeta.description,
        JSON.stringify(ov?.hashtags ?? baseMeta.hashtags),
        JSON.stringify(ov?.keywords ?? baseMeta.keywords),
        ov?.cta?.trim() || baseMeta.cta,
        tone,
        language,
        opts.visibility ?? "public",
        JSON.stringify(opts.platformOptions ?? {}),
        dedupeKey,
        smartScore,
        opts.createdBy ?? "user",
        now,
        now,
      );

      const postRow = this.db.get("SELECT * FROM scheduled_posts WHERE id = ?", postId)!;
      const post = rowToScheduledPost(postRow);
      createdPosts.push(post);

      if (!opts.asDraft) {
        const jobId = this.enqueueScheduledPost(post, Boolean(opts.immediate));
        const job = this.getQueueJob(jobId);
        if (job) createdJobs.push(job);
      }
    }

    this.emit({
      type: "publisher.calendar.updated",
      payload: { projectId: opts.project.id, count: createdPosts.length },
    });

    if (opts.immediate) {
      void this.processDueJobs().catch(() => {});
    }

    return { posts: createdPosts, jobs: createdJobs };
  }

  enqueueScheduledPost(post: ScheduledPostRecord, immediate = false): string {
    const jobId = `job_${crypto.randomBytes(8).toString("hex")}`;
    const now = new Date().toISOString();
    const runAfter = immediate || !post.scheduledAt ? now : post.scheduledAt;
    const state: PublishJobState =
      immediate || Date.parse(runAfter) <= Date.now() ? "pending" : "scheduled";
    const idempotencyKey = crypto
      .createHash("sha256")
      .update(`${post.id}:${post.accountId}:${post.platform}`)
      .digest("hex")
      .slice(0, 32);

    this.db.run(
      `INSERT INTO queue_jobs (
        id, scheduled_post_id, account_id, platform, state, priority,
        idempotency_key, run_after, attempt, max_attempts, progress_pct, stage,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 5, 0, 'queued', ?, ?)
      ON CONFLICT(idempotency_key) DO UPDATE SET
        state = excluded.state,
        priority = excluded.priority,
        run_after = excluded.run_after,
        attempt = 0,
        progress_pct = 0,
        stage = 'queued',
        last_error_code = NULL,
        last_error_message = NULL,
        rate_limit_reset_at = NULL,
        lease_owner = NULL,
        lease_expires_at = NULL,
        updated_at = excluded.updated_at`,
      jobId,
      post.id,
      post.accountId,
      post.platform,
      state,
      post.priority,
      idempotencyKey,
      runAfter,
      now,
      now,
    );
    const existingRow = this.db.get("SELECT id FROM queue_jobs WHERE idempotency_key = ?", idempotencyKey);
    const actualJobId = existingRow ? String(existingRow.id) : jobId;
    this.appendJobLog(actualJobId, "info", "queued", `Enqueued for ${post.platform} (${state}, runAfter=${runAfter})`);
    this.emit({ type: "publisher.job.updated", payload: { jobId: actualJobId, state } });
    return actualJobId;
  }

  listQueueJobs(opts?: {
    state?: PublishJobState;
    platform?: SocialPlatform;
    accountId?: string;
    limit?: number;
  }): QueueJobView[] {
    const clauses: string[] = [];
    const params: Array<string | number> = [];
    if (opts?.state) {
      clauses.push("qj.state = ?");
      params.push(opts.state);
    }
    if (opts?.platform) {
      clauses.push("qj.platform = ?");
      params.push(opts.platform);
    }
    if (opts?.accountId) {
      clauses.push("qj.account_id = ?");
      params.push(opts.accountId);
    }
    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
    const limit = Math.min(200, Math.max(1, opts?.limit ?? 100));
    return this.db
      .all(
        `SELECT qj.*,
                sp.project_id AS project_id,
                sp.title AS post_title,
                a.display_name AS account_display_name,
                pp.external_url AS external_url
         FROM queue_jobs qj
         LEFT JOIN scheduled_posts sp ON sp.id = qj.scheduled_post_id
         LEFT JOIN accounts a ON a.id = qj.account_id
         LEFT JOIN published_posts pp ON pp.scheduled_post_id = qj.scheduled_post_id
         ${where}
         ORDER BY
           CASE qj.state
             WHEN 'publishing' THEN 0
             WHEN 'pending' THEN 1
             WHEN 'retrying' THEN 2
             WHEN 'scheduled' THEN 3
             WHEN 'failed' THEN 4
             WHEN 'published' THEN 5
             ELSE 6
           END,
           qj.priority DESC,
           qj.run_after ASC
         LIMIT ?`,
        ...params,
        limit,
      )
      .map(rowToQueueJob);
  }

  getQueueJob(jobId: string): QueueJobView | null {
    const row = this.db.get(
      `SELECT qj.*,
              sp.project_id AS project_id,
              sp.title AS post_title,
              a.display_name AS account_display_name,
              pp.external_url AS external_url
       FROM queue_jobs qj
       LEFT JOIN scheduled_posts sp ON sp.id = qj.scheduled_post_id
       LEFT JOIN accounts a ON a.id = qj.account_id
       LEFT JOIN published_posts pp ON pp.scheduled_post_id = qj.scheduled_post_id
       WHERE qj.id = ?`,
      jobId,
    );
    return row ? rowToQueueJob(row) : null;
  }

  getJobLogs(jobId: string): JobLogEntry[] {
    return this.db
      .all("SELECT * FROM job_logs WHERE job_id = ? ORDER BY id DESC LIMIT 100", jobId)
      .map((r) => ({
        id: Number(r.id),
        jobId: String(r.job_id),
        level: String(r.level) as JobLogEntry["level"],
        stage: String(r.stage),
        message: String(r.message),
        details: safeJsonParse<Record<string, unknown> | null>(r.details_json, null),
        createdAt: String(r.created_at),
      }));
  }

  cancelPublication(opts: { jobId?: string; scheduledPostId?: string; reason?: string }): {
    canceled: boolean;
    jobId: string | null;
    scheduledPostId: string | null;
  } {
    const now = new Date().toISOString();
    let jobRow = opts.jobId
      ? this.db.get("SELECT * FROM queue_jobs WHERE id = ?", opts.jobId)
      : opts.scheduledPostId
        ? this.db.get(
            "SELECT * FROM queue_jobs WHERE scheduled_post_id = ? ORDER BY created_at DESC LIMIT 1",
            opts.scheduledPostId,
          )
        : undefined;

    const scheduledPostId =
      opts.scheduledPostId ?? (jobRow ? String(jobRow.scheduled_post_id) : null);
    if (!scheduledPostId) {
      return { canceled: false, jobId: null, scheduledPostId: null };
    }

    const jobIdToCancel = jobRow ? String(jobRow.id) : null;
    if (jobIdToCancel && String(jobRow?.state) === "publishing") {
      this.canceledJobIds.add(jobIdToCancel);
      const linkedExportId = this.activeJobExportIds.get(jobIdToCancel);
      if (linkedExportId) {
        this.opts.exportManager.cancelJob(linkedExportId);
      }
    }

    this.db.transaction(() => {
      if (jobRow && String(jobRow.state) !== "published") {
        this.db.run(
          "UPDATE queue_jobs SET state = 'canceled', stage = 'canceled', lease_owner = NULL, lease_expires_at = NULL, completed_at = ?, updated_at = ? WHERE id = ?",
          now,
          now,
          String(jobRow.id),
        );
        this.appendJobLog(
          String(jobRow.id),
          "info",
          "canceled",
          opts.reason?.trim() || "Canceled by user/MCP",
        );
      }
      this.db.run(
        "UPDATE scheduled_posts SET status = 'canceled', updated_at = ? WHERE id = ? AND status != 'published'",
        now,
        scheduledPostId,
      );
    });

    this.emit({
      type: "publisher.job.updated",
      payload: { jobId: jobRow ? String(jobRow.id) : null, scheduledPostId, state: "canceled" },
    });
    return {
      canceled: true,
      jobId: jobRow ? String(jobRow.id) : null,
      scheduledPostId,
    };
  }

  retryJob(jobId: string): QueueJobView | null {
    const job = this.getQueueJob(jobId);
    if (!job) return null;
    if (job.state === "published" || job.state === "publishing") return job;
    const now = new Date().toISOString();
    this.db.transaction(() => {
      this.db.run(
        `UPDATE queue_jobs
         SET state = 'pending', run_after = ?, attempt = 0, progress_pct = 0,
             stage = 'queued', last_error_code = NULL, last_error_message = NULL,
             rate_limit_reset_at = NULL, updated_at = ?
         WHERE id = ?`,
        now,
        now,
        jobId,
      );
      this.db.run(
        "UPDATE scheduled_posts SET status = 'pending', updated_at = ? WHERE id = ?",
        now,
        job.scheduledPostId,
      );
    });
    this.appendJobLog(jobId, "info", "retry", "Manual retry requested");
    void this.processDueJobs().catch(() => {});
    return this.getQueueJob(jobId);
  }

  recoverStaleLeases(): number {
    const now = new Date().toISOString();
    const staleRows = this.db.all(
      `SELECT id, scheduled_post_id FROM queue_jobs
       WHERE state = 'publishing' AND lease_expires_at IS NOT NULL AND lease_expires_at <= ?`,
      now,
    );
    let recovered = 0;
    for (const row of staleRows) {
      const id = String(row.id);
      // Never steal a lease from a job actively executing in this process
      if (this.activeJobIds.has(id)) {
        const renewed = new Date(Date.now() + 10 * 60_000).toISOString();
        this.db.run("UPDATE queue_jobs SET lease_expires_at = ?, updated_at = ? WHERE id = ?", renewed, now, id);
        continue;
      }
      this.db.run(
        `UPDATE queue_jobs
         SET state = 'retrying', lease_owner = NULL, lease_expires_at = NULL,
             run_after = ?, stage = 'recovered', updated_at = ?
         WHERE id = ?`,
        now,
        now,
        id,
      );
      recovered += 1;
    }
    return recovered;
  }

  async processDueJobs(): Promise<number> {
    this.recoverStaleLeases();
    let processed = 0;

    while (this.activeExecutions < this.maxConcurrentUploads) {
      const claimed = this.claimNextRunnableJob();
      if (!claimed) break;
      this.activeExecutions += 1;
      processed += 1;
      try {
        await this.executeClaimedJob(claimed);
      } finally {
        this.activeExecutions = Math.max(0, this.activeExecutions - 1);
      }
    }
    return processed;
  }

  private claimNextRunnableJob(): SQLRecord | null {
    const now = new Date().toISOString();
    const leaseExpires = new Date(Date.now() + 15 * 60_000).toISOString();
    return this.db.transaction(() => {
      const candidate = this.db.get(
        `SELECT * FROM queue_jobs
         WHERE state IN ('pending', 'scheduled', 'retrying')
           AND run_after <= ?
         ORDER BY priority DESC, run_after ASC
         LIMIT 1`,
        now,
      );
      if (!candidate) return null;
      const id = String(candidate.id);
      this.db.run(
        `UPDATE queue_jobs
         SET state = 'publishing', lease_owner = ?, lease_expires_at = ?,
             attempt = attempt + 1, started_at = COALESCE(started_at, ?),
             stage = 'preparing', progress_pct = 5, updated_at = ?
         WHERE id = ?`,
        this.workerId,
        leaseExpires,
        now,
        now,
        id,
      );
      this.db.run(
        "UPDATE scheduled_posts SET status = 'publishing', updated_at = ? WHERE id = ?",
        now,
        String(candidate.scheduled_post_id),
      );
      return this.db.get("SELECT * FROM queue_jobs WHERE id = ?", id) ?? null;
    });
  }

  private async executeClaimedJob(jobRow: SQLRecord): Promise<void> {
    const jobId = String(jobRow.id);
    const scheduledPostId = String(jobRow.scheduled_post_id);
    const accountId = String(jobRow.account_id);
    const platform = String(jobRow.platform) as SocialPlatform;
    const attempt = Number(jobRow.attempt ?? 1);
    const maxAttempts = Number(jobRow.max_attempts ?? 5);

    this.activeJobIds.add(jobId);
    let lastProgressWriteMs = 0;
    let lastWrittenStage = "";
    let lastWrittenPct = -1;

    const updateProgress = (pct: number, stage: string, force = false) => {
      const clamped = Math.max(0, Math.min(100, pct));
      const nowMs = Date.now();
      if (!force && clamped === lastWrittenPct && stage === lastWrittenStage && nowMs - lastProgressWriteMs < 10_000) {
        return;
      }
      if (!force && nowMs - lastProgressWriteMs < 1_500 && clamped === lastWrittenPct) {
        return;
      }
      lastProgressWriteMs = nowMs;
      lastWrittenStage = stage;
      lastWrittenPct = clamped;
      const now = new Date(nowMs).toISOString();
      // Renew lease heartbeat on every progress update so long FFmpeg exports never expire their lease
      const renewedLease = new Date(nowMs + 10 * 60_000).toISOString();
      this.db.run(
        "UPDATE queue_jobs SET progress_pct = ?, stage = ?, lease_expires_at = ?, updated_at = ? WHERE id = ? AND state = 'publishing'",
        clamped,
        stage.slice(0, 160),
        renewedLease,
        now,
        jobId,
      );
      this.emit({ type: "publisher.job.updated", payload: { jobId, state: "publishing", progressPct: clamped, stage } });
    };

    try {
      const postRow = this.db.get("SELECT * FROM scheduled_posts WHERE id = ?", scheduledPostId);
      if (!postRow) throw new Error(`Scheduled post '${scheduledPostId}' missing`);
      const post = rowToScheduledPost(postRow);

      const quota = this.accounts.hasRemainingDailyQuota(accountId);
      if (!quota.allowed) {
        const retryAt = quota.resetAt ?? new Date(Date.now() + 3600_000).toISOString();
        throw new AdapterError(
          "rate_limited",
          `Daily account quota reached (${quota.used}/${quota.limit}). Rescheduling for ${retryAt}.`,
          {
            retryAfterSec: Math.max(60, Math.round((Date.parse(retryAt) - Date.now()) / 1000)),
            code: "DAILY_QUOTA_REACHED",
          },
        );
      }

      const secrets = this.accounts.getAccountSecrets(accountId);
      const adapter = this.provider.get(platform);
      if (!secrets || !adapter) {
        throw new AdapterError("validation_failed", `Missing connected account or adapter for ${platform}`);
      }

      const project = await this.opts.storage.get(post.projectId);
      if (!project) {
        throw new AdapterError("validation_failed", `Project '${post.projectId}' no longer exists`);
      }

      // 1. Auto-export video if needed (reusing revision-hashed artifact cache or verified recent MP4)
      updateProgress(12, "exporting", true);
      const template = post.exportTemplateId
        ? this.exportTemplates.getTemplate(post.exportTemplateId) ?? this.exportTemplates.resolveDefaultTemplate(platform)
        : this.exportTemplates.resolveDefaultTemplate(platform);
      const exportsDir = path.join(this.opts.storage.rootDir, project.id, "exports");
      this.appendJobLog(
        jobId,
        "info",
        "exporting",
        `Attempt ${attempt}/${maxAttempts}: preparing video (${template.width}x${template.height} @ ${template.fps}fps · ${template.name})`,
      );

      let lastLoggedMilestone = 0;
      const artifact = await this.exportTemplates.ensureExportArtifact({
        project,
        template,
        exportsDir,
        allowRender: secrets.connectionMode === "oauth",
        isCanceled: () => this.canceledJobIds.has(jobId),
        onExportJobAttached: (exportJobId) => {
          this.activeJobExportIds.set(jobId, exportJobId);
        },
        onLog: (level, stage, message) => {
          this.appendJobLog(jobId, level, stage, message);
        },
        onProgress: (p, detail) => {
          const etaLabel =
            detail?.etaSec !== null && detail?.etaSec !== undefined && detail.etaSec > 0
              ? detail.etaSec >= 60
                ? ` · ETA ${Math.ceil(detail.etaSec / 60)}m`
                : ` · ETA ${detail.etaSec}s`
              : "";
          const stageSummary =
            detail && detail.totalFrames > 0
              ? `exporting · ${detail.currentFrame}/${detail.totalFrames} frames (${detail.renderFps} fps${etaLabel})`
              : detail?.stageLabel
                ? `exporting · ${detail.stageLabel}`
                : "exporting";
          updateProgress(12 + Math.round(p * 0.3), stageSummary);

          // Log periodic milestones (25%, 50%, 75%) so Job Logs clearly show live export health
          const milestone = Math.floor(p / 25) * 25;
          if (milestone >= 25 && milestone < 100 && milestone > lastLoggedMilestone && detail) {
            lastLoggedMilestone = milestone;
            this.appendJobLog(
              jobId,
              "info",
              "exporting",
              `Export ${milestone}%: ${detail.currentFrame}/${detail.totalFrames} frames (${detail.renderFps} fps${etaLabel})`,
            );
          }
        },
      });
      this.activeJobExportIds.delete(jobId);

      if (this.canceledJobIds.has(jobId)) {
        return;
      }

      if (artifact) {
        this.db.run(
          "UPDATE scheduled_posts SET export_artifact_id = ?, updated_at = ? WHERE id = ?",
          artifact.id,
          new Date().toISOString(),
          post.id,
        );
        this.appendJobLog(
          jobId,
          "info",
          "exporting",
          `Video ready (${(artifact.fileSizeBytes / (1024 * 1024)).toFixed(1)} MB · ${artifact.width}x${artifact.height} · ${artifact.durationSec}s)`,
        );
      }

      // 2. Get guaranteed-valid decrypted OAuth access token
      updateProgress(45, "refreshing_auth", true);
      const accessToken = await this.accounts.getValidAccessToken(accountId);

      // 3. Stage temporary HTTPS URL if native platform (Instagram Reels) or bridge (Buffer / Metricool) requires URL-pull
      const requiresPublicMediaUrl = secrets.bridgeProvider
        ? BRIDGE_PROVIDER_CAPABILITIES[secrets.bridgeProvider].requiresTunnelForVideo
        : adapter.capabilities.requiresPublicMediaUrl;
      const publicMediaUrl =
        requiresPublicMediaUrl && artifact?.filePath
          ? this.createMediaStageUrl(artifact.filePath)
          : null;

      // 4. Publish via 3rd-party Bridge (Publer / Buffer / Metricool) OR native PlatformAdapter
      updateProgress(55, "uploading", true);
      this.appendJobLog(
        jobId,
        "info",
        "uploading",
        `Uploading to ${secrets.bridgeProvider ? `${platform} via ${secrets.bridgeProvider}` : platform} (${secrets.displayName})...`,
      );
      const durationSec = artifact?.durationSec ?? Number(getProjectDuration(project).toFixed(2));
      const publishPayload = {
        idempotencyKey: String(jobRow.idempotency_key),
        projectId: project.id,
        videoPath: artifact?.filePath ?? null,
        thumbnailPath: artifact?.thumbnailPath ?? null,
        publicMediaUrl,
        title: post.title || project.name,
        caption: post.caption,
        description: post.description,
        hashtags: post.hashtags,
        keywords: post.keywords,
        cta: post.cta,
        visibility: post.visibility,
        durationSec,
        width: artifact?.width ?? template.width,
        height: artifact?.height ?? template.height,
        fileSizeBytes: artifact?.fileSizeBytes ?? 0,
        platformOptions: post.platformOptions,
      };
      let publishRes;
      if (secrets.bridgeProvider) {
        publishRes = await this.bridges.publishViaBridge({
          provider: secrets.bridgeProvider,
          secrets,
          payload: publishPayload,
          scheduledAt: post.scheduledAt,
          onProgress: (pct, stage) => updateProgress(55 + Math.round(pct * 0.4), stage),
        });
      } else {
        try {
          publishRes = await adapter.publish({
            accessToken,
            externalAccountId: secrets.externalAccountId,
            connectionMode: secrets.connectionMode,
            payload: publishPayload,
            onProgress: (pct, stage) => updateProgress(55 + Math.round(pct * 0.4), stage),
          });
        } catch (pubErr) {
          if (
            pubErr instanceof AdapterError &&
            pubErr.kind === "auth_expired" &&
            secrets.connectionMode === "oauth"
          ) {
            this.appendJobLog(
              jobId,
              "warn",
              "refreshing_auth",
              `Access token rejected (401) for ${secrets.displayName}; refreshing OAuth token and retrying upload once...`,
            );
            const renewedToken = await this.accounts.getValidAccessToken(accountId, {
              forceRefresh: true,
              failedAccessToken: accessToken,
            });
            this.emit({
              type: "publisher.account.updated",
              payload: { accountId, status: "connected", reason: "refreshed_after_401" },
            });
            publishRes = await adapter.publish({
              accessToken: renewedToken,
              externalAccountId: secrets.externalAccountId,
              connectionMode: secrets.connectionMode,
              payload: publishPayload,
              onProgress: (pct, stage) => updateProgress(55 + Math.round(pct * 0.4), stage),
            });
          } else {
            throw pubErr;
          }
        }
      }

      // 5. Commit published ledger & initial analytics snapshot
      const now = new Date().toISOString();
      const publishedPostId = `pub_${crypto.randomBytes(8).toString("hex")}`;
      const nextSyncAt = secrets.bridgeProvider ? null : new Date(Date.now() + 3600_000).toISOString();

      this.db.transaction(() => {
        this.db.run(
          `INSERT INTO published_posts (
            id, scheduled_post_id, project_id, account_id, platform,
            external_post_id, external_url, title, published_at, duration_sec,
            next_analytics_sync_at, analytics_sync_count, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
          ON CONFLICT(scheduled_post_id) DO UPDATE SET
            external_post_id = excluded.external_post_id,
            external_url = excluded.external_url,
            title = excluded.title,
            published_at = excluded.published_at,
            duration_sec = excluded.duration_sec,
            next_analytics_sync_at = excluded.next_analytics_sync_at,
            updated_at = excluded.updated_at`,
          publishedPostId,
          post.id,
          post.projectId,
          accountId,
          platform,
          publishRes.externalPostId,
          publishRes.externalUrl,
          post.title || project.name,
          publishRes.publishedAt,
          durationSec,
          nextSyncAt,
          now,
          now,
        );
        this.db.run(
          `UPDATE queue_jobs
           SET state = 'published', progress_pct = 100, stage = 'done',
               lease_owner = NULL, lease_expires_at = NULL, completed_at = ?, updated_at = ?
           WHERE id = ?`,
          now,
          now,
          jobId,
        );
        this.db.run(
          "UPDATE scheduled_posts SET status = 'published', updated_at = ? WHERE id = ?",
          now,
          post.id,
        );
        if (post.campaignId) {
          this.db.run(
            `UPDATE campaigns
             SET published_posts_count = published_posts_count + 1,
                 status = CASE WHEN published_posts_count + 1 >= total_planned_posts THEN 'completed' ELSE status END,
                 updated_at = ?
             WHERE id = ?`,
            now,
            post.campaignId,
          );
        }
      });

      this.accounts.recordPublishQuotaUsage(accountId);
      this.appendJobLog(jobId, "info", "done", `Published successfully: ${publishRes.externalUrl}`);

      // Capture initial analytics snapshot right after publish
      await this.analytics.syncPostMetrics(publishedPostId).catch(() => {});

      this.emit({
        type: "publisher.job.updated",
        payload: {
          jobId,
          scheduledPostId: post.id,
          state: "published",
          progressPct: 100,
          externalUrl: publishRes.externalUrl,
        },
      });
    } catch (err) {
      // If the user explicitly canceled the job while exporting/uploading, keep it cleanly canceled
      const errCode = (err as { code?: string } | null)?.code;
      if (this.canceledJobIds.has(jobId) || errCode === "EXPORT_CANCELED") {
        return;
      }

      const now = new Date().toISOString();
      const secrets = this.accounts.getAccountSecrets(accountId);
      const rawMsg = err instanceof Error ? err.message : String(err);
      const safeMsg = redactSecrets(rawMsg, [secrets?.accessToken, secrets?.refreshToken ?? undefined]);

      const isAdapterErr = err instanceof AdapterError;
      const retryable =
        attempt < maxAttempts &&
        (!isAdapterErr || err.kind === "rate_limited" || err.kind === "transient_network");

      if (retryable) {
        const baseBackoffSec = Math.min(3600, Math.pow(2, attempt) * 45);
        const delaySec =
          isAdapterErr && err.opts?.retryAfterSec
            ? err.opts.retryAfterSec
            : baseBackoffSec + Math.floor(Math.random() * 20);
        const nextRunAt = new Date(Date.now() + delaySec * 1000).toISOString();
        const rlReset = isAdapterErr && err.kind === "rate_limited" ? nextRunAt : null;

        this.db.transaction(() => {
          this.db.run(
            `UPDATE queue_jobs
             SET state = 'retrying', run_after = ?, lease_owner = NULL, lease_expires_at = NULL,
                 stage = 'waiting_retry', last_error_code = ?, last_error_message = ?,
                 rate_limit_reset_at = ?, updated_at = ?
             WHERE id = ?`,
            nextRunAt,
            isAdapterErr ? err.opts?.code ?? err.kind : "TRANSIENT_ERROR",
            safeMsg.slice(0, 400),
            rlReset,
            now,
            jobId,
          );
          this.db.run(
            "UPDATE scheduled_posts SET status = 'retrying', updated_at = ? WHERE id = ?",
            now,
            scheduledPostId,
          );
        });
        this.appendJobLog(jobId, "warn", "retrying", `Attempt ${attempt}/${maxAttempts} failed; retry at ${nextRunAt}: ${safeMsg}`);
        this.emit({
          type: "publisher.job.updated",
          payload: { jobId, scheduledPostId, state: "retrying", error: safeMsg },
        });
      } else {
        this.db.transaction(() => {
          this.db.run(
            `UPDATE queue_jobs
             SET state = 'failed', lease_owner = NULL, lease_expires_at = NULL,
                 stage = 'failed', last_error_code = ?, last_error_message = ?,
                 completed_at = ?, updated_at = ?
             WHERE id = ?`,
            isAdapterErr ? err.opts?.code ?? err.kind : "FATAL_ERROR",
            safeMsg.slice(0, 400),
            now,
            now,
            jobId,
          );
          this.db.run(
            "UPDATE scheduled_posts SET status = 'failed', updated_at = ? WHERE id = ?",
            now,
            scheduledPostId,
          );
        });
        this.appendJobLog(jobId, "error", "failed", `Terminal error on attempt ${attempt}: ${safeMsg}`);
        this.emit({
          type: "publisher.job.updated",
          payload: { jobId, scheduledPostId, state: "failed", error: safeMsg },
        });
      }
    } finally {
      this.activeJobIds.delete(jobId);
      this.activeJobExportIds.delete(jobId);
      this.canceledJobIds.delete(jobId);
    }
  }

  private appendJobLog(
    jobId: string,
    level: "debug" | "info" | "warn" | "error",
    stage: string,
    message: string,
    details?: Record<string, unknown>,
  ): void {
    this.db.run(
      "INSERT INTO job_logs (job_id, level, stage, message, details_json) VALUES (?, ?, ?, ?, ?)",
      jobId,
      level,
      stage,
      redactSecrets(message).slice(0, 500),
      details ? JSON.stringify(details) : null,
    );
  }
}
