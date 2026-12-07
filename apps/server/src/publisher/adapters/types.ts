import { PlatformCapabilities, SocialPlatform } from "@storia/schema";

export type AdapterErrorKind =
  | "rate_limited"
  | "auth_expired"
  | "validation_failed"
  | "transient_network"
  | "platform_rejected";

export class AdapterError extends Error {
  constructor(
    public readonly kind: AdapterErrorKind,
    message: string,
    public readonly opts?: { retryAfterSec?: number; code?: string },
  ) {
    super(message);
    this.name = "AdapterError";
  }
}

export interface PublishPayload {
  idempotencyKey: string;
  projectId: string;
  videoPath: string | null;
  thumbnailPath: string | null;
  publicMediaUrl: string | null;
  title: string;
  caption: string;
  description: string;
  hashtags: string[];
  keywords: string[];
  cta: string;
  visibility: "public" | "unlisted" | "private";
  durationSec: number;
  width: number;
  height: number;
  fileSizeBytes: number;
  platformOptions: Record<string, unknown>;
}

export interface PublishResult {
  externalPostId: string;
  externalUrl: string;
  publishedAt: string;
  processingState: "published" | "processing";
}

export interface MetricsSnapshot {
  impressions: number;
  views: number;
  watchTimeSec: number;
  avgViewDurationSec: number;
  likes: number;
  shares: number;
  comments: number;
  saves: number;
  followersGained: number;
  rawMetrics: Record<string, unknown>;
}

export interface SessionProfile {
  externalAccountId?: string;
  displayName?: string;
  handle?: string;
  avatarUrl?: string | null;
  accountType?: string;
}

export interface PlatformAdapter {
  readonly platform: SocialPlatform;
  readonly capabilities: PlatformCapabilities;

  validatePayload(payload: PublishPayload): void;

  publish(opts: {
    accessToken: string;
    externalAccountId: string;
    connectionMode: "oauth" | "sandbox";
    payload: PublishPayload;
    onProgress?: (pct: number, stage: string) => void;
  }): Promise<PublishResult>;

  fetchMetrics(opts: {
    accessToken: string;
    externalAccountId: string;
    connectionMode: "oauth" | "sandbox";
    externalPostId: string;
    durationSec: number;
    hoursSincePublish: number;
  }): Promise<MetricsSnapshot>;

  validateSession(
    accessToken: string,
    connectionMode: "oauth" | "sandbox",
  ): Promise<SessionProfile>;
}
