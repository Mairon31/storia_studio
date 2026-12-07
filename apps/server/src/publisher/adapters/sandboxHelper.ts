import crypto from "node:crypto";
import { PLATFORM_CAPABILITIES, SocialPlatform } from "@storia/schema";
import { AdapterError, MetricsSnapshot, PublishPayload, PublishResult } from "./types.js";

export function validateCommonPayload(platform: SocialPlatform, payload: PublishPayload): void {
  const caps = PLATFORM_CAPABILITIES[platform];
  if (payload.durationSec > caps.maxDurationSec) {
    throw new AdapterError(
      "validation_failed",
      `Video duration (${payload.durationSec.toFixed(1)}s) exceeds ${caps.label} limit (${caps.maxDurationSec}s).`,
      { code: "DURATION_EXCEEDED" },
    );
  }
  const maxBytes = caps.maxFileSizeMb * 1024 * 1024;
  if (payload.fileSizeBytes > maxBytes) {
    throw new AdapterError(
      "validation_failed",
      `Export file size (${(payload.fileSizeBytes / (1024 * 1024)).toFixed(1)} MB) exceeds ${caps.label} limit (${caps.maxFileSizeMb} MB).`,
      { code: "FILE_SIZE_EXCEEDED" },
    );
  }
  if (!payload.title.trim() && !payload.caption.trim()) {
    throw new AdapterError("validation_failed", `Title or caption is required for ${caps.label}.`, {
      code: "MISSING_METADATA",
    });
  }
}

export function buildCanonicalExternalUrl(
  platform: SocialPlatform,
  externalPostId: string,
  externalAccountId: string,
): string {
  switch (platform) {
    case "youtube_shorts":
      return `https://www.youtube.com/shorts/${externalPostId}`;
    case "tiktok":
      return `https://www.tiktok.com/@${externalAccountId.replace(/^@/, "")}/video/${externalPostId}`;
    case "instagram_reels":
      return `https://www.instagram.com/reel/${externalPostId}/`;
    case "facebook_reels":
      return `https://www.facebook.com/reel/${externalPostId}`;
    case "x_video":
      return `https://x.com/i/status/${externalPostId}`;
    case "linkedin_video":
      return `https://www.linkedin.com/feed/update/${externalPostId}/`;
    case "pinterest_video":
      return `https://www.pinterest.com/pin/${externalPostId}/`;
  }
}

export async function runSandboxPublish(
  platform: SocialPlatform,
  externalAccountId: string,
  payload: PublishPayload,
  onProgress?: (pct: number, stage: string) => void,
): Promise<PublishResult> {
  onProgress?.(25, "uploading");
  await new Promise((r) => setTimeout(r, 40));
  onProgress?.(70, "uploading");
  await new Promise((r) => setTimeout(r, 40));
  onProgress?.(95, "processing");

  const hash = crypto
    .createHash("sha256")
    .update(`${platform}:${payload.idempotencyKey}`)
    .digest("hex");
  const externalPostId =
    platform === "youtube_shorts"
      ? hash.slice(0, 11)
      : platform === "linkedin_video"
        ? `urn:li:share:${BigInt("0x" + hash.slice(0, 12)).toString().slice(0, 15)}`
        : BigInt("0x" + hash.slice(0, 13)).toString().slice(0, 16);

  return {
    externalPostId,
    externalUrl: buildCanonicalExternalUrl(platform, externalPostId, externalAccountId),
    publishedAt: new Date().toISOString(),
    processingState: "published",
  };
}

/**
 * Deterministic, monotonically growing sandbox analytics model so creators can explore
 * growth curves, platform comparisons, CTR, engagement rate, and Smart Scheduler weighting
 * locally before linking production social developer apps.
 */
export function buildSandboxMetrics(opts: {
  platform: SocialPlatform;
  externalPostId: string;
  durationSec: number;
  hoursSincePublish: number;
}): MetricsSnapshot {
  const seedBuf = crypto.createHash("sha256").update(`${opts.platform}:${opts.externalPostId}`).digest();
  const s1 = (seedBuf[0]! / 255) * 0.8 + 0.6; // 0.6 .. 1.4
  const s2 = (seedBuf[1]! / 255) * 0.5 + 0.75; // 0.75 .. 1.25
  const s3 = (seedBuf[2]! / 255) * 0.25 + 0.52; // 0.52 .. 0.77 retention baseline

  const platformMultipliers: Record<SocialPlatform, { reach: number; eng: number; ctr: number }> = {
    youtube_shorts: { reach: 1.35, eng: 0.068, ctr: 0.082 },
    tiktok: { reach: 1.65, eng: 0.094, ctr: 0.11 },
    instagram_reels: { reach: 1.15, eng: 0.079, ctr: 0.075 },
    facebook_reels: { reach: 0.95, eng: 0.056, ctr: 0.064 },
    x_video: { reach: 0.85, eng: 0.049, ctr: 0.058 },
    linkedin_video: { reach: 0.7, eng: 0.062, ctr: 0.072 },
    pinterest_video: { reach: 0.8, eng: 0.058, ctr: 0.069 },
  };
  const m = platformMultipliers[opts.platform];
  const ageFactor = Math.log1p(Math.max(0.5, opts.hoursSincePublish) * 2.4);
  const views = Math.max(120, Math.round(920 * m.reach * s1 * ageFactor));
  const ctrRatio = Math.min(0.28, Math.max(0.025, m.ctr * s2));
  const impressions = Math.max(views, Math.round(views / ctrRatio));
  const safeDur = Math.max(8, opts.durationSec || 45);
  const retentionRatio = Math.min(0.95, Math.max(0.32, s3 * (safeDur <= 60 ? 1.08 : 0.94)));
  const avgViewDurationSec = Number((safeDur * retentionRatio).toFixed(2));
  const watchTimeSec = Number((views * avgViewDurationSec).toFixed(1));
  const totalEng = Math.round(views * m.eng * s2);
  const likes = Math.round(totalEng * 0.72);
  const comments = Math.round(totalEng * 0.09);
  const shares = Math.round(totalEng * 0.11);
  const saves = Math.max(0, totalEng - likes - comments - shares);
  const followersGained = Math.max(1, Math.round(views * 0.0085 * s2));

  return {
    impressions,
    views,
    watchTimeSec,
    avgViewDurationSec,
    likes,
    shares,
    comments,
    saves,
    followersGained,
    rawMetrics: {
      source: "storia_sandbox_telemetry",
      hoursSincePublish: Number(opts.hoursSincePublish.toFixed(2)),
    },
  };
}
