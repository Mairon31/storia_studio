import fsSync from "node:fs";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RETRYABLE_RENAME_CODES = new Set(["EPERM", "EBUSY", "EACCES", "ENOTEMPTY"]);

/**
 * Atomically replaces `destPath` with `srcPath`, retrying transiently locked files on Windows
 * (commonly caused by Windows Defender Real-Time Protection scanning freshly written `.tmp` files)
 * and falling back to copy+remove on cross-device (`EXDEV`) moves.
 */
export async function atomicRenameWithRetry(
  srcPath: string,
  destPath: string,
  opts?: { maxRetries?: number; baseDelayMs?: number },
): Promise<void> {
  const maxRetries = opts?.maxRetries ?? 6;
  const baseDelayMs = opts?.baseDelayMs ?? 80;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      await fs.rename(srcPath, destPath);
      return;
    } catch (err) {
      const code = (err as NodeJS.ErrnoException)?.code;
      if (code === "EXDEV") {
        const st = await fs.lstat(srcPath);
        if (st.isDirectory()) {
          await fs.cp(srcPath, destPath, { recursive: true, force: true });
          await fs.rm(srcPath, { recursive: true, force: true }).catch(() => {});
        } else {
          await fs.copyFile(srcPath, destPath);
          await fs.rm(srcPath, { force: true }).catch(() => {});
        }
        return;
      }
      if (!code || !RETRYABLE_RENAME_CODES.has(code) || attempt === maxRetries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, baseDelayMs * (attempt + 1)));
    }
  }
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const REPO_RUNTIME_ROOT = path.resolve(__dirname, "../../..");

/**
 * Resolves the writable root directory for Storia Studio user data (`projects/`, `models/`).
 * - In installed Desktop Apps (Windows/macOS/Linux), the Rust Tauri launcher sets `STORIA_DATA_DIR`
 *   to the OS-native writable AppData directory so the app bundle itself can remain read-only.
 * - In local monorepo development, falls back cleanly to the repository root.
 */
export function resolveWritableDataRoot(): string {
  const override = process.env.STORIA_DATA_DIR?.trim();
  return override ? path.resolve(override) : REPO_RUNTIME_ROOT;
}

export function resolveInstallDir(): string {
  const override = process.env.STORIA_INSTALL_DIR?.trim();
  return override ? path.resolve(override) : REPO_RUNTIME_ROOT;
}

export function isDesktopAppRuntime(): boolean {
  return process.env.STORIA_DESKTOP_APP === "1" || process.env.STORIA_DESKTOP_APP === "true";
}

export function resolveDesktopBootstrapConfigPath(): string {
  const override = process.env.STORIA_BOOTSTRAP_CONFIG?.trim();
  if (override) return path.resolve(override);
  return path.join(os.homedir(), ".storia-studio", "desktop-bootstrap.json");
}

export function resolveDefaultProjectsDir(): string {
  const override = process.env.STORIA_PROJECTS_DIR?.trim();
  return override ? path.resolve(override) : path.join(resolveWritableDataRoot(), "projects");
}

export function resolveDefaultModelsRootDir(): string {
  const override = process.env.STORIA_MODELS_DIR?.trim();
  return override ? path.resolve(override) : path.join(resolveWritableDataRoot(), "models");
}

export function resolveDefaultStudioDistDir(): string {
  const override = process.env.STORIA_STUDIO_DIST?.trim();
  return override ? path.resolve(override) : path.resolve(__dirname, "../../studio/dist");
}

export function resolveDefaultConnectivityConfigPath(): string {
  const override = process.env.STORIA_CONNECTIVITY_CONFIG?.trim();
  return override
    ? path.resolve(override)
    : path.join(resolveDefaultModelsRootDir(), "config", "connectivity.json");
}

export function resolveDefaultOnboardingConfigPath(): string {
  const override = process.env.STORIA_ONBOARDING_CONFIG?.trim();
  return override
    ? path.resolve(override)
    : path.join(resolveDefaultModelsRootDir(), "config", "onboarding.json");
}

export function resolveDefaultOAuthStorePath(): string {
  const override = process.env.STORIA_OAUTH_STORE?.trim();
  return override
    ? path.resolve(override)
    : path.join(resolveDefaultModelsRootDir(), "config", "mcp-oauth.json");
}

export function resolveDefaultLibrariesConfigPath(): string {
  const override = process.env.STORIA_LIBRARIES_CONFIG?.trim();
  return override
    ? path.resolve(override)
    : path.join(resolveDefaultModelsRootDir(), "config", "libraries.json");
}

export function resolveDefaultLibraryCacheDir(): string {
  const override = process.env.STORIA_CACHE_DIR?.trim();
  return override
    ? path.resolve(override)
    : path.join(resolveDefaultModelsRootDir(), "cache", "libraries");
}

export function resolveDefaultLocalBinDir(): string {
  const override = process.env.STORIA_BIN_DIR?.trim();
  return override
    ? path.resolve(override)
    : path.join(resolveDefaultModelsRootDir(), "bin");
}

export function resolveDefaultTtsModelsDir(): string {
  const override = process.env.STORIA_TTS_MODELS_DIR?.trim();
  return override
    ? path.resolve(override)
    : path.join(resolveDefaultModelsRootDir(), "tts");
}

export function resolveDefaultUpdatesConfigPath(): string {
  const override = process.env.STORIA_UPDATES_CONFIG?.trim();
  return override
    ? path.resolve(override)
    : path.join(resolveDefaultModelsRootDir(), "config", "updates.json");
}

export function resolveDefaultUpdatesDir(): string {
  const override = process.env.STORIA_UPDATES_DIR?.trim();
  return override
    ? path.resolve(override)
    : path.join(resolveDefaultModelsRootDir(), "updates");
}

export function resolveDefaultRuntimeReleasesDir(): string {
  const override = process.env.STORIA_RUNTIME_RELEASES_DIR?.trim();
  return override
    ? path.resolve(override)
    : path.join(resolveDefaultModelsRootDir(), "runtime-releases");
}

export function resolveDefaultUserAudioDir(): string {
  const override = process.env.STORIA_USER_AUDIO_DIR?.trim();
  return override
    ? path.resolve(override)
    : path.join(resolveDefaultModelsRootDir(), "user-audio");
}

export function resolveDefaultPublisherDbPath(): string {
  const override = process.env.STORIA_PUBLISHER_DB?.trim();
  return override
    ? path.resolve(override)
    : path.join(resolveDefaultModelsRootDir(), "config", "publisher.db");
}

/**
 * Resolves a bundled helper script (`scripts/tts_local.py`, `scripts/transcribe_audio.py`)
 * across both monorepo development and packaged Desktop Apps (Windows, macOS `.app`, Linux AppImage).
 */
export function resolveBundledScriptPath(scriptName: string): string {
  const cleanName = path.basename(scriptName);
  const candidates: string[] = [];

  const envScripts = process.env.STORIA_SCRIPTS_DIR?.trim();
  if (envScripts) {
    candidates.push(path.join(path.resolve(envScripts), cleanName));
  }
  const envRuntimeRoot = process.env.STORIA_RUNTIME_ROOT?.trim();
  if (envRuntimeRoot) {
    candidates.push(path.join(path.resolve(envRuntimeRoot), "scripts", cleanName));
  }

  candidates.push(path.resolve(__dirname, "../../../scripts", cleanName));
  candidates.push(path.join(REPO_RUNTIME_ROOT, "scripts", cleanName));
  candidates.push(path.join(process.cwd(), "scripts", cleanName));

  for (const candidate of candidates) {
    try {
      if (fsSync.existsSync(candidate)) {
        return candidate;
      }
    } catch {
      // Ignore permission/stat errors and try next candidate
    }
  }
  return candidates[0] ?? path.resolve(__dirname, "../../../scripts", cleanName);
}

/**
 * Returns a child-process environment whose `PATH` is enriched with managed binaries (`models/bin`, `runtime/bin`)
 * and standard macOS Homebrew / Linux / Windows user tool directories (critical for GUI-launched desktop apps
 * where Finder / desktop launchers pass a minimal `PATH`).
 */
export type ParsedByteRange = { start: number; end: number } | "unsatisfiable" | null;

/**
 * Parses a single RFC 9110 byte range header (`bytes=start-end`, `bytes=start-`, `bytes=-suffix`).
 * Returns `"unsatisfiable"` when the server must reply HTTP 416 (`Content-Range: bytes *\/<total>`).
 */
export function parseByteRangeHeader(rangeHeader: string | undefined, total: number): ParsedByteRange {
  if (!rangeHeader) return null;
  const trimmed = rangeHeader.trim();
  const match = /^bytes=(\d*)-(\d*)$/i.exec(trimmed);
  if (!match) return null;
  const startStr = match[1] ?? "";
  const endStr = match[2] ?? "";
  if (!startStr && !endStr) return "unsatisfiable";
  if (total <= 0) return "unsatisfiable";

  if (!startStr) {
    // Suffix-byte-range: `bytes=-N` -> last N bytes
    const suffixLen = Number.parseInt(endStr, 10);
    if (!Number.isFinite(suffixLen) || suffixLen <= 0) return "unsatisfiable";
    const start = Math.max(0, total - suffixLen);
    return { start, end: total - 1 };
  }

  const start = Number.parseInt(startStr, 10);
  if (!Number.isFinite(start) || start < 0 || start >= total) return "unsatisfiable";
  const end = endStr ? Math.min(total - 1, Number.parseInt(endStr, 10)) : total - 1;
  if (!Number.isFinite(end) || end < start) return "unsatisfiable";
  return { start, end };
}

export function buildEnrichedChildEnv(
  extraEnv?: Record<string, string | undefined>,
  baseEnv: NodeJS.ProcessEnv = process.env,
): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...baseEnv };
  const pathKey = Object.keys(env).find((k) => k.toLowerCase() === "path") ?? "PATH";
  const current = env[pathKey] ?? "";
  const sep = path.delimiter;
  const existing = current.split(sep).filter(Boolean);
  const norm = (p: string) => (process.platform === "win32" ? path.resolve(p).toLowerCase() : path.resolve(p));
  const seen = new Set(existing.map(norm));

  const extraDirs: string[] = [
    resolveDefaultLocalBinDir(),
    path.join(REPO_RUNTIME_ROOT, "bin"),
  ];

  const home = os.homedir();
  if (process.platform === "win32") {
    const localAppData = process.env.LOCALAPPDATA ?? path.join(home, "AppData", "Local");
    extraDirs.push(
      "C:\\Program Files\\eSpeak NG",
      path.join(localAppData, "Microsoft", "WinGet", "Links"),
      path.join(home, "scoop", "shims"),
    );
  } else {
    extraDirs.push(
      "/opt/homebrew/bin",
      "/opt/homebrew/sbin",
      "/usr/local/bin",
      "/usr/local/sbin",
      "/opt/local/bin",
      path.join(home, ".local", "bin"),
    );
  }

  const prepended: string[] = [];
  for (const dir of extraDirs) {
    try {
      if (fsSync.existsSync(dir)) {
        const key = norm(dir);
        if (!seen.has(key)) {
          seen.add(key);
          prepended.push(path.resolve(dir));
        }
      }
    } catch {
      // Ignore inaccessible directories
    }
  }

  if (prepended.length > 0) {
    env[pathKey] = [...prepended, ...existing].join(sep);
  }

  // Force UTF-8 stdio in Python on Windows (avoids cp1252 UnicodeEncodeError on accents/emojis/CJK)
  if (!env.PYTHONUTF8) env.PYTHONUTF8 = "1";
  if (!env.PYTHONIOENCODING) env.PYTHONIOENCODING = "utf-8";
  // Prevent Hugging Face Hub symlink warnings on Windows without Developer Mode
  if (process.platform === "win32" && !env.HF_HUB_DISABLE_SYMLINKS_WARNING) {
    env.HF_HUB_DISABLE_SYMLINKS_WARNING = "1";
  }
  // Allow unsupported PyTorch audio ops on Apple Silicon MPS to fall back cleanly to CPU
  if (process.platform === "darwin" && !env.PYTORCH_ENABLE_MPS_FALLBACK) {
    env.PYTORCH_ENABLE_MPS_FALLBACK = "1";
  }

  if (extraEnv) {
    for (const [k, v] of Object.entries(extraEnv)) {
      if (v === undefined) {
        if (process.platform === "win32") {
          const lower = k.toLowerCase();
          for (const existingKey of Object.keys(env)) {
            if (existingKey.toLowerCase() === lower) {
              delete env[existingKey];
            }
          }
        } else {
          delete env[k];
        }
      } else {
        env[k] = v;
      }
    }
  }
  return env;
}
