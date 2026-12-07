import crypto from "node:crypto";
import type { SQLRecord } from "node:sqlite";
import {
  CAMPAIGN_PRESETS,
  CampaignPreset,
  CampaignRecord,
  CampaignStatus,
  ContentLanguage,
  ContentTone,
  PLATFORM_CAPABILITIES,
  PostVisibility,
  Project,
  ScheduledPostRecord,
  ScheduledPostStatus,
  SmartSlotRecommendation,
  SocialPlatform,
} from "@storia/schema";
import type { OAuthManager } from "./accountsService.js";
import { PublisherDatabase, safeJsonParse } from "./db.js";
import type { MetadataGeneratorService } from "./metadataGenerator.js";

function rowToCampaign(row: SQLRecord): CampaignRecord {
  return {
    id: String(row.id),
    name: String(row.name),
    preset: String(row.preset) as CampaignPreset,
    status: String(row.status) as CampaignStatus,
    targetAccountIds: safeJsonParse<string[]>(row.target_account_ids_json, []),
    projectIds: safeJsonParse<string[]>(row.project_ids_json, []),
    metadataTemplateId: typeof row.metadata_template_id === "string" ? row.metadata_template_id : null,
    tone: String(row.tone) as ContentTone,
    language: String(row.language) as ContentLanguage,
    startDate: String(row.start_date),
    endDate: typeof row.end_date === "string" ? row.end_date : null,
    timezone: String(row.timezone ?? "UTC"),
    postsPerDay: Number(row.posts_per_day ?? 1),
    preferredHours: safeJsonParse<number[]>(row.preferred_hours_json, []),
    useSmartScheduler: Number(row.use_smart_scheduler ?? 1) === 1,
    avoidDuplicates: Number(row.avoid_duplicates ?? 1) === 1,
    minGapHours: Number(row.min_gap_hours ?? 4),
    cooldownDaysPerProject: Number(row.cooldown_days_per_project ?? 14),
    totalPlannedPosts: Number(row.total_planned_posts ?? 0),
    publishedPostsCount: Number(row.published_posts_count ?? 0),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function rowToScheduledPost(row: SQLRecord): ScheduledPostRecord {
  return {
    id: String(row.id),
    projectId: String(row.project_id),
    projectName: typeof row.project_name === "string" ? row.project_name : undefined,
    accountId: String(row.account_id),
    accountDisplayName: typeof row.account_display_name === "string" ? row.account_display_name : undefined,
    platform: String(row.platform) as SocialPlatform,
    campaignId: typeof row.campaign_id === "string" ? row.campaign_id : null,
    exportTemplateId: typeof row.export_template_id === "string" ? row.export_template_id : null,
    exportArtifactId: typeof row.export_artifact_id === "string" ? row.export_artifact_id : null,
    status: String(row.status) as ScheduledPostStatus,
    priority: Number(row.priority ?? 50),
    scheduledAt: typeof row.scheduled_at === "string" ? row.scheduled_at : null,
    timezone: String(row.timezone ?? "UTC"),
    title: String(row.title ?? ""),
    caption: String(row.caption ?? ""),
    description: String(row.description ?? ""),
    hashtags: safeJsonParse<string[]>(row.hashtags_json, []),
    keywords: safeJsonParse<string[]>(row.keywords_json, []),
    cta: String(row.cta ?? ""),
    tone: String(row.tone ?? "viral") as ContentTone,
    language: String(row.language ?? "en") as ContentLanguage,
    visibility: String(row.visibility ?? "public") as PostVisibility,
    platformOptions: safeJsonParse<Record<string, unknown>>(row.platform_options_json, {}),
    dedupeKey: String(row.dedupe_key),
    smartScore: row.smart_score === null || row.smart_score === undefined ? null : Number(row.smart_score),
    createdBy: String(row.created_by ?? "user") as ScheduledPostRecord["createdBy"],
    externalUrl: typeof row.external_url === "string" ? row.external_url : null,
    jobId: typeof row.job_id === "string" ? row.job_id : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function buildPostDedupeKey(opts: {
  projectId: string;
  accountId: string;
  scheduledAt: string | null;
  campaignId?: string | null;
  uniqueSalt?: string | null;
}): string {
  const dayBucket = opts.scheduledAt ? opts.scheduledAt.slice(0, 10) : "draft";
  const scope = opts.campaignId ? `${opts.campaignId}:${dayBucket}` : dayBucket;
  const salt = opts.uniqueSalt ? `:${opts.uniqueSalt}` : "";
  const raw = `${opts.projectId}:${opts.accountId}:${scope}${salt}`;
  return crypto.createHash("sha256").update(raw).digest("hex").slice(0, 32);
}

export class SmartSchedulerService {
  constructor(
    private readonly db: PublisherDatabase,
    private readonly accounts: OAuthManager,
    private readonly metadataGen: MetadataGeneratorService,
  ) {}

  /**
   * AI-assisted Smart Scheduler:
   * Analyzes historical post performance, audience engagement windows,
   * platform peak priors, and existing queue cadence to recommend optimal slots.
   */
  recommendSlots(opts: {
    platforms?: SocialPlatform[];
    accountIds?: string[];
    startFromIso?: string;
    daysAhead?: number;
    count?: number;
    minGapHours?: number;
  }): {
    bestPlatform: SocialPlatform;
    bestDayOfWeek: number;
    bestHourLocal: number;
    recommendations: SmartSlotRecommendation[];
  } {
    const startMs = opts.startFromIso ? Math.max(Date.now() + 10 * 60_000, Date.parse(opts.startFromIso)) : Date.now() + 30 * 60_000;
    const daysAhead = Math.min(30, Math.max(1, opts.daysAhead ?? 7));
    const count = Math.min(40, Math.max(1, opts.count ?? 8));
    const minGapMs = (opts.minGapHours ?? 4) * 3600_000;

    // Resolve target accounts/platforms
    const connected = this.accounts.listAccounts();
    const targetPairs: Array<{ platform: SocialPlatform; accountId: string | null }> = [];
    if (opts.accountIds?.length) {
      for (const accId of opts.accountIds) {
        const acc = connected.find((a) => a.id === accId);
        if (acc) targetPairs.push({ platform: acc.platform, accountId: acc.id });
      }
    } else if (opts.platforms?.length) {
      for (const p of opts.platforms) {
        const acc = connected.find((a) => a.platform === p);
        targetPairs.push({ platform: p, accountId: acc?.id ?? null });
      }
    } else if (connected.length > 0) {
      for (const acc of connected) {
        targetPairs.push({ platform: acc.platform, accountId: acc.id });
      }
    } else {
      targetPairs.push(
        { platform: "youtube_shorts", accountId: null },
        { platform: "tiktok", accountId: null },
        { platform: "instagram_reels", accountId: null },
      );
    }

    // Historical performance lookup by (platform, dayOfWeek, hour)
    const histRows = this.db.all(`
      SELECT platform, published_at, latest_views, latest_engagement_rate, latest_retention_rate
      FROM published_posts
      ORDER BY published_at DESC
      LIMIT 250
    `);
    const bucketStats = new Map<string, { sum: number; n: number }>();
    const platformAvg = new Map<string, { sum: number; n: number }>();
    for (const r of histRows) {
      const p = String(r.platform);
      const dt = new Date(String(r.published_at));
      if (Number.isNaN(dt.getTime())) continue;
      const perf =
        Math.min(100, Math.log10(Math.max(10, Number(r.latest_views ?? 0))) * 16) * 0.45 +
        Math.min(100, Number(r.latest_engagement_rate ?? 0) * 6.5) * 0.3 +
        Math.min(100, Number(r.latest_retention_rate ?? 0)) * 0.25;
      const key = `${p}:${dt.getDay()}:${dt.getHours()}`;
      const cur = bucketStats.get(key) ?? { sum: 0, n: 0 };
      cur.sum += perf;
      cur.n += 1;
      bucketStats.set(key, cur);

      const pa = platformAvg.get(p) ?? { sum: 0, n: 0 };
      pa.sum += perf;
      pa.n += 1;
      platformAvg.set(p, pa);
    }

    // Existing scheduled timestamps for cadence spacing
    const existingRows = this.db.all(`
      SELECT account_id, platform, scheduled_at
      FROM scheduled_posts
      WHERE scheduled_at IS NOT NULL AND status IN ('pending', 'scheduled', 'publishing', 'retrying')
    `);
    const existingByPlatform = new Map<string, number[]>();
    for (const r of existingRows) {
      const ms = Date.parse(String(r.scheduled_at));
      if (!Number.isFinite(ms)) continue;
      const key = String(r.account_id || r.platform);
      const list = existingByPlatform.get(key) ?? [];
      list.push(ms);
      existingByPlatform.set(key, list);
    }

    const candidates: SmartSlotRecommendation[] = [];
    const baseDate = new Date(startMs);
    baseDate.setMinutes(0, 0, 0);

    for (let day = 0; day < daysAhead; day++) {
      for (const pair of targetPairs) {
        const caps = PLATFORM_CAPABILITIES[pair.platform];
        const candidateHours = [...new Set([...caps.peakHoursLocal, 9, 12, 15, 18, 20])].sort((a, b) => a - b);

        for (const hour of candidateHours) {
          const dt = new Date(baseDate.getTime() + day * 86400_000);
          dt.setHours(hour, 0, 0, 0);
          if (dt.getTime() < startMs) continue;

          const dow = dt.getDay();
          const rationale: string[] = [];

          // 1. Platform baseline prior (0..100)
          const isPeakHour = caps.peakHoursLocal.includes(hour);
          const isPeakDay = caps.peakDaysOfWeek.includes(dow);
          const priorScore = 52 + (isPeakHour ? 28 : 6) + (isPeakDay ? 16 : 4);
          if (isPeakHour) rationale.push(`Peak ${caps.shortLabel} engagement hour (${String(hour).padStart(2, "0")}:00)`);
          if (isPeakDay) rationale.push("High-reach weekday trend");

          // 2. Historical performance Bayesian blend
          const bKey = `${pair.platform}:${dow}:${hour}`;
          const bStat = bucketStats.get(bKey);
          const pStat = platformAvg.get(pair.platform);
          const histScore = bStat
            ? (bStat.sum + priorScore * 2) / (bStat.n + 2)
            : pStat
              ? (pStat.sum / pStat.n) * 0.4 + priorScore * 0.6
              : priorScore;
          if (bStat && bStat.n > 0) {
            rationale.push(`Backed by ${bStat.n} past high-retention post(s) in this window`);
          }

          // 3. Audience activity proxy (prime evening & midday boosts)
          const activityScore =
            hour >= 17 && hour <= 21 ? 92 : hour >= 11 && hour <= 14 ? 84 : hour >= 8 && hour <= 10 ? 74 : 60;

          // 4. Cadence spacing against existing queue
          const existingList = existingByPlatform.get(pair.accountId ?? pair.platform) ?? [];
          let nearestGapMs = Infinity;
          for (const exMs of existingList) {
            nearestGapMs = Math.min(nearestGapMs, Math.abs(dt.getTime() - exMs));
          }
          const cadenceScore = nearestGapMs >= minGapMs ? 95 : nearestGapMs >= minGapMs / 2 ? 55 : 20;
          const penalty = nearestGapMs < 3600_000 ? 35 : nearestGapMs < minGapMs ? 14 : 0;
          if (nearestGapMs >= minGapMs && existingList.length > 0) {
            rationale.push("Clean spacing from nearby scheduled posts");
          }

          const rawScore = 0.45 * histScore + 0.25 * activityScore + 0.15 * priorScore + 0.15 * cadenceScore - penalty;
          const score = Math.round(Math.max(10, Math.min(99, rawScore)));

          candidates.push({
            platform: pair.platform,
            accountId: pair.accountId,
            recommendedIsoUtc: dt.toISOString(),
            dayOfWeek: dow,
            localHour: hour,
            score,
            rationale: rationale.length > 0 ? rationale : ["Balanced growth slot"],
          });
        }
      }
    }

    candidates.sort((a, b) => b.score - a.score || a.recommendedIsoUtc.localeCompare(b.recommendedIsoUtc));
    const top = candidates.slice(0, count);
    const best = top[0] ?? {
      platform: "youtube_shorts" as SocialPlatform,
      dayOfWeek: 3,
      localHour: 18,
    };

    return {
      bestPlatform: best.platform,
      bestDayOfWeek: best.dayOfWeek,
      bestHourLocal: best.localHour,
      recommendations: top,
    };
  }

  listCampaigns(): CampaignRecord[] {
    return this.db
      .all("SELECT * FROM campaigns ORDER BY created_at DESC")
      .map(rowToCampaign);
  }

  getCampaign(id: string): CampaignRecord | null {
    const row = this.db.get("SELECT * FROM campaigns WHERE id = ?", id);
    return row ? rowToCampaign(row) : null;
  }

  /**
   * Creates an automated multi-day campaign (e.g. 20 completed videos over 30 days,
   * 2 posts/day at best engagement hours, avoiding duplicates), generates platform-specific
   * AI metadata, schedules calendar slots, and enqueues corresponding queue jobs.
   */
  createCampaign(opts: {
    name: string;
    preset: CampaignPreset;
    projects: Project[];
    accountIds: string[];
    startDate?: string;
    durationDays?: number;
    postsPerDay?: number;
    preferredHours?: number[];
    timezone?: string;
    useSmartScheduler?: boolean;
    avoidDuplicates?: boolean;
    minGapHours?: number;
    cooldownDaysPerProject?: number;
    tone?: ContentTone;
    language?: ContentLanguage;
    metadataTemplateId?: string | null;
    exportTemplateId?: string | null;
    activateImmediately?: boolean;
    createdBy?: "user" | "mcp";
    enqueuePostFn: (post: ScheduledPostRecord) => string;
  }): { campaign: CampaignRecord; scheduledPosts: ScheduledPostRecord[] } {
    if (opts.projects.length === 0) {
      throw new Error("Campaign requires at least one project.");
    }
    const validAccounts = opts.accountIds
      .map((id) => this.accounts.getAccountPublic(id))
      .filter((a): a is NonNullable<typeof a> => Boolean(a));
    if (validAccounts.length === 0) {
      throw new Error("Campaign requires at least one connected target account.");
    }

    const presetSpec = opts.preset !== "custom" ? CAMPAIGN_PRESETS[opts.preset] : null;
    const postsPerDay = Math.min(12, Math.max(1, opts.postsPerDay ?? presetSpec?.postsPerDay ?? 1));
    const durationDays = Math.min(90, Math.max(1, opts.durationDays ?? presetSpec?.defaultDurationDays ?? 30));
    const minGapHours = Math.max(1, opts.minGapHours ?? presetSpec?.minGapHours ?? 4);
    const cooldownDays = Math.max(1, opts.cooldownDaysPerProject ?? presetSpec?.cooldownDaysPerProject ?? 14);
    const tone: ContentTone = opts.tone ?? presetSpec?.defaultTone ?? "viral";
    const language: ContentLanguage = opts.language ?? "en";
    const useSmart = opts.useSmartScheduler ?? true;
    const avoidDuplicates = opts.avoidDuplicates ?? true;
    const preferredHours =
      opts.preferredHours && opts.preferredHours.length > 0
        ? opts.preferredHours
        : presetSpec?.preferredHours ?? [12, 18];

    const startDt = opts.startDate ? new Date(opts.startDate) : new Date(Date.now() + 60 * 60_000);
    const safeStartMs = Number.isNaN(startDt.getTime()) ? Date.now() + 60 * 60_000 : startDt.getTime();
    const endDt = new Date(safeStartMs + durationDays * 86400_000);
    const campaignId = `cmp_${crypto.randomBytes(6).toString("hex")}`;
    const now = new Date().toISOString();
    const status: CampaignStatus = opts.activateImmediately === false ? "draft" : "active";

    // Pre-build smart slot hours per platform if enabled
    const hoursByPlatform = new Map<SocialPlatform, number[]>();
    for (const acc of validAccounts) {
      if (hoursByPlatform.has(acc.platform)) continue;
      if (useSmart) {
        const rec = this.recommendSlots({
          accountIds: [acc.id],
          daysAhead: 7,
          count: Math.max(4, postsPerDay * 2),
          minGapHours,
        });
        const uniqueHours = [...new Set(rec.recommendations.map((r) => r.localHour))];
        hoursByPlatform.set(
          acc.platform,
          uniqueHours.length >= postsPerDay ? uniqueHours : [...uniqueHours, ...PLATFORM_CAPABILITIES[acc.platform].peakHoursLocal],
        );
      } else {
        hoursByPlatform.set(acc.platform, preferredHours);
      }
    }

    const scheduledPosts: ScheduledPostRecord[] = [];
    const usedProjectAccountDay = new Set<string>();
    const lastUsedProjectAccountMs = new Map<string, number>();

    this.db.transaction(() => {
      this.db.run(
        `INSERT INTO campaigns (
          id, name, preset, status, target_account_ids_json, project_ids_json,
          metadata_template_id, tone, language, start_date, end_date, timezone,
          posts_per_day, preferred_hours_json, use_smart_scheduler, avoid_duplicates,
          min_gap_hours, cooldown_days_per_project, total_planned_posts, published_posts_count,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?)`,
        campaignId,
        opts.name.trim(),
        opts.preset,
        status,
        JSON.stringify(validAccounts.map((a) => a.id)),
        JSON.stringify(opts.projects.map((p) => p.id)),
        opts.metadataTemplateId ?? null,
        tone,
        language,
        new Date(safeStartMs).toISOString(),
        endDt.toISOString(),
        opts.timezone ?? "UTC",
        postsPerDay,
        JSON.stringify(preferredHours),
        useSmart ? 1 : 0,
        avoidDuplicates ? 1 : 0,
        minGapHours,
        cooldownDays,
        now,
        now,
      );

      let projectIdx = 0;
      const maxSlotsPerAccount = Math.min(opts.projects.length, durationDays * postsPerDay);

      for (let slot = 0; slot < maxSlotsPerAccount; slot++) {
        const project = opts.projects[projectIdx % opts.projects.length]!;
        projectIdx += 1;

        const dayOffset = Math.floor(slot / postsPerDay);
        const slotInDay = slot % postsPerDay;

        // Generate tailored metadata once for all platforms on this project
        const uniquePlatforms = [...new Set(validAccounts.map((a) => a.platform))];
        const metaList = this.metadataGen.generateForPlatforms({
          project,
          platforms: uniquePlatforms,
          tone,
          language,
          templateId: opts.metadataTemplateId,
        });
        const metaByPlatform = new Map(metaList.map((m) => [m.platform, m]));

        for (let accIdx = 0; accIdx < validAccounts.length; accIdx++) {
          const acc = validAccounts[accIdx]!;
          const hours = hoursByPlatform.get(acc.platform) ?? preferredHours;
          const chosenHour = hours[slotInDay % hours.length] ?? 18;

          const slotDt = new Date(safeStartMs + dayOffset * 86400_000);
          slotDt.setHours(chosenHour, (accIdx * 15) % 60, 0, 0); // stagger cross-platform drops by 15 min
          if (slotDt.getTime() < safeStartMs) {
            slotDt.setTime(slotDt.getTime() + 86400_000);
          }

          const paKey = `${project.id}:${acc.id}`;
          const prevMs = lastUsedProjectAccountMs.get(paKey);
          if (avoidDuplicates && prevMs && slotDt.getTime() - prevMs < cooldownDays * 86400_000) {
            continue;
          }
          const dayKey = `${paKey}:${slotDt.toISOString().slice(0, 10)}`;
          if (avoidDuplicates && usedProjectAccountDay.has(dayKey)) {
            continue;
          }

          usedProjectAccountDay.add(dayKey);
          lastUsedProjectAccountMs.set(paKey, slotDt.getTime());

          const meta = metaByPlatform.get(acc.platform)!;
          const postId = `post_${crypto.randomBytes(8).toString("hex")}`;
          const dedupeKey = buildPostDedupeKey({
            projectId: project.id,
            accountId: acc.id,
            scheduledAt: slotDt.toISOString(),
            campaignId,
            uniqueSalt: avoidDuplicates ? undefined : postId,
          });
          const postStatus: ScheduledPostStatus = status === "active" ? "scheduled" : "draft";

          this.db.run(
            `INSERT INTO scheduled_posts (
              id, project_id, account_id, platform, campaign_id, export_template_id,
              status, priority, scheduled_at, timezone, title, caption, description,
              hashtags_json, keywords_json, cta, tone, language, visibility,
              platform_options_json, dedupe_key, smart_score, created_by, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'public', '{}', ?, ?, ?, ?, ?)`,
            postId,
            project.id,
            acc.id,
            acc.platform,
            campaignId,
            opts.exportTemplateId ?? null,
            postStatus,
            60,
            slotDt.toISOString(),
            opts.timezone ?? "UTC",
            meta.title,
            meta.caption,
            meta.description,
            JSON.stringify(meta.hashtags),
            JSON.stringify(meta.keywords),
            meta.cta,
            tone,
            language,
            dedupeKey,
            meta.hookScore,
            opts.createdBy === "mcp" ? "mcp" : "campaign",
            now,
            now,
          );

          const postRow = this.db.get("SELECT * FROM scheduled_posts WHERE id = ?", postId);
          if (postRow) {
            const post = rowToScheduledPost(postRow);
            if (status === "active") {
              post.jobId = opts.enqueuePostFn(post);
            }
            scheduledPosts.push(post);
          }
        }
      }

      this.db.run(
        "UPDATE campaigns SET total_planned_posts = ?, updated_at = ? WHERE id = ?",
        scheduledPosts.length,
        now,
        campaignId,
      );
    });

    return {
      campaign: this.getCampaign(campaignId)!,
      scheduledPosts,
    };
  }

  updateCampaignAction(
    campaignId: string,
    action: "activate" | "pause" | "cancel",
    enqueuePostFn: (post: ScheduledPostRecord) => string,
  ): CampaignRecord {
    const campaign = this.getCampaign(campaignId);
    if (!campaign) throw new Error(`Campaign '${campaignId}' not found`);
    const now = new Date().toISOString();

    this.db.transaction(() => {
      if (action === "pause") {
        this.db.run("UPDATE campaigns SET status = 'paused', updated_at = ? WHERE id = ?", now, campaignId);
        this.db.run(
          `UPDATE queue_jobs SET state = 'canceled', updated_at = ?
           WHERE scheduled_post_id IN (SELECT id FROM scheduled_posts WHERE campaign_id = ?)
             AND state IN ('pending', 'scheduled', 'retrying')`,
          now,
          campaignId,
        );
        this.db.run(
          "UPDATE scheduled_posts SET status = 'draft', updated_at = ? WHERE campaign_id = ? AND status IN ('pending', 'scheduled', 'retrying')",
          now,
          campaignId,
        );
      } else if (action === "cancel") {
        this.db.run("UPDATE campaigns SET status = 'canceled', updated_at = ? WHERE id = ?", now, campaignId);
        this.db.run(
          `UPDATE queue_jobs SET state = 'canceled', updated_at = ?
           WHERE scheduled_post_id IN (SELECT id FROM scheduled_posts WHERE campaign_id = ?)
             AND state IN ('pending', 'scheduled', 'retrying')`,
          now,
          campaignId,
        );
        this.db.run(
          "UPDATE scheduled_posts SET status = 'canceled', updated_at = ? WHERE campaign_id = ? AND status NOT IN ('published')",
          now,
          campaignId,
        );
      } else {
        this.db.run("UPDATE campaigns SET status = 'active', updated_at = ? WHERE id = ?", now, campaignId);
        const drafts = this.db
          .all(
            "SELECT * FROM scheduled_posts WHERE campaign_id = ? AND status = 'draft'",
            campaignId,
          )
          .map(rowToScheduledPost);
        for (const post of drafts) {
          this.db.run(
            "UPDATE scheduled_posts SET status = 'scheduled', updated_at = ? WHERE id = ?",
            now,
            post.id,
          );
          enqueuePostFn({ ...post, status: "scheduled" });
        }
      }
    });

    return this.getCampaign(campaignId)!;
  }

  getCalendarPosts(opts: {
    fromIso?: string;
    toIso?: string;
    platform?: SocialPlatform;
    accountId?: string;
    status?: ScheduledPostStatus;
  }): ScheduledPostRecord[] {
    const clauses: string[] = [];
    const params: Array<string | number> = [];

    if (opts.fromIso) {
      clauses.push("(sp.scheduled_at IS NULL OR sp.scheduled_at >= ?)");
      params.push(opts.fromIso);
    }
    if (opts.toIso) {
      clauses.push("(sp.scheduled_at IS NULL OR sp.scheduled_at <= ?)");
      params.push(opts.toIso);
    }
    if (opts.platform) {
      clauses.push("sp.platform = ?");
      params.push(opts.platform);
    }
    if (opts.accountId) {
      clauses.push("sp.account_id = ?");
      params.push(opts.accountId);
    }
    if (opts.status) {
      clauses.push("sp.status = ?");
      params.push(opts.status);
    }

    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
    const rows = this.db.all(
      `SELECT sp.*, a.display_name AS account_display_name,
              pp.external_url AS external_url,
              (SELECT qj.id FROM queue_jobs qj WHERE qj.scheduled_post_id = sp.id ORDER BY qj.created_at DESC LIMIT 1) AS job_id
       FROM scheduled_posts sp
       LEFT JOIN accounts a ON a.id = sp.account_id
       LEFT JOIN published_posts pp ON pp.scheduled_post_id = sp.id
       ${where}
       ORDER BY COALESCE(sp.scheduled_at, sp.created_at) ASC`,
      ...params,
    );
    return rows.map(rowToScheduledPost);
  }

  reschedulePosts(
    updates: Array<{ id: string; scheduledAt: string; priority?: number }>,
  ): ScheduledPostRecord[] {
    const now = new Date().toISOString();
    const updated: ScheduledPostRecord[] = [];
    this.db.transaction(() => {
      for (const u of updates) {
        const dt = new Date(u.scheduledAt);
        if (Number.isNaN(dt.getTime())) continue;
        const iso = dt.toISOString();
        const existing = this.db.get("SELECT * FROM scheduled_posts WHERE id = ?", u.id);
        if (!existing) continue;
        const currentStatus = String(existing.status);
        if (currentStatus === "published" || currentStatus === "publishing") continue;

        const nextStatus = currentStatus === "draft" ? "scheduled" : currentStatus;
        const nextPriority = u.priority ?? Number(existing.priority ?? 50);
        const dedupeKey = buildPostDedupeKey({
          projectId: String(existing.project_id),
          accountId: String(existing.account_id),
          scheduledAt: iso,
          campaignId: typeof existing.campaign_id === "string" ? existing.campaign_id : null,
        });

        this.db.run(
          `UPDATE scheduled_posts
           SET scheduled_at = ?, priority = ?, status = ?, dedupe_key = ?, updated_at = ?
           WHERE id = ?`,
          iso,
          nextPriority,
          nextStatus,
          dedupeKey,
          now,
          u.id,
        );
        const updatedJobs = this.db.run(
          `UPDATE queue_jobs
           SET run_after = ?, priority = ?, state = CASE WHEN state = 'pending' THEN 'scheduled' ELSE state END, updated_at = ?
           WHERE scheduled_post_id = ? AND state IN ('pending', 'scheduled', 'retrying')`,
          iso,
          nextPriority,
          now,
          u.id,
        );
        if (currentStatus === "draft" && nextStatus === "scheduled" && updatedJobs.changes === 0) {
          const jobId = `job_${crypto.randomBytes(8).toString("hex")}`;
          const accountId = String(existing.account_id);
          const platform = String(existing.platform);
          const jobState = Date.parse(iso) <= Date.now() ? "pending" : "scheduled";
          const idempotencyKey = crypto
            .createHash("sha256")
            .update(`${u.id}:${accountId}:${platform}`)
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
              updated_at = excluded.updated_at`,
            jobId,
            u.id,
            accountId,
            platform,
            jobState,
            nextPriority,
            idempotencyKey,
            iso,
            now,
            now,
          );
        }
        const row = this.db.get("SELECT * FROM scheduled_posts WHERE id = ?", u.id);
        if (row) updated.push(rowToScheduledPost(row));
      }
    });
    return updated;
  }
}
