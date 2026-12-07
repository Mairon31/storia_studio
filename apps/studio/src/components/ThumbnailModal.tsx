import React, { useState } from "react";
import { Download, Image as ImageIcon, Loader2, Sparkles, X } from "lucide-react";
import { studioApi } from "../lib/api";
import { useStudioStore } from "../store/useStudioStore";
import { tx, useUiText } from "../i18n";

export const ThumbnailModal: React.FC = () => {
  useUiText();
  const open = useStudioStore((s) => s.thumbnailModalOpen);
  const setOpen = useStudioStore((s) => s.setThumbnailModalOpen);
  const project = useStudioStore((s) => s.project);
  const currentTime = useStudioStore((s) => s.currentTime);
  const setBusyNotice = useStudioStore((s) => s.setBusyNotice);

  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16" | "1:1">("16:9");
  const [headline, setHeadline] = useState("");
  const [subheadline, setSubheadline] = useState("");
  const [badgeText, setBadgeText] = useState("");
  const [accentColor, setAccentColor] = useState("#f7c8d6");
  const [textColor, setTextColor] = useState("#ffffff");
  const [contrastBoost, setContrastBoost] = useState(1.14);
  const [saturationBoost, setSaturationBoost] = useState(1.16);
  const [vignette, setVignette] = useState(true);
  const [borderAccent, setBorderAccent] = useState(false);
  const [burnSubtitles, setBurnSubtitles] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    filename: string;
    downloadUrl: string;
    width: number;
    height: number;
    pngDataUrl: string;
  } | null>(null);

  if (!open) return null;

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    try {
      const res = await studioApi.generateThumbnail(project.id, {
        timeSec: Number(currentTime.toFixed(3)),
        aspectRatio,
        headline: headline.trim() || undefined,
        subheadline: subheadline.trim() || undefined,
        badgeText: badgeText.trim() || undefined,
        accentColor,
        textColor,
        contrastBoost,
        saturationBoost,
        vignette,
        borderAccent,
        burnSubtitles,
      });
      setResult(res);
      setBusyNotice(tx("Miniatura generada: {{v0}} ({{v1}}×{{v2}})", { v0: res.filename, v1: res.width, v2: res.height }));
      window.setTimeout(() => setBusyNotice(null), 2800);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4"
      style={{ background: "rgba(5, 7, 12, 0.72)", backdropFilter: "blur(6px)" }}
      onClick={() => setOpen(false)}
    >
      <div
        className="glass-elevated w-full max-w-[760px] max-h-[92dvh] overflow-y-auto rounded-2xl p-4 sm:p-5 flex flex-col gap-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ImageIcon size={16} style={{ color: "var(--accent-teal)" }} />
            <div>
              <h2 className="text-[14.5px] font-bold">{tx("Generador de Miniaturas y Portadas")}</h2>
              <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                {tx("Captura el fotograma actual (")}{currentTime.toFixed(2)}{tx("s) con titular, contraste y formato listo para YouTube, Reels o TikTok.")}{" "}</p>
            </div>
          </div>
          <button className="studio-btn !p-1.5" onClick={() => setOpen(false)}>
            <X size={15} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Controls */}
          <div className="flex flex-col gap-2.5">
            <div className="grid grid-cols-3 gap-1.5">
              {(["16:9", "9:16", "1:1"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setAspectRatio(r)}
                  className={`studio-btn !py-1.5 !text-[11px] ${aspectRatio === r ? "studio-btn-accent" : ""}`}
                >
                  {r === "16:9" ? tx("16:9 YouTube") : r === "9:16" ? tx("9:16 Reels") : tx("1:1 Feed")}
                </button>
              ))}
            </div>

            <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
              {tx("Titular grande (opcional)")}{" "}<input
                className="studio-input"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder={tx("Ej: EL ERROR QUE NADIE VIO")}
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {tx("Subtítulo (opcional)")}{" "}<input
                  className="studio-input"
                  value={subheadline}
                  onChange={(e) => setSubheadline(e.target.value)}
                  placeholder={tx("Historia completa")}
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {tx("Etiqueta / Badge")}{" "}<input
                  className="studio-input"
                  value={badgeText}
                  onChange={(e) => setBadgeText(e.target.value)}
                  placeholder={tx("NUEVO · EP. 15")}
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1 text-[10.5px]" style={{ color: "var(--text-secondary)" }}>
                {tx("Contraste (")}{contrastBoost.toFixed(2)}×)
                <input
                  type="range"
                  min={0.9}
                  max={1.45}
                  step={0.02}
                  value={contrastBoost}
                  onChange={(e) => setContrastBoost(Number(e.target.value))}
                />
              </label>
              <label className="flex flex-col gap-1 text-[10.5px]" style={{ color: "var(--text-secondary)" }}>
                {tx("Saturación (")}{saturationBoost.toFixed(2)}×)
                <input
                  type="range"
                  min={0.9}
                  max={1.6}
                  step={0.02}
                  value={saturationBoost}
                  onChange={(e) => setSaturationBoost(Number(e.target.value))}
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[10.5px]" style={{ color: "var(--text-secondary)" }}>
              <label className="flex items-center gap-2">
                <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-5 h-5 rounded border-0 bg-transparent" />
                {tx("Color acento")}{" "}</label>
              <label className="flex items-center gap-2">
                <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-5 h-5 rounded border-0 bg-transparent" />
                {tx("Color titular")}{" "}</label>
            </div>

            <div className="flex flex-wrap gap-3 text-[11px]">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={vignette} onChange={(e) => setVignette(e.target.checked)} />
                {tx("Viñeta")}{" "}</label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={borderAccent} onChange={(e) => setBorderAccent(e.target.checked)} />
                {tx("Marco de acento")}{" "}</label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={burnSubtitles} onChange={(e) => setBurnSubtitles(e.target.checked)} />
                {tx("Incluir subtítulos")}{" "}</label>
            </div>

            {error && (
              <div className="rounded-lg px-2.5 py-1.5 text-[10.5px]" style={{ background: "rgba(255,100,112,0.14)", color: "#fecaca" }}>
                {error}
              </div>
            )}

            <button
              type="button"
              disabled={generating}
              onClick={() => void handleGenerate()}
              className="studio-btn studio-btn-accent w-full !py-2 !text-[12px] font-semibold mt-1"
            >
              {generating ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
              {generating ? tx("Renderizando miniatura…") : tx("Generar miniatura PNG")}
            </button>
          </div>

          {/* Preview */}
          <div
            className="rounded-xl p-3 flex flex-col items-center justify-center gap-3 min-h-[260px]"
            style={{ background: "rgba(0,0,0,0.34)", border: "1px solid var(--border-subtle)" }}
          >
            {result ? (
              <>
                <img
                  src={result.pngDataUrl}
                  alt={result.filename}
                  className="max-h-[300px] max-w-full rounded-lg shadow-lg object-contain border border-white/10"
                />
                <div className="flex items-center justify-between w-full gap-2 text-[10.5px] font-mono-code">
                  <span className="truncate" style={{ color: "var(--text-secondary)" }}>
                    {result.width}×{result.height} · {result.filename}
                  </span>
                  <a
                    href={result.downloadUrl}
                    download={result.filename}
                    className="studio-btn studio-btn-accent !py-1 !px-2.5 !text-[10.5px] shrink-0"
                  >
                    <Download size={12} /> {tx("Descargar PNG")}{" "}</a>
                </div>
              </>
            ) : (
              <div className="text-center text-[11.5px] px-4" style={{ color: "var(--text-muted)" }}>
                {tx("Configura el formato y titular, luego pulsa")}{" "}<strong>{tx("Generar miniatura PNG")}</strong> {tx("para ver el resultado aquí.")}{" "}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
