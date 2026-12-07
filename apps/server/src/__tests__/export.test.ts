import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createDemoProject, ExportSettingsSchema } from "@storia/schema";
import { atomicRenameWithRetry } from "../dataPaths.js";
import {
  escapeFfmpegFilterPath,
  removePathWithRetry,
  resolveCpuFallbackEncoder,
  shouldUseChromiumNoSandbox,
} from "../exporter.js";
import { buildVideoFfmpegArgs, resolveVideoEncoder } from "../ffmpegBuilder.js";
import { generateSrt, generateVtt } from "../subtitlesExport.js";
import type { SystemCapabilities } from "../system.js";

const GPU_CAPS: SystemCapabilities = {
  platform: "linux x64",
  cpus: 16,
  totalMemGb: 32,
  nodeVersion: "v22.22.1",
  ffmpegVersion: "ffmpeg version 8.0.1",
  encoders: {
    h264_nvenc: true,
    hevc_nvenc: true,
    av1_nvenc: true,
    h264_amf: false,
    hevc_amf: false,
    av1_amf: false,
    h264_videotoolbox: false,
    hevc_videotoolbox: false,
    h264_vaapi: false,
    h264_qsv: false,
    libx264: true,
    libx265: true,
  },
  recommendedEncoder: "h264_nvenc",
};

const CPU_ONLY_CAPS: SystemCapabilities = {
  ...GPU_CAPS,
  encoders: {
    h264_nvenc: false,
    hevc_nvenc: false,
    av1_nvenc: false,
    h264_amf: false,
    hevc_amf: false,
    av1_amf: false,
    h264_videotoolbox: false,
    hevc_videotoolbox: false,
    h264_vaapi: false,
    h264_qsv: false,
    libx264: true,
    libx265: true,
  },
  recommendedEncoder: "libx264",
};

describe("@storia/server — ffmpegBuilder & subtitlesExport", () => {
  it("selects NVENC on GPU systems and falls back cleanly to CPU libx264/libx265 when unavailable", () => {
    expect(resolveVideoEncoder("auto", GPU_CAPS)).toEqual({ codec: "h264_nvenc", isGpu: true });
    expect(resolveVideoEncoder("hevc_nvenc", GPU_CAPS)).toEqual({ codec: "hevc_nvenc", isGpu: true });
    expect(resolveVideoEncoder("av1_nvenc", GPU_CAPS)).toEqual({ codec: "av1_nvenc", isGpu: true });

    const autoFallback = resolveVideoEncoder("auto", CPU_ONLY_CAPS);
    expect(autoFallback.codec).toBe("libx264");
    expect(autoFallback.isGpu).toBe(false);
    expect(autoFallback.fallbackReason).toBeTruthy();

    const hevcFallback = resolveVideoEncoder("hevc_nvenc", CPU_ONLY_CAPS);
    expect(hevcFallback.codec).toBe("libx265");
    expect(hevcFallback.isGpu).toBe(false);
  });

  it("builds valid FFmpeg arguments for 4K 60fps NVENC with audio and custom bitrate", () => {
    const settings = ExportSettingsSchema.parse({
      aspectRatio: "9:16",
      resolution: "4k",
      fps: 60,
      quality: "master",
      encoder: "h264_nvenc",
      audioBitrateKbps: 320,
    });
    const spec = buildVideoFfmpegArgs({
      settings,
      caps: GPU_CAPS,
      outputMp4Path: "/tmp/out.mp4",
      audioWavPath: "/tmp/audio.wav",
    });

    expect(spec.width).toBe(2160);
    expect(spec.height).toBe(3840);
    expect(spec.codec).toBe("h264_nvenc");
    expect(spec.isGpu).toBe(true);
    expect(spec.args).toContain("2160x3840");
    expect(spec.args).toContain("60");
    expect(spec.args).toContain("h264_nvenc");
    expect(spec.args).toContain("-cq");
    expect(spec.args).toContain("13");
    expect(spec.args).toContain("+faststart");
    expect(spec.args).toContain("320k");
  });

  it("supports custom dimensions and custom video bitrate on CPU fallback", () => {
    const settings = ExportSettingsSchema.parse({
      aspectRatio: "custom",
      resolution: "custom",
      customWidth: 1281,
      customHeight: 721,
      fps: 24,
      quality: "custom",
      videoBitrateKbps: 6000,
      encoder: "h264_nvenc",
    });
    const spec = buildVideoFfmpegArgs({
      settings,
      caps: CPU_ONLY_CAPS,
      outputMp4Path: "/tmp/custom.mp4",
    });

    expect(spec.width).toBe(1282);
    expect(spec.height).toBe(722);
    expect(spec.codec).toBe("libx264");
    expect(spec.args).toContain("6000k");
    expect(spec.args).not.toContain("-crf");
  });

  it("generates valid SRT and VTT subtitle files from a project SubtitleTrack", () => {
    const demo = createDemoProject();
    const srt = generateSrt(demo.subtitles);
    expect(srt).toContain("1\n00:00:00,300 --> 00:00:04,100");
    expect(srt).toContain("IMAGINA PODER VIAJAR AL PASADO Y CAMBIAR UN INSTANTE.");
    expect(srt).toContain("2\n00:00:04,800 --> 00:00:08,600");

    const vtt = generateVtt(demo.subtitles);
    expect(vtt.startsWith("WEBVTT\n\n")).toBe(true);
    expect(vtt).toContain("00:00:00.300 --> 00:00:04.100");
  });

  it("escapes Windows drive letters and special characters for FFmpeg filter paths", () => {
    expect(escapeFfmpegFilterPath("M:\\Documentos\\storia's [v2]\\sub,1;2.srt")).toBe(
      "M\\:/Documentos/storia\\'s \\[v2\\]/sub\\,1\\;2.srt",
    );
    expect(escapeFfmpegFilterPath("/tmp/demo/subs.ass")).toBe("/tmp/demo/subs.ass");
  });

  it("maps hardware codecs (NVENC/AMF/VideoToolbox/VAAPI/QSV) to CPU fallback codecs cleanly", () => {
    expect(resolveCpuFallbackEncoder("h264_nvenc")).toBe("libx264");
    expect(resolveCpuFallbackEncoder("h264_amf")).toBe("libx264");
    expect(resolveCpuFallbackEncoder("av1_amf")).toBe("libx264");
    expect(resolveCpuFallbackEncoder("h264_videotoolbox")).toBe("libx264");
    expect(resolveCpuFallbackEncoder("h264_vaapi")).toBe("libx264");
    expect(resolveCpuFallbackEncoder("h264_qsv")).toBe("libx264");
    expect(resolveCpuFallbackEncoder("hevc_nvenc")).toBe("libx265");
    expect(resolveCpuFallbackEncoder("hevc_amf")).toBe("libx265");
    expect(resolveCpuFallbackEncoder("hevc_amf", false)).toBe("libx264");
    expect(resolveCpuFallbackEncoder("hevc_videotoolbox")).toBe("libx265");
  });

  it("supports AMD AMF encoders, custom VAAPI render nodes, Intel Mac VideoToolbox bitrate fallback, and missing libx265", () => {
    const amdCaps: SystemCapabilities = {
      ...CPU_ONLY_CAPS,
      encoders: { ...CPU_ONLY_CAPS.encoders, h264_amf: true, hevc_amf: true, av1_amf: true },
      recommendedEncoder: "h264_amf",
    };
    expect(resolveVideoEncoder("auto", amdCaps)).toEqual({ codec: "h264_amf", isGpu: true });
    const hevcAmfSpec = buildVideoFfmpegArgs({
      settings: ExportSettingsSchema.parse({ encoder: "hevc_amf", quality: "high" }),
      caps: amdCaps,
      outputMp4Path: "/tmp/amd.mp4",
    });
    expect(hevcAmfSpec.args).toContain("hevc_amf");
    expect(hevcAmfSpec.args).toContain("nv12");
    expect(hevcAmfSpec.args).toContain("hvc1");
    expect(hevcAmfSpec.args).not.toContain("-qp_b");
    expect(hevcAmfSpec.args).toContain("scale=out_color_matrix=bt709:out_range=tv");

    const av1AmfSpec = buildVideoFfmpegArgs({
      settings: ExportSettingsSchema.parse({ encoder: "av1_amf", quality: "standard" }),
      caps: amdCaps,
      outputMp4Path: "/tmp/av1.mp4",
    });
    const qpIdx = av1AmfSpec.args.indexOf("-qp_i");
    expect(Number(av1AmfSpec.args[qpIdx + 1])).toBeGreaterThan(51);

    const vaapiCaps: SystemCapabilities = {
      ...CPU_ONLY_CAPS,
      vaapiDevice: "/dev/dri/renderD129",
      encoders: { ...CPU_ONLY_CAPS.encoders, h264_vaapi: true },
      recommendedEncoder: "h264_vaapi",
    };
    const vaapiSpec = buildVideoFfmpegArgs({
      settings: ExportSettingsSchema.parse({ encoder: "h264_vaapi" }),
      caps: vaapiCaps,
      outputMp4Path: "/tmp/vaapi.mp4",
    });
    expect(vaapiSpec.args).toContain("/dev/dri/renderD129");
    expect(vaapiSpec.args).toContain("-rc_mode");

    const noX265Caps: SystemCapabilities = {
      ...CPU_ONLY_CAPS,
      encoders: { ...CPU_ONLY_CAPS.encoders, libx265: false },
    };
    expect(resolveVideoEncoder("hevc_amf", noX265Caps).codec).toBe("libx264");
  });

  it("respects STORIA_CHROMIUM_NO_SANDBOX override and retries fs.rm safely", async () => {
    const prev = process.env.STORIA_CHROMIUM_NO_SANDBOX;
    try {
      process.env.STORIA_CHROMIUM_NO_SANDBOX = "1";
      expect(shouldUseChromiumNoSandbox()).toBe(true);
      process.env.STORIA_CHROMIUM_NO_SANDBOX = "0";
      expect(shouldUseChromiumNoSandbox()).toBe(false);
    } finally {
      if (prev === undefined) delete process.env.STORIA_CHROMIUM_NO_SANDBOX;
      else process.env.STORIA_CHROMIUM_NO_SANDBOX = prev;
    }

    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "storia-rm-retry-"));
    const tmpFile = path.join(tmpDir, "partial.mp4");
    await fs.writeFile(tmpFile, "dummy");
    await removePathWithRetry(tmpFile);
    await expect(fs.access(tmpFile)).rejects.toThrow();
    await removePathWithRetry(tmpDir, { recursive: true });
    await expect(fs.access(tmpDir)).rejects.toThrow();
  });

  it("replaces files atomically with retry and keeps server sources free of AV-triggering PowerShell ExecutionPolicy Bypass", async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "storia-rename-retry-"));
    try {
      const src = path.join(tmpDir, "file.tmp");
      const dst = path.join(tmpDir, "file.json");
      await fs.writeFile(src, '{"ok":true}', "utf8");
      await atomicRenameWithRetry(src, dst);
      expect(await fs.readFile(dst, "utf8")).toBe('{"ok":true}');
      await expect(fs.access(src)).rejects.toThrow();
    } finally {
      await removePathWithRetry(tmpDir, { recursive: true });
    }

    const ttsRaw = await fs.readFile(new URL("../tts.ts", import.meta.url), "utf8");
    const ttsCodeOnly = ttsRaw.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    expect(ttsCodeOnly).not.toMatch(/ExecutionPolicy["',\s]+Bypass/i);
    expect(ttsCodeOnly).not.toMatch(/EncodedCommand/i);
  });
});
