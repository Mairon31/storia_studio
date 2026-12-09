import {
  ANIMATION_STYLE_PRESETS,
  type AnimationStyleId,
  type FlagshipAnimationStyleId,
  isKnownAnimationStyleInput,
  normalizeAnimationStyleId,
} from "@storia/schema";
import {
  COZY_STORYTELLING_SKILL,
  EDITORIAL_CUTAWAY_SKILL,
  HISTORICAL_CARTOON_SKILL,
  STORIA_EDITORIAL_SKILL,
} from "./styleSkills/editorialAndStorySkills.js";
import {
  CLAY_TOON_3D_SKILL,
  KURZGESAGT_SKILL,
  PAPER_CUTOUT_SKILL,
  SCITECH_LAB_SKILL,
} from "./styleSkills/stylizedAndScienceSkills.js";
import { CARTOON_3D_WORLD_SKILL } from "./styleSkills/cartoon3dWorldSkill.js";

/**
 * Self-contained AI Art-Direction & Production SKILL guides for the 9 native Flagship Storia Studio styles.
 * The 98 Lemo-Opuscar film styles (`opuscar/<slug>.md`) plus `DIRECTOR.md` / `TECHNIQUE.md` are stored
 * as verbatim markdown files under `apps/server/data/opuscar/` and served with a Storia Studio Native
 * Execution Adapter preamble by `StickmanDirectorBridge.readReferenceGuide()`.
 */
export const BUILTIN_DIRECTION_GUIDES: Record<string, string> = {
  "storia-editorial.md": STORIA_EDITORIAL_SKILL,
  "cozy-storytelling.md": COZY_STORYTELLING_SKILL,
  "historical-cartoon.md": HISTORICAL_CARTOON_SKILL,
  "clay-toon-3d.md": CLAY_TOON_3D_SKILL,
  "kurzgesagt.md": KURZGESAGT_SKILL,
  "paper-cutout.md": PAPER_CUTOUT_SKILL,
  "scitech-lab.md": SCITECH_LAB_SKILL,
  "editorial-cutaway.md": EDITORIAL_CUTAWAY_SKILL,
  "cartoon-3d-world.md": CARTOON_3D_WORLD_SKILL,
};

/** Backwards-compatible filename aliases (e.g. older prompts referencing `c2-kurzgesagt.md`). */
export const DIRECTION_GUIDE_ALIASES: Record<string, string> = {
  "c2-kurzgesagt.md": "kurzgesagt.md",
  "c1-clay-toon-3d.md": "clay-toon-3d.md",
  "c5-paper-cutout.md": "paper-cutout.md",
  "c6-scitech-lab.md": "scitech-lab.md",
  "c7-editorial-cutaway.md": "editorial-cutaway.md",
  "c10-hybrid-2d3d.md": "cartoon-3d-world.md",
  "hybrid-2d3d.md": "cartoon-3d-world.md",
  "cartoon-3d-short.md": "cartoon-3d-world.md",
  "storia.md": "storia-editorial.md",
  "director.md": "opuscar-director.md",
  "technique.md": "opuscar-technique.md",
  "credits.md": "opuscar-credits.md",
};

/** Map every flagship style ID to its canonical built-in SKILL markdown filename. */
export const STYLE_GUIDE_FILENAME_BY_ID: Record<FlagshipAnimationStyleId, string> = {
  storia_editorial: ANIMATION_STYLE_PRESETS.storia_editorial.directionGuideFile,
  a4_cozy: ANIMATION_STYLE_PRESETS.a4_cozy.directionGuideFile,
  a5_historical: ANIMATION_STYLE_PRESETS.a5_historical.directionGuideFile,
  c1_stylized_3d: ANIMATION_STYLE_PRESETS.c1_stylized_3d.directionGuideFile,
  c2_kurzgesagt: ANIMATION_STYLE_PRESETS.c2_kurzgesagt.directionGuideFile,
  c5_paper_cutout: ANIMATION_STYLE_PRESETS.c5_paper_cutout.directionGuideFile,
  c6_scitech_infographic: ANIMATION_STYLE_PRESETS.c6_scitech_infographic.directionGuideFile,
  c7_editorial_cutaway: ANIMATION_STYLE_PRESETS.c7_editorial_cutaway.directionGuideFile,
  c10_hybrid_2d3d: ANIMATION_STYLE_PRESETS.c10_hybrid_2d3d.directionGuideFile,
};

/** Resolve any active style ID, Opuscar slug (`"blueprint"`), short code (`"KZ"`, `"C3D"`, `"O44"`), or filename/alias to its canonical guide key. */
export function resolveBuiltinGuideFilename(input: string): string {
  const trimmed = input.trim().replace(/\\/g, "/").replace(/^\/+/, "");
  const lower = trimmed.toLowerCase();
  if (lower in BUILTIN_DIRECTION_GUIDES) return lower;
  if (lower in DIRECTION_GUIDE_ALIASES) return DIRECTION_GUIDE_ALIASES[lower]!;
  if (lower === "opuscar-director.md" || lower === "opuscar/director.md") return "opuscar-director.md";
  if (lower === "opuscar-technique.md" || lower === "opuscar/technique.md") return "opuscar-technique.md";
  if (lower === "opuscar-credits.md" || lower === "opuscar/credits.md") return "opuscar-credits.md";

  // Match Opuscar styles by `opuscar/<slug>.md`, `opuscar-<slug>.md`, `<slug>.md`, `<slug>`, `opuscar_<slug>`, or `O44`
  if (isKnownAnimationStyleInput(trimmed)) {
    const id: AnimationStyleId = normalizeAnimationStyleId(trimmed);
    return ANIMATION_STYLE_PRESETS[id].directionGuideFile;
  }
  return trimmed;
}

/** Build a crisp Storia Studio MCP execution adapter prepended when serving a verbatim Lemo-Opuscar STYLE.md. */
export function buildOpuscarStoriaAdapter(styleId: AnimationStyleId): string {
  const p = ANIMATION_STYLE_PRESETS[styleId];
  const imgWarning = p.requiresImageGen
    ? `\n> **[!] EXTERNAL IMAGE GENERATOR REQUIRED (\`✦\`):** This style relies on generated artwork frames/plates. Without an image-generation tool, author high-detail bespoke raster/SVG plates before assembling scenes.\n`
    : "";
  const shaderKeys = p.renderHint?.shader
    ? Object.entries(p.renderHint.shader)
        .filter(([, v]) => v !== undefined && v !== 0)
        .map(([k, v]) => `\`${k}: ${Array.isArray(v) ? `[${v.join(", ")}]` : v}\``)
        .join(", ")
    : "clean";

  return [
    `---`,
    `collection: lemo-opuscar`,
    `styleId: ${p.id}`,
    `code: ${p.code}`,
    `opuscarSlug: ${p.opuscarSlug ?? ""}`,
    `category: ${p.opuscarCategory ?? p.category}`,
    `castPolicy: ${p.castPolicy}`,
    `docsLicense: ${p.docsLicense ?? "CC-BY-NC-4.0"}`,
    `coverLicense: ${p.coverLicense ?? "CC-BY-4.0"}`,
    `attribution: "${(p.attribution ?? "Lemo-Opuscar by Lemomo (LemoLab)").replace(/"/g, "'")}"`,
    `---`,
    ``,
    `> **Storia Studio Native Execution Adapter** — Apply first via \`apply_animation_style({ projectId, styleId: "${p.id}" })\`.`,
    `> - **Palette Tokens:** \`bg ${p.palette.bg}\` · \`card ${p.palette.cardBg}\` · \`ink ${p.palette.ink}\` · \`accent ${p.palette.accent}\` · \`secondary ${p.palette.secondaryAccent}\``,
    `> - **Typography & Transition:** Heading \`${p.typography.headingFont}\` · Subtitles \`${p.typography.subtitleFont}\` · Default transition \`${p.defaultTransition}\``,
    `> - **Cast Policy (\`${p.castPolicy}\`):** ${p.castPolicy === "mostly_no_cast" ? "Default to `cast: []` / `characters: []` — let the medium, diagrams, or world be the protagonist." : p.castPolicy === "minimal_optional" ? "Characters strictly optional (`characters: []` on environment/data beats)." : `Integrate characters via \`characterRenderStyle: "${p.characterRenderStyle}"\` and drop them on establishing/object beats.`}`,
    `> - **Active GPU Shader Profile:** ${shaderKeys}`,
    `> - **How to execute inside Storia Studio:** Author **bespoke, full-bleed, multi-plane SVG scenes & props** via \`create_svg_asset\` faithful to the materials, line weights, and colour logic below — NEVER paste generic floating stickers or recycle cliché \`proceduralProp\` icons. Pair with native \`shape\` data-viz, camera keyframes, timed \`effectClip\` overlays, and SFX/music ducking. Read \`opuscar-director.md\` (pacing & film craft) and \`opuscar-technique.md\` (code-film patterns) for global directing craft.`,
    `> - **License & Credit:** Full original \`STYLE.md\` from [lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) (${p.attribution ?? "Lemomo / LemoLab"}). Docs: **CC BY-NC 4.0** (non-commercial). Cover frame: **${p.coverLicense ?? "CC-BY-4.0"}**.`,
    imgWarning,
    `---`,
    ``,
  ].join("\n");
}
