import type { AnimationStyleId } from "@storia/schema";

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

const STYLE_PROFILES: Partial<Record<AnimationStyleId, Partial<StyleRenderProfile>>> = {
  storia_editorial: {
    spriteTreatment: "none",
    shapeTreatment: "clean",
    textTreatment: "clean",
    inkColor: "#141622",
    accentColor: "#ffd447",
    shader: { celContrast: 0.08 },
  },

  c1_stylized_3d: {
    spriteTreatment: "stylized_3d",
    shapeTreatment: "stylized_3d",
    textTreatment: "extrude_3d",
    inkColor: "#0c1324",
    accentColor: "#38bdf8",
    castFloorShadow: true,
    rimLightColor: "#7dd3fc",
    rimLightStrength: 0.45,
    rimLightAngleDeg: -38,
    ambientTint: "#1c2d54",
    ambientMix: 0.08,
    backgroundDofPx: 1.4,
    shader: {
      celContrast: 0.22,
      filmicStrength: 0.32,
      halationStrength: 0.3,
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
    paperBorderColor: "#f0f0f0",
    castFloorShadow: true,
    rimLightColor: "#4facfe",
    rimLightStrength: 0.42,
    rimLightAngleDeg: -38,
    ambientTint: "#1a1a2e",
    ambientMix: 0.08,
    shader: {
      celContrast: 0.24,
      halationStrength: 0.26,
      halationTint: [0.31, 0.67, 1.0],
      grainStrength: 0.03,
      vignetteStrength: 0.24,
    },
  },

  c3_anime_cel: {
    spriteTreatment: "anime_cel",
    shapeTreatment: "anime_cel",
    textTreatment: "anime_cel",
    inkColor: "#141a2e",
    accentColor: "#ff477e",
    castFloorShadow: true,
    rimLightColor: "#ffd4a8",
    rimLightStrength: 0.56,
    rimLightAngleDeg: -30,
    ambientTint: "#2d1f44",
    ambientMix: 0.08,
    backgroundDofPx: 1.2,
    shader: {
      celContrast: 0.32,
      filmicStrength: 0.24,
      halationStrength: 0.38,
      halationTint: [1.0, 0.72, 0.56],
      anamorphicStrength: 0.22,
      chromaPx: 0.9,
      vignetteStrength: 0.22,
    },
  },

  c4_retro_psx: {
    forceNearestSampling: true,
    applyPostFxToHudAndSubtitles: true,
    pixelSnapVirtualHeight: 240,
    spriteTreatment: "psx",
    shapeTreatment: "psx",
    textTreatment: "psx_retro",
    inkColor: "#060814",
    accentColor: "#22d3ee",
    shader: {
      pixelateOn: 1,
      virtualHeight: 240,
      colorLevels: 31,
      ditherStrength: 0.68,
      scanlines: 0.24,
      ntscBleed: 0.26,
      chromaPx: 1.4,
      vignetteStrength: 0.34,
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
    rimLightStrength: 0.25,
    rimLightAngleDeg: -42,
    shader: {
      paperStrength: 0.34,
      boilStrength: 0.18,
      grainStrength: 0.08,
      vignetteStrength: 0.2,
    },
  },

  b7_pixel_theater: {
    forceNearestSampling: true,
    applyPostFxToHudAndSubtitles: true,
    pixelSnapVirtualHeight: 270,
    spriteTreatment: "pixel",
    shapeTreatment: "pixel",
    textTreatment: "pixel_crisp",
    inkColor: "#0b0e1c",
    accentColor: "#ffd447",
    shader: {
      pixelateOn: 1,
      virtualHeight: 270,
      colorLevels: 20,
      ditherStrength: 0.28,
      scanlines: 0.06,
      vignetteStrength: 0.24,
    },
  },

  b3_retro_tv: {
    applyPostFxToHudAndSubtitles: true,
    spriteTreatment: "retro_tv",
    shapeTreatment: "neon_glow",
    textTreatment: "retro_glow",
    inkColor: "#080b14",
    accentColor: "#60a5fa",
    shader: {
      scanlines: 0.32,
      ntscBleed: 0.22,
      chromaPx: 1.8,
      halationStrength: 0.36,
      halationTint: [0.42, 0.68, 1.0],
      vignetteStrength: 0.42,
    },
  },

  b1_minimal_handdrawn: {
    applyPostFxToHudAndSubtitles: true,
    spriteTreatment: "handdrawn",
    shapeTreatment: "handdrawn",
    textTreatment: "clean",
    inkColor: "#181a1f",
    accentColor: "#e11d48",
    shader: {
      paperStrength: 0.22,
      boilStrength: 0.28,
      vignetteStrength: 0,
    },
  },

  b2_colorful_handdrawn: {
    applyPostFxToHudAndSubtitles: true,
    spriteTreatment: "handdrawn",
    shapeTreatment: "handdrawn",
    textTreatment: "clean",
    inkColor: "#24201c",
    accentColor: "#d97757",
    shader: {
      paperStrength: 0.28,
      boilStrength: 0.24,
      vignetteStrength: 0.08,
    },
  },

  b5_avatar_explainer: {
    spriteTreatment: "handdrawn",
    shapeTreatment: "handdrawn",
    textTreatment: "comic_pop",
    inkColor: "#19191f",
    accentColor: "#dc2626",
    shader: {
      paperStrength: 0.16,
      boilStrength: 0.14,
      vignetteStrength: 0.06,
    },
  },

  b6_dynamic_meme: {
    spriteTreatment: "handdrawn",
    shapeTreatment: "comic_ink",
    textTreatment: "comic_pop",
    inkColor: "#111116",
    accentColor: "#f97316",
    shader: {
      celContrast: 0.18,
      boilStrength: 0.15,
    },
  },

  a7_rubber_hose: {
    applyPostFxToHudAndSubtitles: true,
    spriteTreatment: "vintage_1930s",
    shapeTreatment: "handdrawn",
    textTreatment: "comic_pop",
    inkColor: "#1b1a18",
    accentColor: "#b84a39",
    shader: {
      paperStrength: 0.26,
      sepiaStrength: 0.24,
      grainStrength: 0.16,
      boilStrength: 0.34,
      vignetteStrength: 0.38,
    },
  },

  a8_ghibli: {
    spriteTreatment: "none",
    shapeTreatment: "clean",
    textTreatment: "clean",
    inkColor: "#1e2e3d",
    accentColor: "#f6c968",
    castFloorShadow: true,
    rimLightColor: "#ffe4a0",
    rimLightStrength: 0.4,
    rimLightAngleDeg: -34,
    ambientTint: "#2d4c5c",
    ambientMix: 0.06,
    shader: {
      paperStrength: 0.14,
      filmicStrength: 0.28,
      halationStrength: 0.44,
      halationTint: [1.0, 0.84, 0.56],
      celContrast: 0.14,
      vignetteStrength: 0.2,
    },
  },

  a6_amber_noir: {
    spriteTreatment: "noir_thriller",
    shapeTreatment: "clean",
    textTreatment: "clean",
    inkColor: "#0c0a0e",
    accentColor: "#f59e0b",
    castFloorShadow: true,
    rimLightColor: "#ffb84d",
    rimLightStrength: 0.62,
    rimLightAngleDeg: -26,
    ambientTint: "#1a1109",
    ambientMix: 0.12,
    shader: {
      filmicStrength: 0.5,
      halationStrength: 0.46,
      halationTint: [1.0, 0.62, 0.18],
      anamorphicStrength: 0.28,
      grainStrength: 0.15,
      vignetteStrength: 0.5,
      celContrast: 0.2,
    },
  },

  b4_survival_thriller: {
    spriteTreatment: "noir_thriller",
    shapeTreatment: "comic_ink",
    textTreatment: "extrude_3d",
    inkColor: "#090b10",
    accentColor: "#ef4444",
    shader: {
      noirStrength: 0.35,
      grainStrength: 0.18,
      chromaPx: 1.5,
      vignetteStrength: 0.52,
      celContrast: 0.24,
    },
  },

  a2_modern_pop: {
    spriteTreatment: "kurzgesagt",
    shapeTreatment: "neon_glow",
    textTreatment: "kurzgesagt",
    inkColor: "#141824",
    accentColor: "#06b6d4",
    shader: {
      celContrast: 0.15,
      vignetteStrength: 0,
    },
  },

  a1_classic_dark: {
    spriteTreatment: "none",
    shapeTreatment: "neon_glow",
    textTreatment: "clean",
    inkColor: "#ffffff",
    accentColor: "#38bdf8",
    shader: {
      halationStrength: 0.18,
      halationTint: [0.35, 0.78, 1.0],
      vignetteStrength: 0.12,
    },
  },

  a1_classic_light: {
    spriteTreatment: "handdrawn",
    shapeTreatment: "handdrawn",
    textTreatment: "clean",
    inkColor: "#111111",
    accentColor: "#ef4444",
    shader: {
      vignetteStrength: 0,
    },
  },

  a3_prehistoric: {
    spriteTreatment: "handdrawn",
    shapeTreatment: "handdrawn",
    textTreatment: "comic_pop",
    inkColor: "#1c1008",
    accentColor: "#ff7a2e",
    shader: {
      paperStrength: 0.2,
      halationStrength: 0.42,
      halationTint: [1.0, 0.52, 0.2],
      grainStrength: 0.14,
      vignetteStrength: 0.42,
    },
  },

  a4_cozy: {
    spriteTreatment: "none",
    shapeTreatment: "clean",
    textTreatment: "clean",
    inkColor: "#241b2b",
    accentColor: "#f4a261",
    shader: {
      halationStrength: 0.34,
      halationTint: [1.0, 0.74, 0.5],
      grainStrength: 0.08,
      vignetteStrength: 0.24,
    },
  },

  a5_historical: {
    spriteTreatment: "none",
    shapeTreatment: "comic_ink",
    textTreatment: "clean",
    inkColor: "#18141c",
    accentColor: "#e0b64e",
    shader: {
      paperStrength: 0.14,
      sepiaStrength: 0.12,
      celContrast: 0.16,
      grainStrength: 0.1,
      vignetteStrength: 0.3,
    },
  },

  b8_greek_mythology: {
    spriteTreatment: "anime_cel",
    shapeTreatment: "comic_ink",
    textTreatment: "extrude_3d",
    inkColor: "#2a180d",
    accentColor: "#e5b84b",
    shader: {
      paperStrength: 0.18,
      celContrast: 0.24,
      halationStrength: 0.34,
      halationTint: [1.0, 0.78, 0.34],
      vignetteStrength: 0.32,
    },
  },

  c6_scitech_infographic: {
    spriteTreatment: "kurzgesagt",
    shapeTreatment: "neon_glow",
    textTreatment: "clean",
    inkColor: "#f4f6fa",
    accentColor: "#ccff00",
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
    rimLightStrength: 0.34,
    rimLightAngleDeg: -35,
    shader: {
      celContrast: 0.16,
      filmicStrength: 0.22,
      halationStrength: 0.28,
      halationTint: [0.96, 0.76, 0.3],
      vignetteStrength: 0.32,
    },
  },

  // ============================================================================
  // FLAGSHIP 2.5D / TRUE 3D / POLISHED 2D-CHARACTERS-IN-3D-WORLD STYLES
  // ============================================================================

  c8_diorama_25d: {
    spriteTreatment: "diorama_25d",
    shapeTreatment: "stylized_3d",
    textTreatment: "extrude_3d",
    inkColor: "#0d1324",
    accentColor: "#fbbf24",
    paperBorderColor: "#fdf8ed",
    castFloorShadow: true,
    rimLightColor: "#ffd278",
    rimLightStrength: 0.72,
    rimLightAngleDeg: -32,
    ambientTint: "#1a2847",
    ambientMix: 0.08,
    backgroundDofPx: 0,
    shader: {
      dofStrength: 0.32,
      dofFocusY: 0.58,
      filmicStrength: 0.44,
      halationStrength: 0.38,
      halationTint: [1.0, 0.78, 0.36],
      celContrast: 0.16,
      grainStrength: 0.015,
      vignetteStrength: 0.28,
    },
  },

  c9_true_3d: {
    spriteTreatment: "true_3d",
    shapeTreatment: "stylized_3d",
    textTreatment: "extrude_3d",
    inkColor: "#050914",
    accentColor: "#38bdf8",
    castFloorShadow: true,
    rimLightColor: "#56d3ff",
    rimLightStrength: 0.78,
    rimLightAngleDeg: -40,
    ambientTint: "#0d1f40",
    ambientMix: 0.09,
    backgroundDofPx: 0,
    shader: {
      filmicStrength: 0.6,
      anamorphicStrength: 0.48,
      halationStrength: 0.36,
      halationTint: [0.3, 0.78, 1.0],
      celContrast: 0.2,
      chromaPx: 0.55,
      grainStrength: 0.012,
      vignetteStrength: 0.28,
    },
  },

  c10_hybrid_2d3d: {
    spriteTreatment: "hybrid_2d3d",
    shapeTreatment: "anime_cel",
    textTreatment: "anime_cel",
    inkColor: "#0c1020",
    accentColor: "#ff5c8a",
    castFloorShadow: true,
    rimLightColor: "#ff9ec4",
    rimLightStrength: 0.85,
    rimLightAngleDeg: -34,
    ambientTint: "#1b2852",
    ambientMix: 0.1,
    backgroundDofPx: 0.45,
    shader: {
      dofStrength: 0.16,
      dofFocusY: 0.62,
      filmicStrength: 0.46,
      anamorphicStrength: 0.36,
      halationStrength: 0.34,
      halationTint: [1.0, 0.48, 0.72],
      celContrast: 0.24,
      halftoneStrength: 0.05,
      chromaPx: 0.55,
      grainStrength: 0.015,
      vignetteStrength: 0.24,
    },
  },
};

export function getStyleRenderProfile(styleId?: AnimationStyleId): StyleRenderProfile {
  const id = styleId ?? "storia_editorial";
  const override = STYLE_PROFILES[id];
  if (!override) return { ...DEFAULT_PROFILE, id };
  return {
    ...DEFAULT_PROFILE,
    ...override,
    id,
    shader: {
      ...DEFAULT_PROFILE.shader,
      ...(override.shader ?? {}),
    },
  };
}
