#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

function safeRun(cmd, args) {
  try {
    const isWinCmd = process.platform === "win32" && (cmd === "pnpm" || cmd === "npm" || cmd === "npx");
    const execCmd = isWinCmd ? "cmd.exe" : cmd;
    const execArgs = isWinCmd ? ["/d", "/s", "/c", cmd, ...args] : args;
    return {
      ok: true,
      out: execFileSync(execCmd, execArgs, {
        encoding: "utf8",
        timeout: 10_000,
        windowsHide: true,
        stdio: ["ignore", "pipe", "pipe"],
      }).trim(),
    };
  } catch (err) {
    return {
      ok: false,
      out: (err?.stderr || err?.message || String(err)).toString().trim(),
    };
  }
}

function discoverVaapiDevice() {
  if (process.platform !== "linux") return null;
  if (process.env.STORIA_VAAPI_DEVICE?.trim()) return process.env.STORIA_VAAPI_DEVICE.trim();
  try {
    const nodes = fs
      .readdirSync("/dev/dri")
      .filter((n) => /^renderD\d+$/.test(n))
      .sort((a, b) => Number(a.slice(7)) - Number(b.slice(7)));
    return nodes.length > 0 ? `/dev/dri/${nodes[0]}` : "/dev/dri/renderD128";
  } catch {
    return "/dev/dri/renderD128";
  }
}

function probeEncoder(codec, vaapiDevice = null) {
  const args = ["-y", "-v", "error"];
  if (codec === "h264_vaapi" && vaapiDevice) {
    args.push("-vaapi_device", vaapiDevice);
  } else if (codec === "h264_qsv" && process.platform === "linux" && vaapiDevice) {
    args.push("-init_hw_device", `vaapi=va:${vaapiDevice}`, "-init_hw_device", "qsv=qsv@va", "-filter_hw_device", "qsv");
  }
  args.push("-f", "lavfi", "-i", "color=c=black:s=256x256:d=0.05:r=30");
  if (codec === "h264_vaapi") {
    args.push("-vf", "format=nv12,hwupload", "-c:v", "h264_vaapi");
  } else if (codec === "h264_qsv" || codec.endsWith("_amf")) {
    args.push("-c:v", codec, "-pix_fmt", "nv12");
  } else {
    args.push("-c:v", codec, "-pix_fmt", "yuv420p");
  }
  args.push("-f", "null", "-");
  return safeRun("ffmpeg", args).ok;
}

const playwrightCacheRoots = [];
if (process.env.PLAYWRIGHT_BROWSERS_PATH && process.env.PLAYWRIGHT_BROWSERS_PATH !== "0") {
  playwrightCacheRoots.push(path.resolve(process.env.PLAYWRIGHT_BROWSERS_PATH));
}
if (process.platform === "win32") {
  const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local");
  playwrightCacheRoots.push(path.join(localAppData, "ms-playwright"));
} else if (process.platform === "darwin") {
  playwrightCacheRoots.push(
    path.join(os.homedir(), "Library", "Caches", "ms-playwright"),
    path.join(os.homedir(), ".cache", "ms-playwright"),
  );
} else {
  playwrightCacheRoots.push(path.join(os.homedir(), ".cache", "ms-playwright"));
}

const chromiumDirs = Array.from(
  new Set(
    playwrightCacheRoots.flatMap((root) =>
      fs.existsSync(root) ? fs.readdirSync(root).filter((d) => d.startsWith("chromium")) : [],
    ),
  ),
);

const isMac = process.platform === "darwin";
const isLinux = process.platform === "linux";
const vaapiDevice = discoverVaapiDevice();
const ffmpegRes = safeRun("ffmpeg", ["-version"]);
const hasFfmpeg = ffmpegRes.ok;

const report = {
  platform: `${os.platform()} ${os.release()} (${os.arch()})`,
  cpus: os.cpus().length,
  totalMemGb: Number((os.totalmem() / 1024 ** 3).toFixed(1)),
  node: process.version,
  pnpm: safeRun("pnpm", ["-v"]).out,
  git: safeRun("git", ["--version"]).out,
  ffmpeg: hasFfmpeg ? ffmpegRes.out.split(/\r?\n/)[0]?.trim() : ffmpegRes.out,
  vaapiDevice,
  encoders: hasFfmpeg
    ? {
        h264_nvenc: !isMac && probeEncoder("h264_nvenc"),
        hevc_nvenc: !isMac && probeEncoder("hevc_nvenc"),
        av1_nvenc: !isMac && probeEncoder("av1_nvenc"),
        h264_amf: !isMac && probeEncoder("h264_amf"),
        hevc_amf: !isMac && probeEncoder("hevc_amf"),
        av1_amf: !isMac && probeEncoder("av1_amf"),
        h264_videotoolbox: isMac && probeEncoder("h264_videotoolbox"),
        hevc_videotoolbox: isMac && probeEncoder("hevc_videotoolbox"),
        h264_qsv: !isMac && probeEncoder("h264_qsv", vaapiDevice),
        h264_vaapi: isLinux && probeEncoder("h264_vaapi", vaapiDevice),
        libx264: probeEncoder("libx264"),
        libx265: probeEncoder("libx265"),
      }
    : {
        h264_nvenc: false,
        hevc_nvenc: false,
        av1_nvenc: false,
        h264_amf: false,
        hevc_amf: false,
        av1_amf: false,
        h264_videotoolbox: false,
        hevc_videotoolbox: false,
        h264_qsv: false,
        h264_vaapi: false,
        libx264: false,
        libx265: false,
      },
  playwrightChromium: chromiumDirs,
};

console.log(JSON.stringify(report, null, 2));
