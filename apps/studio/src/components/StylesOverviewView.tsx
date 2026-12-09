import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clapperboard,
  Compass,
  Copy,
  Cpu,
  ExternalLink,
  FileCode2,
  FileText,
  ImagePlus,
  Layers,
  Loader2,
  Palette,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Type as TypeIcon,
  UserMinus,
  Users,
  X,
} from "lucide-react";
import {
  ANIMATION_STYLE_LIST,
  AnimationStyleId,
  AnimationStylePreset,
  FLAGSHIP_ANIMATION_STYLE_LIST,
  Fps,
  normalizeAnimationStyleId,
  OPUSCAR_ANIMATION_STYLE_LIST,
  OPUSCAR_CATEGORIES,
  StyleCastPolicy,
  StyleCategory,
  StyleCollection,
} from "@storia/schema";
import { tx, useUiText } from "../i18n";
import { studioApi } from "../lib/api";
import { ensureGoogleFontLoaded } from "../lib/fonts";
import { useStudioStore } from "../store/useStudioStore";

const STORIA_CATEGORY_FILTERS: { id: "all" | StyleCategory; label: string }[] = [
  { id: "all", label: "Todos" },
  { id: "editorial", label: "Editorial" },
  { id: "storytelling", label: "Storytelling" },
  { id: "stylized", label: "Estilizado" },
  { id: "infographic", label: "Infografía" },
];

function getCategoryLabel(category: StyleCategory): string {
  switch (category) {
    case "editorial":
      return "Editorial";
    case "storytelling":
      return "Storytelling";
    case "stylized":
      return "Estilizado";
    case "infographic":
      return "Infografía";
  }
}

function getCastPolicyMeta(policy: StyleCastPolicy): {
  label: string;
  tone: "teal" | "gold" | "muted";
  noCastDefault: boolean;
} {
  switch (policy) {
    case "mostly_no_cast":
      return { label: "Sin elenco por defecto", tone: "teal", noCastDefault: true };
    case "minimal_optional":
      return { label: "Elenco opcional", tone: "gold", noCastDefault: false };
    case "story_driven":
      return { label: "Según la historia", tone: "muted", noCastDefault: false };
  }
}

function summarizeShaderBadges(style: AnimationStylePreset): string[] {
  const rh = style.renderHint;
  if (!rh) return [];
  const badges: string[] = [];
  if (rh.spriteTreatment !== "none") badges.push(`sprite:${rh.spriteTreatment}`);
  if (rh.forceNearestSampling) badges.push("nearest-px");
  if (rh.parallaxStrength && rh.parallaxStrength > 1.05) badges.push(`parallax ${rh.parallaxStrength}×`);
  const sh = rh.shader;
  if (sh.pixelateOn) badges.push(`pixel ${sh.virtualHeight ?? 270}p`);
  if (sh.colorLevels) badges.push(`${sh.colorLevels}lvl`);
  if (sh.ditherStrength) badges.push(`dither ${Math.round(sh.ditherStrength * 100)}%`);
  if (sh.scanlines) badges.push(`crt ${Math.round(sh.scanlines * 100)}%`);
  if (sh.paperStrength) badges.push(`paper ${Math.round(sh.paperStrength * 100)}%`);
  if (sh.boilStrength) badges.push(`boil ${Math.round(sh.boilStrength * 100)}%`);
  if (sh.halftoneStrength) badges.push(`halftone ${Math.round(sh.halftoneStrength * 100)}%`);
  if (sh.inkEdgeStrength) badges.push(`ink-edge ${Math.round(sh.inkEdgeStrength * 100)}%`);
  if (sh.dofStrength) badges.push(`dof ${Math.round(sh.dofStrength * 100)}%`);
  if (sh.neonStrength) badges.push(`neon ${Math.round(sh.neonStrength * 100)}%`);
  if (sh.halationStrength) badges.push(`bloom ${Math.round(sh.halationStrength * 100)}%`);
  if (sh.noirStrength) badges.push(`noir ${Math.round(sh.noirStrength * 100)}%`);
  if (sh.sepiaStrength) badges.push(`sepia ${Math.round(sh.sepiaStrength * 100)}%`);
  if (sh.grainStrength) badges.push(`grain ${Math.round(sh.grainStrength * 100)}%`);
  if (sh.filmicStrength) badges.push(`filmic ${Math.round(sh.filmicStrength * 100)}%`);
  if (sh.anamorphicStrength) badges.push(`anamorphic ${Math.round(sh.anamorphicStrength * 100)}%`);
  if (sh.chromaPx) badges.push(`chroma ${sh.chromaPx}px`);
  return badges.slice(0, 8);
}

async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const el = document.createElement("textarea");
    el.value = text;
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

/** Lightweight inline markdown formatter (**bold**, *italic*, `code`, and links) without raw HTML injection. */
function renderInlineMarkdown(line: string): React.ReactNode[] {
  const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)]+\))/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold" style={{ color: "var(--text-primary)" }}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className="font-mono-code text-[11px] px-1.5 py-0.5 rounded"
          style={{
            background: "var(--glass-active)",
            color: "var(--accent-primary)",
            border: "1px solid var(--border-subtle)",
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:opacity-80"
          style={{ color: "var(--accent-teal)" }}
        >
          {linkMatch[1]}
        </a>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

/** Clean, dependency-free renderer for built-in SKILL.md / STYLE.md art direction documents. */
const SkillMarkdownView: React.FC<{ content: string }> = ({ content }) => {
  const blocks = useMemo(() => {
    const lines = content.replace(/\r\n/g, "\n").split("\n");
    const nodes: React.ReactNode[] = [];
    let i = 0;

    if (lines[0]?.trim() === "---") {
      const metaEntries: { k: string; v: string }[] = [];
      let j = 1;
      while (j < lines.length && lines[j]?.trim() !== "---") {
        const m = lines[j]?.match(/^([a-zA-Z0-9_-]+):\s*(.+)$/);
        if (m) metaEntries.push({ k: m[1]!, v: m[2]!.replace(/^["']|["']$/g, "") });
        j++;
      }
      if (j < lines.length && lines[j]?.trim() === "---") {
        if (metaEntries.length > 0) {
          nodes.push(
            <div
              key="frontmatter"
              className="flex flex-wrap gap-1.5 pb-3 mb-4 border-b"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              {metaEntries.map((entry) => (
                <span
                  key={entry.k}
                  className="font-mono-code text-[10px] px-2 py-0.5 rounded-md"
                  style={{
                    background: "var(--glass-surface)",
                    border: "1px solid var(--border-subtle)",
                    color: "var(--text-secondary)",
                  }}
                >
                  <span style={{ color: "var(--text-muted)" }}>{entry.k}:</span> {entry.v}
                </span>
              ))}
            </div>,
          );
        }
        i = j + 1;
      }
    }

    while (i < lines.length) {
      const line = lines[i] ?? "";
      const trimmed = line.trim();

      if (!trimmed) {
        i++;
        continue;
      }

      if (trimmed.startsWith("```")) {
        const lang = trimmed.slice(3).trim();
        const codeLines: string[] = [];
        i++;
        while (i < lines.length && !lines[i]!.trim().startsWith("```")) {
          codeLines.push(lines[i]!);
          i++;
        }
        i++;
        nodes.push(
          <div
            key={`code-${i}`}
            className="my-3 rounded-xl overflow-hidden border"
            style={{
              background: "rgba(6, 8, 14, 0.72)",
              borderColor: "var(--border-subtle)",
            }}
          >
            {lang && (
              <div
                className="px-3 py-1 text-[9.5px] font-mono-code uppercase tracking-wider border-b"
                style={{
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-muted)",
                  background: "rgba(255,255,255,0.03)",
                }}
              >
                {lang}
              </div>
            )}
            <pre className="p-3 overflow-x-auto text-[11px] leading-relaxed font-mono-code text-[#e6edf7]">
              <code>{codeLines.join("\n")}</code>
            </pre>
          </div>,
        );
        continue;
      }

      if (trimmed.startsWith("|") && i + 1 < lines.length && /^\|[\s:|-]+\|$/.test(lines[i + 1]!.trim())) {
        const headerCells = trimmed
          .split("|")
          .slice(1, -1)
          .map((c) => c.trim());
        i += 2;
        const rows: string[][] = [];
        while (i < lines.length && lines[i]!.trim().startsWith("|")) {
          rows.push(
            lines[i]!
              .trim()
              .split("|")
              .slice(1, -1)
              .map((c) => c.trim()),
          );
          i++;
        }
        nodes.push(
          <div
            key={`tbl-${i}`}
            className="my-3 overflow-x-auto rounded-xl border"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <table className="w-full text-left border-collapse text-[11.5px]">
              <thead>
                <tr style={{ background: "var(--glass-surface)" }}>
                  {headerCells.map((hc, ci) => (
                    <th
                      key={ci}
                      className="px-3 py-2 font-semibold border-b"
                      style={{ borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
                    >
                      {renderInlineMarkdown(hc)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, ri) => (
                  <tr
                    key={ri}
                    className="border-b last:border-b-0"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    {row.map((cell, ci) => (
                      <td key={ci} className="px-3 py-1.5 align-top" style={{ color: "var(--text-secondary)" }}>
                        {renderInlineMarkdown(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>,
        );
        continue;
      }

      if (trimmed.startsWith("# ")) {
        nodes.push(
          <h2
            key={`h1-${i}`}
            className="text-[18px] font-semibold tracking-tight mt-2 mb-2.5"
            style={{ color: "var(--text-primary)" }}
          >
            {renderInlineMarkdown(trimmed.slice(2))}
          </h2>,
        );
        i++;
        continue;
      }
      if (trimmed.startsWith("## ")) {
        nodes.push(
          <h3
            key={`h2-${i}`}
            className="text-[14px] font-semibold tracking-tight mt-5 mb-2 pt-3 border-t"
            style={{ borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
          >
            {renderInlineMarkdown(trimmed.slice(3))}
          </h3>,
        );
        i++;
        continue;
      }
      if (trimmed.startsWith("### ")) {
        nodes.push(
          <h4
            key={`h3-${i}`}
            className="text-[12.5px] font-semibold mt-3.5 mb-1.5"
            style={{ color: "var(--accent-primary)" }}
          >
            {renderInlineMarkdown(trimmed.slice(4))}
          </h4>,
        );
        i++;
        continue;
      }

      if (/^[-*_]{3,}$/.test(trimmed)) {
        nodes.push(<hr key={`hr-${i}`} className="my-4" style={{ borderColor: "var(--border-subtle)" }} />);
        i++;
        continue;
      }

      if (trimmed.startsWith("> ")) {
        const quoteLines: string[] = [];
        while (i < lines.length && lines[i]!.trim().startsWith("> ")) {
          quoteLines.push(lines[i]!.trim().slice(2));
          i++;
        }
        nodes.push(
          <blockquote
            key={`bq-${i}`}
            className="my-2.5 pl-3.5 pr-3 py-2 rounded-r-lg text-[12px] leading-relaxed border-l-2"
            style={{
              borderColor: "var(--accent-primary)",
              background: "var(--glass-surface)",
              color: "var(--text-secondary)",
            }}
          >
            {quoteLines.map((ql, qi) => (
              <p key={qi} className={qi > 0 ? "mt-1" : ""}>
                {renderInlineMarkdown(ql)}
              </p>
            ))}
          </blockquote>,
        );
        continue;
      }

      if (/^[-*+]\s+/.test(trimmed)) {
        const items: string[] = [];
        while (i < lines.length && /^[-*+]\s+/.test(lines[i]!.trim())) {
          items.push(lines[i]!.trim().replace(/^[-*+]\s+/, ""));
          i++;
        }
        nodes.push(
          <ul
            key={`ul-${i}`}
            className="my-2 space-y-1.5 pl-4 list-disc text-[12px] leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            {items.map((item, li) => (
              <li key={li}>{renderInlineMarkdown(item)}</li>
            ))}
          </ul>,
        );
        continue;
      }

      if (/^\d+\.\s+/.test(trimmed)) {
        const items: string[] = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i]!.trim())) {
          items.push(lines[i]!.trim().replace(/^\d+\.\s+/, ""));
          i++;
        }
        nodes.push(
          <ol
            key={`ol-${i}`}
            className="my-2 space-y-1.5 pl-5 list-decimal text-[12px] leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            {items.map((item, li) => (
              <li key={li}>{renderInlineMarkdown(item)}</li>
            ))}
          </ol>,
        );
        continue;
      }

      const paraLines: string[] = [trimmed];
      i++;
      while (
        i < lines.length &&
        lines[i]!.trim() !== "" &&
        !/^(#{1,3}\s|```|> |[-*+]\s|\d+\.\s|\||[-*_]{3,}$)/.test(lines[i]!.trim())
      ) {
        paraLines.push(lines[i]!.trim());
        i++;
      }
      nodes.push(
        <p key={`p-${i}`} className="my-2 text-[12.2px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          {renderInlineMarkdown(paraLines.join(" "))}
        </p>,
      );
    }

    return nodes;
  }, [content]);

  return <div>{blocks}</div>;
};

/** Cover image with crisp 16:9 aspect framing and automatic styled gradient fallback. */
const StyleCoverFrame: React.FC<{
  style: AnimationStylePreset;
  lazy?: boolean;
  className?: string;
  imageClassName?: string;
  children?: React.ReactNode;
}> = ({ style, lazy = false, className = "", imageClassName = "", children }) => {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative aspect-video w-full overflow-hidden select-none ${className}`}
      style={{
        background: `linear-gradient(155deg, ${style.background.gradientTop} 0%, ${style.background.gradientBottom} 100%)`,
      }}
    >
      {!failed ? (
        <img
          src={style.coverImage}
          alt={`${style.name} — ${tx("Portada visual del estilo")}`}
          loading={lazy ? "lazy" : "eager"}
          decoding="async"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover block ${imageClassName}`}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center p-6">
          <div className="flex flex-col items-center gap-2 text-center">
            <span
              className="font-mono-code text-[11px] font-bold px-2.5 py-1 rounded-md tracking-wider"
              style={{ background: style.palette.accent, color: style.palette.bg }}
            >
              {style.code}
            </span>
            <span className="text-[18px] font-semibold" style={{ color: style.palette.ink }}>
              {style.name}
            </span>
          </div>
        </div>
      )}
      {children}
    </div>
  );
};

export const StylesOverviewView: React.FC = () => {
  useUiText();
  const project = useStudioStore((s) => s.project);
  const projectsList = useStudioStore((s) => s.projectsList);
  const appSettings = useStudioStore((s) => s.appSettings);
  const dispatchOps = useStudioStore((s) => s.dispatchOps);
  const createNewProject = useStudioStore((s) => s.createNewProject);
  const setActiveView = useStudioStore((s) => s.setActiveView);
  const setBusyNotice = useStudioStore((s) => s.setBusyNotice);

  // Two-tab collection switcher: Flagship Storia (9) | Opuscar Film Library (98)
  const [collection, setCollection] = useState<StyleCollection>("storia");
  const [storiaCategory, setStoriaCategory] = useState<"all" | StyleCategory>("all");
  const [opuscarCategory, setOpuscarCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Selected style detail modal
  const [selectedStyle, setSelectedStyle] = useState<AnimationStylePreset | null>(null);
  const [detailTab, setDetailTab] = useState<"bible" | "skill">("bible");

  // Global Opuscar guide viewer modal (DIRECTOR.md / TECHNIQUE.md / CREDITS.md)
  const [globalDocFile, setGlobalDocFile] = useState<string | null>(null);

  // Live markdown guide cache (keyed by filename)
  const [guideCache, setGuideCache] = useState<Record<string, string>>({});
  const [guideLoading, setGuideLoading] = useState(false);
  const [guideError, setGuideError] = useState<string | null>(null);

  // Copy feedback indicator
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Quick Create-Project modal
  const [createForStyle, setCreateForStyle] = useState<AnimationStylePreset | null>(null);
  const [newName, setNewName] = useState("");
  const [newAspect, setNewAspect] = useState<"9:16" | "16:9" | "1:1">("9:16");
  const [newRes, setNewRes] = useState<"720p" | "1080p" | "2k" | "4k">("1080p");
  const [newFps, setNewFps] = useState<Fps>(30);
  const [newTemplate, setNewTemplate] = useState<"blank" | "demo">("blank");
  const [creating, setCreating] = useState(false);

  const currentProjectStyleId: AnimationStyleId = normalizeAnimationStyleId(project?.animationStyle);
  const currentProjectStyle =
    ANIMATION_STYLE_LIST.find((s) => s.id === currentProjectStyleId) ?? FLAGSHIP_ANIMATION_STYLE_LIST[0]!;

  const storiaCategoryCounts = useMemo(() => {
    const counts: Record<"all" | StyleCategory, number> = {
      all: FLAGSHIP_ANIMATION_STYLE_LIST.length,
      editorial: 0,
      storytelling: 0,
      stylized: 0,
      infographic: 0,
    };
    for (const st of FLAGSHIP_ANIMATION_STYLE_LIST) {
      counts[st.category] += 1;
    }
    return counts;
  }, []);

  const visibleStoriaStyles = useMemo(
    () =>
      storiaCategory === "all"
        ? FLAGSHIP_ANIMATION_STYLE_LIST
        : FLAGSHIP_ANIMATION_STYLE_LIST.filter((s) => s.category === storiaCategory),
    [storiaCategory],
  );

  const visibleOpuscarStyles = useMemo(() => {
    const terms = searchQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return OPUSCAR_ANIMATION_STYLE_LIST.filter((s) => {
      if (opuscarCategory !== "all" && s.opuscarCategory !== opuscarCategory) return false;
      if (terms.length === 0) return true;
      const hay = [
        s.name,
        s.nameAlt ?? "",
        s.code,
        s.opuscarSlug ?? "",
        s.opuscarCategory ?? "",
        s.opuscarCategoryEs ?? "",
        s.tagline,
        s.demoFilmTitle ?? "",
        s.demoFilmLogline ?? "",
        ...(s.aka ?? []),
        ...(s.uses ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }, [opuscarCategory, searchQuery]);

  const activeList = collection === "storia" ? visibleStoriaStyles : visibleOpuscarStyles;

  const flashCopied = useCallback((key: string) => {
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1600);
  }, []);

  const loadGuideFile = useCallback(
    async (filename: string, force = false) => {
      if (!force && guideCache[filename]) {
        setGuideError(null);
        return;
      }
      setGuideLoading(true);
      setGuideError(null);
      try {
        const res = await studioApi.getDirectorGuide(filename, 65000);
        setGuideCache((prev) => ({ ...prev, [filename]: res.content }));
      } catch (err) {
        setGuideError(err instanceof Error ? err.message : tx("No se pudo cargar la guía desde el servidor."));
      } finally {
        setGuideLoading(false);
      }
    },
    [guideCache],
  );

  useEffect(() => {
    if (!selectedStyle) return;
    ensureGoogleFontLoaded(selectedStyle.typography.headingFont);
    ensureGoogleFontLoaded(selectedStyle.typography.subtitleFont);
    if (detailTab === "skill") {
      void loadGuideFile(selectedStyle.directionGuideFile);
    }
  }, [selectedStyle, detailTab, loadGuideFile]);

  useEffect(() => {
    if (!globalDocFile) return;
    void loadGuideFile(globalDocFile);
  }, [globalDocFile, loadGuideFile]);

  useEffect(() => {
    if (!selectedStyle && !createForStyle && !globalDocFile) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (createForStyle) {
        setCreateForStyle(null);
      } else if (globalDocFile) {
        setGlobalDocFile(null);
      } else if (selectedStyle) {
        setSelectedStyle(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedStyle, createForStyle, globalDocFile]);

  const openDetailModal = (style: AnimationStylePreset, initialTab: "bible" | "skill" = "bible") => {
    setSelectedStyle(style);
    setDetailTab(initialTab);
    setGuideError(null);
  };

  const openCreateModal = (style: AnimationStylePreset) => {
    setCreateForStyle(style);
    setNewName(`${style.name} #${projectsList.length + 1}`);
    setNewAspect(appSettings.defaultAspectRatio);
    setNewRes(appSettings.defaultResolution);
    setNewFps(appSettings.defaultFps);
    setNewTemplate("blank");
  };

  const handleCopyGuideFile = async (filename: string, key: string) => {
    let markdown = guideCache[filename];
    if (!markdown) {
      setGuideLoading(true);
      try {
        const res = await studioApi.getDirectorGuide(filename, 65000);
        markdown = res.content;
        setGuideCache((prev) => ({ ...prev, [filename]: res.content }));
      } catch {
        setGuideLoading(false);
        return;
      } finally {
        setGuideLoading(false);
      }
    }
    const ok = await copyTextSafely(markdown);
    if (ok) flashCopied(key);
  };

  const handleApplyToCurrentProject = (style: AnimationStylePreset) => {
    if (!project) return;
    dispatchOps([
      {
        op: "project.applyAnimationStyle",
        styleId: style.id,
        updateBackgrounds: true,
        updateSubtitles: true,
        updateTransitions: true,
      },
    ]);
    setBusyNotice(tx("Estilo «{{v0}}» aplicado al proyecto actual.", { v0: style.name }));
    window.setTimeout(() => setBusyNotice(null), 2600);
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForStyle || !newName.trim()) return;
    setCreating(true);
    try {
      await createNewProject(newName.trim(), newTemplate, {
        aspectRatio: newAspect,
        resolution: newRes,
        fps: newFps,
      });
      useStudioStore.getState().dispatchOps([
        {
          op: "project.applyAnimationStyle",
          styleId: createForStyle.id,
          updateBackgrounds: true,
          updateSubtitles: true,
          updateTransitions: true,
        },
      ]);
      setCreateForStyle(null);
      setSelectedStyle(null);
      setActiveView("editor");
    } finally {
      setCreating(false);
    }
  };

  const isOpuscarTab = collection === "opuscar";

  return (
    <div className="studio-workspace-container py-7 px-4 sm:px-7">
      {/* Editorial Header */}
      <div className="flex flex-col gap-5 pb-6 border-b" style={{ borderColor: "var(--border-subtle)" }}>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-2">
              <span
                className="inline-flex items-center gap-1.5 text-[10.5px] font-medium uppercase tracking-wider px-2.5 py-0.5 rounded-full"
                style={{
                  background: "var(--glass-surface)",
                  border: "1px solid var(--border-subtle)",
                  color: "var(--accent-primary)",
                }}
              >
                <Sparkles size={11} />
                {ANIMATION_STYLE_LIST.length} {tx("Guía IA")}
              </span>
            </div>
            <h1
              className="text-[24px] sm:text-[28px] font-semibold tracking-tight leading-tight"
              style={{ color: "var(--text-primary)" }}
            >
              {tx("Estilos Visuales y Dirección IA")}
            </h1>
            <p className="mt-2 text-[13px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              {tx(
                "9 estilos nativos insignia + 98 estilos de cine en código de Lemo-Opuscar con portadas reales, paletas exactas, shaders GPU calibrados y guías STYLE.md completas.",
              )}
            </p>
          </div>

          {project && (
            <button
              type="button"
              onClick={() => openDetailModal(currentProjectStyle, "bible")}
              className="self-start lg:self-end flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer shrink-0"
              style={{
                background: "var(--glass-surface)",
                border: "1px solid var(--border-subtle)",
              }}
            >
              <span
                className="w-7 h-7 rounded-lg font-mono-code text-[10px] font-bold flex items-center justify-center shrink-0"
                style={{
                  background: currentProjectStyle.palette.bg,
                  color: currentProjectStyle.palette.accent,
                  border: `1px solid ${currentProjectStyle.palette.accent}55`,
                }}
              >
                {currentProjectStyle.code}
              </span>
              <div className="min-w-0">
                <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                  {tx("Estilo del proyecto actual:")}
                </div>
                <div className="text-[12px] font-medium truncate" style={{ color: "var(--text-primary)" }}>
                  {currentProjectStyle.name}
                </div>
              </div>
              <ArrowUpRight size={13} style={{ color: "var(--text-muted)" }} />
            </button>
          )}
        </div>

        {/* Collection Switcher Tabs: Insignia Storia (9) | Opuscar Film Library (98) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div
            className="inline-flex items-center p-1 rounded-xl border self-start"
            style={{
              background: "var(--glass-surface)",
              borderColor: "var(--border-subtle)",
            }}
            role="tablist"
            aria-label={tx("Estilos Visuales y Dirección IA")}
          >
            <button
              type="button"
              role="tab"
              aria-selected={collection === "storia"}
              onClick={() => setCollection("storia")}
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-[12.5px] font-medium cursor-pointer transition-all"
              style={{
                background: collection === "storia" ? "var(--glass-active)" : "transparent",
                color: collection === "storia" ? "var(--text-primary)" : "var(--text-secondary)",
                boxShadow: collection === "storia" ? "0 1px 2px rgba(0,0,0,0.22)" : "none",
              }}
            >
              <Sparkles size={13.5} style={{ color: collection === "storia" ? "var(--accent-primary)" : "var(--text-muted)" }} />
              <span>{tx("Insignia Storia")}</span>
              <span
                className="font-mono-code text-[10px] px-1.5 py-0.5 rounded-md tabular-nums"
                style={{
                  background: collection === "storia" ? "var(--accent-primary)" : "var(--glass-hover)",
                  color: collection === "storia" ? "var(--accent-ink)" : "var(--text-muted)",
                }}
              >
                {FLAGSHIP_ANIMATION_STYLE_LIST.length}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={collection === "opuscar"}
              onClick={() => setCollection("opuscar")}
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-[12.5px] font-medium cursor-pointer transition-all"
              style={{
                background: collection === "opuscar" ? "var(--glass-active)" : "transparent",
                color: collection === "opuscar" ? "var(--text-primary)" : "var(--text-secondary)",
                boxShadow: collection === "opuscar" ? "0 1px 2px rgba(0,0,0,0.22)" : "none",
              }}
            >
              <Clapperboard size={13.5} style={{ color: collection === "opuscar" ? "var(--accent-teal)" : "var(--text-muted)" }} />
              <span>{tx("Opuscar Film Library")}</span>
              <span
                className="font-mono-code text-[10px] px-1.5 py-0.5 rounded-md tabular-nums"
                style={{
                  background: collection === "opuscar" ? "var(--accent-teal)" : "var(--glass-hover)",
                  color: collection === "opuscar" ? "#071312" : "var(--text-muted)",
                }}
              >
                {OPUSCAR_ANIMATION_STYLE_LIST.length}
              </span>
            </button>
          </div>

          {/* Quick global guide buttons on Opuscar tab */}
          {isOpuscarTab && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setGlobalDocFile("opuscar-director.md")}
                className="studio-btn !px-2.5 !py-1.5 !text-[11px]"
              >
                <FileText size={12} style={{ color: "var(--accent-teal)" }} />
                DIRECTOR.md
              </button>
              <button
                type="button"
                onClick={() => setGlobalDocFile("opuscar-technique.md")}
                className="studio-btn !px-2.5 !py-1.5 !text-[11px]"
              >
                <FileCode2 size={12} style={{ color: "var(--accent-primary)" }} />
                TECHNIQUE.md
              </button>
              <button
                type="button"
                onClick={() => setGlobalDocFile("opuscar-credits.md")}
                className="studio-btn !px-2.5 !py-1.5 !text-[11px]"
              >
                {tx("Créditos")}
              </button>
            </div>
          )}
        </div>

        {/* Filters Area */}
        {!isOpuscarTab ? (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {STORIA_CATEGORY_FILTERS.map((f) => {
              const active = storiaCategory === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStoriaCategory(f.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer"
                  style={{
                    background: active ? "var(--accent-primary)" : "var(--glass-surface)",
                    color: active ? "var(--accent-ink)" : "var(--text-secondary)",
                    border: `1px solid ${active ? "transparent" : "var(--border-subtle)"}`,
                  }}
                >
                  <span>{tx(f.label)}</span>
                  <span className="font-mono-code text-[10px] tabular-nums opacity-75">
                    {storiaCategoryCounts[f.id]}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {/* Search input + live match counter */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <div className="relative flex-1 max-w-md">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: "var(--text-muted)" }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={tx("Buscar entre 98 estilos (nombre, tema, uso, alias…)")}
                  className="studio-input w-full !pl-9 !pr-8 !py-2 !text-[12.5px]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-white/10 cursor-pointer"
                    style={{ color: "var(--text-muted)" }}
                    aria-label={tx("Limpiar búsqueda")}
                    title={tx("Limpiar búsqueda")}
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2 text-[11px]" style={{ color: "var(--text-muted)" }}>
                <span className="font-mono-code tabular-nums">
                  {tx("Mostrando {{v0}} de {{v1}}", {
                    v0: visibleOpuscarStyles.length,
                    v1: OPUSCAR_ANIMATION_STYLE_LIST.length,
                  })}
                </span>
                <span className="hidden sm:inline opacity-40">·</span>
                <span
                  className="text-[10px] px-2 py-0.5 rounded-full"
                  style={{
                    background: "var(--glass-surface)",
                    border: "1px solid var(--border-subtle)",
                    color: "var(--text-secondary)",
                  }}
                >
                  {tx("Solo uso no comercial (CC BY-NC 4.0 en guías)")}
                </span>
              </div>
            </div>

            {/* 15-Category Filter Strip */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              <button
                type="button"
                onClick={() => setOpuscarCategory("all")}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11.5px] font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0"
                style={{
                  background: opuscarCategory === "all" ? "var(--accent-teal)" : "var(--glass-surface)",
                  color: opuscarCategory === "all" ? "#071312" : "var(--text-secondary)",
                  border: `1px solid ${opuscarCategory === "all" ? "transparent" : "var(--border-subtle)"}`,
                }}
              >
                <span>{tx("Todos")}</span>
                <span className="font-mono-code text-[9.5px] tabular-nums opacity-75">
                  {OPUSCAR_ANIMATION_STYLE_LIST.length}
                </span>
              </button>
              {OPUSCAR_CATEGORIES.map((cat) => {
                const active = opuscarCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setOpuscarCategory(cat.id)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11.5px] font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0"
                    style={{
                      background: active ? "var(--accent-teal)" : "var(--glass-surface)",
                      color: active ? "#071312" : "var(--text-secondary)",
                      border: `1px solid ${active ? "transparent" : "var(--border-subtle)"}`,
                    }}
                  >
                    <span>{tx(cat.labelEs)}</span>
                    <span className="font-mono-code text-[9.5px] tabular-nums opacity-75">{cat.count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Empty search state */}
      {activeList.length === 0 ? (
        <div
          className="mt-10 rounded-2xl p-10 border flex flex-col items-center justify-center gap-3 text-center"
          style={{
            background: "var(--glass-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <Search size={22} style={{ color: "var(--text-muted)" }} />
          <p className="text-[13px]" style={{ color: "var(--text-secondary)" }}>
            {tx("Sin resultados para tu búsqueda.")}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setOpuscarCategory("all");
            }}
            className="studio-btn !px-3.5 !py-1.5 !text-[12px]"
          >
            {tx("Ver todos")}
          </button>
        </div>
      ) : (
        /* Widescreen Visual Art Gallery (2-col generous for Flagship 9, 3-col xl for Opuscar 98) */
        <div
          className={`mt-6 grid gap-5 ${
            isOpuscarTab ? "grid-cols-1 md:grid-cols-2 xl:grid-cols-3 !gap-4" : "grid-cols-1 md:grid-cols-2"
          }`}
        >
          {activeList.map((style) => {
            const isCurrent = Boolean(project) && currentProjectStyleId === style.id;
            const castMeta = getCastPolicyMeta(style.castPolicy);
            const isOp = style.collection === "opuscar";
            const swatches = [
              { hex: style.palette.bg, label: "Fondo" },
              { hex: style.palette.cardBg, label: "Superficie" },
              { hex: style.palette.ink, label: "Tinta" },
              { hex: style.palette.accent, label: "Acento" },
              { hex: style.palette.secondaryAccent, label: "Secundario" },
            ];

            return (
              <article
                key={style.id}
                className="group rounded-2xl overflow-hidden flex flex-col transition-all duration-200"
                style={{
                  background: "var(--glass-surface)",
                  border: `1px solid ${isCurrent ? "var(--accent-primary)" : "var(--border-subtle)"}`,
                }}
              >
                {/* Full-bleed 16:9 Art Cover */}
                <button
                  type="button"
                  onClick={() => openDetailModal(style, "bible")}
                  className="block w-full text-left cursor-pointer focus:outline-none"
                  aria-label={`${style.name} — ${tx("Ver skill y arte")}`}
                >
                  <StyleCoverFrame
                    style={style}
                    lazy={isOp}
                    imageClassName="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  >
                    <div
                      className="pointer-events-none absolute inset-x-0 top-0 h-14"
                      style={{
                        background: "linear-gradient(180deg, rgba(7,9,15,0.62) 0%, rgba(7,9,15,0) 100%)",
                      }}
                    />
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-12"
                      style={{
                        background: "linear-gradient(0deg, rgba(7,9,15,0.48) 0%, rgba(7,9,15,0) 100%)",
                      }}
                    />

                    {/* Top-left code & category badge */}
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 max-w-[78%]">
                      <span
                        className="font-mono-code text-[9.5px] font-bold tracking-wider px-1.5 py-0.5 rounded-md backdrop-blur-md shrink-0"
                        style={{
                          background: "rgba(9, 12, 20, 0.74)",
                          color: "#f8fafc",
                          border: "1px solid rgba(255,255,255,0.16)",
                        }}
                      >
                        {isOp ? `#${style.opuscarNum}` : style.code}
                      </span>
                      <span
                        className="text-[9.5px] font-medium px-2 py-0.5 rounded-md backdrop-blur-md truncate"
                        style={{
                          background: "rgba(9, 12, 20, 0.64)",
                          color: "rgba(241,245,249,0.92)",
                          border: "1px solid rgba(255,255,255,0.12)",
                        }}
                      >
                        {tx(style.opuscarCategoryEs ?? getCategoryLabel(style.category))}
                      </span>
                    </div>

                    {/* Top-right badges (Active / Requires Image Gen) */}
                    <div className="absolute top-2.5 right-2.5 flex items-center gap-1">
                      {style.requiresImageGen && (
                        <span
                          className="inline-flex items-center gap-1 text-[9.5px] font-semibold px-2 py-0.5 rounded-full backdrop-blur-md"
                          style={{
                            background: "rgba(245, 158, 11, 0.9)",
                            color: "#110d05",
                          }}
                          title={tx("Requiere generador de imágenes externo (✦): este estilo necesita láminas o ilustraciones generadas antes de ensamblar las escenas.")}
                        >
                          <ImagePlus size={9.5} />
                          ✦ {tx("Imagen IA")}
                        </span>
                      )}
                      {isCurrent && (
                        <span
                          className="inline-flex items-center gap-1 text-[9.5px] font-semibold px-2 py-0.5 rounded-full shadow-sm"
                          style={{
                            background: "var(--accent-primary)",
                            color: "var(--accent-ink)",
                          }}
                        >
                          <Check size={9.5} />
                          {tx("Activo")}
                        </span>
                      )}
                    </div>

                    {/* Bottom-right guide file chip */}
                    <div className="absolute bottom-2 right-2.5">
                      <span
                        className="font-mono-code text-[9px] px-1.5 py-0.5 rounded-md backdrop-blur-md"
                        style={{
                          background: "rgba(9, 12, 20, 0.7)",
                          color: "rgba(226,232,240,0.88)",
                          border: "1px solid rgba(255,255,255,0.12)",
                        }}
                      >
                        {isOp ? `${style.opuscarSlug}/STYLE.md` : style.directionGuideFile}
                      </span>
                    </div>
                  </StyleCoverFrame>
                </button>

                {/* Card Body */}
                <div className={`${isOp ? "p-3.5 gap-2.5" : "p-4 sm:p-5 gap-3.5"} flex-1 flex flex-col`}>
                  <div className="min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <h2
                        className={`${isOp ? "text-[14.5px]" : "text-[16px]"} font-semibold tracking-tight leading-snug truncate`}
                        style={{ color: "var(--text-primary)" }}
                      >
                        {style.name}
                      </h2>
                      {style.nameAlt && (
                        <span className="text-[10.5px] shrink-0 opacity-65" style={{ color: "var(--text-muted)" }}>
                          {style.nameAlt}
                        </span>
                      )}
                    </div>
                    <p
                      className={`mt-1 ${isOp ? "text-[11.5px]" : "text-[12px]"} leading-relaxed line-clamp-2`}
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {style.tagline}
                    </p>
                  </div>

                  {/* Metadata row: Cast Policy + Typography */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md"
                      style={{
                        background:
                          castMeta.tone === "teal"
                            ? "rgba(76, 230, 200, 0.1)"
                            : castMeta.tone === "gold"
                              ? "rgba(255, 212, 71, 0.1)"
                              : "var(--glass-hover)",
                        color:
                          castMeta.tone === "teal"
                            ? "var(--accent-teal)"
                            : castMeta.tone === "gold"
                              ? "var(--accent-gold)"
                              : "var(--text-secondary)",
                        border: "1px solid var(--border-subtle)",
                      }}
                    >
                      {castMeta.noCastDefault ? <UserMinus size={10} /> : <Users size={10} />}
                      {tx(castMeta.label)}
                    </span>

                    <span
                      className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md font-mono-code"
                      style={{
                        background: "var(--glass-hover)",
                        color: "var(--text-muted)",
                        border: "1px solid var(--border-subtle)",
                      }}
                    >
                      <TypeIcon size={9.5} />
                      {style.typography.headingFont}
                    </span>
                  </div>

                  {/* Palette Strip + Actions */}
                  <div
                    className="mt-auto pt-2.5 border-t flex flex-wrap items-center justify-between gap-2"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    <div className="flex items-center gap-1">
                      {swatches.map((sw) => {
                        const key = `card-${style.id}-${sw.label}`;
                        const isCopied = copiedKey === key;
                        return (
                          <button
                            key={sw.label}
                            type="button"
                            onClick={async () => {
                              if (await copyTextSafely(sw.hex)) flashCopied(key);
                            }}
                            title={isCopied ? tx("Copiado") : tx("Copiar color {{v0}}", { v0: sw.hex })}
                            className={`relative ${isOp ? "w-4 h-4" : "w-5 h-5"} rounded-full cursor-pointer transition-transform hover:scale-115 focus:outline-none`}
                            style={{
                              background: sw.hex,
                              boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.22), 0 1px 2px rgba(0,0,0,0.3)",
                            }}
                            aria-label={tx("Copiar color {{v0}}", { v0: sw.hex })}
                          >
                            {isCopied && (
                              <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/55 text-white">
                                <Check size={9} />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openDetailModal(style, "bible")}
                        className={`studio-btn ${isOp ? "!px-2.5 !py-1 !text-[11px]" : "!px-3 !py-1.5 !text-[11.5px]"}`}
                      >
                        <BookOpen size={11.5} />
                        {tx("Ver skill y arte")}
                      </button>
                      <button
                        type="button"
                        onClick={() => openCreateModal(style)}
                        className={`studio-btn studio-btn-accent ${isOp ? "!px-2.5 !py-1 !text-[11px]" : "!px-3 !py-1.5 !text-[11.5px]"}`}
                      >
                        <Plus size={11.5} />
                        {tx("Crear proyecto")}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Lemo-Opuscar Attribution & License Footer */}
      {isOpuscarTab && (
        <footer
          className="mt-8 rounded-2xl p-4 sm:p-5 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11.5px]"
          style={{
            background: "var(--glass-surface)",
            borderColor: "var(--border-subtle)",
            color: "var(--text-secondary)",
          }}
        >
          <p className="leading-relaxed max-w-3xl">
            {tx(
              "Biblioteca de estilos de cine en código de Lemo-Opuscar por Lemomo / LemoLab (living-screencast excluido por marca de terceros). Guías STYLE.md bajo CC BY-NC 4.0 (uso no comercial); portadas bajo CC BY 4.0.",
            )}
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setGlobalDocFile("opuscar-credits.md")}
              className="studio-btn !px-2.5 !py-1.5 !text-[11px]"
            >
              {tx("Ver créditos")}
            </button>
            <a
              href="https://github.com/lemomo-ai/lemo-opuscar"
              target="_blank"
              rel="noopener noreferrer"
              className="studio-btn !px-2.5 !py-1.5 !text-[11px]"
            >
              <ExternalLink size={11.5} />
              {tx("Ver repositorio")}
            </a>
          </div>
        </footer>
      )}

      {/* ===================================================================== */}
      {/* ART-DIRECTION SKILL DETAIL MODAL                                      */}
      {/* ===================================================================== */}
      {selectedStyle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-sm"
          onClick={() => setSelectedStyle(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedStyle.name}
        >
          <div
            className="w-full max-w-4xl max-h-[92dvh] rounded-2xl overflow-hidden flex flex-col shadow-2xl border"
            style={{
              background: "var(--bg-panel)",
              borderColor: "var(--border-strong)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex-1 min-h-0 overflow-y-auto">
              {/* Hero 16:9 Artwork Banner */}
              <StyleCoverFrame style={selectedStyle} className="max-h-[340px]">
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(8,10,16,0.42) 0%, rgba(8,10,16,0.06) 45%, rgba(8,10,16,0.9) 100%)",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setSelectedStyle(null)}
                  className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors backdrop-blur-md"
                  style={{
                    background: "rgba(9,12,20,0.72)",
                    color: "#f8fafc",
                    border: "1px solid rgba(255,255,255,0.18)",
                  }}
                  title={tx("Cerrar")}
                  aria-label={tx("Cerrar")}
                >
                  <X size={15} />
                </button>

                <div className="absolute bottom-4 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                      <span
                        className="font-mono-code text-[10px] font-bold px-2 py-0.5 rounded-md"
                        style={{
                          background: selectedStyle.palette.accent,
                          color: "#090c14",
                        }}
                      >
                        {selectedStyle.collection === "opuscar" ? `#${selectedStyle.opuscarNum}` : selectedStyle.code}
                      </span>
                      <span
                        className="text-[10.5px] font-medium px-2 py-0.5 rounded-md backdrop-blur-md"
                        style={{
                          background: "rgba(9,12,20,0.68)",
                          color: "#f1f5f9",
                          border: "1px solid rgba(255,255,255,0.16)",
                        }}
                      >
                        {tx(selectedStyle.opuscarCategoryEs ?? getCategoryLabel(selectedStyle.category))}
                      </span>
                      <span
                        className="font-mono-code text-[10px] px-2 py-0.5 rounded-md backdrop-blur-md"
                        style={{
                          background: "rgba(9,12,20,0.68)",
                          color: "#e2e8f0",
                          border: "1px solid rgba(255,255,255,0.16)",
                        }}
                      >
                        {selectedStyle.directionGuideFile}
                      </span>
                    </div>
                    <h2 className="text-[22px] sm:text-[26px] font-semibold tracking-tight text-white leading-tight">
                      {selectedStyle.name}
                      {selectedStyle.nameAlt && (
                        <span className="ml-2.5 text-[15px] font-normal text-white/65">{selectedStyle.nameAlt}</span>
                      )}
                    </h2>
                    <p className="mt-1 text-[12px] text-white/80 max-w-2xl leading-relaxed">
                      {selectedStyle.tagline}
                    </p>
                  </div>
                </div>
              </StyleCoverFrame>

              {/* Sticky Action & Tab Bar */}
              <div
                className="sticky top-0 z-10 px-5 py-3 border-b flex flex-wrap items-center justify-between gap-3 backdrop-blur-xl"
                style={{
                  background: "var(--bg-panel)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <div
                  className="inline-flex items-center p-0.5 rounded-lg border"
                  style={{
                    background: "var(--glass-surface)",
                    borderColor: "var(--border-subtle)",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setDetailTab("bible")}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11.5px] font-medium cursor-pointer transition-colors"
                    style={{
                      background: detailTab === "bible" ? "var(--glass-active)" : "transparent",
                      color: detailTab === "bible" ? "var(--text-primary)" : "var(--text-secondary)",
                    }}
                  >
                    <Palette size={12.5} />
                    {tx("Biblia visual")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailTab("skill")}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11.5px] font-medium cursor-pointer transition-colors"
                    style={{
                      background: detailTab === "skill" ? "var(--glass-active)" : "transparent",
                      color: detailTab === "skill" ? "var(--text-primary)" : "var(--text-secondary)",
                    }}
                  >
                    <FileCode2 size={12.5} />
                    {tx("Skill IA (SKILL.md)")}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void handleCopyGuideFile(selectedStyle.directionGuideFile, `skill-${selectedStyle.id}`)
                    }
                    className="studio-btn !px-2.5 !py-1.5 !text-[11px]"
                  >
                    {copiedKey === `skill-${selectedStyle.id}` ? <Check size={12} /> : <Copy size={12} />}
                    {copiedKey === `skill-${selectedStyle.id}` ? tx("Copiado") : tx("Copiar SKILL.md")}
                  </button>

                  {project && (
                    <button
                      type="button"
                      onClick={() => handleApplyToCurrentProject(selectedStyle)}
                      className="studio-btn !px-2.5 !py-1.5 !text-[11px]"
                      disabled={currentProjectStyleId === selectedStyle.id}
                    >
                      {currentProjectStyleId === selectedStyle.id ? (
                        <>
                          <Check size={12} style={{ color: "var(--accent-teal)" }} />
                          {tx("Aplicado")}
                        </>
                      ) : (
                        tx("Aplicar al proyecto actual")
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => openCreateModal(selectedStyle)}
                    className="studio-btn studio-btn-accent !px-3 !py-1.5 !text-[11.5px]"
                  >
                    <Plus size={12.5} />
                    {tx("Crear proyecto")}
                  </button>
                </div>
              </div>

              {/* TAB 1: VISUAL ART BIBLE */}
              {detailTab === "bible" && (
                <div className="p-5 sm:p-6 space-y-5">
                  {selectedStyle.requiresImageGen && (
                    <div
                      className="rounded-xl px-4 py-3 border flex items-start gap-2.5 text-[12px]"
                      style={{
                        background: "rgba(245, 158, 11, 0.1)",
                        borderColor: "rgba(245, 158, 11, 0.32)",
                        color: "var(--accent-gold)",
                      }}
                    >
                      <ImagePlus size={15} className="shrink-0 mt-0.5" />
                      <span>
                        {tx(
                          "Requiere generador de imágenes externo (✦): este estilo necesita láminas o ilustraciones generadas antes de ensamblar las escenas.",
                        )}
                      </span>
                    </div>
                  )}

                  {/* Philosophy & Best For / Demo metadata */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div
                      className="lg:col-span-2 rounded-xl p-4 border flex flex-col gap-3"
                      style={{
                        background: "var(--glass-surface)",
                        borderColor: "var(--border-subtle)",
                      }}
                    >
                      <div>
                        <div
                          className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider mb-1.5"
                          style={{ color: "var(--accent-primary)" }}
                        >
                          <Compass size={12} />
                          {tx("Filosofía visual")}
                        </div>
                        <p className="text-[12.5px] leading-relaxed" style={{ color: "var(--text-primary)" }}>
                          {selectedStyle.artPhilosophy}
                        </p>
                      </div>

                      {selectedStyle.demoFilmTitle && (
                        <div
                          className="pt-2.5 border-t text-[11.5px] leading-relaxed"
                          style={{ borderColor: "var(--border-subtle)", color: "var(--text-secondary)" }}
                        >
                          <span className="font-semibold" style={{ color: "var(--accent-teal)" }}>
                            {tx("Demo original")}:{" "}
                          </span>
                          <em className="not-italic font-medium" style={{ color: "var(--text-primary)" }}>
                            “{selectedStyle.demoFilmTitle}”
                          </em>
                          {selectedStyle.demoFilmLogline ? ` — ${selectedStyle.demoFilmLogline}` : ""}
                        </div>
                      )}
                    </div>

                    <div
                      className="rounded-xl p-4 border flex flex-col gap-3"
                      style={{
                        background: "var(--glass-surface)",
                        borderColor: "var(--border-subtle)",
                      }}
                    >
                      <div>
                        <div
                          className="text-[10px] font-semibold uppercase tracking-wider"
                          style={{ color: "var(--text-muted)" }}
                        >
                          {selectedStyle.uses?.length ? tx("Usos ideales") : tx("Ideal para")}
                        </div>
                        {selectedStyle.uses?.length ? (
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {selectedStyle.uses.map((u) => (
                              <span
                                key={u}
                                className="text-[10.5px] px-2 py-0.5 rounded-md"
                                style={{
                                  background: "var(--glass-hover)",
                                  border: "1px solid var(--border-subtle)",
                                  color: "var(--text-primary)",
                                }}
                              >
                                {u}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="mt-1 text-[11.8px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                            {selectedStyle.bestFor}
                          </p>
                        )}
                      </div>
                      <div
                        className="pt-2 border-t flex items-center justify-between text-[11px]"
                        style={{ borderColor: "var(--border-subtle)" }}
                      >
                        <span style={{ color: "var(--text-muted)" }}>{tx("Transición base")}</span>
                        <span className="font-mono-code" style={{ color: "var(--text-primary)" }}>
                          {selectedStyle.defaultTransition}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Active GPU Shader badges for Opuscar styles */}
                  {(() => {
                    const badges = summarizeShaderBadges(selectedStyle);
                    if (badges.length === 0) return null;
                    return (
                      <div
                        className="rounded-xl px-4 py-3 border flex flex-wrap items-center gap-2"
                        style={{
                          background: "var(--glass-surface)",
                          borderColor: "var(--border-subtle)",
                        }}
                      >
                        <span
                          className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider mr-1"
                          style={{ color: "var(--accent-teal)" }}
                        >
                          <Cpu size={12} />
                          {tx("Motor GPU calibrado")}
                        </span>
                        {badges.map((b) => (
                          <span
                            key={b}
                            className="font-mono-code text-[10px] px-2 py-0.5 rounded-md"
                            style={{
                              background: "var(--glass-hover)",
                              border: "1px solid var(--border-subtle)",
                              color: "var(--text-secondary)",
                            }}
                          >
                            {b}
                          </span>
                        ))}
                      </div>
                    );
                  })()}

                  {/* Palette Board + Live Typography Specimen */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div
                      className="rounded-xl p-4 border"
                      style={{
                        background: "var(--glass-surface)",
                        borderColor: "var(--border-subtle)",
                      }}
                    >
                      <div
                        className="text-[10.5px] font-semibold uppercase tracking-wider mb-3"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {tx("Paleta curada (clic para copiar)")}
                      </div>
                      <div className="grid grid-cols-5 gap-2">
                        {[
                          { label: "Fondo", hex: selectedStyle.palette.bg },
                          { label: "Superficie", hex: selectedStyle.palette.cardBg },
                          { label: "Tinta", hex: selectedStyle.palette.ink },
                          { label: "Acento", hex: selectedStyle.palette.accent },
                          { label: "Secundario", hex: selectedStyle.palette.secondaryAccent },
                        ].map((sw) => {
                          const key = `modal-${selectedStyle.id}-${sw.label}`;
                          const isCopied = copiedKey === key;
                          return (
                            <button
                              key={sw.label}
                              type="button"
                              onClick={async () => {
                                if (await copyTextSafely(sw.hex)) flashCopied(key);
                              }}
                              className="group/sw flex flex-col gap-1.5 text-left cursor-pointer focus:outline-none"
                              title={tx("Copiar color {{v0}}", { v0: sw.hex })}
                            >
                              <div
                                className="h-12 w-full rounded-lg relative flex items-center justify-center transition-transform group-hover/sw:scale-[1.03]"
                                style={{
                                  background: sw.hex,
                                  boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.18)",
                                }}
                              >
                                {isCopied && (
                                  <span className="px-1.5 py-0.5 rounded bg-black/65 text-white text-[9.5px] font-medium flex items-center gap-0.5">
                                    <Check size={9} />
                                  </span>
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="text-[10px] font-medium truncate" style={{ color: "var(--text-primary)" }}>
                                  {tx(sw.label)}
                                </div>
                                <div className="font-mono-code text-[9px] truncate" style={{ color: "var(--text-muted)" }}>
                                  {isCopied ? tx("Copiado") : sw.hex.toUpperCase()}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div
                      className="rounded-xl p-4 border flex flex-col justify-between gap-3"
                      style={{
                        background: `linear-gradient(160deg, ${selectedStyle.background.gradientTop}, ${selectedStyle.background.gradientBottom})`,
                        borderColor: "var(--border-subtle)",
                      }}
                    >
                      <div
                        className="flex items-center justify-between text-[10px] font-mono-code opacity-80"
                        style={{ color: selectedStyle.palette.ink }}
                      >
                        <span>
                          {tx("Títulos")}: {selectedStyle.typography.headingFont}
                        </span>
                        <span>
                          {tx("Subtítulos")}: {selectedStyle.typography.subtitleFont}
                        </span>
                      </div>

                      <div
                        className="text-[22px] sm:text-[25px] font-bold tracking-tight leading-none py-1"
                        style={{
                          fontFamily: `"${selectedStyle.typography.headingFont}", sans-serif`,
                          color: selectedStyle.palette.ink,
                          textTransform: selectedStyle.typography.uppercase ? "uppercase" : "none",
                        }}
                      >
                        {selectedStyle.name}
                      </div>

                      <div className="pt-1">
                        <span
                          className="inline-block text-[13px] font-bold px-2.5 py-1 rounded-md leading-snug"
                          style={{
                            fontFamily: `"${selectedStyle.typography.subtitleFont}", sans-serif`,
                            color: selectedStyle.typography.subtitleColor,
                            background: selectedStyle.typography.pillBackground
                              ? selectedStyle.typography.pillColor
                              : "transparent",
                            textShadow:
                              selectedStyle.typography.strokeWidth > 0
                                ? `0 1.5px 0 ${selectedStyle.typography.strokeColor}, 0 -1px 0 ${selectedStyle.typography.strokeColor}, 1.5px 0 0 ${selectedStyle.typography.strokeColor}, -1.5px 0 0 ${selectedStyle.typography.strokeColor}`
                                : undefined,
                            textTransform: selectedStyle.typography.uppercase ? "uppercase" : "none",
                          }}
                        >
                          {tx("Así luce una")}{" "}
                          <span style={{ color: selectedStyle.typography.activeWordColor }}>
                            {tx("palabra clave")}
                          </span>{" "}
                          {tx("en escena")}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Cast Policy Card */}
                  {(() => {
                    const meta = getCastPolicyMeta(selectedStyle.castPolicy);
                    return (
                      <div
                        className="rounded-xl p-4 border flex items-start gap-3"
                        style={{
                          background: "var(--glass-surface)",
                          borderColor: "var(--border-subtle)",
                        }}
                      >
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                          style={{
                            background:
                              meta.tone === "teal"
                                ? "rgba(76, 230, 200, 0.14)"
                                : meta.tone === "gold"
                                  ? "rgba(255, 212, 71, 0.14)"
                                  : "var(--glass-active)",
                            color:
                              meta.tone === "teal"
                                ? "var(--accent-teal)"
                                : meta.tone === "gold"
                                  ? "var(--accent-gold)"
                                  : "var(--text-primary)",
                          }}
                        >
                          {meta.noCastDefault ? <UserMinus size={15} /> : <Users size={15} />}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="text-[11px] font-semibold uppercase tracking-wider"
                              style={{ color: "var(--text-primary)" }}
                            >
                              {tx("Política de elenco")}
                            </span>
                            <span
                              className="text-[10px] font-medium px-2 py-0.5 rounded-full"
                              style={{
                                background: "var(--glass-hover)",
                                color: "var(--text-secondary)",
                                border: "1px solid var(--border-subtle)",
                              }}
                            >
                              {tx(meta.label)}
                            </span>
                          </div>
                          <p className="mt-1 text-[12px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                            {selectedStyle.castGuidance}
                          </p>
                        </div>
                      </div>
                    );
                  })()}

                  {/* 2x2 Craft & Direction Lists */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div
                      className="rounded-xl p-4 border"
                      style={{
                        background: "var(--glass-surface)",
                        borderColor: "var(--border-subtle)",
                      }}
                    >
                      <div
                        className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider mb-2.5"
                        style={{ color: "var(--accent-teal)" }}
                      >
                        <Layers size={12.5} />
                        {tx("Arte SVG y composición")}
                      </div>
                      <ul className="space-y-2 text-[11.8px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                        {selectedStyle.svgCraftingRules.map((rule, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span
                              className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                              style={{ background: "var(--accent-teal)" }}
                            />
                            <span>{rule}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div
                      className="rounded-xl p-4 border"
                      style={{
                        background: "var(--glass-surface)",
                        borderColor: "var(--border-subtle)",
                      }}
                    >
                      <div
                        className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider mb-2.5"
                        style={{ color: "var(--accent-primary)" }}
                      >
                        <Sparkles size={12.5} />
                        {tx("Reglas de dirección IA")}
                      </div>
                      <ul className="space-y-2 text-[11.8px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                        {selectedStyle.creativeRules.map((rule, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span
                              className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                              style={{ background: "var(--accent-primary)" }}
                            />
                            <span>{rule}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div
                      className="rounded-xl p-4 border"
                      style={{
                        background: "rgba(248, 113, 113, 0.06)",
                        borderColor: "rgba(248, 113, 113, 0.22)",
                      }}
                    >
                      <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider mb-2.5 text-[#f87171]">
                        <AlertTriangle size={12.5} />
                        {tx("Evitar (anti-patrones)")}
                      </div>
                      <ul className="space-y-2 text-[11.8px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                        {selectedStyle.antiPatterns.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 bg-[#f87171]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div
                      className="rounded-xl p-4 border"
                      style={{
                        background: "var(--glass-surface)",
                        borderColor: "var(--border-subtle)",
                      }}
                    >
                      <div
                        className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider mb-2.5"
                        style={{ color: "var(--accent-gold)" }}
                      >
                        <CheckCircle2 size={12.5} />
                        {tx("Checklist de composición")}
                      </div>
                      <ul className="space-y-2 text-[11.8px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                        {selectedStyle.compositionChecklist.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <Check size={12} className="mt-1 shrink-0" style={{ color: "var(--accent-gold)" }} />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Per-style attribution footer for Opuscar entries */}
                  {selectedStyle.attribution && (
                    <div
                      className="rounded-xl px-3.5 py-2.5 border text-[10.5px] flex flex-wrap items-center justify-between gap-2"
                      style={{
                        background: "var(--glass-surface)",
                        borderColor: "var(--border-subtle)",
                        color: "var(--text-muted)",
                      }}
                    >
                      <span>{selectedStyle.attribution}</span>
                      <span className="font-mono-code">
                        STYLE.md: {selectedStyle.docsLicense ?? "CC-BY-NC-4.0"} · Cover:{" "}
                        {selectedStyle.coverLicense ?? "CC-BY-4.0"}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: LIVE SKILL.MD / FULL VERBATIM STYLE.MD */}
              {detailTab === "skill" && (
                <div className="p-5 sm:p-6 space-y-4">
                  <div
                    className="rounded-xl px-3.5 py-2.5 border flex flex-wrap items-center justify-between gap-2"
                    style={{
                      background: "var(--glass-surface)",
                      borderColor: "var(--border-subtle)",
                    }}
                  >
                    <div className="min-w-0 flex flex-col gap-0.5">
                      <span
                        className="text-[10px] font-semibold uppercase tracking-wider"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {tx("Comando MCP para agentes IA")}
                      </span>
                      <code className="font-mono-code text-[11.5px] truncate" style={{ color: "var(--accent-teal)" }}>
                        {`get_style_direction_guide({ styleId: "${selectedStyle.id}" })`}
                      </code>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {selectedStyle.collection === "opuscar" && (
                        <>
                          <button
                            type="button"
                            onClick={() => setGlobalDocFile("opuscar-director.md")}
                            className="studio-btn !px-2 !py-1 !text-[10px]"
                          >
                            DIRECTOR.md
                          </button>
                          <button
                            type="button"
                            onClick={() => setGlobalDocFile("opuscar-technique.md")}
                            className="studio-btn !px-2 !py-1 !text-[10px]"
                          >
                            TECHNIQUE.md
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          const cmd = `get_style_direction_guide({ styleId: "${selectedStyle.id}" })`;
                          if (await copyTextSafely(cmd)) flashCopied(`mcp-${selectedStyle.id}`);
                        }}
                        className="studio-btn !px-2.5 !py-1 !text-[10.5px]"
                      >
                        {copiedKey === `mcp-${selectedStyle.id}` ? <Check size={11} /> : <Copy size={11} />}
                        {copiedKey === `mcp-${selectedStyle.id}` ? tx("Copiado") : tx("Copiar comando")}
                      </button>
                    </div>
                  </div>

                  {guideLoading && !guideCache[selectedStyle.directionGuideFile] ? (
                    <div
                      className="py-16 flex flex-col items-center justify-center gap-2 text-[12px]"
                      style={{ color: "var(--text-muted)" }}
                    >
                      <Loader2 size={20} className="animate-spin" style={{ color: "var(--accent-primary)" }} />
                      <span>{tx("Cargando SKILL.md…")}</span>
                    </div>
                  ) : guideError && !guideCache[selectedStyle.directionGuideFile] ? (
                    <div
                      className="rounded-xl p-6 border flex flex-col items-center justify-center gap-3 text-center"
                      style={{
                        background: "var(--glass-surface)",
                        borderColor: "var(--border-subtle)",
                      }}
                    >
                      <p className="text-[12.5px]" style={{ color: "var(--text-secondary)" }}>
                        {guideError}
                      </p>
                      <button
                        type="button"
                        onClick={() => void loadGuideFile(selectedStyle.directionGuideFile, true)}
                        className="studio-btn !px-3 !py-1.5 !text-[11.5px]"
                      >
                        <RefreshCw size={12} />
                        {tx("Reintentar")}
                      </button>
                    </div>
                  ) : (
                    <div
                      className="rounded-xl p-5 sm:p-6 border"
                      style={{
                        background: "var(--glass-surface)",
                        borderColor: "var(--border-subtle)",
                      }}
                    >
                      <SkillMarkdownView content={guideCache[selectedStyle.directionGuideFile] ?? ""} />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* GLOBAL OPUSCAR GUIDE MODAL (DIRECTOR.md / TECHNIQUE.md / CREDITS.md)  */}
      {/* ===================================================================== */}
      {globalDocFile && (
        <div
          className="fixed inset-0 z-[55] flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm"
          onClick={() => setGlobalDocFile(null)}
          role="dialog"
          aria-modal="true"
          aria-label={globalDocFile}
        >
          <div
            className="w-full max-w-3xl max-h-[88dvh] rounded-2xl overflow-hidden flex flex-col shadow-2xl border"
            style={{
              background: "var(--bg-panel)",
              borderColor: "var(--border-strong)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="px-5 py-3.5 border-b flex items-center justify-between gap-3 shrink-0"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <div className="min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--accent-teal)" }}>
                  {tx("Guía global")} · Lemo-Opuscar
                </div>
                <div className="font-mono-code text-[13px] font-semibold truncate" style={{ color: "var(--text-primary)" }}>
                  {globalDocFile}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleCopyGuideFile(globalDocFile, `doc-${globalDocFile}`)}
                  className="studio-btn !px-2.5 !py-1.5 !text-[11px]"
                >
                  {copiedKey === `doc-${globalDocFile}` ? <Check size={12} /> : <Copy size={12} />}
                  {copiedKey === `doc-${globalDocFile}` ? tx("Copiado") : tx("Copiar SKILL.md")}
                </button>
                <button
                  type="button"
                  onClick={() => setGlobalDocFile(null)}
                  className="studio-btn !p-1.5"
                  aria-label={tx("Cerrar")}
                >
                  <X size={14} />
                </button>
              </div>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6">
              {guideLoading && !guideCache[globalDocFile] ? (
                <div
                  className="py-16 flex flex-col items-center justify-center gap-2 text-[12px]"
                  style={{ color: "var(--text-muted)" }}
                >
                  <Loader2 size={20} className="animate-spin" style={{ color: "var(--accent-primary)" }} />
                  <span>{tx("Cargando SKILL.md…")}</span>
                </div>
              ) : (
                <SkillMarkdownView content={guideCache[globalDocFile] ?? ""} />
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* QUICK CREATE-PROJECT MODAL (DEFAULTS TO CLEAN BLANK CANVAS)           */}
      {/* ===================================================================== */}
      {createForStyle && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => !creating && setCreateForStyle(null)}
          role="dialog"
          aria-modal="true"
          aria-label={tx("Nuevo proyecto con {{v0}}", { v0: createForStyle.name })}
        >
          <form
            onSubmit={handleCreateProject}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl overflow-hidden shadow-2xl border"
            style={{
              background: "var(--bg-panel)",
              borderColor: "var(--border-strong)",
            }}
          >
            <StyleCoverFrame style={createForStyle} className="max-h-[150px]">
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background: "linear-gradient(180deg, rgba(8,10,16,0.2) 0%, rgba(8,10,16,0.88) 100%)",
                }}
              />
              <button
                type="button"
                onClick={() => !creating && setCreateForStyle(null)}
                className="absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center cursor-pointer"
                style={{
                  background: "rgba(9,12,20,0.72)",
                  color: "#f8fafc",
                  border: "1px solid rgba(255,255,255,0.16)",
                }}
                aria-label={tx("Cerrar")}
              >
                <X size={13} />
              </button>
              <div className="absolute bottom-3 left-4 right-4">
                <div className="text-[15px] font-semibold text-white">
                  {tx("Nuevo proyecto con {{v0}}", { v0: createForStyle.name })}
                </div>
                <div className="text-[11px] text-white/75 mt-0.5">
                  {tx("Inicia en lienzo limpio para diseñar arte y escenas originales con esta skill visual.")}
                </div>
              </div>
            </StyleCoverFrame>

            <div className="p-4 sm:p-5 space-y-3.5">
              <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {tx("Nombre del proyecto")}
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="studio-input"
                  autoFocus
                />
              </label>

              <div>
                <div className="text-[11px] mb-1.5" style={{ color: "var(--text-secondary)" }}>
                  {tx("Formato")}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "9:16", label: "Vertical", sub: "9:16" },
                      { id: "16:9", label: "Horizontal", sub: "16:9" },
                      { id: "1:1", label: "Cuadrado", sub: "1:1" },
                    ] as const
                  ).map((opt) => {
                    const active = newAspect === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setNewAspect(opt.id)}
                        className="px-2.5 py-2 rounded-lg text-center cursor-pointer transition-colors"
                        style={{
                          background: active ? "var(--glass-active)" : "var(--glass-surface)",
                          border: `1px solid ${active ? "var(--accent-primary)" : "var(--border-subtle)"}`,
                          color: active ? "var(--text-primary)" : "var(--text-secondary)",
                        }}
                      >
                        <div className="text-[11.5px] font-medium">{tx(opt.label)}</div>
                        <div className="font-mono-code text-[10px] opacity-70">{opt.sub}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                  {tx("Resolución")}
                  <select
                    className="studio-input"
                    value={newRes}
                    onChange={(e) => setNewRes(e.target.value as "720p" | "1080p" | "2k" | "4k")}
                  >
                    <option value="720p" style={{ background: "#14161c", color: "#f3f4f6" }}>720p</option>
                    <option value="1080p" style={{ background: "#14161c", color: "#f3f4f6" }}>1080p</option>
                    <option value="2k" style={{ background: "#14161c", color: "#f3f4f6" }}>2K</option>
                    <option value="4k" style={{ background: "#14161c", color: "#f3f4f6" }}>4K</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                  {tx("FPS")}
                  <select
                    className="studio-input"
                    value={newFps}
                    onChange={(e) => setNewFps(Number(e.target.value) as Fps)}
                  >
                    <option value={24} style={{ background: "#14161c", color: "#f3f4f6" }}>24 fps</option>
                    <option value={30} style={{ background: "#14161c", color: "#f3f4f6" }}>30 fps</option>
                    <option value={60} style={{ background: "#14161c", color: "#f3f4f6" }}>60 fps</option>
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {tx("Plantilla inicial")}
                <select
                  className="studio-input"
                  value={newTemplate}
                  onChange={(e) => setNewTemplate(e.target.value as "blank" | "demo")}
                >
                  <option value="blank" style={{ background: "#14161c", color: "#f3f4f6" }}>
                    {tx("Lienzo limpio (recomendado)")}
                  </option>
                  <option value="demo" style={{ background: "#14161c", color: "#f3f4f6" }}>
                    {tx("Escenas demo")}
                  </option>
                </select>
              </label>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={creating}
                  onClick={() => setCreateForStyle(null)}
                  className="studio-btn !px-3 !py-1.5 !text-[12px]"
                >
                  {tx("Cancelar")}
                </button>
                <button
                  type="submit"
                  disabled={creating || !newName.trim()}
                  className="studio-btn studio-btn-accent !px-3.5 !py-1.5 !text-[12px]"
                >
                  {creating ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />}
                  {creating ? tx("Creando…") : tx("Crear y abrir editor")}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
