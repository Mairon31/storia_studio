import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  Film,
  FolderOpen,
  Image as ImageIcon,
  KeyRound,
  LayoutGrid,
  Loader2,
  Music,
  Package,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Search,
  Shapes,
  Sparkles,
  Trash2,
  Type as TypeIcon,
  Upload,
  Volume2,
  X,
} from "lucide-react";
import { AssetKind, BitratePreset, SocialAspectRatio } from "@storia/schema";
import {
  AssetsGalleryResponse,
  AudioLibraryItem,
  AudioSearchResponse,
  GalleryAssetItem,
  GalleryAssetKind,
  InstalledCommunityPack,
  MediaLibraryItem,
  MediaLibrarySource,
  MediaOrientation,
  MediaSearchResponse,
  studioApi,
  VectorLibraryCategory,
  VectorLibraryItem,
  VectorLibrarySource,
  VectorSearchResponse,
} from "../../lib/api";
import { useInstalledFonts } from "../../lib/fonts";
import {
  ALL_ASSET_EXTENSIONS,
  getFileExtension,
  isAudioFilename,
  isFontFilename,
  isVideoFilename,
  PickedLocalFile,
  pickLocalFiles,
  readDroppedFiles,
} from "../../lib/mediaPicker";
import { publisherApi } from "../../lib/publisherApi";
import { usePublisherStore } from "../../store/usePublisherStore";
import { useStudioStore } from "../../store/useStudioStore";
import { tx, useUiText } from "../../i18n";

type HubTab = "projects" | "vectors" | "media" | "audio" | "fonts_packs" | "templates";
type ProjectScopeFilter = "all" | "used" | "unused" | "created" | "local" | "library";
type ProjectSortMode = "recent" | "most_used" | "name" | "size";
type LightboxBackdrop = "checker" | "dark" | "light";

interface LightboxPayload {
  title: string;
  subtitle?: string;
  kind: "image" | "svg" | "video" | "audio" | "font";
  url: string;
  downloadName?: string;
  license?: string;
  author?: string;
  sourceUrl?: string;
  pixelated?: boolean;
  meta: { label: string; value: string }[];
  actionLabel?: string;
  onAction?: () => Promise<void> | void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

interface ActiveAudioDeck {
  id: string;
  title: string;
  subtitle: string;
  url: string;
}

const TEMPLATE_DIMS: Record<SocialAspectRatio, Record<"1080" | "1440" | "2160", [number, number]>> = {
  "9:16": { "1080": [1080, 1920], "1440": [1440, 2560], "2160": [2160, 3840] },
  "16:9": { "1080": [1920, 1080], "1440": [2560, 1440], "2160": [3840, 2160] },
  "1:1": { "1080": [1080, 1080], "1440": [1440, 1440], "2160": [2160, 2160] },
  "4:5": { "1080": [1080, 1350], "1440": [1440, 1800], "2160": [2160, 2700] },
};

const VECTOR_SOURCES: { id: "all" | VectorLibrarySource; label: string }[] = [
  { id: "all", label: "Todas" },
  { id: "svg_backgrounds", label: "Fondos" },
  { id: "openmoji_props", label: "OpenMoji" },
  { id: "pixel_game_sprites", label: "Sprites" },
  { id: "iconify", label: "Iconify" },
  { id: "openverse", label: "Openverse" },
  { id: "wikimedia", label: "Wikimedia" },
  { id: "workspace", label: "Local" },
];

const MEDIA_SOURCES: { id: MediaLibrarySource; label: string }[] = [
  { id: "wikimedia", label: "Wikimedia" },
  { id: "wikipedia", label: "Wikipedia" },
  { id: "pexels", label: "Pexels" },
  { id: "pixabay", label: "Pixabay" },
  { id: "wallhaven", label: "Wallhaven" },
  { id: "safebooru", label: "Safebooru" },
  { id: "fandom", label: "Fandom" },
];

const AUDIO_SOURCES: { id: "local" | "openverse" | "wikimedia" | "internet_archive" | "all"; label: string }[] = [
  { id: "local", label: "Mis Audios / Local" },
  { id: "openverse", label: "Openverse" },
  { id: "wikimedia", label: "Wikimedia" },
  { id: "internet_archive", label: "Internet Archive" },
  { id: "all", label: "Todas" },
];

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
}

function formatDuration(sec?: number): string {
  if (!sec || !Number.isFinite(sec) || sec <= 0) return "";
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return m > 0 ? `${m}:${String(s).padStart(2, "0")}` : `${s.toFixed(sec < 10 ? 1 : 0)}s`;
}

function inferAssetKind(filename: string): AssetKind {
  if (getFileExtension(filename) === "svg") return "svg";
  if (isVideoFilename(filename)) return "video";
  if (isAudioFilename(filename)) return "audio";
  if (isFontFilename(filename)) return "font";
  return "image";
}

function originBadgeMeta(origin: GalleryAssetItem["origin"]): { label: string; bg: string; color: string } {
  if (origin === "created") {
    return { label: "Creado / IA", bg: "rgba(247, 200, 214, 0.14)", color: "var(--accent-primary)" };
  }
  if (origin === "library") {
    return { label: "Librería", bg: "rgba(76, 230, 200, 0.14)", color: "var(--accent-teal)" };
  }
  return { label: "Local", bg: "rgba(255, 255, 255, 0.08)", color: "var(--text-secondary)" };
}

export const AssetsGalleryView: React.FC = () => {
  useUiText();
  const project = useStudioStore((s) => s.project);
  const projectsList = useStudioStore((s) => s.projectsList);
  const loadProject = useStudioStore((s) => s.loadProject);
  const setProjectFromRemote = useStudioStore((s) => s.setProjectFromRemote);
  const setActiveView = useStudioStore((s) => s.setActiveView);
  const setActiveLeftTab = useStudioStore((s) => s.setActiveLeftTab);
  const setBrandKitsModalOpen = useStudioStore((s) => s.setBrandKitsModalOpen);
  const setSettingsModalOpen = useStudioStore((s) => s.setSettingsModalOpen);
  const setBusyNotice = useStudioStore((s) => s.setBusyNotice);

  const exportTemplates = usePublisherStore((s) => s.exportTemplates);
  const refreshPublisher = usePublisherStore((s) => s.refreshAll);
  const installedFonts = useInstalledFonts();

  const [tab, setTab] = useState<HubTab>("projects");
  const [targetProjectId, setTargetProjectId] = useState<string>(project.id);
  const [denseGrid, setDenseGrid] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [busyItemKey, setBusyItemKey] = useState<string | null>(null);
  const [doneItemKeys, setDoneItemKeys] = useState<Record<string, boolean>>({});
  const [lightbox, setLightbox] = useState<LightboxPayload | null>(null);
  const [lightboxBg, setLightboxBg] = useState<LightboxBackdrop>("checker");

  // Tab 1: Cross-project gallery state
  const [projGallery, setProjGallery] = useState<AssetsGalleryResponse | null>(null);
  const [projLoading, setProjLoading] = useState(true);
  const [projError, setProjError] = useState<string | null>(null);
  const [projQuery, setProjQuery] = useState("");
  const [projKind, setProjKind] = useState<"all" | GalleryAssetKind>("all");
  const [projScope, setProjScope] = useState<ProjectScopeFilter>("all");
  const [projFilterId, setProjFilterId] = useState<string>("all");
  const [projSort, setProjSort] = useState<ProjectSortMode>("recent");

  // Tab 2: Free vectors gallery state
  const [vecQuery, setVecQuery] = useState("");
  const [vecDebounced, setVecDebounced] = useState("");
  const [vecSource, setVecSource] = useState<"all" | VectorLibrarySource>("all");
  const [vecCategory, setVecCategory] = useState<"all" | VectorLibraryCategory>("all");
  const [vecPage, setVecPage] = useState(1);
  const [vecRes, setVecRes] = useState<VectorSearchResponse | null>(null);
  const [vecLoading, setVecLoading] = useState(false);
  const [vecError, setVecError] = useState<string | null>(null);

  // Tab 3: Stock & Wiki media gallery state
  const [mediaQuery, setMediaQuery] = useState("cinema landscape");
  const [mediaDebounced, setMediaDebounced] = useState("cinema landscape");
  const [mediaSource, setMediaSource] = useState<MediaLibrarySource>("wikimedia");
  const [mediaType, setMediaType] = useState<"all" | "photo" | "video">("all");
  const [mediaOrientation, setMediaOrientation] = useState<MediaOrientation>("all");
  const [mediaPage, setMediaPage] = useState(1);
  const [mediaRes, setMediaRes] = useState<MediaSearchResponse | null>(null);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);

  // Tab 4: Audio, SFX & Music gallery state
  const [audQuery, setAudQuery] = useState("");
  const [audDebounced, setAudDebounced] = useState("");
  const [audSource, setAudSource] = useState<"local" | "openverse" | "wikimedia" | "internet_archive" | "all">("local");
  const [audCategory, setAudCategory] = useState<"all" | "music" | "sfx" | "ambience" | "psx">("all");
  const [audPage, setAudPage] = useState(1);
  const [audRes, setAudRes] = useState<AudioSearchResponse | null>(null);
  const [audLoading, setAudLoading] = useState(false);
  const [audError, setAudError] = useState<string | null>(null);

  // Tab 5: Community Packs
  const [packs, setPacks] = useState<InstalledCommunityPack[]>([]);
  const [packsLoading, setPacksLoading] = useState(false);

  // Tab 6: FFmpeg export templates
  const [tplName, setTplName] = useState("");
  const [aspect, setAspect] = useState<SocialAspectRatio>("9:16");
  const [resPreset, setResPreset] = useState<"1080" | "1440" | "2160">("1080");
  const [bitratePreset, setBitratePreset] = useState<BitratePreset>("standard");
  const [fps, setFps] = useState<24 | 30 | 60>(30);

  // Shared single audio preview deck
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [activeAudio, setActiveAudio] = useState<ActiveAudioDeck | null>(null);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioTime, setAudioTime] = useState(0);
  const [audioDur, setAudioDur] = useState(0);

  const flash = useCallback(
    (msg: string, ms = 2600) => {
      setBusyNotice(msg);
      window.setTimeout(() => setBusyNotice(null), ms);
    },
    [setBusyNotice],
  );

  const markDone = (key: string) => {
    setDoneItemKeys((prev) => ({ ...prev, [key]: true }));
    window.setTimeout(() => {
      setDoneItemKeys((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }, 2200);
  };

  useEffect(() => {
    if (project.id && (!targetProjectId || !projectsList.some((p) => p.id === targetProjectId))) {
      setTargetProjectId(project.id);
    }
  }, [project.id, projectsList, targetProjectId]);

  useEffect(() => {
    void refreshPublisher().catch(() => {});
  }, [refreshPublisher]);

  const fetchProjectGallery = useCallback(async () => {
    setProjLoading(true);
    setProjError(null);
    try {
      const data = await studioApi.getAssetsGallery({
        q: projQuery.trim() || undefined,
        kind: projKind,
        scope: projScope,
        projectId: projFilterId,
        sort: projSort,
        limit: 300,
      });
      setProjGallery(data);
    } catch (err) {
      setProjError(err instanceof Error ? err.message : String(err));
    } finally {
      setProjLoading(false);
    }
  }, [projQuery, projKind, projScope, projFilterId, projSort]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      void fetchProjectGallery();
    }, projQuery ? 200 : 0);
    return () => window.clearTimeout(t);
  }, [fetchProjectGallery, projQuery]);

  // Debounce library search terms
  useEffect(() => {
    const t = window.setTimeout(() => {
      setVecDebounced(vecQuery.trim());
      setVecPage(1);
    }, 260);
    return () => window.clearTimeout(t);
  }, [vecQuery]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setMediaDebounced(mediaQuery.trim());
      setMediaPage(1);
    }, 280);
    return () => window.clearTimeout(t);
  }, [mediaQuery]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setAudDebounced(audQuery.trim());
      setAudPage(1);
    }, 260);
    return () => window.clearTimeout(t);
  }, [audQuery]);

  const fetchVectors = useCallback(
    async (refresh = false) => {
      setVecLoading(true);
      setVecError(null);
      try {
        const res = await studioApi.searchVectors({
          q: vecDebounced || undefined,
          source: vecSource,
          category: vecCategory,
          page: vecPage,
          pageSize: 30,
          refresh,
        });
        setVecRes(res);
      } catch (err) {
        setVecError(err instanceof Error ? err.message : String(err));
      } finally {
        setVecLoading(false);
      }
    },
    [vecDebounced, vecSource, vecCategory, vecPage],
  );

  useEffect(() => {
    if (tab === "vectors") void fetchVectors();
  }, [tab, fetchVectors]);

  const fetchMedia = useCallback(
    async (refresh = false) => {
      setMediaLoading(true);
      setMediaError(null);
      try {
        const res = await studioApi.searchMedia({
          q: mediaDebounced || "nature",
          source: mediaSource,
          mediaType,
          orientation: mediaOrientation,
          page: mediaPage,
          pageSize: 20,
          refresh,
        });
        setMediaRes(res);
      } catch (err) {
        setMediaError(err instanceof Error ? err.message : String(err));
      } finally {
        setMediaLoading(false);
      }
    },
    [mediaDebounced, mediaSource, mediaType, mediaOrientation, mediaPage],
  );

  useEffect(() => {
    if (tab === "media") void fetchMedia();
  }, [tab, fetchMedia]);

  const fetchAudio = useCallback(
    async (refresh = false) => {
      setAudLoading(true);
      setAudError(null);
      try {
        const res = await studioApi.searchAudio({
          q: audDebounced || undefined,
          source: audSource,
          category: audCategory,
          page: audPage,
          pageSize: 20,
          refresh,
        });
        setAudRes(res);
      } catch (err) {
        setAudError(err instanceof Error ? err.message : String(err));
      } finally {
        setAudLoading(false);
      }
    },
    [audDebounced, audSource, audCategory, audPage],
  );

  useEffect(() => {
    if (tab === "audio") void fetchAudio();
  }, [tab, fetchAudio]);

  useEffect(() => {
    if (tab !== "fonts_packs") return;
    setPacksLoading(true);
    void studioApi
      .listCommunityPacks()
      .then((res) => setPacks(res.packs))
      .catch(() => {})
      .finally(() => setPacksLoading(false));
  }, [tab]);

  // Shared audio preview controls
  const togglePlayAudio = (deck: ActiveAudioDeck) => {
    const el = audioRef.current;
    if (!el) return;
    if (activeAudio?.id === deck.id) {
      if (el.paused) {
        void el.play().catch(() => {});
      } else {
        el.pause();
      }
      return;
    }
    setActiveAudio(deck);
    setAudioTime(0);
    setAudioDur(0);
    el.src = deck.url;
    void el.play().catch(() => {});
  };

  // Stop audio unmount cleanup
  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  // ESC closes lightbox
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  const effectiveTargetId = targetProjectId || project.id;
  const targetProjectName = useMemo(
    () => projectsList.find((p) => p.id === effectiveTargetId)?.name ?? project.name,
    [projectsList, effectiveTargetId, project.name],
  );

  const uniqueFontFamilies = useMemo(() => {
    const map = new Map<string, { family: string; source: string; weights: number[]; license: string }>();
    for (const f of installedFonts) {
      const k = f.family.toLowerCase();
      const prev = map.get(k);
      if (prev) {
        if (f.weight && !prev.weights.includes(f.weight)) prev.weights.push(f.weight);
      } else {
        map.set(k, {
          family: f.family,
          source: f.source ?? "bundled",
          weights: [f.weight ?? 400],
          license: f.license,
        });
      }
    }
    return [...map.values()].sort((a, b) => {
      const aCustom = a.source !== "bundled" ? 0 : 1;
      const bCustom = b.source !== "bundled" ? 0 : 1;
      return aCustom - bCustom || a.family.localeCompare(b.family);
    });
  }, [installedFonts]);

  const uploadFilesToTarget = async (files: PickedLocalFile[]) => {
    if (files.length === 0 || !effectiveTargetId) return;
    setUploading(true);
    try {
      let lastProj = null;
      for (const f of files) {
        const kind = inferAssetKind(f.filename);
        const stem = f.filename.replace(/\.[^.]+$/, "") || f.filename;
        const res = await studioApi.uploadAsset(effectiveTargetId, {
          name: stem.slice(0, 140),
          filename: f.filename,
          kind,
          mimeType: f.mimeType,
          base64: f.base64,
          saveToUserLibrary: kind === "audio",
        });
        lastProj = res.project;
      }
      if (lastProj && lastProj.id === project.id) {
        setProjectFromRemote(lastProj);
      }
      await fetchProjectGallery();
      flash(
        tx("{{v0}} archivo(s) subidos a \"{{v1}}\".", {
          v0: files.length,
          v1: targetProjectName,
        }),
      );
    } catch (err) {
      flash(err instanceof Error ? err.message : String(err), 3400);
    } finally {
      setUploading(false);
    }
  };

  const handlePickUpload = async () => {
    try {
      const files = await pickLocalFiles({
        title: tx("Subir assets al proyecto"),
        filterName: "Media",
        extensions: [...ALL_ASSET_EXTENSIONS],
        acceptAttr: ALL_ASSET_EXTENSIONS.map((e) => `.${e}`).join(","),
        multiple: true,
      });
      await uploadFilesToTarget(files);
    } catch (err) {
      flash(err instanceof Error ? err.message : String(err), 3400);
    }
  };

  const handleCopyProjectAsset = async (item: GalleryAssetItem) => {
    if (!effectiveTargetId || item.projectId === effectiveTargetId) return;
    setBusyItemKey(item.uid);
    try {
      const res = await studioApi.copyAssetBetweenProjects({
        sourceProjectId: item.projectId,
        assetId: item.id,
        targetProjectId: effectiveTargetId,
      });
      if (res.project.id === project.id) {
        setProjectFromRemote(res.project);
      }
      markDone(item.uid);
      await fetchProjectGallery();
      flash(tx("Copiado \"{{v0}}\" a \"{{v1}}\".", { v0: item.name, v1: targetProjectName }));
    } catch (err) {
      flash(err instanceof Error ? err.message : String(err), 3200);
    } finally {
      setBusyItemKey(null);
    }
  };

  const handleImportVector = async (item: VectorLibraryItem) => {
    if (!effectiveTargetId) return;
    setBusyItemKey(item.id);
    try {
      const res = await studioApi.importVectorFromLibrary(effectiveTargetId, {
        itemId: item.id,
        iconifyName: item.iconifyName,
        remoteUrl: item.remoteUrl,
        name: item.name,
        source: item.source,
        category: item.category,
        license: item.license,
        author: item.author,
        sourceUrl: item.sourceUrl,
        insertMode: "asset_only",
        scaleMode: item.defaultScaleMode,
      });
      if (res.project.id === project.id) setProjectFromRemote(res.project);
      markDone(item.id);
      void fetchProjectGallery();
      flash(tx("Importado \"{{v0}}\" a \"{{v1}}\".", { v0: item.name, v1: targetProjectName }));
    } catch (err) {
      flash(err instanceof Error ? err.message : String(err), 3200);
    } finally {
      setBusyItemKey(null);
    }
  };

  const handleImportMedia = async (item: MediaLibraryItem) => {
    if (!effectiveTargetId) return;
    setBusyItemKey(item.id);
    try {
      const res = await studioApi.importMediaFromLibrary(effectiveTargetId, {
        remoteUrl: item.remoteUrl,
        mediaType: item.mediaType,
        name: item.name,
        source: item.source,
        license: item.license,
        author: item.author,
        sourceUrl: item.sourceUrl,
        insertMode: "asset_only",
      });
      if (res.project.id === project.id) setProjectFromRemote(res.project);
      markDone(item.id);
      void fetchProjectGallery();
      flash(tx("Importado \"{{v0}}\" a \"{{v1}}\".", { v0: item.name, v1: targetProjectName }));
    } catch (err) {
      flash(err instanceof Error ? err.message : String(err), 3200);
    } finally {
      setBusyItemKey(null);
    }
  };

  const handleImportAudio = async (item: AudioLibraryItem) => {
    if (!effectiveTargetId) return;
    setBusyItemKey(item.id);
    try {
      const mappedSource = item.source === "local_workspace" || item.source === "local_videos" ? "local" : item.source;
      const res = await studioApi.importAudioFromLibrary(effectiveTargetId, {
        itemId: item.id,
        remoteUrl: item.remoteUrl,
        name: item.name,
        category: item.category,
        source: mappedSource,
        license: item.license,
        author: item.author,
        attribution: item.attribution,
        sourceUrl: item.sourceUrl,
        durationSec: item.durationSec,
        insertToTimeline: false,
      });
      if (res.project.id === project.id) setProjectFromRemote(res.project);
      markDone(item.id);
      void fetchProjectGallery();
      flash(tx("Importado \"{{v0}}\" a \"{{v1}}\".", { v0: item.name, v1: targetProjectName }));
    } catch (err) {
      flash(err instanceof Error ? err.message : String(err), 3200);
    } finally {
      setBusyItemKey(null);
    }
  };

  const handleOpenSourceProject = async (projectId: string) => {
    if (projectId !== project.id) {
      await loadProject(projectId);
    }
    setActiveLeftTab("assets");
    setActiveView("editor");
  };

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tplName.trim()) return;
    const [width, height] = TEMPLATE_DIMS[aspect][resPreset];
    await publisherApi.saveExportTemplate({
      name: tplName.trim(),
      aspectRatio: aspect,
      width,
      height,
      fps,
      bitratePreset,
    });
    setTplName("");
    await refreshPublisher();
    flash(tx("Saved FFmpeg export template ({{v0}}x{{v1}} · {{v2}}).", { v0: width, v1: height, v2: bitratePreset }));
  };

  const counts = projGallery?.counts ?? {
    all: 0,
    svg: 0,
    image: 0,
    video: 0,
    audio: 0,
    font: 0,
    used: 0,
    unused: 0,
    created: 0,
    local: 0,
    library: 0,
  };

  const gridClass = denseGrid
    ? "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5"
    : "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5";

  const renderSkeletonGrid = (count = 8) => (
    <div className={gridClass}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="studio-panel p-2.5 flex flex-col gap-2">
          <div className="studio-skeleton aspect-[4/3] w-full" />
          <div className="studio-skeleton h-3 w-3/4" />
          <div className="studio-skeleton h-2.5 w-1/2" />
        </div>
      ))}
    </div>
  );

  return (
    <main
      className="studio-workspace-container flex flex-col gap-5 sm:gap-6 pb-20"
      onDragOver={(e) => {
        if (tab === "projects") {
          e.preventDefault();
          setDragActive(true);
        }
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setDragActive(false);
      }}
      onDrop={(e) => {
        if (tab !== "projects") return;
        e.preventDefault();
        setDragActive(false);
        if (e.dataTransfer.files?.length) {
          void readDroppedFiles(e.dataTransfer.files).then(uploadFilesToTarget);
        }
      }}
    >
      {/* Hidden shared audio player element */}
      <audio
        ref={audioRef}
        onPlay={() => setAudioPlaying(true)}
        onPause={() => setAudioPlaying(false)}
        onEnded={() => setAudioPlaying(false)}
        onTimeUpdate={(e) => setAudioTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setAudioDur(e.currentTarget.duration || 0)}
      />

      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="studio-eyebrow">{tx("Biblioteca central")}</span>
          <h1 className="text-[26px] font-semibold tracking-[-0.025em] leading-[1.15]">
            {tx("Galería de Assets y Recursos")}
          </h1>
          <p className="text-[12.5px] leading-relaxed max-w-[66ch]" style={{ color: "var(--text-muted)" }}>
            {tx("Explora, previsualiza y reutiliza todos los assets usados, creados, locales y de librerías gratuitas sin tener que abrir el editor.")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="studio-btn !px-3 !py-1.5 !text-[11.5px]"
            style={{ borderColor: "var(--border-subtle)" }}
            onClick={() => setBrandKitsModalOpen(true)}
          >
            <Sparkles size={12} /> {tx("Open Brand Kits")}
          </button>
          <button
            type="button"
            className="studio-btn !px-3 !py-1.5 !text-[11.5px]"
            style={{ borderColor: "var(--border-subtle)" }}
            onClick={() => setSettingsModalOpen(true, "fonts")}
          >
            <TypeIcon size={12} /> {tx("Fuentes")}
          </button>
          <button
            type="button"
            disabled={uploading}
            className="studio-btn !px-3 !py-1.5 !text-[11.5px]"
            style={{ borderColor: "var(--border-strong)" }}
            onClick={() => void handlePickUpload()}
          >
            {uploading ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
            {tx("Subir archivos")}
          </button>
          <button
            type="button"
            className="studio-btn studio-btn-accent !px-3.5 !py-1.5 !text-[11.5px]"
            onClick={() => {
              setActiveLeftTab("assets");
              setActiveView("editor");
            }}
          >
            <Clapperboard size={12} /> {tx("Open Project Assets (")}{project.assets.length})
          </button>
        </div>
      </section>

      {/* Telemetry Strip + Destination Project Selector */}
      <section className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="studio-kpi-card flex flex-col gap-0.5">
          <span className="text-[10.5px]" style={{ color: "var(--text-muted)" }}>{tx("Assets en proyectos")}</span>
          <span className="text-[21px] font-semibold font-mono-code tabular-nums">{counts.all}</span>
          <span className="text-[10px] font-mono-code tabular-nums" style={{ color: "var(--text-muted)" }}>
            {projGallery?.projects.length ?? projectsList.length} {tx("proyectos")}
          </span>
        </div>
        <div className="studio-kpi-card flex flex-col gap-0.5">
          <span className="text-[10.5px]" style={{ color: "var(--text-muted)" }}>{tx("En uso activo")}</span>
          <span className="text-[21px] font-semibold font-mono-code tabular-nums" style={{ color: "var(--accent-teal)" }}>
            {counts.used}
          </span>
          <span className="text-[10px] font-mono-code tabular-nums" style={{ color: "var(--text-muted)" }}>
            {counts.unused} {tx("sin usar")}
          </span>
        </div>
        <div className="studio-kpi-card flex flex-col gap-0.5">
          <span className="text-[10.5px]" style={{ color: "var(--text-muted)" }}>{tx("SVG / Creados")}</span>
          <span className="text-[21px] font-semibold font-mono-code tabular-nums" style={{ color: "var(--accent-primary)" }}>
            {counts.svg}
          </span>
          <span className="text-[10px] font-mono-code tabular-nums" style={{ color: "var(--text-muted)" }}>
            {counts.created} {tx("generados")} · {formatBytes(projGallery?.totalBytes ?? 0)}
          </span>
        </div>
        <div className="studio-kpi-card flex flex-col gap-0.5">
          <span className="text-[10.5px]" style={{ color: "var(--text-muted)" }}>{tx("Fuentes y plantillas")}</span>
          <span className="text-[21px] font-semibold font-mono-code tabular-nums">
            {uniqueFontFamilies.length}
            <span className="text-[12px] font-normal" style={{ color: "var(--text-muted)" }}> / {exportTemplates.length}</span>
          </span>
          <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>{tx("Globales offline")}</span>
        </div>
        <div className="studio-kpi-card col-span-2 md:col-span-1 flex flex-col justify-center gap-1">
          <label className="text-[10px] font-mono-code uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>
            {tx("Proyecto destino")}
          </label>
          <select
            className="studio-input !py-1 !text-[11px] w-full"
            value={effectiveTargetId}
            onChange={(e) => setTargetProjectId(e.target.value)}
          >
            {projectsList.map((p) => (
              <option key={p.id} value={p.id} style={{ background: "#14161c", color: "#f3f4f6" }}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Primary Gallery Tabs */}
      <nav
        aria-label={tx("Secciones de galería")}
        className="flex items-center justify-between gap-3 flex-wrap"
      >
        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl overflow-x-auto max-w-full"
          style={{ background: "var(--glass-surface)", border: "1px solid var(--border-subtle)" }}
        >
          {(
            [
              { id: "projects", label: "Mis Assets", icon: <FolderOpen size={12} />, count: counts.all },
              { id: "vectors", label: "Vectores y SVG", icon: <Shapes size={12} /> },
              { id: "media", label: "Stock y Wiki", icon: <Camera size={12} /> },
              { id: "audio", label: "Audio y SFX", icon: <Music size={12} /> },
              { id: "fonts_packs", label: "Fuentes y Packs", icon: <Package size={12} /> },
              { id: "templates", label: "Plantillas FFmpeg", icon: <Film size={12} />, count: exportTemplates.length },
            ] as { id: HubTab; label: string; icon: React.ReactNode; count?: number }[]
          ).map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className="px-3 py-1.5 rounded-lg text-[11.5px] font-medium flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
                style={{
                  background: active ? "var(--accent-primary)" : "transparent",
                  color: active ? "var(--accent-ink)" : "var(--text-secondary)",
                }}
              >
                {t.icon}
                <span>{tx(t.label)}</span>
                {typeof t.count === "number" && (
                  <span
                    className="text-[9.5px] font-mono-code tabular-nums px-1.5 rounded-full"
                    style={{ background: active ? "rgba(0,0,0,0.18)" : "rgba(255,255,255,0.08)" }}
                  >
                    {t.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {(tab === "projects" || tab === "vectors" || tab === "media") && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setDenseGrid((v) => !v)}
              className="studio-btn !py-1.5 !px-2.5 !text-[11px]"
              style={{ borderColor: "var(--border-subtle)" }}
              title={tx("Cambiar densidad de cuadrícula")}
            >
              <LayoutGrid size={12} />
              {denseGrid ? tx("Compacta") : tx("Amplia")}
            </button>
            <button
              type="button"
              onClick={() => {
                if (tab === "projects") void fetchProjectGallery();
                if (tab === "vectors") void fetchVectors(true);
                if (tab === "media") void fetchMedia(true);
              }}
              className="studio-btn !p-1.5"
              style={{ borderColor: "var(--border-subtle)" }}
              title={tx("Recargar")}
            >
              <RefreshCw size={12} className={projLoading || vecLoading || mediaLoading ? "animate-spin" : ""} />
            </button>
          </div>
        )}
      </nav>

      {/* ================================================================= */}
      {/* TAB 1: CROSS-PROJECT ASSETS (USED / UNUSED / CREATED / LOCAL)     */}
      {/* ================================================================= */}
      {tab === "projects" && (
        <section className="flex flex-col gap-4">
          {dragActive && (
            <div
              className="rounded-2xl p-6 text-center text-[12.5px] font-medium"
              style={{
                background: "var(--glass-active)",
                border: "1.5px dashed var(--accent-primary)",
                color: "var(--text-primary)",
              }}
            >
              {tx("Suelta los archivos para subirlos a \"{{v0}}\"", { v0: targetProjectName })}
            </div>
          )}

          {/* Filter Toolbar */}
          <div className="studio-panel p-3.5 flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--text-muted)" }} />
                <input
                  type="text"
                  className="studio-input w-full !pl-8 !py-1.5 !text-[11.5px]"
                  placeholder={tx("Buscar por nombre, archivo, etiqueta o proyecto…")}
                  value={projQuery}
                  onChange={(e) => setProjQuery(e.target.value)}
                />
              </div>
              <select
                className="studio-input !py-1.5 !text-[11px]"
                value={projFilterId}
                onChange={(e) => setProjFilterId(e.target.value)}
              >
                <option value="all" style={{ background: "#14161c", color: "#f3f4f6" }}>
                  {tx("Todos los proyectos")}
                </option>
                {(projGallery?.projects ?? []).map((p) => (
                  <option key={p.id} value={p.id} style={{ background: "#14161c", color: "#f3f4f6" }}>
                    {p.name} ({p.assetCount})
                  </option>
                ))}
              </select>
              <select
                className="studio-input !py-1.5 !text-[11px]"
                value={projSort}
                onChange={(e) => setProjSort(e.target.value as ProjectSortMode)}
              >
                <option value="recent" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Más recientes")}</option>
                <option value="most_used" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Más usados")}</option>
                <option value="name" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Nombre (A–Z)")}</option>
                <option value="size" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Mayor tamaño")}</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                {(
                  [
                    { id: "all", label: "Todos", n: counts.all },
                    { id: "used", label: "Usados", n: counts.used },
                    { id: "unused", label: "Sin usar", n: counts.unused },
                    { id: "created", label: "Creados / IA", n: counts.created },
                    { id: "local", label: "Locales", n: counts.local },
                    { id: "library", label: "Librerías", n: counts.library },
                  ] as { id: ProjectScopeFilter; label: string; n: number }[]
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setProjScope(s.id)}
                    className="px-2.5 py-1 rounded-lg text-[10.5px] font-medium cursor-pointer transition-colors flex items-center gap-1"
                    style={{
                      background: projScope === s.id ? "var(--glass-active)" : "var(--glass-hover)",
                      border: `1px solid ${projScope === s.id ? "var(--accent-primary)" : "transparent"}`,
                      color: projScope === s.id ? "var(--text-primary)" : "var(--text-secondary)",
                    }}
                  >
                    <span>{tx(s.label)}</span>
                    <span className="text-[9px] font-mono-code tabular-nums opacity-70">{s.n}</span>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1">
                {(
                  [
                    { id: "all", label: "Tipo: Todos", icon: null, n: counts.all },
                    { id: "svg", label: "SVG", icon: <FileCode2 size={10} />, n: counts.svg },
                    { id: "image", label: "Img", icon: <ImageIcon size={10} />, n: counts.image },
                    { id: "video", label: "Video", icon: <Film size={10} />, n: counts.video },
                    { id: "audio", label: "Audio", icon: <Music size={10} />, n: counts.audio },
                    { id: "font", label: "Font", icon: <TypeIcon size={10} />, n: counts.font },
                  ] as { id: "all" | GalleryAssetKind; label: string; icon: React.ReactNode; n: number }[]
                ).map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => setProjKind(k.id)}
                    className="px-2 py-0.5 rounded-md text-[10px] font-mono-code cursor-pointer transition-colors flex items-center gap-1"
                    style={{
                      background: projKind === k.id ? "rgba(76, 230, 200, 0.16)" : "rgba(255,255,255,0.04)",
                      color: projKind === k.id ? "var(--accent-teal)" : "var(--text-muted)",
                    }}
                  >
                    {k.icon}
                    <span>{k.id === "all" ? tx(k.label) : k.label}</span>
                    {k.id !== "all" && <span className="opacity-70">{k.n}</span>}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {projError && (
            <div className="rounded-xl px-3.5 py-2.5 text-[11.5px] bg-rose-500/12 text-rose-200">
              {projError}
            </div>
          )}

          {projLoading && !projGallery ? (
            renderSkeletonGrid(8)
          ) : (projGallery?.items ?? []).length === 0 ? (
            <div className="studio-panel p-10 text-center flex flex-col items-center gap-2.5">
              <FolderOpen size={26} style={{ color: "var(--text-muted)" }} />
              <div className="text-[13px] font-medium">
                {tx("No hay assets que coincidan con estos filtros")}
              </div>
              <p className="text-[11.5px] max-w-md" style={{ color: "var(--text-muted)" }}>
                {tx("Arrastra imágenes, SVG, videos o audio aquí para subirlos al proyecto destino, o explora las pestañas de librerías gratuitas.")}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <button type="button" className="studio-btn studio-btn-accent !px-3.5 !py-1.5 !text-[11.5px]" onClick={() => void handlePickUpload()}>
                  <Upload size={12} /> {tx("Subir archivos")}
                </button>
                <button type="button" className="studio-btn !px-3 !py-1.5 !text-[11.5px]" onClick={() => setTab("vectors")}>
                  <Shapes size={12} /> {tx("Vectores y SVG")}
                </button>
              </div>
            </div>
          ) : (
            <div className={gridClass}>
              {(projGallery?.items ?? []).map((item) => {
                const ob = originBadgeMeta(item.origin);
                const isSameProject = item.projectId === effectiveTargetId;
                const isPlaying = activeAudio?.id === item.uid && audioPlaying;
                const isBusy = busyItemKey === item.uid;
                const isDone = Boolean(doneItemKeys[item.uid]);
                const openPreview = () => {
                  setLightboxBg(item.kind === "svg" ? "checker" : "dark");
                  setLightbox({
                    title: item.name,
                    subtitle: `${item.projectName} · ${item.filename}`,
                    kind: item.kind,
                    url: item.url,
                    downloadName: item.filename,
                    license: item.license,
                    author: item.author,
                    sourceUrl: item.sourceUrl,
                    pixelated: item.scaleMode === "nearest",
                    meta: [
                      { label: tx("Tipo"), value: item.kind.toUpperCase() },
                      { label: tx("Origen"), value: item.provenanceSource },
                      { label: tx("Tamaño"), value: formatBytes(item.sizeBytes) },
                      ...(item.width && item.height ? [{ label: tx("Resolución"), value: `${item.width}×${item.height}` }] : []),
                      ...(item.durationSec ? [{ label: tx("Duración"), value: formatDuration(item.durationSec) }] : []),
                      {
                        label: tx("Uso"),
                        value:
                          item.usageCount > 0
                            ? `${item.usageCount}× (${item.sceneNames.join(", ")})`
                            : tx("Sin usar"),
                      },
                    ],
                    actionLabel: !isSameProject ? tx("Copiar a destino") : undefined,
                    onAction: !isSameProject ? () => handleCopyProjectAsset(item) : undefined,
                    secondaryLabel: tx("Abrir proyecto"),
                    onSecondary: () => {
                      setLightbox(null);
                      void handleOpenSourceProject(item.projectId);
                    },
                  });
                };

                return (
                  <article
                    key={item.uid}
                    className="group studio-panel overflow-hidden flex flex-col transition-all hover:border-white/20"
                  >
                    {/* Preview canvas */}
                    <div
                      onClick={item.kind === "audio" ? () => togglePlayAudio({ id: item.uid, title: item.name, subtitle: item.projectName, url: item.url }) : openPreview}
                      className={`relative aspect-[4/3] w-full flex items-center justify-center overflow-hidden cursor-pointer ${
                        item.kind === "svg" || item.kind === "image" ? "studio-checkerboard" : "bg-black/35"
                      }`}
                    >
                      {item.kind === "svg" || item.kind === "image" ? (
                        <img
                          src={item.url}
                          alt={item.name}
                          loading="lazy"
                          className="w-full h-full object-contain p-2 transition-transform duration-200 group-hover:scale-[1.03]"
                          style={item.scaleMode === "nearest" ? { imageRendering: "pixelated" } : undefined}
                        />
                      ) : item.kind === "video" ? (
                        <video
                          src={item.url}
                          muted
                          playsInline
                          preload="metadata"
                          onMouseEnter={(e) => void e.currentTarget.play().catch(() => {})}
                          onMouseLeave={(e) => {
                            e.currentTarget.pause();
                            e.currentTarget.currentTime = 0;
                          }}
                          className="w-full h-full object-cover"
                        />
                      ) : item.kind === "audio" ? (
                        <div className="flex flex-col items-center gap-2 px-3">
                          <div
                            className="w-11 h-11 rounded-full flex items-center justify-center transition-transform group-hover:scale-105"
                            style={{
                              background: isPlaying ? "var(--accent-primary)" : "rgba(255,255,255,0.09)",
                              color: isPlaying ? "var(--accent-ink)" : "var(--text-primary)",
                            }}
                          >
                            {isPlaying ? <Pause size={16} /> : <Play size={16} className="translate-x-[1px]" />}
                          </div>
                          <span className="text-[10px] font-mono-code tabular-nums" style={{ color: "var(--text-muted)" }}>
                            {formatDuration(item.durationSec) || "AUDIO"}
                          </span>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-[30px] font-semibold tracking-tight" style={{ color: "var(--text-primary)" }}>
                            Aa
                          </span>
                          <span className="text-[9.5px] font-mono-code uppercase" style={{ color: "var(--text-muted)" }}>
                            {getFileExtension(item.filename)}
                          </span>
                        </div>
                      )}

                      {/* Top pills */}
                      <span
                        className="absolute top-2 left-2 text-[9px] font-medium px-1.5 py-0.5 rounded-md backdrop-blur-md"
                        style={{ background: ob.bg, color: ob.color }}
                      >
                        {tx(ob.label)}
                      </span>
                      <span
                        className="absolute top-2 right-2 text-[9px] font-mono-code tabular-nums px-1.5 py-0.5 rounded-md backdrop-blur-md"
                        style={{
                          background: item.usageCount > 0 ? "rgba(16, 185, 129, 0.24)" : "rgba(0,0,0,0.52)",
                          color: item.usageCount > 0 ? "#6ee7b7" : "var(--text-muted)",
                        }}
                      >
                        {item.usageCount > 0 ? `${item.usedInScenes} esc.` : tx("libre")}
                      </span>
                      {item.kind === "video" && item.durationSec ? (
                        <span className="absolute bottom-1.5 right-1.5 text-[9px] font-mono-code px-1.5 py-0.5 rounded bg-black/70 text-white">
                          {formatDuration(item.durationSec)}
                        </span>
                      ) : null}
                    </div>

                    {/* Metadata & bottom-aligned actions */}
                    <div className="p-2.5 flex flex-col gap-1.5 flex-1">
                      <button type="button" onClick={openPreview} className="text-left min-w-0 cursor-pointer">
                        <div className="text-[11.5px] font-medium truncate hover:underline" title={item.name}>
                          {item.name}
                        </div>
                        <div className="text-[9.5px] font-mono-code tabular-nums truncate mt-0.5" style={{ color: "var(--text-muted)" }}>
                          {item.projectName} · {formatBytes(item.sizeBytes)}
                        </div>
                      </button>

                      <div className="flex items-center justify-between gap-1 mt-auto pt-1.5 border-t" style={{ borderColor: "var(--border-subtle)" }}>
                        <button
                          type="button"
                          onClick={() => void handleOpenSourceProject(item.projectId)}
                          className="text-[9.5px] flex items-center gap-0.5 cursor-pointer hover:underline truncate"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          {tx("Editor")}
                          <ArrowUpRight size={9} />
                        </button>
                        {!isSameProject ? (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleCopyProjectAsset(item)}
                            className="studio-btn !py-0.5 !px-2 !text-[9.5px] shrink-0"
                          >
                            {isBusy ? (
                              <Loader2 size={9} className="animate-spin" />
                            ) : isDone ? (
                              <Check size={9} className="text-emerald-300" />
                            ) : (
                              <Copy size={9} />
                            )}
                            {isDone ? tx("Copiado") : tx("Reusar")}
                          </button>
                        ) : (
                          <span className="text-[9px] font-mono-code" style={{ color: "var(--accent-teal)" }}>
                            {tx("En destino")}
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ================================================================= */}
      {/* TAB 2: FREE VECTORS & SVGs                                        */}
      {/* ================================================================= */}
      {tab === "vectors" && (
        <section className="flex flex-col gap-4">
          <div className="studio-panel p-3.5 flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--text-muted)" }} />
                <input
                  type="text"
                  className="studio-input w-full !pl-8 !py-1.5 !text-[11.5px]"
                  placeholder={tx("Buscar vectores, fondos SVG, sprites o íconos gratis…")}
                  value={vecQuery}
                  onChange={(e) => setVecQuery(e.target.value)}
                />
              </div>
              <select
                className="studio-input !py-1.5 !text-[11px]"
                value={vecCategory}
                onChange={(e) => {
                  setVecCategory(e.target.value as "all" | VectorLibraryCategory);
                  setVecPage(1);
                }}
              >
                <option value="all" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Todas las categorías")}</option>
                <option value="backgrounds" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Fondos")}</option>
                <option value="sprites" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Sprites")}</option>
                <option value="icons" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Íconos")}</option>
                <option value="overlays" style={{ background: "#14161c", color: "#f3f4f6" }}>Overlays</option>
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {VECTOR_SOURCES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setVecSource(s.id);
                    setVecPage(1);
                  }}
                  className="px-2.5 py-1 rounded-lg text-[10.5px] font-medium cursor-pointer transition-colors"
                  style={{
                    background: vecSource === s.id ? "var(--glass-active)" : "var(--glass-hover)",
                    border: `1px solid ${vecSource === s.id ? "var(--accent-primary)" : "transparent"}`,
                    color: vecSource === s.id ? "var(--text-primary)" : "var(--text-secondary)",
                  }}
                >
                  {tx(s.label)}
                </button>
              ))}
            </div>
          </div>

          {vecError && <div className="rounded-xl px-3.5 py-2 text-[11.5px] bg-rose-500/12 text-rose-200">{vecError}</div>}
          {vecRes?.onlineWarning && <div className="rounded-xl px-3.5 py-2 text-[11px] bg-amber-500/12 text-amber-200">{vecRes.onlineWarning}</div>}

          {vecLoading && !vecRes ? (
            renderSkeletonGrid(12)
          ) : (vecRes?.items ?? []).length === 0 ? (
            <div className="studio-panel p-10 text-center text-[12px]" style={{ color: "var(--text-muted)" }}>
              {tx("No se encontraron vectores con esos criterios.")}
            </div>
          ) : (
            <div className={gridClass}>
              {(vecRes?.items ?? []).map((item) => {
                const isBusy = busyItemKey === item.id;
                const isDone = Boolean(doneItemKeys[item.id]);
                const openPreview = () => {
                  setLightboxBg("checker");
                  setLightbox({
                    title: item.name,
                    subtitle: `${item.source} · ${item.category}`,
                    kind: "svg",
                    url: item.previewUrl,
                    license: item.license,
                    author: item.author,
                    sourceUrl: item.sourceUrl,
                    pixelated: item.defaultScaleMode === "nearest",
                    meta: [
                      { label: tx("Fuente"), value: item.source },
                      { label: tx("Licencia"), value: item.license },
                      ...(item.author ? [{ label: tx("Autor"), value: item.author }] : []),
                    ],
                    actionLabel: tx("Añadir al proyecto"),
                    onAction: () => handleImportVector(item),
                  });
                };
                return (
                  <article key={item.id} className="group studio-panel overflow-hidden flex flex-col hover:border-white/20 transition-all">
                    <div onClick={openPreview} className="relative aspect-[4/3] studio-checkerboard flex items-center justify-center p-3 cursor-pointer overflow-hidden">
                      <img
                        src={item.previewUrl}
                        alt={item.name}
                        loading="lazy"
                        className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-105"
                        style={item.defaultScaleMode === "nearest" ? { imageRendering: "pixelated" } : undefined}
                      />
                      <span className="absolute top-2 left-2 text-[9px] font-mono-code px-1.5 py-0.5 rounded bg-black/55 text-white/80">
                        {item.source}
                      </span>
                    </div>
                    <div className="p-2.5 flex flex-col gap-1.5 flex-1">
                      <div className="text-[11.5px] font-medium truncate" title={item.name}>{item.name}</div>
                      <div className="flex items-center justify-between gap-1 mt-auto pt-1.5 border-t" style={{ borderColor: "var(--border-subtle)" }}>
                        <span className="text-[9.5px] font-mono-code truncate" style={{ color: "var(--text-muted)" }}>{item.license}</span>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleImportVector(item)}
                          className="studio-btn !py-0.5 !px-2 !text-[9.5px] shrink-0"
                        >
                          {isBusy ? <Loader2 size={9} className="animate-spin" /> : isDone ? <Check size={9} className="text-emerald-300" /> : <Plus size={9} />}
                          {isDone ? tx("Añadido") : tx("Importar")}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {vecRes && vecRes.total > vecRes.pageSize && (
            <PaginationBar page={vecPage} hasMore={vecRes.hasMore} total={vecRes.total} pageSize={vecRes.pageSize} loading={vecLoading} onChange={setVecPage} />
          )}
        </section>
      )}

      {/* ================================================================= */}
      {/* TAB 3: STOCK PHOTOS, VIDEOS & WIKI                                */}
      {/* ================================================================= */}
      {tab === "media" && (
        <section className="flex flex-col gap-4">
          <div className="studio-panel p-3.5 flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--text-muted)" }} />
                <input
                  type="text"
                  className="studio-input w-full !pl-8 !py-1.5 !text-[11.5px]"
                  placeholder={tx("Buscar fotos, retratos históricos o B-roll HD…")}
                  value={mediaQuery}
                  onChange={(e) => setMediaQuery(e.target.value)}
                />
              </div>
              <select
                className="studio-input !py-1.5 !text-[11px]"
                value={mediaType}
                onChange={(e) => {
                  setMediaType(e.target.value as "all" | "photo" | "video");
                  setMediaPage(1);
                }}
              >
                <option value="all" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Fotos y videos")}</option>
                <option value="photo" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Fotos")}</option>
                <option value="video" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Videos")}</option>
              </select>
              <select
                className="studio-input !py-1.5 !text-[11px]"
                value={mediaOrientation}
                onChange={(e) => {
                  setMediaOrientation(e.target.value as MediaOrientation);
                  setMediaPage(1);
                }}
              >
                <option value="all" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Cualquier formato")}</option>
                <option value="portrait" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Vertical")}</option>
                <option value="landscape" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Horizontal")}</option>
                <option value="square" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Cuadrado")}</option>
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {MEDIA_SOURCES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setMediaSource(s.id);
                    setMediaPage(1);
                  }}
                  className="px-2.5 py-1 rounded-lg text-[10.5px] font-medium cursor-pointer transition-colors"
                  style={{
                    background: mediaSource === s.id ? "var(--glass-active)" : "var(--glass-hover)",
                    border: `1px solid ${mediaSource === s.id ? "var(--accent-primary)" : "transparent"}`,
                    color: mediaSource === s.id ? "var(--text-primary)" : "var(--text-secondary)",
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {mediaRes?.requiresApiKeyMissing && (
            <div className="studio-panel p-5 flex flex-wrap items-center justify-between gap-3" style={{ borderColor: "rgba(251,191,36,0.3)" }}>
              <div className="flex items-center gap-2.5 text-[11.5px]" style={{ color: "#fde68a" }}>
                <KeyRound size={15} />
                <span>{tx("Esta librería requiere una API key gratuita configurada en Ajustes › Librerías.")}</span>
              </div>
              <button type="button" className="studio-btn studio-btn-accent !py-1.5 !px-3 !text-[11px]" onClick={() => setSettingsModalOpen(true, "libraries")}>
                {tx("Configurar API Key")}
              </button>
            </div>
          )}

          {mediaError && <div className="rounded-xl px-3.5 py-2 text-[11.5px] bg-rose-500/12 text-rose-200">{mediaError}</div>}

          {mediaLoading && !mediaRes ? (
            renderSkeletonGrid(8)
          ) : (mediaRes?.items ?? []).length === 0 ? (
            <div className="studio-panel p-10 text-center text-[12px]" style={{ color: "var(--text-muted)" }}>
              {tx("Sin resultados para esta búsqueda.")}
            </div>
          ) : (
            <div className={gridClass}>
              {(mediaRes?.items ?? []).map((item) => {
                const isBusy = busyItemKey === item.id;
                const isDone = Boolean(doneItemKeys[item.id]);
                const openPreview = () => {
                  setLightboxBg("dark");
                  setLightbox({
                    title: item.name,
                    subtitle: `${item.provider} · ${item.mediaType}`,
                    kind: item.mediaType === "video" ? "video" : "image",
                    url: item.mediaType === "video" ? item.remoteUrl : item.previewUrl,
                    license: item.license,
                    author: item.author,
                    sourceUrl: item.sourceUrl,
                    meta: [
                      { label: tx("Proveedor"), value: item.provider },
                      { label: tx("Licencia"), value: item.license },
                      ...(item.width && item.height ? [{ label: tx("Resolución"), value: `${item.width}×${item.height}` }] : []),
                      ...(item.durationSec ? [{ label: tx("Duración"), value: formatDuration(item.durationSec) }] : []),
                    ],
                    actionLabel: tx("Añadir al proyecto"),
                    onAction: () => handleImportMedia(item),
                  });
                };
                return (
                  <article key={item.id} className="group studio-panel overflow-hidden flex flex-col hover:border-white/20 transition-all">
                    <div onClick={openPreview} className="relative aspect-[4/3] bg-black/40 cursor-pointer overflow-hidden">
                      <img
                        src={item.previewUrl}
                        alt={item.name}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                      <span className="absolute top-2 left-2 text-[9px] font-mono-code uppercase px-1.5 py-0.5 rounded bg-black/60 text-white">
                        {item.mediaType}
                      </span>
                      {item.durationSec ? (
                        <span className="absolute bottom-1.5 right-1.5 text-[9px] font-mono-code px-1.5 py-0.5 rounded bg-black/70 text-white">
                          {formatDuration(item.durationSec)}
                        </span>
                      ) : null}
                    </div>
                    <div className="p-2.5 flex flex-col gap-1.5 flex-1">
                      <div className="text-[11.5px] font-medium truncate" title={item.name}>{item.name}</div>
                      <div className="flex items-center justify-between gap-1 mt-auto pt-1.5 border-t" style={{ borderColor: "var(--border-subtle)" }}>
                        <span className="text-[9.5px] font-mono-code truncate" style={{ color: "var(--text-muted)" }}>
                          {item.author || item.license}
                        </span>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleImportMedia(item)}
                          className="studio-btn !py-0.5 !px-2 !text-[9.5px] shrink-0"
                        >
                          {isBusy ? <Loader2 size={9} className="animate-spin" /> : isDone ? <Check size={9} className="text-emerald-300" /> : <Plus size={9} />}
                          {isDone ? tx("Añadido") : tx("Importar")}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {mediaRes && mediaRes.total > mediaRes.pageSize && (
            <PaginationBar page={mediaPage} hasMore={mediaRes.hasMore} total={mediaRes.total} pageSize={mediaRes.pageSize} loading={mediaLoading} onChange={setMediaPage} />
          )}
        </section>
      )}

      {/* ================================================================= */}
      {/* TAB 4: AUDIO, SFX & MUSIC                                         */}
      {/* ================================================================= */}
      {tab === "audio" && (
        <section className="flex flex-col gap-4">
          <div className="studio-panel p-3.5 flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--text-muted)" }} />
                <input
                  type="text"
                  className="studio-input w-full !pl-8 !py-1.5 !text-[11.5px]"
                  placeholder={tx("Buscar música, SFX o ambiente…")}
                  value={audQuery}
                  onChange={(e) => setAudQuery(e.target.value)}
                />
              </div>
              <select
                className="studio-input !py-1.5 !text-[11px]"
                value={audCategory}
                onChange={(e) => {
                  setAudCategory(e.target.value as "all" | "music" | "sfx" | "ambience" | "psx");
                  setAudPage(1);
                }}
              >
                <option value="all" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Todas las categorías")}</option>
                <option value="music" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Música")}</option>
                <option value="sfx" style={{ background: "#14161c", color: "#f3f4f6" }}>SFX</option>
                <option value="ambience" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Ambiente")}</option>
              </select>
              <button type="button" onClick={() => void fetchAudio(true)} className="studio-btn !p-1.5" title={tx("Recargar")}>
                <RefreshCw size={12} className={audLoading ? "animate-spin" : ""} />
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {AUDIO_SOURCES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setAudSource(s.id);
                    setAudPage(1);
                  }}
                  className="px-2.5 py-1 rounded-lg text-[10.5px] font-medium cursor-pointer transition-colors"
                  style={{
                    background: audSource === s.id ? "var(--glass-active)" : "var(--glass-hover)",
                    border: `1px solid ${audSource === s.id ? "var(--accent-primary)" : "transparent"}`,
                    color: audSource === s.id ? "var(--text-primary)" : "var(--text-secondary)",
                  }}
                >
                  {tx(s.label)}
                </button>
              ))}
            </div>
          </div>

          {audError && <div className="rounded-xl px-3.5 py-2 text-[11.5px] bg-rose-500/12 text-rose-200">{audError}</div>}

          {audLoading && !audRes ? (
            <div className="flex flex-col gap-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="studio-skeleton h-14 w-full" />
              ))}
            </div>
          ) : (audRes?.items ?? []).length === 0 ? (
            <div className="studio-panel p-10 text-center text-[12px]" style={{ color: "var(--text-muted)" }}>
              {tx("No se encontraron pistas de audio con esos filtros.")}
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {(audRes?.items ?? []).map((item) => {
                const isPlaying = activeAudio?.id === item.id && audioPlaying;
                const isBusy = busyItemKey === item.id;
                const isDone = Boolean(doneItemKeys[item.id]);
                return (
                  <div
                    key={item.id}
                    className="studio-panel px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors hover:border-white/20"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        togglePlayAudio({
                          id: item.id,
                          title: item.name,
                          subtitle: `${item.provider} · ${item.category}`,
                          url: item.previewUrl,
                        })
                      }
                      className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-transform hover:scale-105"
                      style={{
                        background: isPlaying ? "var(--accent-primary)" : "var(--glass-hover)",
                        color: isPlaying ? "var(--accent-ink)" : "var(--text-primary)",
                        border: "1px solid var(--border-subtle)",
                      }}
                    >
                      {isPlaying ? <Pause size={13} /> : <Play size={13} className="translate-x-[1px]" />}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="text-[12px] font-medium truncate">{item.name}</div>
                      <div className="text-[10px] font-mono-code truncate mt-0.5" style={{ color: "var(--text-muted)" }}>
                        {item.provider} · {item.category.toUpperCase()} · {item.license}
                        {item.author ? ` · ${item.author}` : ""}
                      </div>
                    </div>
                    {item.durationSec ? (
                      <span className="text-[10.5px] font-mono-code tabular-nums shrink-0" style={{ color: "var(--text-secondary)" }}>
                        {formatDuration(item.durationSec)}
                      </span>
                    ) : null}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleImportAudio(item)}
                      className="studio-btn !py-1 !px-2.5 !text-[10.5px] shrink-0"
                    >
                      {isBusy ? <Loader2 size={11} className="animate-spin" /> : isDone ? <Check size={11} className="text-emerald-300" /> : <Plus size={11} />}
                      {isDone ? tx("Añadido") : tx("Importar")}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {audRes && audRes.total > audRes.pageSize && (
            <PaginationBar page={audPage} hasMore={audRes.hasMore} total={audRes.total} pageSize={audRes.pageSize} loading={audLoading} onChange={setAudPage} />
          )}
        </section>
      )}

      {/* ================================================================= */}
      {/* TAB 5: GLOBAL FONTS & COMMUNITY PACKS                             */}
      {/* ================================================================= */}
      {tab === "fonts_packs" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <section className="lg:col-span-7 studio-panel p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-[13.5px] font-semibold">{tx("Fuentes globales offline")} ({uniqueFontFamilies.length})</h2>
                <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                  {tx("Google Fonts, Fontshare, Fontsource y archivos importados listos para cualquier proyecto.")}
                </p>
              </div>
              <button
                type="button"
                className="studio-btn studio-btn-accent !py-1.5 !px-3 !text-[11px]"
                onClick={() => setSettingsModalOpen(true, "fonts")}
              >
                <Plus size={11} /> {tx("Gestionar fuentes")}
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {uniqueFontFamilies.map((f) => (
                <div
                  key={f.family}
                  className="rounded-xl p-3 flex flex-col gap-1"
                  style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10.5px] font-mono-code truncate" style={{ color: "var(--text-muted)" }}>
                      {f.family}
                    </span>
                    <span className="text-[9px] font-mono-code px-1.5 py-0.5 rounded bg-white/8" style={{ color: f.source === "bundled" ? "var(--accent-teal)" : "var(--accent-primary)" }}>
                      {f.source}
                    </span>
                  </div>
                  <div
                    className="text-[20px] leading-snug truncate py-0.5"
                    style={{ fontFamily: `"${f.family}", system-ui, sans-serif` }}
                  >
                    Storia Studio · 123
                  </div>
                  <div className="text-[9.5px] font-mono-code" style={{ color: "var(--text-muted)" }}>
                    {f.weights.sort((a, b) => a - b).join(" · ")}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-5 studio-panel p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[13.5px] font-semibold">{tx("Packs de Comunidad")} ({packs.length})</h2>
              <button
                type="button"
                className="studio-btn !py-1.5 !px-3 !text-[11px]"
                onClick={() => setSettingsModalOpen(true, "community_packs")}
              >
                <Package size={11} /> {tx("Instalar Pack")}
              </button>
            </div>
            {packsLoading ? (
              <div className="studio-skeleton h-28 w-full" />
            ) : packs.length === 0 ? (
              <div className="rounded-xl p-6 text-center text-[11.5px]" style={{ border: "1px dashed var(--border-subtle)", color: "var(--text-muted)" }}>
                {tx("No hay packs de comunidad instalados todavía")}
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {packs.map((pack) => (
                  <div key={pack.id} className="rounded-xl p-3 flex flex-col gap-2" style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-semibold truncate">{pack.name}</span>
                      <span className="text-[9.5px] font-mono-code px-1.5 py-0.5 rounded bg-white/10">v{pack.version}</span>
                    </div>
                    <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                      {pack.props.length} {tx("props ·")} {pack.themes.length} {tx("temas ·")} {pack.subtitlePresets.length} {tx("presets de subs ·")} {pack.characters.length} {tx("personajes")}
                    </div>
                    {pack.themes.length > 0 && (
                      <div className="flex items-center gap-1.5">
                        {pack.themes.slice(0, 6).map((th) => (
                          <span key={th.id} className="w-4 h-4 rounded-full ring-1 ring-white/20" style={{ background: th.accent }} title={th.name} />
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 6: REUSABLE FFMPEG EXPORT TEMPLATES                           */}
      {/* ================================================================= */}
      {tab === "templates" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <form onSubmit={(e) => void handleCreateTemplate(e)} className="lg:col-span-4 studio-panel p-5 flex flex-col gap-3">
            <h2 className="text-[13px] font-semibold flex items-center gap-2">
              <Film size={14} style={{ color: "var(--accent-primary)" }} /> {tx("New FFmpeg Export Template")}
            </h2>
            <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
              {tx("Template Name")}
              <input
                className="studio-input"
                placeholder={tx("TikTok 4K 60fps Master")}
                value={tplName}
                onChange={(e) => setTplName(e.target.value)}
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {tx("Aspect Ratio")}
                <select className="studio-input" value={aspect} onChange={(e) => setAspect(e.target.value as SocialAspectRatio)}>
                  <option value="9:16" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("9:16 Vertical")}</option>
                  <option value="16:9" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("16:9 Widescreen")}</option>
                  <option value="1:1" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("1:1 Square")}</option>
                  <option value="4:5" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("4:5 Portrait")}</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {tx("Resolution")}
                <select className="studio-input" value={resPreset} onChange={(e) => setResPreset(e.target.value as "1080" | "1440" | "2160")}>
                  <option value="1080" style={{ background: "#14161c", color: "#f3f4f6" }}>
                    1080p ({TEMPLATE_DIMS[aspect]["1080"][0]}×{TEMPLATE_DIMS[aspect]["1080"][1]})
                  </option>
                  <option value="1440" style={{ background: "#14161c", color: "#f3f4f6" }}>
                    2K ({TEMPLATE_DIMS[aspect]["1440"][0]}×{TEMPLATE_DIMS[aspect]["1440"][1]})
                  </option>
                  <option value="2160" style={{ background: "#14161c", color: "#f3f4f6" }}>
                    4K ({TEMPLATE_DIMS[aspect]["2160"][0]}×{TEMPLATE_DIMS[aspect]["2160"][1]})
                  </option>
                </select>
              </label>
              <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {tx("Bitrate Preset")}
                <select className="studio-input" value={bitratePreset} onChange={(e) => setBitratePreset(e.target.value as BitratePreset)}>
                  <option value="low" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Low")}</option>
                  <option value="standard" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Standard")}</option>
                  <option value="high" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("High")}</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                FPS
                <select className="studio-input" value={fps} onChange={(e) => setFps(Number(e.target.value) as 24 | 30 | 60)}>
                  <option value={24} style={{ background: "#14161c", color: "#f3f4f6" }}>24 fps</option>
                  <option value={30} style={{ background: "#14161c", color: "#f3f4f6" }}>30 fps</option>
                  <option value={60} style={{ background: "#14161c", color: "#f3f4f6" }}>60 fps</option>
                </select>
              </label>
            </div>
            <button type="submit" className="studio-btn studio-btn-accent mt-1">
              <Plus size={13} /> {tx("Save Export Template")}
            </button>
          </form>

          <div className="lg:col-span-8 studio-panel p-5 flex flex-col gap-3">
            <h2 className="text-[13px] font-semibold">
              {tx("Reusable Social Export Templates (")}{exportTemplates.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {exportTemplates.map((tpl) => {
                const ratioBox =
                  tpl.aspectRatio === "16:9"
                    ? "w-8 h-5"
                    : tpl.aspectRatio === "1:1"
                      ? "w-6 h-6"
                      : tpl.aspectRatio === "4:5"
                        ? "w-5 h-6"
                        : "w-4.5 h-7";
                return (
                  <div
                    key={tpl.id}
                    className="rounded-xl p-3.5 flex items-center justify-between gap-3 transition-colors hover:border-white/20"
                    style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 bg-black/25">
                        <span className={`${ratioBox} rounded-[3px] border`} style={{ borderColor: "var(--accent-primary)" }} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[12.5px] font-medium truncate">{tx(tpl.name)}</div>
                        <div className="text-[10.5px] font-mono-code tabular-nums mt-0.5" style={{ color: "var(--text-muted)" }}>
                          {tpl.aspectRatio} · {tpl.width}×{tpl.height} · {tpl.fps}{tx("fps ·")} {tpl.videoBitrateKbps} {tx("kbps ·")} {tpl.loudnessLufs} LUFS
                        </div>
                      </div>
                    </div>
                    {!tpl.isDefault && (
                      <button
                        type="button"
                        className="studio-btn !p-1.5 shrink-0"
                        style={{ color: "#f87171" }}
                        onClick={() => void publisherApi.deleteExportTemplate(tpl.id).then(() => refreshPublisher())}
                      >
                        <Trash2 size={11} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Sticky mini audio preview deck */}
      {activeAudio && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[min(640px,calc(100vw-2rem))] glass-elevated rounded-2xl px-4 py-2.5 flex items-center gap-3">
          <button
            type="button"
            onClick={() => togglePlayAudio(activeAudio)}
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
            style={{ background: "var(--accent-primary)", color: "var(--accent-ink)" }}
          >
            {audioPlaying ? <Pause size={13} /> : <Play size={13} className="translate-x-[1px]" />}
          </button>
          <div className="min-w-0 flex-1 flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-medium truncate flex items-center gap-1.5">
                <Volume2 size={11} style={{ color: "var(--accent-teal)" }} />
                {activeAudio.title}
              </span>
              <span className="font-mono-code tabular-nums text-[9.5px] shrink-0" style={{ color: "var(--text-muted)" }}>
                {formatDuration(audioTime) || "0s"} / {formatDuration(audioDur) || "—"}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={Math.max(1, audioDur)}
              step={0.1}
              value={Math.min(audioTime, Math.max(1, audioDur))}
              onChange={(e) => {
                const next = Number(e.target.value);
                if (audioRef.current) audioRef.current.currentTime = next;
                setAudioTime(next);
              }}
              className="w-full h-1 accent-[var(--accent-primary)] cursor-pointer"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              audioRef.current?.pause();
              setActiveAudio(null);
            }}
            className="studio-btn !p-1 shrink-0"
          >
            <X size={12} />
          </button>
        </div>
      )}

      {/* Lightbox inspection modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 backdrop-blur-sm p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="studio-panel w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]"
            style={{ background: "var(--bg-sidebar)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 flex items-center justify-between gap-3 border-b" style={{ borderColor: "var(--border-subtle)" }}>
              <div className="min-w-0">
                <h3 className="text-[13.5px] font-semibold truncate">{lightbox.title}</h3>
                {lightbox.subtitle && (
                  <div className="text-[10.5px] font-mono-code truncate" style={{ color: "var(--text-muted)" }}>
                    {lightbox.subtitle}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {(lightbox.kind === "svg" || lightbox.kind === "image") && (
                  <div className="inline-flex items-center p-0.5 rounded-lg text-[9.5px]" style={{ background: "rgba(0,0,0,0.28)" }}>
                    {(["checker", "dark", "light"] as LightboxBackdrop[]).map((bg) => (
                      <button
                        key={bg}
                        type="button"
                        onClick={() => setLightboxBg(bg)}
                        className="px-2 py-0.5 rounded cursor-pointer capitalize"
                        style={{
                          background: lightboxBg === bg ? "var(--glass-active)" : "transparent",
                          color: lightboxBg === bg ? "var(--text-primary)" : "var(--text-muted)",
                        }}
                      >
                        {bg}
                      </button>
                    ))}
                  </div>
                )}
                <button type="button" onClick={() => setLightbox(null)} className="studio-btn !p-1.5">
                  <X size={13} />
                </button>
              </div>
            </div>

            <div
              className={`flex items-center justify-center p-6 min-h-[280px] max-h-[55vh] overflow-auto ${
                lightboxBg === "checker" ? "studio-checkerboard" : lightboxBg === "light" ? "bg-[#f3f4f6]" : "bg-[#090b10]"
              }`}
            >
              {lightbox.kind === "svg" || lightbox.kind === "image" ? (
                <img
                  src={lightbox.url}
                  alt={lightbox.title}
                  className="max-w-full max-h-[48vh] object-contain"
                  style={lightbox.pixelated ? { imageRendering: "pixelated" } : undefined}
                />
              ) : lightbox.kind === "video" ? (
                <video src={lightbox.url} controls autoPlay className="max-w-full max-h-[48vh] rounded-lg" />
              ) : lightbox.kind === "audio" ? (
                <audio src={lightbox.url} controls autoPlay className="w-full max-w-md" />
              ) : (
                <div className="text-[40px] font-semibold">Aa Bb Cc · 0123</div>
              )}
            </div>

            <div className="p-4 flex flex-col gap-3 border-t" style={{ borderColor: "var(--border-subtle)" }}>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {lightbox.meta.map((m) => (
                  <div key={m.label} className="rounded-lg px-2.5 py-1.5" style={{ background: "var(--glass-hover)" }}>
                    <div className="text-[9.5px] font-mono-code" style={{ color: "var(--text-muted)" }}>{m.label}</div>
                    <div className="text-[11px] font-medium truncate" title={m.value}>{m.value}</div>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <a href={lightbox.url} download={lightbox.downloadName || true} className="studio-btn !py-1.5 !px-3 !text-[11px]">
                    <Download size={11} /> {tx("Descargar")}
                  </a>
                  {lightbox.sourceUrl && (
                    <a href={lightbox.sourceUrl} target="_blank" rel="noreferrer" className="studio-btn !py-1.5 !px-3 !text-[11px]">
                      <ExternalLink size={11} /> {tx("Ver origen")}
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {lightbox.secondaryLabel && lightbox.onSecondary && (
                    <button type="button" onClick={lightbox.onSecondary} className="studio-btn !py-1.5 !px-3 !text-[11px]">
                      {lightbox.secondaryLabel}
                    </button>
                  )}
                  {lightbox.actionLabel && lightbox.onAction && (
                    <button
                      type="button"
                      onClick={() => void lightbox.onAction?.()}
                      className="studio-btn studio-btn-accent !py-1.5 !px-3.5 !text-[11px]"
                    >
                      <Plus size={11} /> {lightbox.actionLabel}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

const PaginationBar: React.FC<{
  page: number;
  hasMore: boolean;
  total: number;
  pageSize: number;
  loading: boolean;
  onChange: (next: number) => void;
}> = ({ page, hasMore, total, pageSize, loading, onChange }) => {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <div className="flex items-center justify-between pt-1">
      <button
        type="button"
        disabled={page <= 1 || loading}
        onClick={() => onChange(Math.max(1, page - 1))}
        className="studio-btn !px-3 !py-1 !text-[11px]"
      >
        <ChevronLeft size={12} /> {tx("Anterior")}
      </button>
      <span className="text-[10.5px] font-mono-code tabular-nums" style={{ color: "var(--text-muted)" }}>
        {page} / {totalPages} · {total.toLocaleString()}
      </span>
      <button
        type="button"
        disabled={!hasMore || loading}
        onClick={() => onChange(page + 1)}
        className="studio-btn !px-3 !py-1 !text-[11px]"
      >
        {tx("Siguiente")} <ChevronRight size={12} />
      </button>
    </div>
  );
};
