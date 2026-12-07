import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Globe,
  HardDrive,
  Loader2,
  Music,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Upload,
  Volume2,
} from "lucide-react";
import { AudioLibraryItem, LibraryId, studioApi } from "../lib/api";
import { audioEngine } from "../lib/audioEngine";
import {
  AUDIO_EXTENSIONS,
  isAudioFilename,
  PickedLocalFile,
  pickLocalFiles,
  readDroppedFiles,
} from "../lib/mediaPicker";
import { useStudioStore } from "../store/useStudioStore";
import { tx, useUiText } from "../i18n";

type AudioSourceOptionId = "openverse" | "wikimedia" | "internet_archive" | "local" | "all";
type UserAudioCategory = "sfx" | "music" | "voice" | "ambience";

const AUDIO_SOURCE_OPTIONS: {
  id: AudioSourceOptionId;
  label: string;
  requiresAny: LibraryId[];
  kind: "online" | "local" | "all";
}[] = [
  { id: "openverse", label: "Openverse", requiresAny: ["openverse"], kind: "online" },
  { id: "wikimedia", label: "Wikimedia", requiresAny: ["wikimedia"], kind: "online" },
  { id: "internet_archive", label: "Archive", requiresAny: ["internet_archive"], kind: "online" },
  { id: "local", label: "Mis Audios / Local", requiresAny: ["local_videos", "local_workspace"], kind: "local" },
  {
    id: "all",
    label: "Todo",
    requiresAny: ["openverse", "wikimedia", "internet_archive", "local_videos", "local_workspace"],
    kind: "all",
  },
];

const USER_AUDIO_CATEGORY_LABELS: { id: UserAudioCategory; label: string }[] = [
  { id: "sfx", label: "SFX" },
  { id: "music", label: "Música" },
  { id: "voice", label: "Voz" },
  { id: "ambience", label: "Ambiente" },
];

const QUICK_SFX_CHIPS = [
  "whoosh",
  "impact",
  "clock",
  "glitch",
  "riser",
  "ding",
  "rain",
  "ambient",
  "click",
  "cinematic",
];

function formatDuration(sec?: number): string {
  if (!sec || !Number.isFinite(sec)) return "—";
  if (sec < 60) return `${sec.toFixed(1)}s`;
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export const AudioLibraryPanel: React.FC = () => {
  useUiText();
  const project = useStudioStore((s) => s.project);
  const currentTime = useStudioStore((s) => s.currentTime);
  const enabledLibraries = useStudioStore((s) => s.enabledLibraries);
  const setProjectFromRemote = useStudioStore((s) => s.setProjectFromRemote);
  const setSettingsModalOpen = useStudioStore((s) => s.setSettingsModalOpen);
  const setBusyNotice = useStudioStore((s) => s.setBusyNotice);

  const availableSources = useMemo(
    () =>
      AUDIO_SOURCE_OPTIONS.filter(
        (opt) => opt.id === "local" || opt.id === "all" || opt.requiresAny.some((id) => Boolean(enabledLibraries[id])),
      ),
    [enabledLibraries],
  );

  const [query, setQuery] = useState("whoosh");
  const [debouncedQuery, setDebouncedQuery] = useState("whoosh");
  const [source, setSource] = useState<AudioSourceOptionId>("all");
  const [category, setCategory] = useState<"all" | "sfx" | "music" | "ambience" | "psx">("sfx");
  const [license, setLicense] = useState<"all" | "cc0" | "cc-by">("all");
  const [duration, setDuration] = useState<"all" | "short" | "medium" | "long">("all");
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<AudioLibraryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [localCount, setLocalCount] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [warning, setWarning] = useState<string | null>(null);

  const [playingId, setPlayingId] = useState<string | null>(null);
  const [importingId, setImportingId] = useState<string | null>(null);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  // User local audio / SFX / music import state
  const [userAudioCategory, setUserAudioCategory] = useState<UserAudioCategory>("sfx");
  const [saveToUserLibrary, setSaveToUserLibrary] = useState(true);
  const [uploadingUserAudio, setUploadingUserAudio] = useState(false);
  const [userAudioSuccess, setUserAudioSuccess] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(t);
  }, [query]);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (availableSources.length > 0 && !availableSources.some((o) => o.id === source)) {
      setSource(availableSources[0]!.id);
      setPage(1);
    }
  }, [availableSources, source]);

  const fetchAudio = useCallback(
    async (targetPage: number, append: boolean, forceRefresh = false) => {
      if (availableSources.length === 0) {
        setItems([]);
        setTotal(0);
        setHasMore(false);
        setWarning(null);
        return;
      }
      if (!availableSources.some((o) => o.id === source)) {
        return;
      }
      setLoading(true);
      setWarning(null);
      try {
        const res = await studioApi.searchAudio({
          q: debouncedQuery || undefined,
          source,
          category,
          license,
          duration,
          page: targetPage,
          pageSize: 18,
          refresh: forceRefresh,
        });
        setItems((prev) => (append ? [...prev, ...res.items] : res.items));
        setTotal(res.total);
        setLocalCount(res.localCount);
        setHasMore(res.hasMore);
        if (res.onlineWarning) setWarning(res.onlineWarning);
      } catch (err) {
        setWarning(err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    },
    [availableSources, enabledLibraries, debouncedQuery, source, category, license, duration],
  );

  useEffect(() => {
    void fetchAudio(1, false, false);
  }, [fetchAudio]);

  const uploadUserAudioFiles = async (picked: PickedLocalFile[]) => {
    const valid = picked.filter((f) => isAudioFilename(f.filename));
    if (valid.length === 0) {
      if (picked.length > 0) {
        setWarning("Formato no compatible. Usa MP3, WAV, M4A, AAC, AIFF, OGG, FLAC, OPUS o CAF.");
      }
      return;
    }

    setUploadingUserAudio(true);
    setWarning(null);
    setUserAudioSuccess(null);
    try {
      let cursorSec = Number(Math.max(0, currentTime).toFixed(3));
      let importedCount = 0;

      for (const file of valid) {
        const cleanName = file.filename.replace(/\.[^.]+$/, "");
        const res = await studioApi.uploadAsset(project.id, {
          name: cleanName,
          filename: file.filename,
          kind: "audio",
          scaleMode: "linear",
          mimeType: file.mimeType,
          base64: file.base64,
          insertToTimeline: true,
          audioCategory: userAudioCategory,
          startSec: cursorSec,
          saveToUserLibrary,
        });
        setProjectFromRemote(res.project, res.receipt);
        const decoded = await audioEngine.loadAssetAudio(res.asset);
        const clipDur = res.asset.durationSec ?? decoded?.buffer.duration ?? 2.5;
        cursorSec = Number((cursorSec + clipDur + 0.08).toFixed(3));
        importedCount++;
      }

      const msg =
        importedCount === 1
          ? saveToUserLibrary
            ? tx('Audio "{{v0}}" añadido al Timeline y guardado en Mis Audios.', { v0: valid[0]!.filename })
            : tx('Audio "{{v0}}" añadido al Timeline.', { v0: valid[0]!.filename })
          : saveToUserLibrary
            ? tx("{{v0}} audios añadidos al Timeline y guardados en Mis Audios.", { v0: importedCount })
            : tx("{{v0}} audios añadidos al Timeline.", { v0: importedCount });
      setUserAudioSuccess(msg);
      setBusyNotice(msg);
      window.setTimeout(() => setBusyNotice(null), 2800);
      window.setTimeout(() => setUserAudioSuccess(null), 4000);

      if (saveToUserLibrary && availableSources.some((s) => s.id === "local" || s.id === "all")) {
        void fetchAudio(1, false, true);
      }
    } catch (err) {
      setWarning(err instanceof Error ? err.message : String(err));
    } finally {
      setUploadingUserAudio(false);
    }
  };

  const handlePickUserAudio = async () => {
    try {
      const files = await pickLocalFiles({
        title: tx("Importar audio, SFX o música"),
        filterName: tx("Archivos de audio"),
        extensions: AUDIO_EXTENSIONS,
        acceptAttr:
          "audio/*,.mp3,.wav,.m4a,.aac,.aiff,.aif,.caf,.ogg,.oga,.opus,.flac,.webm,.weba",
        multiple: true,
      });
      if (files.length > 0) {
        await uploadUserAudioFiles(files);
      }
    } catch (err) {
      setWarning(err instanceof Error ? err.message : String(err));
    }
  };

  const handleDropAudio = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
    if (!e.dataTransfer?.files || e.dataTransfer.files.length === 0) return;
    try {
      const dropped = await readDroppedFiles(e.dataTransfer.files);
      await uploadUserAudioFiles(dropped);
    } catch (err) {
      setWarning(err instanceof Error ? err.message : String(err));
    }
  };

  const togglePreview = (item: AudioLibraryItem) => {
    if (playingId === item.id) {
      audioRef.current?.pause();
      setPlayingId(null);
      return;
    }
    audioRef.current?.pause();
    const audio = new Audio(item.previewUrl);
    audioRef.current = audio;
    setPlayingId(item.id);
    audio.onended = () => setPlayingId((curr) => (curr === item.id ? null : curr));
    audio.onerror = () => {
      setPlayingId((curr) => (curr === item.id ? null : curr));
      setWarning(
        item.provider === "freesound"
          ? tx('Freesound CDN bloqueó la vista previa de "{{v0}}" (403). Usa resultados de Wikimedia/Jamendo o "Local" ({{v1}} sonidos).', { v0: item.name, v1: localCount })
          : tx('No se pudo pre-escuchar "{{v0}}"', { v0: item.name }),
      );
    };
    void audio.play().catch(() => {
      setPlayingId(null);
    });
  };

  const handleInsertToTimeline = async (item: AudioLibraryItem) => {
    setImportingId(item.id);
    try {
      const isOnline =
        item.source === "openverse" || item.source === "wikimedia" || item.source === "internet_archive";
      const res = await studioApi.importAudioFromLibrary(project.id, {
        itemId: !isOnline ? item.id : undefined,
        remoteUrl: isOnline ? item.remoteUrl : undefined,
        name: item.name,
        category: item.category,
        source: item.source,
        license: item.license,
        author: item.author,
        attribution: item.attribution,
        sourceUrl: item.sourceUrl,
        durationSec: item.durationSec,
        insertToTimeline: true,
        startSec: Number(currentTime.toFixed(2)),
      });
      setProjectFromRemote(res.project, res.receipt);
      void audioEngine.loadAssetAudio(res.asset);
      setJustAddedId(item.id);
      window.setTimeout(() => setJustAddedId((curr) => (curr === item.id ? null : curr)), 1600);
    } catch (err) {
      setWarning(err instanceof Error ? err.message : String(err));
    } finally {
      setImportingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-2.5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div
            className="text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1.5"
            style={{ color: "var(--text-secondary)" }}
          >
            <Volume2 size={12} /> {tx("Audio, SFX &amp; Música")}{" "}</div>
          <div className="text-[10px] font-mono-code" style={{ color: "var(--text-muted)" }}>
            {availableSources.filter((s) => s.id !== "all").length} {tx("fuentes activas ·")}{" "}{localCount} {tx("locales")}{" "}</div>
        </div>
        <div className="flex items-center gap-1">
          <button
            className="studio-btn !p-1"
            title={tx("Gestionar librerías habilitadas")}
            onClick={() => setSettingsModalOpen(true, "libraries")}
          >
            <Settings size={12} />
          </button>
          <button
            className="studio-btn !p-1"
            title={tx("Recargar resultados")}
            disabled={availableSources.length === 0}
            onClick={() => void fetchAudio(1, false, true)}
          >
            <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* User Local Audio / SFX / Music Importer (works offline & on macOS/Windows/Linux) */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => void handleDropAudio(e)}
        className="rounded-xl p-2.5 flex flex-col gap-2 transition-colors"
        style={{
          background: dragOver ? "var(--glass-active)" : "var(--glass-hover)",
          border: `1px ${dragOver ? "solid var(--accent-primary)" : "dashed var(--border-strong)"}`,
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className="text-[10.5px] font-semibold flex items-center gap-1.5"
            style={{ color: "var(--text-primary)" }}
          >
            <Music size={12} style={{ color: "var(--accent-primary)" }} />
            {tx("Importar tu Audio / SFX / Música")}{" "}</span>
          <span className="text-[9.5px] font-mono-code" style={{ color: "var(--text-muted)" }}>
            {tx("en")}{" "}{currentTime.toFixed(1)}s
          </span>
        </div>

        {/* Target track role selector */}
        <div className="grid grid-cols-4 gap-1">
          {USER_AUDIO_CATEGORY_LABELS.map((cat) => {
            const active = userAudioCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setUserAudioCategory(cat.id)}
                className="py-1 px-1.5 rounded-md text-[10px] font-medium cursor-pointer transition-colors"
                style={{
                  background: active ? "var(--accent-primary)" : "rgba(255,255,255,0.05)",
                  color: active ? "var(--accent-ink)" : "var(--text-secondary)",
                  border: `1px solid ${active ? "transparent" : "var(--border-subtle)"}`,
                }}
              >
                {tx(cat.label)}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          disabled={uploadingUserAudio}
          onClick={() => void handlePickUserAudio()}
          className="studio-btn studio-btn-accent w-full !py-1.5 !text-[11px]"
        >
          {uploadingUserAudio ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
          <span>
            {uploadingUserAudio
              ? tx("Importando audio…")
              : dragOver
                ? tx("Suelta tus audios aquí")
                : tx("Elegir archivos o arrastrar aquí")}
          </span>
        </button>

        <div className="flex items-center justify-between gap-2">
          <label
            className="flex items-center gap-1.5 text-[10px] cursor-pointer select-none"
            style={{ color: "var(--text-secondary)" }}
          >
            <input
              type="checkbox"
              checked={saveToUserLibrary}
              onChange={(e) => setSaveToUserLibrary(e.target.checked)}
            />
            {tx("Guardar en Mis Audios")}{" "}</label>
          <span className="text-[9px] font-mono-code" style={{ color: "var(--text-muted)" }}>
            {tx("MP3 · WAV · M4A · AIFF · OGG · FLAC")}{" "}</span>
        </div>

        {userAudioSuccess && (
          <div
            className="rounded-lg px-2 py-1 text-[10px]"
            style={{
              background: "rgba(76,230,200,0.14)",
              border: "1px solid rgba(76,230,200,0.35)",
              color: "var(--accent-teal)",
            }}
          >
            {userAudioSuccess}
          </div>
        )}
      </div>

      {availableSources.length === 0 ? (
        <div
          className="rounded-xl p-4 text-center flex flex-col items-center gap-2"
          style={{ background: "var(--glass-hover)", border: "1px dashed var(--border-subtle)" }}
        >
          <div className="text-[11.5px] font-medium">{tx("Librerías online deshabilitadas")}</div>
          <p className="text-[10.5px]" style={{ color: "var(--text-muted)" }}>
            {tx("Puedes seguir importando tus propios audios arriba o habilitar Openverse, Wikimedia e Internet Archive en Ajustes.")}{" "}</p>
          <button
            className="studio-btn studio-btn-accent !px-3 !py-1.5 !text-[11px]"
            onClick={() => setSettingsModalOpen(true, "libraries")}
          >
            <Settings size={12} /> {tx("Abrir Ajustes › Librerías")}{" "}</button>
        </div>
      ) : (
        <>
          {/* Search bar */}
          <div className="relative">
            <Search
              size={13}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: "var(--text-muted)" }}
            />
            <input
              type="text"
              className="studio-input w-full !pl-8"
              placeholder={tx("Buscar SFX o música (ej: whoosh, footsteps, rain)…")}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {/* Quick SFX chips */}
          <div className="flex flex-wrap gap-1">
            {QUICK_SFX_CHIPS.map((chip) => (
              <button
                key={chip}
                onClick={() => {
                  setQuery(chip);
                  setDebouncedQuery(chip);
                  setPage(1);
                }}
                className="px-1.5 py-0.5 rounded text-[9.5px] cursor-pointer"
                style={{
                  background: debouncedQuery === chip ? "var(--glass-active)" : "var(--glass-hover)",
                  color: debouncedQuery === chip ? "var(--text-primary)" : "var(--text-muted)",
                  border: `1px solid ${debouncedQuery === chip ? "var(--border-strong)" : "var(--border-subtle)"}`,
                }}
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Source switcher (only enabled libraries) */}
          <div className="flex flex-wrap gap-1">
            {availableSources.map((opt) => {
              const active = source === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => {
                    setSource(opt.id);
                    if (opt.id === "local" && query === "whoosh") {
                      setQuery("");
                      setDebouncedQuery("");
                    }
                    setPage(1);
                  }}
                  className="px-2 py-1 rounded-md text-[10px] font-medium cursor-pointer flex items-center justify-center gap-1"
                  style={{
                    background: active ? "var(--accent-primary)" : "var(--glass-hover)",
                    color: active ? "var(--accent-ink)" : "var(--text-secondary)",
                    border: `1px solid ${active ? "transparent" : "var(--border-subtle)"}`,
                  }}
                >
                  {opt.kind === "online" ? <Globe size={10} /> : opt.kind === "local" ? <HardDrive size={10} /> : null}
                  {tx(opt.label)}
                </button>
              );
            })}
          </div>

          {/* Filters row */}
          <div className="grid grid-cols-3 gap-1">
            <select
              className="studio-input !text-[10px] !px-1.5"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value as typeof category);
                setPage(1);
              }}
            >
              <option value="all" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Cat: Todas")}</option>
              <option value="sfx" style={{ background: "#14161c", color: "#f3f4f6" }}>SFX</option>
              <option value="music" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Música")}</option>
              <option value="ambience" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Ambiente")}</option>
              <option value="psx" style={{ background: "#14161c", color: "#f3f4f6" }}>PSX/Retro</option>
            </select>

            <select
              className="studio-input !text-[10px] !px-1.5"
              value={duration}
              disabled={source === "local"}
              onChange={(e) => {
                setDuration(e.target.value as typeof duration);
                setPage(1);
              }}
            >
              <option value="all" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Dur: Toda")}</option>
              <option value="short" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("&lt; 3s (Hit)")}</option>
              <option value="medium" style={{ background: "#14161c", color: "#f3f4f6" }}>3–15s</option>
              <option value="long" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("&gt; 15s")}</option>
            </select>

            <select
              className="studio-input !text-[10px] !px-1.5"
              value={license}
              disabled={source === "local"}
              onChange={(e) => {
                setLicense(e.target.value as typeof license);
                setPage(1);
              }}
            >
              <option value="all" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Lic: CC0+BY")}</option>
              <option value="cc0" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Solo CC0")}</option>
              <option value="cc-by" style={{ background: "#14161c", color: "#f3f4f6" }}>CC-BY</option>
            </select>
          </div>

          {warning && (
            <div
              className="rounded-lg px-2 py-1.5 text-[10px]"
              style={{ background: "rgba(255, 100, 112, 0.14)", border: "1px solid rgba(255, 100, 112, 0.35)" }}
            >
              {warning}
            </div>
          )}

          {/* Results counter + insert target */}
          <div className="flex items-center justify-between text-[10px] font-mono-code" style={{ color: "var(--text-muted)" }}>
            <span>{loading && items.length === 0 ? tx("Consultando librerías…") : tx("{{v0}} sonidos", { v0: total.toLocaleString() })}</span>
            <span>{tx("Inserta en")}{" "}{currentTime.toFixed(2)}s</span>
          </div>

          {/* Audio list */}
          {items.length === 0 && !loading ? (
            <div className="rounded-xl p-4 text-center text-[11px]" style={{ background: "var(--glass-hover)", color: "var(--text-muted)" }}>
              {tx("No se encontraron audios con esos filtros.")}{" "}</div>
          ) : (
            <div className="flex flex-col gap-1.5">
              {items.map((item) => {
                const isPlaying = playingId === item.id;
                const isBusy = importingId === item.id;
                const isAdded = justAddedId === item.id;
                const isCc0 = item.license.toUpperCase().includes("CC0") || item.license.toUpperCase().includes("PDM");

                return (
                  <div
                    key={item.id}
                    className="rounded-xl p-2 flex items-center gap-2 transition-colors"
                    style={{
                      background: isPlaying ? "var(--glass-active)" : "var(--glass-hover)",
                      border: `1px solid ${isPlaying ? "var(--border-strong)" : "var(--border-subtle)"}`,
                    }}
                  >
                    {/* Play / Pause preview */}
                    <button
                      onClick={() => togglePreview(item)}
                      className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
                      style={{
                        background: isPlaying ? "var(--accent-primary)" : "rgba(255,255,255,0.08)",
                        color: isPlaying ? "var(--accent-ink)" : "var(--text-primary)",
                      }}
                      title={isPlaying ? tx("Detener vista previa") : "Pre-escuchar"}
                    >
                      {isPlaying ? <Pause size={12} /> : <Play size={12} className="ml-0.5" />}
                    </button>

                    {/* Metadata */}
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-medium truncate" title={tx(item.name)}>
                        {tx(item.name)}
                      </div>
                      <div className="flex items-center gap-1.5 text-[9.5px] font-mono-code mt-0.5" style={{ color: "var(--text-muted)" }}>
                        <span
                          className="px-1 rounded font-semibold"
                          style={{
                            background: isCc0 ? "rgba(76,230,200,0.16)" : "rgba(255,212,71,0.16)",
                            color: isCc0 ? "var(--accent-teal)" : "var(--accent-gold)",
                          }}
                        >
                          {item.license.split(" ")[0]}
                        </span>
                        {item.durationSec !== undefined && <span>{formatDuration(item.durationSec)}</span>}
                        <span className="truncate">{item.author ?? item.provider}</span>
                      </div>
                    </div>

                    {/* Insert to Timeline */}
                    <button
                      disabled={isBusy}
                      onClick={() => void handleInsertToTimeline(item)}
                      className="studio-btn studio-btn-accent !py-1 !px-2 !text-[10px] shrink-0"
                      title={tx("Descargar e insertar en Timeline en {{v0}}s", { v0: currentTime.toFixed(2) })}
                    >
                      {isBusy ? (
                        <Loader2 size={11} className="animate-spin" />
                      ) : isAdded ? (
                        <Check size={11} />
                      ) : (
                        <Plus size={11} />
                      )}
                      {isAdded ? tx("Listo") : tx("Usar")}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Load more */}
          {hasMore && (
            <button
              disabled={loading}
              className="studio-btn w-full !py-1.5 !text-[11px]"
              style={{ borderColor: "var(--border-strong)" }}
              onClick={() => {
                const next = page + 1;
                setPage(next);
                void fetchAudio(next, true, false);
              }}
            >
              {loading ? <Loader2 size={12} className="animate-spin" /> : null}
              {tx("Cargar más sonidos")}{" "}</button>
          )}
        </>
      )}
    </div>
  );
};
