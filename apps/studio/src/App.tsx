import React, { useEffect } from "react";
import { AiAgentHud } from "./components/AiAgentHud";
import { WorkspaceShell } from "./components/AppNavigationRail";
import { AppSettingsModal } from "./components/AppSettingsModal";
import { BrandKitsModal } from "./components/BrandKitsModal";
import { CommandPaletteModal } from "./components/CommandPaletteModal";
import { ExportModal } from "./components/ExportModal";
import { HomeDashboard } from "./components/HomeDashboard";
import { Inspector } from "./components/Inspector";
import { LeftSidebar } from "./components/LeftSidebar";
import { MobileStudioLayout } from "./components/MobileStudioLayout";
import { OnboardingWizard } from "./components/OnboardingWizard";
import { AccountsCenterView } from "./components/publisher/AccountsCenterView";
import { AnalyticsDashboardView } from "./components/publisher/AnalyticsDashboardView";
import { ContentCalendarView } from "./components/publisher/ContentCalendarView";
import { PublisherWorkspace } from "./components/publisher/PublisherWorkspace";
import { AiHubView, AssetsWorkspaceHub } from "./components/publisher/WorkspaceHubs";
import { RemoteUnlockModal } from "./components/RemoteUnlockModal";
import { ThumbnailModal } from "./components/ThumbnailModal";
import { UpdateBanner } from "./components/UpdateBanner";
import { ReplaceResourceModal } from "./components/ReplaceResourceModal";
import { StylesOverviewView } from "./components/StylesOverviewView";
import { SvgCodeEditorDrawer } from "./components/SvgCodeEditorDrawer";
import { Timeline } from "./components/Timeline";
import { TopBar } from "./components/TopBar";
import { Viewport } from "./components/Viewport";
import { useDeviceLayout } from "./hooks/useDeviceLayout";
import { setRemoteAuthRequiredListener } from "./lib/api";
import { ensureBundledFontsLoaded, ensureGoogleFontLoaded, loadLocalFontAsset } from "./lib/fonts";
import { matchesShortcutCombo } from "./lib/shortcuts";
import { useStudioStore } from "./store/useStudioStore";
import { tx, useUiText } from "./i18n";

export const App: React.FC = () => {
  useUiText();
  const layout = useDeviceLayout();
  const bootstrap = useStudioStore((s) => s.bootstrap);
  const project = useStudioStore((s) => s.project);
  const activeView = useStudioStore((s) => s.activeView);
  const lastError = useStudioStore((s) => s.lastError);
  const busyNotice = useStudioStore((s) => s.busyNotice);
  const clearError = useStudioStore((s) => s.clearError);
  const togglePlay = useStudioStore((s) => s.togglePlay);
  const stepFrames = useStudioStore((s) => s.stepFrames);
  const saveProjectNow = useStudioStore((s) => s.saveProjectNow);
  const setExportModalOpen = useStudioStore((s) => s.setExportModalOpen);
  const setCommandPaletteOpen = useStudioStore((s) => s.setCommandPaletteOpen);
  const setBrandKitsModalOpen = useStudioStore((s) => s.setBrandKitsModalOpen);
  const setThumbnailModalOpen = useStudioStore((s) => s.setThumbnailModalOpen);
  const splitAudioClipAtPlayhead = useStudioStore((s) => s.splitAudioClipAtPlayhead);
  const toggleSnap = useStudioStore((s) => s.toggleSnap);
  const customShortcuts = useStudioStore((s) => s.appSettings.customShortcuts);
  const selectedSceneId = useStudioStore((s) => s.selectedSceneId);
  const selectedLayerId = useStudioStore((s) => s.selectedLayerId);
  const selectLayer = useStudioStore((s) => s.selectLayer);
  const dispatchOps = useStudioStore((s) => s.dispatchOps);
  const undo = useStudioStore((s) => s.undo);
  const redo = useStudioStore((s) => s.redo);
  const beginHistoryBatch = useStudioStore((s) => s.beginHistoryBatch);
  const endHistoryBatch = useStudioStore((s) => s.endHistoryBatch);
  const setRemoteAuthRequired = useStudioStore((s) => s.setRemoteAuthRequired);

  useEffect(() => {
    setRemoteAuthRequiredListener((message) => {
      setRemoteAuthRequired(true, message ?? null);
    });
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get("remote_auth") === "invalid") {
        setRemoteAuthRequired(
          true,
          tx("El enlace de acceso móvil expiró o fue revocado. Copia el nuevo enlace desde tu PC en Ajustes › Conexión Remota."),
        );
        url.searchParams.delete("remote_auth");
        window.history.replaceState({}, "", url.pathname + url.search + url.hash);
      }
    } catch {
      // Ignore URL parse errors
    }
    void bootstrap();
    void ensureBundledFontsLoaded();
    ensureGoogleFontLoaded("Figtree");
    ensureGoogleFontLoaded("Inter");
    ensureGoogleFontLoaded("JetBrains Mono");
    return () => {
      setRemoteAuthRequiredListener(null);
    };
  }, [bootstrap, setRemoteAuthRequired]);

  // Keep subtitle & uploaded local font assets registered in document.fonts
  useEffect(() => {
    if (project.subtitles.style.fontSource === "google") {
      ensureGoogleFontLoaded(project.subtitles.style.fontFamily);
    }
    for (const a of project.assets) {
      if (a.kind === "font") {
        void loadLocalFontAsset(a.name, a.src);
      }
    }
  }, [project.subtitles.style.fontFamily, project.subtitles.style.fontSource, project.assets]);

  // Global customizable NLE keyboard shortcuts (Ctrl+K, Space, Arrows, Undo/Redo, Split, Snap, Brand Kits, Thumbnail, Delete)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (matchesShortcutCombo(e, customShortcuts.commandPalette)) {
        e.preventDefault();
        setCommandPaletteOpen(!useStudioStore.getState().commandPaletteOpen);
        return;
      }
      if (matchesShortcutCombo(e, customShortcuts.save)) {
        e.preventDefault();
        if (activeView === "editor") void saveProjectNow();
        return;
      }
      if (matchesShortcutCombo(e, customShortcuts.export)) {
        e.preventDefault();
        if (activeView === "editor") setExportModalOpen(true);
        return;
      }
      if (matchesShortcutCombo(e, customShortcuts.openBrandKits)) {
        e.preventDefault();
        if (activeView === "editor") setBrandKitsModalOpen(true);
        return;
      }
      if (matchesShortcutCombo(e, customShortcuts.openThumbnail)) {
        e.preventDefault();
        if (activeView === "editor") setThumbnailModalOpen(true);
        return;
      }
      if (activeView !== "editor") return;

      const target = e.target as HTMLElement | null;
      const isTextInput =
        target &&
        (target.tagName === "TEXTAREA" ||
          target.isContentEditable ||
          (target.tagName === "INPUT" &&
            !["range", "checkbox", "radio", "color", "button", "submit"].includes(
              (target as HTMLInputElement).type?.toLowerCase() ?? "text",
            )));

      // Undo / Redo work globally across sliders, selects, checkboxes & panels
      if (!isTextInput && matchesShortcutCombo(e, customShortcuts.redo)) {
        e.preventDefault();
        redo();
        return;
      }
      if (!isTextInput && matchesShortcutCombo(e, customShortcuts.undo)) {
        e.preventDefault();
        undo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && !isTextInput && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
        return;
      }

      const isEditing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (isEditing) return;

      if (matchesShortcutCombo(e, customShortcuts.playPause)) {
        e.preventDefault();
        togglePlay();
      } else if (matchesShortcutCombo(e, customShortcuts.stepBack, { ignoreShift: true })) {
        e.preventDefault();
        stepFrames(e.shiftKey ? -5 : -1);
      } else if (matchesShortcutCombo(e, customShortcuts.stepForward, { ignoreShift: true })) {
        e.preventDefault();
        stepFrames(e.shiftKey ? 5 : 1);
      } else if (matchesShortcutCombo(e, customShortcuts.splitClip)) {
        e.preventDefault();
        splitAudioClipAtPlayhead();
      } else if (matchesShortcutCombo(e, customShortcuts.toggleSnap)) {
        e.preventDefault();
        toggleSnap();
      } else if (matchesShortcutCombo(e, customShortcuts.deleteLayer) && selectedSceneId && selectedLayerId) {
        const scene = project.scenes.find((s) => s.id === selectedSceneId);
        const layer = scene?.layers.find((l) => l.id === selectedLayerId);
        if (layer && layer.type !== "background" && !layer.locked) {
          e.preventDefault();
          dispatchOps([{ op: "layer.remove", sceneId: selectedSceneId, layerId: selectedLayerId }]);
          selectLayer(null);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    activeView,
    customShortcuts,
    togglePlay,
    stepFrames,
    saveProjectNow,
    setExportModalOpen,
    setCommandPaletteOpen,
    setBrandKitsModalOpen,
    setThumbnailModalOpen,
    splitAudioClipAtPlayhead,
    toggleSnap,
    selectedSceneId,
    selectedLayerId,
    project.scenes,
    dispatchOps,
    selectLayer,
    undo,
    redo,
  ]);

  // Collapse continuous slider drags (<input type="range">) into ONE atomic Undo/Redo step globally
  useEffect(() => {
    let rangeBatchOpen = false;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target instanceof HTMLInputElement && target.type === "range" && !rangeBatchOpen) {
        rangeBatchOpen = true;
        beginHistoryBatch();
      }
    };
    const closeBatch = () => {
      if (!rangeBatchOpen) return;
      rangeBatchOpen = false;
      endHistoryBatch();
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("pointerup", closeBatch, true);
    window.addEventListener("pointercancel", closeBatch, true);
    return () => {
      if (rangeBatchOpen) endHistoryBatch();
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("pointerup", closeBatch, true);
      window.removeEventListener("pointercancel", closeBatch, true);
    };
  }, [beginHistoryBatch, endHistoryBatch]);

  // Keep every <input type="range"> CSS `--range-pct` synchronized for crisp live fill tracks
  useEffect(() => {
    const syncRange = (el: HTMLInputElement) => {
      const min = el.min !== "" ? Number(el.min) : 0;
      const max = el.max !== "" ? Number(el.max) : 100;
      const val = Number(el.value);
      const pct = max > min && Number.isFinite(val) ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 0;
      el.style.setProperty("--range-pct", `${pct.toFixed(2)}%`);
    };

    const syncAll = (root: ParentNode = document) => {
      root.querySelectorAll<HTMLInputElement>('input[type="range"]').forEach(syncRange);
    };

    let rafId: number | null = null;
    const scheduleSyncAll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        syncAll();
      });
    };

    syncAll();

    const onInputEvent = (e: Event) => {
      const target = e.target;
      if (target instanceof HTMLInputElement && target.type === "range") {
        syncRange(target);
      } else {
        scheduleSyncAll();
      }
    };

    const observer = new MutationObserver((records) => {
      for (const rec of records) {
        if (rec.type === "attributes" && rec.target instanceof HTMLInputElement && rec.target.type === "range") {
          syncRange(rec.target);
        } else if (rec.type === "childList" && rec.addedNodes.length > 0) {
          scheduleSyncAll();
          break;
        }
      }
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["value", "min", "max"],
    });

    window.addEventListener("input", onInputEvent, true);
    window.addEventListener("change", onInputEvent, true);
    window.addEventListener("click", scheduleSyncAll, true);
    window.addEventListener("keyup", scheduleSyncAll, true);

    return () => {
      observer.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("input", onInputEvent, true);
      window.removeEventListener("change", onInputEvent, true);
      window.removeEventListener("click", scheduleSyncAll, true);
      window.removeEventListener("keyup", scheduleSyncAll, true);
    };
  }, []);

  const isEditorView = activeView === "editor";

  return (
    <div
      className={`h-[100dvh] w-screen flex flex-col overflow-hidden ${
        isEditorView
          ? layout.isMobileOrTablet
            ? "p-1.5 gap-1.5 pt-safe px-safe"
            : "p-2.5 gap-2.5"
          : ""
      }`}
      style={{ background: "var(--bg-canvas)" }}
    >
      {busyNotice && (
        <div
          className={`px-3 py-1.5 text-[11px] flex items-center justify-between shrink-0 ${
            isEditorView ? "rounded-xl" : "border-b"
          }`}
          style={{
            background: "rgba(76, 230, 200, 0.14)",
            borderColor: "rgba(76, 230, 200, 0.35)",
            borderWidth: isEditorView ? 1 : undefined,
            color: "var(--accent-teal)",
          }}
        >
          <span className="truncate">{tx(busyNotice)}</span>
        </div>
      )}

      {lastError && (
        <div
          className={`px-3 py-1.5 text-[11px] flex items-center justify-between gap-2 shrink-0 ${
            isEditorView ? "rounded-xl" : "border-b"
          }`}
          style={{
            background: "rgba(255, 100, 112, 0.14)",
            borderColor: "rgba(255, 100, 112, 0.38)",
            borderWidth: isEditorView ? 1 : undefined,
            color: "var(--text-primary)",
          }}
        >
          <span className="truncate">{tx(lastError)}</span>
          <button className="studio-btn !py-0.5 !px-2 !text-[10px] shrink-0" onClick={clearError}>
            {tx("Cerrar")}{" "}</button>
        </div>
      )}

      {isEditorView ? (
        layout.isMobileOrTablet ? (
          <MobileStudioLayout layout={layout} />
        ) : (
          <>
            <TopBar />

            {/* Main Workspace: Left Sidebar | Live 60 FPS Viewport | Right Inspector */}
            <main className="flex-1 min-h-0 flex gap-2.5">
              <LeftSidebar />
              <Viewport />
              <Inspector />
            </main>

            {/* Bottom Multi-track Timeline */}
            <Timeline />
          </>
        )
      ) : (
        <WorkspaceShell>
          {activeView === "home" ? (
            <HomeDashboard />
          ) : activeView === "styles" ? (
            <StylesOverviewView />
          ) : activeView === "assets" ? (
            <AssetsWorkspaceHub />
          ) : activeView === "ai" ? (
            <AiHubView />
          ) : activeView === "publisher" ? (
            <PublisherWorkspace />
          ) : activeView === "calendar" ? (
            <ContentCalendarView />
          ) : activeView === "analytics" ? (
            <AnalyticsDashboardView />
          ) : (
            <AccountsCenterView />
          )}
        </WorkspaceShell>
      )}

      <ExportModal />
      <BrandKitsModal />
      <ThumbnailModal />
      <CommandPaletteModal />
      <AiAgentHud />
      <ReplaceResourceModal />
      <SvgCodeEditorDrawer />
      <AppSettingsModal />
      <OnboardingWizard />
      <UpdateBanner />
      <RemoteUnlockModal />
    </div>
  );
};
