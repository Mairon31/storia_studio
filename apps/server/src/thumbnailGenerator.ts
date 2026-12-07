import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { z } from "zod";
import { HexColorSchema } from "@storia/schema";
import { buildEnrichedChildEnv } from "./dataPaths.js";
import type { ExportManager } from "./exporter.js";

const execFileAsync = promisify(execFile);

export const ThumbnailRequestSchema = z.object({
  timeSec: z.number().min(0).default(0),
  aspectRatio: z.enum(["16:9", "9:16", "1:1"]).default("16:9"),
  headline: z.string().max(90).optional(),
  subheadline: z.string().max(90).optional(),
  badgeText: z.string().max(32).optional(),
  accentColor: HexColorSchema.default("#f7c8d6"),
  textColor: HexColorSchema.default("#ffffff"),
  contrastBoost: z.number().min(0.8).max(1.6).default(1.12),
  saturationBoost: z.number().min(0.8).max(1.8).default(1.15),
  vignette: z.boolean().default(true),
  borderAccent: z.boolean().default(false),
  burnSubtitles: z.boolean().default(false),
});
export type ThumbnailRequest = z.infer<typeof ThumbnailRequestSchema>;

function resolveThumbnailDims(aspectRatio: "16:9" | "9:16" | "1:1"): { width: number; height: number } {
  if (aspectRatio === "9:16") return { width: 1080, height: 1920 };
  if (aspectRatio === "1:1") return { width: 1080, height: 1080 };
  return { width: 1280, height: 720 };
}

function escapeDrawtext(raw: string): string {
  return raw
    .replace(/\\/g, "\\\\")
    .replace(/:/g, "\\:")
    .replace(/'/g, "\\'")
    .replace(/%/g, "\\%")
    .replace(/\r?\n/g, " ");
}

/**
 * Generates a high-impact PNG thumbnail / cover for YouTube (16:9), Reels/Shorts (9:16), or Square (1:1)
 * from any project timestamp, applying contrast/saturation grading, vignette, border, and crisp headline overlays.
 */
export async function generateProjectThumbnail(params: {
  exportManager: ExportManager;
  projectId: string;
  exportsDir: string;
  options: ThumbnailRequest;
}): Promise<{
  filename: string;
  filePath: string;
  downloadUrl: string;
  width: number;
  height: number;
  pngDataUrl: string;
}> {
  const { exportManager, projectId, exportsDir, options } = params;
  const { width, height } = resolveThumbnailDims(options.aspectRatio);

  const captured = await exportManager.captureFrame(projectId, {
    timeSec: options.timeSec,
    width,
    height,
    burnSubtitles: options.burnSubtitles,
  });

  await fs.mkdir(exportsDir, { recursive: true });
  const stamp = Date.now().toString(36);
  const ratioTag = options.aspectRatio.replace(":", "x");
  const filename = `thumbnail_${ratioTag}_${stamp}.png`;
  const finalPath = path.join(exportsDir, filename);

  const hasStyling =
    Boolean(options.headline?.trim()) ||
    Boolean(options.subheadline?.trim()) ||
    Boolean(options.badgeText?.trim()) ||
    Math.abs(options.contrastBoost - 1) > 0.02 ||
    Math.abs(options.saturationBoost - 1) > 0.02 ||
    options.vignette ||
    options.borderAccent;

  if (!hasStyling) {
    await fs.writeFile(finalPath, captured.pngBuffer);
    return {
      filename,
      filePath: finalPath,
      downloadUrl: `/api/projects/${encodeURIComponent(projectId)}/exports/${encodeURIComponent(filename)}`,
      width,
      height,
      pngDataUrl: captured.pngDataUrl,
    };
  }

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "storia-thumb-"));
  const rawIn = path.join(tmpDir, "in.png");
  await fs.writeFile(rawIn, captured.pngBuffer);

  try {
    const filters: string[] = [];
    if (Math.abs(options.contrastBoost - 1) > 0.02 || Math.abs(options.saturationBoost - 1) > 0.02) {
      filters.push(
        `eq=contrast=${options.contrastBoost.toFixed(2)}:saturation=${options.saturationBoost.toFixed(2)}`,
      );
    }
    if (options.vignette) {
      filters.push("vignette=PI/4.2");
    }
    if (options.borderAccent) {
      const b = Math.max(8, Math.round(Math.min(width, height) * 0.015));
      filters.push(`drawbox=x=0:y=0:w=iw:h=${b}:color=${options.accentColor}@0.95:t=fill`);
      filters.push(`drawbox=x=0:y=ih-${b}:w=iw:h=${b}:color=${options.accentColor}@0.95:t=fill`);
      filters.push(`drawbox=x=0:y=0:w=${b}:h=ih:color=${options.accentColor}@0.95:t=fill`);
      filters.push(`drawbox=x=iw-${b}:y=0:w=${b}:h=ih:color=${options.accentColor}@0.95:t=fill`);
    }

    const shortSide = Math.min(width, height);
    if (options.badgeText?.trim()) {
      const badgeFs = Math.round(shortSide * 0.044);
      const badgePad = Math.round(shortSide * 0.045);
      filters.push(
        `drawtext=text='${escapeDrawtext(options.badgeText.trim().toUpperCase())}':fontcolor=#101218:fontsize=${badgeFs}:x=${badgePad}:y=${badgePad}:box=1:boxcolor=${options.accentColor}@0.96:boxborderw=${Math.round(badgeFs * 0.35)}`,
      );
    }

    if (options.headline?.trim()) {
      const headFs = Math.round(shortSide * (options.aspectRatio === "16:9" ? 0.11 : 0.088));
      const yExpr = options.subheadline?.trim() ? `h*0.74-text_h/2` : `h*0.80-text_h/2`;
      // Soft dark lower-third scrim for guaranteed readability
      filters.push(`drawbox=x=0:y=ih*0.58:w=iw:h=ih*0.42:color=0x080a10@0.58:t=fill`);
      filters.push(
        `drawtext=text='${escapeDrawtext(options.headline.trim().toUpperCase())}':fontcolor=${options.textColor}:fontsize=${headFs}:borderw=${Math.max(4, Math.round(headFs * 0.09))}:bordercolor=#090b10:shadowcolor=black@0.75:shadowx=0:shadowy=6:x=(w-text_w)/2:y=${yExpr}`,
      );
    }

    if (options.subheadline?.trim()) {
      const subFs = Math.round(shortSide * 0.048);
      filters.push(
        `drawtext=text='${escapeDrawtext(options.subheadline.trim())}':fontcolor=${options.accentColor}:fontsize=${subFs}:borderw=3:bordercolor=#090b10:x=(w-text_w)/2:y=h*0.87-text_h/2`,
      );
    }

    await execFileAsync(
      "ffmpeg",
      ["-y", "-v", "error", "-i", rawIn, "-vf", filters.join(","), "-frames:v", "1", finalPath],
      { timeout: 25_000, windowsHide: true, env: buildEnrichedChildEnv() },
    );
    const outBuf = await fs.readFile(finalPath);
    return {
      filename,
      filePath: finalPath,
      downloadUrl: `/api/projects/${encodeURIComponent(projectId)}/exports/${encodeURIComponent(filename)}`,
      width,
      height,
      pngDataUrl: `data:image/png;base64,${outBuf.toString("base64")}`,
    };
  } catch {
    // Fallback cleanly to raw captured PNG if FFmpeg drawtext fontconfig isn't configured on host
    await fs.writeFile(finalPath, captured.pngBuffer);
    return {
      filename,
      filePath: finalPath,
      downloadUrl: `/api/projects/${encodeURIComponent(projectId)}/exports/${encodeURIComponent(filename)}`,
      width,
      height,
      pngDataUrl: captured.pngDataUrl,
    };
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}
