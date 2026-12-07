import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useStore } from "zustand";
import {
  AudioLines,
  Captions,
  ChevronDown,
  Command,
  Copy,
  Download,
  FileJson,
  FolderOpen,
  Frame,
  Home,
  Image as ImageIcon,
  Layers,
  Magnet,
  Moon,
  Package,
  Palette,
  Plus,
  Redo2,
  Save,
  Send,
  Settings,
  Shapes,
  Shuffle,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
  Undo2,
  Upload,
  Volume2,
  Wifi,
  WifiOff,
} from "lucide-react";
import { type AspectRatio, type Fps, type ProjectWorkflowStatus, type ResolutionPreset } from "@storia/schema";
import { SHADER_PRESET_PLUGINS } from "@storia/renderer";
import { studioApi } from "../lib/api";
import { publisherApi } from "../lib/publisherApi";
import { useStudioStore } from "../store/useStudioStore";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { tx, useUiText } from "../i18n";

type MenuName = "file" | "edit" | "view" | "tools" | null;

function downloadJsonFile(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function downloadTextFile(filename: string, text: string): void {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function formatSrtTime(sec: number): string {
  const s = Math.max(0, sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = Math.floor(s % 60);
  const ms = Math.round((s - Math.floor(s)) * 1000);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
}

export const TopBar: React.FC = () => {
  useUiText();
  const { t } = useTranslation();
  const project = useStudioStore((s) => s.project);
  const projectsList = useStudioStore((s) => s.projectsList);
  const selectedSceneId = useStudioStore((s) => s.selectedSceneId);
  const selectedLayerId = useStudioStore((s) => s.selectedLayerId);
  const wsStatus = useStudioStore((s) => s.wsStatus);
  const isSaving = useStudioStore((s) => s.isSaving);
  const theme = useStudioStore((s) => s.theme);
  const showSafeZones = useStudioStore((s) => s.showSafeZones);
  const snapEnabled = useStudioStore((s) => s.snapEnabled);

  const loadProject = useStudioStore((s) => s.loadProject);
  const createNewProject = useStudioStore((s) => s.createNewProject);
  const saveProjectNow = useStudioStore((s) => s.saveProjectNow);
  const duplicateProjectById = useStudioStore((s) => s.duplicateProjectById);
  const importLegacyProject = useStudioStore((s) => s.importLegacyProject);
  const dispatchOps = useStudioStore((s) => s.dispatchOps);
  const selectLayer = useStudioStore((s) => s.selectLayer);
  const setActiveView = useStudioStore((s) => s.setActiveView);
  const setActiveLeftTab = useStudioStore((s) => s.setActiveLeftTab);
  const setUiLayoutMode = useStudioStore((s) => s.setUiLayoutMode);
  const setSettingsModalOpen = useStudioStore((s) => s.setSettingsModalOpen);
  const setBusyNotice = useStudioStore((s) => s.setBusyNotice);
  const toggleTheme = useStudioStore((s) => s.toggleTheme);
  const toggleSafeZones = useStudioStore((s) => s.toggleSafeZones);
  const toggleSnap = useStudioStore((s) => s.toggleSnap);
  const setExportModalOpen = useStudioStore((s) => s.setExportModalOpen);
  const setCommandPaletteOpen = useStudioStore((s) => s.setCommandPaletteOpen);
  const setBrandKitsModalOpen = useStudioStore((s) => s.setBrandKitsModalOpen);
  const setThumbnailModalOpen = useStudioStore((s) => s.setThumbnailModalOpen);
  const undo = useStudioStore((s) => s.undo);
  const redo = useStudioStore((s) => s.redo);
  const canUndo = useStore(useStudioStore.temporal, (t) => t.pastStates.length > 0);
  const canRedo = useStore(useStudioStore.temporal, (t) => t.futureStates.length > 0);

  const [openMenu, setOpenMenu] = useState<MenuName>(null);
  const importRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const close = () => setOpenMenu(null);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, []);

  const activeScene = project.scenes.find((s) => s.id === selectedSceneId) ?? project.scenes[0];

  const handleUndo = () => {
    undo();
    setOpenMenu(null);
  };
  const handleRedo = () => {
    redo();
    setOpenMenu(null);
  };

  const handleExportProjectJson = () => {
    downloadJsonFile(`${project.id}.storia.json`, project);
    setBusyNotice(tx("Proyecto exportado: {{v0}}.storia.json", { v0: project.id }));
    window.setTimeout(() => setBusyNotice(null), 2200);
    setOpenMenu(null);
  };

  const handleExportActiveSceneLayers = () => {
    if (!activeScene) return;
    downloadJsonFile(`${project.id}_${activeScene.id}_layers.json`, {
      projectId: project.id,
      sceneId: activeScene.id,
      sceneName: activeScene.name,
      exportedAt: new Date().toISOString(),
      layers: activeScene.layers,
    });
    setBusyNotice(tx("Capas de \"{{v0}}\" exportadas a JSON.", { v0: activeScene.name }));
    window.setTimeout(() => setBusyNotice(null), 2200);
    setOpenMenu(null);
  };

  const handleExportSrt = () => {
    const lines = project.subtitles.cues
      .map((c, idx) => `${idx + 1}\n${formatSrtTime(c.start)} --> ${formatSrtTime(c.end)}\n${c.text}\n`)
      .join("\n");
    downloadTextFile(`${project.id}.srt`, lines);
    setBusyNotice(tx("Subtítulos exportados: {{v0}}.srt", { v0: project.id }));
    window.setTimeout(() => setBusyNotice(null), 2200);
    setOpenMenu(null);
  };

  const handleImportManifestFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      if (file.name.toLowerCase().endsWith(".storia") || file.name.toLowerCase().endsWith(".tar.gz")) {
        const base64 = await new Promise<string>((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result ?? ""));
          r.onerror = () => reject(new Error("No se pudo leer el paquete .storia"));
          r.readAsDataURL(file);
        });
        const imported = await studioApi.importStoriaPackage({ base64 });
        await loadProject(imported.project.id, true);
        setBusyNotice(tx("Paquete .storia importado ({{v0}} assets).", { v0: imported.importedAssets }));
        window.setTimeout(() => setBusyNotice(null), 2800);
      } else {
        const parsed = JSON.parse(await file.text()) as Record<string, unknown>;
        await importLegacyProject(parsed);
      }
    } catch (err) {
      useStudioStore.setState({
        lastError: tx("Error importando proyecto: {{v0}}", { v0: err instanceof Error ? err.message : String(err) }),
      });
    } finally {
      if (importRef.current) importRef.current.value = "";
    }
  };

  const handleExportStoriaPackage = (asTemplate = false) => {
    const url = studioApi.getExportStoriaUrl(project.id, asTemplate);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${project.id}${asTemplate ? ".template" : ""}.storia`;
    a.click();
    setBusyNotice(asTemplate ? tx("Exportando plantilla compartible (.storia)…") : tx("Exportando paquete portable (.storia)…"));
    window.setTimeout(() => setBusyNotice(null), 2600);
    setOpenMenu(null);
  };

  const handleDuplicateSelectedLayer = () => {
    if (!activeScene || !selectedLayerId) return;
    const l = activeScene.layers.find((x) => x.id === selectedLayerId);
    if (!l) return;
    const copyId = `${l.id}_copy_${Date.now().toString(36).slice(-3)}`;
    dispatchOps([
      {
        op: "layer.add",
        sceneId: activeScene.id,
        layer: {
          ...structuredClone(l),
          id: copyId,
          name: `${l.name} copia`,
          zIndex: l.zIndex + 1,
          transform: { ...l.transform, x: Math.min(0.95, l.transform.x + 0.04) },
        },
      },
    ]);
    selectLayer(copyId);
    setOpenMenu(null);
  };

  const handleDeleteSelectedLayer = () => {
    if (!activeScene || !selectedLayerId) return;
    dispatchOps([{ op: "layer.remove", sceneId: activeScene.id, layerId: selectedLayerId }]);
    selectLayer(null);
    setOpenMenu(null);
  };

  return (
    <header className="glass-panel flex h-12 shrink-0 items-center justify-between gap-2 px-2.5 rounded-xl relative z-40">
      <input
        ref={importRef}
        type="file"
        accept=".storia,.tar.gz,.json,application/json,application/gzip"
        className="hidden"
        onChange={(e) => void handleImportManifestFile(e)}
      />

      {/* Left: Home button + Desktop Windows-style Menus (Archivo / Editar / Ver / Herramientas) + Project Switcher */}
      <div className="flex items-center gap-1 min-w-0">
        <button
          onClick={() => setActiveView("home")}
          className="flex h-7 px-2 shrink-0 items-center gap-1.5 rounded-lg font-extrabold text-[11px] tracking-tight cursor-pointer"
          style={{ background: "var(--accent-primary)", color: "var(--accent-ink)" }}
          title={t("topbar.openProjects")}
        >
          <Home size={13} />
          <span className="hidden sm:inline">{t("topbar.home")}</span>
        </button>

        {/* Desktop Menu Bar */}
        <div className="flex items-center gap-0.5 ml-1" onClick={(e) => e.stopPropagation()}>
          {/* FILE */}
          <div className="relative">
            <button
              className={`studio-btn !py-1 !px-2 !text-[11px] ${openMenu === "file" ? "studio-btn-active" : ""}`}
              onClick={() => setOpenMenu((m) => (m === "file" ? null : "file"))}
            >
              {t("topbar.menuFile")} <ChevronDown size={11} />
            </button>
            {openMenu === "file" && (
              <div className="absolute left-0 top-9 w-[240px] glass-elevated rounded-xl p-1.5 flex flex-col gap-0.5 shadow-2xl z-50">
                <button
                  className="studio-btn justify-start !py-1.5 !px-2 !text-[11px] w-full"
                  onClick={() => {
                    setActiveView("home");
                    setOpenMenu(null);
                  }}
                >
                  <Home size={13} /> {t("topbar.openProjects")}
                </button>
                <button
                  className="studio-btn justify-start !py-1.5 !px-2 !text-[11px] w-full"
                  onClick={() => {
                    const name = window.prompt(t("home.projectNameLabel"), tx("Video {{v0}}", { v0: projectsList.length + 1 }));
                    if (name?.trim()) void createNewProject(name.trim(), "demo");
                    setOpenMenu(null);
                  }}
                >
                  <Plus size={13} /> {t("topbar.newProject")}
                </button>
                <button
                  className="studio-btn justify-start !py-1.5 !px-2 !text-[11px] w-full"
                  onClick={() => {
                    void saveProjectNow();
                    setOpenMenu(null);
                  }}
                >
                  <Save size={13} /> {t("topbar.saveNow")} <span className="ml-auto font-mono-code text-[9.5px] opacity-60">Ctrl+S</span>
                </button>
                <button
                  className="studio-btn justify-start !py-1.5 !px-2 !text-[11px] w-full"
                  onClick={() => {
                    void duplicateProjectById(project.id);
                    setOpenMenu(null);
                  }}
                >
                  <Copy size={13} /> {t("topbar.duplicateProject")}
                </button>
                <div className="my-0.5 border-t" style={{ borderColor: "var(--border-subtle)" }} />
                <button
                  className="studio-btn justify-start !py-1.5 !px-2 !text-[11px] w-full"
                  onClick={() => {
                    importRef.current?.click();
                    setOpenMenu(null);
                  }}
                >
                  <Upload size={13} /> {t("topbar.importPackage")}
                </button>
                <button
                  className="studio-btn justify-start !py-1.5 !px-2 !text-[11px] w-full"
                  onClick={() => handleExportStoriaPackage(false)}
                >
                  <Package size={13} /> {t("topbar.exportStoria")}
                </button>
                <button
                  className="studio-btn justify-start !py-1.5 !px-2 !text-[11px] w-full"
                  onClick={() => handleExportStoriaPackage(true)}
                >
                  <Package size={13} /> {t("topbar.exportTemplate")}
                </button>
                <button
                  className="studio-btn justify-start !py-1.5 !px-2 !text-[11px] w-full"
                  onClick={handleExportProjectJson}
                >
                  <FileJson size={13} /> {t("topbar.exportJson")}
                </button>
                <button
                  className="studio-btn justify-start !py-1.5 !px-2 !text-[11px] w-full"
                  onClick={handleExportActiveSceneLayers}
                >
                  <Layers size={13} /> {t("topbar.exportSceneLayers")}
                </button>
                <button
                  className="studio-btn justify-start !py-1.5 !px-2 !text-[11px] w-full"
                  onClick={handleExportSrt}
                >
                  <Captions size={13} /> {t("topbar.exportSrt")}
                </button>
                <button
                  className="studio-btn justify-start !py-1.5 !px-2 !text-[11px] w-full"
                  onClick={() => {
                    setThumbnailModalOpen(true);
                    setOpenMenu(null);
                  }}
                >
                  <ImageIcon size={13} /> {t("topbar.thumbnail")}
                </button>
                <div className="my-0.5 border-t" style={{ borderColor: "var(--border-subtle)" }} />
                <button
                  className="studio-btn studio-btn-accent justify-start !py-1.5 !px-2 !text-[11px] w-full"
                  onClick={() => {
                    setExportModalOpen(true);
                    setOpenMenu(null);
                  }}
                >
                  <Download size={13} /> {t("topbar.exportMp4")} <span className="ml-auto font-mono-code text-[9.5px]">Ctrl+E</span>
                </button>
              </div>
            )}
          </div>

          {/* EDIT */}
          <div className="relative">
            <button
              className={`studio-btn !py-1 !px-2 !text-[11px] ${openMenu === "edit" ? "studio-btn-active" : ""}`}
              onClick={() => setOpenMenu((m) => (m === "edit" ? null : "edit"))}
            >
              {t("topbar.menuEdit")} <ChevronDown size={11} />
            </button>
            {openMenu === "edit" && (
              <div className="absolute left-0 top-9 w-[220px] glass-elevated rounded-xl p-1.5 flex flex-col gap-0.5 shadow-2xl z-50">
                <button
                  disabled={!canUndo}
                  className="studio-btn justify-start !py-1.5 !px-2 !text-[11px] w-full disabled:opacity-40"
                  onClick={handleUndo}
                >
                  <Undo2 size={13} /> {t("topbar.undo")} <span className="ml-auto font-mono-code text-[9.5px] opacity-60">Ctrl+Z</span>
                </button>
                <button
                  disabled={!canRedo}
                  className="studio-btn justify-start !py-1.5 !px-2 !text-[11px] w-full disabled:opacity-40"
                  onClick={handleRedo}
                >
                  <Redo2 size={13} /> {t("topbar.redo")} <span className="ml-auto font-mono-code text-[9.5px] opacity-60">Ctrl+Y</span>
                </button>
                <div className="my-0.5 border-t" style={{ borderColor: "var(--border-subtle)" }} />
                <button
                  disabled={!selectedLayerId}
                  className="studio-btn justify-start !py-1.5 !px-2 !text-[11px] w-full disabled:opacity-40"
                  onClick={handleDuplicateSelectedLayer}
                >
                  <Copy size={13} /> {t("topbar.duplicateLayer")}
                </button>
                <button
                  disabled={!selectedLayerId}
                  className="studio-btn justify-start !py-1.5 !px-2 !text-[11px] w-full disabled:opacity-40"
                  style={{ color: "var(--accent-danger)" }}
                  onClick={handleDeleteSelectedLayer}
                >
                  <Trash2 size={13} /> {t("topbar.deleteLayer")}
                </button>
                <div className="my-0.5 border-t" style={{ borderColor: "var(--border-subtle)" }} />
                <button
                  className="studio-btn justify-start !py-1.5 !px-2 !text-[11px] w-full"
                  onClick={() => {
                    setSettingsModalOpen(true);
                    setOpenMenu(null);
                  }}
                >
                  <Settings size={13} /> {t("common.settings")}…
                </button>
              </div>
            )}
          </div>

          {/* VIEW */}
          <div className="relative hidden md:block">
            <button
              className={`studio-btn !py-1 !px-2 !text-[11px] ${openMenu === "view" ? "studio-btn-active" : ""}`}
              onClick={() => setOpenMenu((m) => (m === "view" ? null : "view"))}
            >
              {t("topbar.menuView")} <ChevronDown size={11} />
            </button>
            {openMenu === "view" && (
              <div className="absolute left-0 top-9 w-[210px] glass-elevated rounded-xl p-1.5 flex flex-col gap-0.5 shadow-2xl z-50">
                <button
                  className="studio-btn justify-start !py-1.5 !px-2 !text-[11px] w-full"
                  onClick={() => {
                    toggleSafeZones();
                    setOpenMenu(null);
                  }}
                >
                  <Frame size={13} /> {t("topbar.safeZones")} {showSafeZones ? "✓" : ""}
                </button>
                <button
                  className="studio-btn justify-start !py-1.5 !px-2 !text-[11px] w-full"
                  onClick={() => {
                    toggleSnap();
                    setOpenMenu(null);
                  }}
                >
                  <Magnet size={13} /> {t("topbar.snap")} {snapEnabled ? "✓" : ""}
                </button>
                <button
                  className="studio-btn justify-start !py-1.5 !px-2 !text-[11px] w-full"
                  onClick={() => {
                    toggleTheme();
                    setOpenMenu(null);
                  }}
                >
                  {theme === "dark" ? <Sun size={13} /> : <Moon size={13} />}
                  {t("common.theme")}: {theme === "dark" ? t("common.light") : t("common.dark")}
                </button>
              </div>
            )}
          </div>

          {/* TOOLS */}
          <div className="relative hidden lg:block">
            <button
              className={`studio-btn !py-1 !px-2 !text-[11px] ${openMenu === "tools" ? "studio-btn-active" : ""}`}
              onClick={() => setOpenMenu((m) => (m === "tools" ? null : "tools"))}
            >
              {t("topbar.menuTools")} <ChevronDown size={11} />
            </button>
            {openMenu === "tools" && (
              <div className="absolute left-0 top-9 w-[225px] glass-elevated rounded-xl p-1.5 flex flex-col gap-0.5 shadow-2xl z-50">
                <button
                  className="studio-btn justify-start !py-1.5 !px-2 !text-[11px] w-full"
                  onClick={() => {
                    setActiveLeftTab("tts");
                    setOpenMenu(null);
                  }}
                >
                  <AudioLines size={13} /> {tx("Texto a Voz (TTS Multi-IA)")}{" "}</button>
                <button
                  className="studio-btn justify-start !py-1.5 !px-2 !text-[11px] w-full"
                  onClick={() => {
                    setActiveLeftTab("vectors");
                    setOpenMenu(null);
                  }}
                >
                  <Shapes size={13} /> {tx("Librería Vectorial SVG")}{" "}</button>
                <button
                  className="studio-btn justify-start !py-1.5 !px-2 !text-[11px] w-full"
                  onClick={() => {
                    setActiveLeftTab("audio");
                    setOpenMenu(null);
                  }}
                >
                  <Volume2 size={13} /> {tx("Openverse-SFX &amp; Música")}{" "}</button>
                <button
                  className="studio-btn justify-start !py-1.5 !px-2 !text-[11px] w-full"
                  onClick={() => {
                    setActiveLeftTab("transitions");
                    setOpenMenu(null);
                  }}
                >
                  <Shuffle size={13} /> {tx("Transiciones con SFX")}{" "}</button>
                <button
                  className="studio-btn justify-start !py-1.5 !px-2 !text-[11px] w-full"
                  onClick={() => {
                    setActiveLeftTab("effects");
                    setOpenMenu(null);
                  }}
                >
                  <Sparkles size={13} /> {tx("Efectos Temporales")}{" "}</button>
                <button
                  className="studio-btn justify-start !py-1.5 !px-2 !text-[11px] w-full"
                  onClick={() => {
                    setActiveLeftTab("subtitles");
                    setOpenMenu(null);
                  }}
                >
                  <FolderOpen size={13} /> {tx("Editor de Subtítulos")}{" "}</button>
              </div>
            )}
          </div>
        </div>

        <div className="h-4 w-px mx-0.5" style={{ background: "var(--border-subtle)" }} />

        <select
          className="studio-input max-w-[165px] truncate font-medium"
          value={project.id}
          onChange={(e) => void loadProject(e.target.value, true)}
          title={tx("Cambiar proyecto")}
        >
          {!projectsList.some((p) => p.id === project.id) && (
            <option value={project.id}>{tx(project.name)}</option>
          )}
          {projectsList.map((p) => (
            <option key={p.id} value={p.id}>
              {tx(p.name)}
            </option>
          ))}
        </select>

        <button
          disabled={!canUndo}
          className="studio-btn !px-1.5 disabled:opacity-35"
          onClick={handleUndo}
          title={tx("Deshacer (Ctrl+Z)")}
        >
          <Undo2 size={13} />
        </button>
        <button
          disabled={!canRedo}
          className="studio-btn !px-1.5 disabled:opacity-35"
          onClick={handleRedo}
          title={tx("Rehacer (Ctrl+Shift+Z / Ctrl+Y)")}
        >
          <Redo2 size={13} />
        </button>
      </div>

      {/* Center: Format (Aspect / Resolution / FPS) + Shader Preset */}
      <div className="hidden xl:flex items-center gap-1.5">
        <select
          className="studio-input font-mono-code"
          value={project.canvas.aspectRatio}
          onChange={(e) =>
            dispatchOps([
              { op: "canvas.update", patch: { aspectRatio: e.target.value as AspectRatio } },
              { op: "exportSettings.update", patch: { aspectRatio: e.target.value as AspectRatio } },
            ])
          }
          title={tx("Relación de aspecto")}
        >
          <option value="9:16">9:16</option>
          <option value="16:9">16:9</option>
          <option value="1:1">1:1</option>
        </select>

        <select
          className="studio-input font-mono-code"
          value={project.canvas.resolution}
          onChange={(e) =>
            dispatchOps([
              { op: "canvas.update", patch: { resolution: e.target.value as ResolutionPreset } },
              { op: "exportSettings.update", patch: { resolution: e.target.value as ResolutionPreset } },
            ])
          }
          title={tx("Resolución")}
        >
          <option value="360p">360p</option>
          <option value="720p">720p</option>
          <option value="1080p">1080p</option>
          <option value="2k">2K</option>
          <option value="4k">4K</option>
        </select>

        <select
          className="studio-input font-mono-code"
          value={project.canvas.fps}
          onChange={(e) => {
            const fps = Number(e.target.value) as Fps;
            dispatchOps([
              { op: "canvas.update", patch: { fps } },
              { op: "exportSettings.update", patch: { fps } },
            ]);
          }}
          title={tx("Fotogramas por segundo")}
        >
          <option value={24}>24 FPS</option>
          <option value={30}>30 FPS</option>
          <option value={60}>60 FPS</option>
        </select>

        <div className="flex items-center gap-1">
          <Sparkles size={12} style={{ color: "var(--accent-gold)" }} />
          <select
            className="studio-input max-w-[130px]"
            value={project.postProcessing.preset}
            onChange={(e) => {
              const preset = e.target.value as typeof project.postProcessing.preset;
              dispatchOps([
                {
                  op: "postProcessing.update",
                  patch: {
                    preset,
                    psx: { ...project.postProcessing.psx, enabled: preset === "psx" },
                    pixelArt: { ...project.postProcessing.pixelArt, enabled: preset === "pixel_art" },
                  },
                },
              ]);
            }}
            title={tx("Shader Post-Proceso WebGL2")}
          >
            {Object.values(SHADER_PRESET_PLUGINS).map((p) => (
              <option key={p.id} value={p.id}>
                {tx(p.label)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Right: Command Palette, Brand Kits, Thumbnail, Save, Safe Zones, Snap, Settings, Sync Badge, Export */}
      <div className="flex items-center gap-1">
        <button
          className="studio-btn !px-1.5"
          onClick={() => setCommandPaletteOpen(true)}
          title={t("topbar.commandPalette")}
        >
          <Command size={13} />
          <span className="hidden 2xl:inline text-[10px] font-mono-code opacity-75">Ctrl+K</span>
        </button>

        <button
          className="studio-btn !px-1.5"
          onClick={() => setBrandKitsModalOpen(true)}
          title={t("topbar.brandKits")}
        >
          <Palette size={13} />
        </button>

        <button
          className="studio-btn !px-1.5"
          onClick={() => setThumbnailModalOpen(true)}
          title={t("topbar.thumbnail")}
        >
          <ImageIcon size={13} />
        </button>

        <button
          className="studio-btn !px-2"
          onClick={() => void saveProjectNow()}
          title={`${t("topbar.saveNow")} (Ctrl+S)`}
        >
          <Save size={13} />
          <span className="hidden 2xl:inline text-[11px]">{t("common.save")}</span>
        </button>

        <button
          className={`studio-btn !px-1.5 ${showSafeZones ? "studio-btn-active" : ""}`}
          onClick={toggleSafeZones}
          title={t("topbar.safeZones")}
        >
          <Frame size={13} />
        </button>

        <button
          className={`studio-btn !px-1.5 ${snapEnabled ? "studio-btn-active" : ""}`}
          onClick={toggleSnap}
          title={t("topbar.snap")}
        >
          <Magnet size={13} />
        </button>

        <button
          className="studio-btn !px-1.5"
          onClick={() => setUiLayoutMode("mobile")}
          title={t("topbar.mobileLayout")}
        >
          <Smartphone size={13} />
        </button>

        <LanguageSwitcher compact />

        <button
          className="studio-btn !px-1.5"
          onClick={() => setSettingsModalOpen(true)}
          title={t("topbar.settingsTooltip")}
        >
          <Settings size={13} />
        </button>

        <div
          className="hidden sm:flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-mono-code"
          style={{
            background: "var(--glass-hover)",
            border: "1px solid var(--border-subtle)",
            color: wsStatus === "connected" ? "var(--accent-teal)" : "var(--text-muted)",
          }}
          title={wsStatus === "connected" ? t("topbar.mcpConnected") : t("topbar.mcpDisconnected")}
        >
          {wsStatus === "connected" ? <Wifi size={11} /> : <WifiOff size={11} />}
          <span>{isSaving ? t("common.saving") : wsStatus === "connected" ? "LIVE" : "LOCAL"}</span>
        </div>

        <select
          className="studio-input !py-1 !px-2 !text-[10.5px] font-mono-code"
          title={tx("Project workflow status (Completed triggers Auto Publisher)")}
          value={project.status ?? "draft"}
          onChange={(e) => {
            const nextStatus = e.target.value as ProjectWorkflowStatus;
            void publisherApi
              .updateProjectStatus(project.id, { status: nextStatus })
              .then((res) => {
                dispatchOps([{ op: "project.updateMeta", status: nextStatus }]);
                setBusyNotice(
                  res.autoPublishResult.triggered
                    ? tx("Project Completed — Auto Publisher queued {{v0}} post(s)!", { v0: res.autoPublishResult.createdPosts.length })
                    : tx("Project status updated to \"{{v0}}\".", { v0: nextStatus }),
                );
                window.setTimeout(() => setBusyNotice(null), 2800);
              })
              .catch(() => {});
          }}
        >
          <option value="draft" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Draft")}</option>
          <option value="in_progress" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("In Progress")}</option>
          <option value="review" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Review")}</option>
          <option value="completed" style={{ background: "#14161c", color: "#6ee7b7" }}>{tx("Completed ✓")}</option>
        </select>

        <button
          className="studio-btn !px-2.5"
          onClick={() => setActiveView("publisher")}
          title={tx("Open Auto Publisher & Content Scheduler")}
        >
          <Send size={13} style={{ color: "var(--accent-teal)" }} />
          <span className="hidden xl:inline text-[11px]">{tx("Publish")}</span>
        </button>

        <button
          className="studio-btn studio-btn-accent !px-3"
          onClick={() => setExportModalOpen(true)}
        >
          <Download size={13} />
          <span>{t("common.export")}</span>
        </button>
      </div>
    </header>
  );
};
