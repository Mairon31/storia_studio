import { createReadStream } from "node:fs";
import fs from "node:fs/promises";
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { parseByteRangeHeader } from "../dataPaths.js";
import { z } from "zod";
import {
  BitratePresetSchema,
  CAMPAIGN_PRESETS,
  CampaignPresetSchema,
  ContentLanguageSchema,
  ContentToneSchema,
  IdSchema,
  PLATFORM_CAPABILITIES,
  PostVisibilitySchema,
  ProjectAutoPublishConfigSchema,
  ProjectWorkflowStatusSchema,
  PublishBridgeProviderSchema,
  PublishJobStateSchema,
  ScheduledPostStatusSchema,
  SocialAspectRatioSchema,
  SocialPlatformSchema,
} from "@storia/schema";
import { checkStrictLocalAdminRequest } from "../secretVault.js";
import type { ProjectStorage } from "../storage.js";
import type { PublisherManager } from "./publisherManager.js";

function requireLocalAdmin(req: FastifyRequest, reply: FastifyReply): boolean {
  const admin = checkStrictLocalAdminRequest(req);
  if (!admin.ok) {
    void reply.status(403).send({
      error: "local_admin_required",
      message: admin.reason,
    });
    return false;
  }
  return true;
}

export function registerPublisherRoutes(
  app: FastifyInstance,
  deps: {
    publisher: PublisherManager;
    storage: ProjectStorage;
    getServerOrigin: () => string;
    broadcastProjectUpdate: (project: import("@storia/schema").Project, source: string) => void;
  },
): void {
  const { publisher, storage, getServerOrigin, broadcastProjectUpdate } = deps;

  // Platform catalog & presets metadata
  app.get("/api/publisher/meta", async () => ({
    platforms: Object.values(PLATFORM_CAPABILITIES),
    campaignPresets: Object.values(CAMPAIGN_PRESETS),
    oauthApps: publisher.accounts.getOAuthAppStatus(),
    bridges: publisher.bridges.listBridgeStatuses(),
  }));

  // Project completion status transition endpoint (triggers Auto Publisher pipeline when -> "completed")
  app.patch("/api/projects/:id/status", async (req, reply) => {
    const { id } = z.object({ id: IdSchema }).parse(req.params);
    const body = z
      .object({
        status: ProjectWorkflowStatusSchema,
        autoPublish: ProjectAutoPublishConfigSchema.partial().optional(),
      })
      .parse(req.body ?? {});

    const existing = await storage.get(id);
    if (!existing) {
      return reply.status(404).send({ error: "not_found", message: `Project '${id}' not found` });
    }
    const prevStatus = existing.status;
    const next = {
      ...existing,
      status: body.status,
      autoPublish: body.autoPublish
        ? ProjectAutoPublishConfigSchema.parse({ ...(existing.autoPublish ?? {}), ...body.autoPublish })
        : existing.autoPublish,
      updatedAt: new Date().toISOString(),
    };
    const saved = await storage.save(next);
    broadcastProjectUpdate(saved, "api");
    const autoPublishResult = await publisher.onProjectStatusTransition(prevStatus, saved);
    return reply.status(200).send({ project: saved, autoPublishResult });
  });

  // ============================================================================
  // ACCOUNTS & OAUTH2 CENTER (AES-256-GCM Vault)
  // ============================================================================

  app.get("/api/publisher/accounts", async (req) => {
    const q = z.object({ platform: SocialPlatformSchema.optional() }).parse(req.query ?? {});
    const refreshSummary = await publisher.accounts
      .refreshExpiringAccounts({ platform: q.platform, maxWaitMs: 4000 })
      .catch(() => ({ refreshedAccountIds: [] as string[] }));
    for (const accountId of refreshSummary.refreshedAccountIds) {
      publisher.emit({
        type: "publisher.account.updated",
        payload: { accountId, status: "connected", reason: "auto_refreshed" },
      });
    }
    return {
      accounts: publisher.accounts.listAccounts(q.platform),
      oauthApps: publisher.accounts.getOAuthAppStatus(),
      bridges: publisher.bridges.listBridgeStatuses(),
    };
  });

  // ============================================================================
  // MULTI-PLATFORM BRIDGE INTEGRATIONS (PUBLER · BUFFER GRAPHQL · METRICOOL)
  // ============================================================================

  app.get("/api/publisher/bridges", async () => ({
    bridges: publisher.bridges.listBridgeStatuses(),
  }));

  app.post("/api/publisher/bridges/:provider/config", async (req, reply) => {
    if (!requireLocalAdmin(req, reply)) return;
    const { provider } = z.object({ provider: PublishBridgeProviderSchema }).parse(req.params);
    const body = z
      .object({
        apiKey: z.string().max(1000).optional(),
        workspaceId: z.string().max(200).nullable().optional(),
        organizationId: z.string().max(200).nullable().optional(),
        userId: z.string().max(200).nullable().optional(),
        blogId: z.string().max(200).nullable().optional(),
        syncImmediately: z.boolean().optional().default(true),
      })
      .parse(req.body ?? {});

    const bridge = publisher.bridges.saveBridgeConfig({
      provider,
      apiKey: body.apiKey,
      workspaceId: body.workspaceId,
      organizationId: body.organizationId,
      userId: body.userId,
      blogId: body.blogId,
    });

    if (body.syncImmediately) {
      try {
        const synced = await publisher.bridges.syncBridgeAccounts(provider);
        publisher.emit({
          type: "publisher.account.updated",
          payload: { provider, importedCount: synced.imported.length },
        });
        return {
          ok: true,
          bridge: synced.bridge,
          imported: synced.imported,
          bridges: publisher.bridges.listBridgeStatuses(),
          accounts: publisher.accounts.listAccounts(),
        };
      } catch (err) {
        return reply.status(200).send({
          ok: false,
          saved: true,
          syncError: err instanceof Error ? err.message : String(err),
          bridge: publisher.bridges.listBridgeStatuses().find((b) => b.provider === provider) ?? bridge,
          bridges: publisher.bridges.listBridgeStatuses(),
          accounts: publisher.accounts.listAccounts(),
        });
      }
    }

    return {
      ok: true,
      bridge,
      bridges: publisher.bridges.listBridgeStatuses(),
      accounts: publisher.accounts.listAccounts(),
    };
  });

  app.post("/api/publisher/bridges/:provider/sync", async (req, reply) => {
    if (!requireLocalAdmin(req, reply)) return;
    const { provider } = z.object({ provider: PublishBridgeProviderSchema }).parse(req.params);
    try {
      const synced = await publisher.bridges.syncBridgeAccounts(provider);
      publisher.emit({
        type: "publisher.account.updated",
        payload: { provider, importedCount: synced.imported.length },
      });
      return {
        ok: true,
        bridge: synced.bridge,
        imported: synced.imported,
        bridges: publisher.bridges.listBridgeStatuses(),
        accounts: publisher.accounts.listAccounts(),
      };
    } catch (err) {
      return reply.status(400).send({
        error: "bridge_sync_failed",
        message: err instanceof Error ? err.message : String(err),
        bridges: publisher.bridges.listBridgeStatuses(),
      });
    }
  });

  app.delete("/api/publisher/bridges/:provider", async (req, reply) => {
    if (!requireLocalAdmin(req, reply)) return;
    const { provider } = z.object({ provider: PublishBridgeProviderSchema }).parse(req.params);
    const q = z
      .object({ keepAccounts: z.enum(["true", "false"]).optional() })
      .parse(req.query ?? {});
    const res = publisher.bridges.disconnectBridge(provider, q.keepAccounts !== "true");
    publisher.emit({
      type: "publisher.account.updated",
      payload: { provider, deleted: res.deleted, removedAccounts: res.removedAccounts },
    });
    return {
      ok: true,
      ...res,
      bridges: publisher.bridges.listBridgeStatuses(),
      accounts: publisher.accounts.listAccounts(),
    };
  });

  app.post("/api/publisher/accounts/oauth-app", async (req, reply) => {
    if (!requireLocalAdmin(req, reply)) return;
    const body = z
      .object({
        platform: SocialPlatformSchema,
        clientId: z.string().min(3).max(240),
        clientSecret: z.string().max(400).optional(),
      })
      .parse(req.body ?? {});
    const saved = publisher.accounts.saveOAuthAppConfig(body);
    return { ok: true, ...saved, oauthApps: publisher.accounts.getOAuthAppStatus() };
  });

  app.post("/api/publisher/accounts/oauth/start", async (req, reply) => {
    if (!requireLocalAdmin(req, reply)) return;
    const body = z
      .object({
        platform: SocialPlatformSchema,
        redirectUri: z.string().url().optional(),
      })
      .parse(req.body ?? {});
    const redirectUri = body.redirectUri ?? `${getServerOrigin()}/api/publisher/oauth/callback`;
    return publisher.accounts.beginOAuthConnect({
      platform: body.platform,
      redirectUri,
    });
  });

  app.get("/api/publisher/oauth/callback", async (req, reply) => {
    const q = z
      .object({
        code: z.string().optional(),
        state: z.string().optional(),
        error: z.string().optional(),
        error_description: z.string().optional(),
      })
      .parse(req.query ?? {});

    reply.header("Content-Type", "text/html; charset=utf-8");
    if (q.error || !q.code || !q.state) {
      const msg = (q.error_description || q.error || "Missing authorization code").replace(/[<>&"]/g, "");
      return reply
        .status(400)
        .send(`<!doctype html><html><body style="font-family:sans-serif;background:#0e1017;color:#fca5a5;padding:32px"><h2>OAuth Connection Failed</h2><p>${msg}</p></body></html>`);
    }
    try {
      const account = await publisher.accounts.completeOAuthCallback({
        code: q.code,
        state: q.state,
      });
      publisher.emit({ type: "publisher.account.updated", payload: { accountId: account.id, platform: account.platform } });
      const escapeHtml = (value: string) =>
        value
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#39;");
      const safeDisplayName = escapeHtml(String(account.displayName ?? ""));
      const safePlatform = escapeHtml(String(account.platform ?? ""));
      const safePayload = JSON.stringify({
        type: "storia-oauth-complete",
        platform: account.platform,
        accountId: account.id,
      }).replace(/</g, "\\u003c");
      return reply
        .status(200)
        .send(
          `<!doctype html><html><body style="font-family:Inter,system-ui,sans-serif;background:#0b0c10;color:#f3f4f6;padding:36px">
            <h2 style="color:#6ee7b7;margin:0 0 8px">Connected to Storia Studio</h2>
            <p style="color:#a1a7b3;margin:0">${safeDisplayName} (${safePlatform}) is encrypted with AES-256-GCM and ready to publish. You can close this window.</p>
            <script>
              try {
                if (window.opener) {
                  window.opener.postMessage(${safePayload}, window.location.origin);
                }
              } catch {}
              setTimeout(() => window.close(), 1400);
            </script>
          </body></html>`,
        );
    } catch (err) {
      const msg = (err instanceof Error ? err.message : String(err)).replace(/[<>&"]/g, "");
      return reply
        .status(400)
        .send(`<!doctype html><html><body style="font-family:sans-serif;background:#0e1017;color:#fca5a5;padding:32px"><h2>OAuth Error</h2><p>${msg}</p></body></html>`);
    }
  });

  app.post("/api/publisher/accounts/connect", async (req, reply) => {
    if (!requireLocalAdmin(req, reply)) return;
    const body = z
      .object({
        platform: SocialPlatformSchema,
        displayName: z.string().min(1).max(120),
        handle: z.string().max(120).optional(),
        externalAccountId: z.string().max(160).optional(),
        accountType: z.string().max(60).optional(),
        connectionMode: z.enum(["oauth", "sandbox"]).optional(),
        accessToken: z.string().max(4000).optional(),
        refreshToken: z.string().max(4000).optional(),
        tokenExpiresAt: z.string().datetime().nullable().optional(),
        dailyPostLimit: z.number().int().min(1).max(200).optional(),
      })
      .parse(req.body ?? {});

    const account = publisher.accounts.upsertConnectedAccount(body);
    publisher.emit({ type: "publisher.account.updated", payload: { accountId: account.id, platform: account.platform } });
    return reply.status(201).send({ account });
  });

  app.post("/api/publisher/accounts/:id/validate", async (req, reply) => {
    if (!requireLocalAdmin(req, reply)) return;
    const { id } = z.object({ id: IdSchema }).parse(req.params);
    const account = await publisher.accounts.validateAccount(id);
    publisher.emit({ type: "publisher.account.updated", payload: { accountId: account.id, status: account.status } });
    return { account };
  });

  app.delete("/api/publisher/accounts/:id", async (req, reply) => {
    if (!requireLocalAdmin(req, reply)) return;
    const { id } = z.object({ id: IdSchema }).parse(req.params);
    const res = publisher.accounts.disconnectAccount(id);
    publisher.emit({ type: "publisher.account.updated", payload: { accountId: id, deleted: res.deleted } });
    return res;
  });

  // ============================================================================
  // EXPORT TEMPLATES & TEMPORARY SIGNED MEDIA STAGE (FOR META/IG REELS PULL)
  // ============================================================================

  app.get("/api/publisher/export-templates", async (req) => {
    const q = z.object({ platform: SocialPlatformSchema.optional() }).parse(req.query ?? {});
    return { templates: publisher.exportTemplates.listTemplates(q.platform) };
  });

  app.post("/api/publisher/export-templates", async (req, reply) => {
    const body = z
      .object({
        id: IdSchema.optional(),
        name: z.string().min(1).max(120),
        platform: SocialPlatformSchema.nullable().optional(),
        aspectRatio: SocialAspectRatioSchema.optional(),
        width: z.number().int().min(360).max(3840),
        height: z.number().int().min(360).max(3840),
        fps: z.union([z.literal(24), z.literal(30), z.literal(60)]).optional(),
        bitratePreset: BitratePresetSchema.optional(),
        videoBitrateKbps: z.number().int().min(1000).max(100_000).optional(),
        audioBitrateKbps: z.number().int().min(96).max(320).optional(),
        loudnessLufs: z.number().min(-24).max(-10).optional(),
        burnSubtitles: z.boolean().optional(),
        maxDurationSec: z.number().int().positive().nullable().optional(),
        isDefault: z.boolean().optional(),
      })
      .parse(req.body ?? {});
    const template = publisher.exportTemplates.upsertTemplate(body);
    return reply.status(201).send({ template });
  });

  app.delete("/api/publisher/export-templates/:id", async (req) => {
    const { id } = z.object({ id: IdSchema }).parse(req.params);
    return { deleted: publisher.exportTemplates.deleteTemplate(id) };
  });

  const serveStagedMedia = async (req: FastifyRequest, reply: FastifyReply, headOnly: boolean) => {
    const { token } = z.object({ token: z.string().min(16).max(140) }).parse(req.params);
    const filePath = publisher.resolveMediaStageToken(token);
    if (!filePath) {
      return reply.status(404).send({ error: "expired_or_invalid_stage_token" });
    }
    try {
      const st = await fs.stat(filePath);
      const total = st.size;
      reply.header("Content-Type", "video/mp4");
      reply.header("Accept-Ranges", "bytes");
      reply.header("Cache-Control", "no-store");

      if (headOnly) {
        reply.header("Content-Length", String(total));
        return reply.status(200).send();
      }

      const rangeHeader = typeof req.headers.range === "string" ? req.headers.range : "";
      if (rangeHeader && /^bytes=\d*-\d*$/i.test(rangeHeader.trim())) {
        const parsed = parseByteRangeHeader(rangeHeader, total);
        if (parsed === "unsatisfiable") {
          reply.header("Content-Range", `bytes */${total}`);
          return reply.status(416).send();
        }
        if (parsed) {
          reply.header("Content-Range", `bytes ${parsed.start}-${parsed.end}/${total}`);
          reply.header("Content-Length", String(parsed.end - parsed.start + 1));
          return reply.status(206).send(createReadStream(filePath, { start: parsed.start, end: parsed.end }));
        }
      }

      reply.header("Content-Length", String(total));
      return reply.status(200).send(createReadStream(filePath));
    } catch {
      return reply.status(404).send({ error: "artifact_not_found" });
    }
  };

  app.get("/api/publisher/media-stage/:token", { exposeHeadRoute: false }, (req, reply) =>
    serveStagedMedia(req, reply, false),
  );
  app.head("/api/publisher/media-stage/:token", (req, reply) => serveStagedMedia(req, reply, true));

  // ============================================================================
  // AI METADATA GENERATOR & TEMPLATES
  // ============================================================================

  app.get("/api/publisher/metadata-templates", async () => ({
    templates: publisher.metadata.listTemplates(),
  }));

  app.post("/api/publisher/metadata-templates", async (req, reply) => {
    const body = z
      .object({
        id: IdSchema.optional(),
        name: z.string().min(1).max(120),
        platform: SocialPlatformSchema.nullable().optional(),
        tone: ContentToneSchema,
        language: ContentLanguageSchema,
        titleFormula: z.string().max(240).optional(),
        captionStructure: z.string().max(1000).optional(),
        defaultHashtags: z.array(z.string().max(64)).max(30).optional(),
        defaultCta: z.string().max(300).optional(),
        bannedWords: z.array(z.string().max(64)).max(50).optional(),
        includeChapters: z.boolean().optional(),
      })
      .parse(req.body ?? {});
    const template = publisher.metadata.saveTemplate(body);
    return reply.status(201).send({ template });
  });

  app.post("/api/publisher/metadata/generate", async (req, reply) => {
    const body = z
      .object({
        projectId: IdSchema,
        platforms: z.array(SocialPlatformSchema).min(1),
        tone: ContentToneSchema.default("viral"),
        language: ContentLanguageSchema.default("en"),
        templateId: IdSchema.nullable().optional(),
        customInstructions: z.string().max(500).optional(),
      })
      .parse(req.body ?? {});

    const project = await storage.get(body.projectId);
    if (!project) {
      return reply.status(404).send({ error: "not_found", message: `Project '${body.projectId}' not found` });
    }
    const variants = publisher.metadata.generateForPlatforms({
      project,
      platforms: body.platforms,
      tone: body.tone,
      language: body.language,
      templateId: body.templateId,
      customInstructions: body.customInstructions,
    });
    return { projectId: project.id, variants };
  });

  // ============================================================================
  // PUBLISH, SCHEDULE, CALENDAR & SMART SCHEDULER
  // ============================================================================

  const publishScheduleSchema = z.object({
    projectId: IdSchema,
    accountIds: z.array(IdSchema).min(1),
    immediate: z.boolean().optional(),
    scheduledAt: z.string().datetime().nullable().optional(),
    useSmartScheduler: z.boolean().optional(),
    asDraft: z.boolean().optional(),
    timezone: z.string().max(80).optional(),
    priority: z.number().int().min(1).max(100).optional(),
    exportTemplateId: IdSchema.nullable().optional(),
    tone: ContentToneSchema.optional(),
    language: ContentLanguageSchema.optional(),
    visibility: PostVisibilitySchema.optional(),
    metadataOverrides: z
      .record(
        SocialPlatformSchema,
        z.object({
          title: z.string().max(300).optional(),
          caption: z.string().max(5000).optional(),
          description: z.string().max(5000).optional(),
          hashtags: z.array(z.string().max(64)).max(30).optional(),
          keywords: z.array(z.string().max(64)).max(30).optional(),
          cta: z.string().max(300).optional(),
        }),
      )
      .optional(),
    platformOptions: z.record(z.unknown()).optional(),
    createdBy: z.enum(["user", "mcp"]).optional(),
  });

  app.post("/api/publisher/publish", async (req, reply) => {
    const body = publishScheduleSchema.parse(req.body ?? {});
    const project = await storage.get(body.projectId);
    if (!project) {
      return reply.status(404).send({ error: "not_found", message: `Project '${body.projectId}' not found` });
    }
    const result = await publisher.createAndEnqueuePosts({
      ...body,
      project,
      immediate: body.immediate ?? (!body.scheduledAt && !body.useSmartScheduler && !body.asDraft),
    });
    return reply.status(201).send(result);
  });

  app.post("/api/publisher/schedule", async (req, reply) => {
    const body = publishScheduleSchema.parse(req.body ?? {});
    const project = await storage.get(body.projectId);
    if (!project) {
      return reply.status(404).send({ error: "not_found", message: `Project '${body.projectId}' not found` });
    }
    const result = await publisher.createAndEnqueuePosts({
      ...body,
      project,
      immediate: false,
      useSmartScheduler: body.useSmartScheduler ?? !body.scheduledAt,
    });
    return reply.status(201).send(result);
  });

  app.get("/api/publisher/calendar", async (req) => {
    const q = z
      .object({
        from: z.string().optional(),
        to: z.string().optional(),
        platform: SocialPlatformSchema.optional(),
        accountId: IdSchema.optional(),
        status: ScheduledPostStatusSchema.optional(),
      })
      .parse(req.query ?? {});
    const posts = publisher.scheduler.getCalendarPosts({
      fromIso: q.from,
      toIso: q.to,
      platform: q.platform,
      accountId: q.accountId,
      status: q.status,
    });
    // Enrich with project names
    const summaries = await storage.list();
    const nameById = new Map(summaries.map((s) => [s.id, s.name]));
    return {
      posts: posts.map((p) => ({
        ...p,
        projectName: nameById.get(p.projectId) ?? p.projectId,
      })),
    };
  });

  app.patch("/api/publisher/calendar/reschedule", async (req) => {
    const body = z
      .object({
        posts: z
          .array(
            z.object({
              id: IdSchema,
              scheduledAt: z.string().datetime(),
              priority: z.number().int().min(1).max(100).optional(),
            }),
          )
          .min(1),
      })
      .parse(req.body ?? {});
    const updated = publisher.scheduler.reschedulePosts(body.posts);
    publisher.emit({ type: "publisher.calendar.updated", payload: { count: updated.length } });
    return { updated };
  });

  app.post("/api/publisher/scheduler/recommend", async (req) => {
    const body = z
      .object({
        platforms: z.array(SocialPlatformSchema).optional(),
        accountIds: z.array(IdSchema).optional(),
        startFromIso: z.string().datetime().optional(),
        daysAhead: z.number().int().min(1).max(30).optional(),
        count: z.number().int().min(1).max(40).optional(),
        minGapHours: z.number().int().min(1).max(48).optional(),
      })
      .parse(req.body ?? {});
    return publisher.scheduler.recommendSlots(body);
  });

  // ============================================================================
  // AUTOMATED CAMPAIGNS
  // ============================================================================

  app.get("/api/publisher/campaigns", async () => ({
    campaigns: publisher.scheduler.listCampaigns(),
    presets: Object.values(CAMPAIGN_PRESETS),
  }));

  app.post("/api/publisher/campaigns", async (req, reply) => {
    const body = z
      .object({
        name: z.string().min(1).max(140),
        preset: CampaignPresetSchema.default("daily_growth"),
        projectIds: z.array(IdSchema).min(1),
        accountIds: z.array(IdSchema).min(1),
        startDate: z.string().datetime().optional(),
        durationDays: z.number().int().min(1).max(90).optional(),
        postsPerDay: z.number().int().min(1).max(12).optional(),
        preferredHours: z.array(z.number().int().min(0).max(23)).optional(),
        timezone: z.string().max(80).optional(),
        useSmartScheduler: z.boolean().optional(),
        avoidDuplicates: z.boolean().optional(),
        minGapHours: z.number().int().min(1).max(48).optional(),
        cooldownDaysPerProject: z.number().int().min(1).max(90).optional(),
        tone: ContentToneSchema.optional(),
        language: ContentLanguageSchema.optional(),
        metadataTemplateId: IdSchema.nullable().optional(),
        exportTemplateId: IdSchema.nullable().optional(),
        activateImmediately: z.boolean().optional(),
        createdBy: z.enum(["user", "mcp"]).optional(),
      })
      .parse(req.body ?? {});

    const projects = [];
    for (const pid of body.projectIds) {
      const proj = await storage.get(pid);
      if (proj) projects.push(proj);
    }
    if (projects.length === 0) {
      return reply.status(404).send({ error: "not_found", message: "None of the specified projectIds exist." });
    }

    const created = publisher.scheduler.createCampaign({
      ...body,
      projects,
      enqueuePostFn: (post) => publisher.enqueueScheduledPost(post, false),
    });
    publisher.emit({
      type: "publisher.calendar.updated",
      payload: { campaignId: created.campaign.id, count: created.scheduledPosts.length },
    });
    return reply.status(201).send(created);
  });

  app.post("/api/publisher/campaigns/:id/action", async (req) => {
    const { id } = z.object({ id: IdSchema }).parse(req.params);
    const body = z.object({ action: z.enum(["activate", "pause", "cancel"]) }).parse(req.body ?? {});
    const campaign = publisher.scheduler.updateCampaignAction(id, body.action, (post) =>
      publisher.enqueueScheduledPost(post, false),
    );
    publisher.emit({ type: "publisher.calendar.updated", payload: { campaignId: id, action: body.action } });
    return { campaign };
  });

  // ============================================================================
  // PUBLISHING QUEUE & JOB LOGS
  // ============================================================================

  app.get("/api/publisher/queue", async (req) => {
    const q = z
      .object({
        state: PublishJobStateSchema.optional(),
        platform: SocialPlatformSchema.optional(),
        accountId: IdSchema.optional(),
        limit: z.coerce.number().int().min(1).max(200).optional(),
      })
      .parse(req.query ?? {});
    const jobs = publisher.listQueueJobs(q);
    const summaries = await storage.list();
    const nameById = new Map(summaries.map((s) => [s.id, s.name]));
    return {
      jobs: jobs.map((j) => ({
        ...j,
        projectName: nameById.get(j.projectId) ?? j.projectName,
      })),
    };
  });

  app.post("/api/publisher/queue/process", async () => {
    const processed = await publisher.processDueJobs();
    return { processed };
  });

  app.post("/api/publisher/queue/:jobId/cancel", async (req) => {
    const { jobId } = z.object({ jobId: IdSchema }).parse(req.params);
    const body = z.object({ reason: z.string().max(240).optional() }).parse(req.body ?? {});
    return publisher.cancelPublication({ jobId, reason: body.reason });
  });

  app.post("/api/publisher/cancel", async (req) => {
    const body = z
      .object({
        jobId: IdSchema.optional(),
        scheduledPostId: IdSchema.optional(),
        reason: z.string().max(240).optional(),
      })
      .parse(req.body ?? {});
    return publisher.cancelPublication(body);
  });

  app.post("/api/publisher/queue/:jobId/retry", async (req, reply) => {
    const { jobId } = z.object({ jobId: IdSchema }).parse(req.params);
    const job = publisher.retryJob(jobId);
    if (!job) return reply.status(404).send({ error: "not_found", message: `Queue job '${jobId}' not found` });
    return { job };
  });

  app.get("/api/publisher/queue/:jobId/logs", async (req) => {
    const { jobId } = z.object({ jobId: IdSchema }).parse(req.params);
    return { logs: publisher.getJobLogs(jobId) };
  });

  // ============================================================================
  // ANALYTICS DASHBOARD & REPORTS
  // ============================================================================

  app.get("/api/publisher/analytics", async (req) => {
    const q = z
      .object({
        days: z.coerce.number().int().min(1).max(365).optional(),
        platform: SocialPlatformSchema.optional(),
        accountId: IdSchema.optional(),
        projectId: IdSchema.optional(),
      })
      .parse(req.query ?? {});
    const overview = publisher.analytics.getOverview({
      rangeDays: q.days ?? 30,
      platform: q.platform,
      accountId: q.accountId,
      projectId: q.projectId,
    });
    const publishedPosts = publisher.analytics.listPublishedPosts({
      platform: q.platform,
      accountId: q.accountId,
      projectId: q.projectId,
      limit: 50,
    });
    return { ...overview, publishedPosts };
  });

  app.post("/api/publisher/analytics/sync", async (req) => {
    const body = z.object({ force: z.boolean().optional() }).parse(req.body ?? {});
    const result = await publisher.analytics.syncAll(body.force ?? true);
    publisher.emit({ type: "publisher.analytics.synced", payload: result });
    return result;
  });

  app.get("/api/publisher/analytics/export", async (req, reply) => {
    const q = z
      .object({
        days: z.coerce.number().int().min(1).max(365).optional(),
        platform: SocialPlatformSchema.optional(),
        format: z.enum(["csv", "json"]).default("csv"),
      })
      .parse(req.query ?? {});
    if (q.format === "json") {
      const overview = publisher.analytics.getOverview({
        rangeDays: q.days ?? 30,
        platform: q.platform,
      });
      reply.header("Content-Type", "application/json; charset=utf-8");
      reply.header("Content-Disposition", `attachment; filename="storia-analytics-${q.days ?? 30}d.json"`);
      return reply.send(JSON.stringify(overview, null, 2));
    }
    const csv = publisher.analytics.exportCsvReport({
      rangeDays: q.days ?? 30,
      platform: q.platform,
    });
    reply.header("Content-Type", "text/csv; charset=utf-8");
    reply.header("Content-Disposition", `attachment; filename="storia-analytics-${q.days ?? 30}d.csv"`);
    return reply.send(csv);
  });
}
