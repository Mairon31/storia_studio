import { z } from "zod";
import { IdSchema } from "./primitives.js";

// ============================================================================
// AUTO PUBLISHER & CONTENT SCHEDULER — SHARED DOMAIN SCHEMAS
// ============================================================================

export const SocialPlatformSchema = z.enum([
  "youtube_shorts",
  "tiktok",
  "instagram_reels",
  "facebook_reels",
  "x_video",
  "linkedin_video",
  "pinterest_video",
]);
export type SocialPlatform = z.infer<typeof SocialPlatformSchema>;

export const SOCIAL_PLATFORM_LIST: readonly SocialPlatform[] = SocialPlatformSchema.options;

export const PublishBridgeProviderSchema = z.enum(["publer", "buffer", "metricool"]);
export type PublishBridgeProvider = z.infer<typeof PublishBridgeProviderSchema>;
export const PUBLISH_BRIDGE_PROVIDER_LIST: readonly PublishBridgeProvider[] = PublishBridgeProviderSchema.options;

export interface BridgeProviderCapability {
  provider: PublishBridgeProvider;
  label: string;
  tagline: string;
  uploadMethod: "direct_binary" | "staged_url";
  requiresTunnelForVideo: boolean;
  docsUrl: string;
  apiSettingsUrl: string;
  supportedPlatforms: SocialPlatform[];
  optionalFields: Array<"workspaceId" | "organizationId" | "userId" | "blogId">;
}

export const BRIDGE_PROVIDER_CAPABILITIES: Record<PublishBridgeProvider, BridgeProviderCapability> = {
  publer: {
    provider: "publer",
    label: "Publer API",
    tagline: "Direct MP4 binary upload (up to 200MB) — no public tunnel required",
    uploadMethod: "direct_binary",
    requiresTunnelForVideo: false,
    docsUrl: "https://publer.com/docs",
    apiSettingsUrl: "https://app.publer.com/settings#api",
    supportedPlatforms: [
      "youtube_shorts",
      "tiktok",
      "instagram_reels",
      "facebook_reels",
      "x_video",
      "linkedin_video",
      "pinterest_video",
    ],
    optionalFields: ["workspaceId"],
  },
  buffer: {
    provider: "buffer",
    label: "Buffer GraphQL API",
    tagline: "Official Buffer GraphQL API with automatic channel discovery & queue",
    uploadMethod: "staged_url",
    requiresTunnelForVideo: true,
    docsUrl: "https://developers.buffer.com",
    apiSettingsUrl: "https://publish.buffer.com/preferences/api",
    supportedPlatforms: [
      "youtube_shorts",
      "tiktok",
      "instagram_reels",
      "facebook_reels",
      "x_video",
      "linkedin_video",
      "pinterest_video",
    ],
    optionalFields: ["organizationId"],
  },
  metricool: {
    provider: "metricool",
    label: "Metricool API",
    tagline: "Multi-brand scheduler & auto-publish across Shorts, Reels, TikTok, and X",
    uploadMethod: "staged_url",
    requiresTunnelForVideo: true,
    docsUrl: "https://app.metricool.com/api-docs",
    apiSettingsUrl: "https://app.metricool.com/evolution/settings/api",
    supportedPlatforms: [
      "youtube_shorts",
      "tiktok",
      "instagram_reels",
      "facebook_reels",
      "x_video",
      "linkedin_video",
      "pinterest_video",
    ],
    optionalFields: ["userId", "blogId"],
  },
};

export interface BridgeProviderStatus {
  provider: PublishBridgeProvider;
  configured: boolean;
  apiKeyPreview: string | null;
  workspaceId: string | null;
  organizationId: string | null;
  userId: string | null;
  blogId: string | null;
  status: "connected" | "disconnected" | "error";
  syncedAccountsCount: number;
  lastSyncedAt: string | null;
  lastError: string | null;
  capabilities: BridgeProviderCapability;
}

export const ContentToneSchema = z.enum([
  "educational",
  "viral",
  "professional",
  "storytelling",
  "news",
]);
export type ContentTone = z.infer<typeof ContentToneSchema>;

export const ContentLanguageSchema = z.enum(["en", "es", "pt", "ja", "fr", "de"]);
export type ContentLanguage = z.infer<typeof ContentLanguageSchema>;

export const BitratePresetSchema = z.enum(["low", "standard", "high"]);
export type BitratePreset = z.infer<typeof BitratePresetSchema>;

export const SocialAspectRatioSchema = z.enum(["9:16", "16:9", "1:1", "4:5"]);
export type SocialAspectRatio = z.infer<typeof SocialAspectRatioSchema>;

export const AccountStatusSchema = z.enum([
  "connected",
  "expiring_soon",
  "expired",
  "revoked",
  "error",
]);
export type AccountStatus = z.infer<typeof AccountStatusSchema>;

export const PublishJobStateSchema = z.enum([
  "pending",
  "scheduled",
  "publishing",
  "published",
  "failed",
  "retrying",
  "canceled",
]);
export type PublishJobState = z.infer<typeof PublishJobStateSchema>;

export const ScheduledPostStatusSchema = z.enum([
  "draft",
  "pending",
  "scheduled",
  "publishing",
  "published",
  "failed",
  "retrying",
  "canceled",
]);
export type ScheduledPostStatus = z.infer<typeof ScheduledPostStatusSchema>;

export const PostVisibilitySchema = z.enum(["public", "unlisted", "private"]);
export type PostVisibility = z.infer<typeof PostVisibilitySchema>;

export const CampaignPresetSchema = z.enum([
  "daily_growth",
  "aggressive_growth",
  "educational_channel",
  "story_channel",
  "brand_promotion",
  "custom",
]);
export type CampaignPreset = z.infer<typeof CampaignPresetSchema>;

export const CampaignStatusSchema = z.enum([
  "draft",
  "active",
  "paused",
  "completed",
  "canceled",
]);
export type CampaignStatus = z.infer<typeof CampaignStatusSchema>;

export interface PlatformCapabilities {
  platform: SocialPlatform;
  label: string;
  shortLabel: string;
  accentColor: string;
  supportedAspectRatios: SocialAspectRatio[];
  defaultAspectRatio: SocialAspectRatio;
  maxDurationSec: number;
  maxFileSizeMb: number;
  maxTitleChars: number;
  maxCaptionChars: number;
  maxDescriptionChars: number;
  maxHashtags: number;
  supportsCustomThumbnail: boolean;
  supportsNativeSchedule: boolean;
  requiresPublicMediaUrl: boolean;
  dailyPostLimitDefault: number;
  oauthAuthorizeUrl: string;
  oauthTokenUrl: string;
  defaultScopes: string[];
  /** Cold-start optimal local hours (0..23) */
  peakHoursLocal: number[];
  /** Cold-start optimal days of week (0=Sun..6=Sat) */
  peakDaysOfWeek: number[];
}

export const PLATFORM_CAPABILITIES: Record<SocialPlatform, PlatformCapabilities> = {
  youtube_shorts: {
    platform: "youtube_shorts",
    label: "YouTube Shorts",
    shortLabel: "YT Shorts",
    accentColor: "#ff4444",
    supportedAspectRatios: ["9:16", "1:1", "16:9"],
    defaultAspectRatio: "9:16",
    maxDurationSec: 180,
    maxFileSizeMb: 2048,
    maxTitleChars: 100,
    maxCaptionChars: 5000,
    maxDescriptionChars: 5000,
    maxHashtags: 15,
    supportsCustomThumbnail: true,
    supportsNativeSchedule: true,
    requiresPublicMediaUrl: false,
    dailyPostLimitDefault: 6,
    oauthAuthorizeUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    oauthTokenUrl: "https://oauth2.googleapis.com/token",
    defaultScopes: [
      "https://www.googleapis.com/auth/youtube.upload",
      "https://www.googleapis.com/auth/youtube.readonly",
      "https://www.googleapis.com/auth/yt-analytics.readonly",
    ],
    peakHoursLocal: [12, 15, 18, 20],
    peakDaysOfWeek: [2, 3, 4, 5, 6],
  },
  tiktok: {
    platform: "tiktok",
    label: "TikTok",
    shortLabel: "TikTok",
    accentColor: "#25f4ee",
    supportedAspectRatios: ["9:16", "1:1", "16:9"],
    defaultAspectRatio: "9:16",
    maxDurationSec: 600,
    maxFileSizeMb: 4096,
    maxTitleChars: 150,
    maxCaptionChars: 2200,
    maxDescriptionChars: 2200,
    maxHashtags: 10,
    supportsCustomThumbnail: true,
    supportsNativeSchedule: false,
    requiresPublicMediaUrl: false,
    dailyPostLimitDefault: 10,
    oauthAuthorizeUrl: "https://www.tiktok.com/v2/auth/authorize/",
    oauthTokenUrl: "https://open.tiktokapis.com/v2/oauth/token/",
    defaultScopes: ["user.info.basic", "video.publish", "video.upload", "video.list"],
    peakHoursLocal: [11, 14, 19, 21],
    peakDaysOfWeek: [2, 4, 5, 6, 0],
  },
  instagram_reels: {
    platform: "instagram_reels",
    label: "Instagram Reels",
    shortLabel: "IG Reels",
    accentColor: "#e1306c",
    supportedAspectRatios: ["9:16", "4:5", "1:1"],
    defaultAspectRatio: "9:16",
    maxDurationSec: 90,
    maxFileSizeMb: 1024,
    maxTitleChars: 120,
    maxCaptionChars: 2200,
    maxDescriptionChars: 2200,
    maxHashtags: 20,
    supportsCustomThumbnail: true,
    supportsNativeSchedule: false,
    requiresPublicMediaUrl: true,
    dailyPostLimitDefault: 25,
    oauthAuthorizeUrl: "https://www.facebook.com/v21.0/dialog/oauth",
    oauthTokenUrl: "https://graph.facebook.com/v21.0/oauth/access_token",
    defaultScopes: [
      "instagram_basic",
      "instagram_content_publish",
      "instagram_manage_insights",
      "pages_show_list",
    ],
    peakHoursLocal: [11, 13, 18, 20],
    peakDaysOfWeek: [1, 3, 4, 5, 6],
  },
  facebook_reels: {
    platform: "facebook_reels",
    label: "Facebook Reels",
    shortLabel: "FB Reels",
    accentColor: "#1877f2",
    supportedAspectRatios: ["9:16", "1:1", "16:9"],
    defaultAspectRatio: "9:16",
    maxDurationSec: 90,
    maxFileSizeMb: 1024,
    maxTitleChars: 120,
    maxCaptionChars: 2200,
    maxDescriptionChars: 2200,
    maxHashtags: 12,
    supportsCustomThumbnail: false,
    supportsNativeSchedule: true,
    requiresPublicMediaUrl: false,
    dailyPostLimitDefault: 25,
    oauthAuthorizeUrl: "https://www.facebook.com/v21.0/dialog/oauth",
    oauthTokenUrl: "https://graph.facebook.com/v21.0/oauth/access_token",
    defaultScopes: ["pages_manage_posts", "pages_read_engagement", "pages_show_list"],
    peakHoursLocal: [10, 13, 17, 20],
    peakDaysOfWeek: [2, 3, 4, 5],
  },
  x_video: {
    platform: "x_video",
    label: "X (Twitter) Video",
    shortLabel: "X Video",
    accentColor: "#e2e8f0",
    supportedAspectRatios: ["16:9", "9:16", "1:1"],
    defaultAspectRatio: "9:16",
    maxDurationSec: 140,
    maxFileSizeMb: 512,
    maxTitleChars: 280,
    maxCaptionChars: 280,
    maxDescriptionChars: 280,
    maxHashtags: 4,
    supportsCustomThumbnail: false,
    supportsNativeSchedule: false,
    requiresPublicMediaUrl: false,
    dailyPostLimitDefault: 20,
    oauthAuthorizeUrl: "https://twitter.com/i/oauth2/authorize",
    oauthTokenUrl: "https://api.twitter.com/2/oauth2/token",
    defaultScopes: ["tweet.read", "tweet.write", "users.read", "offline.access"],
    peakHoursLocal: [9, 12, 16, 19],
    peakDaysOfWeek: [1, 2, 3, 4, 5],
  },
  linkedin_video: {
    platform: "linkedin_video",
    label: "LinkedIn Video",
    shortLabel: "LinkedIn",
    accentColor: "#0a66c2",
    supportedAspectRatios: ["16:9", "9:16", "1:1"],
    defaultAspectRatio: "9:16",
    maxDurationSec: 600,
    maxFileSizeMb: 2048,
    maxTitleChars: 200,
    maxCaptionChars: 3000,
    maxDescriptionChars: 3000,
    maxHashtags: 5,
    supportsCustomThumbnail: true,
    supportsNativeSchedule: false,
    requiresPublicMediaUrl: false,
    dailyPostLimitDefault: 10,
    oauthAuthorizeUrl: "https://www.linkedin.com/oauth/v2/authorization",
    oauthTokenUrl: "https://www.linkedin.com/oauth/v2/accessToken",
    defaultScopes: ["w_member_social", "r_liteprofile", "r_organization_social"],
    peakHoursLocal: [8, 10, 12, 17],
    peakDaysOfWeek: [2, 3, 4],
  },
  pinterest_video: {
    platform: "pinterest_video",
    label: "Pinterest Video",
    shortLabel: "Pinterest",
    accentColor: "#e60023",
    supportedAspectRatios: ["9:16", "4:5", "1:1"],
    defaultAspectRatio: "9:16",
    maxDurationSec: 300,
    maxFileSizeMb: 2048,
    maxTitleChars: 100,
    maxCaptionChars: 500,
    maxDescriptionChars: 500,
    maxHashtags: 8,
    supportsCustomThumbnail: true,
    supportsNativeSchedule: false,
    requiresPublicMediaUrl: false,
    dailyPostLimitDefault: 20,
    oauthAuthorizeUrl: "https://www.pinterest.com/oauth/",
    oauthTokenUrl: "https://api.pinterest.com/v5/oauth/token",
    defaultScopes: ["boards:read", "pins:read", "pins:write", "user_accounts:read"],
    peakHoursLocal: [14, 17, 20, 22],
    peakDaysOfWeek: [5, 6, 0],
  },
};

export interface CampaignPresetSpec {
  id: CampaignPreset;
  label: string;
  description: string;
  postsPerDay: number;
  defaultDurationDays: number;
  recommendedPlatforms: SocialPlatform[];
  defaultTone: ContentTone;
  minGapHours: number;
  cooldownDaysPerProject: number;
  preferredHours: number[];
}

export const CAMPAIGN_PRESETS: Record<Exclude<CampaignPreset, "custom">, CampaignPresetSpec> = {
  daily_growth: {
    id: "daily_growth",
    label: "Daily Growth",
    description: "1 post/day at highest-engagement peak hours across short-form channels.",
    postsPerDay: 1,
    defaultDurationDays: 30,
    recommendedPlatforms: ["youtube_shorts", "tiktok", "instagram_reels"],
    defaultTone: "viral",
    minGapHours: 12,
    cooldownDaysPerProject: 14,
    preferredHours: [18],
  },
  aggressive_growth: {
    id: "aggressive_growth",
    label: "Aggressive Growth",
    description: "2-3 posts/day staggered across morning, afternoon, and prime-time peaks.",
    postsPerDay: 2,
    defaultDurationDays: 30,
    recommendedPlatforms: ["youtube_shorts", "tiktok", "instagram_reels", "facebook_reels", "x_video"],
    defaultTone: "viral",
    minGapHours: 4,
    cooldownDaysPerProject: 10,
    preferredHours: [12, 19],
  },
  educational_channel: {
    id: "educational_channel",
    label: "Educational Channel",
    description: "Structured explainer cadence focused on retention, saves, and authority.",
    postsPerDay: 1,
    defaultDurationDays: 30,
    recommendedPlatforms: ["youtube_shorts", "linkedin_video", "instagram_reels"],
    defaultTone: "educational",
    minGapHours: 16,
    cooldownDaysPerProject: 21,
    preferredHours: [11, 17],
  },
  story_channel: {
    id: "story_channel",
    label: "Story Channel",
    description: "Evening prime-time narrative drops preserving episode sequence and cliffhangers.",
    postsPerDay: 2,
    defaultDurationDays: 21,
    recommendedPlatforms: ["tiktok", "youtube_shorts", "instagram_reels"],
    defaultTone: "storytelling",
    minGapHours: 5,
    cooldownDaysPerProject: 14,
    preferredHours: [17, 21],
  },
  brand_promotion: {
    id: "brand_promotion",
    label: "Brand Promotion",
    description: "Polished business-hour drops optimized for brand recall and click-through CTAs.",
    postsPerDay: 1,
    defaultDurationDays: 14,
    recommendedPlatforms: ["instagram_reels", "facebook_reels", "linkedin_video", "pinterest_video", "x_video"],
    defaultTone: "professional",
    minGapHours: 12,
    cooldownDaysPerProject: 14,
    preferredHours: [10, 15],
  },
};

export const ExportTemplateSchema = z.object({
  id: IdSchema,
  name: z.string().min(1).max(120),
  platform: SocialPlatformSchema.nullable().default(null),
  aspectRatio: SocialAspectRatioSchema.default("9:16"),
  width: z.number().int().min(360).max(3840),
  height: z.number().int().min(360).max(3840),
  fps: z.union([z.literal(24), z.literal(30), z.literal(60)]).default(30),
  bitratePreset: BitratePresetSchema.default("standard"),
  videoBitrateKbps: z.number().int().min(1000).max(100_000),
  maxrateKbps: z.number().int().min(1200).max(120_000),
  bufsizeKbps: z.number().int().min(2000).max(200_000),
  crf: z.number().int().min(12).max(32).default(20),
  audioBitrateKbps: z.number().int().min(96).max(320).default(192),
  loudnessLufs: z.number().min(-24).max(-10).default(-16),
  burnSubtitles: z.boolean().default(true),
  maxDurationSec: z.number().int().positive().nullable().default(null),
  isDefault: z.boolean().default(false),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});
export type ExportTemplate = z.infer<typeof ExportTemplateSchema>;

export const DEFAULT_EXPORT_TEMPLATES: readonly ExportTemplate[] = [
  {
    id: "social_9x16_1080_low",
    name: "Shorts / Reels / TikTok 1080p (Low Bitrate)",
    platform: null,
    aspectRatio: "9:16",
    width: 1080,
    height: 1920,
    fps: 30,
    bitratePreset: "low",
    videoBitrateKbps: 4500,
    maxrateKbps: 6000,
    bufsizeKbps: 9000,
    crf: 24,
    audioBitrateKbps: 128,
    loudnessLufs: -16,
    burnSubtitles: true,
    maxDurationSec: 180,
    isDefault: false,
  },
  {
    id: "social_9x16_1080_std",
    name: "Shorts / Reels / TikTok 1080p (Standard)",
    platform: null,
    aspectRatio: "9:16",
    width: 1080,
    height: 1920,
    fps: 30,
    bitratePreset: "standard",
    videoBitrateKbps: 8000,
    maxrateKbps: 10000,
    bufsizeKbps: 16000,
    crf: 20,
    audioBitrateKbps: 192,
    loudnessLufs: -16,
    burnSubtitles: true,
    maxDurationSec: 180,
    isDefault: true,
  },
  {
    id: "social_9x16_1080_high",
    name: "Shorts / Reels / TikTok 1080p 60fps (High)",
    platform: null,
    aspectRatio: "9:16",
    width: 1080,
    height: 1920,
    fps: 60,
    bitratePreset: "high",
    videoBitrateKbps: 14000,
    maxrateKbps: 18000,
    bufsizeKbps: 28000,
    crf: 17,
    audioBitrateKbps: 256,
    loudnessLufs: -14,
    burnSubtitles: true,
    maxDurationSec: 180,
    isDefault: false,
  },
  {
    id: "social_9x16_1440_std",
    name: "Vertical 2K 1440x2560 (Standard)",
    platform: null,
    aspectRatio: "9:16",
    width: 1440,
    height: 2560,
    fps: 30,
    bitratePreset: "standard",
    videoBitrateKbps: 16000,
    maxrateKbps: 20000,
    bufsizeKbps: 32000,
    crf: 19,
    audioBitrateKbps: 192,
    loudnessLufs: -16,
    burnSubtitles: true,
    maxDurationSec: 180,
    isDefault: false,
  },
  {
    id: "social_9x16_1440_high",
    name: "Vertical 2K 1440x2560 60fps (High)",
    platform: null,
    aspectRatio: "9:16",
    width: 1440,
    height: 2560,
    fps: 60,
    bitratePreset: "high",
    videoBitrateKbps: 24000,
    maxrateKbps: 30000,
    bufsizeKbps: 48000,
    crf: 17,
    audioBitrateKbps: 256,
    loudnessLufs: -14,
    burnSubtitles: true,
    maxDurationSec: 180,
    isDefault: false,
  },
  {
    id: "social_9x16_2160_std",
    name: "Vertical 4K 2160x3840 (Standard)",
    platform: null,
    aspectRatio: "9:16",
    width: 2160,
    height: 3840,
    fps: 30,
    bitratePreset: "standard",
    videoBitrateKbps: 32000,
    maxrateKbps: 40000,
    bufsizeKbps: 64000,
    crf: 18,
    audioBitrateKbps: 256,
    loudnessLufs: -16,
    burnSubtitles: true,
    maxDurationSec: 180,
    isDefault: false,
  },
  {
    id: "social_9x16_2160_high",
    name: "Vertical 4K 2160x3840 60fps (High)",
    platform: null,
    aspectRatio: "9:16",
    width: 2160,
    height: 3840,
    fps: 60,
    bitratePreset: "high",
    videoBitrateKbps: 45000,
    maxrateKbps: 55000,
    bufsizeKbps: 90000,
    crf: 16,
    audioBitrateKbps: 320,
    loudnessLufs: -14,
    burnSubtitles: true,
    maxDurationSec: 180,
    isDefault: false,
  },
  {
    id: "social_16x9_1080_std",
    name: "Widescreen 16:9 1080p (X / LinkedIn / YouTube)",
    platform: "linkedin_video",
    aspectRatio: "16:9",
    width: 1920,
    height: 1080,
    fps: 30,
    bitratePreset: "standard",
    videoBitrateKbps: 10000,
    maxrateKbps: 13000,
    bufsizeKbps: 20000,
    crf: 19,
    audioBitrateKbps: 192,
    loudnessLufs: -16,
    burnSubtitles: true,
    maxDurationSec: 600,
    isDefault: false,
  },
];

export interface ConnectedAccountPublic {
  id: string;
  platform: SocialPlatform;
  externalAccountId: string;
  displayName: string;
  handle: string;
  avatarUrl: string | null;
  accountType: string;
  status: AccountStatus;
  scopes: string[];
  tokenExpiresAt: string | null;
  lastValidatedAt: string | null;
  lastPublishedAt: string | null;
  dailyPostLimit: number;
  dailyPostsUsed: number;
  quotaResetAt: string | null;
  capabilities: PlatformCapabilities;
  connectionMode: "oauth" | "sandbox";
  bridgeProvider?: PublishBridgeProvider | null;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ExportArtifactRecord {
  id: string;
  projectId: string;
  projectRevisionHash: string;
  templateId: string;
  filePath: string;
  thumbnailPath: string | null;
  srtPath: string | null;
  width: number;
  height: number;
  fps: number;
  durationSec: number;
  fileSizeBytes: number;
  sha256: string;
  exportJobId: string | null;
  createdAt: string;
}

export interface MetadataTemplateRecord {
  id: string;
  name: string;
  platform: SocialPlatform | null;
  tone: ContentTone;
  language: ContentLanguage;
  titleFormula: string;
  captionStructure: string;
  defaultHashtags: string[];
  defaultCta: string;
  bannedWords: string[];
  includeChapters: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GeneratedPlatformMetadata {
  platform: SocialPlatform;
  title: string;
  caption: string;
  description: string;
  hashtags: string[];
  keywords: string[];
  cta: string;
  tone: ContentTone;
  language: ContentLanguage;
  hookScore: number;
  warnings: string[];
}

export interface SmartSlotRecommendation {
  platform: SocialPlatform;
  accountId: string | null;
  recommendedIsoUtc: string;
  dayOfWeek: number;
  localHour: number;
  score: number;
  rationale: string[];
}

export interface CampaignRecord {
  id: string;
  name: string;
  preset: CampaignPreset;
  status: CampaignStatus;
  targetAccountIds: string[];
  projectIds: string[];
  metadataTemplateId: string | null;
  tone: ContentTone;
  language: ContentLanguage;
  startDate: string;
  endDate: string | null;
  timezone: string;
  postsPerDay: number;
  preferredHours: number[];
  useSmartScheduler: boolean;
  avoidDuplicates: boolean;
  minGapHours: number;
  cooldownDaysPerProject: number;
  totalPlannedPosts: number;
  publishedPostsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ScheduledPostRecord {
  id: string;
  projectId: string;
  projectName?: string;
  accountId: string;
  accountDisplayName?: string;
  platform: SocialPlatform;
  campaignId: string | null;
  exportTemplateId: string | null;
  exportArtifactId: string | null;
  status: ScheduledPostStatus;
  priority: number;
  scheduledAt: string | null;
  timezone: string;
  title: string;
  caption: string;
  description: string;
  hashtags: string[];
  keywords: string[];
  cta: string;
  tone: ContentTone;
  language: ContentLanguage;
  visibility: PostVisibility;
  platformOptions: Record<string, unknown>;
  dedupeKey: string;
  smartScore: number | null;
  createdBy: "user" | "auto_complete" | "campaign" | "mcp";
  externalUrl?: string | null;
  jobId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface QueueJobView {
  id: string;
  scheduledPostId: string;
  projectId: string;
  projectName: string;
  accountId: string;
  accountDisplayName: string;
  platform: SocialPlatform;
  state: PublishJobState;
  priority: number;
  idempotencyKey: string;
  runAfter: string;
  attempt: number;
  maxAttempts: number;
  progressPct: number;
  stage: string;
  lastErrorCode: string | null;
  lastErrorMessage: string | null;
  rateLimitResetAt: string | null;
  externalUrl: string | null;
  title: string;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface JobLogEntry {
  id: number;
  jobId: string;
  level: "debug" | "info" | "warn" | "error";
  stage: string;
  message: string;
  details: Record<string, unknown> | null;
  createdAt: string;
}

export interface PublishedPostRecord {
  id: string;
  scheduledPostId: string | null;
  projectId: string;
  accountId: string;
  accountDisplayName?: string;
  platform: SocialPlatform;
  externalPostId: string;
  externalUrl: string;
  title: string;
  publishedAt: string;
  durationSec: number | null;
  nextAnalyticsSyncAt: string | null;
  analyticsSyncCount: number;
  latestViews: number;
  latestLikes: number;
  latestComments: number;
  latestShares: number;
  latestWatchTimeSec: number;
  latestRetentionRate: number;
  latestCtr: number;
  latestEngagementRate: number;
  latestFollowersGained: number;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsOverviewResponse {
  rangeDays: number;
  totals: {
    publishedCount: number;
    views: number;
    watchTimeSec: number;
    likes: number;
    shares: number;
    comments: number;
    followersGained: number;
    avgCtr: number;
    avgEngagementRate: number;
    avgRetentionRate: number;
  };
  trendSeries: Array<{
    date: string;
    views: number;
    watchTimeSec: number;
    engagements: number;
    followersGained: number;
  }>;
  byPlatform: Array<{
    platform: SocialPlatform;
    label: string;
    posts: number;
    views: number;
    watchTimeSec: number;
    avgCtr: number;
    avgEngagementRate: number;
    avgRetentionRate: number;
    followersGained: number;
  }>;
  topVideos: Array<{
    publishedPostId: string;
    projectId: string;
    platform: SocialPlatform;
    title: string;
    externalUrl: string;
    publishedAt: string;
    views: number;
    likes: number;
    comments: number;
    shares: number;
    ctr: number;
    engagementRate: number;
    retentionRate: number;
    followersGained: number;
  }>;
}
