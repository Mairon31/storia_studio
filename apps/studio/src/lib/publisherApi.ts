import type {
  AnalyticsOverviewResponse,
  BitratePreset,
  BridgeProviderStatus,
  CampaignPreset,
  CampaignPresetSpec,
  CampaignRecord,
  ConnectedAccountPublic,
  ContentLanguage,
  ContentTone,
  ExportTemplate,
  GeneratedPlatformMetadata,
  JobLogEntry,
  MetadataTemplateRecord,
  PlatformCapabilities,
  PostVisibility,
  Project,
  ProjectAutoPublishConfig,
  ProjectWorkflowStatus,
  PublishBridgeProvider,
  PublishedPostRecord,
  PublishJobState,
  QueueJobView,
  ScheduledPostRecord,
  ScheduledPostStatus,
  SmartSlotRecommendation,
  SocialAspectRatio,
  SocialPlatform,
} from "@storia/schema";

import { getCurrentLocale, tx } from "../i18n";
import { notifyRemoteAuthRequired } from "./api";

const API_BASE = "";

async function pubFetch<T>(urlPath: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    "ngrok-skip-browser-warning": "true",
    "X-Storia-Lang": getCurrentLocale(),
    ...((init?.headers as Record<string, string>) ?? {}),
  };
  if (init?.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  const res = await fetch(`${API_BASE}${urlPath}`, {
    credentials: "same-origin",
    ...init,
    headers,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    if (res.status === 401 && urlPath.startsWith("/api/") && !urlPath.startsWith("/api/auth/")) {
      notifyRemoteAuthRequired(
        tx("Sesión remota requerida. Abre el enlace seguro para móvil desde tu PC o ingresa tu código de acceso."),
      );
    }
    let msg = `HTTP ${res.status}: ${text}`;
    try {
      const parsed = JSON.parse(text) as { message?: string; error?: string };
      msg = parsed.message ?? parsed.error ?? msg;
    } catch {
      // Keep raw text
    }
    throw new Error(msg);
  }
  return res.json() as Promise<T>;
}

export interface PublisherMetaResponse {
  platforms: PlatformCapabilities[];
  campaignPresets: CampaignPresetSpec[];
  oauthApps: Record<SocialPlatform, { configured: boolean; hasClientSecret: boolean }>;
  bridges?: BridgeProviderStatus[];
}

export const publisherApi = {
  getMeta(): Promise<PublisherMetaResponse> {
    return pubFetch("/api/publisher/meta");
  },

  updateProjectStatus(
    projectId: string,
    payload: {
      status: ProjectWorkflowStatus;
      autoPublish?: Partial<ProjectAutoPublishConfig>;
    },
  ): Promise<{ project: Project; autoPublishResult: { triggered: boolean; createdPosts: ScheduledPostRecord[] } }> {
    return pubFetch(`/api/projects/${encodeURIComponent(projectId)}/status`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  // Accounts, Bridges (Publer / Buffer / Metricool) & Native OAuth
  listAccounts(platform?: SocialPlatform): Promise<{
    accounts: ConnectedAccountPublic[];
    oauthApps: Record<SocialPlatform, { configured: boolean; hasClientSecret: boolean }>;
    bridges?: BridgeProviderStatus[];
  }> {
    const q = platform ? `?platform=${encodeURIComponent(platform)}` : "";
    return pubFetch(`/api/publisher/accounts${q}`);
  },

  listBridges(): Promise<{ bridges: BridgeProviderStatus[] }> {
    return pubFetch("/api/publisher/bridges");
  },

  saveBridgeConfig(
    provider: PublishBridgeProvider,
    payload: {
      apiKey?: string;
      workspaceId?: string | null;
      organizationId?: string | null;
      userId?: string | null;
      blogId?: string | null;
      syncImmediately?: boolean;
    },
  ): Promise<{
    ok: boolean;
    saved?: boolean;
    syncError?: string;
    bridge: BridgeProviderStatus;
    imported?: ConnectedAccountPublic[];
    bridges: BridgeProviderStatus[];
    accounts: ConnectedAccountPublic[];
  }> {
    return pubFetch(`/api/publisher/bridges/${encodeURIComponent(provider)}/config`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  syncBridgeAccounts(provider: PublishBridgeProvider): Promise<{
    ok: boolean;
    bridge: BridgeProviderStatus;
    imported: ConnectedAccountPublic[];
    bridges: BridgeProviderStatus[];
    accounts: ConnectedAccountPublic[];
  }> {
    return pubFetch(`/api/publisher/bridges/${encodeURIComponent(provider)}/sync`, {
      method: "POST",
      body: "{}",
    });
  },

  disconnectBridge(
    provider: PublishBridgeProvider,
    keepAccounts = false,
  ): Promise<{
    ok: boolean;
    deleted: boolean;
    removedAccounts: number;
    bridges: BridgeProviderStatus[];
    accounts: ConnectedAccountPublic[];
  }> {
    return pubFetch(
      `/api/publisher/bridges/${encodeURIComponent(provider)}?keepAccounts=${keepAccounts ? "true" : "false"}`,
      { method: "DELETE" },
    );
  },

  saveOAuthApp(payload: {
    platform: SocialPlatform;
    clientId: string;
    clientSecret?: string;
  }): Promise<{ ok: boolean; oauthApps: Record<SocialPlatform, { configured: boolean; hasClientSecret: boolean }> }> {
    return pubFetch("/api/publisher/accounts/oauth-app", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  startOAuth(
    platform: SocialPlatform,
    redirectUri?: string,
  ): Promise<{
    platform: SocialPlatform;
    oauthAppConfigured: boolean;
    authUrl: string | null;
    state: string;
    redirectUri: string;
    scopes: string[];
  }> {
    return pubFetch("/api/publisher/accounts/oauth/start", {
      method: "POST",
      body: JSON.stringify({ platform, ...(redirectUri ? { redirectUri } : {}) }),
    });
  },

  connectAccount(payload: {
    platform: SocialPlatform;
    displayName: string;
    handle?: string;
    externalAccountId?: string;
    accountType?: string;
    connectionMode?: "oauth" | "sandbox";
    accessToken?: string;
    refreshToken?: string;
    dailyPostLimit?: number;
  }): Promise<{ account: ConnectedAccountPublic }> {
    return pubFetch("/api/publisher/accounts/connect", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  validateAccount(accountId: string): Promise<{ account: ConnectedAccountPublic }> {
    return pubFetch(`/api/publisher/accounts/${encodeURIComponent(accountId)}/validate`, {
      method: "POST",
      body: JSON.stringify({}),
    });
  },

  disconnectAccount(accountId: string): Promise<{ deleted: boolean; accountId: string }> {
    return pubFetch(`/api/publisher/accounts/${encodeURIComponent(accountId)}`, {
      method: "DELETE",
    });
  },

  // Export Templates
  listExportTemplates(platform?: SocialPlatform): Promise<{ templates: ExportTemplate[] }> {
    const q = platform ? `?platform=${encodeURIComponent(platform)}` : "";
    return pubFetch(`/api/publisher/export-templates${q}`);
  },

  saveExportTemplate(payload: {
    id?: string;
    name: string;
    platform?: SocialPlatform | null;
    aspectRatio?: SocialAspectRatio;
    width: number;
    height: number;
    fps?: 24 | 30 | 60;
    bitratePreset?: BitratePreset;
    videoBitrateKbps?: number;
    audioBitrateKbps?: number;
    loudnessLufs?: number;
    burnSubtitles?: boolean;
    isDefault?: boolean;
  }): Promise<{ template: ExportTemplate }> {
    return pubFetch("/api/publisher/export-templates", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  deleteExportTemplate(id: string): Promise<{ deleted: boolean }> {
    return pubFetch(`/api/publisher/export-templates/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },

  // AI Metadata
  listMetadataTemplates(): Promise<{ templates: MetadataTemplateRecord[] }> {
    return pubFetch("/api/publisher/metadata-templates");
  },

  generateMetadata(payload: {
    projectId: string;
    platforms: SocialPlatform[];
    tone: ContentTone;
    language: ContentLanguage;
    templateId?: string | null;
    customInstructions?: string;
  }): Promise<{ projectId: string; variants: GeneratedPlatformMetadata[] }> {
    return pubFetch("/api/publisher/metadata/generate", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  // Publish / Schedule / Calendar / Smart Scheduler
  publishVideo(payload: {
    projectId: string;
    accountIds: string[];
    immediate?: boolean;
    scheduledAt?: string | null;
    useSmartScheduler?: boolean;
    asDraft?: boolean;
    timezone?: string;
    priority?: number;
    exportTemplateId?: string | null;
    tone?: ContentTone;
    language?: ContentLanguage;
    visibility?: PostVisibility;
    metadataOverrides?: Partial<
      Record<
        SocialPlatform,
        { title?: string; caption?: string; description?: string; hashtags?: string[]; keywords?: string[]; cta?: string }
      >
    >;
  }): Promise<{ posts: ScheduledPostRecord[]; jobs: QueueJobView[] }> {
    return pubFetch("/api/publisher/publish", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  getCalendar(params?: {
    from?: string;
    to?: string;
    platform?: SocialPlatform;
    accountId?: string;
    status?: ScheduledPostStatus;
  }): Promise<{ posts: ScheduledPostRecord[] }> {
    const qs = new URLSearchParams();
    if (params?.from) qs.set("from", params.from);
    if (params?.to) qs.set("to", params.to);
    if (params?.platform) qs.set("platform", params.platform);
    if (params?.accountId) qs.set("accountId", params.accountId);
    if (params?.status) qs.set("status", params.status);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return pubFetch(`/api/publisher/calendar${suffix}`);
  },

  reschedulePosts(
    posts: Array<{ id: string; scheduledAt: string; priority?: number }>,
  ): Promise<{ updated: ScheduledPostRecord[] }> {
    return pubFetch("/api/publisher/calendar/reschedule", {
      method: "PATCH",
      body: JSON.stringify({ posts }),
    });
  },

  recommendSlots(payload?: {
    platforms?: SocialPlatform[];
    accountIds?: string[];
    daysAhead?: number;
    count?: number;
    minGapHours?: number;
  }): Promise<{
    bestPlatform: SocialPlatform;
    bestDayOfWeek: number;
    bestHourLocal: number;
    recommendations: SmartSlotRecommendation[];
  }> {
    return pubFetch("/api/publisher/scheduler/recommend", {
      method: "POST",
      body: JSON.stringify(payload ?? {}),
    });
  },

  // Campaigns
  listCampaigns(): Promise<{ campaigns: CampaignRecord[]; presets: CampaignPresetSpec[] }> {
    return pubFetch("/api/publisher/campaigns");
  },

  createCampaign(payload: {
    name: string;
    preset: CampaignPreset;
    projectIds: string[];
    accountIds: string[];
    startDate?: string;
    durationDays?: number;
    postsPerDay?: number;
    preferredHours?: number[];
    timezone?: string;
    useSmartScheduler?: boolean;
    avoidDuplicates?: boolean;
    tone?: ContentTone;
    language?: ContentLanguage;
    exportTemplateId?: string | null;
    activateImmediately?: boolean;
  }): Promise<{ campaign: CampaignRecord; scheduledPosts: ScheduledPostRecord[] }> {
    return pubFetch("/api/publisher/campaigns", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  campaignAction(
    campaignId: string,
    action: "activate" | "pause" | "cancel",
  ): Promise<{ campaign: CampaignRecord }> {
    return pubFetch(`/api/publisher/campaigns/${encodeURIComponent(campaignId)}/action`, {
      method: "POST",
      body: JSON.stringify({ action }),
    });
  },

  // Queue
  listQueue(params?: {
    state?: PublishJobState;
    platform?: SocialPlatform;
    accountId?: string;
    limit?: number;
  }): Promise<{ jobs: QueueJobView[] }> {
    const qs = new URLSearchParams();
    if (params?.state) qs.set("state", params.state);
    if (params?.platform) qs.set("platform", params.platform);
    if (params?.accountId) qs.set("accountId", params.accountId);
    if (params?.limit) qs.set("limit", String(params.limit));
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return pubFetch(`/api/publisher/queue${suffix}`);
  },

  processQueueNow(): Promise<{ processed: number }> {
    return pubFetch("/api/publisher/queue/process", { method: "POST", body: JSON.stringify({}) });
  },

  cancelJob(jobId: string, reason?: string): Promise<{ canceled: boolean }> {
    return pubFetch(`/api/publisher/queue/${encodeURIComponent(jobId)}/cancel`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    });
  },

  retryJob(jobId: string): Promise<{ job: QueueJobView }> {
    return pubFetch(`/api/publisher/queue/${encodeURIComponent(jobId)}/retry`, {
      method: "POST",
      body: JSON.stringify({}),
    });
  },

  getJobLogs(jobId: string): Promise<{ logs: JobLogEntry[] }> {
    return pubFetch(`/api/publisher/queue/${encodeURIComponent(jobId)}/logs`);
  },

  // Analytics
  getAnalytics(params?: {
    days?: number;
    platform?: SocialPlatform;
    accountId?: string;
    projectId?: string;
  }): Promise<AnalyticsOverviewResponse & { publishedPosts: PublishedPostRecord[] }> {
    const qs = new URLSearchParams();
    if (params?.days) qs.set("days", String(params.days));
    if (params?.platform) qs.set("platform", params.platform);
    if (params?.accountId) qs.set("accountId", params.accountId);
    if (params?.projectId) qs.set("projectId", params.projectId);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return pubFetch(`/api/publisher/analytics${suffix}`);
  },

  syncAnalytics(force = true): Promise<{ synced: number; errors: number }> {
    return pubFetch("/api/publisher/analytics/sync", {
      method: "POST",
      body: JSON.stringify({ force }),
    });
  },

  getAnalyticsExportUrl(days: number, format: "csv" | "json", platform?: SocialPlatform): string {
    const qs = new URLSearchParams({ days: String(days), format });
    if (platform) qs.set("platform", platform);
    return `/api/publisher/analytics/export?${qs.toString()}`;
  },
};
