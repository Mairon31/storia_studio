import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Loader2, Palette, Plus, Sparkles, Trash2, X } from "lucide-react";
import {
  FLAGSHIP_ANIMATION_STYLE_LIST,
  normalizeAnimationStyleId,
  OPUSCAR_ANIMATION_STYLE_LIST,
  SUBTITLE_STYLE_PRESETS,
} from "@storia/schema";
import { BrandKit, BrandKitInput, studioApi } from "../lib/api";
import { GOOGLE_FONT_PRESETS, useInstalledFonts } from "../lib/fonts";
import { useStudioStore } from "../store/useStudioStore";
import { tx, useUiText } from "../i18n";

export const BrandKitsModal: React.FC = () => {
  useUiText();
  const open = useStudioStore((s) => s.brandKitsModalOpen);
  const setOpen = useStudioStore((s) => s.setBrandKitsModalOpen);
  const project = useStudioStore((s) => s.project);
  const setProjectFromRemote = useStudioStore((s) => s.setProjectFromRemote);
  const setBusyNotice = useStudioStore((s) => s.setBusyNotice);
  const installedFonts = useInstalledFonts();
  const customFontFamilies = useMemo(() => {
    const presetLower = new Set(GOOGLE_FONT_PRESETS.map((f) => f.toLowerCase()));
    const set = new Set<string>();
    for (const sf of installedFonts) {
      if (sf.source === "bundled" || !sf.family?.trim()) continue;
      if (!presetLower.has(sf.family.trim().toLowerCase())) {
        set.add(sf.family.trim());
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [installedFonts]);

  const [kits, setKits] = useState<BrandKit[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [applyingId, setApplyingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Form state for creating/updating a kit from current project or custom values
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [name, setName] = useState("Mi Canal");
  const [description, setDescription] = useState("");
  const [bgColor, setBgColor] = useState("#121622");
  const [primaryColor, setPrimaryColor] = useState("#f7c8d6");
  const [accentColor, setAccentColor] = useState("#4ce6c8");
  const [textColor, setTextColor] = useState("#ffffff");
  const [strokeColor, setStrokeColor] = useState("#0a0d16");
  const [fontFamily, setFontFamily] = useState("Figtree");
  const [headingFont, setHeadingFont] = useState("Anton");
  const [animationStyle, setAnimationStyle] = useState("storia_editorial");
  const [subtitlePresetId, setSubtitlePresetId] = useState("capcut_bold_pop");
  const [aspectRatio, setAspectRatio] = useState<"9:16" | "16:9" | "1:1">("9:16");
  const [fps, setFps] = useState<24 | 30 | 60>(30);
  const [wmEnabled, setWmEnabled] = useState(false);
  const [wmText, setWmText] = useState("@mi_canal");
  const [wmPos, setWmPos] = useState<"top_left" | "top_right" | "bottom_left" | "bottom_right">("top_right");

  const loadKits = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await studioApi.listBrandKits();
      setKits(res.kits);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      void loadKits();
    }
  }, [open, loadKits]);

  if (!open) return null;

  const captureFromCurrentProject = () => {
    setEditingId(undefined);
    setName(`${project.name} Kit`);
    setDescription(tx("Capturado desde el proyecto actual"));
    setBgColor(project.canvas.backgroundColor || "#121622");
    setPrimaryColor(project.subtitles.style.activeWordColor || "#f7c8d6");
    setTextColor(project.subtitles.style.color || "#ffffff");
    setStrokeColor(project.subtitles.style.strokeColor || "#0a0d16");
    setFontFamily(project.subtitles.style.fontFamily || "Figtree");
    setAnimationStyle(normalizeAnimationStyleId(project.animationStyle));
    setAspectRatio(
      project.canvas.aspectRatio === "16:9" || project.canvas.aspectRatio === "1:1"
        ? project.canvas.aspectRatio
        : "9:16",
    );
    setFps(project.canvas.fps === 24 || project.canvas.fps === 60 ? project.canvas.fps : 30);
  };

  const loadKitIntoForm = (kit: BrandKit) => {
    setEditingId(kit.id);
    setName(kit.name);
    setDescription(kit.description);
    setBgColor(kit.palette.background);
    setPrimaryColor(kit.palette.primary);
    setAccentColor(kit.palette.accent);
    setTextColor(kit.palette.text);
    setStrokeColor(kit.palette.stroke);
    setFontFamily(kit.fontFamily);
    setHeadingFont(kit.headingFont);
    setAnimationStyle(normalizeAnimationStyleId(kit.animationStyle));
    setSubtitlePresetId(kit.subtitlePresetId);
    setAspectRatio(kit.aspectRatio === "16:9" || kit.aspectRatio === "1:1" ? kit.aspectRatio : "9:16");
    setFps(kit.fps);
    setWmEnabled(Boolean(kit.watermark?.enabled));
    setWmText(kit.watermark?.text ?? "@mi_canal");
    setWmPos(kit.watermark?.position ?? "top_right");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const payload: BrandKitInput = {
        ...(editingId ? { id: editingId } : {}),
        name: name.trim(),
        description: description.trim(),
        palette: {
          background: bgColor,
          primary: primaryColor,
          accent: accentColor,
          text: textColor,
          stroke: strokeColor,
        },
        fontFamily,
        headingFont,
        animationStyle,
        subtitlePresetId,
        aspectRatio,
        fps,
        watermark: {
          enabled: wmEnabled,
          text: wmText.trim() || "@mi_canal",
          position: wmPos,
          opacity: 0.72,
        },
      };
      const res = await studioApi.saveBrandKit(payload);
      setKits(res.kits);
      setEditingId(res.kit.id);
      setBusyNotice(tx("Kit de Marca \"{{v0}}\" guardado.", { v0: res.kit.name }));
      window.setTimeout(() => setBusyNotice(null), 2600);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  const handleApply = async (kit: BrandKit) => {
    setApplyingId(kit.id);
    setError(null);
    try {
      const res = await studioApi.applyBrandKit(project.id, kit.id);
      setProjectFromRemote(res.project, res.receipt);
      setBusyNotice(tx("Kit de Marca \"{{v0}}\" aplicado al proyecto.", { v0: kit.name }));
      window.setTimeout(() => setBusyNotice(null), 2800);
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setApplyingId(null);
    }
  };

  const handleDelete = async (kitId: string) => {
    try {
      const res = await studioApi.deleteBrandKit(kitId);
      setKits(res.kits);
      if (editingId === kitId) setEditingId(undefined);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4"
      style={{ background: "rgba(5, 7, 12, 0.72)", backdropFilter: "blur(6px)" }}
      onClick={() => setOpen(false)}
    >
      <div
        className="glass-elevated w-full max-w-[820px] max-h-[92dvh] rounded-2xl flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="px-4 py-3 border-b flex items-center justify-between gap-3 shrink-0"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div className="flex items-center gap-2">
            <Sparkles size={15} style={{ color: "var(--accent-primary)" }} />
            <div>
              <h2 className="text-[14px] font-bold">{tx("Kits de Marca (Brand Kits)")}</h2>
              <p className="text-[10.5px]" style={{ color: "var(--text-muted)" }}>
                {tx("Guarda identidad visual reutilizable por canal (paleta, fuentes, estilo, subtítulos y marca de agua) — aplicable en 1 clic o vía MCP.")}{" "}</p>
            </div>
          </div>
          <button className="studio-btn !p-1.5" onClick={() => setOpen(false)}>
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[270px_1fr] overflow-y-auto">
          {/* Left: Saved Kits list */}
          <div
            className="p-3 border-b md:border-b-0 md:border-r flex flex-col gap-2"
            style={{ borderColor: "var(--border-subtle)", background: "rgba(0,0,0,0.16)" }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
                {tx("Guardados (")}{kits.length})
              </span>
              <button
                type="button"
                className="studio-btn !py-1 !px-2 !text-[10.5px]"
                onClick={captureFromCurrentProject}
                title={tx("Rellenar formulario desde el proyecto actual")}
              >
                <Plus size={11} /> {tx("Del proyecto")}{" "}</button>
            </div>

            {loading ? (
              <div className="py-6 flex items-center justify-center gap-2 text-[11px]" style={{ color: "var(--text-muted)" }}>
                <Loader2 size={13} className="animate-spin" /> {tx("Cargando…")}{" "}</div>
            ) : kits.length === 0 ? (
              <div
                className="rounded-xl p-4 text-center text-[11px]"
                style={{ background: "var(--glass-hover)", color: "var(--text-muted)" }}
              >
                {tx("Aún no tienes Kits de Marca. Crea uno a la derecha o captura el estilo del proyecto actual.")}{" "}</div>
            ) : (
              kits.map((kit) => (
                <div
                  key={kit.id}
                  onClick={() => loadKitIntoForm(kit)}
                  className="rounded-xl p-2.5 cursor-pointer flex flex-col gap-2 transition-colors"
                  style={{
                    background: editingId === kit.id ? "var(--glass-active)" : "var(--glass-hover)",
                    border: `1px solid ${editingId === kit.id ? "var(--accent-primary)" : "var(--border-subtle)"}`,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[12px] font-semibold truncate">{tx(kit.name)}</div>
                      <div className="text-[9.5px] font-mono-code truncate" style={{ color: "var(--text-muted)" }}>
                        {kit.aspectRatio} · {kit.fps}{tx("fps ·")}{" "}{kit.fontFamily}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {[kit.palette.background, kit.palette.primary, kit.palette.accent].map((c, idx) => (
                        <span
                          key={idx}
                          className="w-3.5 h-3.5 rounded-full border border-white/25"
                          style={{ background: c }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      disabled={applyingId === kit.id}
                      onClick={() => void handleApply(kit)}
                      className="studio-btn studio-btn-accent flex-1 !py-1 !text-[10.5px]"
                    >
                      {applyingId === kit.id ? <Loader2 size={11} className="animate-spin" /> : <Check size={11} />}
                      {tx("Aplicar ahora")}{" "}</button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(kit.id)}
                      className="studio-btn !p-1"
                      style={{ color: "var(--accent-danger)" }}
                      title={tx("Eliminar kit")}
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Right: Kit Editor Form */}
          <form onSubmit={handleSave} className="p-4 flex flex-col gap-3">
            {error && (
              <div
                className="rounded-lg px-3 py-1.5 text-[11px]"
                style={{ background: "rgba(255,100,112,0.14)", color: "#fecaca" }}
              >
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {tx("Nombre del Kit / Canal")}{" "}<input
                  required
                  className="studio-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={tx("Ej: Episodum Reels")}
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {tx("Descripción breve")}{" "}<input
                  className="studio-input"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={tx("Paleta editorial alto contraste")}
                />
              </label>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {[
                { label: "Fondo", val: bgColor, set: setBgColor },
                { label: "Primario", val: primaryColor, set: setPrimaryColor },
                { label: "Acento", val: accentColor, set: setAccentColor },
                { label: "Texto", val: textColor, set: setTextColor },
                { label: "Borde", val: strokeColor, set: setStrokeColor },
              ].map((c) => (
                <label key={c.label} className="flex flex-col gap-1 text-[10px]" style={{ color: "var(--text-secondary)" }}>
                  {tx(c.label)}
                  <div className="flex items-center gap-1.5 rounded-lg px-1.5 py-1 bg-black/25 border" style={{ borderColor: "var(--border-subtle)" }}>
                    <input
                      type="color"
                      value={c.val}
                      onChange={(e) => c.set(e.target.value)}
                      className="w-5 h-5 rounded cursor-pointer bg-transparent border-0 p-0"
                    />
                    <span className="font-mono-code text-[9.5px] truncate">{c.val}</span>
                  </div>
                </label>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {tx("Estilo de Animación")}{" "}<select className="studio-input" value={animationStyle} onChange={(e) => setAnimationStyle(e.target.value)}>
                  <optgroup label={`${tx("Insignia Storia")} (${FLAGSHIP_ANIMATION_STYLE_LIST.length})`} style={{ background: "#14161c", color: "#94a3b8" }}>
                    {FLAGSHIP_ANIMATION_STYLE_LIST.map((st) => (
                      <option key={st.id} value={st.id} style={{ background: "#14161c", color: "#f3f4f6" }}>
                        {st.code} · {st.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label={`${tx("Opuscar Film Library")} (${OPUSCAR_ANIMATION_STYLE_LIST.length})`} style={{ background: "#14161c", color: "#94a3b8" }}>
                    {OPUSCAR_ANIMATION_STYLE_LIST.map((st) => (
                      <option key={st.id} value={st.id} style={{ background: "#14161c", color: "#f3f4f6" }}>
                        {st.code} · {st.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </label>

              <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {tx("Fuente principal")}{" "}<select className="studio-input" value={fontFamily} onChange={(e) => setFontFamily(e.target.value)}>
                  {customFontFamilies.length > 0 && (
                    <optgroup label={tx("Mis fuentes instaladas")}>
                      {customFontFamilies.map((f) => (
                        <option key={`custom-${f}`} value={f} style={{ background: "#14161c", color: "#f3f4f6" }}>
                          {f}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  <optgroup label={tx("Catálogo estándar")}>
                    {GOOGLE_FONT_PRESETS.map((f) => (
                      <option key={f} value={f} style={{ background: "#14161c", color: "#f3f4f6" }}>
                        {f}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </label>

              <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {tx("Preset de Subtítulos")}{" "}<select className="studio-input" value={subtitlePresetId} onChange={(e) => setSubtitlePresetId(e.target.value)}>
                  {SUBTITLE_STYLE_PRESETS.map((p) => (
                    <option key={p.id} value={p.id} style={{ background: "#14161c", color: "#f3f4f6" }}>
                      {tx(p.name)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {tx("Formato")}{" "}<select
                  className="studio-input"
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value as "9:16" | "16:9" | "1:1")}
                >
                  <option value="9:16" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("9:16 Vertical")}</option>
                  <option value="16:9" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("16:9 Horizontal")}</option>
                  <option value="1:1" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("1:1 Cuadrado")}</option>
                </select>
              </label>

              <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                FPS
                <select
                  className="studio-input"
                  value={fps}
                  onChange={(e) => setFps(Number(e.target.value) as 24 | 30 | 60)}
                >
                  <option value={24} style={{ background: "#14161c", color: "#f3f4f6" }}>24 FPS</option>
                  <option value={30} style={{ background: "#14161c", color: "#f3f4f6" }}>30 FPS</option>
                  <option value={60} style={{ background: "#14161c", color: "#f3f4f6" }}>60 FPS</option>
                </select>
              </label>

              <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {tx("Fuente titulares")}{" "}<select className="studio-input" value={headingFont} onChange={(e) => setHeadingFont(e.target.value)}>
                  {customFontFamilies.length > 0 && (
                    <optgroup label={tx("Mis fuentes instaladas")}>
                      {customFontFamilies.map((f) => (
                        <option key={`custom-h-${f}`} value={f} style={{ background: "#14161c", color: "#f3f4f6" }}>
                          {f}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  <optgroup label={tx("Catálogo estándar")}>
                    {GOOGLE_FONT_PRESETS.map((f) => (
                      <option key={f} value={f} style={{ background: "#14161c", color: "#f3f4f6" }}>
                        {f}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </label>
            </div>

            {/* Watermark config */}
            <div
              className="rounded-xl p-3 flex flex-col gap-2"
              style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}
            >
              <label className="flex items-center gap-2 text-[11.5px] font-medium cursor-pointer">
                <input type="checkbox" checked={wmEnabled} onChange={(e) => setWmEnabled(e.target.checked)} />
                {tx("Incluir marca de agua de texto en todas las escenas")}{" "}</label>
              {wmEnabled && (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    className="studio-input"
                    value={wmText}
                    onChange={(e) => setWmText(e.target.value)}
                    placeholder={tx("@mi_canal")}
                  />
                  <select
                    className="studio-input"
                    value={wmPos}
                    onChange={(e) => setWmPos(e.target.value as typeof wmPos)}
                  >
                    <option value="top_right" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Superior derecha")}</option>
                    <option value="top_left" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Superior izquierda")}</option>
                    <option value="bottom_right" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Inferior derecha")}</option>
                    <option value="bottom_left" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Inferior izquierda")}</option>
                  </select>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              {editingId && (
                <button
                  type="button"
                  className="studio-btn !px-3 !py-1.5 !text-[11px]"
                  onClick={() => setEditingId(undefined)}
                >
                  {tx("Crear nuevo")}{" "}</button>
              )}
              <button type="submit" disabled={saving} className="studio-btn studio-btn-accent !px-4 !py-1.5 !text-[11.5px]">
                {saving ? <Loader2 size={12} className="animate-spin" /> : <Palette size={12} />}
                {editingId ? tx("Actualizar Kit") : tx("Guardar Kit de Marca")}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
