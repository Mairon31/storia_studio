import fs from "node:fs/promises";
import path from "node:path";
import {
  ANIMATION_STYLE_PRESETS,
  applyProjectOperations,
  createEditReceipt,
  EditReceipt,
  EditSource,
  getProjectDuration,
  IdSchema,
  Project,
  ProjectOperation,
  ProjectSchema,
} from "@storia/schema";
import { atomicRenameWithRetry } from "./dataPaths.js";

export type ProjectCoverKind = "captured" | "export" | "asset" | "procedural";

export interface ProjectPreviewMeta {
  coverUrl: string | null;
  coverKind: ProjectCoverKind;
  animationStyle: string;
  styleCode: string;
  bgTop: string;
  bgBottom: string;
  accentColor: string;
  inkColor: string;
  headline: string | null;
  subtitleSnippet: string | null;
  mood: string;
  layerCount: number;
  characterCount: number;
}

export interface ProjectSummary {
  id: string;
  name: string;
  description: string;
  status: Project["status"];
  autoPublishEnabled: boolean;
  aspectRatio: string;
  resolution: string;
  fps: number;
  sceneCount: number;
  durationSec: number;
  updatedAt: string;
  preview: ProjectPreviewMeta;
}

export interface ResolvedCoverFile {
  filePath: string;
  mimeType: string;
  mtimeMs: number;
  kind: Exclude<ProjectCoverKind, "procedural">;
}

const IMAGE_MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

const COVER_FILENAMES = ["cover.webp", "cover.jpg", "cover.png"] as const;

export class ProjectStorage {
  constructor(public readonly rootDir: string) {}

  private resolveProjectDir(projectId: string): string {
    const safeId = IdSchema.parse(projectId);
    const full = path.resolve(this.rootDir, safeId);
    const rootResolved = path.resolve(this.rootDir);
    if (!full.startsWith(rootResolved + path.sep)) {
      throw new Error("Invalid project path");
    }
    return full;
  }

  private resolveProjectFile(projectId: string): string {
    return path.join(this.resolveProjectDir(projectId), "project.json");
  }

  async ensureRoot(): Promise<void> {
    await fs.mkdir(this.rootDir, { recursive: true });
  }

  async resolveCoverFile(projectId: string, projectHint?: Project | null): Promise<ResolvedCoverFile | null> {
    const dir = this.resolveProjectDir(projectId);

    // 1. Explicit captured/saved cover at project root
    for (const fname of COVER_FILENAMES) {
      const full = path.join(dir, fname);
      try {
        const st = await fs.stat(full);
        if (st.isFile() && st.size > 0) {
          const ext = path.extname(fname).toLowerCase();
          return {
            filePath: full,
            mimeType: IMAGE_MIME_BY_EXT[ext] ?? "image/png",
            mtimeMs: st.mtimeMs,
            kind: "captured",
          };
        }
      } catch {
        // continue
      }
    }

    // 2. Latest thumbnail or rendered frame capture in exports/
    const exportsDir = path.join(dir, "exports");
    try {
      const entries = await fs.readdir(exportsDir, { withFileTypes: true });
      const candidates: { filePath: string; ext: string; mtimeMs: number; priority: number }[] = [];
      for (const e of entries) {
        if (!e.isFile()) continue;
        const ext = path.extname(e.name).toLowerCase();
        if (ext !== ".png" && ext !== ".jpg" && ext !== ".jpeg" && ext !== ".webp") continue;
        const full = path.join(exportsDir, e.name);
        const st = await fs.stat(full).catch(() => null);
        if (!st || st.size === 0) continue;
        const lower = e.name.toLowerCase();
        const priority = lower.startsWith("thumbnail_") ? 3 : lower.includes("capture") ? 2 : 1;
        candidates.push({ filePath: full, ext, mtimeMs: st.mtimeMs, priority });
      }
      candidates.sort((a, b) => b.priority - a.priority || b.mtimeMs - a.mtimeMs);
      if (candidates[0]) {
        return {
          filePath: candidates[0].filePath,
          mimeType: IMAGE_MIME_BY_EXT[candidates[0].ext] ?? "image/png",
          mtimeMs: candidates[0].mtimeMs,
          kind: "export",
        };
      }
    } catch {
      // ignore missing exports dir
    }

    // 3. First visual background/image asset referenced by Scene 1 (or first visual asset on disk)
    const assetsDir = path.join(dir, "assets");
    try {
      const project = projectHint ?? (await this.get(projectId));
      const scene0 = project?.scenes[0];
      const assetMap = new Map((project?.assets ?? []).map((a) => [a.id, a]));
      const orderedAssetIds: string[] = [];
      if (scene0) {
        for (const layer of scene0.layers) {
          const maybeId = (layer as { assetId?: string }).assetId;
          if (maybeId) orderedAssetIds.push(maybeId);
        }
      }
      for (const aid of orderedAssetIds) {
        const asset = assetMap.get(aid);
        if (!asset?.src) continue;
        const rawName = path.basename(asset.src.split("?")[0] ?? "");
        const ext = path.extname(rawName).toLowerCase();
        if (!IMAGE_MIME_BY_EXT[ext]) continue;
        const full = path.resolve(assetsDir, rawName);
        const st = await fs.stat(full).catch(() => null);
        if (st?.isFile() && st.size > 0) {
          return {
            filePath: full,
            mimeType: IMAGE_MIME_BY_EXT[ext]!,
            mtimeMs: st.mtimeMs,
            kind: "asset",
          };
        }
      }

      const files = await fs.readdir(assetsDir, { withFileTypes: true });
      const visualFiles = files
        .filter((f) => f.isFile() && Boolean(IMAGE_MIME_BY_EXT[path.extname(f.name).toLowerCase()]))
        .sort((a, b) => {
          const aBg = a.name.toLowerCase().startsWith("bg_") ? 0 : 1;
          const bBg = b.name.toLowerCase().startsWith("bg_") ? 0 : 1;
          return aBg - bBg || a.name.localeCompare(b.name);
        });
      if (visualFiles[0]) {
        const full = path.join(assetsDir, visualFiles[0].name);
        const st = await fs.stat(full).catch(() => null);
        if (st?.isFile() && st.size > 0) {
          const ext = path.extname(visualFiles[0].name).toLowerCase();
          return {
            filePath: full,
            mimeType: IMAGE_MIME_BY_EXT[ext]!,
            mtimeMs: st.mtimeMs,
            kind: "asset",
          };
        }
      }
    } catch {
      // ignore missing assets dir
    }

    return null;
  }

  async hasCapturedCover(projectId: string): Promise<boolean> {
    const dir = this.resolveProjectDir(projectId);
    for (const fname of COVER_FILENAMES) {
      const st = await fs.stat(path.join(dir, fname)).catch(() => null);
      if (st?.isFile() && st.size > 0) return true;
    }
    return false;
  }

  async duplicate(sourceId: string, opts?: { newId?: string; name?: string }): Promise<Project | null> {
    const orig = await this.get(sourceId);
    if (!orig) return null;

    const baseId = (opts?.newId?.trim() || `${orig.id.slice(0, 48)}_copy_${Date.now().toString(36).slice(-5)}`)
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 80);
    let targetId = baseId || `proj_${Date.now().toString(36)}`;
    const existing = await this.get(targetId);
    if (existing) {
      targetId = `${targetId.slice(0, 68)}_${Math.random().toString(16).slice(2, 8)}`;
    }

    const srcDir = this.resolveProjectDir(sourceId);
    const dstDir = this.resolveProjectDir(targetId);
    await fs.mkdir(dstDir, { recursive: true });

    // Copy project assets directory so deleting or editing the original never breaks the duplicate
    const srcAssets = path.join(srcDir, "assets");
    const dstAssets = path.join(dstDir, "assets");
    try {
      const st = await fs.stat(srcAssets);
      if (st.isDirectory()) {
        await fs.cp(srcAssets, dstAssets, { recursive: true, force: true });
      }
    } catch {
      // No assets folder yet
    }

    // Copy cover image variants if present
    for (const fname of COVER_FILENAMES) {
      const srcCover = path.join(srcDir, fname);
      try {
        const st = await fs.stat(srcCover);
        if (st.isFile()) {
          await fs.copyFile(srcCover, path.join(dstDir, fname));
        }
      } catch {
        // Optional cover file
      }
    }

    // Remap all `/api/projects/<sourceId>/assets/` URLs in the cloned project JSON to `<targetId>`
    const oldEnc = `/api/projects/${encodeURIComponent(sourceId)}/assets/`;
    const oldRaw = `/api/projects/${sourceId}/assets/`;
    const newEnc = `/api/projects/${encodeURIComponent(targetId)}/assets/`;
    const remapped = JSON.parse(
      JSON.stringify(orig).split(oldEnc).join(newEnc).split(oldRaw).join(newEnc),
    ) as Project;

    const now = new Date().toISOString();
    remapped.id = targetId;
    remapped.name = opts?.name?.trim() || `${orig.name} (Copy)`;
    remapped.createdAt = now;
    remapped.updatedAt = now;
    return this.save(remapped);
  }

  async saveCoverBuffer(
    projectId: string,
    buffer: Buffer,
    ext: "jpg" | "png" | "webp",
  ): Promise<{ coverUrl: string; filePath: string; mtimeMs: number }> {
    const dir = this.resolveProjectDir(projectId);
    await fs.mkdir(dir, { recursive: true });
    const target = path.join(dir, `cover.${ext}`);
    const tmp = path.join(dir, `.cover.${Date.now()}.${Math.random().toString(16).slice(2)}.tmp`);
    await fs.writeFile(tmp, buffer);
    await atomicRenameWithRetry(tmp, target);
    // Remove previous cover variants only AFTER the new cover has been atomically committed
    for (const old of COVER_FILENAMES) {
      if (old !== `cover.${ext}`) {
        await fs.rm(path.join(dir, old), { force: true }).catch(() => {});
      }
    }
    const st = await fs.stat(target);
    const v = Math.floor(st.mtimeMs);
    return {
      coverUrl: `/api/projects/${encodeURIComponent(projectId)}/cover?v=${v}`,
      filePath: target,
      mtimeMs: st.mtimeMs,
    };
  }

  private async buildPreviewMeta(project: Project): Promise<ProjectPreviewMeta> {
    const styleId = project.animationStyle ?? "storia_editorial";
    const stylePreset =
      ANIMATION_STYLE_PRESETS[styleId as keyof typeof ANIMATION_STYLE_PRESETS] ??
      ANIMATION_STYLE_PRESETS.storia_editorial;

    const scene0 = project.scenes[0];
    const bgLayer = scene0?.layers.find((l) => l.type === "background") as
      | { gradientTop?: string; gradientBottom?: string; color?: string }
      | undefined;
    const textLayer = scene0?.layers.find((l) => l.type === "text" && Boolean((l as { text?: string }).text?.trim())) as
      | { text?: string }
      | undefined;
    const firstCueText = project.subtitles?.cues?.[0]?.text?.trim() ?? null;
    const cover = await this.resolveCoverFile(project.id, project);

    const layerCount = project.scenes.reduce((acc, s) => acc + s.layers.length, 0);
    const characterCount = project.scenes.reduce(
      (acc, s) => acc + s.layers.filter((l) => l.type === "character").length,
      0,
    );

    return {
      coverUrl: cover
        ? `/api/projects/${encodeURIComponent(project.id)}/cover?v=${Math.floor(cover.mtimeMs)}`
        : null,
      coverKind: cover ? cover.kind : "procedural",
      animationStyle: styleId,
      styleCode: stylePreset?.code ?? "ST",
      bgTop: bgLayer?.gradientTop || bgLayer?.color || stylePreset?.background.gradientTop || "#1a2036",
      bgBottom: bgLayer?.gradientBottom || project.canvas.backgroundColor || stylePreset?.background.gradientBottom || "#0a0d16",
      accentColor: project.subtitles?.style?.activeWordColor || stylePreset?.palette.accent || "#f7c8d6",
      inkColor: stylePreset?.palette.ink || "#f3f4f6",
      headline: textLayer?.text?.trim()?.slice(0, 72) ?? null,
      subtitleSnippet: firstCueText ? firstCueText.slice(0, 84) : null,
      mood: scene0?.mood ?? stylePreset?.background.mood ?? "dusk",
      layerCount,
      characterCount,
    };
  }

  async list(): Promise<ProjectSummary[]> {
    await this.ensureRoot();
    const entries = await fs.readdir(this.rootDir, { withFileTypes: true });
    const summaries: ProjectSummary[] = [];

    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const pFile = path.join(this.rootDir, entry.name, "project.json");
      try {
        const raw = await fs.readFile(pFile, "utf8");
        const project = ProjectSchema.parse(JSON.parse(raw));
        const preview = await this.buildPreviewMeta(project);
        summaries.push({
          id: project.id,
          name: project.name,
          description: project.description,
          status: project.status ?? "draft",
          autoPublishEnabled: Boolean(project.autoPublish?.enabled),
          aspectRatio: project.canvas.aspectRatio,
          resolution: project.canvas.resolution,
          fps: project.canvas.fps,
          sceneCount: project.scenes.length,
          durationSec: Number(getProjectDuration(project).toFixed(2)),
          updatedAt: project.updatedAt,
          preview,
        });
      } catch {
        // Ignore non-project or incomplete folders
      }
    }

    return summaries.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async get(projectId: string): Promise<Project | null> {
    const pFile = this.resolveProjectFile(projectId);
    try {
      const raw = await fs.readFile(pFile, "utf8");
      return ProjectSchema.parse(JSON.parse(raw));
    } catch (err: unknown) {
      if ((err as NodeJS.ErrnoException)?.code === "ENOENT") return null;
      throw err;
    }
  }

  async save(projectInput: Project): Promise<Project> {
    const project = ProjectSchema.parse(projectInput);
    const dir = this.resolveProjectDir(project.id);
    await fs.mkdir(path.join(dir, "assets"), { recursive: true });
    await fs.mkdir(path.join(dir, "exports"), { recursive: true });

    const pFile = path.join(dir, "project.json");
    const tmpFile = path.join(dir, `.project.${Date.now()}.${Math.random().toString(16).slice(2)}.tmp`);
    await fs.writeFile(tmpFile, JSON.stringify(project, null, 2) + "\n", "utf8");
    await atomicRenameWithRetry(tmpFile, pFile);
    return project;
  }

  async saveSnapshot(project: Project): Promise<string> {
    const dir = this.resolveProjectDir(project.id);
    const histDir = path.join(dir, ".history");
    await fs.mkdir(histDir, { recursive: true });
    const snapshotId = `snap_${Date.now().toString(36)}_${Math.random().toString(16).slice(2, 6)}`;
    await fs.writeFile(path.join(histDir, `${snapshotId}.json`), JSON.stringify(project, null, 2) + "\n", "utf8");

    // Keep last 12 rolling snapshots so disk stays clean
    const files = (await fs.readdir(histDir))
      .filter((f) => f.endsWith(".json"))
      .sort();
    while (files.length > 12) {
      const oldest = files.shift();
      if (oldest) {
        await fs.rm(path.join(histDir, oldest), { force: true }).catch(() => {});
      }
    }
    return snapshotId;
  }

  async listSnapshots(
    projectId: string,
  ): Promise<{ snapshotId: string; modifiedAt: string; sizeBytes: number }[]> {
    const dir = this.resolveProjectDir(projectId);
    const histDir = path.join(dir, ".history");
    try {
      const files = (await fs.readdir(histDir)).filter((f) => f.endsWith(".json")).sort().reverse();
      const out: { snapshotId: string; modifiedAt: string; sizeBytes: number }[] = [];
      for (const f of files) {
        const st = await fs.stat(path.join(histDir, f)).catch(() => null);
        if (!st) continue;
        out.push({
          snapshotId: f.replace(/\.json$/, ""),
          modifiedAt: st.mtime.toISOString(),
          sizeBytes: st.size,
        });
      }
      return out;
    } catch {
      return [];
    }
  }

  async restoreSnapshot(projectId: string, snapshotId: string): Promise<Project | null> {
    const safeSnap = IdSchema.parse(snapshotId);
    const dir = this.resolveProjectDir(projectId);
    const snapFile = path.join(dir, ".history", `${safeSnap}.json`);
    try {
      const raw = await fs.readFile(snapFile, "utf8");
      const parsed = ProjectSchema.parse(JSON.parse(raw));
      parsed.updatedAt = new Date().toISOString();
      return this.save(parsed);
    } catch (err: unknown) {
      if ((err as NodeJS.ErrnoException)?.code === "ENOENT") return null;
      throw err;
    }
  }

  async applyOperations(
    projectId: string,
    ops: readonly ProjectOperation[],
    source: EditSource = "api",
  ): Promise<{ project: Project; receipt: EditReceipt }> {
    const current = await this.get(projectId);
    if (!current) {
      throw Object.assign(new Error(`Project '${projectId}' not found`), { statusCode: 404 });
    }
    const snapshotId = await this.saveSnapshot(current);
    const updated = applyProjectOperations(current, ops);
    const saved = await this.save(updated);
    const receipt = createEditReceipt({
      before: current,
      after: saved,
      operations: ops,
      source,
      snapshotId,
    });
    return { project: saved, receipt };
  }

  async delete(projectId: string): Promise<boolean> {
    const dir = this.resolveProjectDir(projectId);
    try {
      await fs.access(dir);
      await fs.rm(dir, { recursive: true, force: true });
      return true;
    } catch (err: unknown) {
      if ((err as NodeJS.ErrnoException)?.code === "ENOENT") return false;
      throw err;
    }
  }
}
