import React, { useEffect, useState } from "react";
import {
  BarChart3,
  Clock,
  Download,
  ExternalLink,
  Eye,
  Heart,
  RefreshCw,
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

export const AnalyticsDashboardView: React.FC = () => {
  useUiText();
  const analytics = usePublisherStore((s) => s.analytics);
  const refreshAnalytics = usePublisherStore((s) => s.refreshAnalytics);
  const setBusyNotice = useStudioStore((s) => s.setBusyNotice);

  const [days, setDays] = useState<number>(30);
  const [platform, setPlatform] = useState<"all" | SocialPlatform>("all");
  const [syncing, setSyncing] = useState(false);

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
  const maxTrendViews = Math.max(10, ...trend.map((t) => t.views));
  const maxPlatformViews = Math.max(10, ...byPlatform.map((p) => p.views));

  return (
    <div className="studio-workspace-container flex flex-col gap-6 sm:gap-7">
      {/* Minimal Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight leading-tight">
            {tx("Performance Analytics Dashboard")}
          </h1>
          <p className="text-[12.5px] mt-1" style={{ color: "var(--text-muted)" }}>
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

      {/* Restrained Minimal KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "Total Views", val: formatCompact(totals.views), sub: `${totals.publishedCount} videos`, icon: <Eye size={13} /> },
          { label: "Watch Time", val: formatWatchHours(totals.watchTimeSec), sub: "Cumulative", icon: <Clock size={13} /> },
          { label: "Retention Rate", val: `${totals.avgRetentionRate}%`, sub: "Avg watched", icon: <TrendingUp size={13} /> },
          { label: "Avg CTR", val: `${totals.avgCtr}%`, sub: "Views / Impr.", icon: <BarChart3 size={13} /> },
          {
            label: "Engagement Rate",
            val: `${totals.avgEngagementRate}%`,
            sub: `${formatCompact(totals.likes)}❤ · ${formatCompact(totals.comments)}💬 · ${formatCompact(totals.shares)}↗`,
            icon: <Heart size={13} />,
          },
          { label: "Followers Gained", val: `+${formatCompact(totals.followersGained)}`, sub: `Last ${days} days`, icon: <UserPlus size={13} /> },
        ].map((kpi) => (
          <div key={kpi.label} className="studio-panel p-4 flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[11px]" style={{ color: "var(--text-muted)" }}>
              <span className="truncate">{tx(kpi.label)}</span>
              <span style={{ color: "var(--text-muted)" }}>{kpi.icon}</span>
            </div>
            <div className="text-[22px] font-semibold font-mono-code tabular-nums tracking-tight">{kpi.val}</div>
            <div className="text-[10px] truncate" style={{ color: "var(--text-muted)" }}>
              {tx(kpi.sub)}
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Growth Trend SVG Chart */}
        <div className="lg:col-span-7 studio-panel p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold">{tx("Views & Engagement Growth Trend")}</span>
            <span className="text-[10.5px] font-mono-code tabular-nums" style={{ color: "var(--text-muted)" }}>
              {trend.length} {tx("active day(s)")}
            </span>
          </div>
          {trend.length === 0 ? (
            <div className="h-44 flex items-center justify-center text-[12px]" style={{ color: "var(--text-muted)" }}>
              {tx("Publish videos to start collecting growth trend snapshots.")}
            </div>
          ) : (
            <div className="w-full h-48 pt-2">
              <svg viewBox="0 0 600 180" className="w-full h-full overflow-visible">
                <defs>
                  <linearGradient id="storiaViewsArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0.01" />
                  </linearGradient>
                </defs>
                {[0, 0.25, 0.5, 0.75, 1].map((g) => (
                  <line
                    key={g}
                    x1="0"
                    y1={150 * g + 10}
                    x2="600"
                    y2={150 * g + 10}
                    stroke="rgba(255,255,255,0.06)"
                    strokeWidth="1"
                  />
                ))}
                {(() => {
                  const pts = trend.map((pt, i) => {
                    const x = trend.length === 1 ? 300 : (i / (trend.length - 1)) * 580 + 10;
                    const y = 160 - (pt.views / maxTrendViews) * 145;
                    return { x, y, pt };
                  });
                  const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
                  const areaPath =
                    pts.length >= 2
                      ? `${linePath} L ${pts[pts.length - 1]!.x.toFixed(1)} 160 L ${pts[0]!.x.toFixed(1)} 160 Z`
                      : "";
                  return (
                    <>
                      {areaPath && <path d={areaPath} fill="url(#storiaViewsArea)" />}
                      {pts.length >= 2 && (
                        <path d={linePath} fill="none" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" />
                      )}
                      {pts.map(({ x, y, pt }) => (
                        <g key={pt.date}>
                          <circle cx={x} cy={y} r="3.5" fill="var(--accent-primary)" stroke="#0d1017" strokeWidth="1.5" />
                          <text
                            x={x}
                            y={176}
                            textAnchor="middle"
                            fontSize="9"
                            fill="rgba(255,255,255,0.48)"
                          >
                            {pt.date.slice(5)}
                          </text>
                        </g>
                      ))}
                    </>
                  );
                })()}
              </svg>
            </div>
          )}
        </div>

        {/* Platform Comparisons */}
        <div className="lg:col-span-5 studio-panel p-5 flex flex-col gap-3">
          <span className="text-[12.5px] font-semibold">{tx("Platform Comparison")}</span>
          {byPlatform.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-[11.5px]" style={{ color: "var(--text-muted)" }}>
              {tx("No cross-platform data yet.")}{" "}</div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {byPlatform.map((row) => {
                const caps = PLATFORM_CAPABILITIES[row.platform];
                const barPct = Math.max(6, Math.round((row.views / maxPlatformViews) * 100));
                return (
                  <div key={row.platform} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full" style={{ background: caps.accentColor }} />
                        {tx(row.label)} ({row.posts})
                      </span>
                      <span className="font-mono-code text-[10.5px]">{formatCompact(row.views)} {tx("views")}</span>
                    </div>
                    <div className="h-2 rounded-full bg-black/35 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${barPct}%`, background: caps.accentColor }} />
                    </div>
                    <div className="flex items-center justify-between text-[9.5px] font-mono-code" style={{ color: "var(--text-muted)" }}>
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
        </div>
      </div>

      {/* Top Performing Videos */}
      <div className="studio-panel p-4 flex flex-col gap-2.5">
        <span className="text-[12.5px] font-semibold">{tx("Top-Performing Videos")}</span>
        {topVideos.length === 0 ? (
          <div className="py-6 text-center text-[11.5px]" style={{ color: "var(--text-muted)" }}>
            {tx("Published videos will appear here with automatic retention, CTR, and engagement tracking.")}{" "}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[11px]">
              <thead>
                <tr className="border-b border-white/10" style={{ color: "var(--text-muted)" }}>
                  <th className="py-1.5 pr-2 font-medium">{tx("Platform")}</th>
                  <th className="py-1.5 pr-2 font-medium">{tx("Video Title")}</th>
                  <th className="py-1.5 pr-2 font-medium text-right">{tx("Views")}</th>
                  <th className="py-1.5 pr-2 font-medium text-right">{tx("Retention")}</th>
                  <th className="py-1.5 pr-2 font-medium text-right">CTR</th>
                  <th className="py-1.5 pr-2 font-medium text-right">{tx("Engagement")}</th>
                  <th className="py-1.5 pr-2 font-medium text-right">{tx("Followers")}</th>
                  <th className="py-1.5 font-medium text-right">{tx("Link")}</th>
                </tr>
              </thead>
              <tbody>
                {topVideos.map((v) => {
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
                      <td className="py-2 pr-2 text-right font-mono-code">{formatCompact(v.views)}</td>
                      <td className="py-2 pr-2 text-right font-mono-code text-amber-300">{v.retentionRate}%</td>
                      <td className="py-2 pr-2 text-right font-mono-code text-sky-300">{v.ctr}%</td>
                      <td className="py-2 pr-2 text-right font-mono-code text-emerald-300">{v.engagementRate}%</td>
                      <td className="py-2 pr-2 text-right font-mono-code text-violet-300">+{v.followersGained}</td>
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
      </div>
    </div>
  );
};
