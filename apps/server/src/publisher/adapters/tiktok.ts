import fs from "node:fs/promises";
import { PLATFORM_CAPABILITIES } from "@storia/schema";
import { buildSandboxMetrics, runSandboxPublish, validateCommonPayload } from "./sandboxHelper.js";
import { AdapterError, MetricsSnapshot, PlatformAdapter, PublishPayload, PublishResult, SessionProfile } from "./types.js";

export class TikTokAdapter implements PlatformAdapter {
  readonly platform = "tiktok" as const;
  readonly capabilities = PLATFORM_CAPABILITIES.tiktok;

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
      throw new AdapterError("validation_failed", "Missing exported MP4 file for TikTok upload.");
    }

    const fileBuf = await fs.readFile(opts.payload.videoPath);
    const caption = [opts.payload.title, opts.payload.caption, opts.payload.hashtags.join(" ")]
      .filter(Boolean)
      .join(" ")
      .slice(0, this.capabilities.maxCaptionChars);

    // TikTok Content Posting API v2 enforces 5MB..64MB chunks for files > 64MB
    const MAX_SINGLE_CHUNK = 64 * 1024 * 1024;
    const MULTI_CHUNK_SIZE = 10 * 1024 * 1024;
    const totalSize = fileBuf.byteLength;
    const chunkSize = totalSize <= MAX_SINGLE_CHUNK ? totalSize : MULTI_CHUNK_SIZE;
    const totalChunkCount = totalSize <= MAX_SINGLE_CHUNK ? 1 : Math.floor(totalSize / chunkSize);

    opts.onProgress?.(20, "uploading");
    const initRes = await fetch("https://open.tiktokapis.com/v2/post/publish/video/init/", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${opts.accessToken}`,
        "Content-Type": "application/json; charset=UTF-8",
      },
      body: JSON.stringify({
        post_info: {
          title: caption,
          privacy_level: opts.payload.visibility === "public" ? "PUBLIC_TO_EVERYONE" : "SELF_ONLY",
          disable_duet: Boolean(opts.payload.platformOptions.disableDuet ?? false),
          disable_comment: Boolean(opts.payload.platformOptions.disableComment ?? false),
          disable_stitch: Boolean(opts.payload.platformOptions.disableStitch ?? false),
        },
        source_info: {
          source: "FILE_UPLOAD",
          video_size: totalSize,
          chunk_size: chunkSize,
          total_chunk_count: totalChunkCount,
        },
      }),
      signal: AbortSignal.timeout(25_000),
    });

    if (initRes.status === 401) throw new AdapterError("auth_expired", "TikTok access token expired.");
    if (initRes.status === 429) {
      throw new AdapterError("rate_limited", "TikTok rate limit hit.", { retryAfterSec: 900 });
    }
    const initJson = (await initRes.json()) as {
      data?: { publish_id?: string; upload_url?: string };
      error?: { code?: string; message?: string };
    };
    if (!initRes.ok || !initJson.data?.upload_url || !initJson.data.publish_id) {
      throw new AdapterError(
        "platform_rejected",
        `TikTok init failed: ${initJson.error?.message ?? `HTTP ${initRes.status}`}`,
        { code: initJson.error?.code },
      );
    }

    for (let idx = 0; idx < totalChunkCount; idx++) {
      const start = idx * chunkSize;
      // TikTok rule: final chunk carries any remaining trailing bytes (up to 128MB)
      const end = idx === totalChunkCount - 1 ? totalSize : Math.min(totalSize, start + chunkSize);
      const slice = fileBuf.subarray(start, end);
      opts.onProgress?.(25 + Math.round(((idx + 1) / totalChunkCount) * 65), "uploading");
      const putRes = await fetch(initJson.data.upload_url, {
        method: "PUT",
        headers: {
          "Content-Type": "video/mp4",
          "Content-Length": String(slice.byteLength),
          "Content-Range": `bytes ${start}-${end - 1}/${totalSize}`,
        },
        body: slice,
        signal: AbortSignal.timeout(180_000),
      });
      if (!putRes.ok) {
        throw new AdapterError("transient_network", `TikTok chunk ${idx + 1}/${totalChunkCount} upload HTTP ${putRes.status}`);
      }
    }

    opts.onProgress?.(95, "processing");
    const publishId = initJson.data.publish_id;
    return {
      externalPostId: publishId,
      externalUrl: `https://www.tiktok.com/@${opts.externalAccountId.replace(/^@/, "")}/video/${publishId}`,
      publishedAt: new Date().toISOString(),
      processingState: "processing",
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
      "https://open.tiktokapis.com/v2/video/query/?fields=id,like_count,comment_count,share_count,view_count",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${opts.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ filters: { video_ids: [opts.externalPostId] } }),
        signal: AbortSignal.timeout(15_000),
      },
    );
    if (res.status === 401) throw new AdapterError("auth_expired", "TikTok token expired.");
    if (!res.ok) throw new AdapterError("transient_network", `TikTok video query HTTP ${res.status}`);
    const json = (await res.json()) as {
      data?: { videos?: Array<Record<string, number>> };
    };
    const v = json.data?.videos?.[0] ?? {};
    const views = Number(v.view_count ?? 0);
    const avgDur = Math.max(1, (opts.durationSec || 40) * 0.68);
    return {
      impressions: Math.round(views * 9),
      views,
      watchTimeSec: Number((views * avgDur).toFixed(1)),
      avgViewDurationSec: Number(avgDur.toFixed(2)),
      likes: Number(v.like_count ?? 0),
      shares: Number(v.share_count ?? 0),
      comments: Number(v.comment_count ?? 0),
      saves: 0,
      followersGained: 0,
      rawMetrics: v,
    };
  }

  async validateSession(accessToken: string, connectionMode: "oauth" | "sandbox"): Promise<SessionProfile> {
    if (connectionMode === "sandbox") return {};
    const res = await fetch("https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name,avatar_url", {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(12_000),
    });
    if (res.status === 401) throw new AdapterError("auth_expired", "TikTok OAuth session expired.");
    if (!res.ok) throw new AdapterError("transient_network", `TikTok user info HTTP ${res.status}`);
    const data = (await res.json()) as {
      data?: { user?: { open_id?: string; display_name?: string; avatar_url?: string } };
    };
    const u = data.data?.user;
    return {
      externalAccountId: u?.open_id,
      displayName: u?.display_name,
      avatarUrl: u?.avatar_url ?? null,
      accountType: "creator",
    };
  }
}
