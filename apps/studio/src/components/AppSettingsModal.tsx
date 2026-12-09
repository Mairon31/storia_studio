import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AudioLines,
  Award,
  Bot,
  Captions,
  Cloud,
  Cpu,
  Download,
  ExternalLink,
  Film,
  HardDrive,
  Info,
  KeyRound,
  Keyboard,
  Layout,
  Loader2,
  Mic,
  Moon,
  Package,
  RefreshCw,
  RotateCcw,
  Server,
  Settings,
  Shapes,
  Sliders,
  Sparkles,
  Sun,
  Trash2,
  Type,
  Volume2,
  Wifi,
  X,
} from "lucide-react";
import { StorageStatsResponse, studioApi } from "../lib/api";
import {
  DEFAULT_CUSTOM_SHORTCUTS,
  formatComboLabel,
  keyboardEventToCombo,
  SHORTCUT_DEFINITIONS,
  ShortcutActionId,
} from "../lib/shortcuts";
import { useStudioStore } from "../store/useStudioStore";
import { CommunityPacksSettingsPanel } from "./CommunityPacksSettingsPanel";
import { ConnectivitySettingsPanel } from "./ConnectivitySettingsPanel";
import { CreditsSettingsPanel } from "./CreditsSettingsPanel";
import { FontsSettingsPanel } from "./FontsSettingsPanel";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { LibrariesSettingsPanel } from "./LibrariesSettingsPanel";
import { ProvidersSettingsPanel } from "./ProvidersSettingsPanel";
import { TtsModelHubPanel } from "./TtsModelHubPanel";
import { UpdatesSettingsPanel } from "./UpdatesSettingsPanel";
import { tx, useUiText } from "../i18n";

type SettingsSection =
  | "render"
  | "export"
  | "editor"
  | "interface"
  | "shortcuts"
  | "audio"
  | "whisper"
  | "tts"
  | "tts_hub"
  | "apis"
  | "fonts"
  | "libraries"
  | "community_packs"
  | "network"
  | "remote"
  | "mcp"
  | "storage"
  | "hardware"
  | "system"
  | "updates"
  | "about"
  | "credits";

interface NavGroup {
  groupKey: string;
  items: { id: SettingsSection; labelKey: string; icon: React.ReactNode }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    groupKey: "settings.groups.production",
    items: [
      { id: "render", labelKey: "settings.sections.render", icon: <Sliders size={13} /> },
      { id: "export", labelKey: "settings.sections.export", icon: <Film size={13} /> },
      { id: "editor", labelKey: "settings.sections.editor", icon: <Settings size={13} /> },
      { id: "interface", labelKey: "settings.sections.interface", icon: <Layout size={13} /> },
      { id: "shortcuts", labelKey: "settings.sections.shortcuts", icon: <Keyboard size={13} /> },
    ],
  },
  {
    groupKey: "settings.groups.audioAi",
    items: [
      { id: "audio", labelKey: "settings.sections.audio", icon: <Volume2 size={13} /> },
      { id: "whisper", labelKey: "settings.sections.whisper", icon: <Captions size={13} /> },
      { id: "tts", labelKey: "settings.sections.tts", icon: <AudioLines size={13} /> },
      { id: "tts_hub", labelKey: "settings.sections.ttsHub", icon: <Sparkles size={13} /> },
      { id: "apis", labelKey: "settings.sections.apis", icon: <KeyRound size={13} /> },
      { id: "fonts", labelKey: "settings.sections.fonts", icon: <Type size={13} /> },
      { id: "libraries", labelKey: "settings.sections.libraries", icon: <Shapes size={13} /> },
      { id: "community_packs", labelKey: "settings.sections.packs", icon: <Package size={13} /> },
    ],
  },
  {
    groupKey: "settings.groups.connectivity",
    items: [
      { id: "network", labelKey: "settings.sections.network", icon: <Wifi size={13} /> },
      { id: "remote", labelKey: "settings.sections.remote", icon: <Cloud size={13} /> },
      { id: "mcp", labelKey: "settings.sections.mcp", icon: <Bot size={13} /> },
    ],
  },
  {
    groupKey: "settings.groups.system",
    items: [
      { id: "storage", labelKey: "settings.sections.storage", icon: <HardDrive size={13} /> },
      { id: "hardware", labelKey: "settings.sections.hardware", icon: <Cpu size={13} /> },
      { id: "system", labelKey: "settings.sections.system", icon: <Server size={13} /> },
      { id: "updates", labelKey: "settings.sections.updates", icon: <Download size={13} /> },
      { id: "about", labelKey: "settings.sections.about", icon: <Info size={13} /> },
      { id: "credits", labelKey: "settings.sections.credits", icon: <Award size={13} /> },
    ],
  },
];

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
}

function formatUptime(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export const AppSettingsModal: React.FC = () => {
  useUiText();
  const { t } = useTranslation();
  const open = useStudioStore((s) => s.settingsModalOpen);
  const storeSection = useStudioStore((s) => s.settingsSection);
  const setOpen = useStudioStore((s) => s.setSettingsModalOpen);
  const setStoreSection = useStudioStore((s) => s.setSettingsSection);
  const appSettings = useStudioStore((s) => s.appSettings);
  const updateAppSettings = useStudioStore((s) => s.updateAppSettings);
  const resetAppSettings = useStudioStore((s) => s.resetAppSettings);
  const theme = useStudioStore((s) => s.theme);
  const toggleTheme = useStudioStore((s) => s.toggleTheme);
  const capabilities = useStudioStore((s) => s.capabilities);
  const setActiveLeftTab = useStudioStore((s) => s.setActiveLeftTab);
  const setActiveView = useStudioStore((s) => s.setActiveView);
  const setBusyNotice = useStudioStore((s) => s.setBusyNotice);
  const setOnboardingOpen = useStudioStore((s) => s.setOnboardingOpen);
  const setOnboardingStatus = useStudioStore((s) => s.setOnboardingStatus);

  const section = (storeSection as SettingsSection) || "render";
  const setSection = (next: SettingsSection) => setStoreSection(next);
  const [storageStats, setStorageStats] = useState<StorageStatsResponse | null>(null);
  const [loadingStorage, setLoadingStorage] = useState(false);
  const [clearingCache, setClearingCache] = useState(false);
  const [recordingShortcutId, setRecordingShortcutId] = useState<ShortcutActionId | null>(null);
  const [isDesktopShell, setIsDesktopShell] = useState(false);
  const [closeToTray, setCloseToTray] = useState(true);
  const [savingCloseToTray, setSavingCloseToTray] = useState(false);

  useEffect(() => {
    if (!recordingShortcutId) return;
    const onCapture = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === "Escape") {
        setRecordingShortcutId(null);
        return;
      }
      const combo = keyboardEventToCombo(e);
      if (!combo) return;
      updateAppSettings({
        customShortcuts: {
          ...appSettings.customShortcuts,
          [recordingShortcutId]: combo,
        },
      });
      setRecordingShortcutId(null);
      setBusyNotice(tx("Atajo actualizado: {{v0}}", { v0: formatComboLabel(combo) }));
      window.setTimeout(() => setBusyNotice(null), 2000);
    };
    window.addEventListener("keydown", onCapture, true);
    return () => window.removeEventListener("keydown", onCapture, true);
  }, [recordingShortcutId, appSettings.customShortcuts, updateAppSettings, setBusyNotice]);

  const loadStorageStats = async () => {
    setLoadingStorage(true);
    try {
      const stats = await studioApi.getStorageStats();
      setStorageStats(stats);
    } catch {
      // ignore transient offline error
    } finally {
      setLoadingStorage(false);
    }
  };

  useEffect(() => {
    if (open && (section === "storage" || section === "hardware" || section === "system")) {
      void loadStorageStats();
    }
    if (open && section === "system") {
      const tauriGlobal = (
        window as unknown as {
          __TAURI__?: {
            core?: {
              invoke?: <T = unknown>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
            };
            event?: {
              listen?: <T = unknown>(
                event: string,
                handler: (ev: { payload: T }) => void,
              ) => Promise<() => void>;
            };
          };
        }
      ).__TAURI__;
      const tauriInvoke = tauriGlobal?.core?.invoke;
      if (tauriInvoke) {
        setIsDesktopShell(true);
        const syncCloseToTray = () => {
          void tauriInvoke<boolean>("get_close_to_tray")
            .then((val) => setCloseToTray(Boolean(val)))
            .catch(() => {});
        };
        syncCloseToTray();
        window.addEventListener("focus", syncCloseToTray);
        let unlisten: (() => void) | null = null;
        let disposed = false;
        if (tauriGlobal?.event?.listen) {
          void tauriGlobal.event
            .listen<boolean>("storia-close-to-tray-changed", (ev) => {
              if (!disposed) setCloseToTray(Boolean(ev.payload));
            })
            .then((fn) => {
              if (disposed) fn();
              else unlisten = fn;
            })
            .catch(() => {});
        }
        return () => {
          disposed = true;
          window.removeEventListener("focus", syncCloseToTray);
          unlisten?.();
        };
      }
      setIsDesktopShell(false);
    }
  }, [open, section]);

  const handleToggleCloseToTray = async (next: boolean) => {
    const tauriInvoke = (
      window as unknown as {
        __TAURI__?: {
          core?: {
            invoke?: <T = unknown>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
          };
        };
      }
    ).__TAURI__?.core?.invoke;
    if (!tauriInvoke) return;
    setSavingCloseToTray(true);
    try {
      const saved = await tauriInvoke<boolean>("set_close_to_tray", { enabled: next });
      setCloseToTray(Boolean(saved));
      setBusyNotice(
        saved
          ? tx("Modo segundo plano activado: al cerrar la ventana Storia seguirá en la bandeja del sistema.")
          : tx("Cierre completo activado: al cerrar la ventana se detendrán el servidor y todos los procesos."),
      );
      window.setTimeout(() => setBusyNotice(null), 3200);
    } catch {
      setBusyNotice(tx("No se pudo actualizar la preferencia de bandeja del sistema."));
      window.setTimeout(() => setBusyNotice(null), 2600);
    } finally {
      setSavingCloseToTray(false);
    }
  };

  if (!open) return null;

  const handleClearCache = async () => {
    setClearingCache(true);
    try {
      await studioApi.clearLibraryCache();
      await loadStorageStats();
      setBusyNotice(tx("Caché de librerías vaciada correctamente."));
      window.setTimeout(() => setBusyNotice(null), 2600);
    } finally {
      setClearingCache(false);
    }
  };

  const totalStorage = Math.max(1, storageStats?.totalBytes ?? 1);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4"
      style={{ background: "rgba(5, 7, 12, 0.78)", backdropFilter: "blur(8px)" }}
      onClick={() => setOpen(false)}
    >
      <div
        className="glass-elevated w-full max-w-[960px] h-[94dvh] sm:h-[650px] max-h-[94dvh] rounded-2xl flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="px-3.5 sm:px-5 py-2.5 sm:py-3 flex items-center justify-between gap-2 border-b shrink-0"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Settings size={16} className="shrink-0" style={{ color: "var(--accent-primary)" }} />
            <h2 className="text-[13.5px] sm:text-[14.5px] font-bold tracking-tight truncate">
              {t("settings.title")}
            </h2>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              className="studio-btn !py-1 !px-2 sm:!px-2.5 !text-[10.5px]"
              onClick={() => {
                resetAppSettings();
                setBusyNotice(t("settings.restoredNotice"));
                window.setTimeout(() => setBusyNotice(null), 2200);
              }}
              title={t("settings.restoreDefaults")}
            >
              <RotateCcw size={12} /> <span className="hidden sm:inline">{t("settings.restoreDefaults")}</span>
            </button>
            <button className="studio-btn !p-1.5" onClick={() => setOpen(false)} title={t("common.close")}>
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Body: Horizontal Scrollable Pills on Mobile, Categorized Sidebar on Tablet/Desktop */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row">
          <nav
            className="w-full md:w-[218px] shrink-0 border-b md:border-b-0 md:border-r p-2 md:p-2.5 flex flex-row md:flex-col gap-1.5 md:gap-3 overflow-x-auto md:overflow-y-auto no-scrollbar"
            style={{ borderColor: "var(--border-subtle)", background: "rgba(0,0,0,0.14)" }}
          >
            {NAV_GROUPS.map((grp) => (
              <div key={grp.groupKey} className="flex flex-row md:flex-col gap-1 md:gap-0.5 shrink-0">
                <div
                  className="hidden md:block px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider"
                  style={{ color: "var(--text-muted)" }}
                >
                  {t(grp.groupKey)}
                </div>
                {grp.items.map((item) => {
                  const active = section === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setSection(item.id)}
                      className="flex items-center gap-1.5 md:gap-2 px-2.5 py-1.5 rounded-lg text-[11px] md:text-[11.5px] font-medium cursor-pointer text-left transition-colors shrink-0"
                      style={{
                        background: active ? "var(--glass-active)" : "transparent",
                        color: active ? "var(--accent-primary)" : "var(--text-secondary)",
                        border: active ? "1px solid var(--border-strong)" : "1px solid transparent",
                      }}
                    >
                      {item.icon}
                      <span className="truncate">{t(item.labelKey)}</span>
                      {item.id === "tts_hub" && (
                        <span
                          className="ml-auto text-[8px] font-mono-code font-bold uppercase px-1 py-0.2 rounded shrink-0"
                          style={{
                            background: "rgba(250,204,21,0.16)",
                            color: "#fde047",
                            border: "1px solid rgba(250,204,21,0.3)",
                          }}
                        >
                          BETA
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>

          {/* Active Section Content */}
          <div className="flex-1 min-w-0 p-3.5 sm:p-5 overflow-y-auto flex flex-col gap-4">
            {/* ============================================================= */}
            {/* 1. RENDERIZADO                                                */}
            {/* ============================================================= */}
            {section === "render" && (
              <>
                <div>
                  <h3 className="text-[13.5px] font-bold mb-1">{tx("Motor de Renderizado WebGL2 &amp; PixiJS")}</h3>
                  <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {tx("Controla la calidad de vista previa en vivo, suavizado vectorial, Motion Blur sub-frame y caché de texturas GPU.")}{" "}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Calidad de vista previa en vivo")}{" "}<select
                      className="studio-input"
                      value={appSettings.previewQuality}
                      onChange={(e) => updateAppSettings({ previewQuality: e.target.value as typeof appSettings.previewQuality })}
                    >
                      <option value="full" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Completa (1:1 Nítido)")}</option>
                      <option value="half" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Media (1/2 · Rápida)")}</option>
                      <option value="proxy" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Proxy (1/4 · Ultra fluida)")}</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Muestras de Motion Blur por defecto (")}{appSettings.defaultMotionBlurSamples}x)
                    <select
                      className="studio-input font-mono-code"
                      value={appSettings.defaultMotionBlurSamples}
                      onChange={(e) => updateAppSettings({ defaultMotionBlurSamples: Number(e.target.value) })}
                    >
                      <option value={1} style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("1x (Desactivado)")}</option>
                      <option value={2} style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("2x (Sutil)")}</option>
                      <option value={4} style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("4x (Cinematográfico)")}</option>
                      <option value={8} style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("8x (Alta calidad)")}</option>
                      <option value={16} style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("16x (Máxima suavidad)")}</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Ángulo de obturación (")}{appSettings.defaultShutterAngle}°)
                    <input
                      type="range"
                      min={0}
                      max={360}
                      step={15}
                      value={appSettings.defaultShutterAngle}
                      onChange={(e) => updateAppSettings({ defaultShutterAngle: Number(e.target.value) })}
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Límite de caché de texturas GPU (")}{appSettings.textureCacheLimit} {tx("texturas)")}{" "}<input
                      type="range"
                      min={30}
                      max={300}
                      step={10}
                      value={appSettings.textureCacheLimit}
                      onChange={(e) => updateAppSettings({ textureCacheLimit: Number(e.target.value) })}
                    />
                  </label>
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <label className="flex items-center gap-2 text-[11.5px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={appSettings.webglAntialias}
                      onChange={(e) => updateAppSettings({ webglAntialias: e.target.checked })}
                    />
                    {tx("Activar suavizado (Antialiasing) en vectores y texto WebGL2")}{" "}</label>
                  <label className="flex items-center gap-2 text-[11.5px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={appSettings.pixelSnapDefault}
                      onChange={(e) => updateAppSettings({ pixelSnapDefault: e.target.checked })}
                    />
                    {tx("Ajuste a cuadrícula de píxeles (Pixel Snap) por defecto en nuevos proyectos")}{" "}</label>
                </div>
              </>
            )}

            {/* ============================================================= */}
            {/* 2. EXPORTACIÓN                                                */}
            {/* ============================================================= */}
            {section === "export" && (
              <>
                <div>
                  <h3 className="text-[13.5px] font-bold mb-1">{tx("Parámetros de Exportación MP4 (FFmpeg)")}</h3>
                  <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {tx("Configuración predeterminada al crear nuevos proyectos y al exportar videos con render paralelo multi-worker.")}{" "}</p>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Formato por defecto")}{" "}<select
                      className="studio-input font-mono-code"
                      value={appSettings.defaultAspectRatio}
                      onChange={(e) => updateAppSettings({ defaultAspectRatio: e.target.value as typeof appSettings.defaultAspectRatio })}
                    >
                      <option value="9:16" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("9:16 Vertical")}</option>
                      <option value="16:9" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("16:9 Horizontal")}</option>
                      <option value="1:1" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("1:1 Cuadrado")}</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Resolución")}{" "}<select
                      className="studio-input font-mono-code"
                      value={appSettings.defaultResolution}
                      onChange={(e) => updateAppSettings({ defaultResolution: e.target.value as typeof appSettings.defaultResolution })}
                    >
                      <option value="720p" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("720p HD")}</option>
                      <option value="1080p" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("1080p Full HD")}</option>
                      <option value="2k" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("2K QHD")}</option>
                      <option value="4k" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("4K UHD")}</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Fotogramas (FPS)")}{" "}<select
                      className="studio-input font-mono-code"
                      value={appSettings.defaultFps}
                      onChange={(e) => updateAppSettings({ defaultFps: Number(e.target.value) as 24 | 30 | 60 })}
                    >
                      <option value={24} style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("24 FPS (Cine)")}</option>
                      <option value={30} style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("30 FPS (Estándar)")}</option>
                      <option value={60} style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("60 FPS (Ultra fluido)")}</option>
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Codificador de video preferido")}{" "}<select
                      className="studio-input"
                      value={appSettings.preferredEncoder}
                      onChange={(e) => updateAppSettings({ preferredEncoder: e.target.value as typeof appSettings.preferredEncoder })}
                    >
                      <option value="auto" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Automático (GPU NVENC → CPU)")}</option>
                      <option value="gpu" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Priorizar GPU NVIDIA NVENC")}</option>
                      <option value="cpu" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Solo CPU (libx264 máxima compatibilidad)")}</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Concurrencia paralela (")}{appSettings.defaultExportConcurrency === 0 ? tx("Auto") : tx("{{v0}}× workers", { v0: appSettings.defaultExportConcurrency })})
                    <select
                      className="studio-input font-mono-code"
                      value={appSettings.defaultExportConcurrency}
                      onChange={(e) => updateAppSettings({ defaultExportConcurrency: Number(e.target.value) })}
                    >
                      <option value={0} style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Automático (CPU/2)")}</option>
                      <option value={1} style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("1× Secuencial (Bajo consumo RAM)")}</option>
                      <option value={2} style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("2× Workers paralelos")}</option>
                      <option value={4} style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("4× Workers paralelos")}</option>
                      <option value={6} style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("6× Workers paralelos")}</option>
                      <option value={8} style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("8× Workers (Máxima velocidad)")}</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Calidad CRF / CQ (")}{appSettings.defaultCrf} {tx("· menor = mayor calidad)")}{" "}<input
                      type="range"
                      min={12}
                      max={28}
                      value={appSettings.defaultCrf}
                      onChange={(e) => updateAppSettings({ defaultCrf: Number(e.target.value) })}
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Bitrate de audio AAC")}{" "}<select
                      className="studio-input font-mono-code"
                      value={appSettings.defaultAudioBitrateKbps}
                      onChange={(e) => updateAppSettings({ defaultAudioBitrateKbps: Number(e.target.value) as 128 | 192 | 256 | 320 })}
                    >
                      <option value={128} style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("128 kbps (Compacto)")}</option>
                      <option value={192} style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("192 kbps (Recomendado)")}</option>
                      <option value={256} style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("256 kbps (Alta fidelidad)")}</option>
                      <option value={320} style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("320 kbps (Estudio)")}</option>
                    </select>
                  </label>
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <label className="flex items-center gap-2 text-[11.5px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={appSettings.autoBurnSubtitles}
                      onChange={(e) => updateAppSettings({ autoBurnSubtitles: e.target.checked })}
                    />
                    {tx("Incrustar (quemar) subtítulos en el MP4 exportado por defecto")}{" "}</label>
                  <label className="flex items-center gap-2 text-[11.5px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={appSettings.exportSrtSidecar}
                      onChange={(e) => updateAppSettings({ exportSrtSidecar: e.target.checked })}
                    />
                    {tx("Generar también archivo .SRT adjunto junto al video exportado")}{" "}</label>
                </div>
              </>
            )}

            {/* ============================================================= */}
            {/* 3. EDITOR                                                     */}
            {/* ============================================================= */}
            {section === "editor" && (
              <>
                <div>
                  <h3 className="text-[13.5px] font-bold mb-1">{tx("Comportamiento del Editor y Timeline")}</h3>
                  <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {tx("Ajusta autoguardado, duraciones por defecto de escenas y transiciones, sensibilidad del ajuste magnético e historial.")}{" "}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Autoguardado (")}{appSettings.autosaveDebounceMs} {tx("ms)")}{" "}<input
                      type="range"
                      min={150}
                      max={2000}
                      step={50}
                      value={appSettings.autosaveDebounceMs}
                      onChange={(e) => updateAppSettings({ autosaveDebounceMs: Number(e.target.value) })}
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Duración por defecto de nueva escena (")}{appSettings.defaultSceneDuration.toFixed(1)}s)
                    <input
                      type="range"
                      min={1}
                      max={15}
                      step={0.5}
                      value={appSettings.defaultSceneDuration}
                      onChange={(e) => updateAppSettings({ defaultSceneDuration: Number(e.target.value) })}
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Duración de transición por defecto (")}{appSettings.defaultTransitionDuration.toFixed(2)}s)
                    <input
                      type="range"
                      min={0.15}
                      max={1.5}
                      step={0.05}
                      value={appSettings.defaultTransitionDuration}
                      onChange={(e) => updateAppSettings({ defaultTransitionDuration: Number(e.target.value) })}
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Sensibilidad de ajuste magnético / Snap (")}{appSettings.snapThresholdPx} {tx("px)")}{" "}<input
                      type="range"
                      min={2}
                      max={20}
                      step={1}
                      value={appSettings.snapThresholdPx}
                      onChange={(e) => updateAppSettings({ snapThresholdPx: Number(e.target.value) })}
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Zoom inicial del timeline (")}{appSettings.defaultTimelineZoom} {tx("px/s)")}{" "}<input
                      type="range"
                      min={24}
                      max={180}
                      step={6}
                      value={appSettings.defaultTimelineZoom}
                      onChange={(e) => updateAppSettings({ defaultTimelineZoom: Number(e.target.value) })}
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Niveles de historial Deshacer / Rehacer (")}{appSettings.undoHistoryLimit})
                    <input
                      type="range"
                      min={20}
                      max={200}
                      step={10}
                      value={appSettings.undoHistoryLimit}
                      onChange={(e) => updateAppSettings({ undoHistoryLimit: Number(e.target.value) })}
                    />
                  </label>
                </div>
              </>
            )}

            {/* ============================================================= */}
            {/* 4. INTERFAZ                                                   */}
            {/* ============================================================= */}
            {section === "interface" && (
              <>
                <div>
                  <h3 className="text-[13.5px] font-bold mb-1">{t("settings.interfaceHeading")}</h3>
                  <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {t("settings.interfaceDesc")}
                  </p>
                </div>

                {/* Language Selector synced across Studio Web, API & Desktop Tray */}
                <div
                  className="rounded-xl p-3.5 flex flex-col gap-2.5"
                  style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}
                >
                  <div>
                    <div className="text-[12px] font-semibold">{t("settings.languageLabel")}</div>
                    <div className="text-[10.5px]" style={{ color: "var(--text-muted)" }}>
                      {t("settings.languageHint")}
                    </div>
                  </div>
                  <LanguageSwitcher
                    compact={false}
                    onChanged={(lang) => {
                      setBusyNotice(t("settings.languageUpdatedNotice", { lang: lang.toUpperCase() }));
                      window.setTimeout(() => setBusyNotice(null), 2400);
                    }}
                  />
                </div>

                <div
                  className="rounded-xl p-3 flex items-center justify-between"
                  style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}
                >
                  <div>
                    <div className="text-[12px] font-medium">{tx("Tema visual de la aplicación")}</div>
                    <div className="text-[10.5px]" style={{ color: "var(--text-muted)" }}>
                      {tx("Alterna entre tema oscuro editorial y tema claro")}{" "}</div>
                  </div>
                  <button className="studio-btn !px-3 !py-1.5" onClick={toggleTheme}>
                    {theme === "dark" ? <Sun size={13} /> : <Moon size={13} />}
                    {theme === "dark" ? tx("Cambiar a Claro") : tx("Cambiar a Oscuro")}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Densidad de interfaz")}{" "}<select
                      className="studio-input"
                      value={appSettings.uiDensity}
                      onChange={(e) => updateAppSettings({ uiDensity: e.target.value as "comfortable" | "compact" })}
                    >
                      <option value="comfortable" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Cómoda (Recomendada)")}</option>
                      <option value="compact" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Compacta (Más espacio de lienzo)")}</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Esquema de atajos")}{" "}<select
                      className="studio-input"
                      value={appSettings.keymapPreset}
                      onChange={(e) => updateAppSettings({ keymapPreset: e.target.value as typeof appSettings.keymapPreset })}
                    >
                      <option value="storia" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Storia Studio (Estándar)")}</option>
                      <option value="capcut" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Estilo CapCut")}</option>
                      <option value="premiere" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Estilo Premiere / NLE")}</option>
                    </select>
                  </label>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="flex items-center gap-2 text-[11.5px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={appSettings.startOnHomeHub}
                      onChange={(e) => updateAppSettings({ startOnHomeHub: e.target.checked })}
                    />
                    {tx("Abrir en la interfaz principal de proyectos (Inicio) al arrancar")}{" "}</label>
                  <label className="flex items-center gap-2 text-[11.5px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={appSettings.showTimelineWaveforms}
                      onChange={(e) => updateAppSettings({ showTimelineWaveforms: e.target.checked })}
                    />
                    {tx("Mostrar formas de onda de audio en tiempo real en el timeline")}{" "}</label>
                  <label className="flex items-center gap-2 text-[11.5px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={appSettings.showSafeZonesByDefault}
                      onChange={(e) => updateAppSettings({ showSafeZonesByDefault: e.target.checked })}
                    />
                    {tx("Mostrar zonas seguras (Reels / TikTok / YouTube) al abrir proyectos")}{" "}</label>
                  <label className="flex items-center gap-2 text-[11.5px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={appSettings.showPerfStats}
                      onChange={(e) => updateAppSettings({ showPerfStats: e.target.checked })}
                    />
                    {tx("Mostrar métricas de rendimiento y fotogramas en el editor")}{" "}</label>
                </div>
              </>
            )}

            {/* ============================================================= */}
            {/* 5. ATAJOS DE TECLADO PERSONALIZABLES                          */}
            {/* ============================================================= */}
            {section === "shortcuts" && (
              <>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <h3 className="text-[13.5px] font-bold mb-1">{tx("Atajos de Teclado Personalizables")}</h3>
                    <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {tx("Haz clic en cualquier combinación y pulsa la nueva tecla o combo (Esc para cancelar). Se guardan automáticamente.")}{" "}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className="text-[10px] font-mono-code px-2 py-1 rounded-lg"
                      style={{ background: "var(--glass-hover)", color: "var(--accent-primary)" }}
                    >
                      {tx("Perfil:")}{" "}{appSettings.keymapPreset.toUpperCase()}
                    </span>
                    <button
                      type="button"
                      className="studio-btn !py-1 !px-2.5 !text-[10.5px]"
                      onClick={() => {
                        setRecordingShortcutId(null);
                        updateAppSettings({ customShortcuts: { ...DEFAULT_CUSTOM_SHORTCUTS } });
                        setBusyNotice(tx("Atajos restaurados a valores predeterminados."));
                        window.setTimeout(() => setBusyNotice(null), 2000);
                      }}
                    >
                      <RotateCcw size={11} /> {tx("Restaurar atajos")}{" "}</button>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  {(["Reproducción y Navegación", "Edición y Proyecto", "Herramientas Rápidas"] as const).map(
                    (cat) => (
                      <div
                        key={cat}
                        className="rounded-xl p-3 flex flex-col gap-1.5"
                        style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}
                      >
                        <div
                          className="text-[10.5px] font-bold uppercase tracking-wider pb-1 border-b"
                          style={{ color: "var(--accent-teal)", borderColor: "var(--border-subtle)" }}
                        >
                          {tx(cat)}
                        </div>
                        {SHORTCUT_DEFINITIONS.filter((d) => d.category === cat).map((def) => {
                          const currentCombo = appSettings.customShortcuts[def.id] || def.defaultCombo;
                          const isRecording = recordingShortcutId === def.id;
                          const isCustom = currentCombo !== def.defaultCombo;
                          return (
                            <div
                              key={def.id}
                              className="flex items-center justify-between gap-2 text-[11.5px] py-1"
                            >
                              <span style={{ color: "var(--text-secondary)" }}>{tx(def.desc)}</span>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setRecordingShortcutId(isRecording ? null : def.id)}
                                  className="font-mono-code text-[10.5px] px-2.5 py-0.5 rounded-md font-semibold cursor-pointer transition-colors"
                                  style={{
                                    background: isRecording ? "var(--accent-primary)" : "rgba(0,0,0,0.42)",
                                    border: `1px solid ${isRecording ? "var(--accent-primary)" : isCustom ? "var(--accent-teal)" : "var(--border-strong)"}`,
                                    color: isRecording ? "var(--accent-ink)" : "var(--text-primary)",
                                  }}
                                  title={tx("Clic para cambiar atajo")}
                                >
                                  {isRecording ? tx("Pulsa tecla…") : formatComboLabel(currentCombo)}
                                </button>
                                {isCustom && (
                                  <button
                                    type="button"
                                    className="studio-btn !p-1"
                                    title={tx("Restaurar ({{v0}})", { v0: formatComboLabel(def.defaultCombo) })}
                                    onClick={() =>
                                      updateAppSettings({
                                        customShortcuts: {
                                          ...appSettings.customShortcuts,
                                          [def.id]: def.defaultCombo,
                                        },
                                      })
                                    }
                                  >
                                    <RotateCcw size={10} />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ),
                  )}
                </div>
              </>
            )}

            {/* ============================================================= */}
            {/* 6. AUDIO (SEPARADO)                                           */}
            {/* ============================================================= */}
            {section === "audio" && (
              <>
                <div>
                  <h3 className="text-[13.5px] font-bold mb-1">{tx("Mezcla y Masterización de Audio (FFmpeg EBU R128)")}</h3>
                  <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {tx("Configura sonoridad objetivo, techo True Peak, frecuencia de muestreo, ducking automático y curvas de fundido.")}{" "}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Sonoridad objetivo (Loudnorm 2 pasos)")}{" "}<select
                      className="studio-input"
                      value={appSettings.defaultAudioLufs}
                      onChange={(e) => updateAppSettings({ defaultAudioLufs: Number(e.target.value) as -16 | -14 | -23 })}
                    >
                      <option value={-16} style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("-16 LUFS (Reels / TikTok / Podcasts)")}</option>
                      <option value={-14} style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("-14 LUFS (YouTube / Spotify)")}</option>
                      <option value={-23} style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("-23 LUFS (Broadcast EBU R128)")}</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Frecuencia de muestreo")}{" "}<select
                      className="studio-input font-mono-code"
                      value={appSettings.audioSampleRate}
                      onChange={(e) => updateAppSettings({ audioSampleRate: Number(e.target.value) as 48000 | 44100 })}
                    >
                      <option value={48000} style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("48,000 Hz (Estándar Video)")}</option>
                      <option value={44100} style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("44,100 Hz (Música / CD)")}</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Techo True Peak (")}{appSettings.audioTruePeakDbtp.toFixed(1)} {tx("dBTP)")}{" "}<input
                      type="range"
                      min={-3}
                      max={-0.5}
                      step={0.1}
                      value={appSettings.audioTruePeakDbtp}
                      onChange={(e) => updateAppSettings({ audioTruePeakDbtp: Number(e.target.value) })}
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Atenuación Sidechain Ducking música (")}{appSettings.defaultDuckingDb} {tx("dB)")}{" "}<input
                      type="range"
                      min={-24}
                      max={-3}
                      step={1}
                      value={appSettings.defaultDuckingDb}
                      onChange={(e) => updateAppSettings({ defaultDuckingDb: Number(e.target.value) })}
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Curva de Fade In / Out por defecto")}{" "}<select
                      className="studio-input"
                      value={appSettings.defaultFadeCurve}
                      onChange={(e) => updateAppSettings({ defaultFadeCurve: e.target.value as typeof appSettings.defaultFadeCurve })}
                    >
                      <option value="smooth" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Suave (S-Curve / qsin)")}</option>
                      <option value="linear" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Lineal")}</option>
                      <option value="exp" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Exponencial")}</option>
                      <option value="log" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Logarítmica")}</option>
                    </select>
                  </label>
                </div>

                <label className="flex items-center gap-2 text-[11.5px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={appSettings.masterLimiterEnabled}
                    onChange={(e) => updateAppSettings({ masterLimiterEnabled: e.target.checked })}
                  />
                  {tx("Activar limitador maestro anti-clipping en la exportación final")}{" "}</label>

                <div
                  className="rounded-xl p-3 text-[11px] flex flex-col gap-1"
                  style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)", color: "var(--text-secondary)" }}
                >
                  <div className="font-semibold text-[11.5px]" style={{ color: "var(--text-primary)" }}>
                    {tx("Librerías de Audio y SFX (Sin API Key)")}{" "}</div>
                  <div>• <strong>{tx("Openverse-SFX:")}</strong> {tx("+5.2M de efectos y música CC0/CC-BY con atribución automática.")}</div>
                  <div>• <strong>{tx("Wikimedia &amp; Internet Archive:")}</strong> {tx("millones de sonidos, foley y música de dominio público configurables en Ajustes › Librerías.")}</div>
                </div>
              </>
            )}

            {/* ============================================================= */}
            {/* 7. WHISPER IA (SEPARADO)                                      */}
            {/* ============================================================= */}
            {section === "whisper" && (
              <>
                <div>
                  <h3 className="text-[13.5px] font-bold mb-1 flex items-center gap-1.5">
                    <Mic size={14} style={{ color: "var(--accent-gold)" }} />
                    {tx("Whisper IA &amp; Paginación Rítmica de Subtítulos")}{" "}</h3>
                  <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {tx("Ajustes del motor local de transcripción palabra por palabra y el algoritmo de ritmo TikTok / Reels.")}{" "}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Modelo Whisper IA local")}{" "}<select
                      className="studio-input"
                      value={appSettings.whisperModel}
                      onChange={(e) => updateAppSettings({ whisperModel: e.target.value as typeof appSettings.whisperModel })}
                    >
                      <option value="tiny" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("tiny (Ultra rápido · ~75 MB)")}</option>
                      <option value="base" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("base (Equilibrado · ~145 MB)")}</option>
                      <option value="small" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("small (Alta precisión ES/EN · ~480 MB)")}</option>
                      <option value="medium" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("medium (Máxima precisión · ~1.5 GB)")}</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Idioma principal de transcripción")}{" "}<select
                      className="studio-input"
                      value={appSettings.whisperLanguage}
                      onChange={(e) => updateAppSettings({ whisperLanguage: e.target.value })}
                    >
                      <option value="es" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Español (es)")}</option>
                      <option value="en" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Inglés (en)")}</option>
                      <option value="pt" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Portugués (pt)")}</option>
                      <option value="fr" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Francés (fr)")}</option>
                      <option value="auto" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Detección automática")}</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Dispositivo de inferencia Whisper")}{" "}<select
                      className="studio-input"
                      value={appSettings.whisperDevice}
                      onChange={(e) => updateAppSettings({ whisperDevice: e.target.value as typeof appSettings.whisperDevice })}
                    >
                      <option value="auto" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Automático (GPU CUDA → CPU)")}</option>
                      <option value="cuda" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("GPU NVIDIA (CUDA)")}</option>
                      <option value="cpu" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("CPU (Compatible en cualquier equipo)")}</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Máx. palabras por bloque TikTok (")}{appSettings.tiktokMaxWordsPerPage})
                    <input
                      type="range"
                      min={1}
                      max={8}
                      step={1}
                      value={appSettings.tiktokMaxWordsPerPage}
                      onChange={(e) => updateAppSettings({ tiktokMaxWordsPerPage: Number(e.target.value) })}
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Ventana de agrupación rítmica (")}{appSettings.tiktokCombineMs} {tx("ms)")}{" "}<input
                      type="range"
                      min={500}
                      max={3000}
                      step={50}
                      value={appSettings.tiktokCombineMs}
                      onChange={(e) => updateAppSettings({ tiktokCombineMs: Number(e.target.value) })}
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Corte automático por silencio (")}{appSettings.tiktokSilenceBreakMs} {tx("ms)")}{" "}<input
                      type="range"
                      min={150}
                      max={1200}
                      step={30}
                      value={appSettings.tiktokSilenceBreakMs}
                      onChange={(e) => updateAppSettings({ tiktokSilenceBreakMs: Number(e.target.value) })}
                    />
                  </label>
                </div>

                <label className="flex items-center gap-2 text-[11.5px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={appSettings.whisperAutoPunctuation}
                    onChange={(e) => updateAppSettings({ whisperAutoPunctuation: e.target.checked })}
                  />
                  {tx("Puntuación inteligente y sincronización exacta por palabra (Karaoke)")}{" "}</label>
              </>
            )}

            {/* ============================================================= */}
            {/* 8. VOZ TTS Y MODELOS LOCALES (SEPARADO)                       */}
            {/* ============================================================= */}
            {section === "tts" && (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-[13.5px] font-bold mb-1">{tx("Ajustes de Texto a Voz (TTS)")}</h3>
                    <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {tx("Define el proveedor por defecto, idioma, velocidad y parámetros de expresividad para la narración.")}{" "}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      className="studio-btn !px-2.5 !py-1.5 !text-[11px]"
                      onClick={() => setSection("tts_hub")}
                    >
                      <Sparkles size={12} style={{ color: "var(--accent-primary)" }} />
                      {tx("Hub de Modelos TTS")}
                    </button>
                    <button
                      className="studio-btn studio-btn-accent !px-3 !py-1.5 !text-[11px]"
                      onClick={() => {
                        setOpen(false);
                        setActiveView("editor");
                        setActiveLeftTab("tts");
                      }}
                    >
                      {tx("Abrir estudio TTS")}{" "}</button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Proveedor TTS por defecto")}{" "}<select
                      className="studio-input"
                      value={appSettings.defaultTtsProvider}
                      onChange={(e) =>
                        updateAppSettings({ defaultTtsProvider: e.target.value as typeof appSettings.defaultTtsProvider })
                      }
                    >
                      <option value="windows_sapi" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Windows SAPI (Offline)")}</option>
                      <option value="macos_say" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("macOS Say (Offline)")}</option>
                      <option value="edge_tts" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Edge-TTS (Microsoft Neural · $0)")}</option>
                      <option value="huggingface" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Hugging Face TTS Hub (BETA · Local / Cloud)")}</option>
                      <option value="gemini_tts" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Google Gemini TTS")}</option>
                      <option value="google_cloud_tts" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Google Cloud TTS (Chirp 3 HD)")}</option>
                      <option value="piper" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Piper ONNX (Offline)")}</option>
                      <option value="kokoro" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Kokoro-82M (Offline)")}</option>
                      <option value="elevenlabs" style={{ background: "#14161c", color: "#f3f4f6" }}>ElevenLabs</option>
                      <option value="voicestudio" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("VoiceStudio Local")}</option>
                      <option value="openai" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("OpenAI TTS")}</option>
                      <option value="custom_api" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("API HTTP Personalizada")}</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Idioma TTS por defecto")}{" "}<select
                      className="studio-input"
                      value={appSettings.defaultTtsLanguage}
                      onChange={(e) => updateAppSettings({ defaultTtsLanguage: e.target.value })}
                    >
                      <option value="es" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Español (es)")}</option>
                      <option value="en" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Inglés (en)")}</option>
                      <option value="pt" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Portugués (pt)")}</option>
                      <option value="fr" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Francés (fr)")}</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Velocidad (")}{appSettings.defaultTtsSpeed.toFixed(2)}×)
                    <input
                      type="range"
                      min={0.6}
                      max={1.6}
                      step={0.05}
                      value={appSettings.defaultTtsSpeed}
                      onChange={(e) => updateAppSettings({ defaultTtsSpeed: Number(e.target.value) })}
                    />
                  </label>
                </div>

                {/* ElevenLabs / Neural Fine-Tuning defaults */}
                <div
                  className="rounded-xl p-3 grid grid-cols-3 gap-2.5"
                  style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}
                >
                  <label className="flex flex-col gap-0.5 text-[10.5px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Estabilidad (")}{Math.round(appSettings.elevenlabsStability * 100)}%)
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={appSettings.elevenlabsStability}
                      onChange={(e) => updateAppSettings({ elevenlabsStability: Number(e.target.value) })}
                    />
                  </label>
                  <label className="flex flex-col gap-0.5 text-[10.5px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Similitud (")}{Math.round(appSettings.elevenlabsSimilarity * 100)}%)
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={appSettings.elevenlabsSimilarity}
                      onChange={(e) => updateAppSettings({ elevenlabsSimilarity: Number(e.target.value) })}
                    />
                  </label>
                  <label className="flex flex-col gap-0.5 text-[10.5px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Expresividad (")}{Math.round(appSettings.elevenlabsStyle * 100)}%)
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={appSettings.elevenlabsStyle}
                      onChange={(e) => updateAppSettings({ elevenlabsStyle: Number(e.target.value) })}
                    />
                  </label>
                </div>

                <label className="flex items-center gap-2 text-[11.5px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={appSettings.ttsAutoSubtitles}
                    onChange={(e) => updateAppSettings({ ttsAutoSubtitles: e.target.checked })}
                  />
                  {tx("Generar subtítulos sincronizados con Whisper automáticamente al sintetizar voz")}{" "}</label>

                <div
                  className="rounded-xl p-3 flex flex-wrap items-center justify-between gap-3"
                  style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}
                >
                  <div className="min-w-0">
                    <div className="text-[11.5px] font-semibold">
                      {tx("¿Buscas instalar modelos locales o configurar claves API?")}
                    </div>
                    <div className="text-[10.5px]" style={{ color: "var(--text-muted)" }}>
                      {tx("Administra modelos de Hugging Face, Piper, Kokoro y runtimes Python en el Hub de Modelos TTS, o tus claves en APIs y Credenciales.")}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      className="studio-btn studio-btn-accent !px-3 !py-1.5 !text-[11px]"
                      onClick={() => setSection("tts_hub")}
                    >
                      <Sparkles size={12} /> {tx("Abrir Hub de Modelos")}
                    </button>
                    <button
                      type="button"
                      className="studio-btn !px-3 !py-1.5 !text-[11px]"
                      onClick={() => setSection("apis")}
                    >
                      <KeyRound size={12} /> {tx("Claves API")}
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* ============================================================= */}
            {/* 8B. HUB DE MODELOS TTS (HUGGING FACE, ONNX Y RUNTIMES)         */}
            {/* ============================================================= */}
            {section === "tts_hub" && <TtsModelHubPanel />}

            {/* ============================================================= */}
            {/* 9. APIS Y CREDENCIALES (SEPARADO)                             */}
            {/* ============================================================= */}
            {section === "apis" && <ProvidersSettingsPanel mode="apis" />}

            {section === "fonts" && <FontsSettingsPanel />}

            {section === "libraries" && <LibrariesSettingsPanel />}

            {section === "community_packs" && <CommunityPacksSettingsPanel />}

            {/* ============================================================= */}
            {/* 10-12. RED LOCAL, REMOTO Y MCP                                */}
            {/* ============================================================= */}
            {section === "network" && <ConnectivitySettingsPanel view="network" />}
            {section === "remote" && <ConnectivitySettingsPanel view="remote" />}
            {section === "mcp" && <ConnectivitySettingsPanel view="mcp" />}

            {/* ============================================================= */}
            {/* 13. ALMACENAMIENTO (RENOMBRADO DE CACHÉ DE LIBRERÍAS)         */}
            {/* ============================================================= */}
            {section === "storage" && (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-[13.5px] font-bold mb-1">{tx("Almacenamiento, Proyectos, Modelos y Caché")}</h3>
                    <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {tx("Desglose real del espacio ocupado en disco por Storia Studio y políticas de caché de librerías externas.")}{" "}</p>
                  </div>
                  <button className="studio-btn !p-1.5" onClick={() => void loadStorageStats()} title={tx("Recalcular uso en disco")}>
                    <RefreshCw size={13} className={loadingStorage ? "animate-spin" : ""} />
                  </button>
                </div>

                {/* Total Storage Summary + Visual Distribution Bar */}
                <div
                  className="rounded-xl p-3.5 flex flex-col gap-2.5"
                  style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11.5px] font-semibold">{tx("Espacio total usado por Storia Studio")}</span>
                    <span className="text-[16px] font-extrabold font-mono-code" style={{ color: "var(--accent-primary)" }}>
                      {formatBytes(storageStats?.totalBytes ?? 0)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-black/40">
                    <div
                      style={{
                        width: `${Math.max(2, ((storageStats?.projects.bytes ?? 0) / totalStorage) * 100)}%`,
                        background: "#f7c8d6",
                      }}
                      title={tx("Proyectos y assets")}
                    />
                    <div
                      style={{
                        width: `${Math.max(1, ((storageStats?.exports.bytes ?? 0) / totalStorage) * 100)}%`,
                        background: "#ffd447",
                      }}
                      title={tx("Videos exportados MP4")}
                    />
                    <div
                      style={{
                        width: `${Math.max(1, ((storageStats?.models.bytes ?? 0) / totalStorage) * 100)}%`,
                        background: "#a855f7",
                      }}
                      title={tx("Modelos IA locales")}
                    />
                    <div
                      style={{
                        width: `${Math.max(1, ((storageStats?.cache.totalBytes ?? 0) / totalStorage) * 100)}%`,
                        background: "#4ce6c8",
                      }}
                      title={tx("Caché de librerías")}
                    />
                  </div>
                </div>

                {/* 4 Breakdown Cards */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl p-3" style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}>
                    <div className="text-[10px] uppercase flex items-center gap-1.5" style={{ color: "var(--text-muted)" }}>
                      <span className="w-2 h-2 rounded-full bg-[#f7c8d6]" /> {tx("Proyectos y Assets")}{" "}</div>
                    <div className="text-[16px] font-bold font-mono-code mt-0.5">
                      {formatBytes(storageStats?.projects.bytes ?? 0)}
                    </div>
                    <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                      {storageStats?.projects.count ?? 0} {tx("proyectos ·")}{" "}{storageStats?.projects.files ?? 0} {tx("archivos")}{" "}</div>
                  </div>

                  <div className="rounded-xl p-3" style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}>
                    <div className="text-[10px] uppercase flex items-center gap-1.5" style={{ color: "var(--text-muted)" }}>
                      <span className="w-2 h-2 rounded-full bg-[#ffd447]" /> {tx("Exportaciones MP4 / SRT")}{" "}</div>
                    <div className="text-[16px] font-bold font-mono-code mt-0.5">
                      {formatBytes(storageStats?.exports.bytes ?? 0)}
                    </div>
                    <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                      {storageStats?.exports.files ?? 0} {tx("archivos renderizados")}{" "}</div>
                  </div>

                  <div className="rounded-xl p-3" style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}>
                    <div className="text-[10px] uppercase flex items-center gap-1.5" style={{ color: "var(--text-muted)" }}>
                      <span className="w-2 h-2 rounded-full bg-[#a855f7]" /> {tx("Modelos IA Locales (TTS)")}{" "}</div>
                    <div className="text-[16px] font-bold font-mono-code mt-0.5">
                      {formatBytes(storageStats?.models.bytes ?? 0)}
                    </div>
                    <div className="text-[10px] truncate font-mono-code" style={{ color: "var(--text-muted)" }}>
                      {storageStats?.models.files ?? 0} {tx("archivos · Piper / Kokoro")}{" "}</div>
                  </div>

                  <div className="rounded-xl p-3" style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}>
                    <div className="text-[10px] uppercase flex items-center gap-1.5" style={{ color: "var(--text-muted)" }}>
                      <span className="w-2 h-2 rounded-full bg-[#4ce6c8]" /> {tx("Caché de Librerías")}{" "}</div>
                    <div className="text-[16px] font-bold font-mono-code mt-0.5">
                      {formatBytes(storageStats?.cache.totalBytes ?? 0)}
                    </div>
                    <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                      {storageStats?.cache.svgFiles ?? 0} {tx("SVGs ·")}{" "}{storageStats?.cache.audioFiles ?? 0} {tx("audios ·")}{" "}{storageStats?.cache.searchEntries ?? 0} {tx("búsquedas")}{" "}</div>
                  </div>
                </div>

                {/* Cache Policies */}
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Límite máximo de caché (")}{appSettings.maxCacheSizeMb} {tx("MB)")}{" "}<input
                      type="range"
                      min={256}
                      max={8192}
                      step={256}
                      value={appSettings.maxCacheSizeMb}
                      onChange={(e) => updateAppSettings({ maxCacheSizeMb: Number(e.target.value) })}
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Retención de caché (")}{appSettings.cacheTtlDays} {tx("días)")}{" "}<input
                      type="range"
                      min={7}
                      max={90}
                      step={1}
                      value={appSettings.cacheTtlDays}
                      onChange={(e) => updateAppSettings({ cacheTtlDays: Number(e.target.value) })}
                    />
                  </label>
                </div>

                <label className="flex items-center gap-2 text-[11.5px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={appSettings.autoCacheLibraries}
                    onChange={(e) => updateAppSettings({ autoCacheLibraries: e.target.checked })}
                  />
                  {tx("Guardar automáticamente búsquedas y archivos de Openverse, Wikimedia e Iconify en caché local")}{" "}</label>

                <div
                  className="rounded-xl p-3 flex items-center justify-between gap-3"
                  style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}
                >
                  <div className="min-w-0">
                    <div className="text-[11.5px] font-medium">{tx("Limpiar caché temporal de librerías")}</div>
                    <div className="text-[10px] font-mono-code truncate" style={{ color: "var(--text-muted)" }}>
                      {storageStats?.cache.cacheDir ?? "models/cache/libraries"}
                    </div>
                  </div>
                  <button
                    disabled={clearingCache}
                    onClick={() => void handleClearCache()}
                    className="studio-btn !px-3 !py-1.5 !text-[11px] shrink-0"
                    style={{ color: "var(--accent-danger)", borderColor: "rgba(255,100,112,0.35)" }}
                  >
                    {clearingCache ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                    {tx("Vaciar caché")}{" "}</button>
                </div>
              </>
            )}

            {/* ============================================================= */}
            {/* 14. HARDWARE (SEPARADO)                                       */}
            {/* ============================================================= */}
            {section === "hardware" && (
              <>
                <div>
                  <h3 className="text-[13.5px] font-bold mb-1">{tx("Hardware, GPU y Rendimiento")}</h3>
                  <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {tx("Diagnóstico de CPU, RAM y codificadores acelerados por GPU detectados en tu equipo.")}{" "}</p>
                </div>

                <div
                  className="rounded-xl p-3.5 flex flex-col gap-2 text-[11.5px] font-mono-code"
                  style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}
                >
                  <div className="flex justify-between gap-2">
                    <span style={{ color: "var(--text-muted)" }}>{tx("Procesador:")}</span>
                    <span className="truncate text-right">{storageStats?.runtime.cpuModel ?? tx("Detectando…")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--text-muted)" }}>{tx("Núcleos / Hilos CPU:")}</span>
                    <span>{capabilities?.cpus ?? storageStats?.runtime.cpus ?? "—"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--text-muted)" }}>{tx("Memoria RAM (Libre / Total):")}</span>
                    <span>
                      {storageStats
                        ? tx("{{v0}} GB / {{v1}} GB", { v0: storageStats.runtime.freeMemGb, v1: storageStats.runtime.totalMemGb })
                        : capabilities
                          ? `${capabilities.totalMemGb} GB`
                          : "—"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--text-muted)" }}>{tx("Codificador recomendado:")}</span>
                    <span style={{ color: "var(--accent-teal)" }}>{capabilities?.recommendedEncoder ?? tx("libx264")}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span style={{ color: "var(--text-muted)" }}>{tx("Codificadores GPU/CPU:")}</span>
                    <span className="text-right">
                      {capabilities
                        ? [
                            capabilities.encoders.h264_nvenc ? "H.264 NVENC" : null,
                            capabilities.encoders.hevc_nvenc ? "HEVC NVENC" : null,
                            capabilities.encoders.av1_nvenc ? "AV1 NVENC" : null,
                            capabilities.encoders.h264_amf ? "H.264 AMF (AMD)" : null,
                            capabilities.encoders.hevc_amf ? "HEVC AMF (AMD)" : null,
                            capabilities.encoders.av1_amf ? "AV1 AMF (AMD)" : null,
                            capabilities.encoders.h264_videotoolbox ? "H.264 VideoToolbox" : null,
                            capabilities.encoders.hevc_videotoolbox ? "HEVC VideoToolbox" : null,
                            capabilities.encoders.h264_qsv ? "H.264 QuickSync (QSV)" : null,
                            capabilities.encoders.h264_vaapi ? "H.264 VAAPI" : null,
                            capabilities.encoders.libx264 ? "libx264 (CPU)" : null,
                            capabilities.encoders.libx265 ? "libx265 (CPU)" : null,
                          ]
                            .filter(Boolean)
                            .join(", ") || tx("Ninguno")
                        : "—"}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Tope máximo de workers paralelos (")}{appSettings.maxParallelWorkers})
                    <input
                      type="range"
                      min={1}
                      max={8}
                      step={1}
                      value={appSettings.maxParallelWorkers}
                      onChange={(e) => updateAppSettings({ maxParallelWorkers: Number(e.target.value) })}
                    />
                  </label>
                </div>

                <label className="flex items-center gap-2 text-[11.5px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={appSettings.hardwareAcceleration}
                    onChange={(e) => updateAppSettings({ hardwareAcceleration: e.target.checked })}
                  />
                  {tx("Habilitar aceleración por hardware (WebGL2 GPU + NVIDIA NVENC cuando esté disponible)")}{" "}</label>
              </>
            )}

            {/* ============================================================= */}
            {/* 15. SISTEMA (SEPARADO)                                        */}
            {/* ============================================================= */}
            {section === "system" && (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-[13.5px] font-bold mb-1">{tx("Entorno del Sistema y Servidor Local")}</h3>
                    <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {tx("Información del sistema operativo, motor Node.js, FFmpeg, tiempo de ejecución y nivel de registro.")}{" "}</p>
                  </div>
                  <button className="studio-btn !p-1.5" onClick={() => void loadStorageStats()} title={tx("Refrescar estado")}>
                    <RefreshCw size={13} className={loadingStorage ? "animate-spin" : ""} />
                  </button>
                </div>

                <div
                  className="rounded-xl p-3.5 flex flex-col gap-2 text-[11.5px] font-mono-code"
                  style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}
                >
                  <div className="flex justify-between">
                    <span style={{ color: "var(--text-muted)" }}>{tx("Sistema operativo:")}</span>
                    <span>
                      {storageStats
                        ? `${storageStats.runtime.platform} (${storageStats.runtime.arch}) · ${storageStats.runtime.osRelease}`
                        : capabilities?.platform ?? "—"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--text-muted)" }}>{tx("Runtime Node.js:")}</span>
                    <span>{storageStats?.runtime.nodeVersion ?? "—"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--text-muted)" }}>{tx("FFmpeg instalado:")}</span>
                    <span style={{ color: capabilities?.ffmpegVersion ? "var(--accent-teal)" : "var(--accent-danger)" }}>
                      {capabilities?.ffmpegVersion ? tx("Sí ({{v0}})", { v0: capabilities.ffmpegVersion }) : tx("No detectado")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--text-muted)" }}>{tx("Servidor escuchando en:")}</span>
                    <span>
                      {storageStats ? `${storageStats.runtime.listeningHost}:${storageStats.runtime.listeningPort}` : "—"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--text-muted)" }}>{tx("Tiempo activo (Uptime):")}</span>
                    <span>{storageStats ? formatUptime(storageStats.runtime.uptimeSec) : "—"}</span>
                  </div>
                </div>

                <label className="flex flex-col gap-1 text-[11px] max-w-xs" style={{ color: "var(--text-secondary)" }}>
                  {tx("Nivel de detalle en registros (Logs)")}{" "}<select
                    className="studio-input"
                    value={appSettings.logVerbosity}
                    onChange={(e) => updateAppSettings({ logVerbosity: e.target.value as typeof appSettings.logVerbosity })}
                  >
                    <option value="minimal" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Mínimo (Solo errores)")}</option>
                    <option value="normal" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Normal (Recomendado)")}</option>
                    <option value="verbose" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Detallado (Diagnóstico)")}</option>
                  </select>
                </label>

                <div
                  className="rounded-xl p-3 flex items-center justify-between gap-3"
                  style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}
                >
                  <div className="min-w-0">
                    <div className="text-[11.5px] font-medium">
                      {tx("Mantener en segundo plano al cerrar (Bandeja del sistema)")}
                    </div>
                    <div className="text-[10.5px]" style={{ color: "var(--text-muted)" }}>
                      {isDesktopShell
                        ? closeToTray
                          ? tx("Activo (predeterminado): cerrar la ventana oculta Storia en la bandeja para mantener tareas programadas, tokens OAuth y túneles activos (clic derecho para abrir o salir).")
                          : tx("Desactivado: cerrar la ventana detiene de inmediato el servidor local, FFmpeg, Chromium, Python y túneles.")
                        : tx("Disponible en la aplicación de escritorio (Windows, macOS y Linux) con icono persistente en la bandeja del sistema.")}
                    </div>
                  </div>
                  <label className="inline-flex items-center gap-2 shrink-0 cursor-pointer">
                    <input
                      type="checkbox"
                      disabled={!isDesktopShell || savingCloseToTray}
                      checked={closeToTray}
                      onChange={(e) => void handleToggleCloseToTray(e.target.checked)}
                    />
                    <span className="text-[11px] font-medium" style={{ color: "var(--text-secondary)" }}>
                      {closeToTray ? tx("Segundo plano") : tx("Cerrar todo")}
                    </span>
                  </label>
                </div>

                <div
                  className="rounded-xl p-3 flex items-center justify-between gap-3"
                  style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}
                >
                  <div className="min-w-0">
                    <div className="text-[11.5px] font-medium">{tx("Asistente de configuración inicial (Onboarding)")}</div>
                    <div className="text-[10.5px]" style={{ color: "var(--text-muted)" }}>
                      {tx("Vuelve a abrir el asistente para revisar carpetas de proyectos, modelos IA, librerías o túneles.")}{" "}</div>
                  </div>
                  <button
                    type="button"
                    className="studio-btn !px-3 !py-1.5 !text-[11px] shrink-0"
                    onClick={async () => {
                      try {
                        const st = await studioApi.getOnboardingStatus();
                        setOnboardingStatus(st);
                        setOpen(false);
                        setOnboardingOpen(true);
                      } catch {
                        setBusyNotice(tx("El asistente de configuración solo está disponible en el equipo local."));
                        window.setTimeout(() => setBusyNotice(null), 2600);
                      }
                    }}
                  >
                    {tx("Abrir asistente")}{" "}</button>
                </div>
              </>
            )}

            {/* ============================================================= */}
            {/* 16. ACTUALIZACIONES                                           */}
            {/* ============================================================= */}
            {section === "updates" && <UpdatesSettingsPanel />}

            {/* ============================================================= */}
            {/* 17. SOBRE NOSOTROS                                            */}
            {/* ============================================================= */}
            {section === "about" && (
              <>
                <div
                  className="rounded-2xl p-5 flex flex-col gap-3"
                  style={{
                    background:
                      "radial-gradient(circle at 90% 15%, rgba(247,200,214,0.2), transparent 55%), var(--glass-hover)",
                    border: "1px solid var(--border-strong)",
                  }}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src="/favicon.svg"
                      alt="Storia Studio"
                      className="w-11 h-11 rounded-xl shrink-0 shadow-lg border border-white/15"
                    />
                    <div>
                      <h3 className="text-[16px] font-extrabold tracking-tight flex items-center gap-2">
                        Storia Studio
                        <span
                          className="text-[10px] font-mono-code px-2 py-0.5 rounded-full"
                          style={{ background: "var(--glass-active)", color: "var(--accent-primary)" }}
                        >
                          v0.2.5
                        </span>
                      </h3>
                      <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                        {tx("Editor NLE 2D Profesional · Local-First · Potenciado por IA y MCP")}{" "}</div>
                    </div>
                  </div>

                  <p className="text-[12px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    <strong>Storia Studio</strong> {tx("es un estudio de creación y animación de video 2D diseñado para creadores de contenido narrativo, educativo y cinematográfico. Combina un motor determinista WebGL2 a 60 FPS, física de resortes y curvas tipo Remotion, subtítulos dinámicos nivel CapCut, personajes articulados, edición de código SVG en tiempo real y exportación MP4 paralela con Motion Blur.")}{" "}</p>

                  <p className="text-[12px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    {tx("Su arquitectura local-first mantiene tus proyectos, modelos de voz y credenciales cifradas (AES-256-GCM) bajo tu control total, al mismo tiempo que permite colaborar en vivo con agentes de IA mediante el protocolo")}{" "}<strong>{tx("Model Context Protocol (MCP)")}</strong>.
                  </p>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t text-[10.5px]" style={{ borderColor: "var(--border-subtle)" }}>
                    <div className="rounded-lg p-2 bg-black/20">
                      <div className="font-bold flex items-center gap-1" style={{ color: "var(--accent-primary)" }}>
                        <Sparkles size={11} /> {tx("Motor Visual")}{" "}</div>
                      <div style={{ color: "var(--text-muted)" }}>{tx("PixiJS v8 · WebGL2 · Remotion Math")}</div>
                    </div>
                    <div className="rounded-lg p-2 bg-black/20">
                      <div className="font-bold flex items-center gap-1" style={{ color: "var(--accent-teal)" }}>
                        <Film size={11} /> {tx("Exportación")}{" "}</div>
                      <div style={{ color: "var(--text-muted)" }}>{tx("FFmpeg NVENC/CPU · -16 LUFS")}</div>
                    </div>
                    <div className="rounded-lg p-2 bg-black/20">
                      <div className="font-bold flex items-center gap-1" style={{ color: "var(--accent-gold)" }}>
                        <Bot size={11} /> {tx("Automatización")}{" "}</div>
                      <div style={{ color: "var(--text-muted)" }}>{tx("68+ Tools MCP · Bóveda aislada")}</div>
                    </div>
                  </div>
                </div>

                {/* Discord Community Card */}
                <div
                  className="rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(88, 101, 242, 0.16), rgba(88, 101, 242, 0.05))",
                    border: "1px solid rgba(88, 101, 242, 0.36)",
                  }}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{ background: "#5865F2", color: "#ffffff" }}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        width="20"
                        height="20"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-bold">{tx("Comunidad Oficial en Discord")}</div>
                      <p className="text-[11px] mt-0.5 leading-snug" style={{ color: "var(--text-secondary)" }}>
                        {tx("Únete para conocer novedades, actualizaciones Estable/Nightly, soporte y futuras integraciones dentro de Storia Studio.")}{" "}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="studio-btn !px-3.5 !py-2 !text-[11.5px] font-semibold shrink-0"
                    style={{ background: "#5865F2", color: "#ffffff", borderColor: "transparent" }}
                    onClick={() => {
                      const discordUrl = "https://discord.gg/ahJM3hyFWr";
                      const tauriInvoke = (
                        window as unknown as {
                          __TAURI__?: {
                            core?: {
                              invoke?: (cmd: string, args?: Record<string, unknown>) => Promise<unknown>;
                            };
                          };
                        }
                      ).__TAURI__?.core?.invoke;
                      if (tauriInvoke) {
                        void tauriInvoke("open_external_url", { url: discordUrl }).catch(() => {
                          window.open(discordUrl, "_blank", "noopener,noreferrer");
                        });
                      } else {
                        window.open(discordUrl, "_blank", "noopener,noreferrer");
                      }
                    }}
                  >
                    <ExternalLink size={12} /> {tx("Unirse a Discord")}{" "}</button>
                </div>
              </>
            )}

            {/* ============================================================= */}
            {/* 18. CRÉDITOS Y ATRIBUCIONES                                   */}
            {/* ============================================================= */}
            {section === "credits" && <CreditsSettingsPanel />}
          </div>
        </div>
      </div>
    </div>
  );
};
