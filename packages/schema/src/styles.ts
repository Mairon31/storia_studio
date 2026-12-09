import { z } from "zod";
import {
  OPUSCAR_ANIMATION_STYLE_IDS,
  OPUSCAR_CATEGORIES,
  OPUSCAR_SLUG_TO_ID,
  OPUSCAR_STYLE_PRESETS,
  type OpuscarAnimationStyleId,
  type OpuscarCategoryInfo,
} from "./opuscarStyles.js";

export {
  OPUSCAR_ANIMATION_STYLE_IDS,
  OPUSCAR_CATEGORIES,
  OPUSCAR_SLUG_TO_ID,
  OPUSCAR_STYLE_PRESETS,
  type OpuscarAnimationStyleId,
  type OpuscarCategoryInfo,
};

/** 9 native flagship visual art & AI direction skills authored for Storia Studio. */
export const FLAGSHIP_ANIMATION_STYLE_IDS = [
  "storia_editorial",
  "a4_cozy",
  "a5_historical",
  "c1_stylized_3d",
  "c2_kurzgesagt",
  "c5_paper_cutout",
  "c6_scitech_infographic",
  "c7_editorial_cutaway",
  "c10_hybrid_2d3d",
] as const;
export type FlagshipAnimationStyleId = (typeof FLAGSHIP_ANIMATION_STYLE_IDS)[number];

/**
 * Full catalog of 107 visual art & AI direction skills in Storia Studio:
 *   - 9 native Flagship Storia styles
 *   - 98 Lemo-Opuscar film styles (excluding living-screencast / Clawd)
 */
export const ALL_ANIMATION_STYLE_IDS = [
  ...FLAGSHIP_ANIMATION_STYLE_IDS,
  ...OPUSCAR_ANIMATION_STYLE_IDS,
] as const;

export const AnimationStyleIdSchema = z.enum(ALL_ANIMATION_STYLE_IDS);
export type AnimationStyleId = z.infer<typeof AnimationStyleIdSchema>;

/** Maps legacy / retired style IDs to the closest active curated style so saved projects open cleanly. */
export const LEGACY_ANIMATION_STYLE_MAP: Record<string, AnimationStyleId> = {
  a1_classic_dark: "c6_scitech_infographic",
  a1_classic_light: "a4_cozy",
  a2_modern_pop: "c6_scitech_infographic",
  a3_prehistoric: "a5_historical",
  a6_amber_noir: "c7_editorial_cutaway",
  a7_rubber_hose: "a5_historical",
  a8_ghibli: "a4_cozy",
  b1_minimal_handdrawn: "a4_cozy",
  b2_colorful_handdrawn: "c5_paper_cutout",
  b3_retro_tv: "c6_scitech_infographic",
  b4_survival_thriller: "c7_editorial_cutaway",
  b5_avatar_explainer: "storia_editorial",
  b6_dynamic_meme: "storia_editorial",
  b7_pixel_theater: "storia_editorial",
  b8_greek_mythology: "a5_historical",
  c3_anime_cel: "storia_editorial",
  c4_retro_psx: "storia_editorial",
  c8_diorama_25d: "c1_stylized_3d",
  c9_true_3d: "c1_stylized_3d",
};

/** Resolve any active ID, Opuscar slug (`"blueprint"`, `"ink-wash"`), short code (`"ST"`, `"C3D"`, `"O44"`), or retired legacy style ID to a valid active `AnimationStyleId`. */
export function normalizeAnimationStyleId(raw?: string | null): AnimationStyleId {
  if (!raw || typeof raw !== "string") return "storia_editorial";
  const trimmed = raw.trim();
  if ((ALL_ANIMATION_STYLE_IDS as readonly string[]).includes(trimmed)) {
    return trimmed as AnimationStyleId;
  }
  const lower = trimmed.toLowerCase();
  if ((ALL_ANIMATION_STYLE_IDS as readonly string[]).includes(lower)) {
    return lower as AnimationStyleId;
  }
  const slugKey = lower.replace(/^opuscar[/_-]/, "").replace(/\.md$/, "").replace(/_/g, "-");
  if (slugKey in OPUSCAR_SLUG_TO_ID) {
    return OPUSCAR_SLUG_TO_ID[slugKey]!;
  }
  if (lower in LEGACY_ANIMATION_STYLE_MAP) {
    return LEGACY_ANIMATION_STYLE_MAP[lower]!;
  }
  const up = trimmed.toUpperCase();
  if (/^O\d{1,2}$/.test(up)) {
    const padded = `O${up.slice(1).padStart(2, "0")}`;
    const byCode = Object.values(OPUSCAR_STYLE_PRESETS).find((p) => p.code === padded);
    if (byCode) return byCode.id;
  }
  const codeMap: Record<string, AnimationStyleId> = {
    ST: "storia_editorial",
    STORIA: "storia_editorial",
    A4: "a4_cozy",
    COZY: "a4_cozy",
    A5: "a5_historical",
    HIST: "a5_historical",
    "3D": "c1_stylized_3d",
    CLAY: "c1_stylized_3d",
    C1: "c1_stylized_3d",
    KZ: "c2_kurzgesagt",
    KURZGESAGT: "c2_kurzgesagt",
    C2: "c2_kurzgesagt",
    PAP: "c5_paper_cutout",
    PAPER: "c5_paper_cutout",
    C5: "c5_paper_cutout",
    LAB: "c6_scitech_infographic",
    SCITECH: "c6_scitech_infographic",
    C6: "c6_scitech_infographic",
    DOC: "c7_editorial_cutaway",
    CUTAWAY: "c7_editorial_cutaway",
    C7: "c7_editorial_cutaway",
    C3D: "c10_hybrid_2d3d",
    C10: "c10_hybrid_2d3d",
    "2D3D": "c10_hybrid_2d3d",
    HYBRID: "c10_hybrid_2d3d",
    CARTOON3D: "c10_hybrid_2d3d",
  };
  if (up in codeMap) return codeMap[up]!;
  return "storia_editorial";
}

/** Backwards-compatible Zod schema for loading persisted projects/brand kits with retired style IDs. */
export const CompatibleAnimationStyleIdSchema = z.preprocess(
  (val) => (typeof val === "string" ? normalizeAnimationStyleId(val) : val),
  AnimationStyleIdSchema,
);

export const CharacterRenderStyleSchema = z.enum([
  "auto",
  "editorial",
  "cozy_minimal",
  "historical_cartoon",
  "cartoon_bean_2d",
  "stylized_3d",
  "kurzgesagt",
  "paper_cutout",
  // Legacy character-only overrides kept parse-safe for older saved projects
  "cinematic_realistic",
  "anime_cel",
  "retro_psx",
  "classic_dark",
  "classic_light",
  "modern_beanie",
  "handdrawn",
  "retro_tv",
  "thriller",
  "rubber_hose",
  "meme",
  "pixel_theater",
  "greek_mythology",
]);
export type CharacterRenderStyle = z.infer<typeof CharacterRenderStyleSchema>;

export type StyleCollection = "storia" | "opuscar";
export type StyleCategory = "editorial" | "storytelling" | "stylized" | "infographic";
export type StyleCastPolicy = "story_driven" | "minimal_optional" | "mostly_no_cast";

/** Per-style calibrated GPU shader & layer treatment hints consumed by @storia/renderer and applyAnimationStyle. */
export interface StyleRenderHint {
  spriteTreatment:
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
  shapeTreatment:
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
  textTreatment:
    | "clean"
    | "extrude_3d"
    | "kurzgesagt"
    | "anime_cel"
    | "pixel_crisp"
    | "psx_retro"
    | "paper_sticker"
    | "retro_glow"
    | "comic_pop";
  forceNearestSampling?: boolean;
  applyPostFxToHudAndSubtitles?: boolean;
  pixelSnapVirtualHeight?: number;
  castFloorShadow?: boolean;
  paperBorderColor?: string;
  rimLightColor?: string;
  rimLightStrength?: number;
  rimLightAngleDeg?: number;
  ambientTint?: string;
  ambientMix?: number;
  backgroundDofPx?: number;
  parallaxStrength?: number;
  shader: {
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
    dofStrength?: number;
    dofFocusY?: number;
    filmicStrength?: number;
    anamorphicStrength?: number;
    inkEdgeStrength?: number;
    halftoneStrength?: number;
  };
}

export interface AnimationStylePreset {
  id: AnimationStyleId;
  code: string;
  name: string;
  family: "storia" | "storytelling" | "studio_pro" | "opuscar";
  /** Distinguishes the 9 native flagship Storia styles from the 98 Lemo-Opuscar Film Library styles. */
  collection?: StyleCollection;
  category: StyleCategory;
  /** Original Lemo-Opuscar metadata when `collection === "opuscar"`. */
  opuscarSlug?: string;
  opuscarNum?: string;
  opuscarCategory?: string;
  opuscarCategoryEs?: string;
  nameAlt?: string;
  aka?: string[];
  uses?: string[];
  demoFilmTitle?: string;
  demoFilmLogline?: string;
  /** True when the style requires an external image generator (e.g. comic-history, manga-panels, text-flash-cuts). */
  requiresImageGen?: boolean;
  attribution?: string;
  docsLicense?: string;
  coverLicense?: string;
  /** High-resolution bundled vector/image cover path rendered in the Workspace Styles Overview. */
  coverImage: string;
  tagline: string;
  bestFor: string;
  /** Concise visual craft philosophy explaining what makes this art style authentic. */
  artPhilosophy: string;
  /** Guides the AI on whether characters should appear by default or stay optional/absent. */
  castPolicy: StyleCastPolicy;
  castGuidance: string;
  characterRenderStyle: Exclude<CharacterRenderStyle, "auto">;
  /** Maps to Stickman Director's b-audio-library selection_profiles (B1..B8 or *). */
  audioProfileCode: "B1" | "B2" | "B3" | "B4" | "B5" | "B6" | "B7" | "B8" | "*";
  background: {
    sourceType: "solid" | "gradient" | "procedural";
    color: string;
    gradientTop: string;
    gradientBottom: string;
    proceduralSet?: string;
    mood: "day" | "dusk" | "gold" | "night" | "ice" | "noir";
  };
  palette: {
    bg: string;
    ink: string;
    accent: string;
    secondaryAccent: string;
    cardBg: string;
  };
  typography: {
    headingFont: string;
    subtitleFont: string;
    subtitleColor: string;
    activeWordColor: string;
    accentWordColor: string;
    strokeColor: string;
    strokeWidth: number;
    uppercase: boolean;
    pillBackground: boolean;
    pillColor: string;
  };
  postProcessingPreset: "clean" | "cinematic" | "psx" | "pixel_art" | "noir";
  defaultTransition: string;
  /** Built-in full production SKILL markdown served via `/api/director/guides/:filename` and MCP `get_style_direction_guide`. */
  directionGuideFile: string;
  /** Core directing & staging rules for AI assembly. */
  creativeRules: string[];
  /** Concrete rules for authoring cohesive, integrated bespoke SVG scenes/props (no pasted-sticker look). */
  svgCraftingRules: string[];
  /** Repetitive clichés and failure modes explicitly forbidden in this style. */
  antiPatterns: string[];
  /** Compact pre-export visual QA checklist. */
  compositionChecklist: string[];
  /** Optional calibrated GPU shader & treatment profile (populated for all 98 Opuscar styles). */
  renderHint?: StyleRenderHint;
}

export const FLAGSHIP_STYLE_PRESETS: Record<FlagshipAnimationStyleId, AnimationStylePreset> = {
  storia_editorial: {
    id: "storia_editorial",
    code: "ST",
    name: "Storia Editorial 2D",
    family: "storia",
    category: "editorial",
    coverImage: "./style-covers/storia_editorial.svg",
    tagline: "Dirección 2D escena-primero (Storia 5.2): sets multiplano, elenco articulado cuando aporta historia, split-screen, PiP y tipografía cinética sin cajas",
    bestFor: "Documentales narrados, historia, cultura, ensayos visuales, paradojas y storytelling editorial de alta retención",
    artPhilosophy:
      "Cada plano se diseña como una viñeta cinematográfica viva en 3+ planos de profundidad (horizonte lejano, set arquitectónico/natural, sujeto anclado al suelo y encuadre en primer plano), con iluminación atmosférica coherente y cero sprites sueltos flotando sobre un degradado vacío.",
    castPolicy: "story_driven",
    castGuidance:
      "Usa elenco solo cuando la narración involucre personas o emoción humana. Limita el presentador solitario a ≤30% del metraje: alterna planos sin personajes (escenarios, mapas, objetos clave), escenas de 2–4 personajes interactuando (`lookAtLayerId`, `hug`, `sit`, `run`) y ventanas `pip` / `splitLayout`.",
    characterRenderStyle: "editorial",
    audioProfileCode: "B5",
    background: {
      sourceType: "procedural",
      color: "#121622",
      gradientTop: "#1a2036",
      gradientBottom: "#0a0d16",
      proceduralSet: "living_room",
      mood: "dusk",
    },
    palette: { bg: "#121622", ink: "#f5f5f7", accent: "#ffd447", secondaryAccent: "#f7c8d6", cardBg: "#1a2036" },
    typography: {
      headingFont: "ArchivoBlack",
      subtitleFont: "NotoSans",
      subtitleColor: "#ffffff",
      activeWordColor: "#ffd447",
      accentWordColor: "#f7c8d6",
      strokeColor: "#0a0d16",
      strokeWidth: 7,
      uppercase: true,
      pillBackground: false,
      pillColor: "#0b0f19",
    },
    postProcessingPreset: "cinematic",
    defaultTransition: "snap_zoom",
    directionGuideFile: "storia-editorial.md",
    creativeRules: [
      "Regla Scene-First (Storia 5.2): dramatiza lo que dice el guion con sets reales, 3+ planos de paralaje (`0.45`, `0.85`, `1.0`, `1.18`) y cambios visuales cada 3–5 s.",
      "Tope de presentador solo ≤30% del video: combina planos cinematográficos sin personajes (`characters: []`), escenas de conjunto (2–4 roles), `splitLayout` (pasado vs presente) y ventanas de recuerdo `pip`.",
      "Tipografía cinética y subtítulos karaoke SIN cajas rectangulares opacas: contornos vectoriales limpios, halo suave y `parallaxDepth: 0` en todos los títulos HUD.",
      "Varía el encuadre (`establishing`, `wide`, `medium`, `closeup`, `low_angle`, `over_shoulder`) y sincroniza cada corte a la voz grabada sin mutilar palabras.",
    ],
    svgCraftingRules: [
      "Contornos limpios de tinta oscura (`#0a0d16` o `#141824`, grosor consistente `2.5–4px` en viewBox 1080) con relleno plano + 1–2 bandas de sombra direccional coherente.",
      "Diseña fondos completos como arquitectura/paisaje en perspectiva (cielo con gradiente de mood, siluetas lejanas de baja saturación, plano medio con luces prácticas cálidas y primer plano oscuro oclusor).",
      "Integra todo objeto SVG en el escenario con sombra de contacto elíptica sobre la superficie donde apoya y leve tinte ambiental del `mood` — jamás pegues un icono aislado con fondo blanco o borde incongruente.",
    ],
    antiPatterns: [
      "Un solo narrador quieto abajo hablando todo el video mientras intercambian iconos flotantes sobre su cabeza.",
      "Pegar sprites/SVGs que se ven como imágenes superpuestas sin sombra de contacto, escala coherente ni relación con la luz del fondo.",
      "Encerrar titulares o estadísticas en rectángulos opacos estilo diapositiva de PowerPoint.",
      "Duplicar exactamente la misma frase en el titular, un callout y el subtítulo al mismo tiempo.",
    ],
    compositionChecklist: [
      "Mínimo 3 planos de profundidad en escenas narrativas clave.",
      "Presentador solitario ≤30% del metraje total; al menos 2–3 planos sin personajes o con elenco interactuando.",
      "Todos los títulos y etiquetas HUD con `parallaxDepth: 0` dentro de la zona segura.",
      "Puntuación de auditoría ≥80 sin cortes de escena a mitad de palabra hablada.",
    ],
  },

  a4_cozy: {
    id: "a4_cozy",
    code: "A4",
    name: "Cozy Storytelling",
    family: "storytelling",
    category: "storytelling",
    coverImage: "./style-covers/a4_cozy.svg",
    tagline: "Personajes minimalistas de cabeza y torso blancos expresivos sobre escenarios 2D cálidos, luminosos y ricos en atmósfera",
    bestFor: "Historias personales, hábitos, psicología, ciencia cercana, ensayos reflexivos y narrativa humana cálida",
    artPhilosophy:
      "El contraste emocional nace de figuras minimalistas ultra legibles (cabeza circular blanca rellena, torso blanco estilizado y extremidades oscuras finas) inmersas en entornos 2D pintados a todo color que cargan toda la luz, profundidad y atmósfera. «Cozy» es calidez visual, no obliga a que el tema sea alegre ni a repetir cafés.",
    castPolicy: "minimal_optional",
    castGuidance:
      "Usa 0 o 1 protagonista por defecto (o un elenco pequeño explícito si la historia lo exige). Los planos de transición, paisajes o metáforas de objeto funcionan excelente SIN personajes. Nunca generes multitudes o clones de relleno.",
    characterRenderStyle: "cozy_minimal",
    audioProfileCode: "B2",
    background: {
      sourceType: "procedural",
      color: "#2a2330",
      gradientTop: "#f4c095",
      gradientBottom: "#4f3a52",
      proceduralSet: "cafe",
      mood: "dusk",
    },
    palette: { bg: "#2a2330", ink: "#fdf6ec", accent: "#f4a261", secondaryAccent: "#e76f51", cardBg: "#3b2f44" },
    typography: {
      headingFont: "Nunito",
      subtitleFont: "Nunito",
      subtitleColor: "#fff8f0",
      activeWordColor: "#ffd166",
      accentWordColor: "#f4a261",
      strokeColor: "#1c1520",
      strokeWidth: 5,
      uppercase: false,
      pillBackground: true,
      pillColor: "#241b2b",
    },
    postProcessingPreset: "cinematic",
    defaultTransition: "dissolve",
    directionGuideFile: "cozy-storytelling.md",
    creativeRules: [
      "Gramática A4 fija: cabeza circular blanca rellena, ojos ovalados oscuros pequeños, cejas y boca simples, torso cónico blanco cerrado con contorno oscuro y extremidades negras de grosor constante (sin cabello ni ropa salvo decisión explícita).",
      "Nuevo segmento narrativo = nueva locación reconocible (nunca 3 planos seguidos en la misma mesa solo cambiando el zoom).",
      "Separa en 4 ámbitos: diseño estático, identidad del prop móvil, transferencias/propiedad por tiempo y estado final persistente (un objeto tomado desaparece de la mesa).",
      "Adapta paleta y locaciones al tema real (ansiedad, ciencia, vida cotidiana, estudio) — el café, el celular y los pasteles NO son obligatorios.",
    ],
    svgCraftingRules: [
      "Entornos 2D a todo color con contornos suaves de caricatura (NO bocetos crudos, NO marcos de libreta ni texturas de papel encima).",
      "Iluminación direccional cálida con gradientes suaves (luz de ventana, atardecer, lámpara, sombra moteada de árboles) y profundidad atmosférica entre fondo y primer plano.",
      "Todo prop móvil (taza, libro, mochila, herramienta) debe mostrar contacto físico exacto con la mesa, el suelo o la mano y cara visible coherente (pantalla apagada si está boca abajo).",
    ],
    antiPatterns: [
      "Forzar café, smartphone o paleta pastel en temas que piden otro ambiente.",
      "Añadir bordes blancos de cuaderno, textura de papel kraft o estética de boceto sucio.",
      "Dejar gráficos de alerta/ansiedad filtrándose hacia la escena final calmada.",
      "Pegar iconos/tarjetas llenas de texto dentro del escenario en lugar de metáforas geométricas limpias.",
    ],
    compositionChecklist: [
      "Cada bloque narrativo nuevo abre una locación distinta y reconocible.",
      "Proporciones de cabeza/torso blanco y grosor de extremidades constantes en toda la historia.",
      "Propiedad y contacto de objetos coherentes entre planos (sin copias duplicadas mano + mesa).",
      "Escenas libres de etiquetas técnicas o texto basura; subtítulos en capa dedicada.",
    ],
  },

  a5_historical: {
    id: "a5_historical",
    code: "A5",
    name: "Historical Cartoon",
    family: "storytelling",
    category: "storytelling",
    coverImage: "./style-covers/a5_historical.svg",
    tagline: "Caricatura histórica cel-shaded con vestuario fiel por época, arquitectura pintada al sol y figuras stickman de silueta blanca continua",
    bestFor: "Historia, civilizaciones, biografías, Roma, Japón Edo, Egipto, Mesoamérica, economía histórica y crónicas épicas",
    artPhilosophy:
      "Combina el encanto inmediato de figuras estilizadas de cabeza blanca (con cuello blanco corto y continuo hacia la túnica, extremidades negras finas y palmas manopla negras compactas) con vestuario cel-shaded detallado por época y arquitectura histórica pintada a todo color.",
    castPolicy: "story_driven",
    castGuidance:
      "Arma un Era Pack en Fase A antes de diseñar escenas. Alterna planos arquitectónicos, mapas y objetos históricos SIN personajes con el elenco mínimo necesario (cada rol recurrente con ≥2 diferencias visibles que no sean solo color).",
    characterRenderStyle: "historical_cartoon",
    audioProfileCode: "B8",
    background: {
      sourceType: "procedural",
      color: "#1e2230",
      gradientTop: "#47536e",
      gradientBottom: "#1d1a24",
      proceduralSet: "street",
      mood: "gold",
    },
    palette: { bg: "#1e2230", ink: "#f7efe1", accent: "#e0b64e", secondaryAccent: "#c84b31", cardBg: "#2c2f40" },
    typography: {
      headingFont: "Anton",
      subtitleFont: "NotoSans",
      subtitleColor: "#fdf8ed",
      activeWordColor: "#e0b64e",
      accentWordColor: "#e86a4a",
      strokeColor: "#141118",
      strokeWidth: 6,
      uppercase: true,
      pillBackground: false,
      pillColor: "#191520",
    },
    postProcessingPreset: "cinematic",
    defaultTransition: "film_burn",
    directionGuideFile: "historical-cartoon.md",
    creativeRules: [
      "Gramática A5 obligatoria: cabeza redonda blanca + cuello blanco corto y firme en UNA sola silueta continua que entra en el cuello de la túnica (contorno negro solo a los lados, CERO hueco o cabeza flotante).",
      "Proporciones adultas (~4 cabezas de alto, NO chibi): extremidades expuestas negras delgadas y palmas negras compactas tipo manopla con leve pulgar integrado (sin dedos separados ni guantes blancos).",
      "Crea un Era Pack específico para cada época (Egipto, Roma, Edo, Maya, Industrial, etc.) — jamás recicles un soldado romano en otra era.",
      "Distingue rigor histórico de dramatización ilustrativa: no inventes citas, cifras ni eventos.",
    ],
    svgCraftingRules: [
      "Arquitectura, paisajes y barcos pintados a todo color con iluminación solar cálida, sombreado cel-shaded suave en tela/cuero/metal y pequeños reflejos especulares.",
      "Contornos negros limpios y firmes sobre ropa, estandartes, herramientas y construcciones; evita lienzos blancos vacíos o filtros de papel viejo sucios.",
      "Integra mapas, estandartes y reliquias como piezas vectoriales con volumen cel y sombra sobre el suelo o mesa histórica.",
    ],
    antiPatterns: [
      "Cabeza flotante o hueco del color del fondo entre la mandíbula y la túnica.",
      "Dedos anatómicos separados, puños gigantes o guantes blancos en figuras A5.",
      "Usar armadura romana o el mismo rostro plantilla para todas las culturas y épocas.",
      "Meter sangre/gore, texto incrustado dentro del arte o fondos blancos vacíos.",
    ],
    compositionChecklist: [
      "Era Pack coherente (arquitectura, ropa, paleta de 4–6 colores, utilería e instrumentación musical).",
      "Conexión continua blanca mandíbula–cuello corto–túnica en todos los planos con personajes.",
      "Mezcla de planos generales de arquitectura/mapas (sin cast) + planos medios de acción + reacciones cerradas.",
      "Vestuario y accesorios de cada rol recurrente congelados sin cambios accidentales.",
    ],
  },

  c1_stylized_3d: {
    id: "c1_stylized_3d",
    code: "3D",
    name: "3D Clay & Toon Studio",
    family: "studio_pro",
    category: "stylized",
    coverImage: "./style-covers/c1_stylized_3d.svg",
    tagline: "Maquetas y personajes táctiles estilo plastilina/vinilo 3D con biseles suaves, luz de estudio, rim-light y oclusión ambiental",
    bestFor: "Explicadores modernos, producto, tecnología accesible, dioramas conceptuales, educación visual y marca personal",
    artPhilosophy:
      "Cada elemento parece esculpido a mano en arcilla mate o vinilo suave dentro de un estudio fotográfico ciclorama. El volumen se construye con luz clave difusa superior-izquierda, contraluz cian/cálido en bordes, brillos especulares en cápsula y sombras de oclusión aterciopeladas.",
    castPolicy: "minimal_optional",
    castGuidance:
      "Los dioramas de objetos, máquinas en miniatura y escenarios esculpidos funcionan mejor SIN personajes en la mayoría de los planos. Introduce un personaje 3D solo cuando necesites empatía humana o demostración de acción.",
    characterRenderStyle: "stylized_3d",
    audioProfileCode: "B5",
    background: {
      sourceType: "procedural",
      color: "#182036",
      gradientTop: "#2b3b68",
      gradientBottom: "#101629",
      proceduralSet: "stylized_3d_stage",
      mood: "dusk",
    },
    palette: { bg: "#182036", ink: "#f8fafc", accent: "#38bdf8", secondaryAccent: "#fb7185", cardBg: "#253257" },
    typography: {
      headingFont: "Fredoka",
      subtitleFont: "Nunito",
      subtitleColor: "#ffffff",
      activeWordColor: "#38bdf8",
      accentWordColor: "#fbbf24",
      strokeColor: "#0c1324",
      strokeWidth: 7,
      uppercase: false,
      pillBackground: false,
      pillColor: "#141d36",
    },
    postProcessingPreset: "cinematic",
    defaultTransition: "zoom_through",
    directionGuideFile: "clay-toon-3d.md",
    creativeRules: [
      "Escenografía tipo diorama de mesa / estudio ciclorama con ligera profundidad de campo (fondo suave, sujeto central ultra nítido).",
      "Bordes generosamente redondeados y biselados en formas, arquitectura y props — nunca aristas filosas ni contornos negros duros de cómic.",
      "Física táctil con ligero overshoot elástico (`anticipate_pop`, `perspective_drop_3d`, `springSmooth`/`springBouncy`) y rebote sutil al aterrizar.",
      "Un diorama protagonista potente por escena (40–65% del área segura) con 2–3 acentos cálido/frío contrastados.",
    ],
    svgCraftingRules: [
      "Usa `radialGradient` descentrados (foco superior-izquierdo a `-38°`) + `linearGradient` de sombra con tinte frío (azul/violeta profundo, nunca negro sucio) para esculpir volumen esférico y cilíndrico.",
      "Añade reflejos especulares suaves en forma de píldora blanca translúcida (`opacity: 0.28–0.55`) en la arista iluminada y un borde fino de `rim-light` (`#7dd3fc` o luz cálida práctica).",
      "Todo objeto apoyado debe incluir doble sombra en el suelo: oclusión de contacto oscura y apretada + sombra proyectada suave y difusa (`feGaussianBlur`) hacia abajo-derecha.",
    ],
    antiPatterns: [
      "Contornos negros gruesos de caricatura 2D mezclados con sombreado 3D.",
      "Objetos planos sin gradiente de volumen ni sombra de contacto flotando sobre el estudio.",
      "Meter personajes en escenas donde una maqueta/objeto 3D explica la idea con 10× más claridad.",
      "Saturar todos los colores por igual sin separación entre fondo ciclorama y sujeto principal.",
    ],
    compositionChecklist: [
      "Dirección de luz coherente (`-38°` arriba-izquierda) en TODOS los gradientes y sombras de la escena.",
      "Oclusión ambiental y sombra de contacto en cada elemento apoyado.",
      "Fondo ciclorama más calmado/desenfocado que el diorama protagonista.",
      "Tipografía redondeada (`Fredoka` / `Nunito`) legible sin obstruir el objeto central.",
    ],
  },

  c2_kurzgesagt: {
    id: "c2_kurzgesagt",
    code: "KZ",
    name: "Kurzgesagt",
    family: "studio_pro",
    category: "infographic",
    coverImage: "./style-covers/c2_kurzgesagt.svg",
    tagline: "Ilustración científica geométrica plana SIN contornos negros, luz dividida 50/50, paletas propias del tema y diagramas originales creados a medida",
    bestFor: "Ciencia, biología, física, oceanografía, economía, evolución, energía, historia profunda y explicadores complejos",
    artPhilosophy:
      "Kurzgesagt NO es poner un pájaro y el planeta Tierra en cada video: es una disciplina de construcción vectorial sin contornos negros basada en primitivas geométricas puras, corte de luz/sombra 50/50 con cambio de matiz (hue-shift), gradientes profundos temáticos y revelación progresiva de ideas complejas.",
    castPolicy: "mostly_no_cast",
    castGuidance:
      "Por defecto NO agregues personajes humanos ni mascotas. Ilustra el fenómeno real con SVGs geométricos originales (células, engranajes, ecosistemas, circuitos, multitudes como puntos, cortes transversales, gráficos). Usa un presentador o silueta humana solo cuando la escala o el relato lo pidan.",
    characterRenderStyle: "kurzgesagt",
    audioProfileCode: "B3",
    background: {
      sourceType: "procedural",
      color: "#1a1a2e",
      gradientTop: "#1a1a2e",
      gradientBottom: "#16213e",
      proceduralSet: "kurzgesagt_cosmos",
      mood: "night",
    },
    palette: { bg: "#1a1a2e", ink: "#ffffff", accent: "#00b8a9", secondaryAccent: "#e94560", cardBg: "#0f3460" },
    typography: {
      headingFont: "Inter",
      subtitleFont: "Inter",
      subtitleColor: "#ffffff",
      activeWordColor: "#f9ed69",
      accentWordColor: "#00b8a9",
      strokeColor: "#0a0d1a",
      strokeWidth: 0,
      uppercase: false,
      pillBackground: true,
      pillColor: "#0a0e1f",
    },
    postProcessingPreset: "clean",
    defaultTransition: "fade",
    directionGuideFile: "kurzgesagt.md",
    creativeRules: [
      "CERO reciclaje de clichés: NO insertes `kurzgesagt_bird`, `earth`, `lightbulb` ni `airplane` salvo que el guion hable literalmente de aves, la Tierra, bombillas o aviones. Dibuja arte original del tema con `create_svg_asset`.",
      "100% sin contornos negros: cada forma se separa por contraste tonal, corte de luz 50/50 con hue-shift y halos radiales luminosos.",
      "Una paleta temática por bloque (derivada del tema real: océano, botánica, inmunología, economía, termodinámica, cosmos…) con máximo 2–3 acentos vibrantes simultáneos.",
      "Regla de 3 y Anti-Thumbnail Syndrome: el sujeto principal ocupa 40–60% del área segura, máximo 3–5 elementos animados a la vez, revelados progresivamente al ritmo de la voz.",
    ],
    svgCraftingRules: [
      "Construye cada sujeto desde geometría matemática pura: círculos, cápsulas (`rx`), arcos concéntricos, polígonos redondeados y recortes `clipPath` — cero trazos irregulares o sketchy.",
      "Aplica la regla de luz dividida 50/50 (`-38°`): la mitad iluminada rota hacia un matiz más cálido/brillante y la mitad en sombra rota hacia un matiz más frío/profundo (nunca mezcles con gris).",
      "Crea profundidad con capas diagonales/onduladas de terreno o neblina en perspectiva atmosférica, bandas de brillo suave (`radialGradient`) y micro-partículas geométricas discretas.",
      "Tipografía `Inter` limpia y sin cajas pesadas (`strokeWidth: 0`, `uppercase: false`, ≤5 palabras por rótulo).",
    ],
    antiPatterns: [
      "Meter el pájaro (`kurzgesagt_bird`), el planeta Tierra o la bombilla en videos sobre temas no relacionados.",
      "Usar siempre el fondo morado/espacial cuando el tema es biología, mar, bosque, historia o industria.",
      "Dibujar contornos negros, usar clipart/PNGs ajenos pegados encima o llenar la pantalla con diapositivas de viñetas.",
      "Animar 10 cosas a la vez o dejar el sujeto diminuto (<20% del encuadre) rodeado de vacío.",
    ],
    compositionChecklist: [
      "¿Cada ilustración SVG fue diseñada específicamente para la idea de esa escena (cero props cliché repetidos)?",
      "Cero contornos negros y corte de luz/sombra 50/50 consistente.",
      "Sujeto focal ocupando 40–60% del área segura con ≤3 acentos de color por escena.",
      "Subtítulos `kurzgesagt_clean` limpios sin superponerse a gráficos o rótulos.",
    ],
  },

  c5_paper_cutout: {
    id: "c5_paper_cutout",
    code: "PAP",
    name: "Paper Cutout",
    family: "studio_pro",
    category: "stylized",
    coverImage: "./style-covers/c5_paper_cutout.svg",
    tagline: "Teatro de papel recortado y collage editorial táctil tipo Vox con capas físicas de cartulina, bordes crema y sombras por altura Z",
    bestFor: "Ensayos culturales, periodismo visual tipo Vox, historia moderna, geografía, música, cocina y narrativa artesanal",
    artPhilosophy:
      "Cada escena funciona como una caja de sombras (shadow-box) real armada con cartulinas de algodón y papel kraft superpuestas. La profundidad se percibe por el desfase de la sombra proyectada de cada plano, los dobleces de papel y el borde crema de recorte alrededor de las piezas protagonistas.",
    castPolicy: "minimal_optional",
    castGuidance:
      "Prioriza el collage editorial: mapas recortados, siluetas, manos, objetos cotidianos, gráficos de papel y arquitectura plegada. Usa personajes recortados solo cuando la historia siga a personas concretas.",
    characterRenderStyle: "paper_cutout",
    audioProfileCode: "B2",
    background: {
      sourceType: "procedural",
      color: "#efe5d3",
      gradientTop: "#f5ecdc",
      gradientBottom: "#e2d4bc",
      proceduralSet: "paper_cutout_stage",
      mood: "day",
    },
    palette: { bg: "#efe5d3", ink: "#201b16", accent: "#e05a47", secondaryAccent: "#2d7d74", cardBg: "#faf3e6" },
    typography: {
      headingFont: "ArchivoBlack",
      subtitleFont: "Nunito",
      subtitleColor: "#1f1914",
      activeWordColor: "#e05a47",
      accentWordColor: "#2d7d74",
      strokeColor: "#faf4e8",
      strokeWidth: 5,
      uppercase: true,
      pillBackground: true,
      pillColor: "#fbf7ef",
    },
    postProcessingPreset: "clean",
    defaultTransition: "slide_up",
    directionGuideFile: "paper-cutout.md",
    creativeRules: [
      "Compón en 4+ estratos físicos de cartulina apilados (`parallaxDepth: 0.55`, `0.8`, `1.0`, `1.2`) con sombras más amplias en capas más cercanas a la cámara.",
      "Paleta cálida editorial de pigmentos impresos (papel crema `#efe5d3`, tinta carbón `#201b16`, terracota `#e05a47`, verde petróleo `#2d7d74`, ocre mostaza) — evita neones digitales puros.",
      "Usa motivos táctiles motivados por el tema: líneas de pliegue origami, tiras de cinta adhesiva translúcida, pines/hilos en mapas o recortes de archivo.",
      "Movimiento artesanal con ritmo stop-motion sutil (`slide_up`, `tilt_pop`, `stamp`) en vez de zoom cibernético brillante.",
    ],
    svgCraftingRules: [
      "Crea formas ligeramente facetadas o con curvas de tijera orgánica (no solo rectángulos digitales estériles) e incluye una línea sutil de pliegue (`opacity: 0.14`) dividiendo cara iluminada y cara en sombra.",
      "El renderer añade automáticamente el borde crema die-cut uniforme y la sombra física a los sprites — NO dupliques marcos blancos rectangulares ni sombras negras sucias dentro del SVG.",
      "Incluye variación tonal sutil de cartulina/algodón y respeta una sola luz de mesa superior-izquierda (`-42°`).",
    ],
    antiPatterns: [
      "Colores neón fosforescentes o destellos sci-fi que rompen la materialidad del papel.",
      "Pegar fotos o iconos sin recortar con fondos rectangulares blancos/negros duros.",
      "Textura de grano tan fuerte que ensucie los subtítulos o fatigue la vista.",
      "Reutilizar el mismo collage genérico en varias escenas seguidas.",
    ],
    compositionChecklist: [
      "Jerarquía clara de sombras entre planos lejanos (sombra corta) y cercanos (sombra desplazada).",
      "Contraste alto de tinta oscura `#1f1914` sobre crema `#fbf7ef` para lectura cómoda en móvil.",
      "Paleta armonizada de tintas impresas (máx. 3–4 colores de cartulina por escena).",
      "Bordes limpios en todos los recortes SVG sin rectángulos de fondo residuales.",
    ],
  },

  c6_scitech_infographic: {
    id: "c6_scitech_infographic",
    code: "LAB",
    name: "Sci-Tech Lab",
    family: "studio_pro",
    category: "infographic",
    coverImage: "./style-covers/c6_scitech_infographic.svg",
    tagline: "Infografía suiza de ingeniería sobre lienzo carbono dot-matrix, trazos de precisión, sombras halftone y acentos verde ácido / bermellón",
    bestFor: "Tecnología, IA, hardware, ingeniería, software, física aplicada, benchmarks, comparativas A/B y data storytelling",
    artPhilosophy:
      "Diseño técnico de laboratorio con precisión suiza: fondo carbono mate (`#0b0d12`) con micro-rejilla de puntos, jerarquía tipográfica ultra limpia y esquemas vectoriales de alta densidad informativa iluminados solo con acentos quirúrgicos (`#ccff00` señal, `#ff4824` alerta, `#2563eb` flujo de datos).",
    castPolicy: "mostly_no_cast",
    castGuidance:
      "CERO personajes por defecto. El protagonismo pertenece al hardware, esquemas, curvas de osciloscopio, comparativas A/B, citas académicas, terminales y contadores odómetro. Solo usa siluetas geométricas mínimas si comparas interacción humana.",
    characterRenderStyle: "kurzgesagt",
    audioProfileCode: "B3",
    background: {
      sourceType: "procedural",
      color: "#0b0d12",
      gradientTop: "#0d1017",
      gradientBottom: "#090b0f",
      proceduralSet: "scitech_dotgrid",
      mood: "noir",
    },
    palette: { bg: "#0b0d12", ink: "#f4f6fa", accent: "#ccff00", secondaryAccent: "#ff4824", cardBg: "#151923" },
    typography: {
      headingFont: "Figtree",
      subtitleFont: "Figtree",
      subtitleColor: "#f4f6fa",
      activeWordColor: "#ccff00",
      accentWordColor: "#ff4824",
      strokeColor: "#090b0f",
      strokeWidth: 0,
      uppercase: false,
      pillBackground: false,
      pillColor: "#11141c",
    },
    postProcessingPreset: "clean",
    defaultTransition: "snap_zoom",
    directionGuideFile: "scitech-lab.md",
    creativeRules: [
      "Lienzo carbono mate `#0b0d12` con rejilla dot-matrix y acentos estrictamente jerárquicos: `#ccff00` (activo/ganador), `#ff4824` (cuello de botella/alerta), `#2563eb` (referencia/datos).",
      "Subtítulos en el tercio superior (`y ≈ 0.16`, `scitech_lime_kinetic`) en tipo oración, sin contorno negro grueso, dejando los 2/3 inferiores limpios para el diagrama principal.",
      "Combina SVGs técnicos diseñados a medida (bloques isométricos, chips, lentes, protocolos, redes) con gráficos vivos (`bar_chart`, `line_chart`, `progress_bar`), `terminal_cmd`, `citation_card` y `odometer_stat`.",
      "Curvas exponenciales secas y precisas (`draw_reveal`, `springSnappy`) — nunca rebotes infantiles ni efectos cartoon.",
    ],
    svgCraftingRules: [
      "Usa líneas finas de precisión (`1.5–2.5px`), retículas de coordenadas, cotas con ticks limpios, esquinas consistentes (`rx: 8–14`) y bloques de sombra halftone desplazada debajo de placas elevadas.",
      "Alinea todos los módulos a una grilla visual clara (márgenes ≥8%, espacios uniformes) y usa `JetBrains Mono` solo para valores/métricas breves.",
      "Mantén los SVGs oscuros/translúcidos (`#151923`, `#1e2536`) integrados sobre `#0b0d12` — jamás metas capturas blancas o iconos de colores chillones sin adaptar.",
    ],
    antiPatterns: [
      "Insertar un personaje caricaturesco hablando cuando el tema es una arquitectura técnica o benchmark.",
      "Sobrecargar toda la pantalla de verde lima `#ccff00` (si todo brilla, nada destaca).",
      "Usar animaciones elásticas/cartoony o textos enormes en mayúsculas con borde negro grueso.",
      "Pegar gráficos con texto minúsculo ilegible en pantalla de teléfono.",
    ],
    compositionChecklist: [
      "Tercio superior despejado para subtítulos (`y ≈ 0.16`) y zona central/inferior dedicada al diagrama.",
      "≤20% del área pintada con colores de acento (`#ccff00` / `#ff4824`).",
      "Todos los números, ejes y etiquetas legibles en 9:16 móvil.",
      "Transiciones limpias con reveal progresivo sincronizado a cada dato narrado.",
    ],
  },

  c7_editorial_cutaway: {
    id: "c7_editorial_cutaway",
    code: "DOC",
    name: "Editorial Cutaway",
    family: "studio_pro",
    category: "editorial",
    coverImage: "./style-covers/c7_editorial_cutaway.svg",
    tagline: "Documental investigativo en corte transversal con estratos ilustrados, haces volumétricos de luz, píldoras oscuras y caja de selección azul",
    bestFor: "Arqueología, misterios reales, ingeniería civil, anatomía, geología, arquitectura, historia forense y mini-documentales virales",
    artPhilosophy:
      "Descorre el telón de lo invisible cortando en sección transversal el mundo del guion (subsuelo, edificio, barco, volcán, órgano, máquina o ecosistema). Combina estratos ilustrados atmosféricos con luz volumétrica cálida y telemetría editorial sobria tipo mesa de investigación.",
    castPolicy: "minimal_optional",
    castGuidance:
      "Evita presentadores grandes en primer plano. Si incluyes una figura humana, úsala a escala pequeña como referencia de inmensidad (p. ej. un explorador con linterna dentro de una cámara gigante) o en beats forenses puntuales.",
    characterRenderStyle: "stylized_3d",
    audioProfileCode: "B5",
    background: {
      sourceType: "procedural",
      color: "#1b1730",
      gradientTop: "#241d3d",
      gradientBottom: "#2a1b0f",
      proceduralSet: "cutaway_strata",
      mood: "dusk",
    },
    palette: { bg: "#1b1730", ink: "#f8fafc", accent: "#f5c24b", secondaryAccent: "#3b82f6", cardBg: "#12131a" },
    typography: {
      headingFont: "Figtree",
      subtitleFont: "Figtree",
      subtitleColor: "#ffffff",
      activeWordColor: "#ffffff",
      accentWordColor: "#3b82f6",
      strokeColor: "#090a10",
      strokeWidth: 0,
      uppercase: false,
      pillBackground: false,
      pillColor: "#12131a",
    },
    postProcessingPreset: "cinematic",
    defaultTransition: "slide_up",
    directionGuideFile: "editorial-cutaway.md",
    creativeRules: [
      "Adapta el corte transversal al tema REAL (corte de submarino, presa, rascacielos, hormiguero, colmena, volcán, pirámide, cerebro) — no repitas siempre un túnel subterráneo idéntico.",
      "Guía la mirada con haces volumétricos de luz cálida (`#f5c24b`), linternas o focos que revelan progresivamente la zona narrada en penumbra.",
      "Subtítulos en el tercio superior (`y ≈ 0.16`, `editorial_figma_box`: `dim_focus` + caja de selección vectorial azul `#3b82f6` con 4 nodos en palabras/cifras clave).",
      "Usa `doc_pill` (píldoras oscuras con borde dorado/violeta sutil), `dimension_ruler` (cotas de profundidad/tamaño), `strike_badge` (desmentir mitos) y `vertical_pan_dive` para descender entre estratos.",
    ],
    svgCraftingRules: [
      "Construye el corte transversal de borde a borde (full-bleed) diferenciando cada capa por textura, fracturas, granulometría y temperatura de color (superficie fría/crepúsculo → capas internas cálidas/profundas).",
      "Dibuja la luz volumétrica con polígonos cónicos y `linearGradient` de `#f5c24b` (`opacity: 0.34 → 0`) más partículas finas de polvo/mineral iluminadas solo dentro del cono.",
      "Usa líneas de cota delgadas y nodos cuadrados pequeños (`#3b82f6` o `#f5c24b`) conectados exactamente a la estructura medida.",
    ],
    antiPatterns: [
      "Reutilizar el mismo túnel subterráneo en temas que piden un corte arquitectónico, marino, mecánico o biológico.",
      "Tapar el corte transversal con un personaje enorme mirando a cámara o con tarjetas gigantes opacas.",
      "Pegar objetos flotantes sin integrarlos dentro de una cámara, estrato o cono de luz real.",
      "Iluminar toda la escena de forma plana (sin contraste sombra/foco se pierde el misterio documental).",
    ],
    compositionChecklist: [
      "Corte transversal 100% coherente con el tema y diferenciado en ≥3 estratos/compartimentos.",
      "Al menos un foco de luz volumétrica guiando la mirada hacia el hallazgo de la escena.",
      "Datos clave acompañados de cotas (`dimension_ruler`), `doc_pill` o `strike_badge` sin tapar el arte.",
      "Tercio superior limpio para subtítulos `editorial_figma_box` (`y ≈ 0.16`).",
    ],
  },

  c10_hybrid_2d3d: {
    id: "c10_hybrid_2d3d",
    code: "C3D",
    name: "Cartoon & 3D World",
    family: "studio_pro",
    category: "stylized",
    coverImage: "./style-covers/c10_hybrid_2d3d.svg",
    tagline: "Personajes 2D planos de cabeza bean y tinta ciruela variable dentro de un mundo 3D pintado con tinta negra, cielo saturado, DOF suave y cámaras deslizantes",
    bestFor: "Shorts virales de historias reales, anécdotas históricas absurdas, física cotidiana, narrativa deadpan y relatos causa-efecto de 55–70 s",
    artPhilosophy:
      "Inspirado en la skill `claude-animated-shorts` (2D characters in a 3D world): separa con precisión dos tintas — contornos `#0b0a0c` sobre la geometría 3D pintada (siluetas y pliegues, nunca en el horizonte ni uniones pared-suelo) y contornos ciruela oscuro `#241726` de grosor variable (hasta 3× más grueso abajo/sombra) exclusivamente en los personajes 2D planos, iluminados por la luz de escena y nunca con aspecto de sticker emisivo.",
    castPolicy: "story_driven",
    castGuidance:
      "Elenco propio con proporciones adultas de 3.5 cabezas (`cartoon_bean_2d`): cabeza bean superelipse (H/W ≈ 0.94, coronilla sutilmente apuntada, mandíbula llena, sin cuello), ojos inexpresivos con párpado recto (0.26 W), cero rubor y cero brillos en ojos, extremidades de un solo trazo fino (0.055 W) y manos de punto de tinta sólido. Omite personajes (`characters: []`) en planos aéreos 3D, analogías físicas o detalles de objetos.",
    characterRenderStyle: "cartoon_bean_2d",
    audioProfileCode: "B6",
    background: {
      sourceType: "procedural",
      color: "#3e7fd2",
      gradientTop: "#3373cc",
      gradientBottom: "#b8d0ec",
      proceduralSet: "hybrid_3d_sanctuary",
      mood: "day",
    },
    palette: { bg: "#3373cc", ink: "#241726", accent: "#ffd08a", secondaryAccent: "#444380", cardBg: "#efe2c8" },
    typography: {
      headingFont: "Inter",
      subtitleFont: "Inter",
      subtitleColor: "#ffffff",
      activeWordColor: "#ffd08a",
      accentWordColor: "#ff9b6a",
      strokeColor: "#0b0a0c",
      strokeWidth: 6,
      uppercase: false,
      pillBackground: false,
      pillColor: "#141222",
    },
    postProcessingPreset: "cinematic",
    defaultTransition: "dof_blur_cross",
    directionGuideFile: "cartoon-3d-world.md",
    creativeRules: [
      "Usa dos temperaturas calibradas (+ noche): Día (cielo `#3373cc → #b8d0ec`, sombras saturadas no grises) y Hora Dorada a contraluz (horizonte `#ffd08a`, **sombras violeta-azul `#444380` — jamás café lodoso**).",
      "Casi cero cortes secos bruscos: enlaza beats con desplazamientos `smootherstep` de 18–40 f, barridos ease-out, disolvencias de 6–8 f al cambiar lugar/tiempo o flash blanco breve (4 f) tras el hook.",
      "Cero congelamientos estáticos: cada pausa mantiene un push-in sutil (`0.15–0.35 %/f`), inclinaciones Dutch (`4–5°`) en drama y sacudidas alternadas que decaen en 7 f en impactos (sin flotación handheld blanda).",
      "Fórmula narrativa de 55–70 s (~3.7 palabras/s): hook paradójico en la frase 1 (sin intro ni logo) → contexto en 1–2 líneas → escalada 3–6 beats → momento de quiebre → pivote con analogía física cotidiana → giro irónico final.",
    ],
    svgCraftingRules: [
      "Los personajes 2D llevan tinta ciruela `#241726` más gruesa en el lado inferior/sombra, media luna de sombra pintada suave (nunca cel dura en la cara), cero rubor y cero puntos blancos en los ojos.",
      "Edificios, puentes y props 3D pintados en albedos sobrios (ladrillo apagado, crema, ocre madera con juntas oscuras, terracota, hierro desaturado) con tinta `#0b0a0c` solo en siluetas y aristas; letreros pintados con cara `unlit` para que sean legibles.",
      "Aplica DOF suave en fondos de planos medios/cerrados (enfocado a los ojos) y mantén planos generales/aéreos nítidos; agrega props de encuadre reconocibles en primer plano en ~1/3 de los planos y desactiva el grano de película (`filmGrain: false`).",
      "Efectos 2D planos integrados en el espacio 3D: destellos, nubes de polvo, salpicaduras, notas musicales, líneas de velocidad y haces de luz con sombra de contacto blanda bajo los pies.",
    ],
    antiPatterns: [
      "Encender grano de película (`filmGrain`) — arruina la nitidez pintada y cuadruplica el peso del MP4.",
      "Dibujar personajes chibi (2.7 cabezas) con brazos gruesos, guantes blancos, rubor en las mejillas o puntos de brillo en los ojos.",
      "Usar sombras café/grises apagadas en hora dorada en vez de violeta-azul `#444380`, o aplicar halo dorado exterior desplazado que enmarca sombreros como cuadro (el rim es solo interior).",
      "Cruzar barandales a la altura del pecho de los personajes, dejar props a <2 m bloqueando el lente o poner arbustos cortados que parecen una bola verde.",
      "Copiar guiones, personajes o planos de terceros: historia, elenco y arte deben ser 100% originales.",
    ],
    compositionChecklist: [
      "Doble tinta intacta: mundo 3D con `#0b0a0c` y tarjetas/personajes 2D con `#241726` variable (sin doble contorno).",
      "Sombras de contacto suaves bajo cada pie (día) o sombras largas violetas hacia cámara (hora dorada).",
      "Ninguna pausa estática; push-in suave continuo, DOF solo en CU/MS y planos abiertos nítidos.",
      "Film grain apagado, negros sin aplastar (`p5 ≥ 0.23` de día) y letreros/props 100% legibles sin trampas visuales.",
    ],
  },
};

export const FLAGSHIP_ANIMATION_STYLE_LIST: AnimationStylePreset[] = Object.values(FLAGSHIP_STYLE_PRESETS).map(
  (p) => ({ ...p, collection: "storia" as const }),
);

export const OPUSCAR_ANIMATION_STYLE_LIST: AnimationStylePreset[] = Object.values(OPUSCAR_STYLE_PRESETS);

export const ANIMATION_STYLE_PRESETS: Record<AnimationStyleId, AnimationStylePreset> = {
  ...(Object.fromEntries(FLAGSHIP_ANIMATION_STYLE_LIST.map((p) => [p.id, p])) as Record<
    FlagshipAnimationStyleId,
    AnimationStylePreset
  >),
  ...OPUSCAR_STYLE_PRESETS,
};

export const ANIMATION_STYLE_LIST: AnimationStylePreset[] = [
  ...FLAGSHIP_ANIMATION_STYLE_LIST,
  ...OPUSCAR_ANIMATION_STYLE_LIST,
];

export function isKnownAnimationStyleInput(raw?: string | null): boolean {
  if (!raw || typeof raw !== "string") return false;
  const trimmed = raw.trim();
  const lower = trimmed.toLowerCase();
  if ((ALL_ANIMATION_STYLE_IDS as readonly string[]).includes(lower)) return true;
  if (lower in LEGACY_ANIMATION_STYLE_MAP) return true;
  const slugKey = lower.replace(/^opuscar[/_-]/, "").replace(/\.md$/, "").replace(/_/g, "-");
  if (slugKey in OPUSCAR_SLUG_TO_ID) return true;
  const up = trimmed.toUpperCase();
  if (/^O\d{1,2}$/.test(up)) {
    const padded = `O${up.slice(1).padStart(2, "0")}`;
    return Object.values(OPUSCAR_STYLE_PRESETS).some((p) => p.code === padded);
  }
  return [
    "ST", "STORIA", "A4", "COZY", "A5", "HIST",
    "3D", "CLAY", "C1", "KZ", "KURZGESAGT", "C2",
    "PAP", "PAPER", "C5", "LAB", "SCITECH", "C6",
    "DOC", "CUTAWAY", "C7", "C3D", "C10", "2D3D", "HYBRID", "CARTOON3D",
  ].includes(up);
}

export function getAnimationStylePreset(styleId?: string | null): AnimationStylePreset {
  return ANIMATION_STYLE_PRESETS[normalizeAnimationStyleId(styleId)];
}
