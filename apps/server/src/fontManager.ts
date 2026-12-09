import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

export type FontFormat = "ttf" | "otf" | "woff2" | "woff";
export type FontCategoryId = "sans-serif" | "serif" | "display" | "handwriting" | "monospace";
export type OnlineFontSourceId = "google_fonts" | "fontsource" | "fontshare";
export type FontSourceId = "bundled" | "imported" | OnlineFontSourceId;

export interface InstalledFontRecord {
  id: string;
  family: string;
  filename: string;
  format: FontFormat;
  weight: number;
  style: "normal" | "italic";
  category: FontCategoryId;
  source: Exclude<FontSourceId, "bundled">;
  sourceId?: string;
  author?: string;
  license: string;
  sourceUrl?: string;
  sizeBytes: number;
  installedAt: string;
}

export interface OnlineFontCatalogItem {
  id: string;
  fontId: string;
  family: string;
  source: OnlineFontSourceId;
  category: FontCategoryId;
  weights: number[];
  styles: ("normal" | "italic")[];
  subsets: string[];
  variable: boolean;
  license: string;
  author?: string;
  previewCssUrl: string;
  installed?: boolean;
  installedWeights?: number[];
  installedIds?: string[];
}

export interface OnlineFontSearchParams {
  q?: string;
  source?: "all" | OnlineFontSourceId;
  category?: "all" | FontCategoryId;
  subset?: string;
  page?: number;
  pageSize?: number;
  refresh?: boolean;
}

export interface OnlineFontSearchResult {
  items: OnlineFontCatalogItem[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
  offlineFallback: boolean;
  sourceCounts: Record<"all" | OnlineFontSourceId, number>;
  warnings: string[];
}

export interface ImportFontInput {
  filename: string;
  buffer: Buffer;
  family?: string;
  category?: FontCategoryId;
  weight?: number;
  style?: "normal" | "italic";
  license?: string;
  source?: Exclude<FontSourceId, "bundled">;
  sourceId?: string;
  author?: string;
  sourceUrl?: string;
}

export interface InstallOnlineFontInput {
  source: OnlineFontSourceId;
  fontId: string;
  family?: string;
  weights?: number[];
  includeItalic?: boolean;
  subset?: string;
  category?: FontCategoryId;
}

export class FontValidationError extends Error {
  readonly code: string;
  readonly statusCode: number;

  constructor(code: string, message: string, statusCode = 400) {
    super(message);
    this.name = "FontValidationError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

export const MAX_FONT_FILE_BYTES = 15 * 1024 * 1024;
const MIN_FONT_FILE_BYTES = 12;
const MAX_INSTALL_WEIGHTS = 6;
const CATALOG_TTL_MS = 12 * 60 * 60 * 1000;
const REMOTE_TIMEOUT_MS = 20_000;
const MAX_REDIRECTS = 3;

const ALLOWED_EXTENSIONS = new Set<string>([".ttf", ".otf", ".woff2", ".woff"]);

const ALLOWED_FONT_HOSTS = new Set<string>([
  "api.fontsource.org",
  "cdn.jsdelivr.net",
  "fonts.googleapis.com",
  "fonts.gstatic.com",
  "api.fontshare.com",
  "cdn.fontshare.com",
]);

const CHROME_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

interface ManifestFile {
  schemaVersion: 1;
  fonts: InstalledFontRecord[];
}

interface CachedFontshareStyle {
  weight: number;
  italic: boolean;
  variable: boolean;
  file: string;
}

interface CatalogCachePayload {
  fetchedAt: number;
  items: OnlineFontCatalogItem[];
  fontshareStyles: Record<string, CachedFontshareStyle[]>;
  offlineFallback: boolean;
  warnings: string[];
}

interface RawFontsourceListItem {
  id: string;
  family: string;
  subsets?: string[];
  weights?: number[];
  styles?: string[];
  defSubset?: string;
  variable?: boolean;
  category?: string;
  license?: string;
  type?: string;
}

interface RawFontsourceDetail {
  id: string;
  family: string;
  defSubset?: string;
  subsets?: string[];
  weights?: number[];
  styles?: string[];
  category?: string;
  license?: string;
  source?: string;
  variants?: Record<
    string,
    Record<
      string,
      Record<
        string,
        {
          url?: {
            woff2?: string;
            woff?: string;
            ttf?: string;
          };
        }
      >
    >
  >;
}

interface RawFontshareFont {
  slug: string;
  name: string;
  category?: string;
  license_type?: string;
  publisher?: { name?: string } | string | null;
  designers?: { name?: string }[] | null;
  languages?: string[] | null;
  styles?: {
    file?: string;
    is_italic?: boolean;
    is_variable?: boolean;
    weight?: { weight?: number; number?: number } | null;
  }[];
}

// Curated popularity ranks so empty search immediately shows great creator & editorial fonts
const POPULAR_FAMILIES: string[] = [
  "Satoshi",
  "Clash Display",
  "Inter",
  "Montserrat",
  "Bebas Neue",
  "Cabinet Grotesk",
  "Bricolage Grotesque",
  "Poppins",
  "Plus Jakarta Sans",
  "General Sans",
  "Space Grotesk",
  "Geist",
  "Playfair Display",
  "Syne",
  "Outfit",
  "DM Sans",
  "Oswald",
  "Switzer",
  "Fraunces",
  "Instrument Serif",
  "Unbounded",
  "Manrope",
  "Anton",
  "Rubik",
  "JetBrains Mono",
  "Big Shoulders Display",
  "Zodiak",
  "Boska",
  "Lora",
  "Merriweather",
  "Bangers",
  "Figtree",
  "Raleway",
  "Archivo",
  "Ranade",
  "Chillax",
  "Panchang",
  "Supreme",
  "Telma",
  "Stardom",
  "Caveat",
  "Permanent Marker",
  "Pacifico",
  "Cinzel",
  "Abril Fatface",
  "Press Start 2P",
  "Silkscreen",
  "Cascadia Code",
  "Monaspace Neon",
  "0xProto",
  "Commit Mono",
  "Victor Mono",
  "Redaction",
  "Cooper Hewitt",
  "Space Mono",
  "IBM Plex Sans",
  "IBM Plex Mono",
  "Work Sans",
  "Sora",
  "Lexend",
  "Urbanist",
  "Bebas",
  "Righteous",
  "Fredoka",
  "Dancing Script",
  "Shadows Into Light",
];

const POPULAR_RANK = new Map<string, number>(
  POPULAR_FAMILIES.map((name, idx) => [name.toLowerCase(), idx]),
);

function buildGooglePreviewCssUrl(family: string, weights: number[]): string {
  const unique = Array.from(new Set(weights.filter((w) => Number.isFinite(w) && w >= 100 && w <= 900))).sort(
    (a, b) => a - b,
  );
  const chosen: number[] = [];
  if (unique.includes(400)) chosen.push(400);
  else if (unique.length > 0) chosen.push(unique[0]!);
  if (unique.includes(700) && !chosen.includes(700)) chosen.push(700);
  const q = encodeURIComponent(family).replace(/%20/g, "+");
  if (chosen.length === 0) {
    return `https://fonts.googleapis.com/css2?family=${q}&display=swap`;
  }
  return `https://fonts.googleapis.com/css2?family=${q}:wght@${chosen.join(";")}&display=swap`;
}

function buildFontsourcePreviewCssUrl(fontId: string, weights: number[]): string {
  const cleanId = encodeURIComponent(fontId);
  const has400 = weights.includes(400);
  const w = has400 ? 400 : (weights[0] ?? 400);
  return `https://cdn.jsdelivr.net/npm/@fontsource/${cleanId}@latest/${w}.css`;
}

function buildFontsharePreviewCssUrl(slug: string, weights: number[]): string {
  const unique = Array.from(new Set(weights.filter((w) => Number.isFinite(w) && w >= 100 && w <= 900))).sort(
    (a, b) => a - b,
  );
  const chosen: number[] = [];
  if (unique.includes(400)) chosen.push(400);
  else if (unique.length > 0) chosen.push(unique[0]!);
  if (unique.includes(700) && !chosen.includes(700)) chosen.push(700);
  const wSpec = chosen.length > 0 ? `@${chosen.join(",")}` : "";
  return `https://api.fontshare.com/v2/css?f[]=${encodeURIComponent(slug)}${wSpec}&display=swap`;
}

export function normalizeFontCategory(raw?: string | null): FontCategoryId {
  const s = (raw ?? "").toLowerCase();
  if (s.includes("mono")) return "monospace";
  if (s.includes("hand") || s.includes("script") || s.includes("brush") || s.includes("callig")) {
    return "handwriting";
  }
  if (s.includes("sans")) return "sans-serif";
  if (s.includes("serif") || s.includes("slab")) return "serif";
  if (s.includes("display") || s.includes("blackletter") || s.includes("poster")) return "display";
  return "display";
}

function formatLicenseLabel(raw?: string | null, source?: OnlineFontSourceId): string {
  const v = (raw ?? "").trim();
  if (!v) {
    return source === "fontshare" ? "ITF Free Font License" : "SIL OFL-1.1";
  }
  const low = v.toLowerCase();
  if (low === "itf_ffl") return "ITF Free Font License";
  if (low === "ofl" || low === "ofl-1.1") return "SIL OFL-1.1";
  if (low === "apache" || low === "apache-2.0") return "Apache-2.0";
  return v;
}

interface OfflineCatalogSeed {
  fontId: string;
  family: string;
  source: OnlineFontSourceId;
  category: FontCategoryId;
  weights: number[];
  license: string;
  variable: boolean;
  author?: string;
}

const OFFLINE_FALLBACK_SEEDS: OfflineCatalogSeed[] = [
  // Google Fonts
  { fontId: "inter", family: "Inter", source: "google_fonts", category: "sans-serif", weights: [300, 400, 500, 600, 700, 800], license: "SIL OFL-1.1", variable: true },
  { fontId: "montserrat", family: "Montserrat", source: "google_fonts", category: "sans-serif", weights: [400, 500, 600, 700, 800, 900], license: "SIL OFL-1.1", variable: true },
  { fontId: "poppins", family: "Poppins", source: "google_fonts", category: "sans-serif", weights: [300, 400, 500, 600, 700, 800], license: "SIL OFL-1.1", variable: false },
  { fontId: "bricolage-grotesque", family: "Bricolage Grotesque", source: "google_fonts", category: "sans-serif", weights: [400, 500, 600, 700, 800], license: "SIL OFL-1.1", variable: true },
  { fontId: "plus-jakarta-sans", family: "Plus Jakarta Sans", source: "google_fonts", category: "sans-serif", weights: [400, 500, 600, 700, 800], license: "SIL OFL-1.1", variable: true },
  { fontId: "space-grotesk", family: "Space Grotesk", source: "google_fonts", category: "sans-serif", weights: [400, 500, 600, 700], license: "SIL OFL-1.1", variable: true },
  { fontId: "dm-sans", family: "DM Sans", source: "google_fonts", category: "sans-serif", weights: [400, 500, 700], license: "SIL OFL-1.1", variable: true },
  { fontId: "outfit", family: "Outfit", source: "google_fonts", category: "sans-serif", weights: [400, 500, 600, 700, 800], license: "SIL OFL-1.1", variable: true },
  { fontId: "syne", family: "Syne", source: "google_fonts", category: "sans-serif", weights: [400, 600, 700, 800], license: "SIL OFL-1.1", variable: true },
  { fontId: "manrope", family: "Manrope", source: "google_fonts", category: "sans-serif", weights: [400, 500, 600, 700, 800], license: "SIL OFL-1.1", variable: true },
  { fontId: "figtree", family: "Figtree", source: "google_fonts", category: "sans-serif", weights: [400, 500, 600, 700, 800], license: "SIL OFL-1.1", variable: true },
  { fontId: "sora", family: "Sora", source: "google_fonts", category: "sans-serif", weights: [400, 600, 700, 800], license: "SIL OFL-1.1", variable: true },
  { fontId: "geist", family: "Geist", source: "google_fonts", category: "sans-serif", weights: [300, 400, 500, 600, 700, 800], license: "SIL OFL-1.1", variable: true },
  { fontId: "bebas-neue", family: "Bebas Neue", source: "google_fonts", category: "display", weights: [400], license: "SIL OFL-1.1", variable: false },
  { fontId: "oswald", family: "Oswald", source: "google_fonts", category: "sans-serif", weights: [400, 500, 600, 700], license: "SIL OFL-1.1", variable: true },
  { fontId: "anton", family: "Anton", source: "google_fonts", category: "display", weights: [400], license: "SIL OFL-1.1", variable: false },
  { fontId: "bangers", family: "Bangers", source: "google_fonts", category: "display", weights: [400], license: "SIL OFL-1.1", variable: false },
  { fontId: "unbounded", family: "Unbounded", source: "google_fonts", category: "display", weights: [400, 600, 700, 800, 900], license: "SIL OFL-1.1", variable: true },
  { fontId: "big-shoulders-display", family: "Big Shoulders Display", source: "google_fonts", category: "display", weights: [400, 700, 800, 900], license: "SIL OFL-1.1", variable: true },
  { fontId: "righteous", family: "Righteous", source: "google_fonts", category: "display", weights: [400], license: "SIL OFL-1.1", variable: false },
  { fontId: "playfair-display", family: "Playfair Display", source: "google_fonts", category: "serif", weights: [400, 500, 600, 700, 800], license: "SIL OFL-1.1", variable: true },
  { fontId: "fraunces", family: "Fraunces", source: "google_fonts", category: "serif", weights: [400, 600, 700, 800], license: "SIL OFL-1.1", variable: true },
  { fontId: "instrument-serif", family: "Instrument Serif", source: "google_fonts", category: "serif", weights: [400], license: "SIL OFL-1.1", variable: false },
  { fontId: "lora", family: "Lora", source: "google_fonts", category: "serif", weights: [400, 500, 600, 700], license: "SIL OFL-1.1", variable: true },
  { fontId: "merriweather", family: "Merriweather", source: "google_fonts", category: "serif", weights: [400, 700, 900], license: "SIL OFL-1.1", variable: false },
  { fontId: "cinzel", family: "Cinzel", source: "google_fonts", category: "serif", weights: [400, 600, 700, 800], license: "SIL OFL-1.1", variable: true },
  { fontId: "abril-fatface", family: "Abril Fatface", source: "google_fonts", category: "display", weights: [400], license: "SIL OFL-1.1", variable: false },
  { fontId: "caveat", family: "Caveat", source: "google_fonts", category: "handwriting", weights: [400, 600, 700], license: "SIL OFL-1.1", variable: true },
  { fontId: "permanent-marker", family: "Permanent Marker", source: "google_fonts", category: "handwriting", weights: [400], license: "Apache-2.0", variable: false },
  { fontId: "pacifico", family: "Pacifico", source: "google_fonts", category: "handwriting", weights: [400], license: "SIL OFL-1.1", variable: false },
  { fontId: "dancing-script", family: "Dancing Script", source: "google_fonts", category: "handwriting", weights: [400, 600, 700], license: "SIL OFL-1.1", variable: true },
  { fontId: "jetbrains-mono", family: "JetBrains Mono", source: "google_fonts", category: "monospace", weights: [400, 500, 600, 700], license: "SIL OFL-1.1", variable: true },
  { fontId: "press-start-2p", family: "Press Start 2P", source: "google_fonts", category: "display", weights: [400], license: "SIL OFL-1.1", variable: false },
  { fontId: "silkscreen", family: "Silkscreen", source: "google_fonts", category: "display", weights: [400, 700], license: "SIL OFL-1.1", variable: false },
  // Fontshare (ITF Free)
  { fontId: "satoshi", family: "Satoshi", source: "fontshare", category: "sans-serif", weights: [300, 400, 500, 700, 900], license: "ITF Free Font License", variable: true, author: "Indian Type Foundry" },
  { fontId: "clash-display", family: "Clash Display", source: "fontshare", category: "display", weights: [400, 500, 600, 700], license: "ITF Free Font License", variable: true, author: "Indian Type Foundry" },
  { fontId: "cabinet-grotesk", family: "Cabinet Grotesk", source: "fontshare", category: "display", weights: [400, 500, 700, 800, 900], license: "ITF Free Font License", variable: true, author: "Indian Type Foundry" },
  { fontId: "general-sans", family: "General Sans", source: "fontshare", category: "sans-serif", weights: [400, 500, 600, 700], license: "ITF Free Font License", variable: true, author: "Indian Type Foundry" },
  { fontId: "switzer", family: "Switzer", source: "fontshare", category: "sans-serif", weights: [400, 500, 600, 700, 800], license: "ITF Free Font License", variable: true, author: "Indian Type Foundry" },
  { fontId: "zodiak", family: "Zodiak", source: "fontshare", category: "serif", weights: [400, 700, 800], license: "ITF Free Font License", variable: true, author: "Indian Type Foundry" },
  { fontId: "boska", family: "Boska", source: "fontshare", category: "serif", weights: [400, 500, 700, 900], license: "ITF Free Font License", variable: true, author: "Indian Type Foundry" },
  { fontId: "ranade", family: "Ranade", source: "fontshare", category: "sans-serif", weights: [400, 500, 700], license: "ITF Free Font License", variable: true, author: "Indian Type Foundry" },
  { fontId: "panchang", family: "Panchang", source: "fontshare", category: "display", weights: [400, 600, 700, 800], license: "ITF Free Font License", variable: true, author: "Indian Type Foundry" },
  // Fontsource Open Source
  { fontId: "0xproto", family: "0xProto", source: "fontsource", category: "monospace", weights: [400, 700], license: "SIL OFL-1.1", variable: false },
  { fontId: "cascadia-code", family: "Cascadia Code", source: "fontsource", category: "monospace", weights: [400, 600, 700], license: "SIL OFL-1.1", variable: true },
  { fontId: "monaspace-neon", family: "Monaspace Neon", source: "fontsource", category: "monospace", weights: [400, 500, 700], license: "SIL OFL-1.1", variable: false },
  { fontId: "commit-mono", family: "Commit Mono", source: "fontsource", category: "monospace", weights: [400, 700], license: "SIL OFL-1.1", variable: false },
  { fontId: "victor-mono", family: "Victor Mono", source: "fontsource", category: "monospace", weights: [400, 600, 700], license: "MIT", variable: false },
];

const OFFLINE_FALLBACK_CATALOG: OnlineFontCatalogItem[] = OFFLINE_FALLBACK_SEEDS.map((entry) => ({
  ...entry,
  id: `${entry.source}:${entry.fontId}`,
  styles: ["normal" as const],
  subsets: ["latin"],
  previewCssUrl:
    entry.source === "google_fonts"
      ? buildGooglePreviewCssUrl(entry.family, entry.weights)
      : entry.source === "fontshare"
        ? buildFontsharePreviewCssUrl(entry.fontId, entry.weights)
        : buildFontsourcePreviewCssUrl(entry.fontId, entry.weights),
}));

export function assertSafeRawFilename(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 220) {
    throw new FontValidationError("invalid_filename", "Invalid font filename.");
  }
  if (trimmed.includes("\0") || trimmed.includes("/") || trimmed.includes("\\") || trimmed.includes("..")) {
    throw new FontValidationError("invalid_filename", "Path traversal characters are not allowed in font filenames.");
  }
  const ext = path.extname(trimmed).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new FontValidationError(
      "unsupported_font_format",
      `Unsupported font format '${ext || "(none)"}'. Allowed: .ttf, .otf, .woff2, .woff`,
    );
  }
  return trimmed;
}

export function validateFontMagicBytes(buf: Buffer, format: FontFormat): boolean {
  if (buf.length < MIN_FONT_FILE_BYTES) return false;
  const tag = buf.subarray(0, 4).toString("ascii");
  const u32 = buf.readUInt32BE(0);
  const isTrueType = u32 === 0x00010000 || tag === "true" || tag === "typ1" || tag === "ttcf";
  const isOpenTypeCff = tag === "OTTO";
  const isWoff2 = tag === "wOF2";
  const isWoff = tag === "wOFF";

  switch (format) {
    case "woff2":
      return isWoff2;
    case "woff":
      return isWoff;
    case "otf":
      return isOpenTypeCff || isTrueType;
    case "ttf":
      return isTrueType || isOpenTypeCff;
    default:
      return false;
  }
}

export function assertAllowedFontUrl(rawUrl: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new FontValidationError("invalid_url", "Invalid remote font URL.");
  }
  if (parsed.protocol !== "https:") {
    throw new FontValidationError("disallowed_url_protocol", "Only HTTPS font downloads are allowed.");
  }
  if (parsed.username || parsed.password) {
    throw new FontValidationError("disallowed_url", "Credentials inside font URLs are not allowed.");
  }
  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_FONT_HOSTS.has(host)) {
    throw new FontValidationError(
      "disallowed_font_host",
      `Host '${host}' is not in the trusted free font CDN allowlist.`,
    );
  }
  return parsed;
}

export function inferFontMetadataFromFilename(filename: string): {
  family: string;
  weight: number;
  style: "normal" | "italic";
} {
  const stem = path.parse(filename).name;
  let style: "normal" | "italic" = "normal";
  let weight = 400;

  const lower = stem.toLowerCase();
  if (/(?:^|[-_\s])(italic|ital|oblique|obl)(?:$|[-_\s\d])/.test(lower) || /italic$/i.test(stem)) {
    style = "italic";
  }

  const weightRules: [RegExp, number][] = [
    [/(?:extra|ultra)[-_\s]?black|heavy/i, 900],
    [/black/i, 900],
    [/(?:extra|ultra)[-_\s]?bold/i, 800],
    [/(?:semi|demi)[-_\s]?bold/i, 600],
    [/bold/i, 700],
    [/medium/i, 500],
    [/(?:extra|ultra)[-_\s]?light/i, 200],
    [/light/i, 300],
    [/thin|hairline/i, 100],
    [/regular|normal|book|roman/i, 400],
  ];

  // Check suffix after last separator or camelCase tail
  for (const [re, w] of weightRules) {
    if (re.test(stem)) {
      weight = w;
      break;
    }
  }
  // Numeric weight suffix like `-latin-700-normal` or `_600`
  const numMatch = stem.match(/(?:^|[-_])(100|200|300|400|500|600|700|800|900)(?:$|[-_])/);
  if (numMatch) {
    weight = Number(numMatch[1]);
  }

  // Clean family name
  let cleaned = stem
    .replace(/\[[^\]]*\]/g, "")
    .replace(/[-_]?variablefont[-_a-z,]*/i, "")
    .replace(/[-_](latin|latin-ext|cyrillic|greek|vietnamese)(?=[-_]|$)/gi, "")
    .replace(
      /(?:[-_\s]+)(thin|hairline|extralight|ultralight|extra[-_]?light|ultra[-_]?light|light|regular|normal|book|roman|medium|semibold|demibold|semi[-_]?bold|demi[-_]?bold|bold|extrabold|ultrabold|extra[-_]?bold|ultra[-_]?bold|black|heavy|italic|ital|oblique|var|variable|webfont|\d{3})(?=$|[-_\s])/gi,
      "",
    )
    .replace(/(BoldItalic|SemiBold|ExtraBold|ExtraLight|UltraLight|Thin|Light|Regular|Medium|Bold|Black|Heavy|Italic)$/g, "")
    .replace(/[_-]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) {
    cleaned = stem.replace(/[_-]+/g, " ").trim() || "Custom Font";
  }

  return {
    family: sanitizeFamilyName(cleaned),
    weight,
    style,
  };
}

export function sanitizeFamilyName(raw: string): string {
  const cleaned = raw
    .replace(/[\r\n\t\0"'\\;{}<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
  if (!cleaned) {
    throw new FontValidationError("invalid_family", "Font family name cannot be empty.");
  }
  return cleaned;
}

function slugify(raw: string): string {
  const s = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 56);
  return s || "font";
}

function clampWeight(raw?: number): number {
  if (typeof raw !== "number" || !Number.isFinite(raw)) return 400;
  const rounded = Math.round(raw / 100) * 100;
  return Math.max(100, Math.min(900, rounded));
}

function selectTargetWeights(available: number[], requested?: number[]): number[] {
  const cleanAvail = Array.from(
    new Set(available.filter((w) => Number.isFinite(w) && w >= 100 && w <= 900)),
  ).sort((a, b) => a - b);
  if (cleanAvail.length === 0) return [400];

  if (requested && requested.length > 0) {
    const picked: number[] = [];
    for (const reqW of requested) {
      const target = clampWeight(reqW);
      let best = cleanAvail[0]!;
      let bestDist = Math.abs(best - target);
      for (const a of cleanAvail) {
        const d = Math.abs(a - target);
        if (d < bestDist) {
          best = a;
          bestDist = d;
        }
      }
      if (!picked.includes(best)) picked.push(best);
      if (picked.length >= MAX_INSTALL_WEIGHTS) break;
    }
    return picked.sort((a, b) => a - b);
  }

  // Default: Regular (or closest to 400) + Bold (700, or 800/600 if 700 not present)
  const picked: number[] = [];
  const regular = cleanAvail.reduce((best, cur) =>
    Math.abs(cur - 400) < Math.abs(best - 400) ? cur : best,
  );
  picked.push(regular);
  for (const boldCandidate of [700, 600, 800]) {
    if (cleanAvail.includes(boldCandidate) && !picked.includes(boldCandidate)) {
      picked.push(boldCandidate);
      break;
    }
  }
  return picked.sort((a, b) => a - b);
}

export function getFontMimeType(filenameOrExt: string): string {
  const ext = filenameOrExt.startsWith(".")
    ? filenameOrExt.toLowerCase()
    : path.extname(filenameOrExt).toLowerCase();
  if (ext === ".woff2") return "font/woff2";
  if (ext === ".woff") return "font/woff";
  if (ext === ".otf") return "font/otf";
  return "font/ttf";
}

export interface UserFontManagerOptions {
  fontsDir: string;
  fetchImpl?: (url: string, init?: RequestInit) => Promise<Response>;
}

export class UserFontManager {
  readonly fontsDir: string;
  readonly manifestPath: string;
  readonly catalogCachePath: string;
  private readonly fetchImpl: (url: string, init?: RequestInit) => Promise<Response>;
  private writeQueue: Promise<unknown> = Promise.resolve();
  private memoryCatalog: CatalogCachePayload | null = null;
  private inflightCatalogPromise: Promise<CatalogCachePayload> | null = null;

  constructor(options: UserFontManagerOptions) {
    this.fontsDir = path.resolve(options.fontsDir);
    this.manifestPath = path.join(this.fontsDir, "manifest.json");
    this.catalogCachePath = path.join(this.fontsDir, ".catalog-cache.json");
    this.fetchImpl = options.fetchImpl ?? ((url, init) => fetch(url, init));
  }

  private async runExclusive<T>(fn: () => Promise<T>): Promise<T> {
    const next = this.writeQueue.then(fn, fn);
    this.writeQueue = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  }

  private async ensureDir(): Promise<void> {
    await fs.mkdir(this.fontsDir, { recursive: true });
  }

  private async readManifest(): Promise<InstalledFontRecord[]> {
    try {
      const raw = await fs.readFile(this.manifestPath, "utf8");
      const parsed = JSON.parse(raw) as Partial<ManifestFile>;
      if (!Array.isArray(parsed.fonts)) return [];
      const valid: InstalledFontRecord[] = [];
      for (const rec of parsed.fonts) {
        if (!rec || typeof rec.id !== "string" || typeof rec.filename !== "string" || typeof rec.family !== "string") {
          continue;
        }
        const safeName = path.basename(rec.filename);
        if (safeName !== rec.filename || safeName.includes("..")) continue;
        valid.push(rec);
      }
      return valid;
    } catch {
      return [];
    }
  }

  private async writeManifest(fonts: InstalledFontRecord[]): Promise<void> {
    await this.ensureDir();
    const payload: ManifestFile = { schemaVersion: 1, fonts };
    const tmp = `${this.manifestPath}.${crypto.randomBytes(4).toString("hex")}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(payload, null, 2), "utf8");
    await fs.rename(tmp, this.manifestPath);
  }

  async listInstalled(): Promise<InstalledFontRecord[]> {
    const records = await this.readManifest();
    const existing: InstalledFontRecord[] = [];
    for (const rec of records) {
      const fullPath = path.resolve(this.fontsDir, rec.filename);
      if (!fullPath.startsWith(this.fontsDir + path.sep)) continue;
      try {
        const st = await fs.stat(fullPath);
        if (st.isFile()) {
          existing.push({ ...rec, sizeBytes: st.size });
        }
      } catch {
        // File removed manually on disk
      }
    }
    existing.sort((a, b) => {
      const fam = a.family.localeCompare(b.family);
      if (fam !== 0) return fam;
      if (a.weight !== b.weight) return a.weight - b.weight;
      return a.style.localeCompare(b.style);
    });
    return existing;
  }

  async resolveFontPath(filename: string): Promise<string | null> {
    const trimmed = filename.trim();
    if (!trimmed || trimmed.includes("/") || trimmed.includes("\\") || trimmed.includes("..") || trimmed.includes("\0")) {
      return null;
    }
    const ext = path.extname(trimmed).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) return null;
    const records = await this.readManifest();
    const match = records.find((r) => r.filename === trimmed);
    if (!match) return null;
    const fullPath = path.resolve(this.fontsDir, match.filename);
    if (!fullPath.startsWith(this.fontsDir + path.sep)) return null;
    try {
      const st = await fs.stat(fullPath);
      return st.isFile() ? fullPath : null;
    } catch {
      return null;
    }
  }

  async importBuffer(input: ImportFontInput): Promise<InstalledFontRecord> {
    const safeRaw = assertSafeRawFilename(input.filename);
    const ext = path.extname(safeRaw).toLowerCase();
    const format = ext.slice(1) as FontFormat;

    if (!Buffer.isBuffer(input.buffer) || input.buffer.length < MIN_FONT_FILE_BYTES) {
      throw new FontValidationError("empty_font_file", "Font file is empty or too small.");
    }
    if (input.buffer.length > MAX_FONT_FILE_BYTES) {
      throw new FontValidationError(
        "font_too_large",
        `Font file exceeds the ${(MAX_FONT_FILE_BYTES / (1024 * 1024)).toFixed(0)} MB limit.`,
      );
    }
    if (!validateFontMagicBytes(input.buffer, format)) {
      throw new FontValidationError(
        "invalid_font_signature",
        `File '${safeRaw}' is not a valid .${format} font (binary header mismatch).`,
      );
    }

    const inferred = inferFontMetadataFromFilename(safeRaw);
    const family = input.family?.trim() ? sanitizeFamilyName(input.family) : inferred.family;
    const weight = clampWeight(input.weight ?? inferred.weight);
    const style: "normal" | "italic" = input.style === "italic" ? "italic" : (input.style === "normal" ? "normal" : inferred.style);
    const category: FontCategoryId = input.category ?? "sans-serif";
    const source = input.source ?? "imported";
    const license = (input.license ?? (source === "imported" ? "Local / User license" : "SIL OFL-1.1"))
      .replace(/[\r\n\0]/g, " ")
      .trim()
      .slice(0, 100);

    const hash = crypto.createHash("sha256").update(input.buffer).digest("hex").slice(0, 8);
    const famSlug = slugify(family);
    const storedFilename = `${famSlug}-${weight}-${style}-${hash}.${format}`;

    return this.runExclusive(async () => {
      await this.ensureDir();
      const targetPath = path.resolve(this.fontsDir, storedFilename);
      if (!targetPath.startsWith(this.fontsDir + path.sep)) {
        throw new FontValidationError("invalid_filename", "Resolved font path escapes fonts directory.");
      }

      const existing = await this.readManifest();
      // Replace identical (family, weight, style) so re-importing/re-downloading stays clean
      const dupeIdx = existing.findIndex(
        (r) =>
          r.family.toLowerCase() === family.toLowerCase() &&
          r.weight === weight &&
          r.style === style,
      );

      const tmpPath = `${targetPath}.${crypto.randomBytes(4).toString("hex")}.tmp`;
      await fs.writeFile(tmpPath, input.buffer);
      await fs.rename(tmpPath, targetPath);

      const record: InstalledFontRecord = {
        id: dupeIdx >= 0 ? existing[dupeIdx]!.id : `uf_${famSlug}_${weight}_${style}_${hash}`,
        family,
        filename: storedFilename,
        format,
        weight,
        style,
        category,
        source,
        sourceId: input.sourceId,
        author: input.author?.trim().slice(0, 100) || undefined,
        license,
        sourceUrl: input.sourceUrl,
        sizeBytes: input.buffer.length,
        installedAt: new Date().toISOString(),
      };

      if (dupeIdx >= 0) {
        const oldFilename = existing[dupeIdx]!.filename;
        existing[dupeIdx] = record;
        if (oldFilename !== storedFilename) {
          const oldPath = path.resolve(this.fontsDir, oldFilename);
          if (oldPath.startsWith(this.fontsDir + path.sep)) {
            await fs.unlink(oldPath).catch(() => {});
          }
        }
      } else {
        existing.push(record);
      }

      await this.writeManifest(existing);
      return record;
    });
  }

  async updateFontMetadata(
    targetIdOrFamily: string,
    patch: { family?: string; category?: FontCategoryId; byFamily?: boolean },
  ): Promise<InstalledFontRecord[]> {
    const cleanTarget = targetIdOrFamily.trim();
    if (!cleanTarget) return [];
    const nextFamily = patch.family?.trim() ? sanitizeFamilyName(patch.family) : undefined;

    return this.runExclusive(async () => {
      const existing = await this.readManifest();
      const updated: InstalledFontRecord[] = [];
      for (let i = 0; i < existing.length; i += 1) {
        const rec = existing[i]!;
        const matches = patch.byFamily
          ? rec.family.toLowerCase() === cleanTarget.toLowerCase()
          : rec.id === cleanTarget;
        if (!matches) continue;
        const nextRec: InstalledFontRecord = {
          ...rec,
          family: nextFamily ?? rec.family,
          category: patch.category ?? rec.category,
        };
        existing[i] = nextRec;
        updated.push(nextRec);
      }
      if (updated.length > 0) {
        await this.writeManifest(existing);
      }
      return updated;
    });
  }

  async deleteFont(idOrFamily: string, byFamily = false): Promise<{ removed: InstalledFontRecord[] }> {
    const clean = idOrFamily.trim();
    if (!clean) return { removed: [] };

    return this.runExclusive(async () => {
      const existing = await this.readManifest();
      const keep: InstalledFontRecord[] = [];
      const removed: InstalledFontRecord[] = [];
      for (const rec of existing) {
        const matches = byFamily
          ? rec.family.toLowerCase() === clean.toLowerCase()
          : rec.id === clean;
        if (matches) {
          removed.push(rec);
        } else {
          keep.push(rec);
        }
      }
      if (removed.length === 0) return { removed: [] };

      const stillUsedFilenames = new Set(keep.map((r) => r.filename));
      for (const rec of removed) {
        if (stillUsedFilenames.has(rec.filename)) continue;
        const fullPath = path.resolve(this.fontsDir, rec.filename);
        if (fullPath.startsWith(this.fontsDir + path.sep)) {
          await fs.unlink(fullPath).catch(() => {});
        }
      }

      await this.writeManifest(keep);
      return { removed };
    });
  }

  private async safeRemoteFetch(rawUrl: string, headers: Record<string, string> = {}): Promise<Response> {
    let currentUrl = assertAllowedFontUrl(rawUrl).toString();
    for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
      const res = await this.fetchImpl(currentUrl, {
        method: "GET",
        redirect: "manual",
        headers: {
          "User-Agent": CHROME_UA,
          ...headers,
        },
        signal: AbortSignal.timeout(REMOTE_TIMEOUT_MS),
      });
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get("location");
        if (!loc || hop === MAX_REDIRECTS) {
          throw new FontValidationError("remote_redirect_error", "Too many or invalid redirects while fetching font.", 502);
        }
        const resolved = new URL(loc, currentUrl).toString();
        currentUrl = assertAllowedFontUrl(resolved).toString();
        continue;
      }
      return res;
    }
    throw new FontValidationError("remote_redirect_error", "Redirect limit exceeded.", 502);
  }

  private async downloadBinaryChecked(rawUrl: string): Promise<Buffer> {
    const res = await this.safeRemoteFetch(rawUrl);
    if (!res.ok) {
      throw new FontValidationError(
        "remote_download_failed",
        `Failed to download font file (HTTP ${res.status}).`,
        502,
      );
    }
    const contentLen = Number(res.headers.get("content-length") ?? "0");
    if (Number.isFinite(contentLen) && contentLen > MAX_FONT_FILE_BYTES) {
      throw new FontValidationError(
        "font_too_large",
        `Remote font file exceeds the ${(MAX_FONT_FILE_BYTES / (1024 * 1024)).toFixed(0)} MB limit.`,
      );
    }

    if (res.body && typeof res.body.getReader === "function") {
      const reader = res.body.getReader();
      const chunks: Uint8Array[] = [];
      let total = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!value) continue;
        total += value.byteLength;
        if (total > MAX_FONT_FILE_BYTES) {
          await reader.cancel().catch(() => {});
          throw new FontValidationError(
            "font_too_large",
            `Remote font file exceeds the ${(MAX_FONT_FILE_BYTES / (1024 * 1024)).toFixed(0)} MB limit.`,
          );
        }
        chunks.push(value);
      }
      return Buffer.concat(chunks, total);
    }

    const ab = await res.arrayBuffer();
    if (ab.byteLength > MAX_FONT_FILE_BYTES) {
      throw new FontValidationError(
        "font_too_large",
        `Remote font file exceeds the ${(MAX_FONT_FILE_BYTES / (1024 * 1024)).toFixed(0)} MB limit.`,
      );
    }
    return Buffer.from(ab);
  }

  private async loadCatalog(forceRefresh = false): Promise<CatalogCachePayload> {
    const now = Date.now();
    if (!forceRefresh && this.memoryCatalog && now - this.memoryCatalog.fetchedAt < CATALOG_TTL_MS) {
      return this.memoryCatalog;
    }

    if (!forceRefresh) {
      try {
        const raw = await fs.readFile(this.catalogCachePath, "utf8");
        const parsed = JSON.parse(raw) as CatalogCachePayload;
        if (
          parsed &&
          Array.isArray(parsed.items) &&
          parsed.items.length > 0 &&
          typeof parsed.fetchedAt === "number" &&
          now - parsed.fetchedAt < CATALOG_TTL_MS &&
          !parsed.offlineFallback
        ) {
          this.memoryCatalog = parsed;
          return parsed;
        }
      } catch {
        // Cache miss
      }
    }

    if (this.inflightCatalogPromise) {
      return this.inflightCatalogPromise;
    }

    const task = this.fetchRemoteCatalogs().finally(() => {
      this.inflightCatalogPromise = null;
    });
    this.inflightCatalogPromise = task;
    return task;
  }

  private async fetchRemoteCatalogs(): Promise<CatalogCachePayload> {
    const items: OnlineFontCatalogItem[] = [];
    const fontshareStyles: Record<string, CachedFontshareStyle[]> = {};
    const warnings: string[] = [];

    const [fontsourceRes, fontshareRes] = await Promise.allSettled([
      this.fetchFontsourceCatalog(),
      this.fetchFontshareCatalog(),
    ]);

    if (fontsourceRes.status === "fulfilled") {
      items.push(...fontsourceRes.value);
    } else {
      warnings.push("google_fonts_unreachable");
    }

    if (fontshareRes.status === "fulfilled") {
      items.push(...fontshareRes.value.items);
      Object.assign(fontshareStyles, fontshareRes.value.stylesBySlug);
    } else {
      warnings.push("fontshare_unreachable");
    }

    const offlineFallback = items.length === 0;
    const finalItems = offlineFallback ? OFFLINE_FALLBACK_CATALOG.map((x) => ({ ...x })) : items;

    const payload: CatalogCachePayload = {
      fetchedAt: Date.now(),
      items: finalItems,
      fontshareStyles,
      offlineFallback,
      warnings,
    };
    this.memoryCatalog = payload;

    if (!offlineFallback) {
      await this.ensureDir().catch(() => {});
      const tmp = `${this.catalogCachePath}.${crypto.randomBytes(4).toString("hex")}.tmp`;
      await fs.writeFile(tmp, JSON.stringify(payload), "utf8").then(
        () => fs.rename(tmp, this.catalogCachePath).catch(() => {}),
        () => {},
      );
    }

    return payload;
  }

  private async fetchFontsourceCatalog(): Promise<OnlineFontCatalogItem[]> {
    const res = await this.safeRemoteFetch("https://api.fontsource.org/v1/fonts", {
      Accept: "application/json",
    });
    if (!res.ok) {
      throw new Error(`Fontsource HTTP ${res.status}`);
    }
    const raw = (await res.json()) as RawFontsourceListItem[];
    if (!Array.isArray(raw)) throw new Error("Invalid Fontsource catalog payload");

    const out: OnlineFontCatalogItem[] = [];
    for (const f of raw) {
      if (!f?.id || !f?.family) continue;
      if ((f.category ?? "").toLowerCase() === "icons") continue;
      const source: OnlineFontSourceId = f.type === "google" ? "google_fonts" : "fontsource";
      const weights = Array.isArray(f.weights) && f.weights.length > 0
        ? Array.from(new Set(f.weights.filter((w) => typeof w === "number" && w >= 100 && w <= 900))).sort((a, b) => a - b)
        : [400];
      const styles = (Array.isArray(f.styles) ? f.styles : ["normal"]).filter(
        (s): s is "normal" | "italic" => s === "normal" || s === "italic",
      );
      out.push({
        id: `${source}:${f.id}`,
        fontId: f.id,
        family: f.family,
        source,
        category: normalizeFontCategory(f.category),
        weights,
        styles: styles.length > 0 ? styles : ["normal"],
        subsets: Array.isArray(f.subsets) && f.subsets.length > 0 ? f.subsets : [f.defSubset || "latin"],
        variable: Boolean(f.variable),
        license: formatLicenseLabel(f.license, source),
        previewCssUrl:
          source === "google_fonts"
            ? buildGooglePreviewCssUrl(f.family, weights)
            : buildFontsourcePreviewCssUrl(f.id, weights),
      });
    }
    return out;
  }

  private async fetchFontshareCatalog(): Promise<{
    items: OnlineFontCatalogItem[];
    stylesBySlug: Record<string, CachedFontshareStyle[]>;
  }> {
    const res = await this.safeRemoteFetch("https://api.fontshare.com/v2/fonts?page=1&limit=100", {
      Accept: "application/json",
    });
    if (!res.ok) {
      throw new Error(`Fontshare HTTP ${res.status}`);
    }
    const data = (await res.json()) as { fonts?: RawFontshareFont[] };
    const list = Array.isArray(data?.fonts) ? data.fonts : [];
    const items: OnlineFontCatalogItem[] = [];
    const stylesBySlug: Record<string, CachedFontshareStyle[]> = {};

    for (const f of list) {
      if (!f?.slug || !f?.name) continue;
      const parsedStyles: CachedFontshareStyle[] = [];
      for (const st of f.styles ?? []) {
        if (!st?.file || typeof st.file !== "string") continue;
        const w = clampWeight(st.weight?.weight ?? st.weight?.number ?? 400);
        const normalizedFile = st.file.startsWith("//")
          ? `https:${st.file}`
          : st.file.startsWith("https://")
            ? st.file
            : "";
        if (!normalizedFile) continue;
        parsedStyles.push({
          weight: w,
          italic: Boolean(st.is_italic),
          variable: Boolean(st.is_variable),
          file: normalizedFile,
        });
      }
      if (parsedStyles.length === 0) continue;
      stylesBySlug[f.slug] = parsedStyles;

      const staticStyles = parsedStyles.filter((s) => !s.variable);
      const weightsSource = staticStyles.length > 0 ? staticStyles : parsedStyles;
      const weights = Array.from(new Set(weightsSource.map((s) => s.weight))).sort((a, b) => a - b);
      const hasItalic = parsedStyles.some((s) => s.italic);
      const hasVariable = parsedStyles.some((s) => s.variable);

      const publisherName =
        typeof f.publisher === "string"
          ? f.publisher
          : f.publisher?.name || f.designers?.map((d) => d.name).filter(Boolean).join(", ") || "Indian Type Foundry";

      items.push({
        id: `fontshare:${f.slug}`,
        fontId: f.slug,
        family: f.name,
        source: "fontshare",
        category: normalizeFontCategory(f.category),
        weights: weights.length > 0 ? weights : [400],
        styles: hasItalic ? ["normal", "italic"] : ["normal"],
        subsets: ["latin"],
        variable: hasVariable,
        license: formatLicenseLabel(f.license_type, "fontshare"),
        author: publisherName,
        previewCssUrl: buildFontsharePreviewCssUrl(f.slug, weights),
      });
    }

    return { items, stylesBySlug };
  }

  async searchOnlineFonts(params: OnlineFontSearchParams = {}): Promise<OnlineFontSearchResult> {
    const [catalog, installed] = await Promise.all([
      this.loadCatalog(Boolean(params.refresh)),
      this.listInstalled(),
    ]);

    const installedByFamily = new Map<string, InstalledFontRecord[]>();
    for (const rec of installed) {
      const k = rec.family.toLowerCase();
      const arr = installedByFamily.get(k) ?? [];
      arr.push(rec);
      installedByFamily.set(k, arr);
    }

    const q = (params.q ?? "").trim().toLowerCase();
    const sourceFilter = params.source ?? "all";
    const categoryFilter = params.category ?? "all";
    const subsetFilter = (params.subset ?? "").trim().toLowerCase();
    const page = Math.max(1, Math.floor(params.page ?? 1));
    const pageSize = Math.max(6, Math.min(60, Math.floor(params.pageSize ?? 24)));

    const sourceCounts: Record<"all" | OnlineFontSourceId, number> = {
      all: 0,
      google_fonts: 0,
      fontsource: 0,
      fontshare: 0,
    };

    const matchesCategoryAndQuery = (item: OnlineFontCatalogItem): boolean => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) return false;
      if (subsetFilter && subsetFilter !== "all" && !item.subsets.some((s) => s.toLowerCase() === subsetFilter)) {
        return false;
      }
      if (!q) return true;
      return (
        item.family.toLowerCase().includes(q) ||
        item.fontId.toLowerCase().includes(q) ||
        (item.author?.toLowerCase().includes(q) ?? false) ||
        item.category.toLowerCase().includes(q)
      );
    };

    const filtered: OnlineFontCatalogItem[] = [];
    for (const item of catalog.items) {
      if (!matchesCategoryAndQuery(item)) continue;
      sourceCounts.all += 1;
      sourceCounts[item.source] += 1;
      if (sourceFilter !== "all" && item.source !== sourceFilter) continue;
      filtered.push(item);
    }

    filtered.sort((a, b) => {
      if (q) {
        const aExact = a.family.toLowerCase() === q ? 0 : a.family.toLowerCase().startsWith(q) ? 1 : 2;
        const bExact = b.family.toLowerCase() === q ? 0 : b.family.toLowerCase().startsWith(q) ? 1 : 2;
        if (aExact !== bExact) return aExact - bExact;
      }
      const aPop = POPULAR_RANK.get(a.family.toLowerCase()) ?? 9999;
      const bPop = POPULAR_RANK.get(b.family.toLowerCase()) ?? 9999;
      if (aPop !== bPop) return aPop - bPop;
      return a.family.localeCompare(b.family);
    });

    const total = filtered.length;
    const start = (page - 1) * pageSize;
    const slice = filtered.slice(start, start + pageSize).map((item) => {
      const inst = installedByFamily.get(item.family.toLowerCase()) ?? [];
      return {
        ...item,
        installed: inst.length > 0,
        installedWeights: Array.from(new Set(inst.map((r) => r.weight))).sort((a, b) => a - b),
        installedIds: inst.map((r) => r.id),
      };
    });

    return {
      items: slice,
      total,
      page,
      pageSize,
      hasMore: start + slice.length < total,
      offlineFallback: catalog.offlineFallback,
      sourceCounts,
      warnings: catalog.warnings,
    };
  }

  async installOnlineFont(input: InstallOnlineFontInput): Promise<InstalledFontRecord[]> {
    const cleanFontId = input.fontId.trim().toLowerCase();
    if (!cleanFontId || !/^[a-z0-9][a-z0-9-]{0,96}$/.test(cleanFontId)) {
      throw new FontValidationError("invalid_font_id", "Invalid font identifier.");
    }

    if (input.source === "fontshare") {
      return this.installFromFontshare(cleanFontId, input);
    }
    return this.installFromFontsourceOrGoogle(cleanFontId, input);
  }

  private async installFromFontsourceOrGoogle(
    fontId: string,
    input: InstallOnlineFontInput,
  ): Promise<InstalledFontRecord[]> {
    const detailUrl = `https://api.fontsource.org/v1/fonts/${encodeURIComponent(fontId)}`;
    let detail: RawFontsourceDetail | null = null;
    try {
      const res = await this.safeRemoteFetch(detailUrl, { Accept: "application/json" });
      if (res.ok) {
        detail = (await res.json()) as RawFontsourceDetail;
      }
    } catch (err) {
      if (input.source === "fontsource") {
        throw err instanceof FontValidationError
          ? err
          : new FontValidationError("remote_download_failed", "Could not fetch font metadata from Fontsource.", 502);
      }
    }

    if (detail?.variants && Object.keys(detail.variants).length > 0) {
      const family = input.family?.trim() ? sanitizeFamilyName(input.family) : sanitizeFamilyName(detail.family);
      const category = input.category ?? normalizeFontCategory(detail.category);
      const license = formatLicenseLabel(detail.license, input.source);
      const availableWeights = Object.keys(detail.variants)
        .map((k) => Number(k))
        .filter((n) => Number.isFinite(n));
      const targetWeights = selectTargetWeights(availableWeights, input.weights);
      const preferredSubset = (input.subset ?? "").trim().toLowerCase() || "latin";
      const fallbackSubset = detail.defSubset || "latin";
      const installed: InstalledFontRecord[] = [];

      for (const w of targetWeights) {
        const wBlock = detail.variants[String(w)];
        if (!wBlock) continue;
        const stylesToInstall: ("normal" | "italic")[] = ["normal"];
        if (input.includeItalic && wBlock.italic) stylesToInstall.push("italic");

        for (const st of stylesToInstall) {
          const stBlock = wBlock[st] ?? (st === "normal" ? wBlock.italic : undefined);
          if (!stBlock) continue;
          const actualStyle: "normal" | "italic" = wBlock[st] ? st : "italic";
          const subsetBlock =
            stBlock[preferredSubset] ??
            stBlock[fallbackSubset] ??
            stBlock.latin ??
            Object.values(stBlock)[0];
          const urlMap = subsetBlock?.url;
          if (!urlMap) continue;

          const candidates: { url: string; ext: FontFormat }[] = [];
          if (urlMap.woff2) candidates.push({ url: urlMap.woff2, ext: "woff2" });
          if (urlMap.ttf) candidates.push({ url: urlMap.ttf, ext: "ttf" });
          if (urlMap.woff) candidates.push({ url: urlMap.woff, ext: "woff" });

          for (const cand of candidates) {
            try {
              const buf = await this.downloadBinaryChecked(cand.url);
              const rec = await this.importBuffer({
                filename: `${fontId}-${w}-${actualStyle}.${cand.ext}`,
                buffer: buf,
                family,
                category,
                weight: w,
                style: actualStyle,
                license,
                source: input.source,
                sourceId: fontId,
                sourceUrl: detail.source || cand.url,
              });
              installed.push(rec);
              break;
            } catch {
              // Try next format candidate
            }
          }
        }
      }

      if (installed.length > 0) return installed;
    }

    // Fallback: direct Google Fonts CSS2 download when installing from google_fonts
    if (input.source === "google_fonts" && input.family?.trim()) {
      return this.installFromGoogleCss2(sanitizeFamilyName(input.family), fontId, input);
    }

    throw new FontValidationError(
      "font_download_empty",
      `Could not download font files for '${fontId}'. Check your internet connection and try again.`,
      502,
    );
  }

  private async installFromGoogleCss2(
    family: string,
    fontId: string,
    input: InstallOnlineFontInput,
  ): Promise<InstalledFontRecord[]> {
    const requested = input.weights && input.weights.length > 0 ? input.weights.map(clampWeight) : [400, 700];
    const uniqueW = Array.from(new Set(requested)).sort((a, b) => a - b).slice(0, MAX_INSTALL_WEIGHTS);
    const q = encodeURIComponent(family).replace(/%20/g, "+");

    let css = "";
    const urls = [
      `https://fonts.googleapis.com/css2?family=${q}:wght@${uniqueW.join(";")}&display=swap`,
      `https://fonts.googleapis.com/css2?family=${q}&display=swap`,
    ];
    for (const u of urls) {
      const res = await this.safeRemoteFetch(u, { Accept: "text/css,*/*;q=0.1" });
      if (res.ok) {
        css = await res.text();
        break;
      }
    }
    if (!css) {
      throw new FontValidationError(
        "remote_download_failed",
        `Google Fonts CSS lookup failed for '${family}'.`,
        502,
      );
    }

    // Extract latin @font-face blocks (or fallback to any block)
    const faces: { weight: number; style: "normal" | "italic"; url: string; subsetHint: string }[] = [];
    const blockRe = /(?:\/\*\s*([a-z0-9-]+)\s*\*\/\s*)?@font-face\s*\{([^}]+)\}/gi;
    let match: RegExpExecArray | null;
    while ((match = blockRe.exec(css)) !== null) {
      const subsetHint = (match[1] ?? "").toLowerCase();
      const body = match[2] ?? "";
      const urlMatch = body.match(/url\((['"]?)(https:\/\/fonts\.gstatic\.com\/[^)'"]+)\1\)/i);
      if (!urlMatch?.[2]) continue;
      const weightMatch = body.match(/font-weight:\s*(\d{3})/i);
      const styleMatch = body.match(/font-style:\s*(italic|normal)/i);
      faces.push({
        weight: clampWeight(weightMatch ? Number(weightMatch[1]) : 400),
        style: styleMatch?.[1]?.toLowerCase() === "italic" ? "italic" : "normal",
        url: urlMatch[2],
        subsetHint,
      });
    }

    const preferredFaces = faces.filter((f) => f.subsetHint === "latin");
    const pool = preferredFaces.length > 0 ? preferredFaces : faces;
    const seen = new Set<string>();
    const installed: InstalledFontRecord[] = [];

    for (const f of pool) {
      const key = `${f.weight}:${f.style}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const extMatch = f.url.match(/\.(woff2|woff|ttf|otf)(?:\?|$)/i);
      const ext = (extMatch?.[1]?.toLowerCase() ?? "woff2") as FontFormat;
      const buf = await this.downloadBinaryChecked(f.url);
      const rec = await this.importBuffer({
        filename: `${fontId}-${f.weight}-${f.style}.${ext}`,
        buffer: buf,
        family,
        category: input.category ?? "sans-serif",
        weight: f.weight,
        style: f.style,
        license: "SIL OFL-1.1",
        source: "google_fonts",
        sourceId: fontId,
        sourceUrl: `https://fonts.google.com/specimen/${encodeURIComponent(family).replace(/%20/g, "+")}`,
      });
      installed.push(rec);
    }

    if (installed.length === 0) {
      throw new FontValidationError(
        "font_download_empty",
        `No downloadable font files were found for '${family}'.`,
        502,
      );
    }
    return installed;
  }

  private async installFromFontshare(
    slug: string,
    input: InstallOnlineFontInput,
  ): Promise<InstalledFontRecord[]> {
    let catalog = await this.loadCatalog(false);
    let styles = catalog.fontshareStyles[slug];
    let item = catalog.items.find((i) => i.source === "fontshare" && i.fontId === slug);

    if (!styles || styles.length === 0) {
      // Refresh once in case cache was built while offline
      const fresh = await this.fetchFontshareCatalog();
      styles = fresh.stylesBySlug[slug];
      item = fresh.items.find((i) => i.fontId === slug) ?? item;
      if (styles && this.memoryCatalog) {
        this.memoryCatalog.fontshareStyles[slug] = styles;
      }
    }

    if (!styles || styles.length === 0) {
      throw new FontValidationError("font_not_found", `Fontshare family '${slug}' was not found.`, 404);
    }

    const staticStyles = styles.filter((s) => !s.variable);
    const pool = staticStyles.length > 0 ? staticStyles : styles;
    const availableWeights = Array.from(new Set(pool.map((s) => s.weight))).sort((a, b) => a - b);
    const targetWeights = selectTargetWeights(availableWeights, input.weights);

    const family = input.family?.trim()
      ? sanitizeFamilyName(input.family)
      : sanitizeFamilyName(item?.family ?? slug);
    const category = input.category ?? item?.category ?? "sans-serif";
    const license = item?.license ?? "ITF Free Font License";
    const author = item?.author ?? "Indian Type Foundry";
    const installed: InstalledFontRecord[] = [];

    for (const w of targetWeights) {
      const stylesWanted: boolean[] = [false];
      if (input.includeItalic) stylesWanted.push(true);

      for (const wantItalic of stylesWanted) {
        const match =
          pool.find((s) => s.weight === w && s.italic === wantItalic) ??
          (!wantItalic ? pool.find((s) => s.weight === w) : undefined);
        if (!match) continue;
        const actualStyle: "normal" | "italic" = match.italic ? "italic" : "normal";

        for (const ext of ["woff2", "ttf", "woff"] as FontFormat[]) {
          const url = `${match.file}.${ext}`;
          try {
            const buf = await this.downloadBinaryChecked(url);
            const rec = await this.importBuffer({
              filename: `${slug}-${w}-${actualStyle}.${ext}`,
              buffer: buf,
              family,
              category,
              weight: w,
              style: actualStyle,
              license,
              author,
              source: "fontshare",
              sourceId: slug,
              sourceUrl: `https://www.fontshare.com/fonts/${encodeURIComponent(slug)}`,
            });
            installed.push(rec);
            break;
          } catch {
            // Try next extension
          }
        }
      }
    }

    if (installed.length === 0) {
      throw new FontValidationError(
        "font_download_empty",
        `Could not download font files for Fontshare family '${slug}'.`,
        502,
      );
    }
    return installed;
  }
}
