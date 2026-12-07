import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { resolveDefaultLibraryCacheDir } from "./dataPaths.js";
import { assertSafePublicRemoteUrl, safeFetchPublicUrl } from "./secretVault.js";

const USER_AGENT = "StoriaStudio/0.3 (https://github.com/Mairon31/storia_studio; local-nle-video-editor)";
const REMOTE_CACHE_DIR = resolveDefaultLibraryCacheDir();
const MEDIA_SEARCH_CACHE_TTL_MS = 12 * 60 * 60 * 1000;

export type MediaSource =
  | "pexels"
  | "pixabay"
  | "wikipedia"
  | "wikimedia"
  | "fandom"
  | "safebooru"
  | "wallhaven";

export type LibraryApiKeyProvider = "pexels" | "pixabay" | "wallhaven";

export type MediaOrientation = "all" | "portrait" | "landscape" | "square";

export interface MediaLibraryItem {
  id: string;
  name: string;
  summary?: string;
  source: MediaSource;
  provider: string;
  mediaType: "photo" | "video";
  previewUrl: string;
  remoteUrl: string;
  thumbnailRemoteUrl?: string;
  sourceUrl?: string;
  author?: string;
  license: string;
  width?: number;
  height?: number;
  durationSec?: number;
  wiki?: string;
  lang?: string;
  tags: string[];
  suggestedPlacement: "background" | "sprite" | "video" | "pip";
}

export interface MediaSearchParams {
  q?: string;
  source?: "all" | MediaSource;
  mediaType?: "all" | "photo" | "video";
  orientation?: MediaOrientation;
  lang?: string;
  wiki?: string;
  boardCategory?: "all" | "general" | "anime" | "people";
  page?: number;
  pageSize?: number;
  refresh?: boolean;
}

export interface MediaSearchResponse {
  items: MediaLibraryItem[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
  onlineWarning?: string;
  disabledLibrary?: boolean;
  requiresApiKeyMissing?: boolean;
}

export interface FandomWikiPreset {
  slug: string;
  label: string;
}

export const POPULAR_FANDOM_WIKIS: readonly FandomWikiPreset[] = [
  { slug: "starwars", label: "Star Wars (Wookieepedia)" },
  { slug: "marvel", label: "Marvel Database" },
  { slug: "dc", label: "DC Database" },
  { slug: "minecraft", label: "Minecraft Wiki" },
  { slug: "pokemon", label: "Pokémon" },
  { slug: "naruto", label: "Narutopedia" },
  { slug: "onepiece", label: "One Piece" },
  { slug: "dragonball", label: "Dragon Ball" },
  { slug: "zelda", label: "Zeldapedia" },
  { slug: "harrypotter", label: "Harry Potter" },
  { slug: "eldenring", label: "Elden Ring" },
  { slug: "gta", label: "Grand Theft Auto" },
  { slug: "lotr", label: "Lord of the Rings" },
  { slug: "fallout", label: "Fallout" },
  { slug: "disney", label: "Disney Wiki" },
  { slug: "simpsons", label: "Simpsons Wiki" },
];

const SUPPORTED_WIKI_LANGS = new Set(["es", "en", "pt", "fr", "de", "it", "ja"]);

export function sanitizeFandomSlug(raw: string | undefined): string | null {
  if (!raw) return null;
  let s = raw.trim().toLowerCase();
  // Allow users to paste full URL like "https://starwars.fandom.com/wiki/..."
  const urlMatch = s.match(/^https?:\/\/([a-z0-9-]+)\.fandom\.com/i);
  if (urlMatch?.[1]) s = urlMatch[1].toLowerCase();
  s = s.replace(/\.fandom\.com.*$/i, "").replace(/[^a-z0-9-]/g, "");
  if (!/^[a-z0-9][a-z0-9-]{0,46}[a-z0-9]$/.test(s)) return null;
  return s;
}

function makePreviewProxyUrl(remoteImgUrl: string): string {
  return `/api/libraries/media/preview?url=${encodeURIComponent(remoteImgUrl)}`;
}

function stripHtmlTags(raw: string | undefined): string {
  if (!raw) return "";
  return raw
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function stableMediaId(prefix: string, raw: string): string {
  return `${prefix}_${crypto.createHash("sha1").update(raw).digest("hex").slice(0, 12)}`;
}

async function readMediaSearchCache(key: string): Promise<MediaSearchResponse | null> {
  try {
    const hash = crypto.createHash("sha1").update(key).digest("hex");
    const fp = path.join(REMOTE_CACHE_DIR, "media-search", `${hash}.json`);
    const raw = await fs.readFile(fp, "utf8");
    const parsed = JSON.parse(raw) as { cachedAt?: number; payload?: MediaSearchResponse };
    if (!parsed.payload || !parsed.cachedAt) return null;
    if (Date.now() - parsed.cachedAt > MEDIA_SEARCH_CACHE_TTL_MS) return null;
    return parsed.payload;
  } catch {
    return null;
  }
}

async function writeMediaSearchCache(key: string, payload: MediaSearchResponse): Promise<void> {
  try {
    const hash = crypto.createHash("sha1").update(key).digest("hex");
    const dir = path.join(REMOTE_CACHE_DIR, "media-search");
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(
      path.join(dir, `${hash}.json`),
      JSON.stringify({ cachedAt: Date.now(), payload }),
      "utf8",
    );
  } catch {
    // Best-effort cache write
  }
}

async function readMediaPreviewCache(url: string): Promise<{ buffer: Buffer; mimeType: string } | null> {
  try {
    const hash = crypto.createHash("sha1").update(url).digest("hex");
    const base = path.join(REMOTE_CACHE_DIR, "media", hash);
    const [buffer, metaRaw] = await Promise.all([
      fs.readFile(`${base}.bin`),
      fs.readFile(`${base}.json`, "utf8"),
    ]);
    const meta = JSON.parse(metaRaw) as { mimeType?: string };
    if (buffer.byteLength === 0) return null;
    return { buffer, mimeType: meta.mimeType ?? "image/jpeg" };
  } catch {
    return null;
  }
}

async function writeMediaPreviewCache(url: string, buffer: Buffer, mimeType: string): Promise<void> {
  try {
    const hash = crypto.createHash("sha1").update(url).digest("hex");
    const dir = path.join(REMOTE_CACHE_DIR, "media");
    await fs.mkdir(dir, { recursive: true });
    const base = path.join(dir, hash);
    await Promise.all([
      fs.writeFile(`${base}.bin`, buffer),
      fs.writeFile(`${base}.json`, JSON.stringify({ mimeType, cachedAt: Date.now() }), "utf8"),
    ]);
  } catch {
    // Best-effort cache write
  }
}

async function fetchJson(
  url: string,
  opts: {
    headers?: Record<string, string>;
    timeoutMs?: number;
    fetchImpl?: typeof fetch;
  } = {},
): Promise<unknown> {
  const fetcher = opts.fetchImpl ?? fetch;
  const res = await fetcher(url, {
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "application/json",
      ...(opts.headers ?? {}),
    },
    redirect: "follow",
    signal: AbortSignal.timeout(opts.timeoutMs ?? 15_000),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw Object.assign(new Error(`HTTP ${res.status}${body ? `: ${body.slice(0, 140)}` : ""}`), {
      statusCode: res.status,
    });
  }
  const text = await res.text();
  if (!text.trim()) return [];
  return JSON.parse(text);
}

// ============================================================================
// 1. PEXELS API (Official Photos + HD/4K MP4 Stock Videos)
// ============================================================================

export async function searchPexelsMedia(opts: {
  q: string;
  mediaType: "all" | "photo" | "video";
  orientation: MediaOrientation;
  page: number;
  pageSize: number;
  apiKey: string;
  fetchImpl?: typeof fetch;
}): Promise<MediaSearchResponse> {
  const query = opts.q.trim() || "cinematic nature city";
  const headers = { Authorization: opts.apiKey };
  const orientParam = opts.orientation !== "all" ? `&orientation=${opts.orientation}` : "";
  const perPage = Math.max(4, Math.min(40, opts.pageSize));

  const fetchPhotos = async (): Promise<{ items: MediaLibraryItem[]; total: number }> => {
    const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=${perPage}&page=${opts.page}${orientParam}`;
    const data = (await fetchJson(url, { headers, fetchImpl: opts.fetchImpl })) as {
      total_results?: number;
      photos?: Array<{
        id: number;
        width?: number;
        height?: number;
        url?: string;
        photographer?: string;
        alt?: string;
        src?: { original?: string; large2x?: string; large?: string; medium?: string };
      }>;
    };
    const items: MediaLibraryItem[] = (data.photos ?? [])
      .filter((p) => Boolean(p.src?.large2x || p.src?.large || p.src?.original))
      .map((p) => {
        const dl = p.src!.large2x || p.src!.original || p.src!.large!;
        const thumb = p.src!.medium || p.src!.large || dl;
        return {
          id: `pexels_ph_${p.id}`,
          name: (p.alt && p.alt.trim()) || `${query} #${p.id}`,
          source: "pexels",
          provider: "Pexels Photos",
          mediaType: "photo",
          previewUrl: makePreviewProxyUrl(thumb),
          remoteUrl: dl,
          thumbnailRemoteUrl: thumb,
          sourceUrl: p.url,
          author: p.photographer,
          license: "Pexels License (Free Commercial)",
          width: p.width,
          height: p.height,
          tags: [query, "pexels", "photo"],
          suggestedPlacement: "background",
        };
      });
    return { items, total: data.total_results ?? items.length };
  };

  const fetchVideos = async (): Promise<{ items: MediaLibraryItem[]; total: number }> => {
    const url = `https://api.pexels.com/videos/search?query=${encodeURIComponent(query)}&per_page=${perPage}&page=${opts.page}${orientParam}`;
    const data = (await fetchJson(url, { headers, fetchImpl: opts.fetchImpl })) as {
      total_results?: number;
      videos?: Array<{
        id: number;
        width?: number;
        height?: number;
        duration?: number;
        url?: string;
        image?: string;
        user?: { name?: string };
        video_files?: Array<{
          quality?: string;
          file_type?: string;
          width?: number | null;
          height?: number | null;
          link?: string;
        }>;
      }>;
    };
    const items: MediaLibraryItem[] = [];
    for (const v of data.videos ?? []) {
      const mp4s = (v.video_files ?? []).filter(
        (f) => f.link && (!f.file_type || f.file_type.toLowerCase().includes("mp4")),
      );
      if (mp4s.length === 0) continue;
      // Prefer HD MP4 (<= 1920px wide/tall) so B-roll imports quickly and renders smoothly at 60 FPS
      const sorted = [...mp4s].sort((a, b) => {
        const sa = Math.max(a.width ?? 0, a.height ?? 0);
        const sb = Math.max(b.width ?? 0, b.height ?? 0);
        const aOk = sa > 0 && sa <= 1920 ? 1 : 0;
        const bOk = sb > 0 && sb <= 1920 ? 1 : 0;
        if (aOk !== bOk) return bOk - aOk;
        return sb - sa;
      });
      const chosen = sorted[0]!;
      const thumb = v.image || "";
      items.push({
        id: `pexels_vid_${v.id}`,
        name: `${query} Video #${v.id}`,
        source: "pexels",
        provider: "Pexels Video",
        mediaType: "video",
        previewUrl: thumb ? makePreviewProxyUrl(thumb) : "",
        remoteUrl: chosen.link!,
        thumbnailRemoteUrl: thumb || undefined,
        sourceUrl: v.url,
        author: v.user?.name,
        license: "Pexels License (Free Commercial)",
        width: chosen.width ?? v.width,
        height: chosen.height ?? v.height,
        durationSec: v.duration,
        tags: [query, "pexels", "video", "b-roll"],
        suggestedPlacement: "video",
      });
    }
    return { items, total: data.total_results ?? items.length };
  };

  if (opts.mediaType === "photo") {
    const r = await fetchPhotos();
    return {
      items: r.items,
      total: r.total,
      page: opts.page,
      pageSize: perPage,
      hasMore: opts.page * perPage < r.total,
    };
  }
  if (opts.mediaType === "video") {
    const r = await fetchVideos();
    return {
      items: r.items,
      total: r.total,
      page: opts.page,
      pageSize: perPage,
      hasMore: opts.page * perPage < r.total,
    };
  }

  const [ph, vd] = await Promise.all([fetchPhotos(), fetchVideos()]);
  const merged: MediaLibraryItem[] = [];
  const maxLen = Math.max(ph.items.length, vd.items.length);
  for (let i = 0; i < maxLen && merged.length < perPage; i++) {
    if (vd.items[i]) merged.push(vd.items[i]!);
    if (merged.length < perPage && ph.items[i]) merged.push(ph.items[i]!);
  }
  const total = ph.total + vd.total;
  return {
    items: merged,
    total,
    page: opts.page,
    pageSize: perPage,
    hasMore: opts.page * perPage < total,
  };
}

// ============================================================================
// 2. PIXABAY API (Official Photos + HD MP4 Stock Videos)
// ============================================================================

export async function searchPixabayMedia(opts: {
  q: string;
  mediaType: "all" | "photo" | "video";
  orientation: MediaOrientation;
  page: number;
  pageSize: number;
  apiKey: string;
  fetchImpl?: typeof fetch;
}): Promise<MediaSearchResponse> {
  const query = opts.q.trim() || "cinematic";
  const perPage = Math.max(3, Math.min(40, opts.pageSize));
  const orientParam =
    opts.orientation === "portrait"
      ? "&orientation=vertical"
      : opts.orientation === "landscape"
        ? "&orientation=horizontal"
        : "";

  const fetchPhotos = async (): Promise<{ items: MediaLibraryItem[]; total: number }> => {
    const url = `https://pixabay.com/api/?key=${encodeURIComponent(opts.apiKey)}&q=${encodeURIComponent(query)}&image_type=photo&safesearch=true&per_page=${perPage}&page=${opts.page}${orientParam}`;
    const data = (await fetchJson(url, { fetchImpl: opts.fetchImpl })) as {
      totalHits?: number;
      hits?: Array<{
        id: number;
        pageURL?: string;
        tags?: string;
        previewURL?: string;
        webformatURL?: string;
        largeImageURL?: string;
        imageWidth?: number;
        imageHeight?: number;
        user?: string;
      }>;
    };
    const items: MediaLibraryItem[] = (data.hits ?? [])
      .filter((h) => Boolean(h.largeImageURL || h.webformatURL))
      .map((h) => {
        const dl = h.largeImageURL || h.webformatURL!;
        const thumb = h.webformatURL || h.previewURL || dl;
        const tags = (h.tags ?? "")
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean);
        return {
          id: `pixabay_ph_${h.id}`,
          name: tags.slice(0, 3).join(" · ") || `${query} #${h.id}`,
          source: "pixabay",
          provider: "Pixabay Photos",
          mediaType: "photo",
          previewUrl: makePreviewProxyUrl(thumb),
          remoteUrl: dl,
          thumbnailRemoteUrl: thumb,
          sourceUrl: h.pageURL,
          author: h.user,
          license: "Pixabay Content License (Free)",
          width: h.imageWidth,
          height: h.imageHeight,
          tags: tags.length > 0 ? tags : [query, "pixabay"],
          suggestedPlacement: "background",
        };
      });
    return { items, total: data.totalHits ?? items.length };
  };

  const fetchVideos = async (): Promise<{ items: MediaLibraryItem[]; total: number }> => {
    const url = `https://pixabay.com/api/videos/?key=${encodeURIComponent(opts.apiKey)}&q=${encodeURIComponent(query)}&safesearch=true&per_page=${perPage}&page=${opts.page}`;
    const data = (await fetchJson(url, { fetchImpl: opts.fetchImpl })) as {
      totalHits?: number;
      hits?: Array<{
        id: number;
        pageURL?: string;
        tags?: string;
        duration?: number;
        user?: string;
        videos?: {
          large?: { url?: string; width?: number; height?: number; thumbnail?: string };
          medium?: { url?: string; width?: number; height?: number; thumbnail?: string };
          small?: { url?: string; width?: number; height?: number; thumbnail?: string };
        };
      }>;
    };
    const items: MediaLibraryItem[] = [];
    for (const h of data.hits ?? []) {
      const chosen =
        (h.videos?.medium?.url ? h.videos.medium : null) ??
        (h.videos?.large?.url ? h.videos.large : null) ??
        (h.videos?.small?.url ? h.videos.small : null);
      if (!chosen?.url) continue;
      const thumb = chosen.thumbnail || h.videos?.large?.thumbnail || h.videos?.small?.thumbnail || "";
      const tags = (h.tags ?? "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      items.push({
        id: `pixabay_vid_${h.id}`,
        name: tags.slice(0, 3).join(" · ") || `${query} Video #${h.id}`,
        source: "pixabay",
        provider: "Pixabay Video",
        mediaType: "video",
        previewUrl: thumb ? makePreviewProxyUrl(thumb) : "",
        remoteUrl: chosen.url,
        thumbnailRemoteUrl: thumb || undefined,
        sourceUrl: h.pageURL,
        author: h.user,
        license: "Pixabay Content License (Free)",
        width: chosen.width,
        height: chosen.height,
        durationSec: h.duration,
        tags: tags.length > 0 ? [...tags, "video"] : [query, "pixabay", "video"],
        suggestedPlacement: "video",
      });
    }
    return { items, total: data.totalHits ?? items.length };
  };

  if (opts.mediaType === "photo") {
    const r = await fetchPhotos();
    return { items: r.items, total: r.total, page: opts.page, pageSize: perPage, hasMore: opts.page * perPage < r.total };
  }
  if (opts.mediaType === "video") {
    const r = await fetchVideos();
    return { items: r.items, total: r.total, page: opts.page, pageSize: perPage, hasMore: opts.page * perPage < r.total };
  }

  const [ph, vd] = await Promise.all([fetchPhotos(), fetchVideos()]);
  const merged: MediaLibraryItem[] = [];
  const maxLen = Math.max(ph.items.length, vd.items.length);
  for (let i = 0; i < maxLen && merged.length < perPage; i++) {
    if (vd.items[i]) merged.push(vd.items[i]!);
    if (merged.length < perPage && ph.items[i]) merged.push(ph.items[i]!);
  }
  const total = ph.total + vd.total;
  return { items: merged, total, page: opts.page, pageSize: perPage, hasMore: opts.page * perPage < total };
}

// ============================================================================
// 3. WIKIPEDIA REAL FIGURES & ENCYCLOPEDIA PORTRAITS (No API Key!)
// ============================================================================

export async function searchWikipediaFigures(opts: {
  q: string;
  lang?: string;
  page: number;
  pageSize: number;
  fetchImpl?: typeof fetch;
}): Promise<MediaSearchResponse> {
  const query = opts.q.trim() || "Albert Einstein";
  const rawLang = (opts.lang ?? "es").slice(0, 2).toLowerCase();
  const lang = SUPPORTED_WIKI_LANGS.has(rawLang) ? rawLang : "en";
  const perPage = Math.max(4, Math.min(30, opts.pageSize));
  const offset = Math.max(0, (opts.page - 1) * perPage);

  const queryOneLang = async (wikiLang: string, limit: number, gsrOffset: number): Promise<{ items: MediaLibraryItem[]; hasMore: boolean }> => {
    const url =
      `https://${wikiLang}.wikipedia.org/w/api.php?action=query` +
      `&generator=search&gsrsearch=${encodeURIComponent(query)}` +
      `&gsrnamespace=0&gsrlimit=${limit}&gsroffset=${gsrOffset}` +
      `&prop=pageimages|extracts|info&piprop=original|thumbnail&pithumbsize=960` +
      `&inprop=url&exintro=1&explaintext=1&exsentences=2&exlimit=max&pilimit=max&format=json`;
    const data = (await fetchJson(url, { fetchImpl: opts.fetchImpl })) as {
      continue?: { gsroffset?: number };
      query?: {
        pages?: Record<
          string,
          {
            pageid: number;
            title: string;
            index?: number;
            fullurl?: string;
            extract?: string;
            thumbnail?: { source?: string; width?: number; height?: number };
            original?: { source?: string; width?: number; height?: number };
          }
        >;
      };
    };

    const pages = Object.values(data.query?.pages ?? {}).sort((a, b) => (a.index ?? 999) - (b.index ?? 999));
    const items: MediaLibraryItem[] = [];
    for (const p of pages) {
      const origUrl = p.original?.source;
      const thumbUrl = p.thumbnail?.source;
      // Prefer real bitmap images over flag/icon SVGs
      const chosen =
        origUrl && !/\.svg(\?|$)/i.test(origUrl)
          ? origUrl
          : thumbUrl && !/\.svg(\?|$)/i.test(thumbUrl)
            ? thumbUrl
            : null;
      if (!chosen) continue;
      const preview = thumbUrl && !/\.svg(\?|$)/i.test(thumbUrl) ? thumbUrl : chosen;
      items.push({
        id: `wiki_${wikiLang}_${p.pageid}`,
        name: p.title,
        summary: p.extract?.trim().slice(0, 220),
        source: "wikipedia",
        provider: `Wikipedia (${wikiLang.toUpperCase()})`,
        mediaType: "photo",
        previewUrl: makePreviewProxyUrl(preview),
        remoteUrl: chosen,
        thumbnailRemoteUrl: preview,
        sourceUrl: p.fullurl || `https://${wikiLang}.wikipedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, "_"))}`,
        author: "Wikipedia / Wikimedia Commons",
        license: "CC-BY-SA / Public Domain",
        width: p.original?.width ?? p.thumbnail?.width,
        height: p.original?.height ?? p.thumbnail?.height,
        lang: wikiLang,
        tags: [query, "wikipedia", wikiLang, "real-figure"],
        suggestedPlacement: "pip",
      });
    }
    return { items, hasMore: Boolean(data.continue?.gsroffset) };
  };

  const primary = await queryOneLang(lang, perPage, offset);
  let items = primary.items;
  let hasMore = primary.hasMore;

  // If non-English search returned few illustrated pages, supplement from English Wikipedia
  if (lang !== "en" && items.length < 4 && opts.page === 1) {
    try {
      const fallback = await queryOneLang("en", Math.min(12, perPage), 0);
      const seenUrls = new Set(items.map((i) => i.remoteUrl));
      for (const item of fallback.items) {
        if (!seenUrls.has(item.remoteUrl)) {
          seenUrls.add(item.remoteUrl);
          items.push(item);
        }
      }
      hasMore = hasMore || fallback.hasMore;
    } catch {
      // Ignore fallback error
    }
  }

  return {
    items,
    total: hasMore ? offset + items.length + perPage : offset + items.length,
    page: opts.page,
    pageSize: perPage,
    hasMore,
  };
}

// ============================================================================
// 4. WIKIMEDIA COMMONS REAL BITMAP PHOTOS (Archival, Historical, Public Figures)
// ============================================================================

export async function searchWikimediaRealPhotos(opts: {
  q: string;
  page: number;
  pageSize: number;
  fetchImpl?: typeof fetch;
}): Promise<MediaSearchResponse> {
  const query = opts.q.trim() || "historical portrait";
  const perPage = Math.max(4, Math.min(30, opts.pageSize));
  const offset = Math.max(0, (opts.page - 1) * perPage);
  const url =
    `https://commons.wikimedia.org/w/api.php?action=query` +
    `&generator=search&gsrnamespace=6` +
    `&gsrsearch=${encodeURIComponent(`filetype:bitmap ${query}`)}` +
    `&gsrlimit=${perPage}&gsroffset=${offset}` +
    `&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1280&format=json`;

  const data = (await fetchJson(url, { fetchImpl: opts.fetchImpl })) as {
    continue?: { gsroffset?: number };
    query?: {
      pages?: Record<
        string,
        {
          pageid: number;
          title: string;
          index?: number;
          imageinfo?: Array<{
            url?: string;
            thumburl?: string;
            descriptionurl?: string;
            width?: number;
            height?: number;
            mime?: string;
            extmetadata?: {
              Artist?: { value?: string };
              LicenseShortName?: { value?: string };
              ImageDescription?: { value?: string };
            };
          }>;
        }
      >;
    };
  };

  const pages = Object.values(data.query?.pages ?? {}).sort((a, b) => (a.index ?? 999) - (b.index ?? 999));
  const items: MediaLibraryItem[] = [];
  for (const p of pages) {
    const info = p.imageinfo?.[0];
    if (!info?.url) continue;
    const mime = (info.mime ?? "").toLowerCase();
    if (!["image/jpeg", "image/png", "image/webp"].includes(mime)) continue;
    if ((info.width ?? 0) < 240 || (info.height ?? 0) < 180) continue;
    const cleanTitle = p.title.replace(/^File:/i, "").replace(/\.[a-z0-9]+$/i, "").replace(/_/g, " ");
    const artist = stripHtmlTags(info.extmetadata?.Artist?.value).slice(0, 80) || "Wikimedia Commons";
    const license = stripHtmlTags(info.extmetadata?.LicenseShortName?.value) || "CC / Public Domain";
    const summary = stripHtmlTags(info.extmetadata?.ImageDescription?.value).slice(0, 180) || undefined;
    // Prefer 1280px thumb for huge multi-100MB archival TIFF/JPEG scans while keeping crisp HD quality
    const dlUrl = (info.width ?? 0) > 2400 && info.thumburl ? info.thumburl : info.url;
    const thumb = info.thumburl || info.url;
    items.push({
      id: `wm_photo_${p.pageid}`,
      name: cleanTitle,
      summary,
      source: "wikimedia",
      provider: "Wikimedia Commons",
      mediaType: "photo",
      previewUrl: makePreviewProxyUrl(thumb),
      remoteUrl: dlUrl,
      thumbnailRemoteUrl: thumb,
      sourceUrl: info.descriptionurl,
      author: artist,
      license,
      width: info.width,
      height: info.height,
      tags: [query, "wikimedia", "photo"],
      suggestedPlacement: "pip",
    });
  }

  const hasMore = Boolean(data.continue?.gsroffset);
  return {
    items,
    total: hasMore ? offset + items.length + perPage : offset + items.length,
    page: opts.page,
    pageSize: perPage,
    hasMore,
  };
}

// ============================================================================
// 5. FANDOM WIKIS (Characters, Anime, Games, Movies, Pop Culture — No API Key!)
// ============================================================================

export async function searchFandomWikiMedia(opts: {
  q: string;
  wiki?: string;
  page: number;
  pageSize: number;
  fetchImpl?: typeof fetch;
}): Promise<MediaSearchResponse> {
  const query = opts.q.trim() || "hero";
  const perPage = Math.max(4, Math.min(24, opts.pageSize));
  const offset = Math.max(0, (opts.page - 1) * perPage);

  const explicitSlug = sanitizeFandomSlug(opts.wiki);
  const slugsToSearch = explicitSlug
    ? [explicitSlug]
    : ["starwars", "marvel", "minecraft", "pokemon", "naruto", "onepiece"];

  const searchOneWiki = async (slug: string, limit: number, gsrOffset: number): Promise<{ items: MediaLibraryItem[]; hasMore: boolean }> => {
    const url =
      `https://${slug}.fandom.com/api.php?action=query` +
      `&generator=search&gsrsearch=${encodeURIComponent(query)}` +
      `&gsrnamespace=0&gsrlimit=${limit}&gsroffset=${gsrOffset}` +
      `&prop=pageimages|info&piprop=original|thumbnail&pithumbsize=720&inprop=url&pilimit=max&format=json`;
    const data = (await fetchJson(url, { timeoutMs: 12_000, fetchImpl: opts.fetchImpl })) as {
      continue?: { gsroffset?: number };
      query?: {
        pages?: Record<
          string,
          {
            pageid: number;
            title: string;
            index?: number;
            fullurl?: string;
            original?: { source?: string; width?: number; height?: number };
            thumbnail?: { source?: string; width?: number; height?: number };
          }
        >;
      };
    };

    const pages = Object.values(data.query?.pages ?? {}).sort((a, b) => (a.index ?? 999) - (b.index ?? 999));
    const items: MediaLibraryItem[] = [];
    for (const p of pages) {
      const orig = p.original?.source;
      const thumb = p.thumbnail?.source;
      const chosen = orig || thumb;
      if (!chosen || /\.svg(\?|$)/i.test(chosen)) continue;
      items.push({
        id: `fandom_${slug}_${p.pageid}`,
        name: p.title,
        source: "fandom",
        provider: `Fandom (${slug})`,
        mediaType: "photo",
        previewUrl: makePreviewProxyUrl(thumb || chosen),
        remoteUrl: chosen,
        thumbnailRemoteUrl: thumb || chosen,
        sourceUrl: p.fullurl || `https://${slug}.fandom.com/wiki/${encodeURIComponent(p.title.replace(/ /g, "_"))}`,
        author: `${slug}.fandom.com`,
        license: "CC-BY-SA (Fandom Wiki)",
        width: p.original?.width ?? p.thumbnail?.width,
        height: p.original?.height ?? p.thumbnail?.height,
        wiki: slug,
        tags: [query, "fandom", slug],
        suggestedPlacement: "sprite",
      });
    }
    return { items, hasMore: Boolean(data.continue?.gsroffset) };
  };

  if (explicitSlug) {
    const res = await searchOneWiki(explicitSlug, perPage, offset);
    return {
      items: res.items,
      total: res.hasMore ? offset + res.items.length + perPage : offset + res.items.length,
      page: opts.page,
      pageSize: perPage,
      hasMore: res.hasMore,
    };
  }

  // Multi-wiki fan-out when user didn't lock a specific Fandom subdomain
  const settled = await Promise.allSettled(slugsToSearch.map((s) => searchOneWiki(s, 5, offset)));
  const merged: MediaLibraryItem[] = [];
  let anyMore = false;
  for (const r of settled) {
    if (r.status === "fulfilled") {
      merged.push(...r.value.items);
      if (r.value.hasMore) anyMore = true;
    }
  }
  return {
    items: merged.slice(0, perPage),
    total: anyMore ? offset + merged.length + perPage : offset + merged.length,
    page: opts.page,
    pageSize: perPage,
    hasMore: anyMore,
  };
}

// ============================================================================
// 6. SAFEBOORU (Strict SFW Anime / Gaming / Illustration Image Board — No Key!)
// ============================================================================

export async function searchSafebooruMedia(opts: {
  q: string;
  page: number;
  pageSize: number;
  fetchImpl?: typeof fetch;
}): Promise<MediaSearchResponse> {
  const perPage = Math.max(4, Math.min(40, opts.pageSize));
  const pid = Math.max(0, opts.page - 1);
  const rawQ = opts.q.trim().toLowerCase();

  const fetchPosts = async (tagsStr: string): Promise<Array<Record<string, unknown>>> => {
    const url = `https://safebooru.org/index.php?page=dapi&s=post&q=index&json=1&limit=${perPage}&pid=${pid}&tags=${encodeURIComponent(tagsStr)}`;
    const data = await fetchJson(url, { fetchImpl: opts.fetchImpl });
    return Array.isArray(data) ? (data as Array<Record<string, unknown>>) : [];
  };

  let posts: Array<Record<string, unknown>> = [];
  if (!rawQ) {
    posts = await fetchPosts("scenery");
  } else if (rawQ.includes(" ") && !rawQ.includes("_")) {
    // Try underscore compound tag first (e.g. "darth vader" -> "darth_vader"), then space-separated tags
    const joined = rawQ.replace(/\s+/g, "_");
    posts = await fetchPosts(joined);
    if (posts.length === 0) {
      posts = await fetchPosts(rawQ);
    }
  } else {
    posts = await fetchPosts(rawQ);
  }

  const items: MediaLibraryItem[] = [];
  for (const post of posts) {
    const rating = String(post.rating ?? "safe").toLowerCase();
    if (rating !== "safe" && rating !== "general" && rating !== "s" && rating !== "g") continue;
    const fileUrl = typeof post.file_url === "string" ? post.file_url : "";
    const sampleUrl = typeof post.sample_url === "string" && post.sample_url ? post.sample_url : fileUrl;
    const previewUrl = typeof post.preview_url === "string" && post.preview_url ? post.preview_url : sampleUrl;
    if (!sampleUrl || /\.(mp4|webm|zip)$/i.test(sampleUrl)) continue;
    const id = String(post.id ?? stableMediaId("sb", sampleUrl));
    const tags = String(post.tags ?? "")
      .split(/\s+/)
      .filter(Boolean);
    const title = tags.slice(0, 4).map((t) => t.replace(/_/g, " ")).join(", ") || `Safebooru #${id}`;
    items.push({
      id: `safebooru_${id}`,
      name: title,
      source: "safebooru",
      provider: "Safebooru (SFW)",
      mediaType: "photo",
      previewUrl: makePreviewProxyUrl(previewUrl),
      remoteUrl: sampleUrl,
      thumbnailRemoteUrl: previewUrl,
      sourceUrl: `https://safebooru.org/index.php?page=post&s=view&id=${encodeURIComponent(id)}`,
      author: typeof post.owner === "string" && post.owner ? post.owner : "Safebooru",
      license: "Reference / Fan Art (Check Source)",
      width: Number(post.width) || undefined,
      height: Number(post.height) || undefined,
      tags: tags.slice(0, 12),
      suggestedPlacement: "sprite",
    });
  }

  return {
    items,
    total: items.length === perPage ? (opts.page + 1) * perPage : pid * perPage + items.length,
    page: opts.page,
    pageSize: perPage,
    hasMore: items.length >= perPage,
  };
}

// ============================================================================
// 7. WALLHAVEN SFW IMAGE BOARD (HD Scenery, Real Photography & Anime — No Key!)
// ============================================================================

export async function searchWallhavenMedia(opts: {
  q: string;
  boardCategory?: "all" | "general" | "anime" | "people";
  orientation: MediaOrientation;
  page: number;
  pageSize: number;
  apiKey?: string;
  fetchImpl?: typeof fetch;
}): Promise<MediaSearchResponse> {
  const query = opts.q.trim() || "cyberpunk city";
  const catMask =
    opts.boardCategory === "general"
      ? "100"
      : opts.boardCategory === "anime"
        ? "010"
        : opts.boardCategory === "people"
          ? "001"
          : "111";
  const ratioParam =
    opts.orientation === "portrait"
      ? "&ratios=portrait"
      : opts.orientation === "landscape"
        ? "&ratios=landscape"
        : "";
  const keyParam = opts.apiKey ? `&apikey=${encodeURIComponent(opts.apiKey)}` : "";
  // STRICTLY purity=100 (SFW ONLY)
  const url = `https://wallhaven.cc/api/v1/search?q=${encodeURIComponent(query)}&categories=${catMask}&purity=100${ratioParam}&page=${opts.page}${keyParam}`;

  const data = (await fetchJson(url, { fetchImpl: opts.fetchImpl })) as {
    meta?: { current_page?: number; last_page?: number; total?: number };
    data?: Array<{
      id: string;
      url?: string;
      purity?: string;
      category?: string;
      dimension_x?: number;
      dimension_y?: number;
      path?: string;
      thumbs?: { large?: string; original?: string; small?: string };
    }>;
  };

  const items: MediaLibraryItem[] = (data.data ?? [])
    .filter((d) => d.path && (!d.purity || d.purity === "sfw"))
    .slice(0, opts.pageSize)
    .map((d) => {
      const thumb = d.thumbs?.large || d.thumbs?.small || d.path!;
      return {
        id: `wallhaven_${d.id}`,
        name: `${query} (${d.category || "hd"} · ${d.dimension_x ?? ""}×${d.dimension_y ?? ""})`,
        source: "wallhaven",
        provider: "Wallhaven (SFW)",
        mediaType: "photo",
        previewUrl: makePreviewProxyUrl(thumb),
        remoteUrl: d.path!,
        thumbnailRemoteUrl: thumb,
        sourceUrl: d.url,
        author: "Wallhaven Community",
        license: "Wallhaven Reference (Check Source)",
        width: d.dimension_x,
        height: d.dimension_y,
        tags: [query, "wallhaven", d.category || "general"],
        suggestedPlacement: "background",
      };
    });

  const total = data.meta?.total ?? items.length;
  const hasMore = (data.meta?.current_page ?? opts.page) < (data.meta?.last_page ?? opts.page);
  return {
    items,
    total,
    page: opts.page,
    pageSize: opts.pageSize,
    hasMore,
  };
}

// ============================================================================
// SSRF-SAFE MEDIA PREVIEW PROXY & FULL-RES PHOTO/VIDEO DOWNLOADER
// ============================================================================

export async function fetchRemoteMediaBytes(opts: {
  url: string;
  expectKind: "preview" | "photo" | "video";
  useCache?: boolean;
}): Promise<{ buffer: Buffer; filename: string; mimeType: string; finalUrl: string }> {
  const parsed = await assertSafePublicRemoteUrl(opts.url);
  const urlStr = parsed.toString();

  if (opts.useCache && opts.expectKind !== "video") {
    const cached = await readMediaPreviewCache(urlStr);
    if (cached) {
      const ext = mimeToMediaExt(cached.mimeType, parsed.pathname);
      const stem = path.parse(path.basename(parsed.pathname) || `media_${Date.now()}`).name || "media";
      return { buffer: cached.buffer, filename: `${stem}${ext}`, mimeType: cached.mimeType, finalUrl: urlStr };
    }
  }

  const headers: Record<string, string> = {
    "User-Agent": USER_AGENT,
    Accept:
      opts.expectKind === "video"
        ? "video/mp4,video/webm,video/*,*/*;q=0.8"
        : "image/avif,image/webp,image/png,image/jpeg,image/*,*/*;q=0.8",
  };
  if (parsed.hostname.endsWith("safebooru.org")) {
    headers["Referer"] = "https://safebooru.org/";
  } else if (parsed.hostname.endsWith("wikia.nocookie.net") || parsed.hostname.endsWith("fandom.com")) {
    headers["Referer"] = "https://www.fandom.com/";
  } else if (parsed.hostname.endsWith("wallhaven.cc")) {
    headers["Referer"] = "https://wallhaven.cc/";
  }

  const maxBytes = opts.expectKind === "video" ? 150 * 1024 * 1024 : 20 * 1024 * 1024;
  const timeoutMs = opts.expectKind === "video" ? 90_000 : 25_000;

  const { res, finalUrl } = await safeFetchPublicUrl(urlStr, {
    headers,
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) {
    throw Object.assign(new Error(`Upstream media host returned HTTP ${res.status}`), {
      statusCode: res.status === 404 ? 404 : 502,
    });
  }

  const contentLen = Number(res.headers.get("content-length") ?? 0);
  if (contentLen > maxBytes) {
    throw Object.assign(
      new Error(`Remote media exceeds ${Math.round(maxBytes / (1024 * 1024))} MB safety limit`),
      { statusCode: 413 },
    );
  }

  const ab = await res.arrayBuffer();
  if (ab.byteLength === 0) {
    throw Object.assign(new Error("Remote media response was empty"), { statusCode: 502 });
  }
  if (ab.byteLength > maxBytes) {
    throw Object.assign(
      new Error(`Remote media exceeds ${Math.round(maxBytes / (1024 * 1024))} MB safety limit`),
      { statusCode: 413 },
    );
  }

  const rawCt = (res.headers.get("content-type") ?? "").split(";")[0]?.trim().toLowerCase() || "";
  if (rawCt.includes("text/html") || rawCt.includes("application/javascript")) {
    throw Object.assign(new Error(`Rejected non-media response (${rawCt})`), { statusCode: 415 });
  }

  const buf = Buffer.from(ab);
  const ext = mimeToMediaExt(rawCt, new URL(finalUrl).pathname, opts.expectKind === "video");
  const mimeType = resolveCanonicalMediaMime(rawCt, ext, opts.expectKind === "video");
  const rawBase = decodeURIComponent(path.basename(new URL(finalUrl).pathname) || "");
  // Handle Fandom `/revision/latest` paths cleanly by grabbing the filename segment before `/revision`
  const fandomNameMatch = new URL(finalUrl).pathname.match(/\/([^/]+\.(?:jpg|jpeg|png|webp|gif))\/revision/i);
  const cleanStem = (
    fandomNameMatch?.[1]
      ? path.parse(fandomNameMatch[1]).name
      : path.parse(rawBase).name || `media_${crypto.randomBytes(4).toString("hex")}`
  )
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .slice(0, 64) || "media";

  if (opts.useCache && opts.expectKind !== "video" && buf.byteLength <= 6 * 1024 * 1024) {
    await writeMediaPreviewCache(urlStr, buf, mimeType);
  }

  return {
    buffer: buf,
    filename: `${cleanStem}${ext}`,
    mimeType,
    finalUrl,
  };
}

function mimeToMediaExt(mime: string, urlPath: string, isVideo = false): string {
  if (isVideo || mime.includes("mp4")) return ".mp4";
  if (mime.includes("webm")) return ".webm";
  if (mime.includes("png")) return ".png";
  if (mime.includes("webp")) return ".webp";
  if (mime.includes("gif")) return ".gif";
  if (mime.includes("jpeg") || mime.includes("jpg")) return ".jpg";
  const pathExt = path.extname(urlPath.replace(/\/revision\/.*$/i, "")).toLowerCase();
  if ([".jpg", ".jpeg", ".png", ".webp", ".gif", ".mp4", ".webm"].includes(pathExt)) {
    return pathExt === ".jpeg" ? ".jpg" : pathExt;
  }
  return isVideo ? ".mp4" : ".jpg";
}

function resolveCanonicalMediaMime(rawCt: string, ext: string, isVideo: boolean): string {
  if (rawCt.startsWith("image/") || rawCt.startsWith("video/")) return rawCt;
  if (isVideo || ext === ".mp4") return "video/mp4";
  if (ext === ".webm") return "video/webm";
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  if (ext === ".gif") return "image/gif";
  return "image/jpeg";
}

export { readMediaSearchCache, writeMediaSearchCache };
