import {
  type AnimationStyleId,
  type FlagshipAnimationStyleId,
  getAnimationStylePreset,
  normalizeAnimationStyleId,
} from "@storia/schema";

export type SpriteStyleTreatment =
  | "none"
  | "pixel"
  | "psx"
  | "stylized_3d"
  | "kurzgesagt"
  | "anime_cel"
  | "paper_cutout"
  | "handdrawn"
  | "retro_tv"
  | "vintage_1930s"
  | "noir_thriller"
  | "diorama_25d"
  | "true_3d"
  | "hybrid_2d3d";

export type ShapeStyleTreatment =
  | "clean"
  | "stylized_3d"
  | "kurzgesagt"
  | "anime_cel"
  | "pixel"
  | "psx"
  | "handdrawn"
  | "paper_cutout"
  | "neon_glow"
  | "comic_ink";

export type TextStyleTreatment =
  | "clean"
  | "extrude_3d"
  | "kurzgesagt"
  | "anime_cel"
  | "pixel_crisp"
  | "psx_retro"
  | "paper_sticker"
  | "retro_glow"
  | "comic_pop";

export interface StyleShaderProfile {
  pixelateOn?: number;
  virtualHeight?: number;
  colorLevels?: number;
  ditherStrength?: number;
  scanlines?: number;
  ntscBleed?: number;
  boilStrength?: number;
  paperStrength?: number;
  celContrast?: number;
  halationStrength?: number;
  halationTint?: [number, number, number];
  grainStrength?: number;
  sepiaStrength?: number;
  noirStrength?: number;
  neonStrength?: number;
  chromaPx?: number;
  vignetteStrength?: number;
  /** Optical Tilt-Shift / Bokeh Depth-of-Field strength (0..1.5) */
  dofStrength?: number;
  /** Focal plane Y in normalized screen space (0..1, default 0.60) */
  dofFocusY?: number;
  /** ACES Filmic tone-mapping + subtle teal/orange split-toning strength (0..1.2) */
  filmicStrength?: number;
  /** Horizontal anamorphic cinema lens streak bloom (0..1.2) */
  anamorphicStrength?: number;
  /** Subtle GPU Sobel ink edge accent (0..1) */
  inkEdgeStrength?: number;
  /** Spider-Verse shadow Ben-Day halftone pattern (0..1) */
  halftoneStrength?: number;
}

export interface StyleRenderProfile {
  id: AnimationStyleId;
  /** Forces nearest-neighbor sampling on textures (sprites, backgrounds, PiP, character parts). */
  forceNearestSampling: boolean;
  /** Applies the GPU post-processing shader to the entire stage (including HUD text & subtitles). */
  applyPostFxToHudAndSubtitles: boolean;
  /** Optional virtual pixel grid step height for snapping transforms (0 = off). */
  pixelSnapVirtualHeight: number;
  /** Style-aware treatment applied to sprites, imported images, and procedural props. */
  spriteTreatment: SpriteStyleTreatment;
  /** Style-aware treatment applied to procedural shapes. */
  shapeTreatment: ShapeStyleTreatment;
  /** Style-aware treatment applied to text layers. */
  textTreatment: TextStyleTreatment;
  /** Style-level color & material accent for auto-harmonized outlines/shadows/rims. */
  inkColor: string;
  accentColor: string;
  paperBorderColor: string;
  /** Projects a perspective-skewed directional cast shadow on the floor beneath characters & sprites. */
  castFloorShadow: boolean;
  /** GPU silhouette rim-light color matching the 3D scene key light. */
  rimLightColor: string;
  /** GPU silhouette rim-light intensity (0 = disabled, 0.35..0.95 = crisp rim lighting). */
  rimLightStrength: number;
  /** Directional rim light angle in degrees (e.g. -35 = upper-left key light). */
  rimLightAngleDeg: number;
  /** Environmental bounce tint gently wrapping sprites into the scene atmosphere. */
  ambientTint: string;
  /** Ambient wrap mix factor (0..0.35). */
  ambientMix: number;
  /** Soft optical background separation blur (px) behind crisp foreground 2D subjects (0 = off). */
  backgroundDofPx: number;
  /** GPU post-processing shader overrides merged automatically for this animation style. */
  shader: StyleShaderProfile;
}

const DEFAULT_PROFILE: StyleRenderProfile = {
  id: "storia_editorial",
  forceNearestSampling: false,
  applyPostFxToHudAndSubtitles: false,
  pixelSnapVirtualHeight: 0,
  spriteTreatment: "none",
  shapeTreatment: "clean",
  textTreatment: "clean",
  inkColor: "#0f1422",
  accentColor: "#ffd447",
  paperBorderColor: "#fffdf8",
  castFloorShadow: false,
  rimLightColor: "#ffffff",
  rimLightStrength: 0,
  rimLightAngleDeg: -38,
  ambientTint: "#1a2540",
  ambientMix: 0,
  backgroundDofPx: 0,
  shader: {},
};

const STYLE_PROFILES: Record<FlagshipAnimationStyleId, Partial<StyleRenderProfile>> = {
  storia_editorial: {
    spriteTreatment: "none",
    shapeTreatment: "clean",
    textTreatment: "clean",
    inkColor: "#141622",
    accentColor: "#ffd447",
    castFloorShadow: true,
    rimLightColor: "#ffe49e",
    rimLightStrength: 0.24,
    rimLightAngleDeg: -36,
    ambientTint: "#1a223b",
    ambientMix: 0.06,
    shader: {
      celContrast: 0.12,
      filmicStrength: 0.14,
      vignetteStrength: 0.22,
    },
  },

  a4_cozy: {
    spriteTreatment: "none",
    shapeTreatment: "clean",
    textTreatment: "clean",
    inkColor: "#1c1821",
    accentColor: "#f4a261",
    castFloorShadow: true,
    rimLightColor: "#ffdca8",
    rimLightStrength: 0.28,
    rimLightAngleDeg: -34,
    ambientTint: "#4a3244",
    ambientMix: 0.06,
    shader: {
      halationStrength: 0.3,
      halationTint: [1.0, 0.76, 0.52],
      grainStrength: 0.04,
      vignetteStrength: 0.2,
    },
  },

  a5_historical: {
    spriteTreatment: "none",
    shapeTreatment: "comic_ink",
    textTreatment: "clean",
    inkColor: "#141318",
    accentColor: "#e0b64e",
    castFloorShadow: true,
    rimLightColor: "#ffe8a3",
    rimLightStrength: 0.3,
    rimLightAngleDeg: -32,
    ambientTint: "#2d2820",
    ambientMix: 0.05,
    shader: {
      celContrast: 0.18,
      sepiaStrength: 0.06,
      grainStrength: 0.04,
      vignetteStrength: 0.22,
    },
  },

  c1_stylized_3d: {
    spriteTreatment: "stylized_3d",
    shapeTreatment: "stylized_3d",
    textTreatment: "extrude_3d",
    inkColor: "#0c1324",
    accentColor: "#38bdf8",
    castFloorShadow: true,
    rimLightColor: "#7dd3fc",
    rimLightStrength: 0.48,
    rimLightAngleDeg: -38,
    ambientTint: "#1c2d54",
    ambientMix: 0.08,
    backgroundDofPx: 1.4,
    shader: {
      celContrast: 0.22,
      filmicStrength: 0.34,
      halationStrength: 0.28,
      halationTint: [0.42, 0.78, 1.0],
      vignetteStrength: 0.24,
    },
  },

  c2_kurzgesagt: {
    spriteTreatment: "kurzgesagt",
    shapeTreatment: "kurzgesagt",
    textTreatment: "kurzgesagt",
    inkColor: "#16213e",
    accentColor: "#00b8a9",
    paperBorderColor: "#f0f4ff",
    castFloorShadow: true,
    rimLightColor: "#4facfe",
    rimLightStrength: 0.38,
    rimLightAngleDeg: -38,
    ambientTint: "#132242",
    ambientMix: 0.07,
    shader: {
      celContrast: 0.22,
      halationStrength: 0.26,
      halationTint: [0.31, 0.67, 1.0],
      grainStrength: 0.025,
      vignetteStrength: 0.22,
    },
  },

  c5_paper_cutout: {
    applyPostFxToHudAndSubtitles: true,
    spriteTreatment: "paper_cutout",
    shapeTreatment: "paper_cutout",
    textTreatment: "paper_sticker",
    inkColor: "#221c16",
    accentColor: "#e05a47",
    paperBorderColor: "#fbf7ef",
    castFloorShadow: true,
    rimLightColor: "#fff4dc",
    rimLightStrength: 0.24,
    rimLightAngleDeg: -42,
    shader: {
      paperStrength: 0.28,
      boilStrength: 0.14,
      grainStrength: 0.06,
      vignetteStrength: 0.18,
    },
  },

  c6_scitech_infographic: {
    spriteTreatment: "none",
    shapeTreatment: "neon_glow",
    textTreatment: "clean",
    inkColor: "#f4f6fa",
    accentColor: "#ccff00",
    castFloorShadow: false,
    rimLightColor: "#ccff00",
    rimLightStrength: 0.14,
    rimLightAngleDeg: -40,
    ambientTint: "#0b0d12",
    ambientMix: 0.04,
    shader: {
      celContrast: 0.14,
      halationStrength: 0.16,
      halationTint: [0.8, 1.0, 0.0],
      vignetteStrength: 0.16,
    },
  },

  c7_editorial_cutaway: {
    spriteTreatment: "stylized_3d",
    shapeTreatment: "clean",
    textTreatment: "clean",
    inkColor: "#12131a",
    accentColor: "#f5c24b",
    castFloorShadow: true,
    rimLightColor: "#fde68a",
    rimLightStrength: 0.36,
    rimLightAngleDeg: -35,
    ambientTint: "#1d182e",
    ambientMix: 0.08,
    shader: {
      celContrast: 0.18,
      filmicStrength: 0.24,
      halationStrength: 0.28,
      halationTint: [0.96, 0.76, 0.3],
      vignetteStrength: 0.32,
    },
  },

  c10_hybrid_2d3d: {
    spriteTreatment: "hybrid_2d3d",
    shapeTreatment: "comic_ink",
    textTreatment: "clean",
    inkColor: "#241726",
    accentColor: "#ffd08a",
    castFloorShadow: true,
    rimLightColor: "#ffd2a8",
    rimLightStrength: 0.22,
    rimLightAngleDeg: -38,
    ambientTint: "#444380",
    ambientMix: 0.08,
    backgroundDofPx: 1.8,
    shader: {
      dofStrength: 0.22,
      dofFocusY: 0.62,
      celContrast: 0.18,
      filmicStrength: 0.18,
      halationStrength: 0.24,
      halationTint: [1.0, 0.82, 0.54],
      // Strictly OFF per mromidev/claude-animated-shorts SKILL.md (zero grain, crisp painted surfaces)
      grainStrength: 0,
      vignetteStrength: 0.16,
    },
  },
};

export function getStyleRenderProfile(styleId?: AnimationStyleId | string): StyleRenderProfile {
  const id = normalizeAnimationStyleId(styleId);
  const flagshipOverride = (STYLE_PROFILES as Partial<Record<AnimationStyleId, Partial<StyleRenderProfile>>>)[id];
  if (flagshipOverride) {
    return {
      ...DEFAULT_PROFILE,
      ...flagshipOverride,
      id,
      shader: {
        ...DEFAULT_PROFILE.shader,
        ...(flagshipOverride.shader ?? {}),
      },
    };
  }

  // All 98 Lemo-Opuscar film styles carry calibrated per-style GPU renderHints
  const preset = getAnimationStylePreset(id);
  const rh = preset.renderHint;
  if (rh) {
    return {
      ...DEFAULT_PROFILE,
      id,
      forceNearestSampling: Boolean(rh.forceNearestSampling),
      applyPostFxToHudAndSubtitles: Boolean(rh.applyPostFxToHudAndSubtitles),
      pixelSnapVirtualHeight: rh.pixelSnapVirtualHeight ?? 0,
      spriteTreatment: rh.spriteTreatment,
      shapeTreatment: rh.shapeTreatment,
      textTreatment: rh.textTreatment,
      inkColor: preset.palette.ink,
      accentColor: preset.palette.accent,
      paperBorderColor: rh.paperBorderColor ?? DEFAULT_PROFILE.paperBorderColor,
      castFloorShadow: Boolean(rh.castFloorShadow),
      rimLightColor: rh.rimLightColor ?? preset.palette.accent,
      rimLightStrength: rh.rimLightStrength ?? 0,
      rimLightAngleDeg: rh.rimLightAngleDeg ?? DEFAULT_PROFILE.rimLightAngleDeg,
      ambientTint: rh.ambientTint ?? preset.palette.bg,
      ambientMix: rh.ambientMix ?? 0,
      backgroundDofPx: rh.backgroundDofPx ?? 0,
      shader: {
        ...DEFAULT_PROFILE.shader,
        ...(rh.shader ?? {}),
      },
    };
  }

  return { ...DEFAULT_PROFILE, id };
}
