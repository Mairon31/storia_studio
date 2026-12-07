import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { atomicRenameWithRetry, buildEnrichedChildEnv, resolveDefaultLocalBinDir } from "./dataPaths.js";

const execFileAsync = promisify(execFile);

export type RecommendedVideoEncoder =
  | "h264_nvenc"
  | "h264_videotoolbox"
  | "h264_amf"
  | "h264_qsv"
  | "h264_vaapi"
  | "libx264";

export interface SystemCapabilities {
  platform: string;
  cpus: number;
  totalMemGb: number;
  nodeVersion: string;
  ffmpegVersion: string | null;
  vaapiDevice?: string | null;
  encoders: {
    h264_nvenc: boolean;
    hevc_nvenc: boolean;
    av1_nvenc: boolean;
    h264_amf: boolean;
    hevc_amf: boolean;
    av1_amf: boolean;
    h264_videotoolbox: boolean;
    hevc_videotoolbox: boolean;
    h264_vaapi: boolean;
    h264_qsv: boolean;
    libx264: boolean;
    libx265: boolean;
  };
  recommendedEncoder: RecommendedVideoEncoder;
}

let cachedCapabilities: SystemCapabilities | null = null;
let managedBinPrepended = false;

/**
 * Ensures `<modelsDir>/bin` is prepended to `process.env.PATH` so managed static binaries
 * (FFmpeg, FFprobe, cloudflared, ngrok) are immediately discoverable by all child processes.
 */
export function ensureManagedBinOnPath(binDir = resolveDefaultLocalBinDir()): void {
  if (managedBinPrepended) return;
  const resolved = path.resolve(binDir);
  const pathKey = Object.keys(process.env).find((k) => k.toLowerCase() === "path") ?? "PATH";
  const current = process.env[pathKey] ?? "";
  const sep = path.delimiter;
  const parts = current.split(sep).filter(Boolean);
  const norm = (p: string) => (process.platform === "win32" ? path.resolve(p).toLowerCase() : path.resolve(p));
  if (!parts.some((p) => norm(p) === norm(resolved))) {
    process.env[pathKey] = [resolved, ...parts].join(sep);
  }
  managedBinPrepended = true;
}

async function discoverLinuxRenderNodes(): Promise<string[]> {
  if (process.platform !== "linux") return [];
  const override = process.env.STORIA_VAAPI_DEVICE?.trim();
  const nodes: string[] = [];
  if (override) nodes.push(override);
  try {
    const entries = await fs.readdir("/dev/dri");
    const renderNodes = entries
      .filter((name) => /^renderD\d+$/.test(name))
      .sort((a, b) => Number(a.slice(7)) - Number(b.slice(7)))
      .map((name) => `/dev/dri/${name}`);
    for (const n of renderNodes) {
      if (!nodes.includes(n)) nodes.push(n);
    }
  } catch {
    // /dev/dri unavailable (container/headless without DRM)
  }
  if (nodes.length === 0) nodes.push("/dev/dri/renderD128");
  return nodes;
}

async function probeFfmpegEncoder(codec: string, vaapiDevice?: string): Promise<boolean> {
  try {
    const args: string[] = ["-y", "-v", "error"];
    const driNode = vaapiDevice || process.env.STORIA_VAAPI_DEVICE?.trim() || "/dev/dri/renderD128";
    // Hardware device options MUST precede `-i` in FFmpeg CLI
    if (codec === "h264_vaapi") {
      args.push("-vaapi_device", driNode);
    } else if (codec === "h264_qsv" && process.platform === "linux") {
      args.push("-init_hw_device", `vaapi=va:${driNode}`, "-init_hw_device", "qsv=qsv@va", "-filter_hw_device", "qsv");
    }
    args.push("-f", "lavfi", "-i", "color=c=black:s=256x256:d=0.05:r=30");
    if (codec === "h264_vaapi") {
      args.push("-vf", "format=nv12,hwupload", "-c:v", "h264_vaapi", "-qp", "21");
    } else if (codec === "h264_qsv") {
      args.push("-c:v", "h264_qsv", "-preset", "medium", "-global_quality", "21", "-pix_fmt", "nv12");
    } else if (codec === "h264_amf" || codec === "hevc_amf" || codec === "av1_amf") {
      args.push("-c:v", codec, "-usage", "transcoding", "-quality", "balanced", "-pix_fmt", "nv12");
    } else if (codec === "h264_nvenc" || codec === "hevc_nvenc" || codec === "av1_nvenc") {
      args.push("-c:v", codec, "-preset", "p4", "-rc", "vbr", "-cq", "21", "-b:v", "0", "-spatial-aq", "1", "-pix_fmt", "yuv420p");
    } else if (codec === "h264_videotoolbox" || codec === "hevc_videotoolbox") {
      args.push("-c:v", codec);
      if (process.arch === "arm64") {
        args.push("-q:v", "60");
      } else {
        args.push("-b:v", "2000k");
      }
      args.push("-pix_fmt", "yuv420p");
    } else {
      args.push("-c:v", codec, "-pix_fmt", "yuv420p");
    }
    args.push("-f", "null", "-");
    await execFileAsync("ffmpeg", args, { timeout: 10_000, windowsHide: true, env: buildEnrichedChildEnv() });
    return true;
  } catch {
    return false;
  }
}

export async function getSystemCapabilities(forceRefresh = false): Promise<SystemCapabilities> {
  ensureManagedBinOnPath();
  if (cachedCapabilities && !forceRefresh) return cachedCapabilities;

  let ffmpegVersion: string | null = null;
  try {
    const { stdout } = await execFileAsync("ffmpeg", ["-version"], {
      timeout: 5_000,
      windowsHide: true,
      env: buildEnrichedChildEnv(),
    });
    ffmpegVersion = stdout.split(/\r?\n/)[0]?.trim() ?? null;
  } catch {
    ffmpegVersion = null;
  }

  const isMac = process.platform === "darwin";
  const isLinux = process.platform === "linux";

  let h264Nvenc = false;
  let hevcNvenc = false;
  let av1Nvenc = false;
  let h264Amf = false;
  let hevcAmf = false;
  let av1Amf = false;
  let h264VideoToolbox = false;
  let hevcVideoToolbox = false;
  let h264Vaapi = false;
  let h264Qsv = false;
  let libx264 = false;
  let libx265 = false;
  let vaapiDevice: string | null = null;

  if (ffmpegVersion) {
    // Run hardware probes sequentially per vendor to avoid hitting concurrent NVENC/AMF session limits
    const probeNvenc = async () => {
      if (isMac) return;
      h264Nvenc = await probeFfmpegEncoder("h264_nvenc");
      hevcNvenc = await probeFfmpegEncoder("hevc_nvenc");
      av1Nvenc = await probeFfmpegEncoder("av1_nvenc");
    };
    const probeAmf = async () => {
      if (isMac) return;
      h264Amf = await probeFfmpegEncoder("h264_amf");
      hevcAmf = await probeFfmpegEncoder("hevc_amf");
      av1Amf = await probeFfmpegEncoder("av1_amf");
    };
    const probeVideoToolbox = async () => {
      if (!isMac) return;
      h264VideoToolbox = await probeFfmpegEncoder("h264_videotoolbox");
      hevcVideoToolbox = await probeFfmpegEncoder("hevc_videotoolbox");
    };
    const probeDriAndQsv = async () => {
      if (isLinux) {
        const nodes = await discoverLinuxRenderNodes();
        for (const node of nodes) {
          if (await probeFfmpegEncoder("h264_vaapi", node)) {
            h264Vaapi = true;
            vaapiDevice = node;
            break;
          }
        }
        for (const node of vaapiDevice ? [vaapiDevice, ...nodes.filter((n) => n !== vaapiDevice)] : nodes) {
          if (await probeFfmpegEncoder("h264_qsv", node)) {
            h264Qsv = true;
            if (!vaapiDevice) vaapiDevice = node;
            break;
          }
        }
      } else if (!isMac) {
        h264Qsv = await probeFfmpegEncoder("h264_qsv");
      }
    };
    const probeCpu = async () => {
      libx264 = await probeFfmpegEncoder("libx264");
      libx265 = await probeFfmpegEncoder("libx265");
    };

    await Promise.all([probeNvenc(), probeAmf(), probeVideoToolbox(), probeDriAndQsv(), probeCpu()]);
  }

  const recommendedEncoder: RecommendedVideoEncoder = h264Nvenc
    ? "h264_nvenc"
    : h264VideoToolbox
      ? "h264_videotoolbox"
      : h264Amf
        ? "h264_amf"
        : h264Qsv
          ? "h264_qsv"
          : h264Vaapi
            ? "h264_vaapi"
            : "libx264";

  cachedCapabilities = {
    platform: `${os.platform()} ${os.release()} (${os.arch()})`,
    cpus: os.cpus().length,
    totalMemGb: Number((os.totalmem() / 1024 ** 3).toFixed(1)),
    nodeVersion: process.version,
    ffmpegVersion,
    vaapiDevice,
    encoders: {
      h264_nvenc: h264Nvenc,
      hevc_nvenc: hevcNvenc,
      av1_nvenc: av1Nvenc,
      h264_amf: h264Amf,
      hevc_amf: hevcAmf,
      av1_amf: av1Amf,
      h264_videotoolbox: h264VideoToolbox,
      hevc_videotoolbox: hevcVideoToolbox,
      h264_vaapi: h264Vaapi,
      h264_qsv: h264Qsv,
      libx264,
      libx265,
    },
    recommendedEncoder,
  };
  return cachedCapabilities;
}

async function findBinaryRecursive(dir: string, targetNames: Set<string>, depth = 0): Promise<Map<string, string>> {
  const found = new Map<string, string>();
  if (depth > 4) return found;
  const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => []);
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      const sub = await findBinaryRecursive(full, targetNames, depth + 1);
      for (const [k, v] of sub.entries()) {
        if (!found.has(k)) found.set(k, v);
      }
    } else if (e.isFile() && targetNames.has(e.name.toLowerCase())) {
      found.set(e.name.toLowerCase(), full);
    }
  }
  return found;
}

/**
 * Downloads and installs a self-contained static FFmpeg (+ FFprobe when available) into `<modelsDir>/bin/`
 * so users on Windows, macOS, and Linux never need to manually configure system PATH for MP4 export.
 */
export async function installManagedFfmpeg(
  binDir = resolveDefaultLocalBinDir(),
): Promise<{ installed: boolean; binDir: string; ffmpegPath: string; capabilities: SystemCapabilities }> {
  const resolvedBinDir = path.resolve(binDir);
  await fs.mkdir(resolvedBinDir, { recursive: true });
  const isWin = process.platform === "win32";
  const isMac = process.platform === "darwin";
  const isArm64 = process.arch === "arm64";
  const targetFfmpeg = path.join(resolvedBinDir, isWin ? "ffmpeg.exe" : "ffmpeg");
  const targetFfprobe = path.join(resolvedBinDir, isWin ? "ffprobe.exe" : "ffprobe");

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "storia-ffmpeg-install-"));
  try {
    const installAtomically = async (src: string, dst: string, executable = false) => {
      const staged = `${dst}.tmp-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
      await fs.copyFile(src, staged);
      if (executable) await fs.chmod(staged, 0o755);
      await atomicRenameWithRetry(staged, dst);
    };

    if (isWin) {
      const winArchTag = isArm64 ? "winarm64" : "win64";
      const urls = isArm64
        ? [
            `https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-${winArchTag}-gpl.zip`,
            "https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-win64-gpl.zip",
          ]
        : ["https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-win64-gpl.zip"];
      const archivePath = path.join(tmpDir, "ffmpeg.zip");
      let lastStatus = 0;
      let downloaded = false;
      for (const url of urls) {
        const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(180_000) });
        if (res.ok) {
          await fs.writeFile(archivePath, Buffer.from(await res.arrayBuffer()));
          downloaded = true;
          break;
        }
        lastStatus = res.status;
      }
      if (!downloaded) throw new Error(`Error descargando FFmpeg para Windows (HTTP ${lastStatus})`);
      const extractDir = path.join(tmpDir, "out");
      await fs.mkdir(extractDir, { recursive: true });
      try {
        // Windows 10/11 ships native bsdtar (`tar -xf`) which unpacks .zip without PowerShell
        await execFileAsync("tar", ["-xf", archivePath, "-C", extractDir], {
          timeout: 120_000,
          windowsHide: true,
        });
      } catch {
        await execFileAsync(
          "powershell.exe",
          [
            "-NoProfile",
            "-NonInteractive",
            "-Command",
            `Expand-Archive -LiteralPath '${archivePath.replace(/'/g, "''")}' -DestinationPath '${extractDir.replace(/'/g, "''")}' -Force`,
          ],
          { timeout: 120_000, windowsHide: true },
        );
      }
      const found = await findBinaryRecursive(extractDir, new Set(["ffmpeg.exe", "ffprobe.exe"]));
      const ffSrc = found.get("ffmpeg.exe");
      if (!ffSrc) throw new Error("No se encontró ffmpeg.exe dentro del archivo descargado.");
      await installAtomically(ffSrc, targetFfmpeg, false);
      const fpSrc = found.get("ffprobe.exe");
      if (fpSrc) await installAtomically(fpSrc, targetFfprobe, false);
    } else if (isMac) {
      // On Apple Silicon (arm64), try native arm64 static builds first so Macs without Rosetta 2 work,
      // falling back cleanly to evermeet.cx universal/x64 releases.
      const dlAndUnzip = async (urls: string[], binName: string, dst: string) => {
        let lastErr: unknown;
        for (const url of urls) {
          const zipPath = path.join(tmpDir, `${binName}_${Date.now()}.zip`);
          const outDir = path.join(tmpDir, `${binName}_${Date.now()}`);
          try {
            const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(180_000) });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            await fs.writeFile(zipPath, Buffer.from(await res.arrayBuffer()));
            await fs.mkdir(outDir, { recursive: true });
            await execFileAsync("unzip", ["-o", zipPath, "-d", outDir], { timeout: 60_000 });
            const found = await findBinaryRecursive(outDir, new Set([binName]));
            const src = found.get(binName);
            if (!src) throw new Error(`No se encontró ${binName} en el paquete.`);
            await installAtomically(src, dst, true);
            const hasQuarantine = await execFileAsync("xattr", ["-p", "com.apple.quarantine", dst], {
              timeout: 2_500,
            })
              .then(() => true)
              .catch(() => false);
            if (hasQuarantine) {
              await execFileAsync("xattr", ["-d", "com.apple.quarantine", dst], { timeout: 4_000 }).catch(() => {});
            }
            return;
          } catch (err) {
            lastErr = err;
          }
        }
        throw new Error(
          `Error descargando ${binName} para macOS (${lastErr instanceof Error ? lastErr.message : String(lastErr)})`,
        );
      };
      const ffmpegUrls = isArm64
        ? [
            "https://ffmpeg.martin-riedl.de/redirect/latest/macos/arm64/release/ffmpeg.zip",
            "https://evermeet.cx/ffmpeg/getrelease/zip",
          ]
        : ["https://evermeet.cx/ffmpeg/getrelease/zip"];
      const ffprobeUrls = isArm64
        ? [
            "https://ffmpeg.martin-riedl.de/redirect/latest/macos/arm64/release/ffprobe.zip",
            "https://evermeet.cx/ffmpeg/getrelease/ffprobe/zip",
          ]
        : ["https://evermeet.cx/ffmpeg/getrelease/ffprobe/zip"];
      await dlAndUnzip(ffmpegUrls, "ffmpeg", targetFfmpeg);
      await dlAndUnzip(ffprobeUrls, "ffprobe", targetFfprobe).catch(() => {});
    } else {
      const archTag = isArm64 ? "linuxarm64" : "linux64";
      const url = `https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-${archTag}-gpl.tar.xz`;
      const archivePath = path.join(tmpDir, "ffmpeg.tar.xz");
      const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(180_000) });
      if (!res.ok) throw new Error(`Error descargando FFmpeg para Linux (HTTP ${res.status})`);
      await fs.writeFile(archivePath, Buffer.from(await res.arrayBuffer()));
      const extractDir = path.join(tmpDir, "out");
      await fs.mkdir(extractDir, { recursive: true });
      await execFileAsync("tar", ["-xJf", archivePath, "-C", extractDir], { timeout: 120_000 });
      const found = await findBinaryRecursive(extractDir, new Set(["ffmpeg", "ffprobe"]));
      const ffSrc = found.get("ffmpeg");
      if (!ffSrc) throw new Error("No se encontró ffmpeg dentro del archivo descargado.");
      await installAtomically(ffSrc, targetFfmpeg, true);
      const fpSrc = found.get("ffprobe");
      if (fpSrc) {
        await installAtomically(fpSrc, targetFfprobe, true);
      }
    }
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }

  managedBinPrepended = false;
  ensureManagedBinOnPath(resolvedBinDir);
  const capabilities = await getSystemCapabilities(true);
  if (!capabilities.ffmpegVersion) {
    throw new Error("FFmpeg fue descargado pero no pudo ejecutarse. Verifica permisos o antivirus.");
  }

  return {
    installed: true,
    binDir: resolvedBinDir,
    ffmpegPath: targetFfmpeg,
    capabilities,
  };
}
