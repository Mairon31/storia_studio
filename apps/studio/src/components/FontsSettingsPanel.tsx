import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  FolderOpen,
  Globe,
  HardDrive,
  Loader2,
  Pencil,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Type,
  Upload,
  WifiOff,
  X,
} from "lucide-react";
import {
  OnlineFontCatalogItem,
  OnlineFontSearchResult,
  OnlineFontSourceId,
  ServerFontCategory,
  ServerFontRecord,
  studioApi,
} from "../lib/api";
import {
  applyServerFontsSnapshot,
  ensurePreviewStylesheetLoaded,
  refreshInstalledFonts,
  useInstalledFonts,
} from "../lib/fonts";
import {
  FONT_EXTENSIONS,
  isFontFilename,
  PickedLocalFile,
  pickLocalFiles,
  readDroppedFiles,
} from "../lib/mediaPicker";
import { useStudioStore } from "../store/useStudioStore";
import { tx, useUiText } from "../i18n";

type PanelTab = "installed" | "browse";

interface GroupedInstalledFamily {
  family: string;
  records: ServerFontRecord[];
  source: NonNullable<ServerFontRecord["source"]>;
  category: ServerFontCategory;
  license: string;
  author?: string;
  totalBytes: number;
  formats: string[];
  deletable: boolean;
}

const SOURCE_TABS: { id: "all" | OnlineFontSourceId; label: string }[] = [
  { id: "all", label: "Todas" },
  { id: "google_fonts", label: "Google Fonts" },
  { id: "fontshare", label: "Fontshare" },
  { id: "fontsource", label: "Fontsource" },
];

const CATEGORY_TABS: { id: "all" | ServerFontCategory; label: string }[] = [
  { id: "all", label: "Todas" },
  { id: "sans-serif", label: "Sans Serif" },
  { id: "display", label: "Display / Impacto" },
  { id: "serif", label: "Serif" },
  { id: "handwriting", label: "Manuscrita" },
  { id: "monospace", label: "Monospace" },
];

const CATEGORY_OPTIONS: { id: ServerFontCategory; label: string }[] = [
  { id: "sans-serif", label: "Sans Serif" },
  { id: "display", label: "Display / Impacto" },
  { id: "serif", label: "Serif" },
  { id: "handwriting", label: "Manuscrita" },
  { id: "monospace", label: "Monospace" },
];

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function sourceBadgeMeta(source?: ServerFontRecord["source"]): {
  label: string;
  bg: string;
  color: string;
} {
  switch (source) {
    case "google_fonts":
      return {
        label: "Google Fonts",
        bg: "rgba(96, 165, 250, 0.14)",
        color: "#93c5fd",
      };
    case "fontshare":
      return {
        label: "Fontshare",
        bg: "rgba(192, 132, 252, 0.14)",
        color: "#d8b4fe",
      };
    case "fontsource":
      return {
        label: "Fontsource",
        bg: "rgba(52, 211, 153, 0.14)",
        color: "#6ee7b7",
      };
    case "imported":
      return {
        label: tx("Importada"),
        bg: "rgba(251, 191, 36, 0.14)",
        color: "#fcd34d",
      };
    default:
      return {
        label: tx("Incluida OFL"),
        bg: "rgba(45, 212, 191, 0.14)",
        color: "var(--accent-teal)",
      };
  }
}

function categoryLabel(cat?: ServerFontCategory): string {
  switch (cat) {
    case "display":
      return tx("Display / Impacto");
    case "serif":
      return tx("Serif");
    case "handwriting":
      return tx("Manuscrita");
    case "monospace":
      return tx("Monospace");
    default:
      return tx("Sans Serif");
  }
}

function defaultWeightsForItem(item: OnlineFontCatalogItem): number[] {
  const avail = item.weights.length > 0 ? item.weights : [400];
  const picked: number[] = [];
  const regular = avail.reduce((best, cur) =>
    Math.abs(cur - 400) < Math.abs(best - 400) ? cur : best,
  );
  picked.push(regular);
  for (const bold of [700, 600, 800]) {
    if (avail.includes(bold) && !picked.includes(bold)) {
      picked.push(bold);
      break;
    }
  }
  return picked.sort((a, b) => a - b);
}

export const FontsSettingsPanel: React.FC = () => {
  useUiText();
  const setBusyNotice = useStudioStore((s) => s.setBusyNotice);
  const installedFonts = useInstalledFonts();

  const [tab, setTab] = useState<PanelTab>("installed");
  const [fontsDir, setFontsDir] = useState<string>("");
  const [loadingInstalled, setLoadingInstalled] = useState(false);
  const [importing, setImporting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Import options
  const [customFamily, setCustomFamily] = useState("");
  const [importCategory, setImportCategory] = useState<ServerFontCategory>("sans-serif");

  // Shared live specimen preview controls
  const [previewText, setPreviewText] = useState("");
  const [previewSize, setPreviewSize] = useState(22);

  // Installed tab filter + active preview weight + inline rename
  const [installedQuery, setInstalledQuery] = useState("");
  const [previewWeightByFam, setPreviewWeightByFam] = useState<Record<string, { weight: number; style: "normal" | "italic" }>>({});
  const [editingFamily, setEditingFamily] = useState<string | null>(null);
  const [editDraftFamily, setEditDraftFamily] = useState("");
  const [editDraftCategory, setEditDraftCategory] = useState<ServerFontCategory>("sans-serif");
  const [busyFamilyKey, setBusyFamilyKey] = useState<string | null>(null);

  // Online browse tab state
  const [browseQuery, setBrowseQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [browseSource, setBrowseSource] = useState<"all" | OnlineFontSourceId>("all");
  const [browseCategory, setBrowseCategory] = useState<"all" | ServerFontCategory>("all");
  const [browsePage, setBrowsePage] = useState(1);
  const [browseLoading, setBrowseLoading] = useState(false);
  const [browseResult, setBrowseResult] = useState<OnlineFontSearchResult | null>(null);
  const [selectedWeightsById, setSelectedWeightsById] = useState<Record<string, number[]>>({});
  const [installingId, setInstallingId] = useState<string | null>(null);

  const searchSeqRef = useRef(0);

  const showToast = useCallback(
    (msg: string, duration = 2600) => {
      setBusyNotice(msg);
      window.setTimeout(() => setBusyNotice(null), duration);
    },
    [setBusyNotice],
  );

  const loadInstalled = useCallback(async () => {
    setLoadingInstalled(true);
    setError(null);
    try {
      const res = await studioApi.listFonts();
      if (res.fontsDir) setFontsDir(res.fontsDir);
      await applyServerFontsSnapshot(res.fonts);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoadingInstalled(false);
    }
  }, []);

  useEffect(() => {
    void loadInstalled();
  }, [loadInstalled]);

  // Debounce online query input
  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedQuery(browseQuery.trim());
      setBrowsePage(1);
    }, 260);
    return () => window.clearTimeout(t);
  }, [browseQuery]);

  const fetchOnlineCatalog = useCallback(
    async (opts?: { refresh?: boolean; page?: number }) => {
      const seq = ++searchSeqRef.current;
      setBrowseLoading(true);
      setError(null);
      try {
        const res = await studioApi.searchOnlineFonts({
          q: debouncedQuery || undefined,
          source: browseSource,
          category: browseCategory,
          page: opts?.page ?? browsePage,
          pageSize: 18,
          refresh: opts?.refresh,
        });
        if (seq !== searchSeqRef.current) return;
        setBrowseResult(res);
      } catch (err) {
        if (seq !== searchSeqRef.current) return;
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        if (seq === searchSeqRef.current) {
          setBrowseLoading(false);
        }
      }
    },
    [debouncedQuery, browseSource, browseCategory, browsePage],
  );

  useEffect(() => {
    if (tab !== "browse") return;
    void fetchOnlineCatalog();
  }, [tab, fetchOnlineCatalog]);

  // Preload validated preview CSS links for visible online search cards
  useEffect(() => {
    if (tab !== "browse" || !browseResult?.items?.length) return;
    for (const item of browseResult.items) {
      if (item.previewCssUrl && !item.installed) {
        ensurePreviewStylesheetLoaded(item.previewCssUrl);
      }
    }
  }, [tab, browseResult]);

  // Group installed server fonts by family name
  const groupedFamilies = useMemo<GroupedInstalledFamily[]>(() => {
    const map = new Map<string, ServerFontRecord[]>();
    for (const rec of installedFonts) {
      const key = `${rec.source === "bundled" ? "b" : "u"}::${rec.family.toLowerCase()}`;
      const list = map.get(key) ?? [];
      list.push(rec);
      map.set(key, list);
    }
    const q = installedQuery.trim().toLowerCase();
    const groups: GroupedInstalledFamily[] = [];
    for (const recs of map.values()) {
      const first = recs[0]!;
      const isBundled = first.source === "bundled";
      if (
        q &&
        !first.family.toLowerCase().includes(q) &&
        !(first.source ?? "").toLowerCase().includes(q) &&
        !(first.license ?? "").toLowerCase().includes(q)
      ) {
        continue;
      }
      recs.sort((a, b) => {
        const wa = a.weight ?? 400;
        const wb = b.weight ?? 400;
        if (wa !== wb) return wa - wb;
        return (a.style ?? "normal").localeCompare(b.style ?? "normal");
      });
      groups.push({
        family: first.family,
        records: recs,
        source: first.source ?? "bundled",
        category: first.category ?? "sans-serif",
        license: first.license,
        author: first.author,
        totalBytes: recs.reduce((acc, r) => acc + (r.sizeBytes ?? 0), 0),
        formats: Array.from(new Set(recs.map((r) => (r.format ?? "ttf").toUpperCase()))),
        deletable: !isBundled,
      });
    }
    groups.sort((a, b) => {
      if (a.deletable !== b.deletable) return a.deletable ? -1 : 1;
      return a.family.localeCompare(b.family);
    });
    return groups;
  }, [installedFonts, installedQuery]);

  const userGroups = useMemo(() => groupedFamilies.filter((g) => g.deletable), [groupedFamilies]);
  const bundledGroups = useMemo(() => groupedFamilies.filter((g) => !g.deletable), [groupedFamilies]);

  const installedWeightsMap = useMemo(() => {
    const map = new Map<string, Set<number>>();
    for (const rec of installedFonts) {
      if (rec.source === "bundled") continue;
      const key = rec.family.toLowerCase();
      const set = map.get(key) ?? new Set<number>();
      set.add(rec.weight ?? 400);
      map.set(key, set);
    }
    return map;
  }, [installedFonts]);

  const totalUserFamilies = useMemo(() => {
    const set = new Set<string>();
    for (const r of installedFonts) {
      if (r.source !== "bundled") set.add(r.family.toLowerCase());
    }
    return set.size;
  }, [installedFonts]);

  const totalBundledFamilies = useMemo(() => {
    const set = new Set<string>();
    for (const r of installedFonts) {
      if (r.source === "bundled") set.add(r.family.toLowerCase());
    }
    return set.size;
  }, [installedFonts]);

  const uploadPickedFonts = async (picked: PickedLocalFile[]) => {
    const valid = picked.filter((f) => isFontFilename(f.filename));
    if (valid.length === 0) {
      setError(tx("Selecciona archivos de fuente válidos (.ttf, .otf, .woff2 o .woff)."));
      return;
    }
    setImporting(true);
    setError(null);
    try {
      const res = await studioApi.importFonts({
        files: valid.map((f) => ({
          filename: f.filename,
          base64: f.base64,
          family: customFamily.trim() || undefined,
          category: importCategory,
        })),
      });
      if (res.fontsDir) setFontsDir(res.fontsDir);
      await applyServerFontsSnapshot(res.fonts);
      setCustomFamily("");
      const famNames = Array.from(new Set(res.imported.map((r) => r.family)));
      showToast(
        famNames.length === 1
          ? tx('Fuente "{{v0}}" importada y lista en el editor.', { v0: famNames[0] ?? "" })
          : tx("{{v0}} archivos de fuente importados y listos en el editor.", {
              v0: String(res.imported.length),
            }),
      );
      setTab("installed");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setImporting(false);
    }
  };

  const handlePickFiles = async () => {
    setError(null);
    try {
      const files = await pickLocalFiles({
        title: tx("Importar fuentes (.ttf, .otf, .woff2, .woff)"),
        filterName: tx("Fuentes"),
        extensions: [...FONT_EXTENSIONS],
        acceptAttr: ".ttf,.otf,.woff2,.woff,font/ttf,font/otf,font/woff,font/woff2",
        multiple: true,
      });
      if (files.length === 0) return;
      await uploadPickedFonts(files);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (!e.dataTransfer?.files?.length) return;
    try {
      const picked = await readDroppedFiles(e.dataTransfer.files);
      await uploadPickedFonts(picked);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const handleDeleteFamily = async (family: string) => {
    setBusyFamilyKey(family.toLowerCase());
    setError(null);
    try {
      const res = await studioApi.deleteFont(family, true);
      await applyServerFontsSnapshot(res.fonts);
      showToast(tx('Fuente "{{v0}}" eliminada.', { v0: family }));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyFamilyKey(null);
    }
  };

  const handleDeleteSingleWeight = async (rec: ServerFontRecord) => {
    setBusyFamilyKey(rec.family.toLowerCase());
    setError(null);
    try {
      const res = await studioApi.deleteFont(rec.id, false);
      await applyServerFontsSnapshot(res.fonts);
      showToast(tx("Peso {{v0}} de {{v1}} eliminado.", { v0: String(rec.weight ?? 400), v1: rec.family }));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyFamilyKey(null);
    }
  };

  const handleSaveRename = async (oldFamily: string) => {
    const trimmed = editDraftFamily.trim();
    if (!trimmed) return;
    setBusyFamilyKey(oldFamily.toLowerCase());
    setError(null);
    try {
      const res = await studioApi.updateFontMetadata(oldFamily, {
        family: trimmed,
        category: editDraftCategory,
        byFamily: true,
      });
      await applyServerFontsSnapshot(res.fonts);
      setEditingFamily(null);
      showToast(tx('Fuente actualizada a "{{v0}}".', { v0: trimmed }));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyFamilyKey(null);
    }
  };

  const toggleItemWeight = (item: OnlineFontCatalogItem, weight: number) => {
    setSelectedWeightsById((prev) => {
      const current = prev[item.id] ?? defaultWeightsForItem(item);
      if (current.includes(weight)) {
        if (current.length <= 1) return prev;
        return { ...prev, [item.id]: current.filter((w) => w !== weight) };
      }
      if (current.length >= 6) return prev;
      return { ...prev, [item.id]: [...current, weight].sort((a, b) => a - b) };
    });
  };

  const handleInstallOnline = async (item: OnlineFontCatalogItem) => {
    const chosenWeights = selectedWeightsById[item.id] ?? defaultWeightsForItem(item);
    setInstallingId(item.id);
    setError(null);
    try {
      const res = await studioApi.installOnlineFont({
        source: item.source,
        fontId: item.fontId,
        family: item.family,
        weights: chosenWeights,
        category: item.category,
      });
      if (res.fontsDir) setFontsDir(res.fontsDir);
      await applyServerFontsSnapshot(res.fonts);
      showToast(
        tx('Fuente "{{v0}}" descargada ({{v1}} peso/s) y disponible offline.', {
          v0: item.family,
          v1: String(res.installed.length),
        }),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setInstallingId(null);
    }
  };

  const defaultSpecimen = tx("El arte de contar historias · 123");
  const totalPages = browseResult
    ? Math.max(1, Math.ceil(browseResult.total / browseResult.pageSize))
    : 1;

  const renderInstalledCard = (g: GroupedInstalledFamily) => {
    const badge = sourceBadgeMeta(g.source);
    const activePreview = previewWeightByFam[g.family] ?? {
      weight: g.records[0]?.weight ?? 400,
      style: g.records[0]?.style ?? "normal",
    };
    const isEditing = editingFamily === g.family;
    const isBusy = busyFamilyKey === g.family.toLowerCase();

    return (
      <div
        key={`${g.deletable ? "u" : "b"}:${g.family}`}
        className="rounded-xl p-3 flex flex-col gap-2 transition-colors"
        style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            {isEditing ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <input
                  type="text"
                  className="studio-input !py-1 !px-2 !text-[11.5px] min-w-[140px]"
                  value={editDraftFamily}
                  onChange={(e) => setEditDraftFamily(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void handleSaveRename(g.family);
                    if (e.key === "Escape") setEditingFamily(null);
                  }}
                  autoFocus
                />
                <select
                  className="studio-input !py-1 !px-2 !text-[10.5px]"
                  value={editDraftCategory}
                  onChange={(e) => setEditDraftCategory(e.target.value as ServerFontCategory)}
                >
                  {CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id} style={{ background: "#14161c", color: "#f3f4f6" }}>
                      {tx(opt.label)}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleSaveRename(g.family)}
                  className="studio-btn studio-btn-accent !px-2 !py-1 !text-[10px]"
                >
                  <Check size={11} />
                  {tx("Guardar")}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingFamily(null)}
                  className="studio-btn !px-1.5 !py-1 !text-[10px]"
                >
                  <X size={11} />
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[12.5px] font-bold truncate" style={{ color: "var(--text-primary)" }}>
                  {g.family}
                </span>
                <span
                  className="text-[9.5px] font-medium px-1.5 py-0.5 rounded-md"
                  style={{ background: badge.bg, color: badge.color }}
                >
                  {badge.label}
                </span>
                <span
                  className="text-[9.5px] px-1.5 py-0.5 rounded-md"
                  style={{ background: "rgba(255,255,255,0.06)", color: "var(--text-muted)" }}
                >
                  {categoryLabel(g.category)}
                </span>
              </div>
            )}
            <div className="text-[10px] mt-0.5 truncate" style={{ color: "var(--text-muted)" }}>
              {g.license}
              {g.author ? ` · ${g.author}` : ""} · {g.formats.join("/")} · {formatBytes(g.totalBytes)}
            </div>
          </div>

          {g.deletable && !isEditing && (
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => {
                  setEditingFamily(g.family);
                  setEditDraftFamily(g.family);
                  setEditDraftCategory(g.category);
                }}
                className="studio-btn !p-1.5"
                title={tx("Editar nombre y categoría")}
              >
                <Pencil size={11} />
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleDeleteFamily(g.family)}
                className="studio-btn !p-1.5"
                style={{ color: "var(--accent-danger)" }}
                title={tx("Eliminar fuente")}
              >
                {isBusy ? <Loader2 size={11} className="animate-spin" /> : <Trash2 size={11} />}
              </button>
            </div>
          )}
        </div>

        {/* Live rendered specimen */}
        <div
          className="rounded-lg px-3 py-2 overflow-hidden whitespace-nowrap text-ellipsis"
          style={{
            background: "rgba(0,0,0,0.22)",
            border: "1px solid var(--border-subtle)",
            fontFamily: `"${g.family}", system-ui, sans-serif`,
            fontSize: `${previewSize}px`,
            fontWeight: activePreview.weight,
            fontStyle: activePreview.style,
            lineHeight: 1.3,
            color: "var(--text-primary)",
          }}
        >
          {previewText.trim() || defaultSpecimen}
        </div>

        {/* Installed weight chips */}
        {g.records.length > 0 && (
          <div className="flex flex-wrap items-center gap-1">
            {g.records.map((rec) => {
              const w = rec.weight ?? 400;
              const st = rec.style ?? "normal";
              const isSelected = activePreview.weight === w && activePreview.style === st;
              return (
                <span
                  key={rec.id}
                  className="inline-flex items-center gap-1 rounded-md text-[9.5px] font-mono-code overflow-hidden"
                  style={{
                    background: isSelected ? "var(--glass-active)" : "rgba(255,255,255,0.05)",
                    border: `1px solid ${isSelected ? "var(--accent-primary)" : "var(--border-subtle)"}`,
                    color: isSelected ? "var(--text-primary)" : "var(--text-secondary)",
                  }}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewWeightByFam((prev) => ({
                        ...prev,
                        [g.family]: { weight: w, style: st },
                      }))
                    }
                    className="px-1.5 py-0.5 cursor-pointer"
                  >
                    {w}
                    {st === "italic" ? "i" : ""}
                  </button>
                  {g.deletable && g.records.length > 1 && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleDeleteSingleWeight(rec)}
                      className="pr-1 opacity-60 hover:opacity-100 cursor-pointer"
                      title={tx("Quitar solo este peso")}
                    >
                      <X size={9} />
                    </button>
                  )}
                </span>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-3.5">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-[13.5px] font-bold flex items-center gap-1.5 mb-0.5">
            <Type size={14} style={{ color: "var(--accent-primary)" }} />
            {tx("Fuentes y Tipografías")}
          </h3>
          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            {tx(
              "Importa fuentes locales (.ttf, .otf, .woff2, .woff) o busca y descarga desde librerías gratuitas como Google Fonts, Fontshare y Fontsource para usarlas offline en el editor y al exportar.",
            )}
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            className="studio-btn !p-1.5"
            onClick={() => {
              void refreshInstalledFonts();
              void loadInstalled();
              if (tab === "browse") void fetchOnlineCatalog({ refresh: true });
            }}
            title={tx("Recargar")}
          >
            <RefreshCw size={12} className={loadingInstalled || browseLoading ? "animate-spin" : ""} />
          </button>
          <button
            type="button"
            disabled={importing}
            onClick={() => void handlePickFiles()}
            className="studio-btn studio-btn-accent !px-3 !py-1.5 !text-[11px]"
          >
            {importing ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
            {tx("Importar fuente")}
          </button>
        </div>
      </div>

      {/* Mode Tabs */}
      <div
        className="flex items-center gap-1 p-1 rounded-xl"
        style={{ background: "rgba(0,0,0,0.22)", border: "1px solid var(--border-subtle)" }}
      >
        <button
          type="button"
          onClick={() => setTab("installed")}
          className="flex-1 flex items-center justify-center gap-1.5 rounded-lg py-1.5 px-3 text-[11px] font-semibold cursor-pointer transition-colors"
          style={{
            background: tab === "installed" ? "var(--accent-primary)" : "transparent",
            color: tab === "installed" ? "var(--accent-ink)" : "var(--text-secondary)",
          }}
        >
          <HardDrive size={12} />
          {tx("Mis fuentes")}
          <span
            className="text-[9.5px] font-mono-code px-1.5 py-0.2 rounded-full"
            style={{
              background: tab === "installed" ? "rgba(0,0,0,0.18)" : "rgba(255,255,255,0.08)",
            }}
          >
            {totalUserFamilies + totalBundledFamilies}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setTab("browse")}
          className="flex-1 flex items-center justify-center gap-1.5 rounded-lg py-1.5 px-3 text-[11px] font-semibold cursor-pointer transition-colors"
          style={{
            background: tab === "browse" ? "var(--accent-primary)" : "transparent",
            color: tab === "browse" ? "var(--accent-ink)" : "var(--text-secondary)",
          }}
        >
          <Globe size={12} />
          {tx("Explorar librerías gratis")}
          <span
            className="text-[9.5px] font-mono-code px-1.5 py-0.2 rounded-full"
            style={{
              background: tab === "browse" ? "rgba(0,0,0,0.18)" : "rgba(255,255,255,0.08)",
            }}
          >
            {browseResult ? browseResult.sourceCounts.all.toLocaleString() : "2,200+"}
          </span>
        </button>
      </div>

      {/* Live Preview Specimen Bar */}
      <div
        className="rounded-xl px-3 py-2 flex flex-wrap items-center gap-2.5"
        style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}
      >
        <div className="flex-1 min-w-[180px] flex items-center gap-1.5">
          <Sparkles size={12} className="shrink-0" style={{ color: "var(--accent-primary)" }} />
          <input
            type="text"
            className="studio-input w-full !py-1 !text-[11px]"
            placeholder={tx("Texto de prueba en vivo… (ej. TU TITULAR)")}
            value={previewText}
            onChange={(e) => setPreviewText(e.target.value)}
          />
        </div>
        <label className="flex items-center gap-2 text-[10.5px] shrink-0" style={{ color: "var(--text-muted)" }}>
          <span>{previewSize}px</span>
          <input
            type="range"
            min={15}
            max={38}
            step={1}
            value={previewSize}
            onChange={(e) => setPreviewSize(Number(e.target.value))}
            className="w-24 accent-[var(--accent-primary)] cursor-pointer"
          />
        </label>
      </div>

      {error && (
        <div
          className="rounded-xl px-3 py-2 text-[11px] flex items-center justify-between gap-2"
          style={{ background: "rgba(255,100,112,0.14)", color: "#fecaca" }}
        >
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} className="cursor-pointer opacity-75 hover:opacity-100">
            <X size={12} />
          </button>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 1: INSTALLED & LOCAL IMPORT                                   */}
      {/* ================================================================= */}
      {tab === "installed" && (
        <div className="flex flex-col gap-3">
          {/* Drag & Drop Import Area */}
          <div
            onDragEnter={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              if (e.currentTarget === e.target) setDragActive(false);
            }}
            onDrop={(e) => void handleDrop(e)}
            className="rounded-xl p-4 flex flex-col gap-3 transition-all"
            style={{
              background: dragActive ? "var(--glass-active)" : "var(--glass-hover)",
              border: `1.5px dashed ${dragActive ? "var(--accent-primary)" : "var(--border-strong)"}`,
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: "rgba(255,255,255,0.06)", color: "var(--accent-primary)" }}
                >
                  {importing ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                </div>
                <div className="min-w-0">
                  <div className="text-[12px] font-semibold">
                    {tx("Arrastra y suelta tus archivos de fuente aquí")}
                  </div>
                  <div className="text-[10.5px]" style={{ color: "var(--text-muted)" }}>
                    {tx("Soporta carga múltiple (.ttf, .otf, .woff2, .woff · máx. 15 MB c/u). El peso y estilo se detectan automáticamente.")}
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={importing}
                onClick={() => void handlePickFiles()}
                className="studio-btn !px-3 !py-1.5 !text-[11px] shrink-0"
              >
                <FolderOpen size={12} />
                {tx("Elegir archivos")}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t" style={{ borderColor: "var(--border-subtle)" }}>
              <label className="flex flex-col gap-1 text-[10px]" style={{ color: "var(--text-muted)" }}>
                {tx("Nombre de familia (opcional — agrupa varios pesos)")}
                <input
                  type="text"
                  className="studio-input !py-1 !text-[11px]"
                  placeholder={tx("Auto-detectar del archivo")}
                  value={customFamily}
                  onChange={(e) => setCustomFamily(e.target.value)}
                />
              </label>
              <label className="flex flex-col gap-1 text-[10px]" style={{ color: "var(--text-muted)" }}>
                {tx("Categoría al importar")}
                <select
                  className="studio-input !py-1 !text-[11px]"
                  value={importCategory}
                  onChange={(e) => setImportCategory(e.target.value as ServerFontCategory)}
                >
                  {CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id} style={{ background: "#14161c", color: "#f3f4f6" }}>
                      {tx(opt.label)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {/* Search filter for installed fonts */}
          <div className="relative">
            <Search
              size={12}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: "var(--text-muted)" }}
            />
            <input
              type="text"
              className="studio-input w-full !pl-8 !py-1.5 !text-[11px]"
              placeholder={tx("Filtrar mis fuentes instaladas…")}
              value={installedQuery}
              onChange={(e) => setInstalledQuery(e.target.value)}
            />
          </div>

          {/* User-installed / downloaded fonts */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-wide" style={{ color: "var(--text-secondary)" }}>
              <span>
                {tx("Importadas y descargadas")} ({userGroups.length})
              </span>
              {totalUserFamilies === 0 && (
                <button
                  type="button"
                  onClick={() => setTab("browse")}
                  className="text-[10.5px] normal-case font-medium cursor-pointer underline"
                  style={{ color: "var(--accent-primary)" }}
                >
                  {tx("Buscar en librerías gratuitas →")}
                </button>
              )}
            </div>

            {userGroups.length === 0 ? (
              <div
                className="rounded-xl p-4 text-center text-[11px]"
                style={{ background: "rgba(255,255,255,0.02)", border: "1px dashed var(--border-subtle)", color: "var(--text-muted)" }}
              >
                {installedQuery.trim()
                  ? tx("No hay fuentes instaladas que coincidan con tu búsqueda.")
                  : tx("Aún no has importado ni descargado fuentes. Sube un archivo arriba o explora Google Fonts, Fontshare y Fontsource.")}
              </div>
            ) : (
              <div className="flex flex-col gap-2">{userGroups.map(renderInstalledCard)}</div>
            )}
          </div>

          {/* Bundled offline OFL fonts */}
          {bundledGroups.length > 0 && (
            <div className="flex flex-col gap-2 pt-1">
              <div className="text-[10.5px] font-semibold uppercase tracking-wide" style={{ color: "var(--text-secondary)" }}>
                {tx("Incluidas con Storia Studio (Offline)")} ({bundledGroups.length})
              </div>
              <div className="flex flex-col gap-2">{bundledGroups.map(renderInstalledCard)}</div>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: BROWSE & DOWNLOAD FROM FREE LIBRARIES                      */}
      {/* ================================================================= */}
      {tab === "browse" && (
        <div className="flex flex-col gap-3">
          {/* Search input */}
          <div className="flex items-center gap-1.5">
            <div className="relative flex-1">
              <Search
                size={13}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: "var(--text-muted)" }}
              />
              <input
                type="text"
                className="studio-input w-full !pl-8 !pr-7 !py-1.5 !text-[11.5px]"
                placeholder={tx("Buscar por nombre… (ej. Satoshi, Clash Display, Montserrat, Bebas)")}
                value={browseQuery}
                onChange={(e) => setBrowseQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    setDebouncedQuery(browseQuery.trim());
                    setBrowsePage(1);
                  }
                }}
              />
              {browseQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setBrowseQuery("");
                    setDebouncedQuery("");
                    setBrowsePage(1);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer opacity-60 hover:opacity-100"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          </div>

          {/* Library Source Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {SOURCE_TABS.map((src) => {
              const active = browseSource === src.id;
              const count = browseResult?.sourceCounts?.[src.id];
              return (
                <button
                  key={src.id}
                  type="button"
                  onClick={() => {
                    setBrowseSource(src.id);
                    setBrowsePage(1);
                  }}
                  className="px-2.5 py-1 rounded-lg text-[10.5px] font-medium cursor-pointer transition-colors flex items-center gap-1.5"
                  style={{
                    background: active ? "var(--accent-primary)" : "rgba(255,255,255,0.06)",
                    color: active ? "var(--accent-ink)" : "var(--text-secondary)",
                  }}
                >
                  <span>{tx(src.label)}</span>
                  {typeof count === "number" && (
                    <span
                      className="text-[9px] font-mono-code px-1 rounded"
                      style={{
                        background: active ? "rgba(0,0,0,0.18)" : "rgba(255,255,255,0.08)",
                      }}
                    >
                      {count.toLocaleString()}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
            {CATEGORY_TABS.map((c) => {
              const active = browseCategory === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setBrowseCategory(c.id);
                    setBrowsePage(1);
                  }}
                  className="px-2 py-0.5 rounded-md text-[10px] font-medium cursor-pointer shrink-0 transition-colors"
                  style={{
                    background: active ? "var(--glass-active)" : "rgba(255,255,255,0.04)",
                    border: `1px solid ${active ? "var(--accent-primary)" : "var(--border-subtle)"}`,
                    color: active ? "var(--text-primary)" : "var(--text-muted)",
                  }}
                >
                  {tx(c.label)}
                </button>
              );
            })}
          </div>

          {browseResult?.offlineFallback && (
            <div
              className="rounded-xl px-3 py-2 text-[10.5px] flex items-center gap-2"
              style={{
                background: "rgba(251, 191, 36, 0.12)",
                border: "1px solid rgba(251, 191, 36, 0.25)",
                color: "#fde68a",
              }}
            >
              <WifiOff size={13} className="shrink-0" />
              <span>
                {tx(
                  "Sin conexión con los catálogos en línea: mostrando selección offline de referencia. Aún puedes importar fuentes locales desde Mis fuentes.",
                )}
              </span>
            </div>
          )}

          {/* Results Grid */}
          {browseLoading && !browseResult ? (
            <div className="py-10 flex items-center justify-center gap-2 text-[11.5px]" style={{ color: "var(--text-muted)" }}>
              <Loader2 size={15} className="animate-spin" />
              {tx("Cargando catálogos gratuitos de fuentes…")}
            </div>
          ) : browseResult && browseResult.items.length === 0 ? (
            <div
              className="rounded-xl p-6 text-center text-[11.5px]"
              style={{ background: "var(--glass-hover)", border: "1px dashed var(--border-subtle)", color: "var(--text-muted)" }}
            >
              {tx("No se encontraron fuentes con esos filtros.")}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {(browseResult?.items ?? []).map((item) => {
                const badge = sourceBadgeMeta(item.source);
                const selectedWeights = selectedWeightsById[item.id] ?? defaultWeightsForItem(item);
                const installedSet = installedWeightsMap.get(item.family.toLowerCase());
                const isInstalledAny = Boolean(installedSet && installedSet.size > 0);
                const allSelectedInstalled =
                  isInstalledAny && selectedWeights.every((w) => installedSet?.has(w));
                const isDownloading = installingId === item.id;
                const isDeleting = busyFamilyKey === item.family.toLowerCase();

                return (
                  <div
                    key={item.id}
                    className="rounded-xl p-3 flex flex-col justify-between gap-2.5"
                    style={{
                      background: "var(--glass-hover)",
                      border: `1px solid ${isInstalledAny ? "rgba(52, 211, 153, 0.35)" : "var(--border-subtle)"}`,
                    }}
                  >
                    <div className="flex flex-col gap-1.5 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[12.5px] font-bold truncate" style={{ color: "var(--text-primary)" }}>
                            {item.family}
                          </div>
                          <div className="text-[9.5px] truncate" style={{ color: "var(--text-muted)" }}>
                            {item.license}
                            {item.author ? ` · ${item.author}` : ""}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {item.variable && (
                            <span
                              className="text-[8.5px] uppercase font-mono-code px-1 py-0.5 rounded"
                              style={{ background: "rgba(255,255,255,0.07)", color: "var(--text-muted)" }}
                            >
                              VAR
                            </span>
                          )}
                          <span
                            className="text-[9px] font-medium px-1.5 py-0.5 rounded-md"
                            style={{ background: badge.bg, color: badge.color }}
                          >
                            {badge.label}
                          </span>
                        </div>
                      </div>

                      {/* Real live glyph specimen */}
                      <div
                        className="rounded-lg px-2.5 py-2 overflow-hidden whitespace-nowrap text-ellipsis"
                        style={{
                          background: "rgba(0,0,0,0.22)",
                          border: "1px solid var(--border-subtle)",
                          fontFamily: `"${item.family}", system-ui, sans-serif`,
                          fontSize: `${previewSize}px`,
                          fontWeight: selectedWeights[0] ?? 400,
                          lineHeight: 1.32,
                          color: "var(--text-primary)",
                        }}
                      >
                        {previewText.trim() || item.family}
                      </div>

                      {/* Selectable weight chips */}
                      <div className="flex flex-wrap items-center gap-1">
                        {item.weights.map((w) => {
                          const picked = selectedWeights.includes(w);
                          const alreadyLocal = installedSet?.has(w);
                          return (
                            <button
                              key={w}
                              type="button"
                              onClick={() => toggleItemWeight(item, w)}
                              className="px-1.5 py-0.5 rounded text-[9px] font-mono-code cursor-pointer transition-colors"
                              style={{
                                background: alreadyLocal
                                  ? "rgba(52, 211, 153, 0.18)"
                                  : picked
                                    ? "var(--glass-active)"
                                    : "rgba(255,255,255,0.04)",
                                border: `1px solid ${
                                  alreadyLocal
                                    ? "rgba(52, 211, 153, 0.45)"
                                    : picked
                                      ? "var(--accent-primary)"
                                      : "var(--border-subtle)"
                                }`,
                                color: alreadyLocal
                                  ? "#6ee7b7"
                                  : picked
                                    ? "var(--text-primary)"
                                    : "var(--text-muted)",
                              }}
                              title={
                                alreadyLocal
                                  ? tx("Peso ya instalado offline")
                                  : tx("Seleccionar peso para descargar")
                              }
                            >
                              {w}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1 border-t" style={{ borderColor: "var(--border-subtle)" }}>
                      <span className="text-[9.5px]" style={{ color: "var(--text-muted)" }}>
                        {categoryLabel(item.category)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {isInstalledAny && (
                          <button
                            type="button"
                            disabled={isDeleting || isDownloading}
                            onClick={() => void handleDeleteFamily(item.family)}
                            className="studio-btn !p-1.5"
                            style={{ color: "var(--accent-danger)" }}
                            title={tx("Eliminar fuente")}
                          >
                            {isDeleting ? <Loader2 size={11} className="animate-spin" /> : <Trash2 size={11} />}
                          </button>
                        )}
                        {allSelectedInstalled ? (
                          <span
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10.5px] font-semibold"
                            style={{ background: "rgba(52, 211, 153, 0.16)", color: "#6ee7b7" }}
                          >
                            <Check size={11} />
                            {tx("Instalada")}
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={isDownloading}
                            onClick={() => void handleInstallOnline(item)}
                            className="studio-btn studio-btn-accent !px-2.5 !py-1 !text-[10.5px]"
                          >
                            {isDownloading ? (
                              <>
                                <Loader2 size={11} className="animate-spin" />
                                {tx("Descargando…")}
                              </>
                            ) : (
                              <>
                                <Download size={11} />
                                {isInstalledAny ? tx("Agregar pesos") : tx("Descargar y usar")}
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {browseResult && browseResult.total > browseResult.pageSize && (
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                disabled={browsePage <= 1 || browseLoading}
                onClick={() => setBrowsePage((p) => Math.max(1, p - 1))}
                className="studio-btn !px-2.5 !py-1 !text-[10.5px]"
              >
                <ChevronLeft size={12} />
                {tx("Anterior")}
              </button>
              <span className="text-[10.5px] font-mono-code" style={{ color: "var(--text-muted)" }}>
                {tx("Página {{v0}} de {{v1}} · {{v2}} fuentes", {
                  v0: String(browsePage),
                  v1: String(totalPages),
                  v2: browseResult.total.toLocaleString(),
                })}
              </span>
              <button
                type="button"
                disabled={!browseResult.hasMore || browseLoading}
                onClick={() => setBrowsePage((p) => p + 1)}
                className="studio-btn !px-2.5 !py-1 !text-[10.5px]"
              >
                {tx("Siguiente")}
                <ChevronRight size={12} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Storage hint footer */}
      {fontsDir && (
        <div
          className="rounded-lg px-2.5 py-1.5 text-[9.5px] font-mono-code flex items-center gap-1.5 truncate"
          style={{ background: "rgba(0,0,0,0.16)", color: "var(--text-muted)" }}
          title={fontsDir}
        >
          <FolderOpen size={11} className="shrink-0" />
          <span className="truncate">
            {tx("Carpeta local:")} {fontsDir}
          </span>
        </div>
      )}
    </div>
  );
};
