import { useSyncExternalStore } from "react";
import type { ServerFontCategory, ServerFontRecord } from "./api";

export const BUNDLED_FONT_PRESETS = [
  "Anton",
  "ArchivoBlack",
  "Caveat",
  "NotoSans",
  "Nunito",
] as const;

export type FontCategory = "impact" | "modern" | "handwritten" | "serif" | "retro";

export interface FontCatalogEntry {
  family: string;
  label: string;
  category: FontCategory;
  sample: string;
  bundled?: boolean;
  /** True when the user imported or downloaded this font globally for offline use. */
  installed?: boolean;
  source?: ServerFontRecord["source"];
  /** CSS font-family name used when rendering (matches @font-face / Google Fonts). */
  cssFamily?: string;
}

export const FONT_CATALOG: FontCatalogEntry[] = [
  // Impacto / Viral / Títulos
  { family: "Anton", label: "Anton", category: "impact", sample: "IMPACTO VIRAL", bundled: true },
  { family: "ArchivoBlack", label: "Archivo Black", category: "impact", sample: "TITULAR FUERTE", bundled: true },
  { family: "Bebas Neue", label: "Bebas Neue", category: "impact", sample: "CINE POSTER" },
  { family: "Oswald", label: "Oswald", category: "impact", sample: "TITULAR PRO" },
  { family: "Bangers", label: "Bangers", category: "impact", sample: "¡CÓMIC POP!" },
  { family: "Rubik Mono One", label: "Rubik Mono", category: "impact", sample: "BLOQUE 3D" },
  { family: "Black Ops One", label: "Black Ops", category: "impact", sample: "ACCIÓN" },
  { family: "Righteous", label: "Righteous", category: "impact", sample: "URBANO" },

  // Modernas / Limpias / Editorial Sans
  { family: "Figtree", label: "Figtree", category: "modern", sample: "Limpio y moderno" },
  { family: "Inter", label: "Inter", category: "modern", sample: "Diseño claro" },
  { family: "Montserrat", label: "Montserrat", category: "modern", sample: "ESTILO PRO" },
  { family: "Poppins", label: "Poppins", category: "modern", sample: "Suave y actual" },
  { family: "Space Grotesk", label: "Space Grotesk", category: "modern", sample: "Tech Futuro" },
  { family: "Outfit", label: "Outfit", category: "modern", sample: "Minimalista" },
  { family: "Syne", label: "Syne", category: "modern", sample: "ARTE MODERNO" },
  { family: "Nunito", label: "Nunito", category: "modern", sample: "Redondeada", bundled: true },
  { family: "NotoSans", label: "Noto Sans", category: "modern", sample: "Universal", bundled: true },

  // Manuscritas / Creativas
  { family: "Caveat", label: "Caveat", category: "handwritten", sample: "Hecho a mano", bundled: true },
  { family: "Permanent Marker", label: "Permanent Marker", category: "handwritten", sample: "MARCADOR!" },
  { family: "Pacifico", label: "Pacifico", category: "handwritten", sample: "Verano Libre" },
  { family: "Dancing Script", label: "Dancing Script", category: "handwritten", sample: "Elegante" },
  { family: "Satisfy", label: "Satisfy", category: "handwritten", sample: "Firma creativa" },
  { family: "Shadows Into Light", label: "Shadows Light", category: "handwritten", sample: "Nota rápida" },

  // Editorial / Serif / Cine
  { family: "Playfair Display", label: "Playfair Display", category: "serif", sample: "Editorial Cine" },
  { family: "Cinzel", label: "Cinzel", category: "serif", sample: "ÉPICO ANTIGUO" },
  { family: "Merriweather", label: "Merriweather", category: "serif", sample: "Historia Real" },
  { family: "Abril Fatface", label: "Abril Fatface", category: "serif", sample: "Revista Luxe" },

  // Retro / Pixel / Mono
  { family: "Press Start 2P", label: "Press Start 2P", category: "retro", sample: "GAME OVER" },
  { family: "Silkscreen", label: "Silkscreen", category: "retro", sample: "PIXEL 8-BIT" },
  { family: "VT323", label: "VT323", category: "retro", sample: "TERMINAL >_" },
  { family: "JetBrains Mono", label: "JetBrains Mono", category: "retro", sample: "CODE 01:24" },
];

export const GOOGLE_FONT_PRESETS = FONT_CATALOG.map((f) => f.family);

const ALLOWED_PREVIEW_HOSTS = new Set([
  "fonts.googleapis.com",
  "cdn.jsdelivr.net",
  "api.fontshare.com",
]);

const loadedFonts = new Set<string>();
const loadedPreviewUrls = new Set<string>();
const registeredServerFaces = new Map<string, FontFace>();
let bundledLoadedPromise: Promise<void> | null = null;
let installedFontsSnapshot: ServerFontRecord[] = [];
let installedFamilySetLower = new Set<string>(
  BUNDLED_FONT_PRESETS.map((f) => f.toLowerCase()),
);
const subscribers = new Set<() => void>();

function notifySubscribers(): void {
  for (const cb of subscribers) {
    try {
      cb();
    } catch {
      // ignore subscriber failure
    }
  }
}

export function getInstalledFonts(): ServerFontRecord[] {
  return installedFontsSnapshot;
}

export function subscribeInstalledFonts(listener: () => void): () => void {
  subscribers.add(listener);
  return () => {
    subscribers.delete(listener);
  };
}

/**
 * React hook returning all globally available server fonts (user-imported,
 * downloaded from free libraries, and bundled OFL fonts), updating immediately
 * when fonts are added, renamed, or removed in Settings.
 */
export function useInstalledFonts(): ServerFontRecord[] {
  return useSyncExternalStore(
    subscribeInstalledFonts,
    getInstalledFonts,
    getInstalledFonts,
  );
}

export function isFontInstalledLocally(family: string): boolean {
  const low = family.trim().toLowerCase();
  if (!low) return false;
  return installedFamilySetLower.has(low);
}

export function mapServerCategoryToPickerCategory(cat?: ServerFontCategory | string): FontCategory {
  switch (cat) {
    case "display":
      return "impact";
    case "handwriting":
      return "handwritten";
    case "serif":
      return "serif";
    case "monospace":
      return "retro";
    default:
      return "modern";
  }
}

/**
 * Dynamically injects a Google Fonts stylesheet link for any selected subtitle/title typeface
 * when that font is not already installed locally on disk.
 */
export function ensureGoogleFontLoaded(family: string): void {
  if (typeof document === "undefined") return;
  const clean = family.trim();
  if (!clean || loadedFonts.has(clean)) return;
  // Bundled OFL & user-installed global fonts are served locally offline — no external stylesheet needed
  if ((BUNDLED_FONT_PRESETS as readonly string[]).includes(clean)) return;
  if (isFontInstalledLocally(clean)) return;
  loadedFonts.add(clean);

  const link = document.createElement("link");
  link.rel = "stylesheet";
  const host = ["https://", "fonts.googleapis.com", "/css2"].join("");
  const q = encodeURIComponent(clean).replace(/%20/g, "+");
  link.href = `${host}?family=${q}:wght@400;600;700;800&display=swap`;
  document.head.appendChild(link);
}

/**
 * Loads multiple Google Fonts in one batched stylesheet request so visual font pickers
 * immediately display every typeface with its true glyph rendering.
 */
export function ensureGoogleFontsBatchLoaded(families: readonly string[]): void {
  if (typeof document === "undefined") return;
  const toLoad: string[] = [];
  for (const raw of families) {
    const clean = raw.trim();
    if (!clean || loadedFonts.has(clean)) continue;
    if ((BUNDLED_FONT_PRESETS as readonly string[]).includes(clean)) continue;
    if (isFontInstalledLocally(clean)) continue;
    loadedFonts.add(clean);
    toLoad.push(clean);
  }
  if (toLoad.length === 0) return;

  // Chunk in groups of 10 to keep Google Fonts CSS URLs clean & resilient
  const host = ["https://", "fonts.googleapis.com", "/css2"].join("");
  for (let i = 0; i < toLoad.length; i += 10) {
    const chunk = toLoad.slice(i, i + 10);
    const params = chunk
      .map((f) => `family=${encodeURIComponent(f).replace(/%20/g, "+")}:wght@400;700`)
      .join("&");
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `${host}?${params}&display=swap`;
    document.head.appendChild(link);
  }
}

/**
 * Injects a validated HTTPS preview stylesheet (Google Fonts, Fontsource jsDelivr, or Fontshare)
 * while browsing online font libraries in Settings before downloading locally.
 */
export function ensurePreviewStylesheetLoaded(rawUrl: string): void {
  if (typeof document === "undefined") return;
  const clean = rawUrl.trim();
  if (!clean || loadedPreviewUrls.has(clean)) return;
  try {
    const parsed = new URL(clean);
    if (parsed.protocol !== "https:" || !ALLOWED_PREVIEW_HOSTS.has(parsed.hostname.toLowerCase())) {
      return;
    }
  } catch {
    return;
  }
  loadedPreviewUrls.add(clean);
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = clean;
  link.crossOrigin = "anonymous";
  document.head.appendChild(link);
}

/**
 * Registers an uploaded/installed local TTF/OTF/WOFF/WOFF2 font asset via the browser FontFace API.
 */
export async function loadLocalFontAsset(
  family: string,
  srcUrl: string,
  descriptors?: { weight?: number | string; style?: "normal" | "italic"; trackKey?: string },
): Promise<void> {
  if (typeof document === "undefined" || typeof FontFace === "undefined") return;
  const weightStr = descriptors?.weight !== undefined ? String(descriptors.weight) : "";
  const styleStr = descriptors?.style ?? "";
  const key = descriptors?.trackKey ?? `local::${family}::${weightStr}::${styleStr}::${srcUrl}`;
  if (loadedFonts.has(key)) return;
  loadedFonts.add(key);
  try {
    const safeUrl = srcUrl.replace(/["\\\r\n]/g, (ch) => encodeURIComponent(ch));
    const faceDesc: FontFaceDescriptors = {};
    if (weightStr) faceDesc.weight = weightStr;
    if (styleStr) faceDesc.style = styleStr;
    const face = new FontFace(family, `url("${safeUrl}")`, faceDesc);
    const loaded = await face.load();
    document.fonts.add(loaded);
    if (descriptors?.trackKey) {
      registeredServerFaces.set(descriptors.trackKey, loaded);
    }
  } catch {
    // Allow future retries if server/network was temporarily unavailable
    loadedFonts.delete(key);
  }
}

/**
 * Applies a fresh `/api/fonts` snapshot: registers newly installed global FontFaces,
 * unloads deleted/renamed faces from `document.fonts`, and notifies all font pickers.
 */
export async function applyServerFontsSnapshot(
  fonts: ServerFontRecord[],
  origin = "",
): Promise<void> {
  installedFontsSnapshot = [...fonts];
  const nextFamilySet = new Set<string>(BUNDLED_FONT_PRESETS.map((f) => f.toLowerCase()));
  for (const f of fonts) {
    if (f.family?.trim()) nextFamilySet.add(f.family.trim().toLowerCase());
  }
  installedFamilySetLower = nextFamilySet;
  notifySubscribers();

  if (typeof document === "undefined" || typeof FontFace === "undefined") return;

  const activeKeys = new Set<string>();
  const loads: Promise<void>[] = [];

  for (const f of fonts) {
    const srcUrl = `${origin}${f.url}`;
    const isMultiWeightUserFont = f.source !== undefined && f.source !== "bundled";
    const weight = isMultiWeightUserFont ? (f.weight ?? 400) : undefined;
    const style = isMultiWeightUserFont ? (f.style ?? "normal") : undefined;
    const trackKey = `srv::${f.family}::${weight ?? "any"}::${style ?? "any"}::${srcUrl}`;
    activeKeys.add(trackKey);
    loads.push(
      loadLocalFontAsset(f.family, srcUrl, {
        weight,
        style,
        trackKey,
      }),
    );
  }

  // Unload FontFace entries removed or renamed by the user
  for (const [key, face] of Array.from(registeredServerFaces.entries())) {
    if (!activeKeys.has(key)) {
      try {
        document.fonts.delete(face);
      } catch {
        // ignore if already removed
      }
      registeredServerFaces.delete(key);
      loadedFonts.delete(key);
    }
  }

  await Promise.all(loads);
  // Trigger a fresh snapshot reference after fonts decode so live pickers/previews repaint cleanly
  installedFontsSnapshot = [...fonts];
  notifySubscribers();
}

/**
 * Re-fetches `/api/fonts` from the local server and synchronizes all bundled & user-installed
 * fonts into `document.fonts` and the reactive store.
 */
export async function refreshInstalledFonts(origin = ""): Promise<ServerFontRecord[]> {
  try {
    const res = await fetch(`${origin}/api/fonts`, {
      credentials: "same-origin",
      headers: { "ngrok-skip-browser-warning": "true" },
    });
    if (!res.ok) {
      if (!origin) bundledLoadedPromise = null;
      return installedFontsSnapshot;
    }
    const data = (await res.json()) as {
      fonts?: ServerFontRecord[];
    };
    const list = Array.isArray(data.fonts) ? data.fonts : [];
    await applyServerFontsSnapshot(list, origin);
    return list;
  } catch {
    if (!origin) bundledLoadedPromise = null;
    return installedFontsSnapshot;
  }
}

/**
 * Loads all bundled OFL and user-installed global fonts served by Storia Studio (`/api/fonts`)
 * so both the interactive Viewport and headless `/render` Chromium export render them 100% offline
 * with 1:1 parity.
 */
export function ensureBundledFontsLoaded(origin = ""): Promise<void> {
  if (typeof document === "undefined" || typeof FontFace === "undefined") {
    return Promise.resolve();
  }
  if (bundledLoadedPromise && !origin) return bundledLoadedPromise;

  const task = refreshInstalledFonts(origin).then(() => undefined);
  if (!origin) bundledLoadedPromise = task;
  return task;
}
