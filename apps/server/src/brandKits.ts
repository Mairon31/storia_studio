import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { atomicRenameWithRetry } from "./dataPaths.js";
import {
  CompatibleAnimationStyleIdSchema,
  AspectRatioSchema,
  CharacterDefinitionSchema,
  FpsSchema,
  HexColorSchema,
  IdSchema,
  Project,
  ProjectOperation,
  getSubtitleStylePreset,
} from "@storia/schema";
import { resolveDefaultModelsRootDir } from "./dataPaths.js";

export const BrandKitSchema = z.object({
  id: IdSchema,
  name: z.string().min(1).max(120),
  description: z.string().max(400).default(""),
  createdAt: z.string(),
  updatedAt: z.string(),
  palette: z
    .object({
      background: HexColorSchema.default("#121622"),
      primary: HexColorSchema.default("#f7c8d6"),
      accent: HexColorSchema.default("#4ce6c8"),
      text: HexColorSchema.default("#ffffff"),
      stroke: HexColorSchema.default("#0a0d16"),
    })
    .default({
      background: "#121622",
      primary: "#f7c8d6",
      accent: "#4ce6c8",
      text: "#ffffff",
      stroke: "#0a0d16",
    }),
  fontFamily: z.string().min(1).max(120).default("Figtree"),
  headingFont: z.string().min(1).max(120).default("Anton"),
  animationStyle: CompatibleAnimationStyleIdSchema.default("storia_editorial"),
  subtitlePresetId: z.string().max(80).default("capcut_bold_pop"),
  aspectRatio: AspectRatioSchema.default("9:16"),
  fps: FpsSchema.default(30),
  narrator: z
    .object({
      ttsProvider: z.string().max(60).optional(),
      voiceId: z.string().max(160).optional(),
      language: z.string().max(24).default("es"),
      speed: z.number().min(0.5).max(2).default(1.0),
    })
    .optional(),
  defaultCharacter: CharacterDefinitionSchema.optional(),
  watermark: z
    .object({
      enabled: z.boolean().default(false),
      text: z.string().max(80).default("@mi_canal"),
      position: z.enum(["top_left", "top_right", "bottom_left", "bottom_right"]).default("top_right"),
      opacity: z.number().min(0.1).max(1).default(0.65),
    })
    .optional(),
  introText: z.string().max(160).optional(),
  outroText: z.string().max(160).optional(),
});
export type BrandKit = z.infer<typeof BrandKitSchema>;

export const BrandKitInputSchema = BrandKitSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  id: IdSchema.optional(),
});
export type BrandKitInput = z.infer<typeof BrandKitInputSchema>;

interface StoredBrandKitsFile {
  version: 1;
  kits: BrandKit[];
}

export class BrandKitManager {
  readonly configPath: string;
  private cache: BrandKit[] | null = null;

  constructor(configPath?: string) {
    this.configPath = path.resolve(
      configPath ?? path.join(resolveDefaultModelsRootDir(), "config", "brand-kits.json"),
    );
  }

  private async load(): Promise<BrandKit[]> {
    if (this.cache) return this.cache;
    try {
      const raw = await fs.readFile(this.configPath, "utf8");
      const parsed = JSON.parse(raw) as Partial<StoredBrandKitsFile>;
      const kits: BrandKit[] = [];
      for (const item of Array.isArray(parsed.kits) ? parsed.kits : []) {
        const res = BrandKitSchema.safeParse(item);
        if (res.success) kits.push(res.data);
      }
      this.cache = kits;
      return kits;
    } catch {
      this.cache = [];
      return [];
    }
  }

  private async save(kits: BrandKit[]): Promise<void> {
    this.cache = kits;
    await fs.mkdir(path.dirname(this.configPath), { recursive: true });
    const tmp = `${this.configPath}.tmp.${Date.now()}.${crypto.randomBytes(3).toString("hex")}`;
    await fs.writeFile(tmp, JSON.stringify({ version: 1, kits }, null, 2) + "\n", "utf8");
    await atomicRenameWithRetry(tmp, this.configPath);
  }

  async list(): Promise<BrandKit[]> {
    const kits = await this.load();
    return kits.map((k) => structuredClone(k));
  }

  async get(id: string): Promise<BrandKit | null> {
    const kits = await this.load();
    const found = kits.find((k) => k.id === id);
    return found ? structuredClone(found) : null;
  }

  async upsert(input: BrandKitInput): Promise<BrandKit> {
    const parsed = BrandKitInputSchema.parse(input);
    const kits = await this.load();
    const now = new Date().toISOString();
    const id =
      parsed.id ??
      `brand_${parsed.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "")
        .slice(0, 32)}_${crypto.randomBytes(3).toString("hex")}`;

    const existingIdx = kits.findIndex((k) => k.id === id);
    const kit: BrandKit = BrandKitSchema.parse({
      ...parsed,
      id,
      createdAt: existingIdx >= 0 ? kits[existingIdx]!.createdAt : now,
      updatedAt: now,
    });

    const next = [...kits];
    if (existingIdx >= 0) {
      next[existingIdx] = kit;
    } else {
      next.unshift(kit);
    }
    await this.save(next);
    return structuredClone(kit);
  }

  async remove(id: string): Promise<boolean> {
    const kits = await this.load();
    const next = kits.filter((k) => k.id !== id);
    if (next.length === kits.length) return false;
    await this.save(next);
    return true;
  }
}

/**
 * Generates atomic `ProjectOperation[]` that apply a BrandKit consistently to any Project
 * (animation style, aspect ratio/fps, palette, fonts, subtitle preset, default character, and watermark).
 */
export function buildApplyBrandKitOperations(project: Project, kit: BrandKit): ProjectOperation[] {
  const ops: ProjectOperation[] = [];

  ops.push({
    op: "canvas.update",
    patch: {
      aspectRatio: kit.aspectRatio,
      fps: kit.fps,
      backgroundColor: kit.palette.background,
    },
  });

  ops.push({
    op: "exportSettings.update",
    patch: {
      aspectRatio: kit.aspectRatio,
      fps: kit.fps,
    },
  });

  ops.push({
    op: "project.applyAnimationStyle",
    styleId: kit.animationStyle,
    updateBackgrounds: true,
    updateSubtitles: true,
    updateTransitions: false,
  });

  const subPreset = getSubtitleStylePreset(kit.subtitlePresetId);
  ops.push({
    op: "subtitle.updateStyle",
    patch: {
      ...(subPreset?.style ?? {}),
      fontFamily: kit.fontFamily,
      color: kit.palette.text,
      activeWordColor: kit.palette.primary,
      strokeColor: kit.palette.stroke,
    },
  });

  if (kit.defaultCharacter) {
    ops.push({
      op: "character.upsert",
      character: kit.defaultCharacter,
    });
  }

  // Apply watermark text layer across scenes if enabled
  if (kit.watermark?.enabled && kit.watermark.text.trim()) {
    const posMap = {
      top_left: { x: 0.14, y: 0.06, align: "left" as const },
      top_right: { x: 0.86, y: 0.06, align: "right" as const },
      bottom_left: { x: 0.14, y: 0.94, align: "left" as const },
      bottom_right: { x: 0.86, y: 0.94, align: "right" as const },
    };
    const pos = posMap[kit.watermark.position];
    const wmLayerId = "layer_brand_watermark";

    for (const sc of project.scenes) {
      const exists = sc.layers.some((l) => l.id === wmLayerId);
      const wmLayer = {
        id: wmLayerId,
        type: "text" as const,
        name: `Marca: ${kit.name}`,
        variant: "tag" as const,
        text: kit.watermark.text.trim(),
        fontFamily: kit.fontFamily,
        fontWeight: 700,
        fontSize: 28,
        color: kit.palette.text,
        accentColor: kit.palette.accent,
        strokeColor: kit.palette.stroke,
        strokeWidth: 3,
        align: pos.align,
        maxWidth: 0.45,
        start: 0,
        visible: true,
        locked: false,
        zIndex: 90,
        parallaxDepth: 0,
        blendMode: "normal" as const,
        transform: {
          x: pos.x,
          y: pos.y,
          anchor: { x: 0.5, y: 0.5 },
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
          opacity: kit.watermark.opacity,
          flipX: false,
          flipY: false,
        },
        keyframes: {},
      };
      if (exists) {
        ops.push({
          op: "layer.update",
          sceneId: sc.id,
          layerId: wmLayerId,
          patch: wmLayer,
        });
      } else {
        ops.push({
          op: "layer.add",
          sceneId: sc.id,
          layer: wmLayer,
        });
      }
    }
  }

  return ops;
}
