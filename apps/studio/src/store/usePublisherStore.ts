import { create } from "zustand";
import type {
  AnalyticsOverviewResponse,
  BridgeProviderStatus,
  CampaignPresetSpec,
  CampaignRecord,
  ConnectedAccountPublic,
  ExportTemplate,
  MetadataTemplateRecord,
  PlatformCapabilities,
  PublishedPostRecord,
  QueueJobView,
  ScheduledPostRecord,
  SmartSlotRecommendation,
  SocialPlatform,
} from "@storia/schema";
import { publisherApi } from "../lib/publisherApi";

interface PublisherStoreState {
  loading: boolean;
  platforms: PlatformCapabilities[];
  campaignPresets: CampaignPresetSpec[];
  oauthApps: Record<SocialPlatform, { configured: boolean; hasClientSecret: boolean }>;
  bridges: BridgeProviderStatus[];
  accounts: ConnectedAccountPublic[];
  exportTemplates: ExportTemplate[];
  metadataTemplates: MetadataTemplateRecord[];
  queueJobs: QueueJobView[];
  calendarPosts: ScheduledPostRecord[];
  campaigns: CampaignRecord[];
  analytics: (AnalyticsOverviewResponse & { publishedPosts: PublishedPostRecord[] }) | null;
  smartSlots: SmartSlotRecommendation[];
  bestSlotSummary: {
    bestPlatform: SocialPlatform;
    bestDayOfWeek: number;
    bestHourLocal: number;
  } | null;

  refreshAll: () => Promise<void>;
  refreshAccounts: () => Promise<void>;
  refreshQueue: () => Promise<void>;
  refreshCalendar: () => Promise<void>;
  refreshCampaigns: () => Promise<void>;
  refreshAnalytics: (days?: number, platform?: SocialPlatform) => Promise<void>;
  refreshSmartSlots: (accountIds?: string[]) => Promise<void>;
}

export const usePublisherStore = create<PublisherStoreState>((set) => ({
  loading: false,
  platforms: [],
  campaignPresets: [],
  oauthApps: {} as Record<SocialPlatform, { configured: boolean; hasClientSecret: boolean }>,
  bridges: [],
  accounts: [],
  exportTemplates: [],
  metadataTemplates: [],
  queueJobs: [],
  calendarPosts: [],
  campaigns: [],
  analytics: null,
  smartSlots: [],
  bestSlotSummary: null,

  refreshAll: async () => {
    set({ loading: true });
    try {
      const [meta, acc, expTpls, metaTpls, queue, cal, cmp, ana, smart] = await Promise.all([
        publisherApi.getMeta(),
        publisherApi.listAccounts(),
        publisherApi.listExportTemplates(),
        publisherApi.listMetadataTemplates(),
        publisherApi.listQueue({ limit: 100 }),
        publisherApi.getCalendar(),
        publisherApi.listCampaigns(),
        publisherApi.getAnalytics({ days: 30 }),
        publisherApi.recommendSlots({ daysAhead: 7, count: 10 }),
      ]);
      set({
        platforms: meta.platforms,
        campaignPresets: meta.campaignPresets,
        oauthApps: acc.oauthApps,
        bridges: acc.bridges ?? meta.bridges ?? [],
        accounts: acc.accounts,
        exportTemplates: expTpls.templates,
        metadataTemplates: metaTpls.templates,
        queueJobs: queue.jobs,
        calendarPosts: cal.posts,
        campaigns: cmp.campaigns,
        analytics: ana,
        smartSlots: smart.recommendations,
        bestSlotSummary: {
          bestPlatform: smart.bestPlatform,
          bestDayOfWeek: smart.bestDayOfWeek,
          bestHourLocal: smart.bestHourLocal,
        },
      });
    } finally {
      set({ loading: false });
    }
  },

  refreshAccounts: async () => {
    const acc = await publisherApi.listAccounts();
    set({
      accounts: acc.accounts,
      oauthApps: acc.oauthApps,
      ...(acc.bridges ? { bridges: acc.bridges } : {}),
    });
  },

  refreshQueue: async () => {
    const q = await publisherApi.listQueue({ limit: 100 });
    set({ queueJobs: q.jobs });
  },

  refreshCalendar: async () => {
    const cal = await publisherApi.getCalendar();
    set({ calendarPosts: cal.posts });
  },

  refreshCampaigns: async () => {
    const cmp = await publisherApi.listCampaigns();
    set({ campaigns: cmp.campaigns, campaignPresets: cmp.presets });
  },

  refreshAnalytics: async (days = 30, platform?: SocialPlatform) => {
    const ana = await publisherApi.getAnalytics({ days, platform });
    set({ analytics: ana });
  },

  refreshSmartSlots: async (accountIds?: string[]) => {
    const smart = await publisherApi.recommendSlots({ accountIds, daysAhead: 7, count: 10 });
    set({
      smartSlots: smart.recommendations,
      bestSlotSummary: {
        bestPlatform: smart.bestPlatform,
        bestDayOfWeek: smart.bestDayOfWeek,
        bestHourLocal: smart.bestHourLocal,
      },
    });
  },
}));
