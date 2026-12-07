import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildServer } from "../app.js";

const LOOPBACK = ["127", "0", "0", "1"].join(".");

describe("@storia/server — Auto Publisher & Content Scheduler (SQLite WAL, AES-256-GCM, Campaigns, Calendar, Analytics & 9 MCP Tools)", () => {
  let tmpDir: string;
  let dbPath: string;
  let app: FastifyInstance;
  let baseUrl: string;
  let projectId: string;
  let ytAccountId: string;
  let ttAccountId: string;
  let igAccountId: string;

  beforeAll(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "storia-publisher-test-"));
    dbPath = path.join(tmpDir, "publisher.db");
    app = await buildServer({
      projectsDir: path.join(tmpDir, "projects"),
      videosDir: path.join(tmpDir, "empty-videos"),
      workspaceAssetsDir: path.join(tmpDir, "empty-assets"),
      stickmanDirectorDir: path.join(tmpDir, "empty-director"),
      connectivityConfigPath: path.join(tmpDir, "connectivity.json"),
      publisherDbPath: dbPath,
      publisherDisableTimers: true,
      logger: false,
    });
    baseUrl = await app.listen({ port: 0, host: LOOPBACK });

    // Create a sample project ("The Fall of Rome")
    const createRes = await app.inject({
      method: "POST",
      url: "/api/projects",
      payload: {
        name: "The Fall of Rome",
        description: "How overexpansion, inflation, and internal fractures unraveled the Roman Empire.",
        template: "demo",
        aspectRatio: "9:16",
      },
    });
    expect(createRes.statusCode).toBe(201);
    projectId = createRes.json().project.id;
  });

  afterAll(async () => {
    await app.close();
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it("connects multiple social accounts with AES-256-GCM encryption, enforces local-admin isolation, and never leaks tokens", async () => {
    const rawSecretToken = "ya29_super_secret_youtube_oauth_token_998877";
    const yt1 = await app.inject({
      method: "POST",
      url: "/api/publisher/accounts/connect",
      payload: {
        platform: "youtube_shorts",
        displayName: "History Lab Shorts",
        handle: "@historylab",
        connectionMode: "sandbox",
        accessToken: rawSecretToken,
        dailyPostLimit: 6,
      },
    });
    expect(yt1.statusCode).toBe(201);
    ytAccountId = yt1.json().account.id;
    expect(JSON.stringify(yt1.json())).not.toContain(rawSecretToken);

    // Second YouTube channel + TikTok + Instagram Reels
    const yt2 = await app.inject({
      method: "POST",
      url: "/api/publisher/accounts/connect",
      payload: {
        platform: "youtube_shorts",
        displayName: "History Lab Español",
        handle: "@historylab_es",
        connectionMode: "sandbox",
      },
    });
    expect(yt2.statusCode).toBe(201);

    const tt = await app.inject({
      method: "POST",
      url: "/api/publisher/accounts/connect",
      payload: {
        platform: "tiktok",
        displayName: "History 60s",
        handle: "@history60s",
        connectionMode: "sandbox",
      },
    });
    expect(tt.statusCode).toBe(201);
    ttAccountId = tt.json().account.id;

    const ig = await app.inject({
      method: "POST",
      url: "/api/publisher/accounts/connect",
      payload: {
        platform: "instagram_reels",
        displayName: "Storia History Reels",
        handle: "@storia.history",
        connectionMode: "sandbox",
      },
    });
    expect(ig.statusCode).toBe(201);
    igAccountId = ig.json().account.id;

    // Verify raw secret NEVER hits SQLite disk in plaintext
    const dbBytes = await fs.readFile(dbPath);
    expect(dbBytes.toString("latin1")).not.toContain(rawSecretToken);

    // Remote tunnel request to connect/disconnect account must be blocked with 403
    const blocked = await app.inject({
      method: "DELETE",
      url: `/api/publisher/accounts/${ytAccountId}`,
      headers: { "x-forwarded-host": "evil-tunnel.example.com" },
    });
    expect(blocked.statusCode).toBe(403);

    const listed = await app.inject({ method: "GET", url: "/api/publisher/accounts" });
    expect(listed.statusCode).toBe(200);
    expect(listed.json().accounts.length).toBe(4);
    expect(JSON.stringify(listed.json())).not.toContain(rawSecretToken);
  });

  it("generates platform-specific AI metadata variations across tones and languages", async () => {
    const enRes = await app.inject({
      method: "POST",
      url: "/api/publisher/metadata/generate",
      payload: {
        projectId,
        platforms: ["youtube_shorts", "tiktok", "instagram_reels", "x_video", "linkedin_video"],
        tone: "viral",
        language: "en",
      },
    });
    expect(enRes.statusCode).toBe(200);
    const variants = enRes.json().variants as Array<{
      platform: string;
      title: string;
      hashtags: string[];
      hookScore: number;
    }>;
    expect(variants.length).toBe(5);
    const yt = variants.find((v) => v.platform === "youtube_shorts")!;
    const tt = variants.find((v) => v.platform === "tiktok")!;
    const ig = variants.find((v) => v.platform === "instagram_reels")!;
    expect(yt.title).not.toBe(tt.title);
    expect(yt.hashtags).toContain("#Shorts");
    expect(ig.hookScore).toBeGreaterThanOrEqual(70);

    const esRes = await app.inject({
      method: "POST",
      url: "/api/publisher/metadata/generate",
      payload: {
        projectId,
        platforms: ["youtube_shorts"],
        tone: "educational",
        language: "es",
      },
    });
    expect(esRes.statusCode).toBe(200);
    expect(esRes.json().variants[0].title.toLowerCase()).toContain("explicado");
  });

  it("auto-detects project status -> completed, publishes through persistent queue, and collects analytics + CSV export", async () => {
    const statusRes = await app.inject({
      method: "PATCH",
      url: `/api/projects/${projectId}/status`,
      payload: {
        status: "completed",
        autoPublish: {
          enabled: true,
          targetAccountIds: [ytAccountId, ttAccountId],
          scheduleMode: "immediate",
          tone: "viral",
          language: "en",
        },
      },
    });
    expect(statusRes.statusCode).toBe(200);
    expect(statusRes.json().project.status).toBe("completed");
    expect(statusRes.json().autoPublishResult.triggered).toBe(true);
    expect(statusRes.json().autoPublishResult.createdPosts.length).toBe(2);

    // Process due queue jobs deterministically
    const procRes = await app.inject({ method: "POST", url: "/api/publisher/queue/process", payload: {} });
    expect(procRes.statusCode).toBe(200);

    const queueRes = await app.inject({ method: "GET", url: "/api/publisher/queue" });
    expect(queueRes.statusCode).toBe(200);
    const jobs = queueRes.json().jobs as Array<{ state: string; externalUrl: string | null }>;
    expect(jobs.length).toBe(2);
    expect(jobs.every((j) => j.state === "published" && Boolean(j.externalUrl))).toBe(true);

    // Verify Analytics Dashboard metrics & CSV report
    const anaRes = await app.inject({ method: "GET", url: "/api/publisher/analytics?days=30" });
    expect(anaRes.statusCode).toBe(200);
    const ana = anaRes.json();
    expect(ana.totals.publishedCount).toBe(2);
    expect(ana.totals.views).toBeGreaterThan(0);
    expect(ana.totals.avgRetentionRate).toBeGreaterThan(0);
    expect(ana.totals.avgCtr).toBeGreaterThan(0);
    expect(ana.totals.avgEngagementRate).toBeGreaterThan(0);
    expect(ana.byPlatform.length).toBe(2);

    const csvRes = await app.inject({ method: "GET", url: "/api/publisher/analytics/export?days=30&format=csv" });
    expect(csvRes.statusCode).toBe(200);
    expect(csvRes.body).toContain("published_post_id");
    expect(csvRes.body).toContain("youtube_shorts");
  });

  it("creates automated campaigns with Smart Scheduler, supports calendar bulk reschedule and job cancellation", async () => {
    const cmpRes = await app.inject({
      method: "POST",
      url: "/api/publisher/campaigns",
      payload: {
        name: "30-Day Aggressive Growth",
        preset: "aggressive_growth",
        projectIds: [projectId],
        accountIds: [igAccountId, ttAccountId],
        durationDays: 14,
        postsPerDay: 2,
        useSmartScheduler: true,
        avoidDuplicates: true,
        activateImmediately: true,
      },
    });
    expect(cmpRes.statusCode).toBe(201);
    const createdPosts = cmpRes.json().scheduledPosts as Array<{ id: string; scheduledAt: string; jobId: string }>;
    expect(createdPosts.length).toBe(2);

    // Bulk reschedule
    const nextIso = new Date(Date.now() + 48 * 3600_000).toISOString();
    const resched = await app.inject({
      method: "PATCH",
      url: "/api/publisher/calendar/reschedule",
      payload: {
        posts: [{ id: createdPosts[0]!.id, scheduledAt: nextIso, priority: 90 }],
      },
    });
    expect(resched.statusCode).toBe(200);
    expect(resched.json().updated[0].scheduledAt).toBe(nextIso);
    expect(resched.json().updated[0].priority).toBe(90);

    // Cancel scheduled job
    const cancelRes = await app.inject({
      method: "POST",
      url: "/api/publisher/cancel",
      payload: { scheduledPostId: createdPosts[0]!.id, reason: "Testing cancel" },
    });
    expect(cancelRes.statusCode).toBe(200);
    expect(cancelRes.json().canceled).toBe(true);
  });

  it("exposes all 9 Auto Publisher tools via Streamable HTTP /mcp and executes live MCP tool calls", async () => {
    const conn = await app.inject({ method: "GET", url: "/api/connectivity" });
    const token = conn.json().config.mcpAuthToken as string;

    const toolsRes = await fetch(`${baseUrl}/mcp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list", params: {} }),
    });
    expect(toolsRes.status).toBe(200);
    const toolsJson = (await toolsRes.json()) as { result?: { tools?: Array<{ name: string }> } };
    const names = (toolsJson.result?.tools ?? []).map((t) => t.name);
    for (const expected of [
      "publish_video",
      "schedule_video",
      "cancel_publication",
      "connect_platform",
      "disconnect_platform",
      "generate_metadata",
      "get_analytics",
      "get_queue",
      "create_campaign",
    ]) {
      expect(names).toContain(expected);
    }

    // Call generate_metadata live over MCP
    const genCall = await fetch(`${baseUrl}/mcp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "tools/call",
        params: {
          name: "generate_metadata",
          arguments: {
            projectId,
            platforms: ["youtube_shorts", "tiktok"],
            tone: "storytelling",
            language: "en",
          },
        },
      }),
    });
    expect(genCall.status).toBe(200);
    const genBody = (await genCall.json()) as { result?: { content?: Array<{ text?: string }> } };
    const parsedMeta = JSON.parse(genBody.result?.content?.[0]?.text ?? "{}") as { variants?: unknown[] };
    expect(parsedMeta.variants?.length).toBe(2);

    // Call get_analytics live over MCP
    const anaCall = await fetch(`${baseUrl}/mcp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 3,
        method: "tools/call",
        params: { name: "get_analytics", arguments: { days: 30 } },
      }),
    });
    expect(anaCall.status).toBe(200);
    const anaBody = (await anaCall.json()) as { result?: { content?: Array<{ text?: string }> } };
    const parsedAna = JSON.parse(anaBody.result?.content?.[0]?.text ?? "{}") as { totals?: { publishedCount: number } };
    expect(parsedAna.totals?.publishedCount).toBe(2);
  });

  it("connects, syncs channels, and publishes real video payloads via Publer, Buffer GraphQL, and Metricool bridges (encrypted AES-256-GCM)", async () => {
    const { PublisherDatabase } = await import("../publisher/db.js");
    const { PublishProvider } = await import("../publisher/adapters/registry.js");
    const { OAuthManager } = await import("../publisher/accountsService.js");
    const { PublishBridgeService } = await import("../publisher/bridgeService.js");

    // Create a dummy local MP4 file on disk for binary upload testing
    const fakeMp4Path = path.join(tmpDir, "sample_short.mp4");
    await fs.writeFile(fakeMp4Path, Buffer.from("00000018667479706d703432", "hex"));

    const capturedCalls: Array<{ url: string; method: string; headers: Record<string, string>; bodyPreview: string }> = [];

    const mockFetch: typeof fetch = async (input, init) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      const method = (init?.method ?? "GET").toUpperCase();
      const hdrs: Record<string, string> = {};
      if (init?.headers) {
        for (const [k, v] of Object.entries(init.headers as Record<string, string>)) {
          hdrs[k.toLowerCase()] = String(v);
        }
      }
      const bodyPreview =
        typeof init?.body === "string"
          ? init.body
          : init?.body instanceof FormData
            ? "[FormData]"
            : "";
      capturedCalls.push({ url, method, headers: hdrs, bodyPreview });

      // Publer mocks
      if (url === "https://app.publer.com/api/v1/workspaces") {
        return new Response(JSON.stringify([{ id: "ws_publer_01", name: "Storia Team" }]), { status: 200 });
      }
      if (url === "https://app.publer.com/api/v1/accounts") {
        return new Response(
          JSON.stringify([
            { id: "pub_yt_1", provider: "youtube", name: "History Lab Shorts", username: "historylab" },
            { id: "pub_tt_1", provider: "tiktok", name: "History Lab TT", username: "historylab_tt" },
          ]),
          { status: 200 },
        );
      }
      if (url === "https://app.publer.com/api/v1/media") {
        return new Response(JSON.stringify({ id: "media_mp4_99", type: "video" }), { status: 200 });
      }
      if (url === "https://app.publer.com/api/v1/posts/schedule/publish") {
        return new Response(JSON.stringify({ job_id: "job_publer_77" }), { status: 200 });
      }
      if (url === "https://app.publer.com/api/v1/job_status/job_publer_77") {
        return new Response(
          JSON.stringify({
            status: "complete",
            payload: { posts: [{ id: "yt_live_123", post_link: "https://youtube.com/shorts/yt_live_123" }] },
          }),
          { status: 200 },
        );
      }

      // Buffer GraphQL mocks
      if (url === "https://api.buffer.com") {
        const parsed = JSON.parse(bodyPreview) as { query: string };
        if (parsed.query.includes("GetOrganizations")) {
          return new Response(
            JSON.stringify({ data: { account: { organizations: [{ id: "org_buf_1", name: "Storia Org" }] } } }),
            { status: 200 },
          );
        }
        if (parsed.query.includes("GetChannels")) {
          return new Response(
            JSON.stringify({
              data: {
                channels: [
                  { id: "ch_buf_ig_1", name: "storia_reels", displayName: "Storia Reels", service: "instagram" },
                ],
              },
            }),
            { status: 200 },
          );
        }
        if (parsed.query.includes("CreateVideoPost")) {
          return new Response(
            JSON.stringify({ data: { createPost: { post: { id: "buf_post_55", status: "sent" } } } }),
            { status: 200 },
          );
        }
      }

      // Metricool mocks
      if (url.startsWith("https://app.metricool.com/api/admin/simpleProfiles")) {
        return new Response(
          JSON.stringify([{ id: "blog_mc_1", userId: "usr_mc_1", label: "Storia Brand", instagram: "storia_ig", youtube: "storia_yt" }]),
          { status: 200 },
        );
      }
      if (url.startsWith("https://app.metricool.com/api/actions/normalize/image/url")) {
        return new Response(JSON.stringify({ url: "https://cdn.metricool.com/norm/short.mp4" }), { status: 200 });
      }
      if (url.startsWith("https://app.metricool.com/api/v2/scheduler/posts")) {
        return new Response(JSON.stringify({ data: { id: "mc_post_88" } }), { status: 200 });
      }

      return new Response("Not Found", { status: 404 });
    };

    const bridgeDb = new PublisherDatabase(path.join(tmpDir, "bridge_test.sqlite"));
    const provider = new PublishProvider();
    const accounts = new OAuthManager(bridgeDb, provider);
    const bridges = new PublishBridgeService(bridgeDb, accounts, { fetchImpl: mockFetch });

    try {
      // 1. Publer: save encrypted key, auto-discover workspace & channels, publish direct binary MP4
      const publerStatus = bridges.saveBridgeConfig({ provider: "publer", apiKey: "secret_publer_key_999999" });
      expect(publerStatus.configured).toBe(true);
      expect(JSON.stringify(publerStatus)).not.toContain("secret_publer_key_999999");

      const publerSync = await bridges.syncBridgeAccounts("publer");
      expect(publerSync.imported).toHaveLength(2);
      expect(publerSync.bridge.workspaceId).toBe("ws_publer_01");
      expect(publerSync.imported[0]!.bridgeProvider).toBe("publer");

      const ytSecrets = accounts.getAccountSecrets(publerSync.imported[0]!.id)!;
      const publerRes = await bridges.publishViaBridge({
        provider: "publer",
        secrets: ytSecrets,
        payload: {
          idempotencyKey: "idem_publer_1",
          projectId,
          videoPath: fakeMp4Path,
          thumbnailPath: null,
          publicMediaUrl: null,
          title: "Fall of Rome in 60s",
          caption: "Watch how Rome fell",
          description: "",
          hashtags: ["#Shorts", "#History"],
          keywords: ["rome"],
          cta: "Subscribe!",
          visibility: "public",
          durationSec: 42,
          width: 1080,
          height: 1920,
          fileSizeBytes: 12,
          platformOptions: {},
        },
      });
      expect(publerRes.externalPostId).toBe("yt_live_123");
      expect(publerRes.externalUrl).toBe("https://youtube.com/shorts/yt_live_123");
      expect(capturedCalls.some((c) => c.url.endsWith("/media") && c.bodyPreview === "[FormData]")).toBe(true);

      // 2. Buffer GraphQL: save key, discover organization + IG channel, publish via staged URL
      bridges.saveBridgeConfig({ provider: "buffer", apiKey: "secret_buffer_token_888888" });
      const bufSync = await bridges.syncBridgeAccounts("buffer");
      expect(bufSync.imported).toHaveLength(1);
      expect(bufSync.imported[0]!.platform).toBe("instagram_reels");

      const bufSecrets = accounts.getAccountSecrets(bufSync.imported[0]!.id)!;
      const bufRes = await bridges.publishViaBridge({
        provider: "buffer",
        secrets: bufSecrets,
        payload: {
          idempotencyKey: "idem_buf_1",
          projectId,
          videoPath: fakeMp4Path,
          thumbnailPath: null,
          publicMediaUrl: "https://sta.example.com/api/publisher/media-stage/tok123.mp4",
          title: "Rome Reel",
          caption: "Empire history",
          description: "",
          hashtags: ["#Reels"],
          keywords: [],
          cta: "",
          visibility: "public",
          durationSec: 40,
          width: 1080,
          height: 1920,
          fileSizeBytes: 12,
          platformOptions: {},
        },
      });
      expect(bufRes.externalPostId).toBe("buf_post_55");

      // 3. Metricool REST: discover multi-brand profiles, normalize video, schedule v2 Reel
      bridges.saveBridgeConfig({ provider: "metricool", apiKey: "secret_mc_auth_777777", userId: "usr_mc_1" });
      const mcSync = await bridges.syncBridgeAccounts("metricool");
      expect(mcSync.imported.length).toBeGreaterThanOrEqual(2);

      const mcIg = mcSync.imported.find((a) => a.platform === "instagram_reels")!;
      const mcRes = await bridges.publishViaBridge({
        provider: "metricool",
        secrets: accounts.getAccountSecrets(mcIg.id)!,
        payload: {
          idempotencyKey: "idem_mc_1",
          projectId,
          videoPath: fakeMp4Path,
          thumbnailPath: null,
          publicMediaUrl: "https://sta.example.com/api/publisher/media-stage/tok456.mp4",
          title: "Rome Metricool Reel",
          caption: "History animated",
          description: "",
          hashtags: ["#Reels"],
          keywords: [],
          cta: "",
          visibility: "public",
          durationSec: 40,
          width: 1080,
          height: 1920,
          fileSizeBytes: 12,
          platformOptions: {},
        },
      });
      expect(mcRes.externalPostId).toBe("mc_post_88");
      const mcPostCall = capturedCalls.find((c) => c.url.includes("/v2/scheduler/posts"));
      expect(mcPostCall?.bodyPreview).toContain('"type":"REEL"');
      expect(mcPostCall?.bodyPreview).toContain("https://cdn.metricool.com/norm/short.mp4");

      // 4. Remote tunnel MUST be blocked from configuring bridges over HTTP API
      // 4a. Unauthenticated external tunnel request is rejected with 401
      const remoteUnauth = await app.inject({
        method: "POST",
        url: "/api/publisher/bridges/publer/config",
        headers: {
          "x-forwarded-for": "203.0.113.99",
          "x-forwarded-host": "storia-remote.trycloudflare.com",
          "x-forwarded-proto": "https",
        },
        payload: { apiKey: "attacker_key" },
      });
      expect(remoteUnauth.statusCode).toBe(401);

      // 4b. Even an authenticated remote tunnel request (valid Bearer token) is blocked by requireLocalAdmin (403)
      const connRes = await app.inject({ method: "GET", url: "/api/connectivity" });
      const bearerToken = connRes.json().config.mcpAuthToken as string;
      const remoteBlocked = await app.inject({
        method: "POST",
        url: "/api/publisher/bridges/publer/config",
        headers: {
          "x-forwarded-host": "storia-remote.trycloudflare.com",
          authorization: `Bearer ${bearerToken}`,
        },
        payload: { apiKey: "attacker_key" },
      });
      expect(remoteBlocked.statusCode).toBe(403);
    } finally {
      bridgeDb.close();
    }
  });

  it("deduplicates running FFmpeg exports, cancels stalled/canceled exports cleanly, and avoids orphan renders", async () => {
    const { PublisherDatabase } = await import("../publisher/db.js");
    const { ExportTemplateService } = await import("../publisher/exportTemplates.js");
    const typeTestDbPath = path.join(tmpDir, "export-watchdog-test.db");
    const testDb = new PublisherDatabase(typeTestDbPath);

    try {
      const projRes = await app.inject({ method: "GET", url: `/api/projects/${projectId}` });
      const project = projRes.json().project;
      const exportsDir = path.join(tmpDir, "watchdog-exports");
      await fs.mkdir(exportsDir, { recursive: true });

      const canceledIds: string[] = [];
      let startCalls = 0;

      // Fake ExportManager holding a running job that never advances (simulating a stalled Chromium/FFmpeg export)
      const jobs = new Map<string, any>();
      const fakeExportManager = {
        listJobs: (pid?: string) => Array.from(jobs.values()).filter((j) => !pid || j.projectId === pid),
        getJob: (id: string) => jobs.get(id) ?? null,
        startExport: async (pid: string, settings: any) => {
          startCalls += 1;
          const id = `exp_fake_${startCalls}`;
          const j = {
            id,
            projectId: pid,
            status: "rendering_frames",
            stageLabel: "Renderizando 10 / 100 frames (1.0 fps)",
            width: settings.customWidth ?? 1080,
            height: settings.customHeight ?? 1920,
            fps: settings.fps ?? 30,
            codec: "h264_nvenc",
            totalFrames: 100,
            currentFrame: 10,
            progress: 0.1,
            renderFps: 1.0,
            etaSec: 90,
            outputPath: path.join(exportsDir, `${id}.mp4`),
          };
          jobs.set(id, j);
          return j;
        },
        cancelJob: (id: string) => {
          canceledIds.push(id);
          const j = jobs.get(id);
          if (j) j.status = "cancelled";
          return j ?? null;
        },
      };

      const svc = new ExportTemplateService(testDb, fakeExportManager as any);
      const template = svc.resolveDefaultTemplate("youtube_shorts");

      // 1. Stall timeout MUST cancel the underlying ExportManager job (preventing competing orphan exports!)
      await expect(
        svc.ensureExportArtifact({
          project,
          template,
          exportsDir,
          allowRender: true,
          stallTimeoutMs: 600,
        }),
      ).rejects.toThrow(/stalled/i);
      expect(startCalls).toBe(1);
      expect(canceledIds).toContain("exp_fake_1");

      // 2. If a matching export is ALREADY running, ensureExportArtifact attaches instead of spawning a second export
      const completedMp4 = path.join(exportsDir, "attached_done.mp4");
      await fs.writeFile(completedMp4, Buffer.alloc(2048, 0x22));
      jobs.set("exp_existing", {
        id: "exp_existing",
        projectId: project.id,
        status: "rendering_frames",
        stageLabel: "Renderizando 50 / 100 frames (5.0 fps)",
        width: template.width,
        height: template.height,
        fps: template.fps,
        codec: "h264_nvenc",
        totalFrames: 100,
        currentFrame: 50,
        progress: 0.5,
        renderFps: 5.0,
        etaSec: 10,
        outputPath: completedMp4,
      });
      setTimeout(() => {
        const j = jobs.get("exp_existing");
        if (j) {
          j.currentFrame = 100;
          j.progress = 1;
          j.status = "completed";
        }
      }, 200);

      let attachedId = "";
      const artifact = await svc.ensureExportArtifact({
        project,
        template,
        exportsDir,
        allowRender: true,
        onExportJobAttached: (id) => {
          attachedId = id;
        },
      });
      expect(startCalls).toBe(1); // Did NOT spawn a duplicate render!
      expect(attachedId).toBe("exp_existing");
      expect(artifact?.filePath).toBe(completedMp4);
    } finally {
      testDb.close();
    }
  });
});
