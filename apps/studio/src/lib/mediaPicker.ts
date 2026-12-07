import { tx } from "../i18n";

export interface PickedLocalFile {
  filename: string;
  base64: string;
  mimeType?: string;
  sizeBytes: number;
}

export const AUDIO_EXTENSIONS = [
  "mp3",
  "wav",
  "m4a",
  "aac",
  "aiff",
  "aif",
  "caf",
  "ogg",
  "oga",
  "opus",
  "flac",
  "webm",
  "weba",
] as const;

export const IMAGE_EXTENSIONS = ["png", "jpg", "jpeg", "webp", "svg", "gif"] as const;
export const VIDEO_EXTENSIONS = ["mp4", "webm", "mov"] as const;
export const FONT_EXTENSIONS = ["ttf", "otf", "woff", "woff2"] as const;

export const ALL_ASSET_EXTENSIONS = [
  ...IMAGE_EXTENSIONS,
  ...VIDEO_EXTENSIONS,
  ...AUDIO_EXTENSIONS,
  ...FONT_EXTENSIONS,
] as const;

const AUDIO_EXT_SET = new Set<string>(AUDIO_EXTENSIONS);
const VIDEO_EXT_SET = new Set<string>(VIDEO_EXTENSIONS);
const FONT_EXT_SET = new Set<string>(FONT_EXTENSIONS);

const MIME_BY_EXT: Record<string, string> = {
  mp3: "audio/mpeg",
  wav: "audio/wav",
  m4a: "audio/mp4",
  aac: "audio/aac",
  aiff: "audio/aiff",
  aif: "audio/aiff",
  caf: "audio/x-caf",
  ogg: "audio/ogg",
  oga: "audio/ogg",
  opus: "audio/opus",
  flac: "audio/flac",
  weba: "audio/webm",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  svg: "image/svg+xml",
  gif: "image/gif",
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
  ttf: "font/ttf",
  otf: "font/otf",
  woff: "font/woff",
  woff2: "font/woff2",
};

export function getFileExtension(filename: string): string {
  const parts = filename.split(".");
  return parts.length > 1 ? (parts.pop() ?? "").toLowerCase() : "";
}

export function isAudioFilename(filename: string): boolean {
  return AUDIO_EXT_SET.has(getFileExtension(filename));
}

export function isVideoFilename(filename: string): boolean {
  return VIDEO_EXT_SET.has(getFileExtension(filename));
}

export function isFontFilename(filename: string): boolean {
  return FONT_EXT_SET.has(getFileExtension(filename));
}

export function inferMimeFromFilename(filename: string): string | undefined {
  return MIME_BY_EXT[getFileExtension(filename)];
}

type TauriGlobal = {
  core?: {
    invoke?: <T = unknown>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
  };
};

function getTauriInvoke(): (<T = unknown>(cmd: string, args?: Record<string, unknown>) => Promise<T>) | null {
  if (typeof window === "undefined") return null;
  const g = (window as unknown as { __TAURI__?: TauriGlobal }).__TAURI__;
  return g?.core?.invoke ?? null;
}

export async function fileToPickedLocalFile(file: File): Promise<PickedLocalFile> {
  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error(tx('No se pudo leer el archivo "{{v0}}"', { v0: file.name })));
    reader.readAsDataURL(file);
  });
  return {
    filename: file.name,
    base64,
    mimeType: file.type || inferMimeFromFilename(file.name),
    sizeBytes: file.size,
  };
}

export async function readDroppedFiles(files: FileList | File[]): Promise<PickedLocalFile[]> {
  const list = Array.from(files);
  const out: PickedLocalFile[] = [];
  for (const f of list) {
    out.push(await fileToPickedLocalFile(f));
  }
  return out;
}

/**
 * Opens a cross-platform file picker:
 * - On Desktop (macOS / Windows / Linux Tauri), invokes native `pick_media_files` (NSOpenPanel / IFileOpenDialog)
 *   so macOS WKWebView never greys out `.m4a`, `.aiff`, `.aac`, `.caf`, `.ogg`, or `.opus`.
 * - On Web browsers, falls back to an off-screen (non-`display:none`) `<input type="file">` for Safari compatibility.
 */
export async function pickLocalFiles(opts: {
  title: string;
  filterName: string;
  extensions: readonly string[];
  acceptAttr: string;
  multiple?: boolean;
}): Promise<PickedLocalFile[]> {
  const invoke = getTauriInvoke();
  if (invoke) {
    try {
      const picked = await invoke<
        { filename: string; base64: string; sizeBytes: number }[]
      >("pick_media_files", {
        title: opts.title,
        filterName: opts.filterName,
        extensions: [...opts.extensions],
        multiple: Boolean(opts.multiple),
      });
      return (picked ?? []).map((item) => ({
        filename: item.filename,
        base64: item.base64,
        mimeType: inferMimeFromFilename(item.filename),
        sizeBytes: item.sizeBytes,
      }));
    } catch (err) {
      // If native dialog isn't supported in an older desktop shell, fall back to browser file input
      const msg = err instanceof Error ? err.message : String(err);
      if (!/not found|unknown command|pick_media_files/i.test(msg)) {
        throw err;
      }
    }
  }

  return new Promise<PickedLocalFile[]>((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = opts.acceptAttr;
    input.multiple = Boolean(opts.multiple);
    // Avoid `display: none` which can silently fail to trigger on some macOS WKWebView/Safari builds
    input.style.position = "fixed";
    input.style.left = "-9999px";
    input.style.top = "0";
    input.style.width = "1px";
    input.style.height = "1px";
    input.style.opacity = "0";
    document.body.appendChild(input);

    let settled = false;
    const cleanup = () => {
      window.removeEventListener("focus", onWindowFocus);
      if (input.parentNode) input.parentNode.removeChild(input);
    };

    const onWindowFocus = () => {
      window.setTimeout(() => {
        if (!settled && (!input.files || input.files.length === 0)) {
          settled = true;
          cleanup();
          resolve([]);
        }
      }, 450);
    };

    input.onchange = async () => {
      if (settled) return;
      settled = true;
      try {
        const files = input.files ? Array.from(input.files) : [];
        const converted = await readDroppedFiles(files);
        cleanup();
        resolve(converted);
      } catch (err) {
        cleanup();
        reject(err);
      }
    };

    window.addEventListener("focus", onWindowFocus);
    input.click();
  });
}
