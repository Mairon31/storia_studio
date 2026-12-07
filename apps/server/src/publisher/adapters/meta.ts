import fs from "node:fs/promises";
import { PLATFORM_CAPABILITIES } from "@storia/schema";
import { buildSandboxMetrics, runSandboxPublish, validateCommonPayload } from "./sandboxHelper.js";
import { AdapterError, MetricsSnapshot, PlatformAdapter, PublishPayload, PublishResult, SessionProfile } from "./types.js";

export class InstagramReelsAdapter implements PlatformAdapter {
  readonly platform = "instagram_reels" as const;
  readonly capabilities = PLATFORM_CAPABILITIES.instagram_reels;

  validatePayload(payload: PublishPayload): void {
    validateCommonPayload(this.platform, payload);
  }

  async publish(opts: {
    accessToken: string;
    externalAccountId: string;
    connectionMode: "oauth" | "sandbox";
    payload: PublishPayload;
    onProgress?: (pct: number, stage: string) => void;
  }): Promise<PublishResult> {
    this.validatePayload(opts.payload);
    if (opts.connectionMode === "sandbox") {
      return runSandboxPublish(this.platform, opts.externalAccountId, opts.payload, opts.onProgress);
    }
    if (!opts.payload.publicMediaUrl) {
      throw new AdapterError(
        "validation_failed",
        "Instagram Reels API requires a public HTTPS media URL. Activate Storia Cloudflare Tunnel so Storia can stage a temporary signed URL automatically.",
        { code: "PUBLIC_MEDIA_URL_REQUIRED" },
      );
    }

    const caption = [opts.payload.caption || opts.payload.title, opts.payload.cta, opts.payload.hashtags.join(" ")]
      .filter(Boolean)
      .join("\n\n")
      .slice(0, this.capabilities.maxCaptionChars);

    opts.onProgress?.(25, "uploading");
    const createRes = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(opts.externalAccountId)}/media`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          media_type: "REELS",
          video_url: opts.payload.publicMediaUrl,
          caption,
          share_to_feed: true,
          access_token: opts.accessToken,
        }),
        signal: AbortSignal.timeout(30_000),
      },
    );
    const createJson = (await createRes.json()) as { id?: string; error?: { message?: string; code?: number } };
    if (createRes.status === 401 || createJson.error?.code === 190) {
      throw new AdapterError("auth_expired", `Instagram token expired: ${createJson.error?.message ?? "401"}`);
    }
    if (!createRes.ok || !createJson.id) {
      throw new AdapterError("platform_rejected", `Instagram container error: ${createJson.error?.message ?? createRes.status}`);
    }

    const containerId = createJson.id;
    opts.onProgress?.(60, "processing");
    for (let i = 0; i < 15; i++) {
      const stRes = await fetch(
        `https://graph.facebook.com/v21.0/${encodeURIComponent(containerId)}?fields=status_code&access_token=${encodeURIComponent(opts.accessToken)}`,
        { signal: AbortSignal.timeout(12_000) },
      );
      const stJson = (await stRes.json()) as { status_code?: string };
      if (stJson.status_code === "FINISHED") break;
      if (stJson.status_code === "ERROR") {
        throw new AdapterError("platform_rejected", "Instagram failed processing the Reel media container.");
      }
      await new Promise((r) => setTimeout(r, 2000));
    }

    opts.onProgress?.(90, "processing");
    const pubRes = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(opts.externalAccountId)}/media_publish`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ creation_id: containerId, access_token: opts.accessToken }),
        signal: AbortSignal.timeout(30_000),
      },
    );
    const pubJson = (await pubRes.json()) as { id?: string; error?: { message?: string } };
    if (!pubRes.ok || !pubJson.id) {
      throw new AdapterError("platform_rejected", `Instagram publish failed: ${pubJson.error?.message ?? pubRes.status}`);
    }

    return {
      externalPostId: pubJson.id,
      externalUrl: `https://www.instagram.com/reel/${pubJson.id}/`,
      publishedAt: new Date().toISOString(),
      processingState: "published",
    };
  }

  async fetchMetrics(opts: {
    accessToken: string;
    externalAccountId: string;
    connectionMode: "oauth" | "sandbox";
    externalPostId: string;
    durationSec: number;
    hoursSincePublish: number;
  }): Promise<MetricsSnapshot> {
    if (opts.connectionMode === "sandbox") {
      return buildSandboxMetrics({
        platform: this.platform,
        externalPostId: opts.externalPostId,
        durationSec: opts.durationSec,
        hoursSincePublish: opts.hoursSincePublish,
      });
    }
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(opts.externalPostId)}/insights?metric=plays,reach,likes,comments,shares,saved&access_token=${encodeURIComponent(opts.accessToken)}`,
      { signal: AbortSignal.timeout(15_000) },
    );
    if (res.status === 401) throw new AdapterError("auth_expired", "Instagram session expired.");
    if (!res.ok) throw new AdapterError("transient_network", `Instagram insights HTTP ${res.status}`);
    const json = (await res.json()) as { data?: Array<{ name: string; values?: Array<{ value: number }> }> };
    const map: Record<string, number> = {};
    for (const item of json.data ?? []) {
      map[item.name] = Number(item.values?.[0]?.value ?? 0);
    }
    const views = map.plays ?? map.reach ?? 0;
    const avgDur = Math.max(1, (opts.durationSec || 35) * 0.62);
    return {
      impressions: Math.max(views, map.reach ?? views),
      views,
      watchTimeSec: Number((views * avgDur).toFixed(1)),
      avgViewDurationSec: Number(avgDur.toFixed(2)),
      likes: map.likes ?? 0,
      shares: map.shares ?? 0,
      comments: map.comments ?? 0,
      saves: map.saved ?? 0,
      followersGained: 0,
      rawMetrics: map,
    };
  }

  async validateSession(accessToken: string, connectionMode: "oauth" | "sandbox"): Promise<SessionProfile> {
    if (connectionMode === "sandbox") return {};
    const res = await fetch(
      `https://graph.facebook.com/v21.0/me/accounts?fields=id,name,instagram_business_account{id,username,name,profile_picture_url}&access_token=${encodeURIComponent(accessToken)}`,
      { signal: AbortSignal.timeout(12_000) },
    );
    if (res.status === 401) throw new AdapterError("auth_expired", "Instagram/Meta token expired.");
    if (!res.ok) throw new AdapterError("transient_network", `Meta IG probe HTTP ${res.status}`);
    const data = (await res.json()) as {
      data?: Array<{ instagram_business_account?: { id?: string; username?: string; name?: string; profile_picture_url?: string } }>;
    };
    const ig = data.data?.find((d) => d.instagram_business_account)?.instagram_business_account;
    return {
      externalAccountId: ig?.id,
      displayName: ig?.name ?? ig?.username,
      handle: ig?.username ? `@${ig.username}` : undefined,
      avatarUrl: ig?.profile_picture_url ?? null,
      accountType: "business_creator",
    };
  }
}

export class FacebookReelsAdapter implements PlatformAdapter {
  readonly platform = "facebook_reels" as const;
  readonly capabilities = PLATFORM_CAPABILITIES.facebook_reels;

  validatePayload(payload: PublishPayload): void {
    validateCommonPayload(this.platform, payload);
  }

  async publish(opts: {
    accessToken: string;
    externalAccountId: string;
    connectionMode: "oauth" | "sandbox";
    payload: PublishPayload;
    onProgress?: (pct: number, stage: string) => void;
  }): Promise<PublishResult> {
    this.validatePayload(opts.payload);
    if (opts.connectionMode === "sandbox") {
      return runSandboxPublish(this.platform, opts.externalAccountId, opts.payload, opts.onProgress);
    }
    if (!opts.payload.videoPath) {
      throw new AdapterError("validation_failed", "Missing exported MP4 file for Facebook Reels upload.");
    }
    const fileBuf = await fs.readFile(opts.payload.videoPath);
    opts.onProgress?.(20, "uploading");

    const startRes = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(opts.externalAccountId)}/video_reels`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ upload_phase: "start", access_token: opts.accessToken }),
        signal: AbortSignal.timeout(20_000),
      },
    );
    const startJson = (await startRes.json()) as { video_id?: string; upload_url?: string; error?: { message?: string } };
    if (!startRes.ok || !startJson.video_id || !startJson.upload_url) {
      throw new AdapterError("platform_rejected", `Facebook Reels start failed: ${startJson.error?.message ?? startRes.status}`);
    }

    opts.onProgress?.(55, "uploading");
    const upRes = await fetch(startJson.upload_url, {
      method: "POST",
      headers: {
        Authorization: `OAuth ${opts.accessToken}`,
        offset: "0",
        file_size: String(fileBuf.byteLength),
        "Content-Type": "application/octet-stream",
      },
      body: fileBuf,
      signal: AbortSignal.timeout(180_000),
    });
    if (!upRes.ok) {
      throw new AdapterError("transient_network", `Facebook Reels binary upload HTTP ${upRes.status}`);
    }

    opts.onProgress?.(90, "processing");
    const description = [opts.payload.caption || opts.payload.title, opts.payload.hashtags.join(" ")]
      .filter(Boolean)
      .join("\n\n")
      .slice(0, this.capabilities.maxCaptionChars);
    const finRes = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(opts.externalAccountId)}/video_reels`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          upload_phase: "finish",
          video_id: startJson.video_id,
          video_state: opts.payload.visibility === "public" ? "PUBLISHED" : "DRAFT",
          description,
          access_token: opts.accessToken,
        }),
        signal: AbortSignal.timeout(25_000),
      },
    );
    if (!finRes.ok) {
      throw new AdapterError("platform_rejected", `Facebook Reels finish HTTP ${finRes.status}`);
    }

    return {
      externalPostId: startJson.video_id,
      externalUrl: `https://www.facebook.com/reel/${startJson.video_id}`,
      publishedAt: new Date().toISOString(),
      processingState: "published",
    };
  }

  async fetchMetrics(opts: {
    accessToken: string;
    externalAccountId: string;
    connectionMode: "oauth" | "sandbox";
    externalPostId: string;
    durationSec: number;
    hoursSincePublish: number;
  }): Promise<MetricsSnapshot> {
    if (opts.connectionMode === "sandbox") {
      return buildSandboxMetrics({
        platform: this.platform,
        externalPostId: opts.externalPostId,
        durationSec: opts.durationSec,
        hoursSincePublish: opts.hoursSincePublish,
      });
    }
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(opts.externalPostId)}/video_insights?metric=total_video_views,total_video_reactions_by_type_total,total_video_avg_time_watched&access_token=${encodeURIComponent(opts.accessToken)}`,
      { signal: AbortSignal.timeout(15_000) },
    );
    if (!res.ok) throw new AdapterError("transient_network", `Facebook insights HTTP ${res.status}`);
    const json = (await res.json()) as { data?: Array<{ name: string; values?: Array<{ value: unknown }> }> };
    const views = Number(json.data?.find((d) => d.name === "total_video_views")?.values?.[0]?.value ?? 0);
    const avgMs = Number(json.data?.find((d) => d.name === "total_video_avg_time_watched")?.values?.[0]?.value ?? 0);
    const avgDur = avgMs > 0 ? avgMs / 1000 : (opts.durationSec || 35) * 0.55;
    return {
      impressions: Math.round(views * 6),
      views,
      watchTimeSec: Number((views * avgDur).toFixed(1)),
      avgViewDurationSec: Number(avgDur.toFixed(2)),
      likes: 0,
      shares: 0,
      comments: 0,
      saves: 0,
      followersGained: 0,
      rawMetrics: { data: json.data ?? [] },
    };
  }

  async validateSession(accessToken: string, connectionMode: "oauth" | "sandbox"): Promise<SessionProfile> {
    if (connectionMode === "sandbox") return {};
    // Validate Page access tokens directly via /me first; fall back to /me/accounts for User access tokens.
    const meRes = await fetch(
      `https://graph.facebook.com/v21.0/me?fields=id,name,picture{url}&access_token=${encodeURIComponent(accessToken)}`,
      { signal: AbortSignal.timeout(12_000) },
    );
    if (!meRes.ok) throw new AdapterError("auth_expired", `Facebook session probe HTTP ${meRes.status}`);
    const meData = (await meRes.json()) as {
      id?: string;
      name?: string;
      picture?: { data?: { url?: string } };
    };
    const pagesRes = await fetch(
      `https://graph.facebook.com/v21.0/me/accounts?fields=id,name,picture{url}&access_token=${encodeURIComponent(accessToken)}`,
      { signal: AbortSignal.timeout(12_000) },
    ).catch(() => null);
    if (pagesRes?.ok) {
      const data = (await pagesRes.json()) as {
        data?: Array<{ id?: string; name?: string; picture?: { data?: { url?: string } } }>;
      };
      const page = data.data?.[0];
      if (page?.id) {
        return {
          externalAccountId: page.id,
          displayName: page.name,
          avatarUrl: page.picture?.data?.url ?? null,
          accountType: "business_page",
        };
      }
    }
    return {
      externalAccountId: meData.id,
      displayName: meData.name,
      avatarUrl: meData.picture?.data?.url ?? null,
      accountType: "business_page",
    };
  }
}
