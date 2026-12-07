import fs from "node:fs/promises";
import { PLATFORM_CAPABILITIES } from "@storia/schema";
import { buildSandboxMetrics, runSandboxPublish, validateCommonPayload } from "./sandboxHelper.js";
import { AdapterError, MetricsSnapshot, PlatformAdapter, PublishPayload, PublishResult, SessionProfile } from "./types.js";

export class YouTubeShortsAdapter implements PlatformAdapter {
  readonly platform = "youtube_shorts" as const;
  readonly capabilities = PLATFORM_CAPABILITIES.youtube_shorts;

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
      throw new AdapterError("validation_failed", "Missing exported MP4 file for YouTube upload.");
    }

    opts.onProgress?.(15, "uploading");
    const description = [
      opts.payload.description || opts.payload.caption,
      opts.payload.cta,
      opts.payload.hashtags.join(" "),
      opts.payload.hashtags.some((h) => h.toLowerCase() === "#shorts") ? "" : "#Shorts",
    ]
      .filter(Boolean)
      .join("\n\n")
      .slice(0, this.capabilities.maxDescriptionChars);

    const metadata = {
      snippet: {
        title: opts.payload.title.slice(0, this.capabilities.maxTitleChars),
        description,
        tags: opts.payload.keywords.slice(0, 20),
        categoryId: String(opts.payload.platformOptions.categoryId ?? "24"),
      },
      status: {
        privacyStatus: opts.payload.visibility,
        selfDeclaredMadeForKids: Boolean(opts.payload.platformOptions.madeForKids ?? false),
      },
    };

    const fileBuf = await fs.readFile(opts.payload.videoPath);
    const initRes = await fetch(
      "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${opts.accessToken}`,
          "Content-Type": "application/json; charset=UTF-8",
          "X-Upload-Content-Length": String(fileBuf.byteLength),
          "X-Upload-Content-Type": "video/mp4",
        },
        body: JSON.stringify(metadata),
        signal: AbortSignal.timeout(30_000),
      },
    );

    if (initRes.status === 401) {
      throw new AdapterError("auth_expired", "YouTube OAuth access token rejected (401).");
    }
    if (initRes.status === 429 || initRes.status === 403) {
      const txt = await initRes.text();
      if (/quota|rateLimitExceeded/i.test(txt)) {
        throw new AdapterError("rate_limited", `YouTube API quota reached: ${txt.slice(0, 160)}`, {
          retryAfterSec: 3600,
          code: "YOUTUBE_QUOTA",
        });
      }
      throw new AdapterError("platform_rejected", `YouTube rejected init (${initRes.status}): ${txt.slice(0, 200)}`);
    }
    if (!initRes.ok) {
      throw new AdapterError("transient_network", `YouTube resumable init HTTP ${initRes.status}`);
    }

    const uploadUrl = initRes.headers.get("location");
    if (!uploadUrl) {
      throw new AdapterError("platform_rejected", "YouTube did not return a resumable upload Location header.");
    }

    opts.onProgress?.(45, "uploading");
    const uploadRes = await fetch(uploadUrl, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${opts.accessToken}`,
        "Content-Type": "video/mp4",
        "Content-Length": String(fileBuf.byteLength),
      },
      body: fileBuf,
      signal: AbortSignal.timeout(600_000),
    });

    if (!uploadRes.ok) {
      const errTxt = await uploadRes.text().catch(() => "");
      throw new AdapterError(
        uploadRes.status >= 500 ? "transient_network" : "platform_rejected",
        `YouTube video upload failed (${uploadRes.status}): ${errTxt.slice(0, 200)}`,
      );
    }

    opts.onProgress?.(95, "processing");
    const uploaded = (await uploadRes.json()) as { id?: string };
    const videoId = uploaded.id ?? "";
    if (!videoId) {
      throw new AdapterError("platform_rejected", "YouTube upload succeeded without returning a video ID.");
    }

    // Best-effort custom thumbnail upload when a rendered cover/thumbnail exists
    if (opts.payload.thumbnailPath) {
      try {
        const thumbBuf = await fs.readFile(opts.payload.thumbnailPath);
        const isJpeg = /\.jpe?g$/i.test(opts.payload.thumbnailPath);
        await fetch(
          `https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${encodeURIComponent(videoId)}`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${opts.accessToken}`,
              "Content-Type": isJpeg ? "image/jpeg" : "image/png",
              "Content-Length": String(thumbBuf.byteLength),
            },
            body: thumbBuf,
            signal: AbortSignal.timeout(30_000),
          },
        );
      } catch {
        // Channel may not have custom thumbnails unlocked; do not fail video publish
      }
    }

    return {
      externalPostId: videoId,
      externalUrl: `https://www.youtube.com/shorts/${videoId}`,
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
      `https://www.googleapis.com/youtube/v3/videos?part=statistics&id=${encodeURIComponent(opts.externalPostId)}`,
      {
        headers: { Authorization: `Bearer ${opts.accessToken}` },
        signal: AbortSignal.timeout(15_000),
      },
    );
    if (res.status === 401) throw new AdapterError("auth_expired", "YouTube session expired.");
    if (!res.ok) throw new AdapterError("transient_network", `YouTube statistics HTTP ${res.status}`);
    const json = (await res.json()) as {
      items?: Array<{ statistics?: Record<string, string> }>;
    };
    const st = json.items?.[0]?.statistics ?? {};
    const views = Number(st.viewCount ?? 0);
    const likes = Number(st.likeCount ?? 0);
    const comments = Number(st.commentCount ?? 0);
    const avgDur = Math.max(1, (opts.durationSec || 45) * 0.65);
    return {
      impressions: Math.round(views * 12),
      views,
      watchTimeSec: Number((views * avgDur).toFixed(1)),
      avgViewDurationSec: Number(avgDur.toFixed(2)),
      likes,
      shares: 0,
      comments,
      saves: Number(st.favoriteCount ?? 0),
      followersGained: 0,
      rawMetrics: st,
    };
  }

  async validateSession(accessToken: string, connectionMode: "oauth" | "sandbox"): Promise<SessionProfile> {
    if (connectionMode === "sandbox") return {};
    const res = await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(12_000),
    });
    if (res.status === 401) throw new AdapterError("auth_expired", "YouTube OAuth token expired.");
    if (!res.ok) throw new AdapterError("transient_network", `YouTube channel probe HTTP ${res.status}`);
    const data = (await res.json()) as {
      items?: Array<{ id?: string; snippet?: { title?: string; customUrl?: string; thumbnails?: { default?: { url?: string } } } }>;
    };
    const ch = data.items?.[0];
    return {
      externalAccountId: ch?.id,
      displayName: ch?.snippet?.title,
      handle: ch?.snippet?.customUrl,
      avatarUrl: ch?.snippet?.thumbnails?.default?.url ?? null,
      accountType: "channel",
    };
  }
}
