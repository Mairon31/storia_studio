import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { CharacterDefinitionSchema, HexColorSchema, IdSchema, SubtitleStyleSchema } from "@storia/schema";
import { resolveDefaultModelsRootDir } from "./dataPaths.js";
import { extractTarGzSafely } from "./updater.js";

const CommunityPackPropSchema = z.object({
  id: IdSchema,
  name: z.string().min(1).max(120),
  category: z.enum(["prop", "background", "icon"]).default("prop"),
  svgCode: z.string().min(10).max(512 * 1024),
  scaleMode: z.enum(["linear", "nearest"]).default("linear"),
});

const CommunityPackSubtitlePresetSchema = z.object({
  id: IdSchema,
  name: z.string().min(1).max(100),
  description: z.string().max(240).default(""),
  patch: SubtitleStyleSchema.partial(),
});

const CommunityPackThemeSchema = z.object({
  id: IdSchema,
  name: z.string().min(1).max(100),
  background: HexColorSchema,
  gradientTop: HexColorSchema,
  gradientBottom: HexColorSchema,
  accent: HexColorSchema,
  textColor: HexColorSchema.default("#ffffff"),
});

export const CommunityPackManifestSchema = z.object({
  format: z.literal("storia-community-pack-v1").default("storia-community-pack-v1"),
  id: IdSchema,
  name: z.string().min(1).max(120),
  version: z.string().min(1).max(32).default("1.0.0"),
  author: z.string().min(1).max(120).default("Comunidad Storia"),
  license: z.string().min(1).max(120).default("CC0 / MIT"),
  description: z.string().max(600).default(""),
  props: z.array(CommunityPackPropSchema).default([]),
  subtitlePresets: z.array(CommunityPackSubtitlePresetSchema).default([]),
  characters: z.array(CharacterDefinitionSchema).default([]),
  themes: z.array(CommunityPackThemeSchema).default([]),
});
export type CommunityPackManifest = z.infer<typeof CommunityPackManifestSchema>;

export interface InstalledCommunityPack extends CommunityPackManifest {
  installedAt: string;
}

function sanitizePackSvg(raw: string): string {
  return raw
    .trim()
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<foreignObject\b[^>]*>[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(?:xlink:)?href\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*')/gi, "");
}

export class CommunityPackManager {
  readonly packsDir: string;

  constructor(packsDir?: string) {
    this.packsDir = path.resolve(packsDir ?? path.join(resolveDefaultModelsRootDir(), "community-packs"));
  }

  async list(): Promise<InstalledCommunityPack[]> {
    try {
      const entries = await fs.readdir(this.packsDir, { withFileTypes: true });
      const packs: InstalledCommunityPack[] = [];
      for (const e of entries) {
        if (!e.isDirectory()) continue;
        try {
          const raw = await fs.readFile(path.join(this.packsDir, e.name, "pack.json"), "utf8");
          const parsed = JSON.parse(raw) as InstalledCommunityPack;
          const valid = CommunityPackManifestSchema.safeParse(parsed);
          if (valid.success) {
            packs.push({
              ...valid.data,
              installedAt: typeof parsed.installedAt === "string" ? parsed.installedAt : new Date().toISOString(),
            });
          }
        } catch {
          // Skip broken pack dir
        }
      }
      return packs.sort((a, b) => b.installedAt.localeCompare(a.installedAt));
    } catch {
      return [];
    }
  }

  async installFromJson(rawManifest: unknown): Promise<InstalledCommunityPack> {
    const parsed = CommunityPackManifestSchema.parse(rawManifest);
    const sanitizedProps = parsed.props.map((p) => ({
      ...p,
      svgCode: sanitizePackSvg(p.svgCode),
    }));
    const packDir = path.resolve(this.packsDir, parsed.id);
    if (!packDir.startsWith(this.packsDir + path.sep)) {
      throw Object.assign(new Error("ID de pack inválido."), { statusCode: 400 });
    }
    await fs.mkdir(path.join(packDir, "svg"), { recursive: true });
    for (const p of sanitizedProps) {
      await fs.writeFile(path.join(packDir, "svg", `${p.id}.svg`), p.svgCode, "utf8");
    }
    const installed: InstalledCommunityPack = {
      ...parsed,
      props: sanitizedProps,
      installedAt: new Date().toISOString(),
    };
    await fs.writeFile(path.join(packDir, "pack.json"), JSON.stringify(installed, null, 2) + "\n", "utf8");
    return installed;
  }

  async installFromTarGz(archiveBuffer: Buffer): Promise<InstalledCommunityPack> {
    const tmpDir = path.join(
      this.packsDir,
      `.stage_${Date.now().toString(36)}_${crypto.randomBytes(4).toString("hex")}`,
    );
    await fs.mkdir(tmpDir, { recursive: true });
    try {
      await extractTarGzSafely(archiveBuffer, tmpDir);
      const raw = await fs.readFile(path.join(tmpDir, "pack.json"), "utf8");
      const json = JSON.parse(raw) as Record<string, unknown>;
      // Hydrate any props that reference external `svgFile` inside the pack archive
      if (Array.isArray(json.props)) {
        for (const p of json.props as Record<string, unknown>[]) {
          if (!p.svgCode && typeof p.svgFile === "string") {
            const safeRel = p.svgFile.replace(/\\/g, "/").replace(/^\/+/, "");
            const full = path.resolve(tmpDir, safeRel);
            if (full.startsWith(tmpDir + path.sep)) {
              p.svgCode = await fs.readFile(full, "utf8");
            }
          }
        }
      }
      return await this.installFromJson(json);
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
    }
  }

  async remove(packId: string): Promise<boolean> {
    const packDir = path.resolve(this.packsDir, packId);
    if (!packDir.startsWith(this.packsDir + path.sep)) return false;
    try {
      await fs.access(packDir);
      await fs.rm(packDir, { recursive: true, force: true });
      return true;
    } catch {
      return false;
    }
  }
}
