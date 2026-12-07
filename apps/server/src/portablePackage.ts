import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import zlib from "node:zlib";
import { Project, ProjectSchema } from "@storia/schema";
import { extractTarGzSafely } from "./updater.js";

/**
 * Pure Node.js USTAR `.tar.gz` builder (zero external dependencies) for `.storia` portable project
 * packages and `.storiapack` community packs. Supports long paths via PAX extended header (`x`).
 */
export function buildTarGzArchive(entries: readonly { name: string; data: Buffer }[]): Buffer {
  const blocks: Buffer[] = [];

  const writeHeader = (name: string, size: number, typeFlag: string): Buffer => {
    const header = Buffer.alloc(512, 0);
    header.write(name.slice(0, 100), 0, Math.min(100, Buffer.byteLength(name, "utf8")), "utf8");
    header.write("0000644\0", 100, 8, "ascii");
    header.write("0000000\0", 108, 8, "ascii");
    header.write("0000000\0", 116, 8, "ascii");
    header.write(`${size.toString(8).padStart(11, "0")}\0`, 124, 12, "ascii");
    const mtime = Math.floor(Date.now() / 1000).toString(8).padStart(11, "0");
    header.write(`${mtime}\0`, 136, 12, "ascii");
    header.fill(0x20, 148, 156);
    header.write(typeFlag, 156, 1, "ascii");
    header.write("ustar\0", 257, 6, "ascii");
    header.write("00", 263, 2, "ascii");

    let sum = 0;
    for (let i = 0; i < 512; i++) sum += header[i]!;
    header.write(`${sum.toString(8).padStart(6, "0")}\0 `, 148, 8, "ascii");
    return header;
  };

  for (const entry of entries) {
    const cleanName = entry.name.replace(/\\/g, "/").replace(/^\/+/, "");
    const segments = cleanName.split("/").filter(Boolean);
    if (!cleanName || segments.some((s) => s === ".." || s.includes("\0"))) continue;

    if (Buffer.byteLength(cleanName, "utf8") > 99) {
      // Emit PAX extended header (`x`) for long path names
      const bodyPart = ` path=${cleanName}\n`;
      let totalLen = Buffer.byteLength(bodyPart, "utf8") + 1;
      while (String(totalLen).length + Buffer.byteLength(bodyPart, "utf8") !== totalLen) {
        totalLen = String(totalLen).length + Buffer.byteLength(bodyPart, "utf8");
      }
      const paxBuf = Buffer.from(`${totalLen}${bodyPart}`, "utf8");
      blocks.push(writeHeader("PaxHeaders.0/entry", paxBuf.byteLength, "x"));
      blocks.push(paxBuf);
      const paxPad = (512 - (paxBuf.byteLength % 512)) % 512;
      if (paxPad > 0) blocks.push(Buffer.alloc(paxPad, 0));
    }

    blocks.push(writeHeader(cleanName, entry.data.byteLength, "0"));
    blocks.push(entry.data);
    const pad = (512 - (entry.data.byteLength % 512)) % 512;
    if (pad > 0) blocks.push(Buffer.alloc(pad, 0));
  }

  // Two 512-byte zero EOF blocks
  blocks.push(Buffer.alloc(1024, 0));
  return zlib.gzipSync(Buffer.concat(blocks), { level: 6 });
}

export interface StoriaPortableManifest {
  format: "storia-portable-v1";
  exportedAt: string;
  projectId: string;
  projectName: string;
  isTemplate: boolean;
  assetCount: number;
  hasCredits: boolean;
}

/**
 * Bundles a complete Storia Studio project (`project.json`, all `assets/*`, `credits.txt`, and `manifest.json`)
 * into a single portable `.storia` archive ready for backup, migration, or sharing on Discord.
 */
export async function exportProjectToStoriaPackage(params: {
  project: Project;
  projectDir: string;
  asTemplate?: boolean;
}): Promise<{ buffer: Buffer; filename: string; manifest: StoriaPortableManifest }> {
  const { project, projectDir, asTemplate = false } = params;
  const entries: { name: string; data: Buffer }[] = [];

  entries.push({
    name: "project.json",
    data: Buffer.from(JSON.stringify(project, null, 2) + "\n", "utf8"),
  });

  // Pack all project assets
  const assetsDir = path.join(projectDir, "assets");
  let assetCount = 0;
  try {
    const files = await fs.readdir(assetsDir, { withFileTypes: true });
    for (const f of files) {
      if (!f.isFile()) continue;
      const data = await fs.readFile(path.join(assetsDir, f.name));
      entries.push({ name: `assets/${f.name}`, data });
      assetCount++;
    }
  } catch {
    // No assets folder yet
  }

  // Include credits.txt if present
  let hasCredits = false;
  try {
    const creditsBuf = await fs.readFile(path.join(projectDir, "credits.txt"));
    entries.push({ name: "credits.txt", data: creditsBuf });
    hasCredits = true;
  } catch {
    // Optional
  }

  const manifest: StoriaPortableManifest = {
    format: "storia-portable-v1",
    exportedAt: new Date().toISOString(),
    projectId: project.id,
    projectName: project.name,
    isTemplate: asTemplate,
    assetCount,
    hasCredits,
  };
  entries.unshift({
    name: "manifest.json",
    data: Buffer.from(JSON.stringify(manifest, null, 2) + "\n", "utf8"),
  });

  const buffer = buildTarGzArchive(entries);
  const safeStem = project.id.replace(/[^a-zA-Z0-9_-]/g, "_");
  const filename = asTemplate ? `${safeStem}.template.storia` : `${safeStem}.storia`;
  return { buffer, filename, manifest };
}

const DISALLOWED_PACKAGE_EXTS = new Set([
  ".exe",
  ".dll",
  ".bat",
  ".cmd",
  ".ps1",
  ".sh",
  ".vbs",
  ".msi",
  ".html",
  ".htm",
  ".js",
  ".mjs",
  ".cjs",
]);

/**
 * Safely unpacks a `.storia` portable archive into `projectsRootDir/<newProjectId>/`,
 * remapping asset URLs if the project ID changed and rejecting unsafe executable files.
 */
export async function importStoriaPackage(params: {
  archiveBuffer: Buffer;
  projectsRootDir: string;
  targetProjectId?: string;
  customName?: string;
}): Promise<{ project: Project; importedAssets: number }> {
  const tmpStage = path.join(
    params.projectsRootDir,
    `.import_stage_${Date.now().toString(36)}_${crypto.randomBytes(4).toString("hex")}`,
  );
  await fs.mkdir(tmpStage, { recursive: true });

  try {
    await extractTarGzSafely(params.archiveBuffer, tmpStage);

    const rawProjectStr = await fs.readFile(path.join(tmpStage, "project.json"), "utf8");
    const parsedRaw = JSON.parse(rawProjectStr) as Record<string, unknown>;
    const originalId = typeof parsedRaw.id === "string" ? parsedRaw.id : `proj_${Date.now().toString(36)}`;

    let newId = (params.targetProjectId ?? originalId).replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 80);
    if (!newId) newId = `proj_${Date.now().toString(36)}`;

    // Avoid overwriting an existing project silently
    let finalDir = path.resolve(params.projectsRootDir, newId);
    try {
      await fs.access(path.join(finalDir, "project.json"));
      newId = `${newId.slice(0, 62)}_${Date.now().toString(36).slice(-4)}${crypto.randomBytes(2).toString("hex")}`;
      finalDir = path.resolve(params.projectsRootDir, newId);
    } catch {
      // Does not exist yet, good to use
    }

    // Rewrite `/api/projects/<originalId>/assets/` references inside project JSON to `<newId>`
    const oldPrefix = `/api/projects/${encodeURIComponent(originalId)}/assets/`;
    const oldRawPrefix = `/api/projects/${originalId}/assets/`;
    const newPrefix = `/api/projects/${encodeURIComponent(newId)}/assets/`;
    const remappedJsonStr = JSON.stringify(parsedRaw)
      .split(oldPrefix)
      .join(newPrefix)
      .split(oldRawPrefix)
      .join(newPrefix);

    const remappedObj = JSON.parse(remappedJsonStr) as Record<string, unknown>;
    remappedObj.id = newId;
    if (params.customName?.trim()) {
      remappedObj.name = params.customName.trim().slice(0, 160);
    }
    const now = new Date().toISOString();
    remappedObj.updatedAt = now;
    if (!remappedObj.createdAt) remappedObj.createdAt = now;

    const validated = ProjectSchema.parse(remappedObj);

    await fs.mkdir(path.join(finalDir, "assets"), { recursive: true });
    let importedAssets = 0;

    // Copy verified safe assets only
    const stagedAssetsDir = path.join(tmpStage, "assets");
    try {
      const files = await fs.readdir(stagedAssetsDir, { withFileTypes: true });
      for (const f of files) {
        if (!f.isFile()) continue;
        const ext = path.extname(f.name).toLowerCase();
        if (DISALLOWED_PACKAGE_EXTS.has(ext)) continue;
        await fs.copyFile(path.join(stagedAssetsDir, f.name), path.join(finalDir, "assets", path.basename(f.name)));
        importedAssets++;
      }
    } catch {
      // No assets dir in package
    }

    // Copy credits.txt if present
    try {
      await fs.copyFile(path.join(tmpStage, "credits.txt"), path.join(finalDir, "credits.txt"));
    } catch {
      // Optional
    }

    await fs.writeFile(path.join(finalDir, "project.json"), JSON.stringify(validated, null, 2), "utf8");
    return { project: validated, importedAssets };
  } finally {
    await fs.rm(tmpStage, { recursive: true, force: true }).catch(() => {});
  }
}
