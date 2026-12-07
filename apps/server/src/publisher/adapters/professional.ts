import fs from "node:fs/promises";
import { PLATFORM_CAPABILITIES } from "@storia/schema";
import { buildSandboxMetrics, runSandboxPublish, validateCommonPayload } from "./sandboxHelper.js";
import { AdapterError, MetricsSnapshot, PlatformAdapter, PublishPayload, PublishResult, SessionProfile } from "./types.js";

export class XVideoAdapter implements PlatformAdapter {
  readonly platform = "x_video" as const;
  readonly capabilities = PLATFORM_CAPABILITIES.x_video;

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
      throw new AdapterError("validation_failed", "Missing exported MP4 file for X video upload.");
    }
    const fileBuf = await fs.readFile(opts.payload.videoPath);
    opts.onProgress?.(20, "uploading");

    const initForm = new URLSearchParams({
      command: "INIT",
      total_bytes: String(fileBuf.byteLength),
      media_type: "video/mp4",
      media_category: "tweet_video",
    });
    const initRes = await fetch("https://upload.twitter.com/1.1/media/upload.json", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${opts.accessToken}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: initForm.toString(),
      signal: AbortSignal.timeout(20_000),
    });
    if (initRes.status === 401) throw new AdapterError("auth_expired", "X OAuth token expired.");
    if (initRes.status === 429) throw new AdapterError("rate_limited", "X API rate limit hit.", { retryAfterSec: 900 });
    const initJson = (await initRes.json()) as { media_id_string?: string };
    if (!initRes.ok || !initJson.media_id_string) {
      throw new AdapterError("platform_rejected", `X media INIT failed (${initRes.status}).`);
    }

    const mediaId = initJson.media_id_string;
    const chunkSize = 4 * 1024 * 1024;
    let seg = 0;
    for (let offset = 0; offset < fileBuf.byteLength; offset += chunkSize) {
      const slice = fileBuf.subarray(offset, Math.min(fileBuf.byteLength, offset + chunkSize));
      const form = new FormData();
      form.append("command", "APPEND");
      form.append("media_id", mediaId);
      form.append("segment_index", String(seg++));
      form.append("media", new Blob([slice], { type: "video/mp4" }));
      const appRes = await fetch("https://upload.twitter.com/1.1/media/upload.json", {
        method: "POST",
        headers: { Authorization: `Bearer ${opts.accessToken}` },
        body: form,
        signal: AbortSignal.timeout(60_000),
      });
      if (!appRes.ok) throw new AdapterError("transient_network", `X APPEND chunk HTTP ${appRes.status}`);
      opts.onProgress?.(Math.min(75, 25 + Math.round((offset / fileBuf.byteLength) * 50)), "uploading");
    }

    const finRes = await fetch("https://upload.twitter.com/1.1/media/upload.json", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${opts.accessToken}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ command: "FINALIZE", media_id: mediaId }).toString(),
      signal: AbortSignal.timeout(20_000),
    });
    if (!finRes.ok) throw new AdapterError("platform_rejected", `X FINALIZE HTTP ${finRes.status}`);

    opts.onProgress?.(90, "processing");
    const tweetText = [opts.payload.caption || opts.payload.title, opts.payload.hashtags.slice(0, 4).join(" ")]
      .filter(Boolean)
      .join("\n")
      .slice(0, this.capabilities.maxCaptionChars);
    const postRes = await fetch("https://api.twitter.com/2/tweets", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${opts.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text: tweetText, media: { media_ids: [mediaId] } }),
      signal: AbortSignal.timeout(20_000),
    });
    const postJson = (await postRes.json()) as { data?: { id?: string }; detail?: string };
    if (!postRes.ok || !postJson.data?.id) {
      throw new AdapterError("platform_rejected", `X post failed: ${postJson.detail ?? postRes.status}`);
    }
    return {
      externalPostId: postJson.data.id,
      externalUrl: `https://x.com/i/status/${postJson.data.id}`,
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
      `https://api.twitter.com/2/tweets/${encodeURIComponent(opts.externalPostId)}?tweet.fields=public_metrics`,
      { headers: { Authorization: `Bearer ${opts.accessToken}` }, signal: AbortSignal.timeout(15_000) },
    );
    if (!res.ok) throw new AdapterError("transient_network", `X metrics HTTP ${res.status}`);
    const json = (await res.json()) as { data?: { public_metrics?: Record<string, number> } };
    const m = json.data?.public_metrics ?? {};
    const impressions = Number(m.impression_count ?? 0);
    const views = Math.max(impressions, Number(m.like_count ?? 0) * 15);
    const avgDur = Math.max(1, (opts.durationSec || 30) * 0.5);
    return {
      impressions,
      views,
      watchTimeSec: Number((views * avgDur).toFixed(1)),
      avgViewDurationSec: Number(avgDur.toFixed(2)),
      likes: Number(m.like_count ?? 0),
      shares: Number(m.retweet_count ?? 0),
      comments: Number(m.reply_count ?? 0),
      saves: Number(m.bookmark_count ?? 0),
      followersGained: 0,
      rawMetrics: m,
    };
  }

  async validateSession(accessToken: string, connectionMode: "oauth" | "sandbox"): Promise<SessionProfile> {
    if (connectionMode === "sandbox") return {};
    const res = await fetch("https://api.twitter.com/2/users/me?user.fields=profile_image_url", {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(12_000),
    });
    if (!res.ok) throw new AdapterError("auth_expired", `X session check HTTP ${res.status}`);
    const json = (await res.json()) as { data?: { id?: string; name?: string; username?: string; profile_image_url?: string } };
    return {
      externalAccountId: json.data?.id,
      displayName: json.data?.name,
      handle: json.data?.username ? `@${json.data.username}` : undefined,
      avatarUrl: json.data?.profile_image_url ?? null,
      accountType: "creator",
    };
  }
}

export class LinkedInVideoAdapter implements PlatformAdapter {
  readonly platform = "linkedin_video" as const;
  readonly capabilities = PLATFORM_CAPABILITIES.linkedin_video;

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
      throw new AdapterError("validation_failed", "Missing exported MP4 file for LinkedIn video upload.");
    }
    const fileBuf = await fs.readFile(opts.payload.videoPath);
    const ownerUrn = opts.externalAccountId.startsWith("urn:li:")
      ? opts.externalAccountId
      : `urn:li:person:${opts.externalAccountId}`;

    opts.onProgress?.(20, "uploading");
    const initRes = await fetch("https://api.linkedin.com/rest/videos?action=initializeUpload", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${opts.accessToken}`,
        "Content-Type": "application/json",
        "LinkedIn-Version": "202411",
        "X-Restli-Protocol-Version": "2.0.0",
      },
      body: JSON.stringify({
        initializeUploadRequest: {
          owner: ownerUrn,
          fileSizeBytes: fileBuf.byteLength,
          uploadCaptions: false,
          uploadThumbnail: false,
        },
      }),
      signal: AbortSignal.timeout(20_000),
    });
    const initJson = (await initRes.json()) as {
      value?: { video?: string; uploadToken?: string; uploadInstructions?: Array<{ uploadUrl: string; firstByte: number; lastByte: number }> };
    };
    if (!initRes.ok || !initJson.value?.video || !initJson.value.uploadInstructions?.length) {
      throw new AdapterError("platform_rejected", `LinkedIn initializeUpload HTTP ${initRes.status}`);
    }

    const etags: string[] = [];
    for (const part of initJson.value.uploadInstructions) {
      const slice = fileBuf.subarray(part.firstByte, part.lastByte + 1);
      const putRes = await fetch(part.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": "application/octet-stream" },
        body: slice,
        signal: AbortSignal.timeout(90_000),
      });
      if (!putRes.ok) throw new AdapterError("transient_network", `LinkedIn part upload HTTP ${putRes.status}`);
      const etag = putRes.headers.get("etag");
      if (etag) etags.push(etag);
    }

    opts.onProgress?.(75, "processing");
    const finRes = await fetch("https://api.linkedin.com/rest/videos?action=finalizeUpload", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${opts.accessToken}`,
        "Content-Type": "application/json",
        "LinkedIn-Version": "202411",
        "X-Restli-Protocol-Version": "2.0.0",
      },
      body: JSON.stringify({
        finalizeUploadRequest: {
          video: initJson.value.video,
          uploadToken: initJson.value.uploadToken ?? "",
          uploadedPartIds: etags,
        },
      }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!finRes.ok) {
      throw new AdapterError(
        finRes.status === 401 ? "auth_expired" : "transient_network",
        `LinkedIn finalizeUpload HTTP ${finRes.status}`,
      );
    }

    opts.onProgress?.(92, "processing");
    const commentary = [opts.payload.title, opts.payload.caption, opts.payload.cta, opts.payload.hashtags.join(" ")]
      .filter(Boolean)
      .join("\n\n")
      .slice(0, this.capabilities.maxCaptionChars);
    const postRes = await fetch("https://api.linkedin.com/rest/posts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${opts.accessToken}`,
        "Content-Type": "application/json",
        "LinkedIn-Version": "202411",
        "X-Restli-Protocol-Version": "2.0.0",
      },
      body: JSON.stringify({
        author: ownerUrn,
        commentary,
        visibility: opts.payload.visibility === "public" ? "PUBLIC" : "CONNECTIONS",
        distribution: { feedDistribution: "MAIN_FEED" },
        content: { media: { title: opts.payload.title.slice(0, 200), id: initJson.value.video } },
        lifecycleState: "PUBLISHED",
      }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!postRes.ok) throw new AdapterError("platform_rejected", `LinkedIn post HTTP ${postRes.status}`);
    const postUrn = postRes.headers.get("x-restli-id") ?? initJson.value.video;
    return {
      externalPostId: postUrn,
      externalUrl: `https://www.linkedin.com/feed/update/${postUrn}/`,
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
    // LinkedIn personal/member video metrics require separate Community Management API scopes;
    // return an honest empty snapshot rather than fabricated sandbox numbers in live OAuth mode.
    return {
      views: 0,
      impressions: 0,
      watchTimeSec: 0,
      avgViewDurationSec: 0,
      likes: 0,
      shares: 0,
      comments: 0,
      saves: 0,
      followersGained: 0,
      rawMetrics: { note: "linkedin_live_metrics_unavailable_for_basic_oauth" },
    };
  }

  async validateSession(accessToken: string, connectionMode: "oauth" | "sandbox"): Promise<SessionProfile> {
    if (connectionMode === "sandbox") return {};
    const res = await fetch("https://api.linkedin.com/v2/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(12_000),
    });
    if (!res.ok) throw new AdapterError("auth_expired", `LinkedIn userinfo HTTP ${res.status}`);
    const data = (await res.json()) as { sub?: string; name?: string; picture?: string };
    return {
      externalAccountId: data.sub ? `urn:li:person:${data.sub}` : undefined,
      displayName: data.name,
      avatarUrl: data.picture ?? null,
      accountType: "profile",
    };
  }
}

export class PinterestVideoAdapter implements PlatformAdapter {
  readonly platform = "pinterest_video" as const;
  readonly capabilities = PLATFORM_CAPABILITIES.pinterest_video;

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
      throw new AdapterError("validation_failed", "Missing exported MP4 file for Pinterest video upload.");
    }
    const boardId = String(opts.payload.platformOptions.boardId ?? "").trim();
    if (!boardId) {
      throw new AdapterError("validation_failed", "Pinterest requires a target boardId in platformOptions.");
    }

    const fileBuf = await fs.readFile(opts.payload.videoPath);
    opts.onProgress?.(20, "uploading");
    const regRes = await fetch("https://api.pinterest.com/v5/media", {
      method: "POST",
      headers: { Authorization: `Bearer ${opts.accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ media_type: "video" }),
      signal: AbortSignal.timeout(20_000),
    });
    const regJson = (await regRes.json()) as {
      media_id?: string;
      upload_url?: string;
      upload_parameters?: Record<string, string>;
    };
    if (!regRes.ok || !regJson.media_id || !regJson.upload_url) {
      throw new AdapterError("platform_rejected", `Pinterest media register HTTP ${regRes.status}`);
    }

    const form = new FormData();
    for (const [k, v] of Object.entries(regJson.upload_parameters ?? {})) {
      form.append(k, v);
    }
    form.append("file", new Blob([fileBuf], { type: "video/mp4" }), "video.mp4");
    opts.onProgress?.(60, "uploading");
    const s3Res = await fetch(regJson.upload_url, { method: "POST", body: form, signal: AbortSignal.timeout(120_000) });
    if (!s3Res.ok) throw new AdapterError("transient_network", `Pinterest S3 upload HTTP ${s3Res.status}`);

    opts.onProgress?.(90, "processing");
    const pinRes = await fetch("https://api.pinterest.com/v5/pins", {
      method: "POST",
      headers: { Authorization: `Bearer ${opts.accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        board_id: boardId,
        title: opts.payload.title.slice(0, this.capabilities.maxTitleChars),
        description: [opts.payload.caption, opts.payload.hashtags.join(" ")].filter(Boolean).join(" ").slice(0, this.capabilities.maxDescriptionChars),
        media_source: { source_type: "video_id", media_id: regJson.media_id, cover_image_key_frame_time: 1 },
      }),
      signal: AbortSignal.timeout(25_000),
    });
    const pinJson = (await pinRes.json()) as { id?: string };
    if (!pinRes.ok || !pinJson.id) {
      throw new AdapterError("platform_rejected", `Pinterest pin create HTTP ${pinRes.status}`);
    }
    return {
      externalPostId: pinJson.id,
      externalUrl: `https://www.pinterest.com/pin/${pinJson.id}/`,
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
    const end = new Date().toISOString().slice(0, 10);
    const start = new Date(Date.now() - 30 * 86400_000).toISOString().slice(0, 10);
    const res = await fetch(
      `https://api.pinterest.com/v5/pins/${encodeURIComponent(opts.externalPostId)}/analytics?start_date=${start}&end_date=${end}&metric_types=IMPRESSION,SAVE,PIN_CLICK,VIDEO_MRC_VIEW`,
      { headers: { Authorization: `Bearer ${opts.accessToken}` }, signal: AbortSignal.timeout(15_000) },
    );
    if (!res.ok) throw new AdapterError("transient_network", `Pinterest analytics HTTP ${res.status}`);
    const json = (await res.json()) as { all?: { summary_metrics?: Record<string, number> } };
    const m = json.all?.summary_metrics ?? {};
    const views = Number(m.VIDEO_MRC_VIEW ?? m.IMPRESSION ?? 0);
    const avgDur = Math.max(1, (opts.durationSec || 30) * 0.58);
    return {
      impressions: Number(m.IMPRESSION ?? views),
      views,
      watchTimeSec: Number((views * avgDur).toFixed(1)),
      avgViewDurationSec: Number(avgDur.toFixed(2)),
      likes: 0,
      shares: 0,
      comments: 0,
      saves: Number(m.SAVE ?? 0),
      followersGained: 0,
      rawMetrics: m,
    };
  }

  async validateSession(accessToken: string, connectionMode: "oauth" | "sandbox"): Promise<SessionProfile> {
    if (connectionMode === "sandbox") return {};
    const res = await fetch("https://api.pinterest.com/v5/user_account", {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(12_000),
    });
    if (!res.ok) throw new AdapterError("auth_expired", `Pinterest user check HTTP ${res.status}`);
    const data = (await res.json()) as { username?: string; business_name?: string; profile_image?: string };
    return {
      externalAccountId: data.username,
      displayName: data.business_name ?? data.username,
      handle: data.username ? `@${data.username}` : undefined,
      avatarUrl: data.profile_image ?? null,
      accountType: "business",
    };
  }
}
