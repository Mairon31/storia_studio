import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  Clock,
  Download,
  ExternalLink,
  Eye,
  Heart,
  MessageCircle,
  RefreshCw,
  Search,
  Send,
  Share2,
  TrendingUp,
  UserPlus,
} from "lucide-react";
import { PLATFORM_CAPABILITIES, SocialPlatform } from "@storia/schema";
import { publisherApi } from "../../lib/publisherApi";
import { usePublisherStore } from "../../store/usePublisherStore";
import { useStudioStore } from "../../store/useStudioStore";
import { tx, useUiText } from "../../i18n";

function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(Math.round(n));
}

function formatWatchHours(sec: number): string {
  if (sec >= 3600) return `${(sec / 3600).toFixed(1)}h`;
  return `${Math.round(sec / 60)}m`;
}

type TrendMetricKey = "views" | "watchTimeSec" | "engagements" | "followersGained";
type VideoSortKey = "views" | "retentionRate" | "ctr" | "engagementRate" | "followersGained";

const TREND_METRICS: { id: TrendMetricKey; label: string; color: string; format: (v: number) => string }[] = [
  { id: "views", label: "Views", color: "var(--accent-primary)", format: formatCompact },
  { id: "watchTimeSec", label: "Watch Time", color: "var(--accent-teal)", format: formatWatchHours },
  { id: "engagements", label: "Engagement", color: "#fbbf24", format: formatCompact },
  { id: "followersGained", label: "Followers", color: "#7dd3fc", format: (v) => `+${formatCompact(v)}` },
];

export const AnalyticsDashboardView: React.FC = () => {
  useUiText();
  const analytics = usePublisherStore((s) => s.analytics);
  const refreshAnalytics = usePublisherStore((s) => s.refreshAnalytics);
  const setBusyNotice = useStudioStore((s) => s.setBusyNotice);
  const setActiveView = useStudioStore((s) => s.setActiveView);

  const [days, setDays] = useState<number>(30);
  const [platform, setPlatform] = useState<"all" | SocialPlatform>("all");
  const [syncing, setSyncing] = useState(false);
  const [trendMetric, setTrendMetric] = useState<TrendMetricKey>("views");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [videoSearch, setVideoSearch] = useState("");
  const [sortKey, setSortKey] = useState<VideoSortKey>("views");
  const [sortDir, setSortDir] = useState<"desc" | "asc">("desc");

  useEffect(() => {
    void refreshAnalytics(days, platform === "all" ? undefined : platform).catch(() => {});
  }, [days, platform, refreshAnalytics]);

  const handleSync = async () => {
    setSyncing(true);
    try {
      const res = await publisherApi.syncAnalytics(true);
      await refreshAnalytics(days, platform === "all" ? undefined : platform);
      setBusyNotice(tx("Synced analytics across {{v0}} published video(s).", { v0: res.synced }));
      window.setTimeout(() => setBusyNotice(null), 2600);
    } finally {
      setSyncing(false);
    }
  };

  const totals = analytics?.totals ?? {
    publishedCount: 0,
    views: 0,
    watchTimeSec: 0,
    likes: 0,
    shares: 0,
    comments: 0,
    followersGained: 0,
    avgCtr: 0,
    avgEngagementRate: 0,
    avgRetentionRate: 0,
  };

  const trend = analytics?.trendSeries ?? [];
  const byPlatform = analytics?.byPlatform ?? [];
  const topVideos = analytics?.topVideos ?? [];
  const activeMetricDef = TREND_METRICS.find((m) => m.id === trendMetric) ?? TREND_METRICS[0]!;
  const maxTrendVal = Math.max(10, ...trend.map((t) => t[trendMetric]));
  const maxPlatformViews = Math.max(10, ...byPlatform.map((p) => p.views));
  const totalPlatformViews = byPlatform.reduce((acc, p) => acc + p.views, 0);

  const toggleSort = (key: VideoSortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const filteredTopVideos = useMemo(() => {
    const needle = videoSearch.trim().toLowerCase();
    return [...topVideos]
      .filter((v) => {
        if (!needle) return true;
        return `${v.title} ${v.platform}`.toLowerCase().includes(needle);
      })
      .sort((a, b) => {
        const diff = a[sortKey] - b[sortKey];
        return sortDir === "desc" ? -diff : diff;
      });
  }, [topVideos, videoSearch, sortKey, sortDir]);

  const retentionClamped = Math.max(0, Math.min(100, totals.avgRetentionRate));

  return (
    <main className="studio-workspace-container flex flex-col gap-6 sm:gap-7">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="studio-eyebrow">{tx("Rendimiento multiplataforma · {{v0}} días", { v0: days })}</span>
          <h1 className="text-[26px] font-semibold tracking-[-0.025em] leading-tight">
            {tx("Performance Analytics Dashboard")}
          </h1>
          <p className="text-[12.5px]" style={{ color: "var(--text-muted)" }}>
            {tx("Track views, watch time, retention rate, CTR, engagement rate, follower growth, and cross-platform performance.")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11.5px]">
          <div
            className="flex items-center p-0.5 rounded-lg"
            style={{ background: "var(--glass-surface)", border: "1px solid var(--border-subtle)" }}
          >
            {[7, 30, 90].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDays(d)}
                className="px-2.5 py-1 rounded-md font-mono-code text-[11px] cursor-pointer transition-colors"
                style={{
                  background: days === d ? "var(--glass-active)" : "transparent",
                  color: days === d ? "var(--text-primary)" : "var(--text-muted)",
                }}
              >
                {d}d
              </button>
            ))}
          </div>
          <select
            className="studio-input !py-1.5 !text-[11.5px]"
            value={platform}
            onChange={(e) => setPlatform(e.target.value as "all" | SocialPlatform)}
          >
            <option value="all" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("All Platforms")}</option>
            {Object.values(PLATFORM_CAPABILITIES).map((p) => (
              <option key={p.platform} value={p.platform} style={{ background: "#14161c", color: "#f3f4f6" }}>
                {tx(p.label)}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={syncing}
            onClick={() => void handleSync()}
            className="studio-btn studio-btn-accent !py-1.5 !px-3 !text-[11.5px]"
          >
            <RefreshCw size={12} className={syncing ? "animate-spin" : ""} /> {tx("Sync Metrics")}
          </button>
          <a
            href={publisherApi.getAnalyticsExportUrl(days, "csv", platform === "all" ? undefined : platform)}
            className="studio-btn !py-1.5 !px-2.5 !text-[11px]"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <Download size={11} /> CSV
          </a>
          <a
            href={publisherApi.getAnalyticsExportUrl(days, "json", platform === "all" ? undefined : platform)}
            className="studio-btn !py-1.5 !px-2.5 !text-[11px]"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <Download size={11} /> JSON
          </a>
        </div>
      </section>

      {/* Asymmetric KPI Layout: 2 Hero + 4 Secondary */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="studio-kpi-card !p-5 justify-between">
            <div className="flex items-center justify-between text-[11.5px]" style={{ color: "var(--text-muted)" }}>
              <span>{tx("Total Views")}</span>
              <Eye size={14} style={{ color: "var(--accent-primary)" }} />
            </div>
            <div className="text-[32px] font-semibold font-mono-code tabular-nums tracking-[-0.03em] leading-none my-2">
              {formatCompact(totals.views)}
            </div>
            <div className="text-[11px] font-mono-code tabular-nums" style={{ color: "var(--text-muted)" }}>
              {tx("{{v0}} videos publicados", { v0: totals.publishedCount })}
            </div>
          </div>

          <div className="studio-kpi-card !p-5 justify-between">
            <div className="flex items-center justify-between text-[11.5px]" style={{ color: "var(--text-muted)" }}>
              <span>{tx("Retention Rate")}</span>
              <TrendingUp size={14} style={{ color: "var(--accent-teal)" }} />
            </div>
            <div className="text-[32px] font-semibold font-mono-code tabular-nums tracking-[-0.03em] leading-none my-2">
              {totals.avgRetentionRate}%
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="h-1.5 rounded-full bg-black/35 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${retentionClamped}%`, background: "var(--accent-teal)" }}
                />
              </div>
              <span className="text-[10.5px]" style={{ color: "var(--text-muted)" }}>{tx("Avg watched")}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 grid grid-cols-2 gap-3">
          <div className="studio-kpi-card">
            <div className="flex items-center justify-between text-[11px]" style={{ color: "var(--text-muted)" }}>
              <span className="truncate">{tx("Watch Time")}</span>
              <Clock size={13} />
            </div>
            <div className="text-[22px] font-semibold font-mono-code tabular-nums tracking-tight">
              {formatWatchHours(totals.watchTimeSec)}
            </div>
            <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>{tx("Cumulative")}</div>
          </div>

          <div className="studio-kpi-card">
            <div className="flex items-center justify-between text-[11px]" style={{ color: "var(--text-muted)" }}>
              <span className="truncate">{tx("Avg CTR")}</span>
              <BarChart3 size={13} />
            </div>
            <div className="text-[22px] font-semibold font-mono-code tabular-nums tracking-tight">
              {totals.avgCtr}%
            </div>
            <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>{tx("Views / Impr.")}</div>
          </div>

          <div className="studio-kpi-card">
            <div className="flex items-center justify-between text-[11px]" style={{ color: "var(--text-muted)" }}>
              <span className="truncate">{tx("Engagement Rate")}</span>
              <Heart size={13} />
            </div>
            <div className="text-[22px] font-semibold font-mono-code tabular-nums tracking-tight">
              {totals.avgEngagementRate}%
            </div>
            <div className="flex items-center gap-2 text-[9.5px] font-mono-code tabular-nums truncate" style={{ color: "var(--text-muted)" }}>
              <span className="inline-flex items-center gap-0.5"><Heart size={9} /> {formatCompact(totals.likes)}</span>
              <span className="inline-flex items-center gap-0.5"><MessageCircle size={9} /> {formatCompact(totals.comments)}</span>
              <span className="inline-flex items-center gap-0.5"><Share2 size={9} /> {formatCompact(totals.shares)}</span>
            </div>
          </div>

          <div className="studio-kpi-card">
            <div className="flex items-center justify-between text-[11px]" style={{ color: "var(--text-muted)" }}>
              <span className="truncate">{tx("Followers Gained")}</span>
              <UserPlus size={13} />
            </div>
            <div className="text-[22px] font-semibold font-mono-code tabular-nums tracking-tight">
              +{formatCompact(totals.followersGained)}
            </div>
            <div className="text-[10px] font-mono-code tabular-nums" style={{ color: "var(--text-muted)" }}>
              {tx("Últimos {{v0}} días", { v0: days })}
            </div>
          </div>
        </div>
      </section>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Interactive Growth Trend SVG Chart */}
        <section className="lg:col-span-7 studio-panel p-5 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[13px] font-semibold block">{tx("Views & Engagement Growth Trend")}</span>
              <span className="text-[10.5px] font-mono-code tabular-nums" style={{ color: "var(--text-muted)" }}>
                {trend.length} {tx("active day(s)")}
              </span>
            </div>
            <div
              className="flex flex-wrap items-center p-0.5 rounded-lg"
              style={{ background: "var(--glass-surface)", border: "1px solid var(--border-subtle)" }}
            >
              {TREND_METRICS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setTrendMetric(m.id);
                    setHoveredIdx(null);
                  }}
                  className="px-2 py-1 rounded-md text-[10.5px] font-medium cursor-pointer transition-colors"
                  style={{
                    background: trendMetric === m.id ? "var(--glass-active)" : "transparent",
                    color: trendMetric === m.id ? "var(--text-primary)" : "var(--text-muted)",
                  }}
                >
                  {tx(m.label)}
                </button>
              ))}
            </div>
          </div>
          {trend.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-[12px]" style={{ color: "var(--text-muted)" }}>
              {tx("Publish videos to start collecting growth trend snapshots.")}
            </div>
          ) : (
            <div className="relative w-full h-52 pt-2" onMouseLeave={() => setHoveredIdx(null)}>
              {(() => {
                const padLeft = 46;
                const padRight = 14;
                const plotW = 600 - padLeft - padRight;
                const pts = trend.map((pt, i) => {
                  const val = pt[trendMetric];
                  const x = trend.length === 1 ? padLeft + plotW / 2 : padLeft + (i / (trend.length - 1)) * plotW;
                  const y = 158 - (val / maxTrendVal) * 140;
                  return { x, y, val, pt };
                });
                const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
                const areaPath =
                  pts.length >= 2
                    ? `${linePath} L ${pts[pts.length - 1]!.x.toFixed(1)} 158 L ${pts[0]!.x.toFixed(1)} 158 Z`
                    : "";
                const labelStep = Math.max(1, Math.ceil(pts.length / 7));
                const activePt = hoveredIdx !== null ? pts[hoveredIdx] ?? null : null;
                const slotW = pts.length <= 1 ? plotW : Math.max(18, plotW / (pts.length - 1));
                return (
                  <>
                    {activePt && (
                      <div
                        className="absolute top-1 z-10 pointer-events-none px-2.5 py-1.5 rounded-lg text-[10.5px] shadow-lg backdrop-blur-md"
                        style={{
                          left: `clamp(12px, ${(activePt.x / 600) * 100}%, calc(100% - 132px))`,
                          transform: "translateX(-50%)",
                          background: "var(--bg-elevated, #14161c)",
                          border: "1px solid var(--border-subtle)",
                        }}
                      >
                        <div className="font-mono-code text-[9.5px]" style={{ color: "var(--text-muted)" }}>
                          {activePt.pt.date}
                        </div>
                        <div className="font-mono-code tabular-nums font-semibold" style={{ color: activeMetricDef.color }}>
                          {activeMetricDef.format(activePt.val)} {tx(activeMetricDef.label)}
                        </div>
                      </div>
                    )}
                    <svg viewBox="0 0 600 180" className="w-full h-full overflow-visible">
                      <defs>
                        <linearGradient id="storiaTrendArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={activeMetricDef.color} stopOpacity="0.28" />
                          <stop offset="100%" stopColor={activeMetricDef.color} stopOpacity="0.01" />
                        </linearGradient>
                      </defs>
                      {[
                        { frac: 1, label: activeMetricDef.format(maxTrendVal) },
                        { frac: 0.5, label: activeMetricDef.format(maxTrendVal * 0.5) },
                        { frac: 0, label: "0" },
                      ].map((tick) => {
                        const y = 158 - tick.frac * 140;
                        return (
                          <g key={tick.frac}>
                            <line x1={padLeft} y1={y} x2={600 - padRight} y2={y} stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                            <text x={padLeft - 8} y={y + 3} textAnchor="end" fontSize="9" fill="rgba(255,255,255,0.46)">
                              {tick.label}
                            </text>
                          </g>
                        );
                      })}
                      {areaPath && <path d={areaPath} fill="url(#storiaTrendArea)" />}
                      {pts.length >= 2 && (
                        <path d={linePath} fill="none" stroke={activeMetricDef.color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                      )}
                      {activePt && (
                        <line
                          x1={activePt.x}
                          y1={14}
                          x2={activePt.x}
                          y2={158}
                          stroke="rgba(255,255,255,0.22)"
                          strokeDasharray="3 3"
                          strokeWidth="1"
                        />
                      )}
                      {pts.map((p, i) => {
                        const isHovered = hoveredIdx === i;
                        const showLabel = i % labelStep === 0 || i === pts.length - 1;
                        return (
                          <g key={p.pt.date}>
                            <circle
                              cx={p.x}
                              cy={p.y}
                              r={isHovered ? "5" : "3"}
                              fill={activeMetricDef.color}
                              stroke="#0d1017"
                              strokeWidth="1.5"
                            />
                            {showLabel && (
                              <text x={p.x} y={175} textAnchor="middle" fontSize="9" fill="rgba(255,255,255,0.48)">
                                {p.pt.date.slice(5)}
                              </text>
                            )}
                            <rect
                              x={p.x - slotW / 2}
                              y={10}
                              width={slotW}
                              height={155}
                              fill="transparent"
                              className="cursor-crosshair"
                              onMouseEnter={() => setHoveredIdx(i)}
                            />
                          </g>
                        );
                      })}
                    </svg>
                  </>
                );
              })()}
            </div>
          )}
        </section>

        {/* Platform Comparisons */}
        <section className="lg:col-span-5 studio-panel p-5 flex flex-col gap-3">
          <span className="text-[12.5px] font-semibold">{tx("Platform Comparison")}</span>
          {byPlatform.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-[11.5px]" style={{ color: "var(--text-muted)" }}>
              {tx("No cross-platform data yet.")}{" "}</div>
          ) : (
            <div className="flex flex-col gap-3">
              {byPlatform.map((row) => {
                const caps = PLATFORM_CAPABILITIES[row.platform];
                const barPct = Math.max(6, Math.round((row.views / maxPlatformViews) * 100));
                const sharePct = totalPlatformViews > 0 ? Math.round((row.views / totalPlatformViews) * 100) : 0;
                return (
                  <div key={row.platform} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-[11px] gap-2">
                      <span className="font-semibold flex items-center gap-1.5 min-w-0 truncate">
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ background: caps.accentColor }} />
                        <span className="truncate">{tx(row.label)} ({row.posts})</span>
                      </span>
                      <span className="font-mono-code tabular-nums text-[10.5px] shrink-0">
                        {formatCompact(row.views)} {tx("views")}
                        <span className="ml-1.5 opacity-65">({sharePct}%)</span>
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-black/35 overflow-hidden">
                      <div className="h-full rounded-full transition-all" style={{ width: `${barPct}%`, background: caps.accentColor }} />
                    </div>
                    <div className="flex items-center justify-between text-[9.5px] font-mono-code tabular-nums" style={{ color: "var(--text-muted)" }}>
                      <span>{tx("Ret")}{" "}{row.avgRetentionRate}%</span>
                      <span>CTR {row.avgCtr}%</span>
                      <span>{tx("Eng")}{" "}{row.avgEngagementRate}%</span>
                      <span>+{row.followersGained} {tx("fol.")}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Top Performing Videos */}
      <section className="studio-panel p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[12.5px] font-semibold">
            {tx("Top-Performing Videos")}
            {topVideos.length > 0 && (
              <span className="ml-1.5 font-mono-code tabular-nums text-[10.5px]" style={{ color: "var(--text-muted)" }}>
                ({filteredTopVideos.length})
              </span>
            )}
          </span>
          {topVideos.length > 0 && (
            <div className="relative">
              <Search size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--text-muted)" }} />
              <input
                type="text"
                value={videoSearch}
                onChange={(e) => setVideoSearch(e.target.value)}
                placeholder={tx("Buscar video...")}
                className="studio-input !pl-7 !py-1 !text-[10.5px] w-48"
              />
            </div>
          )}
        </div>
        {topVideos.length === 0 ? (
          <div className="py-8 flex flex-col items-center gap-3 text-center text-[11.5px]" style={{ color: "var(--text-muted)" }}>
            <span>{tx("Published videos will appear here with automatic retention, CTR, and engagement tracking.")}</span>
            <button
              type="button"
              onClick={() => setActiveView("publisher")}
              className="studio-btn studio-btn-accent !py-1.5 !px-3.5 !text-[11px]"
            >
              <Send size={11} /> {tx("Ir a Publisher")}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[11px]">
              <thead>
                <tr className="border-b border-white/10" style={{ color: "var(--text-muted)" }}>
                  <th className="py-1.5 pr-2 font-medium">{tx("Platform")}</th>
                  <th className="py-1.5 pr-2 font-medium">{tx("Video Title")}</th>
                  {(
                    [
                      { key: "views", label: "Views" },
                      { key: "retentionRate", label: "Retention" },
                      { key: "ctr", label: "CTR" },
                      { key: "engagementRate", label: "Engagement" },
                      { key: "followersGained", label: "Followers" },
                    ] as const
                  ).map((col) => {
                    const active = sortKey === col.key;
                    return (
                      <th key={col.key} className="py-1.5 pr-2 font-medium text-right">
                        <button
                          type="button"
                          onClick={() => toggleSort(col.key)}
                          className="inline-flex items-center gap-1 cursor-pointer hover:text-white transition-colors"
                          style={{ color: active ? "var(--text-primary)" : undefined }}
                        >
                          <span>{tx(col.label)}</span>
                          {active && (sortDir === "desc" ? <ArrowDown size={10} /> : <ArrowUp size={10} />)}
                        </button>
                      </th>
                    );
                  })}
                  <th className="py-1.5 font-medium text-right">{tx("Link")}</th>
                </tr>
              </thead>
              <tbody>
                {filteredTopVideos.map((v) => {
                  const caps = PLATFORM_CAPABILITIES[v.platform];
                  return (
                    <tr key={v.publishedPostId} className="border-b border-white/5 hover:bg-white/[0.02]">
                      <td className="py-2 pr-2 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full" style={{ background: caps.accentColor }} />
                          {tx(caps.shortLabel)}
                        </span>
                      </td>
                      <td className="py-2 pr-2 font-medium max-w-[260px] truncate">{tx(v.title)}</td>
                      <td className="py-2 pr-2 text-right font-mono-code tabular-nums">{formatCompact(v.views)}</td>
                      <td className="py-2 pr-2 text-right font-mono-code tabular-nums text-amber-300">{v.retentionRate}%</td>
                      <td className="py-2 pr-2 text-right font-mono-code tabular-nums text-sky-300">{v.ctr}%</td>
                      <td className="py-2 pr-2 text-right font-mono-code tabular-nums text-emerald-300">{v.engagementRate}%</td>
                      <td className="py-2 pr-2 text-right font-mono-code tabular-nums" style={{ color: "var(--accent-primary)" }}>+{v.followersGained}</td>
                      <td className="py-2 text-right">
                        <a
                          href={v.externalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="studio-btn !py-0.5 !px-1.5 !text-[10px]"
                        >
                          <ExternalLink size={10} />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
};
