import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  ArrowUpRight,
  BarChart3,
  Bot,
  Calendar,
  Clapperboard,
  FolderKanban,
  Layers,
  Monitor,
  Moon,
  Palette,
  Send,
  Settings,
  Smartphone,
  Sun,
  Users,
} from "lucide-react";
import { usePublisherStore } from "../store/usePublisherStore";
import { StudioView, useStudioStore } from "../store/useStudioStore";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ProjectCoverPreview } from "./ProjectCoverPreview";
import { tx, useUiText } from "../i18n";

const FALLBACK_BRAND_ICON_DATA_URI =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#131416"/><polygon points="22,18 46,32 22,46" fill="#f4f5f6"/><circle cx="18" cy="32" r="4" fill="#e9942f"/></svg>',
  );

interface NavItem {
  id: Exclude<StudioView, "editor">;
  label: string;
  shortLabel: string;
  group: "studio" | "distribution";
  icon: React.ReactNode;
}

const WORKSPACE_NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Projects", shortLabel: "Projects", group: "studio", icon: <FolderKanban size={15} /> },
  { id: "styles", label: "Styles", shortLabel: "Styles", group: "studio", icon: <Palette size={15} /> },
  { id: "assets", label: "Assets", shortLabel: "Assets", group: "studio", icon: <Layers size={15} /> },
  { id: "ai", label: "AI & MCP", shortLabel: "AI", group: "studio", icon: <Bot size={15} /> },
  { id: "publisher", label: "Publisher", shortLabel: "Publish", group: "distribution", icon: <Send size={15} /> },
  { id: "calendar", label: "Calendar", shortLabel: "Calendar", group: "distribution", icon: <Calendar size={15} /> },
  { id: "analytics", label: "Analytics", shortLabel: "Stats", group: "distribution", icon: <BarChart3 size={15} /> },
  { id: "accounts", label: "Accounts", shortLabel: "Accounts", group: "distribution", icon: <Users size={15} /> },
];

const STUDIO_ITEMS = WORKSPACE_NAV_ITEMS.filter((i) => i.group === "studio");
const DISTRIBUTION_ITEMS = WORKSPACE_NAV_ITEMS.filter((i) => i.group === "distribution");

export interface WorkspaceShellProps {
  children: React.ReactNode;
}

/**
 * Minimalist unified workspace shell for all non-editor views
 * (Projects, Assets, AI & MCP, Publisher, Calendar, Analytics, Accounts).
 * Never mounted when the full-screen Editor is open.
 */
export const WorkspaceShell: React.FC<WorkspaceShellProps> = ({ children }) => {
  useUiText();
  const { t } = useTranslation();

  const activeView = useStudioStore((s) => s.activeView);
  const currentProject = useStudioStore((s) => s.project);
  const projectsList = useStudioStore((s) => s.projectsList);
  const theme = useStudioStore((s) => s.theme);
  const uiLayoutMode = useStudioStore((s) => s.uiLayoutMode);

  const setActiveView = useStudioStore((s) => s.setActiveView);
  const setUiLayoutMode = useStudioStore((s) => s.setUiLayoutMode);
  const setSettingsModalOpen = useStudioStore((s) => s.setSettingsModalOpen);
  const toggleTheme = useStudioStore((s) => s.toggleTheme);

  const queueJobs = usePublisherStore((s) => s.queueJobs);
  const accounts = usePublisherStore((s) => s.accounts);
  const refreshQueue = usePublisherStore((s) => s.refreshQueue);
  const refreshAccounts = usePublisherStore((s) => s.refreshAccounts);

  useEffect(() => {
    void refreshQueue().catch(() => {});
    void refreshAccounts().catch(() => {});
  }, [refreshQueue, refreshAccounts]);

  const activeQueueCount = queueJobs.filter((j) =>
    ["pending", "scheduled", "publishing", "retrying"].includes(j.state),
  ).length;
  const failedCount = queueJobs.filter((j) => j.state === "failed").length;

  const currentProjectSummary = projectsList.find((p) => p.id === currentProject?.id);
  const activeNav = WORKSPACE_NAV_ITEMS.find((n) => n.id === activeView) ?? WORKSPACE_NAV_ITEMS[0]!;

  const cycleLayoutMode = () => {
    const next = uiLayoutMode === "auto" ? "mobile" : uiLayoutMode === "mobile" ? "desktop" : "auto";
    setUiLayoutMode(next);
  };

  const renderNavItem = (item: NavItem) => {
    const isActive = activeView === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => setActiveView(item.id)}
        aria-current={isActive ? "page" : undefined}
        className="group relative w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors duration-150 cursor-pointer"
        style={{
          background: isActive ? "var(--glass-active)" : "transparent",
          color: isActive ? "var(--text-primary)" : "var(--text-secondary)",
        }}
      >
        {isActive && (
          <span
            className="absolute left-0 top-1/2 -translate-y-1/2 w-[2.5px] h-4 rounded-r-full"
            style={{ background: "var(--accent-primary)" }}
          />
        )}
        <span
          className="shrink-0 transition-colors"
          style={{ color: isActive ? "var(--accent-primary)" : "var(--text-muted)" }}
        >
          {item.icon}
        </span>
        <span className="text-[12.5px] font-medium truncate flex-1">{tx(item.label)}</span>
        {item.id === "publisher" && (activeQueueCount > 0 || failedCount > 0) && (
          <span
            className="font-mono-code text-[9.5px] px-1.5 py-0.5 rounded-md tabular-nums"
            style={{
              background: failedCount > 0 ? "rgba(248,113,113,0.16)" : "var(--glass-hover)",
              color: failedCount > 0 ? "#fca5a5" : "var(--text-secondary)",
            }}
          >
            {failedCount > 0 ? `${failedCount}!` : activeQueueCount}
          </span>
        )}
        {item.id === "accounts" && accounts.length > 0 && (
          <span
            className="font-mono-code text-[9.5px] px-1.5 py-0.5 rounded-md tabular-nums"
            style={{ background: "var(--glass-hover)", color: "var(--text-muted)" }}
          >
            {accounts.length}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="flex-1 min-h-0 flex overflow-hidden">
      {/* Desktop Flush Minimal Sidebar (hidden in Editor and below lg) */}
      <aside
        className="hidden lg:flex w-[224px] shrink-0 flex-col border-r select-none"
        style={{
          background: "var(--bg-sidebar)",
          borderColor: "var(--border-subtle)",
        }}
        aria-label={tx("Storia Studio Sections")}
      >
        {/* Single Brand Mark */}
        <div
          className="h-14 px-4 flex items-center gap-2.5 shrink-0 border-b"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <button
            type="button"
            onClick={() => setActiveView("home")}
            className="flex items-center gap-2.5 min-w-0 cursor-pointer text-left"
          >
            <img
              src="./favicon.svg"
              alt="Storia Studio"
              onError={(e) => {
                const img = e.currentTarget;
                if (img.dataset.fallbackApplied !== "1") {
                  img.dataset.fallbackApplied = "1";
                  img.src = FALLBACK_BRAND_ICON_DATA_URI;
                }
              }}
              className="w-7 h-7 rounded-lg shrink-0 shadow-sm border border-white/10"
            />
            <span className="text-[14px] font-semibold tracking-tight truncate">Storia Studio</span>
          </button>
        </div>

        {/* Minimalist Grouped Navigation */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-4 flex flex-col gap-5">
          <div className="flex flex-col gap-0.5">
            <div
              className="px-2.5 pb-1.5 text-[10px] font-medium tracking-wider uppercase"
              style={{ color: "var(--text-muted)" }}
            >
              {tx("Studio")}
            </div>
            {STUDIO_ITEMS.map(renderNavItem)}
          </div>

          <div className="flex flex-col gap-0.5">
            <div
              className="px-2.5 pb-1.5 text-[10px] font-medium tracking-wider uppercase"
              style={{ color: "var(--text-muted)" }}
            >
              {tx("Distribution")}
            </div>
            {DISTRIBUTION_ITEMS.map(renderNavItem)}
          </div>
        </nav>

        {/* Bottom Active Project → Full-Screen Editor Shortcut */}
        {currentProject && (
          <div className="p-2.5 border-t shrink-0" style={{ borderColor: "var(--border-subtle)" }}>
            <button
              type="button"
              onClick={() => setActiveView("editor")}
              className="group w-full rounded-xl p-2 flex items-center gap-2.5 text-left transition-colors hover:bg-white/[0.04] cursor-pointer"
              style={{
                background: "var(--glass-surface)",
                border: "1px solid var(--border-subtle)",
              }}
              title={tx("Open in Editor")}
            >
              <ProjectCoverPreview
                project={{
                  id: currentProject.id,
                  name: currentProject.name,
                  aspectRatio: currentProject.canvas.aspectRatio,
                  preview: currentProjectSummary?.preview,
                }}
                size="mini"
                className="w-9 h-9 ring-1 ring-white/10"
              />
              <div className="min-w-0 flex-1">
                <div className="text-[11.5px] font-medium truncate">{currentProject.name}</div>
                <div className="text-[10px] flex items-center gap-1" style={{ color: "var(--text-muted)" }}>
                  <Clapperboard size={9.5} />
                  <span className="truncate">{tx("Open Editor")}</span>
                </div>
              </div>
              <ArrowUpRight
                size={13}
                className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                style={{ color: "var(--accent-primary)" }}
              />
            </button>
          </div>
        )}
      </aside>

      {/* Main Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        {/* Single Clean Top Utility Bar (Zero Logo or Settings Duplication) */}
        <header
          className="h-14 px-4 sm:px-7 flex items-center justify-between gap-3 shrink-0 border-b"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          {/* Left: Brand on mobile/tablet (<lg), calm section breadcrumb on desktop */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setActiveView("home")}
              className="flex lg:hidden items-center gap-2 shrink-0 cursor-pointer"
            >
              <img
                src="./favicon.svg"
                alt="Storia Studio"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (img.dataset.fallbackApplied !== "1") {
                    img.dataset.fallbackApplied = "1";
                    img.src = FALLBACK_BRAND_ICON_DATA_URI;
                  }
                }}
                className="w-7 h-7 rounded-lg shrink-0 shadow-sm border border-white/10"
              />
              <span className="text-[14px] font-semibold tracking-tight">Storia Studio</span>
            </button>

            <div className="hidden lg:flex items-center gap-2 text-[12.5px] min-w-0">
              <span style={{ color: "var(--text-muted)" }}>
                {activeNav.group === "studio" ? tx("Studio") : tx("Distribution")}
              </span>
              <span style={{ color: "var(--border-strong)" }}>/</span>
              <span className="font-medium truncate" style={{ color: "var(--text-primary)" }}>
                {tx(activeNav.label)}
              </span>
            </div>
          </div>

          {/* Right: Single Global Utility Cluster */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            {currentProject && (
              <button
                type="button"
                className="flex lg:hidden studio-btn !px-2.5 !py-1.5 !text-[11px] min-w-0"
                onClick={() => setActiveView("editor")}
                title={tx("Open Editor")}
              >
                <Clapperboard size={12} style={{ color: "var(--accent-primary)" }} />
                <span className="max-w-[100px] truncate">{currentProject.name}</span>
              </button>
            )}
            <LanguageSwitcher compact />
            <button
              type="button"
              className={`studio-btn !px-2 !py-1.5 !text-[11px] shrink-0 ${uiLayoutMode !== "auto" ? "studio-btn-active" : ""}`}
              onClick={cycleLayoutMode}
              title={`${t("common.auto")} / ${t("common.mobile")} / ${t("common.desktop")}`}
            >
              {uiLayoutMode === "mobile" ? <Smartphone size={13} /> : <Monitor size={13} />}
              <span className="hidden sm:inline">
                {uiLayoutMode === "auto"
                  ? t("common.auto")
                  : uiLayoutMode === "mobile"
                    ? t("common.mobile")
                    : t("common.desktop")}
              </span>
            </button>
            <button
              type="button"
              className="studio-btn !p-2 shrink-0"
              onClick={toggleTheme}
              title={t("topbar.toggleTheme")}
            >
              {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
            </button>
            <button
              type="button"
              className="studio-btn !p-2 shrink-0"
              onClick={() => setSettingsModalOpen(true)}
              title={t("common.settings")}
            >
              <Settings size={14} />
            </button>
          </div>
        </header>

        {/* Mobile / Tablet Compact Section Tabs (<lg) */}
        <nav
          className="flex lg:hidden items-center gap-1 px-3 py-2 border-b overflow-x-auto no-scrollbar shrink-0"
          style={{ borderColor: "var(--border-subtle)" }}
          aria-label={tx("Storia Studio Sections")}
        >
          {WORKSPACE_NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                style={{
                  background: isActive ? "var(--glass-active)" : "transparent",
                  color: isActive ? "var(--text-primary)" : "var(--text-secondary)",
                }}
              >
                <span style={{ color: isActive ? "var(--accent-primary)" : "var(--text-muted)" }}>
                  {item.icon}
                </span>
                <span>{tx(item.shortLabel)}</span>
              </button>
            );
          })}
        </nav>

        {/* Active Section Viewport */}
        <main className="flex-1 min-h-0 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
};
