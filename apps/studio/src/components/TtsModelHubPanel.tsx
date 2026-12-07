import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Download,
  ExternalLink,
  HardDrive,
  KeyRound,
  Loader2,
  Lock,
  Pause,
  Play,
  RefreshCw,
  Search,
  Sparkles,
  Terminal,
  Trash2,
  Volume2,
  Wrench,
  X,
  XCircle,
} from "lucide-react";
import {
  HfInstallJob,
  RuntimeInstallPreset,
  studioApi,
  TtsHubModelEntry,
  TtsHubOverviewResponse,
  TtsVoiceInfo,
} from "../lib/api";
import { useStudioStore } from "../store/useStudioStore";
import { tx, useUiText } from "../i18n";

type HubTab = "curated" | "explore" | "onnx" | "installed" | "runtimes";
type CuratedFilter = "all" | "compatible" | "spanish" | "onnx" | "expressive";

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 MB";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
}

function compatVisual(status: TtsHubModelEntry["compatibility"]["status"]): {
  label: string;
  color: string;
  bg: string;
  border: string;
  icon: React.ReactNode;
} {
  switch (status) {
    case "optimal":
      return {
        label: "Óptimo",
        color: "#6ee7b7",
        bg: "rgba(16, 185, 129, 0.12)",
        border: "rgba(16, 185, 129, 0.30)",
        icon: <CheckCircle2 size={10} />,
      };
    case "compatible":
      return {
        label: "Compatible",
        color: "#7dd3fc",
        bg: "rgba(56, 189, 248, 0.12)",
        border: "rgba(56, 189, 248, 0.30)",
        icon: <Check size={10} />,
      };
    case "tight":
      return {
        label: "Ajustado",
        color: "#fcd34d",
        bg: "rgba(250, 204, 21, 0.12)",
        border: "rgba(250, 204, 21, 0.30)",
        icon: <AlertTriangle size={10} />,
      };
    case "incompatible":
      return {
        label: "Incompatible",
        color: "#fca5a5",
        bg: "rgba(239, 68, 68, 0.12)",
        border: "rgba(239, 68, 68, 0.30)",
        icon: <XCircle size={10} />,
      };
  }
}

export interface TtsModelHubPanelProps {
  onUseModelInStudio?: (repoId: string) => void;
}

export const TtsModelHubPanel: React.FC<TtsModelHubPanelProps> = ({ onUseModelInStudio }) => {
  const { language: uiLanguage } = useUiText();
  const setBusyNotice = useStudioStore((s) => s.setBusyNotice);
  const setSettingsModalOpen = useStudioStore((s) => s.setSettingsModalOpen);
  const setActiveView = useStudioStore((s) => s.setActiveView);
  const setActiveLeftTab = useStudioStore((s) => s.setActiveLeftTab);

  const [hub, setHub] = useState<TtsHubOverviewResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<HubTab>("curated");
  const [curatedFilter, setCuratedFilter] = useState<CuratedFilter>("all");

  // Collapsible Hugging Face Token panel
  const [showHfAuth, setShowHfAuth] = useState(false);
  const [hfTokenInput, setHfTokenInput] = useState("");
  const [verifyingToken, setVerifyingToken] = useState(false);
  const [useInferenceApi, setUseInferenceApi] = useState(false);

  // Live HF Explore state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLang, setSearchLang] = useState("all");
  const [searchSort, setSearchSort] = useState<"downloads" | "trending" | "likes" | "lastModified">("downloads");
  const [onlyCompatible, setOnlyCompatible] = useState(true);
  const [exploreItems, setExploreItems] = useState<TtsHubModelEntry[]>([]);
  const [searching, setSearching] = useState(false);
  const [exploreWarning, setExploreWarning] = useState<string | null>(null);
  const [directRepoInput, setDirectRepoInput] = useState("");

  // Quick ONNX Voices (Piper & Kokoro)
  const [onnxProvider, setOnnxProvider] = useState<"piper" | "kokoro">("piper");
  const [onnxVoices, setOnnxVoices] = useState<TtsVoiceInfo[]>([]);
  const [loadingOnnx, setLoadingOnnx] = useState(false);
  const [installingOnnxId, setInstallingOnnxId] = useState<string | null>(null);

  // Active jobs & details
  const [activeJobs, setActiveJobs] = useState<Record<string, HfInstallJob>>({});
  const [expandedRepoId, setExpandedRepoId] = useState<string | null>(null);
  const [detailFiles, setDetailFiles] = useState<
    Record<string, { loading: boolean; files?: { filename: string; sizeBytes: number }[]; totalBytes?: number; error?: string }>
  >({});

  // Runtime install/uninstall & audio test
  const [busyRuntime, setBusyRuntime] = useState<{ preset: RuntimeInstallPreset; action: "install" | "uninstall" } | null>(null);
  const [uninstallingRepo, setUninstallingRepo] = useState<string | null>(null);
  const [testPhrase, setTestPhrase] = useState(() =>
    tx("Hola, esta es una prueba de voz neuronal en Storia Studio."),
  );
  const [testingKey, setTestingKey] = useState<string | null>(null);
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    };
  }, []);

  const notify = useCallback(
    (kind: "ok" | "err", text: string) => {
      setBanner({ kind, text });
      setBusyNotice(text);
      window.setTimeout(() => setBusyNotice(null), 3200);
    },
    [setBusyNotice],
  );

  const loadHub = useCallback(
    async (refresh = false) => {
      setLoading(true);
      try {
        const res = await studioApi.getTtsHubOverview(refresh);
        setHub(res);
        setUseInferenceApi(res.config.huggingfaceUseInferenceApi);
        const jobMap: Record<string, HfInstallJob> = {};
        for (const j of res.jobs) {
          if (j.status === "queued" || j.status === "downloading") {
            jobMap[j.repoId] = j;
          }
        }
        setActiveJobs((prev) => ({ ...prev, ...jobMap }));
      } catch (err) {
        notify("err", err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    },
    [notify],
  );

  const loadOnnxVoices = useCallback(
    async (prov: "piper" | "kokoro", refresh = false) => {
      setLoadingOnnx(true);
      try {
        const res = await studioApi.listTtsVoices(prov, refresh);
        setOnnxVoices(res.voices);
      } catch (err) {
        notify("err", err instanceof Error ? err.message : String(err));
      } finally {
        setLoadingOnnx(false);
      }
    },
    [notify],
  );

  useEffect(() => {
    void loadHub(false);
  }, [loadHub, uiLanguage]);

  useEffect(() => {
    if (activeTab === "onnx") {
      void loadOnnxVoices(onnxProvider, false);
    }
  }, [activeTab, onnxProvider, loadOnnxVoices]);

  const runningJobs = useMemo(
    () => Object.values(activeJobs).filter((j) => j.status === "queued" || j.status === "downloading"),
    [activeJobs],
  );

  useEffect(() => {
    if (runningJobs.length === 0) return;
    const timer = window.setInterval(() => {
      for (const job of runningJobs) {
        void studioApi
          .getHfInstallJob(job.id)
          .then(({ job: updated }) => {
            setActiveJobs((prev) => ({ ...prev, [updated.repoId]: updated }));
            if (updated.status === "completed") {
              notify(
                "ok",
                tx("Modelo {{v0}} instalado localmente ({{v1}}).", {
                  v0: updated.repoId,
                  v1: formatBytes(updated.totalBytes),
                }),
              );
              void loadHub(true);
            } else if (updated.status === "failed") {
              notify("err", updated.error ?? tx("Error descargando {{v0}}", { v0: updated.repoId }));
            }
          })
          .catch(() => {});
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [runningJobs, loadHub, notify]);

  const runExploreSearch = useCallback(async () => {
    setSearching(true);
    setExploreWarning(null);
    try {
      const res = await studioApi.searchHfTtsModels({
        q: searchQuery.trim() || undefined,
        language: searchLang !== "all" ? searchLang : undefined,
        sort: searchSort,
        limit: 24,
        onlyCompatible,
      });
      setExploreItems(res.items);
      if (res.warning) setExploreWarning(res.warning);
    } catch (err) {
      setExploreWarning(err instanceof Error ? err.message : String(err));
    } finally {
      setSearching(false);
    }
  }, [searchQuery, searchLang, searchSort, onlyCompatible]);

  useEffect(() => {
    if (activeTab === "explore" && exploreItems.length === 0 && !searching) {
      void runExploreSearch();
    }
  }, [activeTab, exploreItems.length, searching, runExploreSearch]);

  const localAdminAllowed = hub?.security?.localAdminAllowed ?? true;
  const installedRuntimesCount = useMemo(
    () => (hub?.runtimePresets ?? []).filter((r) => r.installed).length,
    [hub?.runtimePresets],
  );

  const handleVerifyAndSaveHfToken = async () => {
    if (!hfTokenInput.trim() && !hub?.account.hasToken) return;
    setVerifyingToken(true);
    try {
      const res = await studioApi.verifyHfToken({
        token: hfTokenInput.trim() || undefined,
        save: Boolean(hfTokenInput.trim()),
      });
      if (res.account.authenticated) {
        setHfTokenInput("");
        setShowHfAuth(false);
        notify(
          "ok",
          tx("Cuenta Hugging Face conectada: @{{v0}} ({{v1}}).", {
            v0: res.account.username ?? "usuario",
            v1: res.account.plan ?? "Free",
          }),
        );
        await loadHub(true);
      } else {
        notify("err", res.account.error ?? tx("Token de Hugging Face inválido."));
      }
    } catch (err) {
      notify("err", err instanceof Error ? err.message : String(err));
    } finally {
      setVerifyingToken(false);
    }
  };

  const handleToggleInferenceApi = async (enabled: boolean) => {
    setUseInferenceApi(enabled);
    try {
      await studioApi.updateTtsConfig({ huggingfaceUseInferenceApi: enabled });
      await loadHub(false);
      notify(
        "ok",
        enabled
          ? tx("Hugging Face Inference API activada como respaldo cloud.")
          : tx("Modo 100% local activado para modelos Hugging Face."),
      );
    } catch (err) {
      notify("err", err instanceof Error ? err.message : String(err));
    }
  };

  const handleStartInstall = async (repoId: string) => {
    try {
      const { job } = await studioApi.installHfTtsModel(repoId);
      setActiveJobs((prev) => ({ ...prev, [job.repoId]: job }));
      notify("ok", tx("Descarga iniciada para {{v0}}…", { v0: job.repoId }));
    } catch (err) {
      notify("err", err instanceof Error ? err.message : String(err));
    }
  };

  const handleCancelInstall = async (job: HfInstallJob) => {
    try {
      const res = await studioApi.cancelHfInstallJob(job.id);
      setActiveJobs((prev) => ({ ...prev, [job.repoId]: res.job }));
      notify("ok", tx("Descarga de {{v0}} cancelada y temporales eliminados.", { v0: job.repoId }));
      void loadHub(true);
    } catch (err) {
      notify("err", err instanceof Error ? err.message : String(err));
    }
  };

  const handleUninstallModel = async (repoId: string) => {
    setUninstallingRepo(repoId);
    try {
      await studioApi.uninstallHfTtsModel(repoId);
      notify("ok", tx("Modelo {{v0}} eliminado del disco.", { v0: repoId }));
      await loadHub(true);
    } catch (err) {
      notify("err", err instanceof Error ? err.message : String(err));
    } finally {
      setUninstallingRepo(null);
    }
  };

  const handleInstallRuntime = async (preset: RuntimeInstallPreset) => {
    setBusyRuntime({ preset, action: "install" });
    notify("ok", tx("Instalando runtime Python ({{v0}})… puede tardar 1-2 minutos.", { v0: preset }));
    try {
      await studioApi.installTtsRuntimePreset(preset);
      await loadHub(true);
      notify("ok", tx("Runtime '{{v0}}' instalado y listo.", { v0: preset }));
    } catch (err) {
      notify("err", err instanceof Error ? err.message : String(err));
    } finally {
      setBusyRuntime(null);
    }
  };

  const handleUninstallRuntime = async (preset: RuntimeInstallPreset, label: string) => {
    setBusyRuntime({ preset, action: "uninstall" });
    notify("ok", tx("Desinstalando runtime {{v0}}…", { v0: label }));
    try {
      await studioApi.uninstallTtsRuntimePreset(preset);
      await loadHub(true);
      notify("ok", tx("Runtime '{{v0}}' eliminado correctamente.", { v0: label }));
    } catch (err) {
      notify("err", err instanceof Error ? err.message : String(err));
    } finally {
      setBusyRuntime(null);
    }
  };

  const handleInstallOnnxVoice = async (modelId: string) => {
    setInstallingOnnxId(modelId);
    try {
      const res = await studioApi.installTtsModel(onnxProvider, modelId);
      notify(
        "ok",
        tx("Voz {{v0}} instalada ({{v1}} MB).", {
          v0: res.modelId,
          v1: (res.totalBytes / (1024 * 1024)).toFixed(1),
        }),
      );
      await Promise.all([loadOnnxVoices(onnxProvider, true), loadHub(true)]);
    } catch (err) {
      notify("err", err instanceof Error ? err.message : String(err));
    } finally {
      setInstallingOnnxId(null);
    }
  };

  const handleToggleDetails = async (repoId: string) => {
    if (expandedRepoId === repoId) {
      setExpandedRepoId(null);
      return;
    }
    setExpandedRepoId(repoId);
    if (!detailFiles[repoId]) {
      setDetailFiles((prev) => ({ ...prev, [repoId]: { loading: true } }));
      try {
        const res = await studioApi.getHfTtsModelDetails(repoId);
        setDetailFiles((prev) => ({
          ...prev,
          [repoId]: { loading: false, files: res.files, totalBytes: res.totalWeightBytes },
        }));
      } catch (err) {
        setDetailFiles((prev) => ({
          ...prev,
          [repoId]: { loading: false, error: err instanceof Error ? err.message : String(err) },
        }));
      }
    }
  };

  const playTestAudio = async (
    key: string,
    payload: Parameters<typeof studioApi.previewTtsAudio>[0],
  ) => {
    if (playingKey === key) {
      audioRef.current?.pause();
      setPlayingKey(null);
      return;
    }
    setTestingKey(key);
    try {
      const blob = await studioApi.previewTtsAudio(payload);
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
      const url = URL.createObjectURL(blob);
      audioUrlRef.current = url;
      const audio = new Audio(url);
      audioRef.current = audio;
      setPlayingKey(key);
      audio.onended = () => setPlayingKey(null);
      audio.onerror = () => setPlayingKey(null);
      await audio.play();
    } catch (err) {
      notify("err", err instanceof Error ? err.message : String(err));
    } finally {
      setTestingKey(null);
    }
  };

  const handleUseInStudio = async (repoId?: string) => {
    try {
      if (repoId && localAdminAllowed) {
        await studioApi.updateTtsConfig({ huggingfaceDefaultModel: repoId });
      }
      if (repoId && onUseModelInStudio) {
        onUseModelInStudio(repoId);
      } else {
        setSettingsModalOpen(false);
        setActiveView("editor");
        setActiveLeftTab("tts");
      }
      if (repoId) {
        notify("ok", tx("Modelo activo en Estudio TTS: {{v0}}", { v0: repoId }));
      }
    } catch (err) {
      notify("err", err instanceof Error ? err.message : String(err));
    }
  };

  const filteredCurated = useMemo(() => {
    const list = hub?.curated ?? [];
    return list.filter((m) => {
      if (curatedFilter === "compatible") return m.compatibility.status === "optimal" || m.compatibility.status === "compatible";
      if (curatedFilter === "spanish") return m.languages.some((l) => l.toLowerCase().startsWith("es"));
      if (curatedFilter === "onnx") return m.runtime === "kokoro_onnx" || m.runtime === "piper_onnx" || m.runtime === "kitten_tts";
      if (curatedFilter === "expressive") return m.voiceCloning || m.stylePromptSupport;
      return true;
    });
  }, [hub?.curated, curatedFilter]);

  const renderModelCard = (m: TtsHubModelEntry) => {
    const cv = compatVisual(m.compatibility.status);
    const job = activeJobs[m.repoId];
    const isDownloading = job && (job.status === "queued" || job.status === "downloading");
    const isExpanded = expandedRepoId === m.repoId;
    const det = detailFiles[m.repoId];
    const canTestNow = m.installed || (hub?.account.hasToken && useInferenceApi);
    const testId = `hf:${m.repoId}`;
    const isInstallingThisRt = busyRuntime?.preset === m.runtimePreset && busyRuntime.action === "install";

    return (
      <div
        key={m.repoId}
        className="rounded-xl p-3.5 flex flex-col gap-2.5 transition-colors"
        style={{
          background: m.installed ? "rgba(16, 185, 129, 0.05)" : "var(--glass-hover)",
          border: `1px solid ${m.installed ? "rgba(16, 185, 129, 0.28)" : "var(--border-subtle)"}`,
        }}
      >
        {/* Top Row: Identity + Status + Actions */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
          <div className="min-w-0 flex-1">
            <div className="flex items-center flex-wrap gap-1.5">
              <span className="text-[12.5px] font-semibold leading-tight">{m.name}</span>
              <span
                className="text-[9.5px] font-mono-code px-1.5 py-0.5 rounded-md flex items-center gap-1"
                style={{ background: cv.bg, color: cv.color, border: `1px solid ${cv.border}` }}
                title={m.compatibility.reasons.join(" · ")}
              >
                {cv.icon} {tx(cv.label)} {m.compatibility.score}%
              </span>
              {m.gated && (
                <span
                  className="text-[9px] font-mono-code px-1.5 py-0.5 rounded-md flex items-center gap-0.5"
                  style={{ background: "rgba(249,115,22,0.14)", color: "#fdba74" }}
                >
                  <Lock size={9} /> Gated
                </span>
              )}
              {m.installed && (
                <span className="text-[9px] font-mono-code px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300">
                  {tx("En disco")}
                </span>
              )}
            </div>

            {/* Clean metadata line */}
            <div
              className="flex items-center flex-wrap gap-x-2.5 gap-y-0.5 mt-1 text-[10px] font-mono-code"
              style={{ color: "var(--text-muted)" }}
            >
              <a
                href={m.hfUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:underline inline-flex items-center gap-1"
                style={{ color: "var(--accent-teal)" }}
              >
                {m.repoId} <ExternalLink size={9} />
              </a>
              <span>{m.diskSizeGb} GB</span>
              <span>{m.minVramGb > 0 ? `VRAM ${m.minVramGb}–${m.recVramGb} GB` : "CPU / ONNX"}</span>
              <span>{m.languages.slice(0, 5).join(", ")}</span>
              {typeof m.downloads === "number" && <span>↓ {m.downloads.toLocaleString()}</span>}
            </div>
          </div>

          {/* Right Action Cluster */}
          <div className="flex items-center gap-1.5 shrink-0">
            {canTestNow && (
              <button
                type="button"
                disabled={testingKey !== null}
                className="studio-btn !py-1 !px-2.5 !text-[10.5px]"
                title={tx("Sintetizar y escuchar frase de prueba")}
                onClick={() =>
                  void playTestAudio(testId, {
                    provider: "huggingface",
                    modelId: m.repoId,
                    voiceId: m.defaultVoice || "default",
                    language: m.languages[0] || "es",
                    text: testPhrase.trim() || "Hola desde Storia Studio.",
                  })
                }
              >
                {testingKey === testId ? (
                  <Loader2 size={11} className="animate-spin" />
                ) : playingKey === testId ? (
                  <Pause size={11} />
                ) : (
                  <Play size={11} />
                )}
                {playingKey === testId ? tx("Parar") : tx("Probar")}
              </button>
            )}

            {m.installed ? (
              <>
                <button
                  type="button"
                  className="studio-btn studio-btn-accent !py-1 !px-2.5 !text-[10.5px]"
                  onClick={() => void handleUseInStudio(m.repoId)}
                >
                  <Check size={11} /> {tx("Usar")}
                </button>
                {localAdminAllowed && (
                  <button
                    type="button"
                    disabled={uninstallingRepo === m.repoId}
                    className="studio-btn !p-1.5"
                    style={{ color: "#f87171" }}
                    title={tx("Eliminar modelo del disco")}
                    onClick={() => void handleUninstallModel(m.repoId)}
                  >
                    {uninstallingRepo === m.repoId ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                disabled={!localAdminAllowed || Boolean(isDownloading)}
                className="studio-btn studio-btn-accent !py-1 !px-3 !text-[10.5px]"
                onClick={() => void handleStartInstall(m.repoId)}
              >
                {isDownloading ? <Loader2 size={11} className="animate-spin" /> : <Download size={11} />}
                {isDownloading ? `${job.percent}%` : tx("Instalar")}
              </button>
            )}

            <button
              type="button"
              className="studio-btn !p-1.5"
              title={isExpanded ? tx("Ocultar detalles") : tx("Ver detalles y archivos")}
              onClick={() => void handleToggleDetails(m.repoId)}
            >
              {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>
          </div>
        </div>

        {/* Description */}
        <p className="text-[11px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          {m.description}
        </p>

        {/* Active Download Progress Bar */}
        {isDownloading && job && (
          <div className="rounded-lg p-2.5 flex flex-col gap-1.5" style={{ background: "rgba(0,0,0,0.3)" }}>
            <div className="flex items-center justify-between gap-2 text-[10px] font-mono-code">
              <span className="truncate text-teal-300">{job.currentFile}</span>
              <div className="flex items-center gap-2 shrink-0">
                <span>
                  {job.percent}% · {formatBytes(job.downloadedBytes)}
                  {job.totalBytes > 0 ? ` / ${formatBytes(job.totalBytes)}` : ""} ({job.filesCompleted}/{job.filesTotal || "?"})
                </span>
                {localAdminAllowed && (
                  <button
                    type="button"
                    onClick={() => void handleCancelInstall(job)}
                    className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/35 hover:bg-rose-500/30 cursor-pointer"
                  >
                    {tx("Cancelar")}
                  </button>
                )}
              </div>
            </div>
            <div className="h-1.5 rounded-full overflow-hidden bg-white/10">
              <div
                className="h-full transition-all duration-300"
                style={{ width: `${Math.max(4, job.percent)}%`, background: "var(--accent-primary)" }}
              />
            </div>
          </div>
        )}

        {/* Actionable Missing Requirement Chips */}
        {(m.compatibility.missingPackages.length > 0 || m.compatibility.needsHfToken) && (
          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
            {m.compatibility.needsHfToken && (
              <button
                type="button"
                onClick={() => setShowHfAuth(true)}
                className="px-2 py-0.5 rounded-md bg-amber-500/12 text-amber-200 border border-amber-500/30 hover:bg-amber-500/20 cursor-pointer flex items-center gap-1"
              >
                <KeyRound size={10} /> {tx("Configurar HF Token (modelo Gated)")}
              </button>
            )}
            {m.compatibility.missingPackages.length > 0 && (
              <button
                type="button"
                disabled={!localAdminAllowed || busyRuntime !== null}
                onClick={() => void handleInstallRuntime(m.runtimePreset)}
                className="px-2 py-0.5 rounded-md bg-sky-500/12 text-sky-200 border border-sky-500/30 hover:bg-sky-500/22 cursor-pointer flex items-center gap-1"
              >
                {isInstallingThisRt ? <Loader2 size={10} className="animate-spin" /> : <Wrench size={10} />}
                {tx("Instalar runtime faltante:")} {m.compatibility.missingPackages.join(", ")}
              </button>
            )}
          </div>
        )}

        {/* Expandable Technical Details */}
        {isExpanded && (
          <div
            className="rounded-lg p-3 flex flex-col gap-2.5 text-[10.5px] mt-0.5"
            style={{ background: "rgba(0,0,0,0.26)", border: "1px solid var(--border-subtle)" }}
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono-code text-[10px]">
              <div>
                <div style={{ color: "var(--text-muted)" }}>{tx("Dispositivo")}</div>
                <div className="font-semibold uppercase mt-0.5">{m.compatibility.device}</div>
              </div>
              <div>
                <div style={{ color: "var(--text-muted)" }}>{tx("Licencia")}</div>
                <div className="font-semibold truncate mt-0.5">{m.license}</div>
              </div>
              <div>
                <div style={{ color: "var(--text-muted)" }}>{tx("RAM mínima")}</div>
                <div className="font-semibold mt-0.5">{m.minRamGb} GB</div>
              </div>
              <div>
                <div style={{ color: "var(--text-muted)" }}>{tx("Capacidades")}</div>
                <div className="font-semibold mt-0.5">
                  {[
                    m.voiceCloning ? tx("Clonación") : null,
                    m.stylePromptSupport ? tx("Estilo") : null,
                    m.cpuSupported ? "CPU OK" : "GPU",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1 border-t pt-2" style={{ borderColor: "var(--border-subtle)" }}>
              <div className="font-semibold text-[10px]" style={{ color: "var(--text-secondary)" }}>
                {tx("Compatibilidad con tu equipo")}
              </div>
              {m.compatibility.reasons.map((r, i) => (
                <div key={i} className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                  • {r}
                </div>
              ))}
            </div>

            <div className="font-mono-code text-[10px] px-2.5 py-1.5 rounded-md bg-black/35 flex items-center justify-between gap-2">
              <span className="truncate">{m.pipInstallHint}</span>
              <span className="shrink-0 opacity-70">{m.runtime}</span>
            </div>

            {det?.loading && (
              <div className="flex items-center gap-1.5 text-[10px]" style={{ color: "var(--text-muted)" }}>
                <Loader2 size={11} className="animate-spin" /> {tx("Consultando archivos en Hugging Face…")}
              </div>
            )}
            {det?.error && <div className="text-rose-300 text-[10px]">{det.error}</div>}
            {det?.files && det.files.length > 0 && (
              <div className="border-t pt-2" style={{ borderColor: "var(--border-subtle)" }}>
                <div className="font-semibold text-[10px] mb-1" style={{ color: "var(--text-secondary)" }}>
                  {tx("Archivos del repositorio ({{v0}} · {{v1}})", {
                    v0: det.files.length,
                    v1: formatBytes(det.totalBytes ?? 0),
                  })}
                </div>
                <div className="max-h-28 overflow-y-auto flex flex-col gap-0.5 font-mono-code text-[9.5px]">
                  {det.files.slice(0, 15).map((f) => (
                    <div key={f.filename} className="flex items-center justify-between gap-2" style={{ color: "var(--text-muted)" }}>
                      <span className="truncate">{f.filename}</span>
                      <span className="shrink-0">{f.sizeBytes > 0 ? formatBytes(f.sizeBytes) : "—"}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const hw = hub?.hardware;

  return (
    <div className="flex flex-col gap-4">
      {/* 1. Clean Top Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[14px] font-bold flex items-center gap-2">
            <Sparkles size={15} style={{ color: "var(--accent-primary)" }} />
            <span>{tx("Hub de Modelos TTS")}</span>
            <span
              className="text-[9px] font-mono-code font-bold uppercase px-1.5 py-0.5 rounded-full leading-none"
              style={{
                background: "rgba(250,204,21,0.16)",
                color: "#fde047",
                border: "1px solid rgba(250,204,21,0.34)",
              }}
            >
              BETA
            </span>
          </h3>
          <p className="text-[11px] mt-0.5" style={{ color: "var(--text-muted)" }}>
            {tx("Descarga modelos locales de Hugging Face, voces ONNX rápidas y administra tus runtimes Python según tu hardware.")}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowHfAuth((v) => !v)}
            className="studio-btn !py-1.5 !px-2.5 !text-[10.5px]"
            style={
              hub?.account.authenticated
                ? {
                    background: "rgba(16, 185, 129, 0.12)",
                    borderColor: "rgba(16, 185, 129, 0.32)",
                    color: "#6ee7b7",
                  }
                : undefined
            }
            title={tx("Configurar o verificar Token de Hugging Face")}
          >
            <KeyRound size={12} />
            {hub?.account.authenticated
              ? `@${hub.account.username}`
              : hub?.account.hasToken
                ? tx("HF Token")
                : tx("Conectar Hugging Face")}
          </button>

          <button
            type="button"
            className="studio-btn !p-1.5"
            title={tx("Refrescar hardware, modelos y runtimes")}
            onClick={() => void loadHub(true)}
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* 2. Collapsible Hugging Face Account / Token Drawer */}
      {(showHfAuth || (hub && !hub.account.hasToken && activeTab === "explore")) && (
        <div
          className="rounded-xl p-3 flex flex-col gap-2.5"
          style={{ background: "var(--glass-hover)", border: "1px solid var(--border-strong)" }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="text-[11.5px] font-semibold flex items-center gap-1.5">
              <KeyRound size={13} style={{ color: "var(--accent-gold)" }} />
              {tx("Cuenta y Token de Hugging Face")}
            </div>
            <div className="flex items-center gap-2">
              <a
                href="https://huggingface.co/settings/tokens"
                target="_blank"
                rel="noreferrer"
                className="text-[10px] hover:underline inline-flex items-center gap-1"
                style={{ color: "var(--accent-teal)" }}
              >
                {tx("Crear token Read")} <ExternalLink size={10} />
              </a>
              <button
                type="button"
                className="studio-btn !p-1"
                onClick={() => setShowHfAuth(false)}
                title={tx("Ocultar")}
              >
                <X size={11} />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="password"
              disabled={!localAdminAllowed}
              className="studio-input font-mono-code flex-1 !text-[11px]"
              placeholder={
                hub?.account.hasToken
                  ? tx("hf_•••••••• (guardado cifrado — pega otro para cambiar)")
                  : "hf_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
              }
              value={hfTokenInput}
              onChange={(e) => setHfTokenInput(e.target.value)}
            />
            <button
              type="button"
              disabled={!localAdminAllowed || verifyingToken}
              onClick={() => void handleVerifyAndSaveHfToken()}
              className="studio-btn studio-btn-accent !py-1.5 !px-3 !text-[11px] shrink-0"
            >
              {verifyingToken ? <Loader2 size={11} className="animate-spin" /> : <Check size={11} />}
              {hfTokenInput.trim() ? tx("Guardar y verificar") : tx("Verificar")}
            </button>
          </div>

          <label className="flex items-center gap-2 text-[10.5px] cursor-pointer" style={{ color: "var(--text-secondary)" }}>
            <input
              type="checkbox"
              disabled={!localAdminAllowed}
              checked={useInferenceApi}
              onChange={(e) => void handleToggleInferenceApi(e.target.checked)}
            />
            {tx("Usar Hugging Face Inference API (cloud) como respaldo si un modelo no está descargado")}
          </label>
        </div>
      )}

      {/* 3. Compact 4-Column Hardware Strip */}
      {hw && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div
            className="rounded-xl px-3 py-2 flex flex-col gap-0.5"
            style={{ background: "rgba(0,0,0,0.22)", border: "1px solid var(--border-subtle)" }}
          >
            <span className="text-[9.5px] uppercase tracking-wider flex items-center gap-1" style={{ color: "var(--text-muted)" }}>
              <Cpu size={10} /> GPU / VRAM
            </span>
            <span className="text-[11px] font-semibold truncate" title={hw.gpu.name}>
              {hw.gpu.detected ? hw.gpu.name.replace(/^NVIDIA GeForce\s+/i, "") : tx("Solo CPU")}
            </span>
            <span className="text-[10px] font-mono-code" style={{ color: hw.gpu.detected ? "#6ee7b7" : "var(--text-muted)" }}>
              {hw.gpu.detected
                ? tx("{{v0}} GB ({{v1}} GB libre)", { v0: hw.gpu.vramTotalGb, v1: hw.gpu.vramFreeGb })
                : tx("{{v0}} hilos", { v0: hw.cpuCores })}
            </span>
          </div>

          <div
            className="rounded-xl px-3 py-2 flex flex-col gap-0.5"
            style={{ background: "rgba(0,0,0,0.22)", border: "1px solid var(--border-subtle)" }}
          >
            <span className="text-[9.5px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
              RAM / CPU
            </span>
            <span className="text-[11px] font-semibold font-mono-code">
              {hw.ramTotalGb} GB RAM
            </span>
            <span className="text-[10px] font-mono-code" style={{ color: "var(--text-muted)" }}>
              {tx("{{v0}} GB libres · {{v1}} hilos", { v0: hw.ramFreeGb, v1: hw.cpuCores })}
            </span>
          </div>

          <div
            className="rounded-xl px-3 py-2 flex flex-col gap-0.5"
            style={{ background: "rgba(0,0,0,0.22)", border: "1px solid var(--border-subtle)" }}
          >
            <span className="text-[9.5px] uppercase tracking-wider flex items-center gap-1" style={{ color: "var(--text-muted)" }}>
              <HardDrive size={10} /> {tx("Almacenamiento")}
            </span>
            <span className="text-[11px] font-semibold font-mono-code">
              {hw.diskFreeGb !== null ? tx("{{v0}} GB libres", { v0: hw.diskFreeGb }) : "—"}
            </span>
            <span className="text-[10px] font-mono-code" style={{ color: "var(--text-muted)" }}>
              FFmpeg {hw.software.ffmpegAvailable ? "✓" : "✗"} · eSpeak {hw.software.espeakAvailable ? "✓" : "—"}
            </span>
          </div>

          <div
            className="rounded-xl px-3 py-2 flex flex-col gap-0.5"
            style={{ background: "rgba(0,0,0,0.22)", border: "1px solid var(--border-subtle)" }}
          >
            <span className="text-[9.5px] uppercase tracking-wider flex items-center gap-1" style={{ color: "var(--text-muted)" }}>
              <Terminal size={10} /> Python
            </span>
            <span className="text-[11px] font-semibold font-mono-code">
              {hw.software.pythonAvailable ? `v${hw.software.pythonVersion ?? ""}` : tx("No detectado")}
            </span>
            <span
              className="text-[10px] font-mono-code truncate"
              style={{
                color:
                  hw.gpu.cudaAvailable || hw.gpu.rocmAvailable || hw.gpu.mpsAvailable || hw.gpu.xpuAvailable
                    ? "#6ee7b7"
                    : "var(--text-muted)",
              }}
              title={hw.software.torchVersion ? `PyTorch ${hw.software.torchVersion}` : undefined}
            >
              {hw.software.torchVersion
                ? `Torch ${hw.software.torchVersion}`
                : tx("ONNX / Edge listo")}
            </span>
          </div>
        </div>
      )}

      {/* Feedback Banner */}
      {banner && (
        <div
          className="rounded-xl px-3 py-2 text-[11px] flex items-center justify-between gap-2"
          style={{
            background: banner.kind === "ok" ? "rgba(52,211,153,0.11)" : "rgba(248,113,113,0.12)",
            color: banner.kind === "ok" ? "#6ee7b7" : "#fecaca",
            border: `1px solid ${banner.kind === "ok" ? "rgba(52,211,153,0.28)" : "rgba(248,113,113,0.34)"}`,
          }}
        >
          <span>{banner.text}</span>
          <button type="button" className="opacity-70 hover:opacity-100 cursor-pointer" onClick={() => setBanner(null)}>
            <X size={12} />
          </button>
        </div>
      )}

      {/* 4. Primary Navigation Tabs */}
      <div
        className="flex flex-wrap items-center gap-1 p-1 rounded-xl"
        style={{ background: "rgba(0,0,0,0.24)", border: "1px solid var(--border-subtle)" }}
      >
        {(
          [
            { id: "curated", label: tx("Recomendados"), count: hub?.curated.length ?? 0 },
            { id: "explore", label: tx("Explorar HF"), badge: "BETA" },
            { id: "onnx", label: tx("ONNX Rápido") },
            { id: "installed", label: tx("Instalados"), count: hub?.installed.length ?? 0 },
            { id: "runtimes", label: tx("Runtimes"), count: `${installedRuntimesCount}/${hub?.runtimePresets.length ?? 0}` },
          ] as { id: HubTab; label: string; count?: number | string; badge?: string }[]
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className="px-3 py-1.5 rounded-lg text-[11px] font-medium cursor-pointer transition-colors flex items-center gap-1.5"
              style={{
                background: active ? "var(--accent-primary)" : "transparent",
                color: active ? "var(--accent-ink)" : "var(--text-secondary)",
              }}
            >
              <span>{tab.label}</span>
              {tab.badge && (
                <span
                  className="text-[8px] font-mono-code font-bold uppercase px-1 py-0.2 rounded leading-tight"
                  style={{
                    background: active ? "rgba(0,0,0,0.2)" : "rgba(250,204,21,0.16)",
                    color: active ? "var(--accent-ink)" : "#fde047",
                  }}
                >
                  {tab.badge}
                </span>
              )}
              {tab.count !== undefined && (
                <span
                  className="text-[9.5px] font-mono-code px-1.5 py-0.2 rounded-full"
                  style={{
                    background: active ? "rgba(0,0,0,0.18)" : "rgba(255,255,255,0.08)",
                    color: active ? "var(--accent-ink)" : "var(--text-muted)",
                  }}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Inline Audio Test Phrase Toolbar (visible in model tabs) */}
      {activeTab !== "runtimes" && (
        <div
          className="rounded-xl px-3 py-2 flex items-center gap-2"
          style={{ background: "rgba(0,0,0,0.18)", border: "1px solid var(--border-subtle)" }}
        >
          <Volume2 size={13} className="shrink-0" style={{ color: "var(--accent-teal)" }} />
          <span className="text-[10.5px] shrink-0 hidden sm:inline" style={{ color: "var(--text-muted)" }}>
            {tx("Frase de prueba:")}
          </span>
          <input
            className="bg-transparent border-0 outline-none text-[11px] flex-1 min-w-0"
            style={{ color: "var(--text-primary)" }}
            placeholder={tx("Escribe una frase para probar las voces con el botón Probar…")}
            value={testPhrase}
            onChange={(e) => setTestPhrase(e.target.value)}
          />
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 1: CURATED RECOMMENDED MODELS                                  */}
      {/* ================================================================= */}
      {activeTab === "curated" && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: tx("Todos") },
                { id: "compatible", label: tx("Compatibles con mi PC") },
                { id: "spanish", label: tx("Español") },
                { id: "onnx", label: tx("CPU / ONNX") },
                { id: "expressive", label: tx("Expresivos / Clonación") },
              ] as { id: CuratedFilter; label: string }[]
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setCuratedFilter(f.id)}
                className="px-2.5 py-1 rounded-lg text-[10.5px] font-medium cursor-pointer transition-colors"
                style={{
                  background: curatedFilter === f.id ? "var(--glass-active)" : "var(--glass-hover)",
                  color: curatedFilter === f.id ? "var(--accent-primary)" : "var(--text-secondary)",
                  border: `1px solid ${curatedFilter === f.id ? "var(--border-strong)" : "var(--border-subtle)"}`,
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2.5">{filteredCurated.map(renderModelCard)}</div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: EXPLORE HUGGING FACE LIVE                                   */}
      {/* ================================================================= */}
      {activeTab === "explore" && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
              <input
                className="studio-input w-full !pl-8 !text-[11px]"
                placeholder={tx("Buscar modelos text-to-speech en Hugging Face (ej: spanish, kokoro, qwen3, vits)…")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void runExploreSearch();
                }}
              />
            </div>
            <select
              className="studio-input !text-[11px]"
              value={searchLang}
              onChange={(e) => setSearchLang(e.target.value)}
            >
              <option value="all" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Idioma: Todos")}</option>
              <option value="es" style={{ background: "#14161c", color: "#f3f4f6" }}>Español (es)</option>
              <option value="en" style={{ background: "#14161c", color: "#f3f4f6" }}>English (en)</option>
              <option value="pt" style={{ background: "#14161c", color: "#f3f4f6" }}>Português (pt)</option>
              <option value="fr" style={{ background: "#14161c", color: "#f3f4f6" }}>Français (fr)</option>
              <option value="ja" style={{ background: "#14161c", color: "#f3f4f6" }}>日本語 (ja)</option>
            </select>
            <select
              className="studio-input !text-[11px]"
              value={searchSort}
              onChange={(e) => setSearchSort(e.target.value as typeof searchSort)}
            >
              <option value="downloads" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Más descargados")}</option>
              <option value="trending" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Tendencia")}</option>
              <option value="likes" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Más populares")}</option>
              <option value="lastModified" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Más recientes")}</option>
            </select>
            <button
              type="button"
              disabled={searching}
              onClick={() => void runExploreSearch()}
              className="studio-btn studio-btn-accent !py-1.5 !px-3.5 !text-[11px]"
            >
              {searching ? <Loader2 size={12} className="animate-spin" /> : <Search size={12} />}
              {tx("Buscar")}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
            <label className="flex items-center gap-1.5 cursor-pointer" style={{ color: "var(--text-secondary)" }}>
              <input
                type="checkbox"
                checked={onlyCompatible}
                onChange={(e) => setOnlyCompatible(e.target.checked)}
              />
              {tx("Ocultar modelos incompatibles con mi hardware")}
            </label>

            <div className="flex items-center gap-1.5">
              <input
                className="studio-input font-mono-code !py-1 !px-2.5 !text-[10.5px] w-[220px]"
                placeholder={tx("autor/modelo-tts (instalar por ID)")}
                value={directRepoInput}
                onChange={(e) => setDirectRepoInput(e.target.value)}
              />
              <button
                type="button"
                disabled={!localAdminAllowed || !directRepoInput.trim()}
                onClick={() => {
                  const repo = directRepoInput.trim();
                  setDirectRepoInput("");
                  void handleStartInstall(repo);
                }}
                className="studio-btn !py-1 !px-2.5 !text-[10.5px]"
              >
                <Download size={11} /> {tx("Instalar ID")}
              </button>
            </div>
          </div>

          {exploreWarning && (
            <div className="rounded-xl px-3 py-2 text-[10.5px] bg-amber-500/10 text-amber-200 border border-amber-500/30">
              {exploreWarning}
            </div>
          )}

          <div className="flex flex-col gap-2.5">
            {searching && exploreItems.length === 0 ? (
              <div className="py-10 text-center text-[11.5px] flex items-center justify-center gap-2" style={{ color: "var(--text-muted)" }}>
                <Loader2 size={14} className="animate-spin" /> {tx("Consultando Hugging Face Hub…")}
              </div>
            ) : exploreItems.length === 0 ? (
              <div className="rounded-xl p-8 text-center text-[11.5px]" style={{ background: "var(--glass-hover)", color: "var(--text-muted)" }}>
                {tx("No se encontraron modelos TTS compatibles con esos filtros.")}
              </div>
            ) : (
              exploreItems.map(renderModelCard)
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: QUICK ONNX VOICES (PIPER & KOKORO)                          */}
      {/* ================================================================= */}
      {activeTab === "onnx" && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setOnnxProvider("piper")}
                className={`studio-btn !py-1.5 !px-3 !text-[11px] ${onnxProvider === "piper" ? "studio-btn-accent" : ""}`}
              >
                {tx("Piper ONNX (Offline Ligero · ~63 MB)")}
              </button>
              <button
                type="button"
                onClick={() => setOnnxProvider("kokoro")}
                className={`studio-btn !py-1.5 !px-3 !text-[11px] ${onnxProvider === "kokoro" ? "studio-btn-accent" : ""}`}
              >
                {tx("Kokoro-82M ONNX (Neural ES/EN/PT/FR)")}
              </button>
            </div>
            <button
              type="button"
              className="studio-btn !py-1 !px-2.5 !text-[10.5px]"
              onClick={() => void loadOnnxVoices(onnxProvider, true)}
            >
              <RefreshCw size={11} className={loadingOnnx ? "animate-spin" : ""} /> {tx("Actualizar")}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {loadingOnnx && onnxVoices.length === 0 && (
              <div className="col-span-full py-6 text-center text-[11px]" style={{ color: "var(--text-muted)" }}>
                {tx("Cargando voces ONNX…")}
              </div>
            )}
            {onnxVoices.map((v) => {
              const testId = `onnx:${onnxProvider}:${v.id}`;
              return (
                <div
                  key={v.id}
                  className="rounded-xl px-3 py-2.5 flex items-center justify-between gap-2"
                  style={{
                    background: v.installed ? "rgba(16, 185, 129, 0.05)" : "var(--glass-hover)",
                    border: `1px solid ${v.installed ? "rgba(16, 185, 129, 0.28)" : "var(--border-subtle)"}`,
                  }}
                >
                  <div className="min-w-0">
                    <div className="text-[11.5px] font-medium truncate">{tx(v.name)}</div>
                    <div className="text-[10px] font-mono-code truncate" style={{ color: "var(--text-muted)" }}>
                      {v.language} {v.sizeLabel ? `· ${v.sizeLabel}` : ""}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {v.installed ? (
                      <>
                        <button
                          type="button"
                          disabled={testingKey !== null}
                          className="studio-btn !py-1 !px-2 !text-[10px]"
                          onClick={() =>
                            void playTestAudio(testId, {
                              provider: onnxProvider,
                              voiceId: v.id,
                              language: v.language.slice(0, 2) || "es",
                              text: testPhrase.trim() || "Hola desde Storia Studio.",
                            })
                          }
                        >
                          {testingKey === testId ? (
                            <Loader2 size={10} className="animate-spin" />
                          ) : playingKey === testId ? (
                            <Pause size={10} />
                          ) : (
                            <Play size={10} />
                          )}
                          {playingKey === testId ? tx("Parar") : tx("Probar")}
                        </button>
                        <span className="text-[9.5px] font-mono-code px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                          {tx("Lista")}
                        </span>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={!localAdminAllowed || installingOnnxId !== null}
                        className="studio-btn studio-btn-accent !py-1 !px-2.5 !text-[10px]"
                        onClick={() => void handleInstallOnnxVoice(onnxProvider === "kokoro" ? "kokoro-v1.0" : v.id)}
                      >
                        {installingOnnxId === (onnxProvider === "kokoro" ? "kokoro-v1.0" : v.id) ? (
                          <Loader2 size={10} className="animate-spin" />
                        ) : (
                          <Download size={10} />
                        )}
                        {tx("Instalar")}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 4: INSTALLED HUGGING FACE MODELS                               */}
      {/* ================================================================= */}
      {activeTab === "installed" && (
        <div className="flex flex-col gap-2.5">
          {(hub?.installed.length ?? 0) === 0 ? (
            <div
              className="rounded-xl p-8 text-center flex flex-col items-center gap-2"
              style={{ background: "var(--glass-hover)", border: "1px dashed var(--border-subtle)" }}
            >
              <div className="text-[12px] font-medium">{tx("No hay modelos de Hugging Face descargados todavía")}</div>
              <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                {tx("Instala un modelo desde Recomendados o Explorar HF para sintetizar 100% offline.")}
              </p>
              <button
                type="button"
                className="studio-btn studio-btn-accent !mt-1 !py-1.5 !px-3.5 !text-[11px]"
                onClick={() => setActiveTab("curated")}
              >
                <Sparkles size={12} /> {tx("Ver modelos recomendados")}
              </button>
            </div>
          ) : (
            hub!.installed.map((inst) => {
              const testId = `hf:${inst.repoId}`;
              return (
                <div
                  key={inst.repoId}
                  className="rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3"
                  style={{ background: "rgba(16, 185, 129, 0.06)", border: "1px solid rgba(16, 185, 129, 0.28)" }}
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-[12.5px] font-semibold truncate">{inst.name}</div>
                    <div className="text-[10px] font-mono-code truncate mt-0.5" style={{ color: "var(--text-muted)" }}>
                      {inst.repoId} · {inst.runtime} · {formatBytes(inst.totalBytes)} · {tx("{{v0}} archivos", { v0: inst.files.length })}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={testingKey !== null}
                      className="studio-btn !py-1 !px-2.5 !text-[10.5px]"
                      onClick={() =>
                        void playTestAudio(testId, {
                          provider: "huggingface",
                          modelId: inst.repoId,
                          voiceId: inst.defaultVoice || "default",
                          language: inst.languages[0] || "es",
                          text: testPhrase.trim() || "Hola desde Storia Studio.",
                        })
                      }
                    >
                      {testingKey === testId ? (
                        <Loader2 size={11} className="animate-spin" />
                      ) : playingKey === testId ? (
                        <Pause size={11} />
                      ) : (
                        <Play size={11} />
                      )}
                      {playingKey === testId ? tx("Parar") : tx("Probar")}
                    </button>
                    <button
                      type="button"
                      className="studio-btn studio-btn-accent !py-1 !px-2.5 !text-[10.5px]"
                      onClick={() => void handleUseInStudio(inst.repoId)}
                    >
                      <Check size={11} /> {tx("Usar")}
                    </button>
                    {localAdminAllowed && (
                      <button
                        type="button"
                        disabled={uninstallingRepo === inst.repoId}
                        className="studio-btn !py-1 !px-2 !text-[10.5px]"
                        style={{ color: "#f87171", borderColor: "rgba(248, 113, 113, 0.35)" }}
                        title={tx("Eliminar modelo del disco")}
                        onClick={() => void handleUninstallModel(inst.repoId)}
                      >
                        {uninstallingRepo === inst.repoId ? (
                          <Loader2 size={11} className="animate-spin" />
                        ) : (
                          <Trash2 size={11} />
                        )}
                        {tx("Borrar")}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 5: PYTHON RUNTIMES (INSTALL & UNINSTALL)                       */}
      {/* ================================================================= */}
      {activeTab === "runtimes" && (
        <div className="flex flex-col gap-3">
          <div
            className="rounded-xl px-3 py-2 text-[10.5px] leading-relaxed"
            style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--border-subtle)", color: "var(--text-muted)" }}
          >
            {tx("Instala o desinstala motores Python TTS individuales sin tocar librerías compartidas como PyTorch o NumPy.")}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(hub?.runtimePresets ?? []).map((rt) => {
              const isInstalling = busyRuntime?.preset === rt.id && busyRuntime.action === "install";
              const isUninstalling = busyRuntime?.preset === rt.id && busyRuntime.action === "uninstall";
              const anyBusy = busyRuntime !== null;

              return (
                <div
                  key={rt.id}
                  className="rounded-xl p-3 flex items-center justify-between gap-3"
                  style={{
                    background: rt.installed ? "rgba(16, 185, 129, 0.06)" : "var(--glass-hover)",
                    border: `1px solid ${rt.installed ? "rgba(16, 185, 129, 0.30)" : "var(--border-subtle)"}`,
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ background: rt.installed ? "#34d399" : "#6b7280" }}
                      />
                      <span className="text-[11.5px] font-semibold truncate">{rt.label}</span>
                    </div>
                    <div className="text-[9.5px] font-mono-code truncate mt-1" style={{ color: "var(--text-muted)" }}>
                      {rt.hint}
                    </div>
                  </div>

                  {rt.installed ? (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[9.5px] font-mono-code px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                        {tx("Listo")}
                      </span>
                      {localAdminAllowed && (
                        <button
                          type="button"
                          disabled={anyBusy}
                          onClick={() => void handleUninstallRuntime(rt.id, rt.label)}
                          className="studio-btn !py-1 !px-2 !text-[10px]"
                          style={{ color: "#f87171", borderColor: "rgba(248, 113, 113, 0.35)" }}
                          title={tx("Desinstalar runtime Python {{v0}}", { v0: rt.label })}
                        >
                          {isUninstalling ? <Loader2 size={10} className="animate-spin" /> : <Trash2 size={10} />}
                          {isUninstalling ? tx("Borrando…") : tx("Borrar")}
                        </button>
                      )}
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!localAdminAllowed || anyBusy}
                      onClick={() => void handleInstallRuntime(rt.id)}
                      className="studio-btn studio-btn-accent !py-1 !px-2.5 !text-[10.5px] shrink-0"
                    >
                      {isInstalling ? <Loader2 size={10} className="animate-spin" /> : <Download size={10} />}
                      {isInstalling ? tx("Instalando…") : tx("Instalar")}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
