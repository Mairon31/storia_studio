import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRightLeft,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Eye,
  GripVertical,
  Plus,
  RefreshCw,
  Sparkles,
  X,
} from "lucide-react";
import {
  PLATFORM_CAPABILITIES,
  ScheduledPostRecord,
  SocialPlatform,
} from "@storia/schema";
import { publisherApi } from "../../lib/publisherApi";
import { usePublisherStore } from "../../store/usePublisherStore";
import { useStudioStore } from "../../store/useStudioStore";
import { getLocaleBcp47, tx, useUiText } from "../../i18n";

type CalendarViewMode = "day" | "week" | "month";
type CalendarStatusBucket = "all" | "upcoming" | "published" | "failed" | "draft";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function toLocalDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function postMatchesBucket(post: ScheduledPostRecord, bucket: CalendarStatusBucket): boolean {
  if (bucket === "all") return post.status !== "canceled";
  if (bucket === "upcoming") return ["pending", "scheduled", "publishing", "retrying"].includes(post.status);
  if (bucket === "published") return post.status === "published";
  if (bucket === "failed") return post.status === "failed";
  return post.status === "draft";
}

export const ContentCalendarView: React.FC = () => {
  useUiText();
  const projectsList = useStudioStore((s) => s.projectsList);
  const setBusyNotice = useStudioStore((s) => s.setBusyNotice);

  const accounts = usePublisherStore((s) => s.accounts);
  const calendarPosts = usePublisherStore((s) => s.calendarPosts);
  const smartSlots = usePublisherStore((s) => s.smartSlots);
  const bestSlotSummary = usePublisherStore((s) => s.bestSlotSummary);
  const refreshAll = usePublisherStore((s) => s.refreshAll);
  const refreshCalendar = usePublisherStore((s) => s.refreshCalendar);

  const [viewMode, setViewMode] = useState<CalendarViewMode>("week");
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date());
  const [statusBucket, setStatusBucket] = useState<CalendarStatusBucket>("all");
  const [platformFilter, setPlatformFilter] = useState<"all" | SocialPlatform>("all");
  const [selectedPostIds, setSelectedPostIds] = useState<string[]>([]);
  const [bulkShiftHours, setBulkShiftHours] = useState<number>(24);
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);
  const [dropAccountId, setDropAccountId] = useState<string>("");
  const [selectedBatchProjectId, setSelectedBatchProjectId] = useState<string>("");
  const [schedulingSlotKey, setSchedulingSlotKey] = useState<string | null>(null);
  const [inspectedPost, setInspectedPost] = useState<ScheduledPostRecord | null>(null);

  const flash = (msg: string) => {
    setBusyNotice(msg);
    window.setTimeout(() => setBusyNotice(null), 3000);
  };

  useEffect(() => {
    void refreshAll().catch(() => {});
  }, [refreshAll]);

  useEffect(() => {
    if (accounts.length > 0 && !accounts.some((a) => a.id === dropAccountId)) {
      setDropAccountId(accounts[0]!.id);
    }
  }, [accounts, dropAccountId]);

  useEffect(() => {
    if (!inspectedPost) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setInspectedPost(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inspectedPost]);

  const visibleDays = useMemo(() => {
    const base = new Date(anchorDate);
    base.setHours(0, 0, 0, 0);
    if (viewMode === "day") return [base];
    if (viewMode === "week") {
      const start = new Date(base);
      start.setDate(base.getDate() - base.getDay());
      return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        return d;
      });
    }
    // Full 6-row Month grid (42 cells) so 31-day months starting on Fri/Sat never clip days 30-31
    const firstOfMonth = new Date(base.getFullYear(), base.getMonth(), 1);
    const gridStart = new Date(firstOfMonth);
    gridStart.setDate(firstOfMonth.getDate() - firstOfMonth.getDay());
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(gridStart);
      d.setDate(gridStart.getDate() + i);
      return d;
    });
  }, [anchorDate, viewMode]);

  const filteredPosts = useMemo(
    () =>
      calendarPosts.filter((p) => {
        if (!postMatchesBucket(p, statusBucket)) return false;
        if (platformFilter !== "all" && p.platform !== platformFilter) return false;
        return true;
      }),
    [calendarPosts, statusBucket, platformFilter],
  );

  const postsByDateKey = useMemo(() => {
    const map = new Map<string, ScheduledPostRecord[]>();
    for (const p of filteredPosts) {
      if (!p.scheduledAt) continue;
      const dt = new Date(p.scheduledAt);
      if (Number.isNaN(dt.getTime())) continue;
      const key = toLocalDateKey(dt);
      const list = map.get(key) ?? [];
      list.push(p);
      map.set(key, list);
    }
    return map;
  }, [filteredPosts]);

  const navigatePeriod = (delta: number) => {
    setAnchorDate((prev) => {
      const d = new Date(prev);
      if (viewMode === "day") d.setDate(d.getDate() + delta);
      else if (viewMode === "week") d.setDate(d.getDate() + delta * 7);
      else {
        // Clamp to day 1 before advancing month so Jan 31 -> Feb doesn't skip to March
        d.setDate(1);
        d.setMonth(d.getMonth() + delta);
      }
      return d;
    });
  };

  const handleDropOnDate = async (e: React.DragEvent, targetDate: Date, targetHour?: number) => {
    e.preventDefault();
    setDragOverKey(null);
    const postId = e.dataTransfer.getData("application/x-storia-post");
    const projectId = e.dataTransfer.getData("application/x-storia-project");

    if (postId) {
      const existing = calendarPosts.find((p) => p.id === postId);
      if (!existing) return;
      const oldDt = existing.scheduledAt ? new Date(existing.scheduledAt) : new Date();
      const nextDt = new Date(targetDate);
      nextDt.setHours(targetHour ?? oldDt.getHours() ?? 18, oldDt.getMinutes() || 0, 0, 0);
      try {
        await publisherApi.reschedulePosts([{ id: postId, scheduledAt: nextDt.toISOString() }]);
        await refreshCalendar();
        flash(tx("Rescheduled \"{{v0}}\" to {{v1}}.", { v0: existing.title || existing.projectName, v1: nextDt.toLocaleString(getLocaleBcp47()) }));
      } catch (err) {
        flash(tx("Reschedule failed: {{v0}}", { v0: err instanceof Error ? err.message : String(err) }));
      }
      return;
    }

    if (projectId) {
      const targetAccount = accounts.find((a) => a.id === dropAccountId) ?? accounts[0];
      if (!targetAccount) {
        flash(tx("Connect a social account in Accounts before dropping projects onto the calendar."));
        return;
      }
      const nextDt = new Date(targetDate);
      nextDt.setHours(targetHour ?? bestSlotSummary?.bestHourLocal ?? 18, 0, 0, 0);
      try {
        await publisherApi.publishVideo({
          projectId,
          accountIds: [targetAccount.id],
          immediate: false,
          scheduledAt: nextDt.toISOString(),
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        });
        await refreshAll();
        flash(tx("Scheduled project on {{v0}} for {{v1}}.", { v0: targetAccount.displayName, v1: nextDt.toLocaleString(getLocaleBcp47()) }));
      } catch (err) {
        flash(tx("Schedule failed: {{v0}}", { v0: err instanceof Error ? err.message : String(err) }));
      }
    }
  };

  const handleQuickScheduleSlot = async (slotIsoUtc: string, slotPlatform: SocialPlatform, slotKey: string) => {
    const projectId = selectedBatchProjectId || unscheduledBatch[0]?.id;
    if (!projectId) {
      flash(tx("No hay proyectos disponibles para programar."));
      return;
    }
    const targetAccount =
      accounts.find((a) => a.platform === slotPlatform && a.status === "connected") ??
      accounts.find((a) => a.platform === slotPlatform) ??
      accounts.find((a) => a.id === dropAccountId) ??
      accounts[0];
    if (!targetAccount) {
      flash(tx("Connect a social account in Accounts before dropping projects onto the calendar."));
      return;
    }
    setSchedulingSlotKey(slotKey);
    try {
      await publisherApi.publishVideo({
        projectId,
        accountIds: [targetAccount.id],
        immediate: false,
        scheduledAt: slotIsoUtc,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
      });
      await refreshAll();
      flash(
        tx("Scheduled project on {{v0}} for {{v1}}.", {
          v0: targetAccount.displayName,
          v1: new Date(slotIsoUtc).toLocaleString(getLocaleBcp47()),
        }),
      );
    } catch (err) {
      flash(tx("Schedule failed: {{v0}}", { v0: err instanceof Error ? err.message : String(err) }));
    } finally {
      setSchedulingSlotKey(null);
    }
  };

  const handleBulkReschedule = async () => {
    if (selectedPostIds.length === 0) {
      flash(tx("Select one or more scheduled posts on the calendar first."));
      return;
    }
    const updates = selectedPostIds
      .map((id) => {
        const p = calendarPosts.find((x) => x.id === id);
        if (!p || !p.scheduledAt) return null;
        const shifted = new Date(Date.parse(p.scheduledAt) + bulkShiftHours * 3600_000);
        return { id, scheduledAt: shifted.toISOString() };
      })
      .filter((x): x is { id: string; scheduledAt: string } => Boolean(x));
    if (updates.length === 0) return;

    try {
      await publisherApi.reschedulePosts(updates);
      setSelectedPostIds([]);
      await refreshCalendar();
      flash(tx("Bulk rescheduled {{v0}} post(s) by {{v1}}{{v2}}h.", { v0: updates.length, v1: bulkShiftHours >= 0 ? "+" : "", v2: bulkShiftHours }));
    } catch (err) {
      flash(tx("Bulk reschedule failed: {{v0}}", { v0: err instanceof Error ? err.message : String(err) }));
    }
  };

  const statusColor = (status: ScheduledPostRecord["status"]) => {
    if (status === "published") return "#34d399";
    if (status === "failed") return "#f87171";
    if (status === "draft") return "#94a3b8";
    return "#fbbf24";
  };

  const unscheduledBatch = useMemo(() => {
    const scheduledProjIds = new Set(
      calendarPosts.filter((p) => p.status !== "canceled").map((p) => p.projectId),
    );
    return projectsList.filter((p) => !scheduledProjIds.has(p.id) || p.status === "completed").slice(0, 12);
  }, [projectsList, calendarPosts]);

  useEffect(() => {
    if (unscheduledBatch.length > 0 && !unscheduledBatch.some((p) => p.id === selectedBatchProjectId)) {
      setSelectedBatchProjectId(unscheduledBatch[0]!.id);
    }
  }, [unscheduledBatch, selectedBatchProjectId]);

  const bucketCounts = useMemo(() => {
    const base = platformFilter === "all" ? calendarPosts : calendarPosts.filter((p) => p.platform === platformFilter);
    return {
      upcoming: base.filter((p) => postMatchesBucket(p, "upcoming")).length,
      published: base.filter((p) => postMatchesBucket(p, "published")).length,
      failed: base.filter((p) => postMatchesBucket(p, "failed")).length,
      draft: base.filter((p) => postMatchesBucket(p, "draft")).length,
    };
  }, [calendarPosts, platformFilter]);

  return (
    <main className="studio-workspace-container flex flex-col gap-6 sm:gap-7">
      {/* Header & Controls */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="studio-eyebrow">{tx("Planificación editorial · Arrastrar y soltar")}</span>
          <h1 className="text-[26px] font-semibold tracking-[-0.025em] leading-tight">
            {tx("Content Calendar")}
          </h1>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className="studio-btn !p-1"
              style={{ borderColor: "var(--border-subtle)" }}
              onClick={() => navigatePeriod(-1)}
            >
              <ChevronLeft size={13} />
            </button>
            <button
              type="button"
              className="studio-btn !py-1 !px-2.5 !text-[11px]"
              style={{ borderColor: "var(--border-subtle)" }}
              onClick={() => setAnchorDate(new Date())}
            >
              {tx("Today")}
            </button>
            <button
              type="button"
              className="studio-btn !p-1"
              style={{ borderColor: "var(--border-subtle)" }}
              onClick={() => navigatePeriod(1)}
            >
              <ChevronRight size={13} />
            </button>
            <span className="text-[12.5px] font-medium ml-1.5 capitalize" style={{ color: "var(--text-secondary)" }}>
              {anchorDate.toLocaleDateString(getLocaleBcp47(), { month: "long", year: "numeric" })}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11.5px]">
          <div
            className="flex items-center p-0.5 rounded-lg"
            style={{ background: "var(--glass-surface)", border: "1px solid var(--border-subtle)" }}
          >
            {(["day", "week", "month"] as CalendarViewMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setViewMode(m)}
                className="px-2.5 py-1 rounded-md capitalize text-[11px] font-medium cursor-pointer transition-colors"
                style={{
                  background: viewMode === m ? "var(--glass-active)" : "transparent",
                  color: viewMode === m ? "var(--text-primary)" : "var(--text-muted)",
                }}
              >
                {tx(m)}
              </button>
            ))}
          </div>

          <select
            className="studio-input !py-1 !text-[11px]"
            value={statusBucket}
            onChange={(e) => setStatusBucket(e.target.value as CalendarStatusBucket)}
          >
            <option value="all" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("All Statuses")}</option>
            <option value="upcoming" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Upcoming")}</option>
            <option value="published" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Published")}</option>
            <option value="failed" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Failed")}</option>
            <option value="draft" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Draft")}</option>
          </select>

          <select
            className="studio-input !py-1 !text-[11px]"
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value as "all" | SocialPlatform)}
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
            className="studio-btn !p-1.5"
            style={{ borderColor: "var(--border-subtle)" }}
            onClick={() => void refreshCalendar()}
          >
            <RefreshCw size={12} />
          </button>
        </div>
      </section>

      {/* Clickable Status Summary Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {(
          [
            { id: "upcoming", label: "Próximas", count: bucketCounts.upcoming, dot: "#fbbf24" },
            { id: "published", label: "Publicadas", count: bucketCounts.published, dot: "#34d399" },
            { id: "failed", label: "Fallidas", count: bucketCounts.failed, dot: "#f87171" },
            { id: "draft", label: "Borradores", count: bucketCounts.draft, dot: "#94a3b8" },
          ] as const
        ).map((item) => {
          const active = statusBucket === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setStatusBucket((prev) => (prev === item.id ? "all" : item.id))}
              className="studio-kpi-card text-left cursor-pointer transition-colors"
              style={{
                borderColor: active ? "var(--accent-primary)" : undefined,
                background: active ? "var(--glass-active)" : undefined,
              }}
            >
              <span className="flex items-center justify-between text-[11px]" style={{ color: "var(--text-muted)" }}>
                <span>{tx(item.label)}</span>
                <span className="w-2 h-2 rounded-full" style={{ background: item.dot }} />
              </span>
              <div className="text-[22px] font-semibold font-mono-code tabular-nums tracking-tight">
                {item.count}
              </div>
            </button>
          );
        })}
      </section>

      {/* Bulk Reschedule Bar (when posts selected) */}
      {selectedPostIds.length > 0 && (
        <div
          className="studio-panel px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[11.5px]"
          style={{ borderColor: "var(--accent-teal)" }}
        >
          <span>
            <strong>{selectedPostIds.length}</strong> {tx("post(s) selected for bulk rescheduling")}{" "}</span>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1.5 text-[11px]">
              {tx("Shift hours:")}{" "}<input
                type="number"
                className="studio-input !py-0.5 !w-20 font-mono-code"
                value={bulkShiftHours}
                onChange={(e) => setBulkShiftHours(Number(e.target.value) || 0)}
              />
            </label>
            <button type="button" className="studio-btn studio-btn-accent !py-1 !px-2.5 !text-[11px]" onClick={() => void handleBulkReschedule()}>
              <ArrowRightLeft size={11} /> {tx("Bulk Reschedule")}{" "}</button>
            <button type="button" className="studio-btn !py-1 !px-2 !text-[10.5px]" onClick={() => setSelectedPostIds([])}>
              {tx("Clear")}{" "}</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 min-h-0">
        {/* Main Calendar Grid */}
        <div className="lg:col-span-9 studio-panel p-3 flex flex-col gap-2">
          {viewMode === "day" ? (
            <div className="flex flex-col gap-1.5 max-h-[520px] overflow-y-auto pr-1">
              {[0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22].map((hour) => {
                const day = visibleDays[0]!;
                const dateKey = toLocalDateKey(day);
                const slotKey = `${dateKey}-${hour}`;
                const hourPosts = (postsByDateKey.get(dateKey) ?? []).filter((p) => {
                  const h = p.scheduledAt ? new Date(p.scheduledAt).getHours() : 12;
                  return h >= hour && h < hour + 2;
                });
                return (
                  <div
                    key={hour}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverKey(slotKey);
                    }}
                    onDragLeave={() => setDragOverKey(null)}
                    onDrop={(e) => void handleDropOnDate(e, day, hour)}
                    className="rounded-xl p-2.5 flex items-start gap-3 transition-all"
                    style={{
                      background: dragOverKey === slotKey ? "var(--glass-active)" : "var(--glass-hover)",
                      border: `1px dashed ${dragOverKey === slotKey ? "var(--accent-teal)" : "var(--border-subtle)"}`,
                    }}
                  >
                    <span className="font-mono-code text-[11px] w-14 shrink-0 pt-0.5" style={{ color: "var(--text-muted)" }}>
                      {String(hour).padStart(2, "0")}:00
                    </span>
                    <div className="flex flex-wrap gap-2 flex-1 min-h-[34px]">
                      {hourPosts.length === 0 ? (
                        <span className="text-[10px] self-center" style={{ color: "var(--text-muted)" }}>
                          {tx("Drop a post or completed project here")}{" "}</span>
                      ) : (
                        hourPosts.map((p) => (
                          <CalendarPostCard
                            key={p.id}
                            post={p}
                            selected={selectedPostIds.includes(p.id)}
                            statusDot={statusColor(p.status)}
                            onToggleSelect={() =>
                              setSelectedPostIds((prev) =>
                                prev.includes(p.id) ? prev.filter((x) => x !== p.id) : [...prev, p.id],
                              )
                            }
                            onInspect={() => setInspectedPost(p)}
                          />
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="overflow-x-auto pb-1">
              <div className={`grid grid-cols-7 gap-1.5 min-w-[680px] ${viewMode === "week" ? "min-h-[380px]" : ""}`}>
                {WEEKDAYS.map((w) => (
                  <div key={w} className="text-[10px] font-semibold uppercase px-1.5 pb-1" style={{ color: "var(--text-muted)" }}>
                    {tx(w)}
                  </div>
                ))}
                {visibleDays.map((day) => {
                  const key = toLocalDateKey(day);
                  const isToday = key === toLocalDateKey(new Date());
                  const isOutsideMonth = viewMode === "month" && day.getMonth() !== anchorDate.getMonth();
                  const dayPosts = postsByDateKey.get(key) ?? [];
                  return (
                    <div
                      key={key}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverKey(key);
                      }}
                      onDragLeave={() => setDragOverKey(null)}
                      onDrop={(e) => void handleDropOnDate(e, day)}
                      className={`rounded-xl p-1.5 flex flex-col gap-1 transition-all ${
                        viewMode === "week" ? "min-h-[260px]" : "min-h-[96px]"
                      } ${isOutsideMonth ? "opacity-45" : ""}`}
                      style={{
                        background: dragOverKey === key ? "var(--glass-active)" : "rgba(0,0,0,0.22)",
                        border: `1px solid ${
                          dragOverKey === key
                            ? "var(--accent-teal)"
                            : isToday
                              ? "var(--accent-primary)"
                              : "var(--border-subtle)"
                        }`,
                      }}
                    >
                      <div className="flex items-center justify-between text-[10px] px-0.5">
                        <span
                          className={`font-mono-code tabular-nums font-semibold ${
                            isToday ? "w-5 h-5 rounded-full inline-flex items-center justify-center text-[9.5px]" : "px-0.5"
                          }`}
                          style={
                            isToday
                              ? { background: "var(--accent-primary)", color: "var(--accent-ink)" }
                              : { color: "var(--text-secondary)" }
                          }
                        >
                          {day.getDate()}
                        </span>
                        {dayPosts.length > 0 && (
                          <span className="text-[9px] font-mono-code tabular-nums" style={{ color: "var(--text-muted)" }}>
                            {dayPosts.length}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col gap-1 overflow-y-auto">
                        {dayPosts.map((p) => (
                          <CalendarPostCard
                            key={p.id}
                            post={p}
                            compact={viewMode === "month"}
                            selected={selectedPostIds.includes(p.id)}
                            statusDot={statusColor(p.status)}
                            onToggleSelect={() =>
                              setSelectedPostIds((prev) =>
                                prev.includes(p.id) ? prev.filter((x) => x !== p.id) : [...prev, p.id],
                              )
                            }
                            onInspect={() => setInspectedPost(p)}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Content Batching Drag Tray */}
          <div className="pt-2.5 border-t border-white/10 flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[10.5px] font-semibold" style={{ color: "var(--text-secondary)" }}>
                {tx("Content Batching Tray — Drag any project onto a calendar day to schedule:")}
              </span>
              {accounts.length > 0 && (
                <label className="flex items-center gap-1.5 text-[10px]" style={{ color: "var(--text-muted)" }}>
                  <span>{tx("Cuenta destino:")}</span>
                  <select
                    value={dropAccountId}
                    onChange={(e) => setDropAccountId(e.target.value)}
                    className="studio-input !py-0.5 !px-2 !text-[10.5px]"
                  >
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id} style={{ background: "#14161c", color: "#f3f4f6" }}>
                        {acc.displayName} ({tx(acc.capabilities.shortLabel)})
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {unscheduledBatch.map((proj) => {
                const activeBatch = proj.id === selectedBatchProjectId;
                return (
                  <div
                    key={proj.id}
                    draggable
                    onClick={() => setSelectedBatchProjectId(proj.id)}
                    onDragStart={(e) => {
                      setSelectedBatchProjectId(proj.id);
                      e.dataTransfer.setData("application/x-storia-project", proj.id);
                    }}
                    className="px-2.5 py-1 rounded-lg text-[10.5px] flex items-center gap-1.5 cursor-grab active:cursor-grabbing transition-colors"
                    style={{
                      background: activeBatch ? "var(--glass-active)" : "var(--glass-hover)",
                      border: `1px solid ${activeBatch ? "var(--accent-primary)" : "var(--border-subtle)"}`,
                    }}
                  >
                    <GripVertical size={10} style={{ color: "var(--text-muted)" }} />
                    <span className="font-medium">{proj.name}</span>
                    <span className="font-mono-code tabular-nums text-[9.5px]" style={{ color: "var(--text-muted)" }}>
                      {proj.durationSec}s
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: AI Smart Scheduler Suggestions */}
        <div className="lg:col-span-3 studio-panel p-3.5 flex flex-col gap-2.5">
          <div className="text-[12.5px] font-semibold flex items-center gap-1.5">
            <Sparkles size={14} style={{ color: "var(--accent-gold)" }} />
            {tx("Smart Scheduler AI")}{" "}</div>

          {bestSlotSummary && (
            <div
              className="rounded-xl p-2.5 flex flex-col gap-1 text-[11px]"
              style={{ background: "rgba(52,211,153,0.10)", border: "1px solid rgba(52,211,153,0.3)" }}
            >
              <div className="text-[10px] uppercase font-mono-code text-emerald-300">{tx("Top Recommendation")}</div>
              <div>
                {tx("Best Platform:")}{" "}
                <strong>{tx(PLATFORM_CAPABILITIES[bestSlotSummary.bestPlatform].label)}</strong>
              </div>
              <div>
                {tx("Best Window:")}{" "}
                <strong>
                  {tx(WEEKDAYS[bestSlotSummary.bestDayOfWeek] ?? "")} · {String(bestSlotSummary.bestHourLocal).padStart(2, "0")}:00
                </strong>
              </div>
            </div>
          )}

          <div className="text-[10.5px] font-medium" style={{ color: "var(--text-muted)" }}>
            {tx("Suggested High-Engagement Slots")}{" "}</div>

          <div className="flex flex-col gap-1.5 overflow-y-auto max-h-[380px] pr-1">
            {smartSlots.slice(0, 8).map((slot, idx) => {
              const caps = PLATFORM_CAPABILITIES[slot.platform];
              const dt = new Date(slot.recommendedIsoUtc);
              const slotKey = `${slot.recommendedIsoUtc}-${idx}`;
              const isScheduling = schedulingSlotKey === slotKey;
              return (
                <div
                  key={slotKey}
                  className="rounded-lg p-2.5 flex flex-col gap-1"
                  style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}
                >
                  <div className="flex items-center justify-between gap-1 text-[10.5px]">
                    <span className="font-semibold flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full" style={{ background: caps.accentColor }} />
                      {tx(caps.shortLabel)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono-code tabular-nums text-[10px] text-emerald-300">★ {slot.score}/100</span>
                      <button
                        type="button"
                        disabled={isScheduling || accounts.length === 0 || unscheduledBatch.length === 0}
                        onClick={() => void handleQuickScheduleSlot(slot.recommendedIsoUtc, slot.platform, slotKey)}
                        className="studio-btn !p-1 !text-[9.5px]"
                        title={tx("Programar proyecto seleccionado en este horario")}
                      >
                        <Plus size={10} />
                      </button>
                    </div>
                  </div>
                  <div className="text-[10px] font-mono-code tabular-nums" style={{ color: "var(--text-secondary)" }}>
                    <Clock size={9} className="inline mr-1" />
                    {dt.toLocaleDateString(getLocaleBcp47(), { weekday: "short", month: "short", day: "numeric" })}{" "}
                    {dt.toLocaleTimeString(getLocaleBcp47(), { hour: "2-digit", minute: "2-digit" })}
                  </div>
                  <div className="text-[9.5px] leading-snug" style={{ color: "var(--text-muted)" }}>
                    {slot.rationale[0]}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick Post Inspection Modal */}
      {inspectedPost && (() => {
        const caps = PLATFORM_CAPABILITIES[inspectedPost.platform];
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
            onClick={() => setInspectedPost(null)}
          >
            <div
              className="studio-panel max-w-md w-full p-5 flex flex-col gap-3.5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex flex-col gap-1">
                  <div className="flex items-center gap-2 text-[10.5px] font-mono-code">
                    <span className="w-2 h-2 rounded-full" style={{ background: caps.accentColor }} />
                    <span style={{ color: caps.accentColor }}>{tx(caps.label)}</span>
                    <span className="px-1.5 py-0.5 rounded bg-white/10 capitalize" style={{ color: statusColor(inspectedPost.status) }}>
                      {tx(inspectedPost.status)}
                    </span>
                  </div>
                  <h3 className="text-[15px] font-semibold leading-snug">
                    {inspectedPost.title || inspectedPost.projectName}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectedPost(null)}
                  className="studio-btn !p-1.5 shrink-0"
                  aria-label={tx("Cerrar")}
                >
                  <X size={13} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] rounded-xl p-3" style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}>
                <div>
                  <div className="text-[9.5px] uppercase font-mono-code" style={{ color: "var(--text-muted)" }}>{tx("Programado")}</div>
                  <div className="font-mono-code tabular-nums mt-0.5">
                    {inspectedPost.scheduledAt ? new Date(inspectedPost.scheduledAt).toLocaleString(getLocaleBcp47()) : tx("Draft")}
                  </div>
                </div>
                <div>
                  <div className="text-[9.5px] uppercase font-mono-code" style={{ color: "var(--text-muted)" }}>{tx("Account")}</div>
                  <div className="truncate mt-0.5">{inspectedPost.accountDisplayName || inspectedPost.accountId}</div>
                </div>
              </div>

              {inspectedPost.caption && (
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] uppercase font-mono-code" style={{ color: "var(--text-muted)" }}>{tx("Caption")}</span>
                  <p className="text-[11.5px] leading-relaxed whitespace-pre-wrap max-h-36 overflow-y-auto" style={{ color: "var(--text-secondary)" }}>
                    {inspectedPost.caption}
                  </p>
                </div>
              )}

              {inspectedPost.hashtags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {inspectedPost.hashtags.map((tag, i) => (
                    <span
                      key={`${tag}-${i}`}
                      className="text-[10px] font-mono-code px-2 py-0.5 rounded-full"
                      style={{ background: "rgba(255,255,255,0.06)", color: "var(--accent-teal)" }}
                    >
                      {tag.startsWith("#") ? tag : `#${tag}`}
                    </span>
                  ))}
                </div>
              )}

              {inspectedPost.externalUrl && (
                <div className="flex justify-end pt-1">
                  <a
                    href={inspectedPost.externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="studio-btn studio-btn-accent !py-1.5 !px-3 !text-[11px]"
                  >
                    <ExternalLink size={11} /> {tx("Abrir publicación")}
                  </a>
                </div>
              )}
            </div>
          </div>
        );
      })()}
    </main>
  );
};

const CalendarPostCard: React.FC<{
  post: ScheduledPostRecord;
  compact?: boolean;
  selected: boolean;
  statusDot: string;
  onToggleSelect: () => void;
  onInspect: () => void;
}> = ({ post, compact = false, selected, statusDot, onToggleSelect, onInspect }) => {
  useUiText();
  const caps = PLATFORM_CAPABILITIES[post.platform];
  const timeStr = post.scheduledAt
    ? new Date(post.scheduledAt).toLocaleTimeString(getLocaleBcp47(), { hour: "2-digit", minute: "2-digit" })
    : tx("Draft");
  return (
    <div
      draggable={post.status !== "published" && post.status !== "publishing"}
      onDragStart={(e) => {
        e.dataTransfer.setData("application/x-storia-post", post.id);
      }}
      onClick={onToggleSelect}
      className="group rounded-lg px-2 py-1 text-[10px] cursor-grab active:cursor-grabbing transition-all"
      style={{
        background: selected ? "var(--glass-active)" : "var(--glass-hover)",
        border: `1px solid ${selected ? "var(--accent-teal)" : `${caps.accentColor}44`}`,
      }}
      title={tx("{{v0}} · {{v1}} ({{v2}}) · Drag to reschedule", { v0: caps.label, v1: post.title, v2: post.status })}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="flex items-center gap-1 font-mono-code tabular-nums text-[9.5px]" style={{ color: caps.accentColor }}>
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: statusDot }} />
          {timeStr}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onInspect();
            }}
            className="opacity-60 group-hover:opacity-100 hover:text-white cursor-pointer transition-opacity"
            style={{ color: "var(--text-muted)" }}
            title={tx("Ver detalles")}
          >
            <Eye size={10} />
          </button>
          <span className="text-[8.5px] font-mono-code uppercase" style={{ color: "var(--text-muted)" }}>
            {caps.shortLabel.slice(0, 4)}
          </span>
        </div>
      </div>
      <div className={`font-medium truncate ${compact ? "text-[9.5px]" : "text-[10.5px] mt-0.5"}`}>
        {post.title || post.projectName}
      </div>
      {!compact && (
        <div className="flex items-center justify-between text-[9px] mt-0.5" style={{ color: "var(--text-muted)" }}>
          <span className="capitalize">{tx(post.status)}</span>
          <span>P{post.priority}</span>
        </div>
      )}
    </div>
  );
};
