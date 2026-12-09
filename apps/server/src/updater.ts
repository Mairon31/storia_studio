import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import zlib from "node:zlib";

const gunzipAsync = promisify(zlib.gunzip);
import {
  atomicRenameWithRetry,
  isDesktopAppRuntime,
  REPO_RUNTIME_ROOT,
  resolveDefaultRuntimeReleasesDir,
  resolveDefaultUpdatesConfigPath,
  resolveDefaultUpdatesDir,
  resolveDesktopBootstrapConfigPath,
} from "./dataPaths.js";
import { DEFAULT_LOCALE, SupportedLocale, tServer } from "./i18n.js";
import { safeFetchPublicUrl } from "./secretVault.js";

export type UpdateChannel = "stable" | "nightly";

export interface InstalledBuildInfo {
  version: string;
  channel: UpdateChannel;
  commitSha: string;
  commitShort: string;
  commitMessage: string;
  builtAt: string;
  repo: string;
  platformKey: string;
  isDesktopApp: boolean;
}

export interface RemotePlatformAsset {
  filename: string;
  url: string;
  sha256: string;
  size: number;
  kind: "runtime" | "nsis" | "msi" | "dmg" | "appimage" | "deb" | "rpm" | "launcher" | "other";
}

export interface ReleaseManifest {
  channel: UpdateChannel;
  tag: string;
  version: string;
  commitSha: string;
  commitShort: string;
  commitMessage: string;
  publishedAt: string;
  releaseUrl: string;
  notes: string;
  runtime: RemotePlatformAsset | null;
  assets: Record<string, RemotePlatformAsset>;
}

export interface UpdateConfig {
  channel: UpdateChannel;
  autoCheck: boolean;
  lastCheckedAt?: string;
}

export interface UpdateCheckResult {
  checkedAt: string;
  channel: UpdateChannel;
  updateAvailable: boolean;
  switchingChannel: boolean;
  reason: string;
  current: InstalledBuildInfo;
  remote: {
    version: string;
    tag: string;
    commitSha: string;
    commitShort: string;
    commitMessage: string;
    publishedAt: string;
    releaseUrl: string;
    notes: string;
  } | null;
  runtime: RemotePlatformAsset | null;
  asset: RemotePlatformAsset | null;
  error?: string;
}

export interface UpdateDownloadState {
  phase: "idle" | "downloading" | "verifying" | "extracting" | "ready" | "error";
  installKind?: "runtime" | "installer";
  channel?: UpdateChannel;
  filename?: string;
  localPath?: string;
  extractedRuntimeDir?: string;
  sha256?: string;
  bytesDownloaded: number;
  totalBytes: number;
  percent: number;
  error?: string;
  readyAt?: string;
}

export interface UpdateStatusPayload {
  current: InstalledBuildInfo;
  config: UpdateConfig;
  lastCheck: UpdateCheckResult | null;
  download: UpdateDownloadState;
  canAutoInstall: boolean;
}

export interface UpdateManagerOptions {
  configPath?: string;
  updatesDir?: string;
  runtimeReleasesDir?: string;
  bootstrapConfigPath?: string;
  buildInfoPath?: string;
  repo?: string;
  isDesktopApp?: boolean;
  /** Optional custom fetch implementation for unit tests. */
  fetchImpl?: (url: string, init?: RequestInit) => Promise<Response>;
}

const DEFAULT_REPO = "Mairon31/storia_studio";
const USER_AGENT = "StoriaStudio-Updater/0.2 (+https://github.com/Mairon31/storia_studio)";

export function resolvePlatformKey(platform = process.platform, arch = process.arch): string {
  if (platform === "win32") return "windows-x64";
  if (platform === "darwin") return arch === "arm64" ? "macos-arm64" : "macos-x64";
  if (platform === "linux" && arch === "arm64") return "linux-arm64";
  return "linux-x64";
}

export function compareSemver(a: string, b: string): number {
  const clean = (v: string) =>
    v
      .trim()
      .replace(/^v/i, "")
      .split("-")[0]!
      .split(".")
      .map((n) => Number.parseInt(n, 10) || 0);
  const pa = clean(a);
  const pb = clean(b);
  for (let i = 0; i < 3; i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff > 0 ? 1 : -1;
  }
  return 0;
}

function classifyAssetKind(filename: string): RemotePlatformAsset["kind"] {
  const lower = filename.toLowerCase();
  if (lower.startsWith("storia-runtime-") && lower.endsWith(".tar.gz")) return "runtime";
  if (lower.endsWith("-setup.exe") || (lower.endsWith(".exe") && !lower.includes("launcher"))) return "nsis";
  if (lower.endsWith(".msi")) return "msi";
  if (lower.endsWith(".dmg")) return "dmg";
  if (lower.endsWith(".appimage")) return "appimage";
  if (lower.endsWith(".deb")) return "deb";
  if (lower.endsWith(".rpm")) return "rpm";
  if (lower.includes("launcher")) return "launcher";
  return "other";
}

function inferPlatformForAsset(filename: string): string | null {
  const lower = filename.toLowerCase();
  if (lower.includes("launcher") || lower.startsWith("storia-runtime-")) return null;
  if (lower.endsWith(".exe") || lower.endsWith(".msi")) return "windows-x64";
  if (lower.endsWith(".dmg")) {
    if (lower.includes("aarch64") || lower.includes("arm64")) return "macos-arm64";
    if (lower.includes("x64") || lower.includes("x86_64") || lower.includes("intel")) return "macos-x64";
    return "macos-arm64";
  }
  if (lower.endsWith(".appimage") || lower.endsWith(".deb") || lower.endsWith(".rpm")) {
    if (lower.includes("aarch64") || lower.includes("arm64")) return "linux-arm64";
    return "linux-x64";
  }
  return null;
}

function assetPriority(kind: RemotePlatformAsset["kind"]): number {
  switch (kind) {
    case "nsis":
      return 100;
    case "appimage":
      return 95;
    case "dmg":
      return 90;
    case "msi":
      return 80;
    case "deb":
      return 70;
    case "rpm":
      return 60;
    default:
      return 10;
  }
}

function parseNullTermAscii(buf: Buffer, start: number, len: number): string {
  let end = start;
  const max = Math.min(buf.length, start + len);
  while (end < max && buf[end] !== 0) end++;
  return buf.subarray(start, end).toString("utf8");
}

function parseTarOctal(buf: Buffer, start: number, len: number): number {
  const raw = parseNullTermAscii(buf, start, len).trim();
  if (!raw) return 0;
  return Number.parseInt(raw, 8) || 0;
}

function parsePaxPath(paxBuf: Buffer): string | null {
  // POSIX PAX record lengths are counted in UTF-8 bytes, NOT JS UTF-16 code units.
  let idx = 0;
  while (idx < paxBuf.length) {
    const space = paxBuf.indexOf(0x20, idx);
    if (space < 0) break;
    const recLen = Number.parseInt(paxBuf.subarray(idx, space).toString("ascii"), 10);
    if (!Number.isFinite(recLen) || recLen <= 0 || idx + recLen > paxBuf.length) break;
    const record = paxBuf
      .subarray(space + 1, idx + recLen)
      .toString("utf8")
      .replace(/\n$/, "");
    if (record.startsWith("path=")) {
      return record.slice(5);
    }
    idx += recLen;
  }
  return null;
}

/**
 * Pure Node.js safe `.tar.gz` extractor (supports USTAR, PAX `x` long paths, and GNU `L` long names).
 * Rejects path traversal (`..`), absolute paths, symlinks, hardlinks, and device nodes.
 */
export async function extractTarGzSafely(gzipBuffer: Buffer, destDir: string): Promise<number> {
  const MAX_TOTAL_BYTES = 512 * 1024 * 1024;
  const tarBuf = await gunzipAsync(gzipBuffer, { maxOutputLength: MAX_TOTAL_BYTES + 16 * 1024 * 1024 });
  const resolvedDest = path.resolve(destDir);
  await fs.mkdir(resolvedDest, { recursive: true });

  let offset = 0;
  let pendingLongName: string | null = null;
  let extractedFiles = 0;
  let totalBytes = 0;

  while (offset + 512 <= tarBuf.length) {
    // Check for 512-byte zero EOF block
    let allZero = true;
    for (let i = 0; i < 512; i++) {
      if (tarBuf[offset + i] !== 0) {
        allZero = false;
        break;
      }
    }
    if (allZero) break;

    const rawName = parseNullTermAscii(tarBuf, offset, 100);
    const mode = parseTarOctal(tarBuf, offset + 100, 8);
    const size = parseTarOctal(tarBuf, offset + 124, 12);
    const typeFlag = String.fromCharCode(tarBuf[offset + 156] || 48);
    const magic = tarBuf.subarray(offset + 257, offset + 263).toString("ascii");
    // Only POSIX USTAR ("ustar\0") stores a path prefix at offset 345; GNU tar ("ustar ") uses those bytes for atime/ctime.
    const prefix = magic === "ustar\0" ? parseNullTermAscii(tarBuf, offset + 345, 155) : "";

    const dataStart = offset + 512;
    const dataEnd = dataStart + size;
    if (dataEnd > tarBuf.length) {
      throw new Error("El archivo .tar.gz de actualización está truncado o dañado.");
    }

    const paddedSize = Math.ceil(size / 512) * 512;
    offset = dataStart + paddedSize;

    // GNU LongLink ('L') or PAX extended header ('x')
    if (typeFlag === "L") {
      pendingLongName = tarBuf.subarray(dataStart, dataEnd).toString("utf8").replace(/\0+$/, "");
      continue;
    }
    if (typeFlag === "x") {
      const paxPath = parsePaxPath(tarBuf.subarray(dataStart, dataEnd));
      if (paxPath) pendingLongName = paxPath;
      continue;
    }
    if (typeFlag === "g") {
      continue;
    }

    const entryName = (pendingLongName ?? (prefix ? `${prefix}/${rawName}` : rawName))
      .replace(/\\/g, "/")
      .replace(/^\.\//, "")
      .replace(/^\/+/, "");
    pendingLongName = null;

    if (!entryName || entryName === ".") continue;

    // Reject path traversal & links
    const parts = entryName.split("/").filter(Boolean);
    if (parts.some((p) => p === ".." || p.includes("\0"))) {
      throw new Error(`Ruta insegura detectada dentro del paquete de actualización: ${entryName}`);
    }
    if (typeFlag === "1" || typeFlag === "2" || typeFlag === "3" || typeFlag === "4" || typeFlag === "6") {
      continue;
    }

    const targetPath = path.resolve(resolvedDest, ...parts);
    if (targetPath !== resolvedDest && !targetPath.startsWith(resolvedDest + path.sep)) {
      throw new Error(`Ruta fuera de destino detectada en el paquete: ${entryName}`);
    }

    if (typeFlag === "5" || entryName.endsWith("/")) {
      await fs.mkdir(targetPath, { recursive: true });
      continue;
    }

    if (typeFlag === "0" || typeFlag === "\0") {
      totalBytes += size;
      if (totalBytes > MAX_TOTAL_BYTES) {
        throw new Error("El paquete de actualización excede el límite máximo permitido.");
      }
      await fs.mkdir(path.dirname(targetPath), { recursive: true });
      await fs.writeFile(targetPath, tarBuf.subarray(dataStart, dataEnd));
      if (process.platform !== "win32" && (mode & 0o111) !== 0) {
        await fs.chmod(targetPath, (mode & 0o777) || 0o755).catch(() => {});
      }
      extractedFiles++;
    }
  }

  return extractedFiles;
}

function parseSha256SumsText(text: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    const m = line.match(/^([0-9a-fA-F]{64})\s+\*?(.+)$/);
    if (!m) continue;
    const hash = m[1]!.toLowerCase();
    const fname = path.basename(m[2]!.trim());
    if (fname) map.set(fname.toLowerCase(), hash);
  }
  return map;
}

function parseGithubApiRelease(
  raw: Record<string, unknown>,
  channel: UpdateChannel,
  repo: string,
  shaMap?: Map<string, string>,
): ReleaseManifest {
  const tag = String(raw.tag_name ?? (channel === "nightly" ? "nightly" : "v0.0.0"));
  const name = String(raw.name ?? tag);
  const body = String(raw.body ?? "");
  const publishedAt = String(raw.published_at ?? raw.created_at ?? new Date().toISOString());
  const releaseUrl = String(raw.html_url ?? `https://github.com/${repo}/releases/tag/${encodeURIComponent(tag)}`);
  const targetCommitish = String(raw.target_commitish ?? "");

  const shaMatch =
    body.match(/\b([0-9a-f]{40})\b/i) ??
    targetCommitish.match(/^([0-9a-f]{40})$/i) ??
    name.match(/\b([0-9a-f]{7,40})\b/i);
  const commitSha = shaMatch?.[1] ?? "";
  const commitShort = commitSha ? commitSha.slice(0, 7) : "";

  const versionMatch = tag.match(/v?(\d+\.\d+\.\d+)/) ?? name.match(/v?(\d+\.\d+\.\d+)/);
  const baseVer = versionMatch?.[1] ?? "0.2.5";
  const version = channel === "nightly" && commitShort ? `${baseVer}-nightly.${commitShort}` : baseVer;

  const assets: Record<string, RemotePlatformAsset> = {};
  let runtime: RemotePlatformAsset | null = null;
  const rawAssets = Array.isArray(raw.assets) ? (raw.assets as Record<string, unknown>[]) : [];
  for (const a of rawAssets) {
    const filename = String(a.name ?? "");
    const url = String(a.browser_download_url ?? "");
    const size = Number(a.size ?? 0);
    if (!filename || !url) continue;
    const digestRaw = typeof a.digest === "string" ? a.digest.replace(/^sha256:/i, "").trim().toLowerCase() : "";
    const resolvedSha =
      (digestRaw.length === 64 && /^[0-9a-f]{64}$/.test(digestRaw) ? digestRaw : "") ||
      shaMap?.get(filename.toLowerCase()) ||
      "";
    const kind = classifyAssetKind(filename);
    if (kind === "runtime") {
      runtime = { filename, url, sha256: resolvedSha, size, kind: "runtime" };
      continue;
    }
    const plat = inferPlatformForAsset(filename);
    if (!plat) continue;
    const prev = assets[plat];
    if (!prev || assetPriority(kind) > assetPriority(prev.kind)) {
      assets[plat] = { filename, url, sha256: resolvedSha, size, kind };
    }
  }

  return {
    channel,
    tag,
    version,
    commitSha,
    commitShort,
    commitMessage: body.split("\n").find((l) => l.trim().length > 0)?.trim() ?? name,
    publishedAt,
    releaseUrl,
    notes: body,
    runtime,
    assets,
  };
}

export class UpdateManager {
  readonly configPath: string;
  readonly updatesDir: string;
  readonly runtimeReleasesDir: string;
  readonly bootstrapConfigPath: string;
  private readonly buildInfoPath: string;
  private readonly repoOverride?: string;
  private readonly isDesktop: boolean;
  private readonly fetchImpl?: (url: string, init?: RequestInit) => Promise<Response>;

  private buildInfoCache: InstalledBuildInfo | null = null;
  private configCache: UpdateConfig | null = null;
  private lastCheck: UpdateCheckResult | null = null;
  private downloadState: UpdateDownloadState = {
    phase: "idle",
    bytesDownloaded: 0,
    totalBytes: 0,
    percent: 0,
  };
  private activeDownloadPromise: Promise<UpdateDownloadState> | null = null;

  constructor(options: UpdateManagerOptions = {}) {
    this.configPath = path.resolve(options.configPath ?? resolveDefaultUpdatesConfigPath());
    this.updatesDir = path.resolve(options.updatesDir ?? resolveDefaultUpdatesDir());
    this.runtimeReleasesDir = path.resolve(
      options.runtimeReleasesDir ?? resolveDefaultRuntimeReleasesDir(),
    );
    this.bootstrapConfigPath = path.resolve(
      options.bootstrapConfigPath ?? resolveDesktopBootstrapConfigPath(),
    );
    this.buildInfoPath = path.resolve(
      options.buildInfoPath ?? path.join(REPO_RUNTIME_ROOT, "build-info.json"),
    );
    this.repoOverride = options.repo;
    this.isDesktop = options.isDesktopApp ?? isDesktopAppRuntime();
    this.fetchImpl = options.fetchImpl;
  }

  private async doFetch(
    url: string,
    headers: Record<string, string> = {},
    timeoutMs = 45_000,
  ): Promise<Response> {
    const mergedHeaders = { "User-Agent": USER_AGENT, ...headers };
    if (this.fetchImpl) {
      return this.fetchImpl(url, { headers: mergedHeaders });
    }
    const { res } = await safeFetchPublicUrl(url, {
      headers: mergedHeaders,
      signal: AbortSignal.timeout(timeoutMs),
    });
    return res;
  }

  /**
   * Downloads a release asset URL; if GitHub Releases renamed spaces to dots (`.`)
   * and an older manifest encoded spaces as `%20`, retries transparently with `.` and `-`.
   */
  private async fetchAssetWithGithubSpaceFallback(url: string): Promise<Response> {
    const assetTimeoutMs = 10 * 60_000;
    const primary = await this.doFetch(url, { Accept: "application/octet-stream" }, assetTimeoutMs);
    if (primary.status !== 404 || !url.includes("%20")) {
      return primary;
    }
    for (const replacement of [".", "-"]) {
      const altUrl = url.replace(/%20/g, replacement);
      const altRes = await this.doFetch(altUrl, { Accept: "application/octet-stream" }, assetTimeoutMs);
      if (altRes.ok) return altRes;
    }
    return primary;
  }

  async getInstalledBuildInfo(): Promise<InstalledBuildInfo> {
    if (this.buildInfoCache) return { ...this.buildInfoCache };

    let version = "0.2.5";
    let channel: UpdateChannel =
      process.env.STORIA_BUILD_CHANNEL === "nightly" ? "nightly" : "stable";
    let commitSha = (process.env.STORIA_BUILD_COMMIT ?? "").trim();
    let commitShort = commitSha ? commitSha.slice(0, 7) : "";
    let commitMessage = "";
    let builtAt = "";
    let repo = (this.repoOverride ?? process.env.STORIA_UPDATE_REPO ?? DEFAULT_REPO).trim();

    try {
      const raw = await fs.readFile(this.buildInfoPath, "utf8");
      const parsed = JSON.parse(raw) as Partial<InstalledBuildInfo>;
      if (typeof parsed.version === "string" && parsed.version.trim()) version = parsed.version.trim();
      if (parsed.channel === "nightly" || parsed.channel === "stable") channel = parsed.channel;
      if (typeof parsed.commitSha === "string" && parsed.commitSha.trim()) {
        commitSha = parsed.commitSha.trim();
      }
      if (typeof parsed.commitShort === "string" && parsed.commitShort.trim()) {
        commitShort = parsed.commitShort.trim();
      }
      if (typeof parsed.commitMessage === "string") commitMessage = parsed.commitMessage.trim();
      if (typeof parsed.builtAt === "string") builtAt = parsed.builtAt.trim();
      if (typeof parsed.repo === "string" && parsed.repo.trim() && !this.repoOverride) {
        repo = parsed.repo.trim();
      }
    } catch {
      try {
        const pkgRaw = await fs.readFile(path.join(REPO_RUNTIME_ROOT, "package.json"), "utf8");
        const pkg = JSON.parse(pkgRaw) as { version?: string };
        if (pkg.version) version = pkg.version;
      } catch {
        // keep default
      }
      if (!commitSha) {
        try {
          commitSha = execFileSync("git", ["rev-parse", "HEAD"], {
            cwd: REPO_RUNTIME_ROOT,
            encoding: "utf8",
            stdio: ["ignore", "pipe", "ignore"],
            windowsHide: true,
          }).trim();
        } catch {
          // ignore if git is unavailable
        }
      }
    }

    if (!commitShort && commitSha) commitShort = commitSha.slice(0, 7);

    const info: InstalledBuildInfo = {
      version,
      channel,
      commitSha,
      commitShort: commitShort || "dev",
      commitMessage,
      builtAt,
      repo,
      platformKey: resolvePlatformKey(),
      isDesktopApp: this.isDesktop,
    };
    this.buildInfoCache = info;
    return { ...info };
  }

  async getConfig(): Promise<UpdateConfig> {
    if (this.configCache) return { ...this.configCache };
    const installed = await this.getInstalledBuildInfo();
    const defaults: UpdateConfig = {
      channel: installed.channel,
      autoCheck: true,
    };
    try {
      const raw = await fs.readFile(this.configPath, "utf8");
      const parsed = JSON.parse(raw) as Partial<UpdateConfig>;
      const merged: UpdateConfig = {
        channel:
          parsed.channel === "nightly" || parsed.channel === "stable"
            ? parsed.channel
            : defaults.channel,
        autoCheck: typeof parsed.autoCheck === "boolean" ? parsed.autoCheck : defaults.autoCheck,
        lastCheckedAt: typeof parsed.lastCheckedAt === "string" ? parsed.lastCheckedAt : undefined,
      };
      this.configCache = merged;
      return { ...merged };
    } catch {
      this.configCache = defaults;
      return { ...defaults };
    }
  }

  async updateConfig(patch: Partial<Pick<UpdateConfig, "channel" | "autoCheck">>): Promise<UpdateConfig> {
    const cur = await this.getConfig();
    const next: UpdateConfig = {
      ...cur,
      ...(patch.channel === "stable" || patch.channel === "nightly" ? { channel: patch.channel } : {}),
      ...(typeof patch.autoCheck === "boolean" ? { autoCheck: patch.autoCheck } : {}),
    };
    this.configCache = next;
    await fs.mkdir(path.dirname(this.configPath), { recursive: true });
    await fs.writeFile(this.configPath, JSON.stringify(next, null, 2) + "\n", "utf8");
    return { ...next };
  }

  private async fetchManifestForChannel(
    repo: string,
    channel: UpdateChannel,
    locale: SupportedLocale = DEFAULT_LOCALE,
  ): Promise<ReleaseManifest> {
    const manifestUrl =
      channel === "nightly"
        ? `https://github.com/${repo}/releases/download/nightly/latest-nightly.json`
        : `https://github.com/${repo}/releases/latest/download/latest-stable.json`;

    try {
      const res = await this.doFetch(manifestUrl, { Accept: "application/json" });
      if (res.ok) {
        const json = (await res.json()) as Partial<ReleaseManifest>;
        if (json && typeof json.version === "string" && json.assets && typeof json.assets === "object") {
          const runtimeRaw = json.runtime && typeof json.runtime === "object" ? (json.runtime as RemotePlatformAsset) : null;
          return {
            channel,
            tag: String(json.tag ?? (channel === "nightly" ? "nightly" : `v${json.version}`)),
            version: json.version,
            commitSha: String(json.commitSha ?? ""),
            commitShort: String(json.commitShort ?? (json.commitSha ? String(json.commitSha).slice(0, 7) : "")),
            commitMessage: String(json.commitMessage ?? ""),
            publishedAt: String(json.publishedAt ?? ""),
            releaseUrl: String(
              json.releaseUrl ??
                `https://github.com/${repo}/releases/tag/${encodeURIComponent(String(json.tag ?? channel))}`,
            ),
            notes: String(json.notes ?? ""),
            runtime: runtimeRaw && runtimeRaw.url ? runtimeRaw : null,
            assets: json.assets as Record<string, RemotePlatformAsset>,
          };
        }
      }
    } catch {
      // Fallback to GitHub Releases API below
    }

    const apiUrl =
      channel === "nightly"
        ? `https://api.github.com/repos/${repo}/releases/tags/nightly`
        : `https://api.github.com/repos/${repo}/releases/latest`;
    const apiRes = await this.doFetch(apiUrl, { Accept: "application/vnd.github+json" });
    if (!apiRes.ok) {
      if (apiRes.status === 404) {
        throw new Error(
          channel === "nightly"
            ? tServer(locale, "update_no_nightly_release")
            : tServer(locale, "update_no_stable_release"),
        );
      }
      throw new Error(tServer(locale, "update_http_error", { status: apiRes.status }));
    }
    const raw = (await apiRes.json()) as Record<string, unknown>;
    let shaMap: Map<string, string> | undefined;
    const rawAssets = Array.isArray(raw.assets) ? (raw.assets as Record<string, unknown>[]) : [];
    const sumsAsset = rawAssets.find((a) => String(a.name ?? "").toUpperCase() === "SHA256SUMS.TXT");
    const sumsUrl = sumsAsset ? String(sumsAsset.browser_download_url ?? "") : "";
    if (sumsUrl) {
      try {
        const sumsRes = await this.doFetch(sumsUrl, { Accept: "text/plain,*/*" }, 20_000);
        if (sumsRes.ok) {
          shaMap = parseSha256SumsText(await sumsRes.text());
        }
      } catch {
        // Optional checksum file lookup failed
      }
    }
    return parseGithubApiRelease(raw, channel, repo, shaMap);
  }

  async checkForUpdates(
    channelOverride?: UpdateChannel,
    locale: SupportedLocale = DEFAULT_LOCALE,
  ): Promise<UpdateCheckResult> {
    const current = await this.getInstalledBuildInfo();
    const cfg = await this.getConfig();
    const channel = channelOverride ?? cfg.channel;
    const checkedAt = new Date().toISOString();

    try {
      const manifest = await this.fetchManifestForChannel(current.repo, channel, locale);
      const asset = manifest.assets[current.platformKey] ?? null;
      const runtime = manifest.runtime ?? null;
      const switchingChannel = current.channel !== channel;

      let updateAvailable = false;
      let reason = tServer(locale, "update_up_to_date");

      if (channel === "nightly") {
        const baseCmp = compareSemver(manifest.version, current.version);
        if (switchingChannel) {
          updateAvailable = true;
          reason = tServer(locale, "update_switch_to_nightly", {
            target: manifest.commitShort || manifest.version,
          });
        } else if (baseCmp < 0) {
          updateAvailable = false;
          reason = tServer(locale, "update_newer_local_than_nightly", {
            current: current.version,
            remote: manifest.version,
          });
        } else if (manifest.commitSha && current.commitSha) {
          const remoteSha = manifest.commitSha.trim().toLowerCase();
          const localSha = current.commitSha.trim().toLowerCase();
          const sameCommit =
            remoteSha === localSha ||
            (remoteSha.length >= 7 &&
              localSha.length >= 7 &&
              (remoteSha.startsWith(localSha) || localSha.startsWith(remoteSha)));
          if (sameCommit) {
            updateAvailable = false;
            reason = tServer(locale, "update_up_to_date_nightly", {
              commit: current.commitShort,
            });
          } else {
            updateAvailable = true;
            reason = tServer(locale, "update_new_nightly_commit", {
              remote: manifest.commitShort,
              current: current.commitShort,
            });
          }
        } else if (!current.commitSha && manifest.commitSha) {
          updateAvailable = true;
          reason = tServer(locale, "update_new_nightly_available", {
            remote: manifest.commitShort,
          });
        } else if (
          !manifest.commitSha &&
          current.builtAt &&
          manifest.publishedAt &&
          Date.parse(manifest.publishedAt) > Date.parse(current.builtAt) + 60_000
        ) {
          updateAvailable = true;
          reason = tServer(locale, "update_new_nightly_published", {
            publishedAt: manifest.publishedAt,
          });
        }
      } else {
        const cmp = compareSemver(manifest.version, current.version);
        if (switchingChannel) {
          updateAvailable = true;
          reason = tServer(locale, "update_switch_to_stable", { version: manifest.version });
        } else if (cmp > 0) {
          updateAvailable = true;
          reason = tServer(locale, "update_new_stable", {
            remote: manifest.version,
            current: current.version,
          });
        } else {
          updateAvailable = false;
          reason = tServer(locale, "update_up_to_date_stable", { version: current.version });
        }
      }

      const result: UpdateCheckResult = {
        checkedAt,
        channel,
        updateAvailable,
        switchingChannel,
        reason,
        current,
        remote: {
          version: manifest.version,
          tag: manifest.tag,
          commitSha: manifest.commitSha,
          commitShort: manifest.commitShort,
          commitMessage: manifest.commitMessage,
          publishedAt: manifest.publishedAt,
          releaseUrl: manifest.releaseUrl,
          notes: manifest.notes,
        },
        runtime,
        asset,
      };

      this.lastCheck = result;
      this.configCache = { ...cfg, lastCheckedAt: checkedAt };
      await fs.mkdir(path.dirname(this.configPath), { recursive: true }).catch(() => {});
      await fs.writeFile(this.configPath, JSON.stringify(this.configCache, null, 2) + "\n", "utf8").catch(() => {});

      return result;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const result: UpdateCheckResult = {
        checkedAt,
        channel,
        updateAvailable: false,
        switchingChannel: current.channel !== channel,
        reason: msg,
        current,
        remote: null,
        runtime: null,
        asset: null,
        error: msg,
      };
      this.lastCheck = result;
      return result;
    }
  }

  private async activateRuntimeInBootstrap(extractedRuntimeDir: string): Promise<void> {
    await fs.mkdir(path.dirname(this.bootstrapConfigPath), { recursive: true });
    let existing: Record<string, unknown> = {};
    try {
      const raw = await fs.readFile(this.bootstrapConfigPath, "utf8");
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") existing = parsed as Record<string, unknown>;
    } catch {
      // Fresh bootstrap config
    }

    const bundledStamp = (process.env.STORIA_BUNDLED_RUNTIME_STAMP ?? "").trim();
    const payload: Record<string, unknown> = {
      ...existing,
      version: 1,
      updatedAt: new Date().toISOString(),
      activeRuntimeDir: path.resolve(extractedRuntimeDir),
      ...(bundledStamp ? { bundledRuntimeStamp: bundledStamp } : {}),
    };
    const tmpPath = `${this.bootstrapConfigPath}.tmp-${process.pid}-${crypto.randomBytes(6).toString("hex")}`;
    await fs.writeFile(tmpPath, JSON.stringify(payload, null, 2) + "\n", "utf8");
    await atomicRenameWithRetry(tmpPath, this.bootstrapConfigPath);
  }

  private async pruneOldRuntimeReleases(keepDir: string): Promise<void> {
    try {
      const entries = await fs.readdir(this.runtimeReleasesDir, { withFileTypes: true });
      const dirs: { fullPath: string; mtimeMs: number }[] = [];
      for (const e of entries) {
        if (!e.isDirectory()) continue;
        const fullPath = path.join(this.runtimeReleasesDir, e.name);
        if (path.resolve(fullPath) === path.resolve(keepDir)) continue;
        if (path.resolve(fullPath) === path.resolve(REPO_RUNTIME_ROOT)) continue;
        const st = await fs.stat(fullPath).catch(() => null);
        if (st) dirs.push({ fullPath, mtimeMs: st.mtimeMs });
      }
      // Keep the most recent previous runtime for rollback, delete older ones
      dirs.sort((a, b) => b.mtimeMs - a.mtimeMs);
      for (const old of dirs.slice(1)) {
        await fs.rm(old.fullPath, { recursive: true, force: true }).catch(() => {});
      }
    } catch {
      // Best-effort cleanup
    }
  }

  async downloadUpdate(
    channelOverride?: UpdateChannel,
    locale: SupportedLocale = DEFAULT_LOCALE,
  ): Promise<UpdateDownloadState> {
    if (this.activeDownloadPromise) {
      return this.activeDownloadPromise;
    }

    const run = async (): Promise<UpdateDownloadState> => {
      const cfg = await this.getConfig();
      const targetChannel = channelOverride ?? cfg.channel;
      const check =
        this.lastCheck &&
        this.lastCheck.channel === targetChannel &&
        (this.lastCheck.runtime || this.lastCheck.asset)
          ? this.lastCheck
          : await this.checkForUpdates(targetChannel, locale);

      // Prefer internal runtime package (`storia-runtime-*.tar.gz`) for seamless in-place updates;
      // fall back to platform installer only for legacy releases without a runtime archive.
      const chosenAsset = check.runtime ?? check.asset;
      const installKind: "runtime" | "installer" = check.runtime ? "runtime" : "installer";

      if (check.error || !chosenAsset) {
        this.downloadState = {
          phase: "error",
          installKind,
          channel: targetChannel,
          bytesDownloaded: 0,
          totalBytes: 0,
          percent: 0,
          error:
            check.error ??
            tServer(locale, "update_no_package", {
              platform: check.current.platformKey,
              channel: targetChannel,
            }),
        };
        return { ...this.downloadState };
      }

      const safeName = path.basename(chosenAsset.filename).replace(/[^a-zA-Z0-9._-]/g, "-");
      await fs.mkdir(this.updatesDir, { recursive: true });
      const destPath = path.join(this.updatesDir, safeName);
      const tmpPath = `${destPath}.part`;

      this.downloadState = {
        phase: "downloading",
        installKind,
        channel: targetChannel,
        filename: safeName,
        localPath: destPath,
        bytesDownloaded: 0,
        totalBytes: chosenAsset.size || 0,
        percent: 0,
      };

      try {
        const res = await this.fetchAssetWithGithubSpaceFallback(chosenAsset.url);
        if (!res.ok) {
          throw new Error(tServer(locale, "update_download_failed", { status: res.status }));
        }

        const headerTotal = Number(res.headers.get("content-length") ?? 0);
        const totalBytes = headerTotal > 0 ? headerTotal : chosenAsset.size || 0;
        this.downloadState.totalBytes = totalBytes;

        const hasher = crypto.createHash("sha256");
        const chunks: Buffer[] = [];
        let downloaded = 0;

        if (res.body) {
          const reader = res.body.getReader();
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (value && value.byteLength > 0) {
              const buf = Buffer.from(value);
              chunks.push(buf);
              hasher.update(buf);
              downloaded += buf.byteLength;
              this.downloadState.bytesDownloaded = downloaded;
              this.downloadState.percent =
                totalBytes > 0 ? Math.min(92, Math.round((downloaded / totalBytes) * 92)) : 50;
            }
          }
        } else {
          const buf = Buffer.from(await res.arrayBuffer());
          chunks.push(buf);
          hasher.update(buf);
          downloaded = buf.byteLength;
          this.downloadState.bytesDownloaded = downloaded;
          this.downloadState.totalBytes = downloaded;
          this.downloadState.percent = 92;
        }

        this.downloadState.phase = "verifying";
        const computedSha = hasher.digest("hex").toLowerCase();
        if (chosenAsset.sha256 && chosenAsset.sha256.trim().length === 64) {
          const expected = chosenAsset.sha256.trim().toLowerCase();
          if (computedSha !== expected) {
            throw new Error(
              tServer(locale, "update_sha_failed", {
                expected: expected.slice(0, 12),
                actual: computedSha.slice(0, 12),
              }),
            );
          }
        }

        const fullBuf = Buffer.concat(chunks);
        await fs.writeFile(tmpPath, fullBuf);
        await atomicRenameWithRetry(tmpPath, destPath);

        let extractedRuntimeDir: string | undefined;
        if (installKind === "runtime") {
          this.downloadState.phase = "extracting";
          this.downloadState.percent = 96;

          const shortId =
            (check.remote?.commitShort || check.remote?.version || Date.now().toString(36)).replace(
              /[^a-zA-Z0-9._-]/g,
              "",
            );
          const releaseFolderName = `${targetChannel}-${shortId}-${Date.now().toString(36)}`;
          const stagingDir = path.join(this.runtimeReleasesDir, `${releaseFolderName}.tmp`);
          const finalDir = path.join(this.runtimeReleasesDir, releaseFolderName);

          await fs.rm(stagingDir, { recursive: true, force: true }).catch(() => {});
          try {
            await extractTarGzSafely(fullBuf, stagingDir);
            const serverEntry = path.join(stagingDir, "apps", "server", "dist", "index.js");
            const studioIndex = path.join(stagingDir, "apps", "studio", "dist", "index.html");
            await fs.access(serverEntry);
            await fs.access(studioIndex);

            await atomicRenameWithRetry(stagingDir, finalDir);
            await this.activateRuntimeInBootstrap(finalDir);
            await this.pruneOldRuntimeReleases(finalDir);
            extractedRuntimeDir = finalDir;
          } catch (extractErr) {
            await fs.rm(stagingDir, { recursive: true, force: true }).catch(() => {});
            throw extractErr;
          }
        }

        this.downloadState = {
          phase: "ready",
          installKind,
          channel: targetChannel,
          filename: safeName,
          localPath: destPath,
          extractedRuntimeDir,
          sha256: computedSha,
          bytesDownloaded: fullBuf.byteLength,
          totalBytes: fullBuf.byteLength,
          percent: 100,
          readyAt: new Date().toISOString(),
        };
        return { ...this.downloadState };
      } catch (err) {
        await fs.rm(tmpPath, { force: true }).catch(() => {});
        const msg = err instanceof Error ? err.message : String(err);
        this.downloadState = {
          phase: "error",
          installKind,
          channel: targetChannel,
          filename: safeName,
          bytesDownloaded: this.downloadState.bytesDownloaded,
          totalBytes: this.downloadState.totalBytes,
          percent: this.downloadState.percent,
          error: msg,
        };
        return { ...this.downloadState };
      }
    };

    this.activeDownloadPromise = run().finally(() => {
      this.activeDownloadPromise = null;
    });
    return this.activeDownloadPromise;
  }

  getDownloadState(): UpdateDownloadState {
    return { ...this.downloadState };
  }

  async getStatus(): Promise<UpdateStatusPayload> {
    const [current, config] = await Promise.all([this.getInstalledBuildInfo(), this.getConfig()]);
    return {
      current,
      config,
      lastCheck: this.lastCheck,
      download: this.getDownloadState(),
      canAutoInstall: current.isDesktopApp,
    };
  }
}
