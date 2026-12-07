import React, { useEffect, useState } from "react";
import type { ProjectSummary } from "../lib/api";

interface ProjectCoverPreviewProps {
  project: Pick<ProjectSummary, "id" | "name" | "aspectRatio" | "preview">;
  /** card = full 16:10 grid card cover, compact = medium horizontal thumbnail, mini = small square sidebar thumbnail */
  size?: "card" | "compact" | "mini";
  className?: string;
}

/**
 * Displays a project's real cover image (WebGL2 capture, export thumbnail, or scene-1 SVG/image artwork)
 * with aspect-accurate framing, or falls back smoothly to an authentic stylistic mini-poster built from
 * the project's actual scene-1 palette, mood, and headline.
 */
export const ProjectCoverPreview: React.FC<ProjectCoverPreviewProps> = ({
  project,
  size = "card",
  className = "",
}) => {
  const preview = project.preview;
  const coverUrl = preview?.coverUrl ?? null;
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [coverUrl]);

  const isVertical = project.aspectRatio === "9:16";
  const isSquare = project.aspectRatio === "1:1";
  const bgTop = preview?.bgTop || "#1a2036";
  const bgBottom = preview?.bgBottom || "#0a0d16";
  const accent = preview?.accentColor || "#f7c8d6";
  const headline = preview?.headline || project.name;
  const sub = preview?.subtitleSnippet || null;

  // 1. REAL COVER IMAGE (captured WebGL2 frame, exported thumbnail/capture PNG, or scene 1 SVG/image asset)
  if (coverUrl && !imgFailed) {
    if (size === "mini") {
      return (
        <div
          className={`relative overflow-hidden rounded-lg shrink-0 ${className}`}
          style={{ background: `linear-gradient(155deg, ${bgTop}, ${bgBottom})` }}
        >
          <img
            src={coverUrl}
            alt={project.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        </div>
      );
    }

    if (isVertical && size === "card") {
      return (
        <div
          className={`relative w-full h-full overflow-hidden flex items-center justify-center ${className}`}
          style={{ background: `linear-gradient(160deg, ${bgTop} 0%, ${bgBottom} 100%)` }}
        >
          {/* Ambient blurred echo of vertical cover */}
          <img
            src={coverUrl}
            alt=""
            aria-hidden="true"
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover scale-125 blur-xl opacity-35 saturate-125 pointer-events-none select-none"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle at 50% 45%, rgba(0,0,0,0.08) 0%, rgba(7,8,12,0.72) 100%)",
            }}
          />
          {/* Crisp centered 9:16 vertical poster */}
          <div className="relative z-10 h-[86%] aspect-[9/16] rounded-lg overflow-hidden shadow-2xl ring-1 ring-white/15 transition-transform duration-300 ease-out group-hover:scale-[1.04]">
            <img
              src={coverUrl}
              alt={project.name}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          </div>
          {/* Bottom subtle fade for duration/format readability */}
          <div
            className="absolute inset-x-0 bottom-0 h-12 pointer-events-none z-10"
            style={{ background: "linear-gradient(to top, rgba(7,8,12,0.75), transparent)" }}
          />
        </div>
      );
    }

    return (
      <div
        className={`relative w-full h-full overflow-hidden ${className}`}
        style={{ background: `linear-gradient(160deg, ${bgTop} 0%, ${bgBottom} 100%)` }}
      >
        <img
          src={coverUrl}
          alt={project.name}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
        <div
          className="absolute inset-x-0 bottom-0 h-12 pointer-events-none"
          style={{ background: "linear-gradient(to top, rgba(7,8,12,0.72), transparent)" }}
        />
      </div>
    );
  }

  // 2. AUTHENTIC PROCEDURAL MINI-STAGE POSTER (built from real Scene 1 palette, mood & headline)
  const moodGlow =
    preview?.mood === "gold"
      ? "rgba(255, 212, 71, 0.24)"
      : preview?.mood === "ice"
        ? "rgba(56, 189, 248, 0.22)"
        : preview?.mood === "day"
          ? "rgba(255, 255, 255, 0.16)"
          : "rgba(247, 200, 214, 0.18)";

  if (size === "mini") {
    return (
      <div
        className={`relative overflow-hidden rounded-lg shrink-0 flex items-center justify-center ${className}`}
        style={{
          background: `radial-gradient(circle at 30% 25%, ${moodGlow}, transparent 68%), linear-gradient(155deg, ${bgTop} 0%, ${bgBottom} 100%)`,
        }}
      >
        <span
          className="text-[8.5px] font-mono-code font-bold tracking-tight"
          style={{ color: accent }}
        >
          {preview?.styleCode || "ST"}
        </span>
      </div>
    );
  }

  const posterAspectClass = isVertical
    ? "h-[84%] aspect-[9/16]"
    : isSquare
      ? "h-[80%] aspect-square"
      : "w-[86%] aspect-[16/9]";

  return (
    <div
      className={`relative w-full h-full overflow-hidden flex items-center justify-center ${className}`}
      style={{
        background: `radial-gradient(ellipse at 50% 20%, ${moodGlow}, transparent 70%), linear-gradient(165deg, ${bgTop} 0%, ${bgBottom} 100%)`,
      }}
    >
      {/* Subtle film-grid texture */}
      <div
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.8) 0.75px, transparent 0.75px)",
          backgroundSize: "14px 14px",
        }}
      />

      {/* Framed Mini Stage Preview */}
      <div
        className={`relative z-10 ${posterAspectClass} rounded-lg overflow-hidden flex flex-col justify-between p-2.5 shadow-xl ring-1 ring-white/15 transition-transform duration-300 ease-out group-hover:scale-[1.04]`}
        style={{
          background: `radial-gradient(circle at 50% 30%, ${moodGlow}, transparent 70%), linear-gradient(170deg, ${bgTop} 0%, ${bgBottom} 100%)`,
        }}
      >
        <div className="flex items-center justify-between gap-1">
          <span
            className="text-[7.5px] font-mono-code font-bold px-1 py-0.5 rounded bg-black/45"
            style={{ color: accent }}
          >
            {preview?.styleCode || "ST"}
          </span>
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: accent, opacity: 0.8 }}
          />
        </div>

        <div className="flex flex-col items-center text-center gap-1 my-auto px-0.5">
          <div
            className={`font-extrabold leading-[1.12] tracking-tight line-clamp-3 ${
              isVertical ? "text-[9.5px]" : "text-[11px]"
            }`}
            style={{
              color: "#ffffff",
              textShadow: "0 2px 10px rgba(0,0,0,0.65)",
            }}
          >
            {headline}
          </div>
          {sub && size === "card" && (
            <div className="text-[7.5px] leading-tight line-clamp-1 opacity-75 text-white/90">
              {sub}
            </div>
          )}
        </div>

        {/* Minimalist animated-caption bar accent */}
        <div className="flex items-center justify-center gap-1 pt-0.5">
          <span className="h-1 w-5 rounded-full" style={{ background: accent }} />
          <span className="h-1 w-2.5 rounded-full bg-white/30" />
        </div>
      </div>

      <div
        className="absolute inset-x-0 bottom-0 h-10 pointer-events-none"
        style={{ background: "linear-gradient(to top, rgba(7,8,12,0.65), transparent)" }}
      />
    </div>
  );
};
