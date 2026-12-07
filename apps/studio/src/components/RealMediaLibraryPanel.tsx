import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Camera,
  Check,
  ExternalLink,
  Film,
  Frame,
  Globe,
  Image as ImageIcon,
  KeyRound,
  Layers,
  Loader2,
  RefreshCw,
  Search,
  Settings,
  UserSquare2,
} from "lucide-react";
import {
  FandomWikiPreset,
  LibraryId,
  MediaLibraryItem,
  MediaLibrarySource,
  MediaOrientation,
  studioApi,
} from "../lib/api";
import { useStudioStore } from "../store/useStudioStore";
import { tx, useUiText } from "../i18n";

const MEDIA_SOURCES: {
  id: "all" | MediaLibrarySource;
  label: string;
  requiresAny: LibraryId[];
  supportsVideo?: boolean;
}[] = [
  { id: "wikipedia", label: "Wikipedia", requiresAny: ["wikipedia"] },
  { id: "pexels", label: "Pexels", requiresAny: ["pexels"], supportsVideo: true },
  { id: "pixabay", label: "Pixabay", requiresAny: ["pixabay"], supportsVideo: true },
  { id: "wikimedia", label: "Wikimedia", requiresAny: ["wikimedia"] },
  { id: "fandom", label: "Fandom", requiresAny: ["fandom"] },
  { id: "safebooru", label: "Safebooru", requiresAny: ["safebooru"] },
  { id: "wallhaven", label: "Wallhaven", requiresAny: ["wallhaven"] },
  {
    id: "all",
    label: "Todo",
    requiresAny: ["wikipedia", "pexels", "pixabay", "wikimedia", "fandom", "safebooru", "wallhaven"],
    supportsVideo: true,
  },
];

const DEFAULT_FANDOM_PRESETS: FandomWikiPreset[] = [
  { slug: "starwars", label: "Star Wars" },
  { slug: "marvel", label: "Marvel" },
  { slug: "minecraft", label: "Minecraft" },
  { slug: "pokemon", label: "Pokémon" },
  { slug: "naruto", label: "Naruto" },
  { slug: "onepiece", label: "One Piece" },
  { slug: "dragonball", label: "Dragon Ball" },
  { slug: "zelda", label: "Zelda" },
  { slug: "harrypotter", label: "Harry Potter" },
  { slug: "eldenring", label: "Elden Ring" },
  { slug: "gta", label: "GTA" },
];

export const RealMediaLibraryPanel: React.FC = () => {
  useUiText();
  const project = useStudioStore((s) => s.project);
  const selectedSceneId = useStudioStore((s) => s.selectedSceneId);
  const enabledLibraries = useStudioStore((s) => s.enabledLibraries);
  const setProjectFromRemote = useStudioStore((s) => s.setProjectFromRemote);
  const selectLayer = useStudioStore((s) => s.selectLayer);
  const setSettingsModalOpen = useStudioStore((s) => s.setSettingsModalOpen);
  const setBusyNotice = useStudioStore((s) => s.setBusyNotice);

  const availableSources = useMemo(
    () => MEDIA_SOURCES.filter((opt) => opt.requiresAny.some((id) => Boolean(enabledLibraries[id]))),
    [enabledLibraries],
  );

  const [source, setSource] = useState<"all" | MediaLibrarySource>("wikipedia");
  const [query, setQuery] = useState("Albert Einstein");
  const [debouncedQuery, setDebouncedQuery] = useState("Albert Einstein");
  const [mediaType, setMediaType] = useState<"all" | "photo" | "video">("all");
  const [orientation, setOrientation] = useState<MediaOrientation>("all");
  const [wikiLang, setWikiLang] = useState<"es" | "en" | "pt" | "fr">("es");
  const [fandomWiki, setFandomWiki] = useState("starwars");
  const [boardCategory, setBoardCategory] = useState<"all" | "general" | "anime" | "people">("all");
  const [fandomPresets, setFandomPresets] = useState<FandomWikiPreset[]>(DEFAULT_FANDOM_PRESETS);

  const [page, setPage] = useState(1);
  const [items, setItems] = useState<MediaLibraryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [warning, setWarning] = useState<string | null>(null);
  const [apiKeyMissing, setApiKeyMissing] = useState(false);
  const [importingKey, setImportingKey] = useState<string | null>(null);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const activeScene = project.scenes.find((s) => s.id === selectedSceneId) ?? project.scenes[0];

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(t);
  }, [query]);

  useEffect(() => {
    if (availableSources.length > 0 && !availableSources.some((o) => o.id === source)) {
      setSource(availableSources[0]!.id);
      setPage(1);
    }
  }, [availableSources, source]);

  const handleSelectSource = (next: "all" | MediaLibrarySource) => {
    setSource(next);
    setPage(1);
    // Give helpful default query if user hasn't typed a custom one yet
    const defaults = new Set([
      "Albert Einstein",
      "Darth Vader",
      "city night neon",
      "samurai",
      "cyberpunk city",
      "",
    ]);
    if (defaults.has(query.trim())) {
      const nextQ =
        next === "wikipedia" || next === "wikimedia"
          ? "Albert Einstein"
          : next === "fandom"
            ? "Darth Vader"
            : next === "safebooru"
              ? "samurai"
              : next === "wallhaven"
                ? "cyberpunk city"
                : "city night neon";
      setQuery(nextQ);
      setDebouncedQuery(nextQ);
    }
  };

  const fetchMedia = useCallback(
    async (targetPage: number, append: boolean, forceRefresh = false) => {
      if (availableSources.length === 0 || !availableSources.some((o) => o.id === source)) {
        setItems([]);
        setTotal(0);
        setHasMore(false);
        return;
      }
      setLoading(true);
      setWarning(null);
      setApiKeyMissing(false);
      try {
        const supportsVideo = source === "pexels" || source === "pixabay" || source === "all";
        const res = await studioApi.searchMedia({
          q: debouncedQuery || undefined,
          source,
          mediaType: supportsVideo ? mediaType : "photo",
          orientation: source === "pexels" || source === "pixabay" || source === "wallhaven" || source === "all" ? orientation : "all",
          lang: source === "wikipedia" || source === "all" ? wikiLang : undefined,
          wiki: source === "fandom" ? fandomWiki.trim() || undefined : undefined,
          boardCategory: source === "wallhaven" ? boardCategory : "all",
          page: targetPage,
          pageSize: 18,
          refresh: forceRefresh,
        });
        setItems((prev) => (append ? [...prev, ...res.items] : res.items));
        setTotal(res.total);
        setHasMore(res.hasMore);
        if (res.popularFandomWikis && res.popularFandomWikis.length > 0) {
          setFandomPresets(res.popularFandomWikis);
        }
        if (res.requiresApiKeyMissing) setApiKeyMissing(true);
        if (res.onlineWarning) setWarning(res.onlineWarning);
      } catch (err) {
        setWarning(err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    },
    [availableSources, source, debouncedQuery, mediaType, orientation, wikiLang, fandomWiki, boardCategory],
  );

  useEffect(() => {
    void fetchMedia(1, false, false);
  }, [fetchMedia]);

  const handleImport = async (
    item: MediaLibraryItem,
    insertMode: "asset_only" | "background" | "sprite" | "video" | "pip",
  ) => {
    const key = `${item.id}:${insertMode}`;
    setImportingKey(key);
    try {
      const res = await studioApi.importMediaFromLibrary(project.id, {
        remoteUrl: item.remoteUrl,
        mediaType: item.mediaType,
        name: item.name,
        source: item.source,
        license: item.license,
        author: item.author,
        sourceUrl: item.sourceUrl,
        insertMode,
        pipShape: "polaroid",
        pipLabel: item.name.slice(0, 44),
        videoFit: "cover",
        videoMuted: true,
        videoLoop: true,
        sceneId: activeScene?.id,
      });
      setProjectFromRemote(res.project, res.receipt);
      if (res.insertedLayerId) {
        selectLayer(res.insertedLayerId);
      }
      setJustAddedId(item.id);
      window.setTimeout(() => setJustAddedId(null), 1800);
      setBusyNotice(tx("Importado: {{v0}}", { v0: item.name }));
      window.setTimeout(() => setBusyNotice(null), 2200);
    } catch (err) {
      setWarning(err instanceof Error ? err.message : String(err));
    } finally {
      setImportingKey(null);
    }
  };

  const placeholderText =
    source === "wikipedia" || source === "wikimedia"
      ? tx("Buscar personas reales, historia, ciencia (ej. Albert Einstein, Julio César)…")
      : source === "fandom"
        ? tx("Buscar personajes o lore en {{v0}}.fandom.com…", { v0: fandomWiki || "fandom" })
        : source === "safebooru"
          ? tx("Buscar tags SFW (ej. samurai, cyberpunk, mecha)…")
          : tx("Buscar fotos reales o videos stock HD…");

  const supportsVideo = source === "pexels" || source === "pixabay" || source === "all";

  return (
    <div className="flex flex-col gap-2.5 h-full">
      {/* Header */}
      <div className="flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5 text-[11.5px] font-semibold">
          <Camera size={13} style={{ color: "var(--accent-primary)" }} />
          <span>{tx("Media Real y Stock")}</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            className="studio-btn !p-1"
            title={tx("Actualizar resultados")}
            onClick={() => void fetchMedia(1, false, true)}
          >
            <RefreshCw size={11} className={loading ? "animate-spin" : ""} />
          </button>
          <button
            type="button"
            className="studio-btn !p-1"
            title={tx("Configurar API Keys de Pexels / Pixabay y librerías")}
            onClick={() => setSettingsModalOpen(true, "libraries")}
          >
            <Settings size={11} />
          </button>
        </div>
      </div>

      {/* Source Selector Chips */}
      <div className="flex flex-wrap gap-1">
        {availableSources.map((opt) => {
          const active = source === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleSelectSource(opt.id)}
              className="px-2 py-0.5 rounded-md text-[10px] font-medium cursor-pointer transition-colors"
              style={{
                background: active ? "var(--accent-primary)" : "var(--glass-hover)",
                color: active ? "var(--accent-ink)" : "var(--text-secondary)",
                border: `1px solid ${active ? "transparent" : "var(--border-subtle)"}`,
              }}
            >
              {tx(opt.label)}
            </button>
          );
        })}
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search
          size={12}
          className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: "var(--text-muted)" }}
        />
        <input
          className="studio-input w-full !pl-7 !py-1.5 !text-[11px]"
          placeholder={placeholderText}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {/* Context-Specific Controls */}
      <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
        {supportsVideo && (
          <div className="flex items-center gap-1">
            {(
              [
                { id: "all", label: "Todo" },
                { id: "photo", label: "Fotos" },
                { id: "video", label: "Videos MP4" },
              ] as const
            ).map((mt) => (
              <button
                key={mt.id}
                type="button"
                onClick={() => {
                  setMediaType(mt.id);
                  setPage(1);
                }}
                className="px-2 py-0.5 rounded cursor-pointer"
                style={{
                  background: mediaType === mt.id ? "var(--glass-active)" : "rgba(255,255,255,0.04)",
                  color: mediaType === mt.id ? "var(--text-primary)" : "var(--text-muted)",
                  border: `1px solid ${mediaType === mt.id ? "var(--border-strong)" : "var(--border-subtle)"}`,
                }}
              >
                {tx(mt.label)}
              </button>
            ))}
          </div>
        )}

        {(source === "pexels" || source === "pixabay" || source === "wallhaven" || source === "all") && (
          <select
            className="studio-input !py-0.5 !px-1.5 !text-[10px]"
            value={orientation}
            onChange={(e) => {
              setOrientation(e.target.value as MediaOrientation);
              setPage(1);
            }}
          >
            <option value="all" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Cualquier formato")}</option>
            <option value="portrait" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Vertical 9:16")}</option>
            <option value="landscape" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Horizontal 16:9")}</option>
            <option value="square" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Cuadrado 1:1")}</option>
          </select>
        )}

        {source === "wikipedia" && (
          <select
            className="studio-input !py-0.5 !px-1.5 !text-[10px]"
            value={wikiLang}
            onChange={(e) => {
              setWikiLang(e.target.value as "es" | "en" | "pt" | "fr");
              setPage(1);
            }}
          >
            <option value="es" style={{ background: "#14161c", color: "#f3f4f6" }}>Wikipedia ES</option>
            <option value="en" style={{ background: "#14161c", color: "#f3f4f6" }}>Wikipedia EN</option>
            <option value="pt" style={{ background: "#14161c", color: "#f3f4f6" }}>Wikipedia PT</option>
            <option value="fr" style={{ background: "#14161c", color: "#f3f4f6" }}>Wikipedia FR</option>
          </select>
        )}

        {source === "fandom" && (
          <div className="flex items-center gap-1 w-full">
            <select
              className="studio-input !py-0.5 !px-1.5 !text-[10px] w-[116px]"
              value={fandomPresets.some((p) => p.slug === fandomWiki) ? fandomWiki : ""}
              onChange={(e) => {
                if (e.target.value) {
                  setFandomWiki(e.target.value);
                  setPage(1);
                }
              }}
            >
              <option value="" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Wiki personalizado")}</option>
              {fandomPresets.map((p) => (
                <option key={p.slug} value={p.slug} style={{ background: "#14161c", color: "#f3f4f6" }}>
                  {p.label}
                </option>
              ))}
            </select>
            <input
              className="studio-input flex-1 !py-0.5 !px-2 !text-[10px] font-mono-code"
              placeholder={tx("Subdominio (ej. naruto, starwars)…")}
              value={fandomWiki}
              onChange={(e) => {
                setFandomWiki(e.target.value);
                setPage(1);
              }}
            />
          </div>
        )}

        {source === "wallhaven" && (
          <select
            className="studio-input !py-0.5 !px-1.5 !text-[10px]"
            value={boardCategory}
            onChange={(e) => {
              setBoardCategory(e.target.value as "all" | "general" | "anime" | "people");
              setPage(1);
            }}
          >
            <option value="all" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Todas (SFW)")}</option>
            <option value="general" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("General / Fotos")}</option>
            <option value="anime" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Anime / Ilustración")}</option>
            <option value="people" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Personas")}</option>
          </select>
        )}
      </div>

      {/* API Key Missing Callout for Pexels / Pixabay */}
      {apiKeyMissing && (
        <div
          className="rounded-xl p-3 flex flex-col gap-2 text-[11px]"
          style={{
            background: "rgba(251,191,36,0.09)",
            border: "1px solid rgba(251,191,36,0.28)",
          }}
        >
          <div className="flex items-center gap-1.5 font-semibold text-amber-200">
            <KeyRound size={13} />
            <span>{tx("Configura tu API Key gratuita")}</span>
          </div>
          <p className="text-[10.5px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            {warning}
          </p>
          <button
            type="button"
            className="studio-btn studio-btn-accent !py-1 !px-2.5 !text-[10.5px] self-start"
            onClick={() => setSettingsModalOpen(true, "libraries")}
          >
            <KeyRound size={11} /> {tx("Abrir Ajustes → Librerías")}
          </button>
        </div>
      )}

      {warning && !apiKeyMissing && (
        <div
          className="rounded-lg px-2.5 py-1.5 text-[10px]"
          style={{ background: "rgba(248,113,113,0.12)", border: "1px solid rgba(248,113,113,0.28)", color: "#fca5a5" }}
        >
          {warning}
        </div>
      )}

      {/* Results Grid */}
      {loading && items.length === 0 ? (
        <div className="py-10 flex items-center justify-center gap-2 text-[11px]" style={{ color: "var(--text-muted)" }}>
          <Loader2 size={14} className="animate-spin" /> {tx("Buscando imágenes y videos…")}
        </div>
      ) : items.length === 0 && !apiKeyMissing ? (
        <div
          className="rounded-xl p-5 text-center text-[11px]"
          style={{ background: "var(--glass-hover)", color: "var(--text-muted)" }}
        >
          {tx("Sin resultados. Prueba otra búsqueda o cambia de librería.")}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 overflow-y-auto pr-0.5 pb-4">
          {items.map((item) => {
            const added = justAddedId === item.id;
            const busyAny = importingKey?.startsWith(`${item.id}:`) ?? false;
            return (
              <div
                key={item.id}
                className="rounded-xl overflow-hidden flex flex-col group"
                style={{
                  background: "var(--glass-hover)",
                  border: `1px solid ${added ? "rgba(52,211,153,0.55)" : "var(--border-subtle)"}`,
                }}
              >
                <div className="relative aspect-[4/3] bg-black/50 overflow-hidden">
                  {item.previewUrl ? (
                    <img
                      src={item.previewUrl}
                      alt={item.name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center" style={{ color: "var(--text-muted)" }}>
                      {item.mediaType === "video" ? <Film size={20} /> : <ImageIcon size={20} />}
                    </div>
                  )}

                  {/* Type / Duration Badge */}
                  <div className="absolute top-1 left-1 flex items-center gap-1">
                    <span
                      className="text-[9px] font-mono-code px-1.5 py-0.5 rounded flex items-center gap-1"
                      style={{ background: "rgba(0,0,0,0.72)", color: "#fff" }}
                    >
                      {item.mediaType === "video" ? (
                        <>
                          <Film size={9} className="text-amber-300" />
                          {item.durationSec ? `${Math.round(item.durationSec)}s MP4` : "MP4"}
                        </>
                      ) : (
                        <>
                          {item.source === "wikipedia" ? <UserSquare2 size={9} className="text-sky-300" /> : <Camera size={9} />}
                          {item.provider.split(" ")[0]}
                        </>
                      )}
                    </span>
                  </div>

                  {item.sourceUrl && (
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="absolute top-1 right-1 p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ background: "rgba(0,0,0,0.72)", color: "#fff" }}
                      title={tx("Abrir fuente original")}
                    >
                      <ExternalLink size={10} />
                    </a>
                  )}
                </div>

                <div className="p-2 flex flex-col gap-1.5 flex-1">
                  <div className="text-[10.5px] font-medium leading-snug line-clamp-2" title={item.summary || item.name}>
                    {item.name}
                  </div>
                  {item.summary && (
                    <div className="text-[9.5px] leading-tight line-clamp-2" style={{ color: "var(--text-muted)" }}>
                      {item.summary}
                    </div>
                  )}

                  <div className="mt-auto flex flex-wrap gap-1 pt-1">
                    {item.mediaType === "video" ? (
                      <>
                        <button
                          type="button"
                          disabled={busyAny}
                          onClick={() => void handleImport(item, "video")}
                          className="studio-btn studio-btn-accent flex-1 !py-1 !px-1.5 !text-[9.5px] justify-center"
                        >
                          {importingKey === `${item.id}:video` ? (
                            <Loader2 size={10} className="animate-spin" />
                          ) : added ? (
                            <Check size={10} />
                          ) : (
                            <Film size={10} />
                          )}
                          {tx("Video B-roll")}
                        </button>
                        <button
                          type="button"
                          disabled={busyAny}
                          onClick={() => void handleImport(item, "asset_only")}
                          className="studio-btn !py-1 !px-1.5 !text-[9.5px]"
                          title={tx("Solo guardar en Assets del proyecto")}
                        >
                          +
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={busyAny}
                          onClick={() => void handleImport(item, "pip")}
                          className="studio-btn studio-btn-accent flex-1 !py-1 !px-1.5 !text-[9.5px] justify-center"
                          title={tx("Insertar como tarjeta Polaroid / PiP (ideal para figuras reales)")}
                        >
                          {importingKey === `${item.id}:pip` ? (
                            <Loader2 size={10} className="animate-spin" />
                          ) : (
                            <Frame size={10} />
                          )}
                          PiP
                        </button>
                        <button
                          type="button"
                          disabled={busyAny}
                          onClick={() => void handleImport(item, "sprite")}
                          className="studio-btn !py-1 !px-1.5 !text-[9.5px]"
                          title={tx("Insertar como imagen / sprite")}
                        >
                          {importingKey === `${item.id}:sprite` ? (
                            <Loader2 size={10} className="animate-spin" />
                          ) : (
                            <Layers size={10} />
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={busyAny}
                          onClick={() => void handleImport(item, "background")}
                          className="studio-btn !py-1 !px-1.5 !text-[9.5px]"
                          title={tx("Usar como fondo de escena")}
                        >
                          {importingKey === `${item.id}:background` ? (
                            <Loader2 size={10} className="animate-spin" />
                          ) : (
                            <ImageIcon size={10} />
                          )}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {hasMore && !loading && (
        <button
          type="button"
          className="studio-btn w-full justify-center !py-1.5 !text-[10.5px]"
          onClick={() => {
            const next = page + 1;
            setPage(next);
            void fetchMedia(next, true, false);
          }}
        >
          <Globe size={11} /> {tx("Cargar más ({{v0}} / {{v1}})", { v0: items.length, v1: total })}
        </button>
      )}
    </div>
  );
};
