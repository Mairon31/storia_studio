import crypto from "node:crypto";
import { createReadStream } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import type { SQLRecord } from "node:sqlite";
import {
  BitratePreset,
  ExportArtifactRecord,
  ExportSettings,
  ExportTemplate,
  ExportTemplateSchema,
  getProjectDuration,
  Project,
  SocialAspectRatio,
  SocialPlatform,
} from "@storia/schema";
import type { ExportManager } from "../exporter.js";
import { probeMediaFile } from "../ffmpegBuilder.js";
import { PublisherDatabase } from "./db.js";

function rowToExportTemplate(row: SQLRecord): ExportTemplate {
  return {
    id: String(row.id),
    name: String(row.name),
    platform: typeof row.platform === "string" ? (row.platform as SocialPlatform) : null,
    aspectRatio: String(row.aspect_ratio) as SocialAspectRatio,
    width: Number(row.width),
    height: Number(row.height),
    fps: (Number(row.fps) === 60 ? 60 : Number(row.fps) === 24 ? 24 : 30) as 24 | 30 | 60,
    bitratePreset: String(row.bitrate_preset) as BitratePreset,
    videoBitrateKbps: Number(row.video_bitrate_kbps),
    maxrateKbps: Number(row.maxrate_kbps),
    bufsizeKbps: Number(row.bufsize_kbps),
    crf: Number(row.crf),
    audioBitrateKbps: Number(row.audio_bitrate_kbps),
    loudnessLufs: Number(row.loudness_lufs),
    burnSubtitles: Number(row.burn_subtitles ?? 1) === 1,
    maxDurationSec: row.max_duration_sec === null ? null : Number(row.max_duration_sec),
    isDefault: Number(row.is_default ?? 0) === 1,
    createdAt: typeof row.created_at === "string" ? row.created_at : undefined,
    updatedAt: typeof row.updated_at === "string" ? row.updated_at : undefined,
  };
}

function rowToArtifact(row: SQLRecord): ExportArtifactRecord {
  return {
    id: String(row.id),
    projectId: String(row.project_id),
    projectRevisionHash: String(row.project_revision_hash),
    templateId: String(row.template_id),
    filePath: String(row.file_path),
    thumbnailPath: typeof row.thumbnail_path === "string" ? row.thumbnail_path : null,
    srtPath: typeof row.srt_path === "string" ? row.srt_path : null,
    width: Number(row.width),
    height: Number(row.height),
    fps: Number(row.fps),
    durationSec: Number(row.duration_sec),
    fileSizeBytes: Number(row.file_size_bytes),
    sha256: String(row.sha256),
    exportJobId: typeof row.export_job_id === "string" ? row.export_job_id : null,
    createdAt: String(row.created_at),
  };
}

export function computeProjectRevisionHash(project: Project, templateId: string): string {
  const payload = JSON.stringify({
    id: project.id,
    updatedAt: project.updatedAt,
    canvas: project.canvas,
    animationStyle: project.animationStyle,
    sceneCount: project.scenes.length,
    duration: getProjectDuration(project),
    subtitleCount: project.subtitles?.cues?.length ?? 0,
    audioTrackCount: project.audioTracks?.length ?? 0,
    templateId,
  });
  return crypto.createHash("sha256").update(payload).digest("hex").slice(0, 24);
}

export function exportTemplateToExportSettings(template: ExportTemplate): ExportSettings {
  const resolution =
    Math.max(template.width, template.height) >= 3840
      ? "4k"
      : Math.max(template.width, template.height) >= 2560
        ? "2k"
        : "1080p";
  const quality =
    template.bitratePreset === "high"
      ? "high"
      : template.bitratePreset === "low"
        ? "draft"
        : "standard";

  return {
    aspectRatio: template.aspectRatio === "4:5" ? "custom" : template.aspectRatio,
    resolution,
    customWidth: template.width,
    customHeight: template.height,
    fps: template.fps,
    quality,
    crf: template.crf,
    videoBitrateKbps: template.videoBitrateKbps,
    encoder: "auto",
    audioBitrateKbps: template.audioBitrateKbps,
    loudnessLufs: template.loudnessLufs,
    truePeakDbtp: -1.5,
    burnSubtitles: template.burnSubtitles,
    exportSrt: true,
    concurrency: 0,
    motionBlurSamples: 1,
    shutterAngle: 180,
  };
}

export class ExportTemplateService {
  constructor(
    private readonly db: PublisherDatabase,
    private readonly exportManager: ExportManager,
  ) {}

  listTemplates(platform?: SocialPlatform): ExportTemplate[] {
    const rows = platform
      ? this.db.all(
          "SELECT * FROM export_templates WHERE platform = ? OR platform IS NULL ORDER BY is_default DESC, width ASC, bitrate_preset ASC",
          platform,
        )
      : this.db.all("SELECT * FROM export_templates ORDER BY is_default DESC, width ASC, bitrate_preset ASC");
    return rows.map(rowToExportTemplate);
  }

  getTemplate(id: string): ExportTemplate | null {
    const row = this.db.get("SELECT * FROM export_templates WHERE id = ?", id);
    return row ? rowToExportTemplate(row) : null;
  }

  resolveDefaultTemplate(platform?: SocialPlatform): ExportTemplate {
    if (platform) {
      const specific = this.db.get(
        "SELECT * FROM export_templates WHERE platform = ? ORDER BY is_default DESC LIMIT 1",
        platform,
      );
      if (specific) return rowToExportTemplate(specific);
    }
    const def = this.db.get("SELECT * FROM export_templates WHERE is_default = 1 LIMIT 1");
    if (def) return rowToExportTemplate(def);
    const anyRow = this.db.get("SELECT * FROM export_templates LIMIT 1");
    if (!anyRow) throw new Error("No export templates available");
    return rowToExportTemplate(anyRow);
  }

  upsertTemplate(input: Partial<ExportTemplate> & { name: string; width: number; height: number }): ExportTemplate {
    const bitratePreset: BitratePreset = input.bitratePreset ?? "standard";
    const presetKbps =
      bitratePreset === "high"
        ? Math.max(templatePixelsScale(input.width, input.height) * 14000, 12000)
        : bitratePreset === "low"
          ? Math.max(templatePixelsScale(input.width, input.height) * 4500, 3500)
          : Math.max(templatePixelsScale(input.width, input.height) * 8000, 6500);

    const parsed = ExportTemplateSchema.parse({
      id: input.id?.trim() || `etpl_${crypto.randomBytes(6).toString("hex")}`,
      name: input.name.trim(),
      platform: input.platform ?? null,
      aspectRatio: input.aspectRatio ?? (input.height > input.width ? "9:16" : input.width > input.height ? "16:9" : "1:1"),
      width: input.width,
      height: input.height,
      fps: input.fps ?? 30,
      bitratePreset,
      videoBitrateKbps: input.videoBitrateKbps ?? Math.round(presetKbps),
      maxrateKbps: input.maxrateKbps ?? Math.round(presetKbps * 1.25),
      bufsizeKbps: input.bufsizeKbps ?? Math.round(presetKbps * 2),
      crf: input.crf ?? (bitratePreset === "high" ? 17 : bitratePreset === "low" ? 24 : 20),
      audioBitrateKbps: input.audioBitrateKbps ?? (bitratePreset === "low" ? 128 : 192),
      loudnessLufs: input.loudnessLufs ?? -16,
      burnSubtitles: input.burnSubtitles ?? true,
      maxDurationSec: input.maxDurationSec ?? null,
      isDefault: input.isDefault ?? false,
    });

    const now = new Date().toISOString();
    this.db.transaction(() => {
      if (parsed.isDefault) {
        this.db.run("UPDATE export_templates SET is_default = 0 WHERE platform IS ?", parsed.platform);
      }
      this.db.run(
        `INSERT INTO export_templates (
          id, name, platform, aspect_ratio, width, height, fps, bitrate_preset,
          video_bitrate_kbps, maxrate_kbps, bufsize_kbps, crf, audio_bitrate_kbps,
          loudness_lufs, burn_subtitles, max_duration_sec, is_default, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          name = excluded.name,
          platform = excluded.platform,
          aspect_ratio = excluded.aspect_ratio,
          width = excluded.width,
          height = excluded.height,
          fps = excluded.fps,
          bitrate_preset = excluded.bitrate_preset,
          video_bitrate_kbps = excluded.video_bitrate_kbps,
          maxrate_kbps = excluded.maxrate_kbps,
          bufsize_kbps = excluded.bufsize_kbps,
          crf = excluded.crf,
          audio_bitrate_kbps = excluded.audio_bitrate_kbps,
          loudness_lufs = excluded.loudness_lufs,
          burn_subtitles = excluded.burn_subtitles,
          max_duration_sec = excluded.max_duration_sec,
          is_default = excluded.is_default,
          updated_at = excluded.updated_at`,
        parsed.id,
        parsed.name,
        parsed.platform,
        parsed.aspectRatio,
        parsed.width,
        parsed.height,
        parsed.fps,
        parsed.bitratePreset,
        parsed.videoBitrateKbps,
        parsed.maxrateKbps,
        parsed.bufsizeKbps,
        parsed.crf,
        parsed.audioBitrateKbps,
        parsed.loudnessLufs,
        parsed.burnSubtitles ? 1 : 0,
        parsed.maxDurationSec,
        parsed.isDefault ? 1 : 0,
        now,
        now,
      );
    });
    return this.getTemplate(parsed.id)!;
  }

  deleteTemplate(id: string): boolean {
    const row = this.getTemplate(id);
    if (!row || row.isDefault) return false;
    const ref = this.db.get("SELECT COUNT(*) AS cnt FROM export_artifacts WHERE template_id = ?", id);
    if (Number(ref?.cnt ?? 0) > 0) {
      throw Object.assign(
        new Error("Cannot delete export template because it is referenced by existing export artifacts."),
        { statusCode: 409 },
      );
    }
    return this.db.run("DELETE FROM export_templates WHERE id = ?", id).changes > 0;
  }

  listArtifactsForProject(projectId: string): ExportArtifactRecord[] {
    return this.db
      .all("SELECT * FROM export_artifacts WHERE project_id = ? ORDER BY created_at DESC", projectId)
      .map(rowToArtifact);
  }

  getArtifact(id: string): ExportArtifactRecord | null {
    const row = this.db.get("SELECT * FROM export_artifacts WHERE id = ?", id);
    return row ? rowToArtifact(row) : null;
  }

  /**
   * Returns a cached artifact matching `(projectId, revisionHash, templateId)` if already rendered,
   * reuses an up-to-date ffprobe-verified MP4 in `projects/<id>/exports/` when compatible,
   * attaches to an already-running matching ExportManager job if present, or triggers
   * Storia Studio's real Playwright → FFmpeg ExportManager with a progress-aware stall watchdog.
   */
  async ensureExportArtifact(opts: {
    project: Project;
    template: ExportTemplate;
    exportsDir: string;
    allowRender: boolean;
    onProgress?: (
      pct: number,
      detail?: {
        exportJobId: string;
        status: string;
        stageLabel: string;
        currentFrame: number;
        totalFrames: number;
        renderFps: number;
        etaSec: number | null;
      },
    ) => void;
    onExportJobAttached?: (exportJobId: string) => void;
    onLog?: (level: "info" | "warn", stage: string, message: string) => void;
    isCanceled?: () => boolean;
    stallTimeoutMs?: number;
    maxTotalMs?: number;
  }): Promise<ExportArtifactRecord | null> {
    const revHash = computeProjectRevisionHash(opts.project, opts.template.id);
    const cachedRow = this.db.get(
      "SELECT * FROM export_artifacts WHERE project_id = ? AND project_revision_hash = ? AND template_id = ?",
      opts.project.id,
      revHash,
      opts.template.id,
    );
    if (cachedRow) {
      const artifact = rowToArtifact(cachedRow);
      try {
        const st = await fs.stat(artifact.filePath);
        if (st.isFile() && st.size >= 1024) {
          opts.onLog?.(
            "info",
            "exporting",
            `Reusing cached export artifact (${path.basename(artifact.filePath)}, ${(st.size / (1024 * 1024)).toFixed(1)} MB)`,
          );
          return artifact;
        }
        this.db.run("DELETE FROM export_artifacts WHERE id = ?", artifact.id);
      } catch {
        this.db.run("DELETE FROM export_artifacts WHERE id = ?", artifact.id);
      }
    }

    // Collect filenames currently being written by active ExportManager jobs so we NEVER reuse partial files
    const activeJobsForProject = this.exportManager
      .listJobs(opts.project.id)
      .filter((j) =>
        j.status === "queued" ||
        j.status === "mixing_audio" ||
        j.status === "rendering_frames" ||
        j.status === "finalizing",
      );
    const activeOutputPaths = new Set(
      activeJobsForProject.map((j) => (j.outputPath ? path.resolve(j.outputPath) : "")).filter(Boolean),
    );

    // Check if a valid, finalized MP4 already exists in `projects/<id>/exports/`
    const existingMp4 = await this.findLatestValidProjectExportMp4({
      exportsDir: opts.exportsDir,
      project: opts.project,
      template: opts.template,
      activeOutputPaths,
      requireFreshForProjectRevision: opts.allowRender,
    });
    if (existingMp4) {
      opts.onLog?.(
        "info",
        "exporting",
        `Reusing verified existing MP4 (${path.basename(existingMp4.filePath)}, ${(existingMp4.sizeBytes / (1024 * 1024)).toFixed(1)} MB · ${existingMp4.width}x${existingMp4.height})`,
      );
      return this.registerArtifactFromFile({
        project: opts.project,
        revisionHash: revHash,
        template: opts.template,
        filePath: existingMp4.filePath,
        exportJobId: null,
        measuredWidth: existingMp4.width,
        measuredHeight: existingMp4.height,
        measuredDurationSec: existingMp4.durationSec,
      });
    }

    if (!opts.allowRender) {
      return null;
    }

    const settings = exportTemplateToExportSettings(opts.template);
    // Attach to an already-running matching ExportManager job instead of spawning duplicate 4-worker renders
    const matchingRunning = activeJobsForProject.find(
      (j) =>
        j.width === opts.template.width &&
        j.height === opts.template.height &&
        j.fps === opts.template.fps,
    );

    const startedByUs = !matchingRunning;
    const job = matchingRunning ?? (await this.exportManager.startExport(opts.project.id, settings));
    opts.onExportJobAttached?.(job.id);

    if (matchingRunning) {
      opts.onLog?.(
        "info",
        "exporting",
        `Attached to in-progress FFmpeg export ${job.id} (${job.width}x${job.height} @ ${job.fps}fps, frame ${job.currentFrame}/${job.totalFrames})`,
      );
    } else {
      opts.onLog?.(
        "info",
        "exporting",
        `Started FFmpeg export ${job.id}: ${job.width}x${job.height} @ ${job.fps}fps (${job.totalFrames} frames · ${job.codec})`,
      );
    }

    // Progress-aware stall watchdog (never cuts off a healthy slow 60fps/4K render at 15 min!)
    const stallTimeoutMs = opts.stallTimeoutMs ?? 8 * 60 * 1000;
    const maxTotalMs = opts.maxTotalMs ?? 120 * 60 * 1000;
    const startedAt = Date.now();
    let lastProgressAt = startedAt;
    let lastFrame = job.currentFrame;
    let lastStatus = job.status;

    while (true) {
      if (opts.isCanceled?.()) {
        if (startedByUs) {
          this.exportManager.cancelJob(job.id);
        }
        throw Object.assign(new Error("Export canceled by user"), { code: "EXPORT_CANCELED" });
      }

      const live = this.exportManager.getJob(job.id);
      if (!live) throw new Error(`Export job '${job.id}' disappeared`);

      const now = Date.now();
      if (live.currentFrame > lastFrame || live.status !== lastStatus) {
        lastFrame = live.currentFrame;
        lastStatus = live.status;
        lastProgressAt = now;
      }

      opts.onProgress?.(Math.round(live.progress * 100), {
        exportJobId: live.id,
        status: live.status,
        stageLabel: live.stageLabel,
        currentFrame: live.currentFrame,
        totalFrames: live.totalFrames,
        renderFps: live.renderFps,
        etaSec: live.etaSec,
      });

      if (live.status === "completed" && live.outputPath) {
        return this.registerArtifactFromFile({
          project: opts.project,
          revisionHash: revHash,
          template: opts.template,
          filePath: live.outputPath,
          srtPath: live.srtFilename ? path.join(path.dirname(live.outputPath), live.srtFilename) : null,
          exportJobId: live.id,
          measuredWidth: live.probe?.video?.width,
          measuredHeight: live.probe?.video?.height,
          measuredDurationSec: live.probe?.durationSec,
        });
      }
      if (live.status === "failed" || live.status === "cancelled") {
        throw new Error(live.error || `FFmpeg export ${live.status}`);
      }

      if (now - lastProgressAt >= stallTimeoutMs) {
        this.exportManager.cancelJob(job.id);
        throw new Error(
          `FFmpeg export stalled with no progress for ${Math.round(stallTimeoutMs / 60_000)}m at frame ${live.currentFrame}/${live.totalFrames} (${live.status})`,
        );
      }
      if (now - startedAt >= maxTotalMs) {
        this.exportManager.cancelJob(job.id);
        throw new Error(
          `FFmpeg export exceeded maximum duration (${Math.round(maxTotalMs / 60_000)}m) at frame ${live.currentFrame}/${live.totalFrames}`,
        );
      }

      await new Promise((r) => setTimeout(r, 500));
    }
  }

  private async findLatestValidProjectExportMp4(opts: {
    exportsDir: string;
    project: Project;
    template: ExportTemplate;
    activeOutputPaths: Set<string>;
    requireFreshForProjectRevision: boolean;
  }): Promise<{ filePath: string; sizeBytes: number; width: number; height: number; durationSec: number } | null> {
    try {
      const names = await fs.readdir(opts.exportsDir);
      const candidates: Array<{ filePath: string; mtimeMs: number; sizeBytes: number }> = [];
      const projectUpdatedMs = Date.parse(opts.project.updatedAt ?? "") || 0;

      for (const name of names) {
        if (!name.toLowerCase().endsWith(".mp4") || name.startsWith(".")) continue;
        const full = path.resolve(opts.exportsDir, name);
        if (opts.activeOutputPaths.has(full)) continue;
        const st = await fs.stat(full).catch(() => null);
        if (!st || !st.isFile() || st.size < 1024) continue;
        if (opts.requireFreshForProjectRevision && projectUpdatedMs > 0 && st.mtimeMs < projectUpdatedMs - 5_000) {
          continue;
        }
        candidates.push({ filePath: full, mtimeMs: st.mtimeMs, sizeBytes: st.size });
      }

      candidates.sort((a, b) => b.mtimeMs - a.mtimeMs);
      const expectedDur = Math.max(0.5, getProjectDuration(opts.project));
      const wantVertical = opts.template.height > opts.template.width;
      const wantHorizontal = opts.template.width > opts.template.height;

      for (const c of candidates) {
        if (!opts.requireFreshForProjectRevision) {
          // Sandbox mode allows lightweight dummy/existing MP4s without requiring ffprobe
          return {
            filePath: c.filePath,
            sizeBytes: c.sizeBytes,
            width: opts.template.width,
            height: opts.template.height,
            durationSec: expectedDur,
          };
        }
        const probed = await probeMediaFile(c.filePath).catch(() => null);
        if (!probed?.video?.width || !probed?.video?.height) continue;
        const vW = probed.video.width;
        const vH = probed.video.height;
        // Require matching orientation (vertical 9:16/4:5 vs horizontal 16:9 vs square 1:1)
        if (wantVertical && vH <= vW) continue;
        if (wantHorizontal && vW <= vH) continue;
        if (!wantVertical && !wantHorizontal && Math.abs(vW - vH) > Math.max(vW, vH) * 0.15) continue;
        // Require duration within 5% (min 3s tolerance) of project duration so trimmed/partial renders aren't reused
        const durTolerance = Math.max(3, expectedDur * 0.05);
        if (probed.durationSec > 0 && Math.abs(probed.durationSec - expectedDur) > durTolerance) continue;

        return {
          filePath: c.filePath,
          sizeBytes: c.sizeBytes,
          width: vW,
          height: vH,
          durationSec: probed.durationSec > 0 ? Number(probed.durationSec.toFixed(2)) : Number(expectedDur.toFixed(2)),
        };
      }
      return null;
    } catch {
      return null;
    }
  }

  private async registerArtifactFromFile(opts: {
    project: Project;
    revisionHash: string;
    template: ExportTemplate;
    filePath: string;
    srtPath?: string | null;
    exportJobId: string | null;
    measuredWidth?: number;
    measuredHeight?: number;
    measuredDurationSec?: number;
  }): Promise<ExportArtifactRecord> {
    const stat = await fs.stat(opts.filePath);
    const sha256 = await computeFileSha256(opts.filePath);
    const id = `art_${crypto.randomBytes(8).toString("hex")}`;
    const now = new Date().toISOString();
    const durationSec = Number(
      (opts.measuredDurationSec && opts.measuredDurationSec > 0
        ? opts.measuredDurationSec
        : getProjectDuration(opts.project)
      ).toFixed(2),
    );

    this.db.run(
      `INSERT INTO export_artifacts (
        id, project_id, project_revision_hash, template_id, file_path, thumbnail_path,
        srt_path, width, height, fps, duration_sec, file_size_bytes, sha256,
        export_job_id, created_at
      ) VALUES (?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(project_id, project_revision_hash, template_id) DO UPDATE SET
        file_path = excluded.file_path,
        srt_path = excluded.srt_path,
        width = excluded.width,
        height = excluded.height,
        fps = excluded.fps,
        duration_sec = excluded.duration_sec,
        file_size_bytes = excluded.file_size_bytes,
        sha256 = excluded.sha256,
        export_job_id = excluded.export_job_id,
        created_at = excluded.created_at`,
      id,
      opts.project.id,
      opts.revisionHash,
      opts.template.id,
      opts.filePath,
      opts.srtPath ?? null,
      opts.measuredWidth ?? opts.template.width,
      opts.measuredHeight ?? opts.template.height,
      opts.template.fps,
      durationSec,
      stat.size,
      sha256,
      opts.exportJobId,
      now,
    );
    const saved = this.db.get(
      "SELECT * FROM export_artifacts WHERE project_id = ? AND project_revision_hash = ? AND template_id = ?",
      opts.project.id,
      opts.revisionHash,
      opts.template.id,
    );
    return saved ? rowToArtifact(saved) : this.getArtifact(id)!;
  }
}

async function computeFileSha256(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash("sha256");
    const stream = createReadStream(filePath);
    stream.on("data", (chunk) => hash.update(chunk));
    stream.on("end", () => resolve(hash.digest("hex")));
    stream.on("error", reject);
  });
}

function templatePixelsScale(w: number, h: number): number {
  const mp = (w * h) / (1080 * 1920);
  return Math.max(0.5, Math.min(4, mp));
}
