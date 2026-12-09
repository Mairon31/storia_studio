import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Calendar as CalendarIcon,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Layers,
  Loader2,
  Pause,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  Square,
  Wand2,
  X,
} from "lucide-react";
import {
  CAMPAIGN_PRESETS,
  CampaignPreset,
  ContentLanguage,
  ContentTone,
  GeneratedPlatformMetadata,
  JobLogEntry,
  PLATFORM_CAPABILITIES,
  PublishJobState,
  SocialPlatform,
} from "@storia/schema";
import { publisherApi } from "../../lib/publisherApi";
import { usePublisherStore } from "../../store/usePublisherStore";
import { useStudioStore } from "../../store/useStudioStore";
import { ProjectCoverPreview } from "../ProjectCoverPreview";
import { tx, useUiText } from "../../i18n";

const TONES: { id: ContentTone; label: string }[] = [
  { id: "viral", label: "Viral" },
  { id: "educational", label: "Educational" },
  { id: "storytelling", label: "Storytelling" },
  { id: "professional", label: "Professional" },
  { id: "news", label: "News Style" },
];

const LANGUAGES: { id: ContentLanguage; label: string }[] = [
  { id: "en", label: "English" },
  { id: "es", label: "Español" },
  { id: "pt", label: "Português" },
  { id: "ja", label: "日本語" },
  { id: "fr", label: "Français" },
  { id: "de", label: "Deutsch" },
];

export const PublisherWorkspace: React.FC = () => {
  useUiText();
  const projectsList = useStudioStore((s) => s.projectsList);
  const currentProject = useStudioStore((s) => s.project);
  const refreshProjectsList = useStudioStore((s) => s.refreshProjectsList);
  const loadProject = useStudioStore((s) => s.loadProject);
  const setActiveView = useStudioStore((s) => s.setActiveView);
  const setBusyNotice = useStudioStore((s) => s.setBusyNotice);

  const accounts = usePublisherStore((s) => s.accounts);
  const exportTemplates = usePublisherStore((s) => s.exportTemplates);
  const queueJobs = usePublisherStore((s) => s.queueJobs);
  const campaigns = usePublisherStore((s) => s.campaigns);
  const smartSlots = usePublisherStore((s) => s.smartSlots);
  const refreshAll = usePublisherStore((s) => s.refreshAll);
  const refreshQueue = usePublisherStore((s) => s.refreshQueue);
  const refreshCampaigns = usePublisherStore((s) => s.refreshCampaigns);

  const [selectedProjectId, setSelectedProjectId] = useState<string>(currentProject.id);
  const [selectedAccountIds, setSelectedAccountIds] = useState<string[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("social_9x16_1080_std");
  const [tone, setTone] = useState<ContentTone>("viral");
  const [language, setLanguage] = useState<ContentLanguage>("en");
  const [scheduleMode, setScheduleMode] = useState<"immediate" | "smart" | "custom" | "draft">("immediate");
  const [customScheduleLocal, setCustomScheduleLocal] = useState<string>(() => {
    const dt = new Date(Date.now() + 2 * 3600_000);
    return dt.toISOString().slice(0, 16);
  });

  const [variants, setVariants] = useState<Record<string, GeneratedPlatformMetadata>>({});
  const [activeMetaTab, setActiveMetaTab] = useState<SocialPlatform>("youtube_shorts");
  const [generatingMeta, setGeneratingMeta] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const [queueFilter, setQueueFilter] = useState<"all" | PublishJobState>("all");
  const [queueSearch, setQueueSearch] = useState("");
  const [projectSearch, setProjectSearch] = useState("");
  const [projectStatusFilter, setProjectStatusFilter] = useState<"all" | "completed" | "draft">("all");
  const [logsModalJobId, setLogsModalJobId] = useState<string | null>(null);
  const [jobLogs, setJobLogs] = useState<JobLogEntry[]>([]);

  // Automated Campaign Builder modal
  const [showCampaignModal, setShowCampaignModal] = useState(false);
  const [cmpName, setCmpName] = useState("30-Day Viral Shorts Growth");
  const [cmpPreset, setCmpPreset] = useState<CampaignPreset>("aggressive_growth");
  const [cmpProjectIds, setCmpProjectIds] = useState<string[]>([]);
  const [cmpAccountIds, setCmpAccountIds] = useState<string[]>([]);
  const [cmpDurationDays, setCmpDurationDays] = useState(30);
  const [cmpPostsPerDay, setCmpPostsPerDay] = useState(2);
  const [cmpSmart, setCmpSmart] = useState(true);
  const [cmpAvoidDuplicates, setCmpAvoidDuplicates] = useState(true);

  const flash = (msg: string) => {
    setBusyNotice(msg);
    window.setTimeout(() => setBusyNotice(null), 3200);
  };

  useEffect(() => {
    void refreshAll().catch(() => {});
  }, [refreshAll]);

  // Auto-select connected accounts & default project when loaded
  useEffect(() => {
    if (selectedAccountIds.length === 0 && accounts.length > 0) {
      setSelectedAccountIds(accounts.slice(0, 3).map((a) => a.id));
    }
    if (cmpAccountIds.length === 0 && accounts.length > 0) {
      setCmpAccountIds(accounts.map((a) => a.id));
    }
  }, [accounts, selectedAccountIds.length, cmpAccountIds.length]);

  useEffect(() => {
    if (projectsList.length > 0 && !projectsList.some((p) => p.id === selectedProjectId)) {
      const completed = projectsList.find((p) => p.status === "completed");
      setSelectedProjectId((completed ?? projectsList[0]!).id);
    }
    if (cmpProjectIds.length === 0 && projectsList.length > 0) {
      const completedIds = projectsList.filter((p) => p.status === "completed").map((p) => p.id);
      setCmpProjectIds(completedIds.length > 0 ? completedIds : projectsList.map((p) => p.id));
    }
  }, [projectsList, selectedProjectId, cmpProjectIds.length]);

  // Auto-poll active queue jobs
  useEffect(() => {
    const hasActive = queueJobs.some((j) => j.state === "publishing" || j.state === "pending");
    if (!hasActive) return;
    const t = window.setInterval(() => {
      void refreshQueue().catch(() => {});
    }, 2000);
    return () => window.clearInterval(t);
  }, [queueJobs, refreshQueue]);

  const selectedPlatforms = useMemo(() => {
    const set = new Set<SocialPlatform>();
    for (const id of selectedAccountIds) {
      const acc = accounts.find((a) => a.id === id);
      if (acc) set.add(acc.platform);
    }
    return [...set];
  }, [selectedAccountIds, accounts]);

  const handleGenerateMetadata = async () => {
    if (!selectedProjectId) return;
    const targetPlatforms: SocialPlatform[] =
      selectedPlatforms.length > 0 ? selectedPlatforms : ["youtube_shorts", "tiktok", "instagram_reels"];
    setGeneratingMeta(true);
    try {
      const res = await publisherApi.generateMetadata({
        projectId: selectedProjectId,
        platforms: targetPlatforms,
        tone,
        language,
      });
      const map: Record<string, GeneratedPlatformMetadata> = {};
      for (const v of res.variants) {
        map[v.platform] = v;
      }
      setVariants(map);
      if (res.variants[0]) setActiveMetaTab(res.variants[0].platform);
      flash(tx("Generated AI metadata for {{v0}} platform(s) ({{v1}} · {{v2}}).", { v0: res.variants.length, v1: tone, v2: language.toUpperCase() }));
    } catch (err) {
      flash(tx("Metadata generation failed: {{v0}}", { v0: err instanceof Error ? err.message : String(err) }));
    } finally {
      setGeneratingMeta(false);
    }
  };

  const handleMarkCompleted = async (projectId: string, enableAutoPublish = false) => {
    try {
      const res = await publisherApi.updateProjectStatus(projectId, {
        status: "completed",
        ...(enableAutoPublish
          ? {
              autoPublish: {
                enabled: true,
                targetAccountIds: selectedAccountIds,
                exportTemplateId: selectedTemplateId,
                tone,
                language,
                scheduleMode: "smart_schedule",
              },
            }
          : {}),
      });
      await refreshProjectsList();
      await refreshAll();
      if (res.autoPublishResult.triggered) {
        flash(
          tx("Project marked Completed — Auto Publisher queued {{v0}} post(s)!", { v0: res.autoPublishResult.createdPosts.length }),
        );
      } else {
        flash(tx("Project marked Completed and ready for publishing."));
      }
    } catch (err) {
      flash(tx("Could not update status: {{v0}}", { v0: err instanceof Error ? err.message : String(err) }));
    }
  };

  const handlePublish = async () => {
    if (!selectedProjectId) {
      flash(tx("Select a project to publish."));
      return;
    }
    if (selectedAccountIds.length === 0) {
      flash(tx("Connect and select at least one social account first."));
      return;
    }
    setPublishing(true);
    try {
      const overrides: Partial<Record<SocialPlatform, { title?: string; caption?: string; description?: string; hashtags?: string[]; cta?: string }>> = {};
      for (const [plat, meta] of Object.entries(variants)) {
        overrides[plat as SocialPlatform] = {
          title: meta.title,
          caption: meta.caption,
          description: meta.description,
          hashtags: meta.hashtags,
          cta: meta.cta,
        };
      }
      const res = await publisherApi.publishVideo({
        projectId: selectedProjectId,
        accountIds: selectedAccountIds,
        immediate: scheduleMode === "immediate",
        useSmartScheduler: scheduleMode === "smart",
        asDraft: scheduleMode === "draft",
        scheduledAt: scheduleMode === "custom" ? new Date(customScheduleLocal).toISOString() : undefined,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        exportTemplateId: selectedTemplateId,
        tone,
        language,
        metadataOverrides: Object.keys(overrides).length > 0 ? overrides : undefined,
      });
      await refreshAll();
      flash(
        scheduleMode === "immediate"
          ? tx("Publishing {{v0}} video(s) now!", { v0: res.posts.length })
          : scheduleMode === "draft"
            ? tx("Saved {{v0}} draft(s) to Content Calendar.", { v0: res.posts.length })
            : tx("Scheduled {{v0}} post(s) in Publishing Queue.", { v0: res.posts.length }),
      );
    } catch (err) {
      flash(tx("Publish error: {{v0}}", { v0: err instanceof Error ? err.message : String(err) }));
    } finally {
      setPublishing(false);
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cmpProjectIds.length === 0 || cmpAccountIds.length === 0) {
      flash(tx("Select at least one project and one target account for the campaign."));
      return;
    }
    setPublishing(true);
    try {
      const res = await publisherApi.createCampaign({
        name: cmpName.trim() || "Automated Growth Campaign",
        preset: cmpPreset,
        projectIds: cmpProjectIds,
        accountIds: cmpAccountIds,
        durationDays: cmpDurationDays,
        postsPerDay: cmpPostsPerDay,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        useSmartScheduler: cmpSmart,
        avoidDuplicates: cmpAvoidDuplicates,
        tone,
        language,
        exportTemplateId: selectedTemplateId,
        activateImmediately: true,
      });
      setShowCampaignModal(false);
      await refreshAll();
      flash(tx("Campaign \"{{v0}}\" scheduled {{v1}} posts across {{v2}} days!", { v0: res.campaign.name, v1: res.scheduledPosts.length, v2: cmpDurationDays }));
    } catch (err) {
      flash(tx("Campaign error: {{v0}}", { v0: err instanceof Error ? err.message : String(err) }));
    } finally {
      setPublishing(false);
    }
  };

  // Auto-poll open Job Logs modal so live export/upload stages stream in automatically
  useEffect(() => {
    if (!logsModalJobId) return;
    const t = window.setInterval(() => {
      void publisherApi
        .getJobLogs(logsModalJobId)
        .then((res) => setJobLogs(res.logs))
        .catch(() => {});
    }, 2500);
    return () => window.clearInterval(t);
  }, [logsModalJobId]);

  const handleOpenLogs = async (jobId: string) => {
    setLogsModalJobId(jobId);
    try {
      const res = await publisherApi.getJobLogs(jobId);
      setJobLogs(res.logs);
    } catch {
      setJobLogs([]);
    }
  };

  const jobCounts = useMemo(() => {
    const counts: Record<"all" | PublishJobState, number> = {
      all: queueJobs.length,
      publishing: 0,
      pending: 0,
      scheduled: 0,
      published: 0,
      retrying: 0,
      failed: 0,
      canceled: 0,
    };
    for (const j of queueJobs) {
      counts[j.state] = (counts[j.state] ?? 0) + 1;
    }
    return counts;
  }, [queueJobs]);

  const filteredJobs = useMemo(() => {
    const needle = queueSearch.trim().toLowerCase();
    return queueJobs.filter((j) => {
      if (queueFilter !== "all" && j.state !== queueFilter) return false;
      if (!needle) return true;
      const hay = `${j.title ?? ""} ${j.projectName ?? ""} ${j.accountDisplayName ?? ""} ${j.platform}`.toLowerCase();
      return hay.includes(needle);
    });
  }, [queueJobs, queueFilter, queueSearch]);

  const activeMeta = variants[activeMetaTab] ?? Object.values(variants)[0] ?? null;
  const activeMetaCaps = activeMeta ? PLATFORM_CAPABILITIES[activeMeta.platform] : null;
  const topSmartSlot = smartSlots[0];

  const publisherStats = useMemo(() => {
    const readyProjects = projectsList.filter((p) => p.status === "completed").length;
    const connectedAccounts = accounts.filter((a) => a.status === "connected").length;
    const attentionAccounts = accounts.length - connectedAccounts;
    const queuedActive = jobCounts.publishing + jobCounts.pending + jobCounts.scheduled + jobCounts.retrying;
    const activeCampaigns = campaigns.filter((c) => c.status === "active").length;
    return { readyProjects, connectedAccounts, attentionAccounts, queuedActive, activeCampaigns };
  }, [projectsList, accounts, jobCounts, campaigns]);

  const sortedProjects = useMemo(() => {
    const needle = projectSearch.trim().toLowerCase();
    return [...projectsList]
      .filter((p) => {
        const isCompleted = p.status === "completed";
        if (projectStatusFilter === "completed" && !isCompleted) return false;
        if (projectStatusFilter === "draft" && isCompleted) return false;
        if (!needle) return true;
        return p.name.toLowerCase().includes(needle);
      })
      .sort((a, b) => {
        if (a.status === "completed" && b.status !== "completed") return -1;
        if (b.status === "completed" && a.status !== "completed") return 1;
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [projectsList, projectSearch, projectStatusFilter]);

  return (
    <main className="studio-workspace-container flex flex-col gap-6 sm:gap-7">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="studio-eyebrow">{tx("Auto Publisher · FFmpeg 1:1")}</span>
          <h1 className="text-[26px] font-semibold tracking-[-0.025em] leading-tight">
            {tx("Auto Publisher & Content Queue")}
          </h1>
          <p className="text-[12.5px] max-w-[68ch]" style={{ color: "var(--text-muted)" }}>
            {tx("Auto-export 9:16 Shorts/Reels/TikTok via FFmpeg, generate platform AI metadata, schedule campaigns, and monitor live uploads.")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="studio-btn !py-1.5 !px-3 !text-[12px]"
            style={{ borderColor: "var(--border-subtle)" }}
            onClick={() => setActiveView("calendar")}
          >
            <CalendarIcon size={13} style={{ color: "var(--accent-teal)" }} /> {tx("Ver calendario")}
          </button>
          <button
            type="button"
            className="studio-btn !py-1.5 !px-3 !text-[12px]"
            style={{ borderColor: "var(--border-subtle)" }}
            onClick={() => setShowCampaignModal(true)}
          >
            <Layers size={13} style={{ color: "var(--accent-primary)" }} /> {tx("Campaign Builder")}
          </button>
          <button
            type="button"
            className="studio-btn !py-1.5 !px-3 !text-[12px]"
            style={{ borderColor: "var(--border-subtle)" }}
            onClick={() => void publisherApi.processQueueNow().then(() => refreshQueue())}
          >
            <Play size={12} /> {tx("Run Queue Now")}
          </button>
          <button
            type="button"
            className="studio-btn !p-2"
            style={{ borderColor: "var(--border-subtle)" }}
            onClick={() => void refreshAll()}
            title={tx("Refresh")}
          >
            <RefreshCw size={13} />
          </button>
        </div>
      </section>

      {/* Telemetry KPI Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="studio-kpi-card">
          <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>{tx("Proyectos listos")}</span>
          <div className="text-[22px] font-semibold font-mono-code tabular-nums tracking-tight">
            {publisherStats.readyProjects}
            <span className="text-[12px] font-normal ml-1" style={{ color: "var(--text-muted)" }}>/{projectsList.length}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveView("accounts")}
          className="studio-kpi-card text-left cursor-pointer transition-colors hover:border-white/20"
        >
          <span className="text-[11px] flex items-center justify-between gap-1" style={{ color: "var(--text-muted)" }}>
            <span>{tx("Cuentas conectadas")}</span>
            {publisherStats.attentionAccounts > 0 && <AlertTriangle size={12} className="text-amber-300 shrink-0" />}
          </span>
          <div className="text-[22px] font-semibold font-mono-code tabular-nums tracking-tight">
            {publisherStats.connectedAccounts}
            <span className="text-[12px] font-normal ml-1" style={{ color: "var(--text-muted)" }}>/{accounts.length}</span>
          </div>
          {publisherStats.attentionAccounts > 0 && (
            <span className="text-[10px] text-amber-300 font-mono-code tabular-nums">
              {tx("{{v0}} requieren atención", { v0: publisherStats.attentionAccounts })}
            </span>
          )}
        </button>
        <div className="studio-kpi-card">
          <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>{tx("En cola / activos")}</span>
          <div className="text-[22px] font-semibold font-mono-code tabular-nums tracking-tight" style={{ color: publisherStats.queuedActive > 0 ? "var(--accent-primary)" : undefined }}>
            {publisherStats.queuedActive}
          </div>
        </div>
        <div className="studio-kpi-card">
          <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>{tx("Publicados")}</span>
          <div className="text-[22px] font-semibold font-mono-code tabular-nums tracking-tight" style={{ color: "var(--accent-teal)" }}>
            {jobCounts.published}
          </div>
        </div>
        <div className="studio-kpi-card col-span-2 sm:col-span-1">
          <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>{tx("Campañas activas")}</span>
          <div className="text-[22px] font-semibold font-mono-code tabular-nums tracking-tight">
            {publisherStats.activeCampaigns}
            <span className="text-[12px] font-normal ml-1" style={{ color: "var(--text-muted)" }}>/{campaigns.length}</span>
          </div>
        </div>
      </section>

      {/* Main Composer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Projects & Completion Status with Cover Previews */}
        <section className="lg:col-span-4 studio-panel p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-semibold">{tx("Projects (")}{sortedProjects.length}/{projectsList.length})</span>
            <span className="text-[10.5px] font-mono-code tabular-nums" style={{ color: "var(--accent-teal)" }}>
              {publisherStats.readyProjects} {tx("completed")}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <div className="relative">
              <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--text-muted)" }} />
              <input
                type="text"
                value={projectSearch}
                onChange={(e) => setProjectSearch(e.target.value)}
                placeholder={tx("Buscar proyecto...")}
                className="studio-input !pl-8 !py-1.5 !text-[11px] w-full"
              />
            </div>
            <div className="flex items-center gap-1 text-[10px]">
              {(
                [
                  { id: "all", label: "Todas" },
                  { id: "completed", label: "Completados" },
                  { id: "draft", label: "Borrador" },
                ] as const
              ).map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setProjectStatusFilter(chip.id)}
                  className="px-2 py-0.5 rounded-md cursor-pointer transition-colors"
                  style={{
                    background: projectStatusFilter === chip.id ? "var(--glass-active)" : "var(--glass-hover)",
                    color: projectStatusFilter === chip.id ? "var(--text-primary)" : "var(--text-muted)",
                    border: `1px solid ${projectStatusFilter === chip.id ? "var(--accent-primary)" : "var(--border-subtle)"}`,
                  }}
                >
                  {tx(chip.label)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2 max-h-[340px] overflow-y-auto pr-1">
            {sortedProjects.length === 0 ? (
              <div className="text-center py-8 text-[11px]" style={{ color: "var(--text-muted)" }}>
                {tx("No hay proyectos que coincidan con el filtro.")}
              </div>
            ) : sortedProjects.map((proj) => {
              const selected = proj.id === selectedProjectId;
              const isCompleted = proj.status === "completed";
              return (
                <div
                  key={proj.id}
                  onClick={() => setSelectedProjectId(proj.id)}
                  className="rounded-xl p-2.5 cursor-pointer transition-colors flex items-center gap-2.5 hover:bg-white/[0.04]"
                  style={{
                    background: selected ? "var(--glass-active)" : "var(--glass-hover)",
                    border: `1px solid ${selected ? "var(--accent-primary)" : "var(--border-subtle)"}`,
                  }}
                >
                  <ProjectCoverPreview project={proj} size="mini" className="w-11 h-11 ring-1 ring-white/10" />
                  <div className="min-w-0 flex-1 flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[12px] font-medium truncate">{proj.name}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        <span
                          className="text-[9.5px] font-mono-code px-1.5 py-0.5 rounded-md"
                          style={{
                            background: isCompleted ? "rgba(52,211,153,0.16)" : "rgba(255,255,255,0.06)",
                            color: isCompleted ? "#6ee7b7" : "var(--text-muted)",
                          }}
                        >
                          {tx(proj.status ?? "draft")}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void loadProject(proj.id, true);
                          }}
                          className="p-1 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
                          style={{ color: "var(--text-muted)" }}
                          title={tx("Abrir en editor")}
                        >
                          <Pencil size={10} />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono-code tabular-nums" style={{ color: "var(--text-muted)" }}>
                      <span>
                        {proj.aspectRatio} · {proj.durationSec}s · {proj.sceneCount} {tx("scenes")}
                      </span>
                      {!isCompleted && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleMarkCompleted(proj.id, accounts.length > 0);
                          }}
                          className="studio-btn !py-0.5 !px-1.5 !text-[9.5px] font-sans"
                          style={{ color: "var(--accent-teal)" }}
                          title={tx("Mark Completed & auto-queue to selected accounts")}
                        >
                          <CheckCircle2 size={10} /> {tx("Complete & Auto-Queue")}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right: Platform Selector, Export Template, AI Metadata & Publish Trigger */}
        <section className="lg:col-span-8 studio-panel p-5 flex flex-col gap-3.5">
          {/* Accounts Selector */}
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11.5px] font-semibold">
                {tx("Target Social Accounts")}
                {accounts.length > 0 && (
                  <span className="ml-1.5 font-mono-code tabular-nums text-[10px]" style={{ color: "var(--text-muted)" }}>
                    ({selectedAccountIds.length}/{accounts.length})
                  </span>
                )}
              </span>
              <div className="flex items-center gap-2">
                {accounts.length > 0 && (
                  <>
                    <button
                      type="button"
                      className="text-[10px] px-1.5 py-0.5 rounded hover:bg-white/10 cursor-pointer transition-colors"
                      style={{ color: "var(--text-secondary)" }}
                      onClick={() => setSelectedAccountIds(accounts.map((a) => a.id))}
                    >
                      {tx("Todas")}
                    </button>
                    <button
                      type="button"
                      className="text-[10px] px-1.5 py-0.5 rounded hover:bg-white/10 cursor-pointer transition-colors"
                      style={{ color: "var(--text-muted)" }}
                      onClick={() => setSelectedAccountIds([])}
                    >
                      {tx("Limpiar")}
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className="text-[10.5px] underline cursor-pointer"
                  style={{ color: "var(--accent-teal)" }}
                  onClick={() => setActiveView("accounts")}
                >
                  {tx("+ Connect more accounts")}{" "}</button>
              </div>
            </div>
            {accounts.length === 0 ? (
              <div
                className="rounded-lg p-3 text-[11px] flex items-center justify-between gap-2"
                style={{ background: "rgba(250,204,21,0.09)", border: "1px solid rgba(250,204,21,0.28)", color: "#fde68a" }}
              >
                <span>{tx("Connect at least one YouTube, TikTok, Instagram, Facebook, X, LinkedIn, or Pinterest account to publish.")}</span>
                <button
                  type="button"
                  className="studio-btn studio-btn-accent !py-1 !px-2.5 !text-[10.5px] shrink-0"
                  onClick={() => setActiveView("accounts")}
                >
                  {tx("Open Accounts")}{" "}</button>
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {accounts.map((acc) => {
                  const checked = selectedAccountIds.includes(acc.id);
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() =>
                        setSelectedAccountIds((prev) =>
                          prev.includes(acc.id) ? prev.filter((x) => x !== acc.id) : [...prev, acc.id],
                        )
                      }
                      className="rounded-lg px-2.5 py-1.5 text-[11px] flex items-center gap-1.5 cursor-pointer transition-all"
                      style={{
                        background: checked ? "var(--glass-active)" : "var(--glass-hover)",
                        border: `1.5px solid ${checked ? acc.capabilities.accentColor : "var(--border-subtle)"}`,
                      }}
                    >
                      <span className="w-2 h-2 rounded-full" style={{ background: acc.capabilities.accentColor }} />
                      <span className="font-medium">{acc.displayName}</span>
                      <span className="text-[9.5px] font-mono-code" style={{ color: "var(--text-muted)" }}>
                        {tx(acc.capabilities.shortLabel)}
                      </span>
                      {checked && <Check size={11} className="text-emerald-300" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Export Template + AI Tone/Lang controls */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <label className="sm:col-span-2 flex flex-col gap-1 text-[10.5px]" style={{ color: "var(--text-secondary)" }}>
              {tx("FFmpeg Export Template")}{" "}<select
                className="studio-input !text-[11px]"
                value={selectedTemplateId}
                onChange={(e) => setSelectedTemplateId(e.target.value)}
              >
                {exportTemplates.map((tpl) => (
                  <option key={tpl.id} value={tpl.id} style={{ background: "#14161c", color: "#f3f4f6" }}>
                    {tx(tpl.name)} ({tpl.width}x{tpl.height} · {tpl.fps}{tx("fps ·")}{" "}{tpl.bitratePreset})
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-[10.5px]" style={{ color: "var(--text-secondary)" }}>
              {tx("AI Metadata Tone")}{" "}<select
                className="studio-input !text-[11px]"
                value={tone}
                onChange={(e) => setTone(e.target.value as ContentTone)}
              >
                {TONES.map((t) => (
                  <option key={t.id} value={t.id} style={{ background: "#14161c", color: "#f3f4f6" }}>
                    {tx(t.label)}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-[10.5px]" style={{ color: "var(--text-secondary)" }}>
              {tx("Language")}{" "}<select
                className="studio-input !text-[11px]"
                value={language}
                onChange={(e) => setLanguage(e.target.value as ContentLanguage)}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.id} value={l.id} style={{ background: "#14161c", color: "#f3f4f6" }}>
                    {tx(l.label)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* AI Metadata Preview & Per-Platform Variations */}
          <div
            className="rounded-xl p-3 flex flex-col gap-2"
            style={{ background: "rgba(0,0,0,0.24)", border: "1px solid var(--border-subtle)" }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11.5px] font-semibold flex items-center gap-1.5">
                  <Sparkles size={13} style={{ color: "var(--accent-gold)" }} /> {tx("AI Platform Metadata")}{" "}</span>
                {Object.keys(variants).map((plat) => {
                  const p = plat as SocialPlatform;
                  const active = activeMeta?.platform === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setActiveMetaTab(p)}
                      className="text-[10px] px-2 py-0.5 rounded-full cursor-pointer"
                      style={{
                        background: active ? "var(--glass-active)" : "rgba(255,255,255,0.06)",
                        color: active ? PLATFORM_CAPABILITIES[p].accentColor : "var(--text-muted)",
                        border: `1px solid ${active ? PLATFORM_CAPABILITIES[p].accentColor : "transparent"}`,
                      }}
                    >
                      {tx(PLATFORM_CAPABILITIES[p].shortLabel)}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                disabled={generatingMeta}
                onClick={() => void handleGenerateMetadata()}
                className="studio-btn !py-1 !px-2.5 !text-[10.5px]"
              >
                {generatingMeta ? <Loader2 size={11} className="animate-spin" /> : <Wand2 size={11} />}
                {tx("Generate Platform Variations")}{" "}</button>
            </div>

            {activeMeta && activeMetaCaps ? (() => {
              const titleLen = activeMeta.title.length;
              const maxTitle = activeMetaCaps.maxTitleChars;
              const titleColor = titleLen > maxTitle ? "#fca5a5" : titleLen >= maxTitle * 0.85 ? "#fde047" : "var(--text-muted)";
              const captionLen = activeMeta.caption.length;
              const maxCaption = activeMetaCaps.maxCaptionChars;
              const captionColor = captionLen > maxCaption ? "#fca5a5" : captionLen >= maxCaption * 0.85 ? "#fde047" : "var(--text-muted)";
              return (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                <label className="flex flex-col gap-1" style={{ color: "var(--text-secondary)" }}>
                  <span className="flex items-center justify-between gap-2">
                    <span>{tx("Title (")}{tx(activeMetaCaps.shortLabel)})</span>
                    <span className="flex items-center gap-2 font-mono-code text-[9.5px] tabular-nums">
                      <span style={{ color: titleColor }}>{titleLen}/{maxTitle}</span>
                      <span className="text-emerald-300">{tx("Hook")}{" "}{activeMeta.hookScore}/100</span>
                    </span>
                  </span>
                  <input
                    className="studio-input !text-[11px]"
                    value={activeMeta.title}
                    onChange={(e) =>
                      setVariants((prev) => ({
                        ...prev,
                        [activeMeta.platform]: { ...activeMeta, title: e.target.value },
                      }))
                    }
                  />
                </label>
                <label className="flex flex-col gap-1" style={{ color: "var(--text-secondary)" }}>
                  {tx("Hashtags")}{" "}<input
                    className="studio-input font-mono-code !text-[11px]"
                    value={activeMeta.hashtags.join(" ")}
                    onChange={(e) =>
                      setVariants((prev) => ({
                        ...prev,
                        [activeMeta.platform]: {
                          ...activeMeta,
                          hashtags: e.target.value.split(/\s+/).filter(Boolean),
                        },
                      }))
                    }
                  />
                </label>
                <label className="sm:col-span-2 flex flex-col gap-1" style={{ color: "var(--text-secondary)" }}>
                  <span className="flex items-center justify-between gap-2">
                    <span>{tx("Caption & CTA")}</span>
                    <span className="font-mono-code text-[9.5px] tabular-nums" style={{ color: captionColor }}>
                      {captionLen}/{maxCaption}
                    </span>
                  </span>
                  <textarea
                    rows={2}
                    className="studio-input !text-[11px]"
                    value={activeMeta.caption}
                    onChange={(e) =>
                      setVariants((prev) => ({
                        ...prev,
                        [activeMeta.platform]: { ...activeMeta, caption: e.target.value },
                      }))
                    }
                  />
                </label>
              </div>
              );
            })() : (
              <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                {tx("Click")}{" "}<strong>{tx("Generate Platform Variations")}</strong> {tx("to preview tailored titles, hooks, captions, hashtags, and CTAs — or publish directly to auto-generate them on the fly.")}{" "}</div>
            )}
          </div>

          {/* Schedule & Publish Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              {(
                [
                  { id: "immediate", label: "Publish Now" },
                  {
                    id: "smart",
                    label: topSmartSlot
                      ? `Smart Slot (${new Date(topSmartSlot.recommendedIsoUtc).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} ★${topSmartSlot.score})`
                      : "Smart Scheduler ★",
                  },
                  { id: "custom", label: "Custom Time" },
                  { id: "draft", label: "Save Draft" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setScheduleMode(m.id)}
                  className="px-2.5 py-1 rounded-lg cursor-pointer transition-all"
                  style={{
                    background: scheduleMode === m.id ? "var(--glass-active)" : "var(--glass-hover)",
                    border: `1px solid ${scheduleMode === m.id ? "var(--accent-teal)" : "var(--border-subtle)"}`,
                  }}
                >
                  {tx(m.label)}
                </button>
              ))}
              {scheduleMode === "custom" && (
                <input
                  type="datetime-local"
                  className="studio-input !py-1 !text-[11px] font-mono-code"
                  value={customScheduleLocal}
                  onChange={(e) => setCustomScheduleLocal(e.target.value)}
                />
              )}
            </div>

            <button
              type="button"
              disabled={publishing || selectedAccountIds.length === 0}
              onClick={() => void handlePublish()}
              className="studio-btn studio-btn-accent !py-2 !px-4 !text-[12px]"
            >
              {publishing ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
              {scheduleMode === "immediate"
                ? tx("Publish to {{v0}} Account(s)", { v0: selectedAccountIds.length })
                : scheduleMode === "draft"
                  ? tx("Add Drafts")
                  : tx("Programar {{v0}} publicación(es)", { v0: selectedAccountIds.length })}
            </button>
          </div>
        </section>
      </div>

      {/* Active Automated Campaigns Strip */}
      {campaigns.length > 0 && (
        <div className="studio-panel p-3.5 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold flex items-center gap-1.5">
              <Layers size={13} style={{ color: "var(--accent-teal)" }} /> {tx("Automated Campaigns (")}{campaigns.length})
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            {campaigns.slice(0, 6).map((c) => {
              const pct = Math.round((c.publishedPostsCount / Math.max(1, c.totalPlannedPosts)) * 100);
              return (
                <div
                  key={c.id}
                  className="rounded-xl p-2.5 flex flex-col gap-1.5"
                  style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-semibold truncate">{tx(c.name)}</span>
                    <span className="text-[9.5px] font-mono-code px-1.5 py-0.5 rounded bg-white/10 uppercase">
                      {tx(c.status)}
                    </span>
                  </div>
                  <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                    {c.postsPerDay}/{tx("day")} · {c.publishedPostsCount}/{c.totalPlannedPosts} {tx("published ·")}{" "}{c.preset.replace(/_/g, " ")}
                  </div>
                  <div className="h-1.5 rounded-full bg-black/30 overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "var(--accent-teal)" }} />
                  </div>
                  <div className="flex items-center gap-1.5 pt-0.5">
                    {c.status === "active" ? (
                      <button
                        type="button"
                        className="studio-btn !py-0.5 !px-2 !text-[10px]"
                        onClick={() => void publisherApi.campaignAction(c.id, "pause").then(() => refreshCampaigns())}
                      >
                        <Pause size={10} /> {tx("Pause")}{" "}</button>
                    ) : c.status !== "completed" && c.status !== "canceled" ? (
                      <button
                        type="button"
                        className="studio-btn studio-btn-accent !py-0.5 !px-2 !text-[10px]"
                        onClick={() => void publisherApi.campaignAction(c.id, "activate").then(() => refreshCampaigns())}
                      >
                        <Play size={10} /> {tx("Resume")}{" "}</button>
                    ) : null}
                    {c.status !== "canceled" && c.status !== "completed" && (
                      <button
                        type="button"
                        className="studio-btn !py-0.5 !px-2 !text-[10px]"
                        style={{ color: "#f87171" }}
                        onClick={() => void publisherApi.campaignAction(c.id, "cancel").then(() => refreshAll())}
                      >
                        <Square size={9} /> {tx("Cancel")}{" "}</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Publishing Queue & Publication History */}
      <section className="studio-panel p-4 flex flex-col gap-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-[12.5px] font-semibold">
              {tx("Publishing Queue & History (")}{filteredJobs.length})
            </span>
            <div className="relative">
              <Search size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--text-muted)" }} />
              <input
                type="text"
                value={queueSearch}
                onChange={(e) => setQueueSearch(e.target.value)}
                placeholder={tx("Filtrar cola o cuenta...")}
                className="studio-input !pl-7 !py-1 !text-[10.5px] w-48"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1 text-[10.5px]">
            {(["all", "publishing", "pending", "scheduled", "published", "retrying", "failed", "canceled"] as const).map(
              (st) => {
                const count = jobCounts[st] ?? 0;
                const active = queueFilter === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setQueueFilter(st)}
                    className="px-2 py-0.5 rounded-lg capitalize cursor-pointer inline-flex items-center gap-1 transition-colors"
                    style={{
                      background: active ? "var(--glass-active)" : "rgba(255,255,255,0.05)",
                      color: active ? "var(--text-primary)" : "var(--text-muted)",
                      border: `1px solid ${active ? "var(--accent-primary)" : "transparent"}`,
                    }}
                  >
                    <span>{tx(st)}</span>
                    <span className="font-mono-code tabular-nums text-[9.5px] opacity-75">{count}</span>
                  </button>
                );
              },
            )}
          </div>
        </div>

        {filteredJobs.length === 0 ? (
          <div className="text-center py-8 text-[11.5px]" style={{ color: "var(--text-muted)" }}>
            {tx("Queue is empty for this filter. Publish a completed project above or create a campaign.")}{" "}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[11px]">
              <thead>
                <tr className="border-b border-white/10" style={{ color: "var(--text-muted)" }}>
                  <th className="py-1.5 pr-2 font-medium">{tx("Platform")}</th>
                  <th className="py-1.5 pr-2 font-medium">{tx("Title / Project")}</th>
                  <th className="py-1.5 pr-2 font-medium">{tx("Account")}</th>
                  <th className="py-1.5 pr-2 font-medium">{tx("State")}</th>
                  <th className="py-1.5 pr-2 font-medium">{tx("Run Time / Progress")}</th>
                  <th className="py-1.5 font-medium text-right">{tx("Actions")}</th>
                </tr>
              </thead>
              <tbody>
                {filteredJobs.map((job) => {
                  const caps = PLATFORM_CAPABILITIES[job.platform];
                  const stateColors: Record<PublishJobState, { bg: string; fg: string }> = {
                    pending: { bg: "rgba(56,189,248,0.16)", fg: "#7dd3fc" },
                    scheduled: { bg: "rgba(167,139,250,0.16)", fg: "#c4b5fd" },
                    publishing: { bg: "rgba(250,204,21,0.18)", fg: "#fde047" },
                    published: { bg: "rgba(52,211,153,0.18)", fg: "#6ee7b7" },
                    retrying: { bg: "rgba(251,146,60,0.18)", fg: "#fdba74" },
                    failed: { bg: "rgba(248,113,113,0.18)", fg: "#fca5a5" },
                    canceled: { bg: "rgba(148,163,184,0.16)", fg: "#94a3b8" },
                  };
                  const sc = stateColors[job.state];
                  return (
                    <tr key={job.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                      <td className="py-2 pr-2 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <span className="w-2 h-2 rounded-full" style={{ background: caps.accentColor }} />
                          {tx(caps.shortLabel)}
                        </span>
                      </td>
                      <td className="py-2 pr-2 max-w-[240px]">
                        <div className="font-medium truncate">{job.title || job.projectName}</div>
                        {job.lastErrorMessage && (
                          <div className="text-[9.5px] font-mono-code text-rose-300 truncate">{job.lastErrorMessage}</div>
                        )}
                      </td>
                      <td className="py-2 pr-2 whitespace-nowrap" style={{ color: "var(--text-secondary)" }}>
                        {job.accountDisplayName || job.accountId}
                      </td>
                      <td className="py-2 pr-2 whitespace-nowrap">
                        <span
                          className="text-[10px] font-mono-code px-2 py-0.5 rounded-full capitalize"
                          style={{ background: sc.bg, color: sc.fg }}
                        >
                          {tx(job.state)}
                        </span>
                      </td>
                      <td className="py-2 pr-2 font-mono-code text-[10px]" style={{ color: "var(--text-muted)" }}>
                        {job.state === "publishing" ? (
                          <div className="flex flex-col gap-0.5 max-w-[230px]">
                            <div className="flex items-center gap-2 w-36">
                              <div className="flex-1 h-1.5 rounded-full bg-black/40 overflow-hidden">
                                <div className="h-full bg-amber-300 transition-all" style={{ width: `${job.progressPct}%` }} />
                              </div>
                              <span>{job.progressPct}%</span>
                            </div>
                            {job.stage && (
                              <span className="text-[9.5px] truncate text-amber-200/80" title={job.stage}>
                                {job.stage}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="whitespace-nowrap">
                            <Clock size={10} className="inline mr-1" />
                            {new Date(job.completedAt ?? job.runAfter).toLocaleString()}
                          </span>
                        )}
                      </td>
                      <td className="py-2 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          {job.externalUrl && (
                            <a
                              href={job.externalUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="studio-btn !py-0.5 !px-1.5 !text-[10px]"
                              title={tx("Open published post")}
                            >
                              <ExternalLink size={10} /> {tx("Open")}{" "}</a>
                          )}
                          {(job.state === "failed" || job.state === "canceled") && (
                            <button
                              type="button"
                              className="studio-btn !py-0.5 !px-1.5 !text-[10px]"
                              onClick={() => void publisherApi.retryJob(job.id).then(() => refreshQueue())}
                              title={tx("Retry publication")}
                            >
                              <RotateCcw size={10} /> {tx("Retry")}{" "}</button>
                          )}
                          {["pending", "scheduled", "retrying", "publishing"].includes(job.state) && (
                            <button
                              type="button"
                              className="studio-btn !py-0.5 !px-1.5 !text-[10px]"
                              style={{ color: "#f87171" }}
                              onClick={() => void publisherApi.cancelJob(job.id).then(() => refreshAll())}
                              title={tx("Cancel publication")}
                            >
                              <X size={10} />
                            </button>
                          )}
                          <button
                            type="button"
                            className="studio-btn !py-0.5 !px-1.5 !text-[10px]"
                            onClick={() => void handleOpenLogs(job.id)}
                            title={tx("View execution logs")}
                          >
                            <FileText size={10} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Campaign Builder Modal */}
      {showCampaignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form
            onSubmit={(e) => void handleCreateCampaign(e)}
            className="studio-panel w-full max-w-2xl p-5 flex flex-col gap-3.5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-bold flex items-center gap-2">
                <Layers size={16} style={{ color: "var(--accent-teal)" }} /> {tx("Automated Campaign Builder")}{" "}</h2>
              <button type="button" className="studio-btn !p-1" onClick={() => setShowCampaignModal(false)}>
                <X size={14} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {tx("Campaign Name")}{" "}<input className="studio-input" value={cmpName} onChange={(e) => setCmpName(e.target.value)} />
              </label>
              <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {tx("Campaign Preset")}{" "}<select
                  className="studio-input"
                  value={cmpPreset}
                  onChange={(e) => {
                    const p = e.target.value as CampaignPreset;
                    setCmpPreset(p);
                    if (p !== "custom") {
                      setCmpPostsPerDay(CAMPAIGN_PRESETS[p].postsPerDay);
                      setCmpDurationDays(CAMPAIGN_PRESETS[p].defaultDurationDays);
                      setTone(CAMPAIGN_PRESETS[p].defaultTone);
                    }
                  }}
                >
                  {Object.values(CAMPAIGN_PRESETS).map((p) => (
                    <option key={p.id} value={p.id} style={{ background: "#14161c", color: "#f3f4f6" }}>
                      {tx(p.label)} — {p.postsPerDay}/{tx("day")}
                    </option>
                  ))}
                  <option value="custom" style={{ background: "#14161c", color: "#f3f4f6" }}>
                    {tx("Custom Rules")}{" "}</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {tx("Campaign Duration (Days)")}{" "}<input
                  type="number"
                  min={1}
                  max={90}
                  className="studio-input font-mono-code"
                  value={cmpDurationDays}
                  onChange={(e) => setCmpDurationDays(Number(e.target.value) || 30)}
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {tx("Posts Per Day (Per Account)")}{" "}<input
                  type="number"
                  min={1}
                  max={12}
                  className="studio-input font-mono-code"
                  value={cmpPostsPerDay}
                  onChange={(e) => setCmpPostsPerDay(Number(e.target.value) || 1)}
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-4 text-[11.5px]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={cmpSmart} onChange={(e) => setCmpSmart(e.target.checked)} />
                {tx("Post at Smart Scheduler best engagement hours")}{" "}</label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cmpAvoidDuplicates}
                  onChange={(e) => setCmpAvoidDuplicates(e.target.checked)}
                />
                {tx("Avoid duplicate project posts (enforce cooldown)")}{" "}</label>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-semibold">{tx("Projects to include (")}{cmpProjectIds.length})</span>
              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2 rounded-lg bg-black/25">
                {projectsList.map((p) => {
                  const sel = cmpProjectIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() =>
                        setCmpProjectIds((prev) => (prev.includes(p.id) ? prev.filter((x) => x !== p.id) : [...prev, p.id]))
                      }
                      className="text-[10.5px] px-2 py-1 rounded-lg cursor-pointer"
                      style={{
                        background: sel ? "var(--glass-active)" : "rgba(255,255,255,0.05)",
                        border: `1px solid ${sel ? "var(--accent-primary)" : "transparent"}`,
                      }}
                    >
                      {tx(p.name)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-semibold">{tx("Target Accounts (")}{cmpAccountIds.length})</span>
              <div className="flex flex-wrap gap-1.5">
                {accounts.map((a) => {
                  const sel = cmpAccountIds.includes(a.id);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() =>
                        setCmpAccountIds((prev) => (prev.includes(a.id) ? prev.filter((x) => x !== a.id) : [...prev, a.id]))
                      }
                      className="text-[10.5px] px-2.5 py-1 rounded-lg cursor-pointer"
                      style={{
                        background: sel ? "var(--glass-active)" : "rgba(255,255,255,0.05)",
                        border: `1px solid ${sel ? a.capabilities.accentColor : "transparent"}`,
                      }}
                    >
                      {a.displayName} ({tx(a.capabilities.shortLabel)})
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
              <button type="button" className="studio-btn" onClick={() => setShowCampaignModal(false)}>
                {tx("Cancel")}{" "}</button>
              <button type="submit" disabled={publishing} className="studio-btn studio-btn-accent">
                <Plus size={13} /> {tx("Generate & Activate Campaign")}{" "}</button>
            </div>
          </form>
        </div>
      )}

      {/* Job Logs Modal */}
      {logsModalJobId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="studio-panel w-full max-w-xl p-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold font-mono-code">{tx("Job Logs ·")}{" "}{logsModalJobId}</span>
              <button type="button" className="studio-btn !p-1" onClick={() => setLogsModalJobId(null)}>
                <X size={13} />
              </button>
            </div>
            <div className="max-h-64 overflow-y-auto flex flex-col gap-1 font-mono-code text-[10.5px] bg-black/35 p-2.5 rounded-lg">
              {jobLogs.length === 0 ? (
                <span style={{ color: "var(--text-muted)" }}>{tx("No logs recorded yet.")}</span>
              ) : (
                jobLogs.map((l) => (
                  <div key={l.id} className="leading-snug">
                    <span style={{ color: "var(--text-muted)" }}>[{new Date(l.createdAt).toLocaleTimeString()}]</span>{" "}
                    <span
                      style={{
                        color: l.level === "error" ? "#fca5a5" : l.level === "warn" ? "#fde047" : "#6ee7b7",
                      }}
                    >
                      {l.level.toUpperCase()}
                    </span>{" "}
                    <span>({tx(l.stage)})</span> {l.message}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
