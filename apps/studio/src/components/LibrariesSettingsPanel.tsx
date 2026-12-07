import React, { useEffect, useMemo, useState } from "react";
import {
  Camera,
  Check,
  ExternalLink,
  Film,
  Globe,
  HardDrive,
  Image as ImageIcon,
  KeyRound,
  Layers,
  Loader2,
  Music,
  RefreshCw,
  Search,
  Shapes,
  Sparkles,
  Trash2,
  UserSquare2,
  Volume2,
} from "lucide-react";
import type { LibraryApiKeyProvider, LibraryAssetType, LibraryId } from "../lib/api";
import { useStudioStore } from "../store/useStudioStore";
import { tx, useUiText } from "../i18n";

const ASSET_FILTERS: { id: "all" | LibraryAssetType; label: string; icon?: React.ReactNode }[] = [
  { id: "all", label: "Todas" },
  { id: "photos", label: "Fotos", icon: <Camera size={11} /> },
  { id: "videos", label: "Videos", icon: <Film size={11} /> },
  { id: "portraits", label: "Figuras / Wikis", icon: <UserSquare2 size={11} /> },
  { id: "sfx", label: "SFX", icon: <Volume2 size={11} /> },
  { id: "music", label: "Música", icon: <Music size={11} /> },
  { id: "sprites", label: "Sprites", icon: <Sparkles size={11} /> },
  { id: "backgrounds", label: "Fondos", icon: <ImageIcon size={11} /> },
  { id: "vectors", label: "Vectores", icon: <Shapes size={11} /> },
  { id: "icons", label: "Íconos", icon: <Layers size={11} /> },
];

const ASSET_TYPE_LABELS: Record<LibraryAssetType, string> = {
  photos: "Fotos",
  videos: "Videos",
  portraits: "Figuras / Wikis",
  sfx: "SFX",
  music: "Música",
  sprites: "Sprites",
  backgrounds: "Fondos",
  vectors: "Vectores",
  icons: "Íconos",
};

export const LibrariesSettingsPanel: React.FC = () => {
  useUiText();
  const librariesCatalog = useStudioStore((s) => s.librariesCatalog);
  const refreshLibrariesCatalog = useStudioStore((s) => s.refreshLibrariesCatalog);
  const toggleLibraryEnabled = useStudioStore((s) => s.toggleLibraryEnabled);
  const saveLibraryApiKey = useStudioStore((s) => s.saveLibraryApiKey);
  const setBusyNotice = useStudioStore((s) => s.setBusyNotice);

  const [query, setQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | LibraryAssetType>("all");
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<LibraryId | null>(null);
  const [keyDrafts, setKeyDrafts] = useState<Record<string, string>>({});
  const [savingKeyProvider, setSavingKeyProvider] = useState<LibraryApiKeyProvider | null>(null);

  useEffect(() => {
    if (librariesCatalog.length === 0) {
      setLoading(true);
      void refreshLibrariesCatalog().finally(() => setLoading(false));
    }
  }, [librariesCatalog.length, refreshLibrariesCatalog]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return librariesCatalog.filter((lib) => {
      if (filterType !== "all" && !lib.assetTypes.includes(filterType)) return false;
      if (!q) return true;
      return (
        lib.name.toLowerCase().includes(q) ||
        tx(lib.name).toLowerCase().includes(q) ||
        lib.tagline.toLowerCase().includes(q) ||
        tx(lib.tagline).toLowerCase().includes(q) ||
        lib.description.toLowerCase().includes(q) ||
        tx(lib.description).toLowerCase().includes(q) ||
        lib.assetTypes.some(
          (t) =>
            ASSET_TYPE_LABELS[t].toLowerCase().includes(q) ||
            tx(ASSET_TYPE_LABELS[t]).toLowerCase().includes(q),
        )
      );
    });
  }, [librariesCatalog, filterType, query]);

  const enabledCount = useMemo(
    () => librariesCatalog.filter((l) => l.enabled).length,
    [librariesCatalog],
  );

  const handleToggle = async (id: LibraryId, nextVal: boolean) => {
    setBusyId(id);
    try {
      await toggleLibraryEnabled(id, nextVal);
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveApiKey = async (provider: LibraryApiKeyProvider, value: string | null) => {
    setSavingKeyProvider(provider);
    try {
      await saveLibraryApiKey(provider, value);
      setKeyDrafts((prev) => ({ ...prev, [provider]: "" }));
      setBusyNotice(
        value
          ? tx("API Key guardada y cifrada con AES-256-GCM para {{v0}}.", { v0: provider })
          : tx("API Key eliminada para {{v0}}.", { v0: provider }),
      );
      window.setTimeout(() => setBusyNotice(null), 2800);
    } catch (err) {
      setBusyNotice(err instanceof Error ? err.message : String(err));
      window.setTimeout(() => setBusyNotice(null), 3500);
    } finally {
      setSavingKeyProvider(null);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-[13px] font-semibold mb-0.5 flex items-center gap-1.5">
            <Shapes size={14} style={{ color: "var(--accent-primary)" }} />
            {tx("Librerías Compatibles (")}{enabledCount}/{librariesCatalog.length} {tx("activas)")}{" "}</h3>
          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            {tx("Explora e integra repositorios de fotos reales, videos stock (Pexels, Pixabay), figuras de Wikipedia/Fandom, tableros SFW, SFX, música, sprites y vectores. Las API Keys se cifran localmente con AES-256-GCM.")}{" "}</p>
        </div>
        <button
          className="studio-btn !p-1.5 shrink-0"
          title={tx("Recargar catálogo de librerías")}
          onClick={() => {
            setLoading(true);
            void refreshLibrariesCatalog().finally(() => setLoading(false));
          }}
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {/* Search & Asset Type Filter Bar */}
      <div className="flex flex-col gap-2">
        <div className="relative">
          <Search
            size={13}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: "var(--text-muted)" }}
          />
          <input
            className="studio-input w-full !pl-8 !py-1.5 !text-[11.5px]"
            placeholder={tx("Explorar librerías (Pexels, Pixabay, Wikipedia, Fandom, Safebooru, Wallhaven, Openverse…)")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-1">
          {ASSET_FILTERS.map((f) => {
            const active = filterType === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setFilterType(f.id)}
                className="px-2.5 py-1 rounded-lg text-[10.5px] font-medium flex items-center gap-1 cursor-pointer transition-colors"
                style={{
                  background: active ? "var(--accent-primary)" : "var(--glass-hover)",
                  color: active ? "var(--accent-ink)" : "var(--text-secondary)",
                  border: `1px solid ${active ? "transparent" : "var(--border-subtle)"}`,
                }}
              >
                {f.icon}
                {tx(f.label)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Libraries Cards List */}
      {loading && librariesCatalog.length === 0 ? (
        <div className="py-10 flex items-center justify-center gap-2 text-[11.5px]" style={{ color: "var(--text-muted)" }}>
          <Loader2 size={15} className="animate-spin" /> {tx("Cargando librerías compatibles…")}{" "}</div>
      ) : filtered.length === 0 ? (
        <div
          className="rounded-xl p-6 text-center text-[11.5px]"
          style={{ background: "var(--glass-hover)", color: "var(--text-muted)" }}
        >
          {tx("No se encontraron librerías con ese filtro.")}{" "}</div>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((lib) => {
            const isBusy = busyId === lib.id;
            const prov = lib.apiKeyProvider;
            const isSavingKey = prov ? savingKeyProvider === prov : false;
            const draftVal = prov ? (keyDrafts[prov] ?? "") : "";
            const kindIcon =
              lib.kind === "online" ? (
                <Globe size={11} style={{ color: "var(--accent-teal)" }} />
              ) : lib.kind === "builtin" ? (
                <Sparkles size={11} style={{ color: "var(--accent-gold)" }} />
              ) : (
                <HardDrive size={11} style={{ color: "var(--accent-primary)" }} />
              );

            return (
              <div
                key={lib.id}
                className="rounded-xl p-3 flex flex-col gap-2.5 transition-all"
                style={{
                  background: lib.enabled ? "var(--glass-hover)" : "rgba(10,12,18,0.45)",
                  border: `1px solid ${lib.enabled ? "var(--border-strong)" : "var(--border-subtle)"}`,
                  opacity: lib.enabled ? 1 : 0.78,
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1 flex flex-col gap-1">
                    <div className="flex items-center flex-wrap gap-1.5">
                      <span className="text-[12.5px] font-semibold">{tx(lib.name)}</span>
                      <span
                        className="text-[9.5px] font-mono-code px-1.5 py-0.5 rounded flex items-center gap-1"
                        style={{ background: "rgba(255,255,255,0.06)", color: "var(--text-secondary)" }}
                      >
                        {kindIcon}
                        {lib.kind === "online" ? tx("Online") : lib.kind === "builtin" ? tx("Integrada") : tx("Local")}
                      </span>
                      <span
                        className="text-[9.5px] font-mono-code px-1.5 py-0.5 rounded"
                        style={{ background: "rgba(255,255,255,0.05)", color: "var(--text-muted)" }}
                      >
                        {tx(lib.estimatedCount)}
                      </span>
                      {!lib.requiresApiKey ? (
                        <span
                          className="text-[9px] font-mono-code px-1.5 py-0.5 rounded"
                          style={{ background: "rgba(52,211,153,0.12)", color: "#6ee7b7" }}
                        >
                          {tx("Sin API Key")}{" "}</span>
                      ) : lib.hasApiKey ? (
                        <span
                          className="text-[9px] font-mono-code px-1.5 py-0.5 rounded flex items-center gap-1"
                          style={{ background: "rgba(52,211,153,0.14)", color: "#6ee7b7" }}
                        >
                          <KeyRound size={9} /> {tx("API Key activa")} {lib.apiKeyPreview ?? ""}
                        </span>
                      ) : (
                        <span
                          className="text-[9px] font-mono-code px-1.5 py-0.5 rounded flex items-center gap-1"
                          style={{ background: "rgba(251,191,36,0.14)", color: "#fde68a" }}
                        >
                          <KeyRound size={9} /> {tx("Requiere API Key gratuita")}
                        </span>
                      )}
                    </div>

                    <div className="text-[11px] font-medium" style={{ color: "var(--text-secondary)" }}>
                      {tx(lib.tagline)}
                    </div>
                    <p className="text-[10.5px] leading-relaxed" style={{ color: "var(--text-muted)" }}>
                      {tx(lib.description)}
                    </p>

                    <div className="flex items-center flex-wrap gap-1 pt-0.5">
                      {lib.assetTypes.map((at) => (
                        <span
                          key={at}
                          className="text-[9.5px] px-1.5 py-0.5 rounded-md"
                          style={{
                            background: "rgba(255,255,255,0.06)",
                            color: "var(--text-secondary)",
                            border: "1px solid var(--border-subtle)",
                          }}
                        >
                          {tx(ASSET_TYPE_LABELS[at])}
                        </span>
                      ))}
                      <span className="text-[9.5px] font-mono-code ml-1" style={{ color: "var(--text-muted)" }}>
                        · {tx(lib.license)}
                      </span>
                      {lib.websiteUrl && (
                        <a
                          href={lib.websiteUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[9.5px] inline-flex items-center gap-0.5 ml-auto hover:underline"
                          style={{ color: "var(--accent-teal)" }}
                        >
                          {tx("Sitio")}{" "}<ExternalLink size={9} />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Enable / Disable Toggle */}
                  <div className="flex flex-col items-end gap-1.5 shrink-0 pt-0.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleToggle(lib.id, !lib.enabled)}
                      className={`studio-btn !px-2.5 !py-1.5 !text-[10.5px] min-w-[98px] justify-center ${
                        lib.enabled ? "studio-btn-accent" : ""
                      }`}
                    >
                      {isBusy ? (
                        <Loader2 size={11} className="animate-spin" />
                      ) : lib.enabled ? (
                        <>
                          <Check size={11} /> {tx("Habilitada")}{" "}</>
                      ) : (
                        tx("Habilitar")
                      )}
                    </button>
                    <span className="text-[9px] font-mono-code" style={{ color: "var(--text-muted)" }}>
                      {lib.enabled ? tx("Visible en editor") : tx("Oculta en editor")}
                    </span>
                  </div>
                </div>

                {/* Inline AES-256-GCM Encrypted API Key Input for Pexels / Pixabay / Wallhaven */}
                {prov && (
                  <div
                    className="rounded-lg p-2 flex flex-wrap items-center gap-2"
                    style={{ background: "rgba(0,0,0,0.22)", border: "1px solid var(--border-subtle)" }}
                  >
                    <KeyRound size={12} style={{ color: "var(--accent-gold)" }} className="shrink-0" />
                    <input
                      type="password"
                      className="studio-input flex-1 min-w-[160px] !py-1 !text-[11px] font-mono-code"
                      placeholder={
                        lib.hasApiKey
                          ? tx("Reemplazar API Key guardada ({{v0}})…", { v0: lib.apiKeyPreview ?? "••••" })
                          : lib.requiresApiKey
                            ? tx("Pega tu API Key gratuita de {{v0}}…", { v0: lib.name })
                            : tx("API Key opcional de {{v0}}…", { v0: lib.name })
                      }
                      value={draftVal}
                      onChange={(e) => setKeyDrafts((prev) => ({ ...prev, [prov]: e.target.value }))}
                    />
                    <button
                      type="button"
                      disabled={isSavingKey || !draftVal.trim()}
                      onClick={() => void handleSaveApiKey(prov, draftVal.trim())}
                      className="studio-btn studio-btn-accent !py-1 !px-2.5 !text-[10.5px]"
                    >
                      {isSavingKey ? <Loader2 size={11} className="animate-spin" /> : tx("Guardar clave")}
                    </button>
                    {lib.hasApiKey && (
                      <button
                        type="button"
                        disabled={isSavingKey}
                        onClick={() => void handleSaveApiKey(prov, null)}
                        className="studio-btn !py-1 !px-2 !text-[10.5px]"
                        style={{ color: "#f87171" }}
                        title={tx("Eliminar API Key guardada")}
                      >
                        <Trash2 size={11} />
                      </button>
                    )}
                    {lib.apiKeyUrl && (
                      <a
                        href={lib.apiKeyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] inline-flex items-center gap-1 hover:underline shrink-0"
                        style={{ color: "var(--accent-teal)" }}
                      >
                        {tx("Obtener clave gratis")} <ExternalLink size={9} />
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
