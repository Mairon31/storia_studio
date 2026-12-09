import { z } from "zod";
import { AnimatablePropertySchema, KeyframeSchema } from "./keyframes.js";
import { CanvasConfigSchema, IdSchema } from "./primitives.js";
import {
  AssetSchema,
  AudioClipSchema,
  AudioTrackSchema,
  BeatGridSchema,
  EffectClipSchema,
  ExportSettingsSchema,
  LayerSchema,
  PostProcessingSchema,
  Project,
  ProjectAutoPublishConfigSchema,
  ProjectSchema,
  ProjectWorkflowStatusSchema,
  SceneSchema,
  TimelineMarkerSchema,
  TransitionConfigSchema,
} from "./project.js";
import { CharacterDefinitionSchema } from "./rig.js";
import { AnimationStyleIdSchema, getAnimationStylePreset } from "./styles.js";
import { SubtitleCueSchema, SubtitleStyleSchema, SubtitleWordSchema } from "./subtitles.js";

/**
 * Atomic, serializable mutations shared by:
 *   1. Studio UI (Zustand + Undo/Redo)
 *   2. Fastify REST + WebSocket live sync
 *   3. Storia Studio MCP server tools
 */
export const ProjectOperationSchema = z.discriminatedUnion("op", [
  z.object({
    op: z.literal("project.updateMeta"),
    name: z.string().min(1).max(160).optional(),
    description: z.string().max(1000).optional(),
    status: ProjectWorkflowStatusSchema.optional(),
    autoPublish: ProjectAutoPublishConfigSchema.partial().optional(),
  }),
  z.object({
    op: z.literal("canvas.update"),
    patch: CanvasConfigSchema.partial(),
  }),
  z.object({
    op: z.literal("postProcessing.update"),
    patch: PostProcessingSchema.partial(),
  }),
  z.object({
    op: z.literal("exportSettings.update"),
    patch: ExportSettingsSchema.partial(),
  }),
  z.object({
    op: z.literal("asset.upsert"),
    asset: AssetSchema,
  }),
  z.object({
    op: z.literal("asset.remove"),
    assetId: IdSchema,
  }),
  z.object({
    op: z.literal("character.upsert"),
    character: CharacterDefinitionSchema,
  }),
  z.object({
    op: z.literal("character.remove"),
    characterId: IdSchema,
  }),
  z.object({
    op: z.literal("scene.add"),
    scene: SceneSchema,
    index: z.number().int().min(0).optional(),
  }),
  z.object({
    op: z.literal("scene.update"),
    sceneId: IdSchema,
    patch: SceneSchema.omit({ id: true, layers: true }).partial(),
  }),
  z.object({
    op: z.literal("scene.remove"),
    sceneId: IdSchema,
  }),
  z.object({
    op: z.literal("scene.reorder"),
    sceneIds: z.array(IdSchema).min(1),
  }),
  z.object({
    op: z.literal("layer.add"),
    sceneId: IdSchema,
    layer: LayerSchema,
  }),
  z.object({
    op: z.literal("layer.update"),
    sceneId: IdSchema,
    layerId: IdSchema,
    /** Deep-merged partial patch for layer properties including transform/keyframes. */
    patch: z.record(z.string(), z.unknown()),
  }),
  z.object({
    op: z.literal("layer.remove"),
    sceneId: IdSchema,
    layerId: IdSchema,
  }),
  z.object({
    op: z.literal("keyframe.upsert"),
    sceneId: IdSchema,
    /** When omitted, targets the scene camera keyframes. */
    layerId: IdSchema.optional(),
    property: AnimatablePropertySchema,
    keyframe: KeyframeSchema,
  }),
  z.object({
    op: z.literal("keyframe.remove"),
    sceneId: IdSchema,
    layerId: IdSchema.optional(),
    property: AnimatablePropertySchema,
    t: z.number().min(0),
  }),
  z.object({
    op: z.literal("subtitle.updateStyle"),
    patch: SubtitleStyleSchema.partial().optional(),
    enabled: z.boolean().optional(),
  }),
  z.object({
    op: z.literal("subtitle.applyStyleToAll"),
    patch: SubtitleStyleSchema.partial(),
    clearCueOverrides: z.boolean().default(true),
  }),
  z.object({
    op: z.literal("subtitle.updateCueStyle"),
    cueId: IdSchema,
    patch: SubtitleStyleSchema.partial().nullable(),
  }),
  z.object({
    op: z.literal("subtitle.upsertCue"),
    cue: SubtitleCueSchema,
  }),
  z.object({
    op: z.literal("subtitle.removeCue"),
    cueId: IdSchema,
  }),
  z.object({
    op: z.literal("subtitle.updateWord"),
    cueId: IdSchema,
    wordId: IdSchema,
    patch: SubtitleWordSchema.innerType().omit({ id: true }).partial(),
  }),
  z.object({
    op: z.literal("audioTrack.upsert"),
    track: AudioTrackSchema,
  }),
  z.object({
    op: z.literal("audioTrack.remove"),
    trackId: IdSchema,
  }),
  z.object({
    op: z.literal("audioClip.upsert"),
    trackId: IdSchema,
    clip: AudioClipSchema,
  }),
  z.object({
    op: z.literal("audioClip.remove"),
    trackId: IdSchema,
    clipId: IdSchema,
  }),
  z.object({
    op: z.literal("effectClip.upsert"),
    effectClip: EffectClipSchema,
  }),
  z.object({
    op: z.literal("effectClip.remove"),
    effectClipId: IdSchema,
  }),
  z.object({
    op: z.literal("marker.upsert"),
    marker: TimelineMarkerSchema,
  }),
  z.object({
    op: z.literal("marker.remove"),
    markerId: IdSchema,
  }),
  z.object({
    op: z.literal("scene.applyTransitionAll"),
    transition: TransitionConfigSchema,
  }),
  z.object({
    op: z.literal("subtitle.replaceAllCues"),
    cues: z.array(SubtitleCueSchema),
  }),
  z.object({
    op: z.literal("project.applyAnimationStyle"),
    styleId: AnimationStyleIdSchema,
    updateBackgrounds: z.boolean().default(true),
    updateSubtitles: z.boolean().default(true),
    updateTransitions: z.boolean().default(false),
  }),
  z.object({
    op: z.literal("project.setBeatGrid"),
    beatGrid: BeatGridSchema.nullable(),
  }),
]);
export type ProjectOperation = z.infer<typeof ProjectOperationSchema>;

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function deepMerge<T extends Record<string, unknown>>(base: T, patch: Record<string, unknown>): T {
  const out: Record<string, unknown> = { ...base };
  for (const [k, val] of Object.entries(patch)) {
    if (val === undefined) continue;
    if (isPlainObject(val) && isPlainObject(out[k])) {
      out[k] = deepMerge(out[k] as Record<string, unknown>, val);
    } else {
      out[k] = val;
    }
  }
  return out as T;
}

function upsertById<T extends { id: string }>(list: readonly T[], item: T): T[] {
  const idx = list.findIndex((x) => x.id === item.id);
  if (idx === -1) return [...list, item];
  const copy = [...list];
  copy[idx] = item;
  return copy;
}

export function applyProjectOperation(project: Project, rawOp: ProjectOperation): Project {
  const op = ProjectOperationSchema.parse(rawOp);
  const next: Project = structuredClone(project);
  next.updatedAt = new Date().toISOString();

  switch (op.op) {
    case "project.updateMeta":
      if (op.name !== undefined) next.name = op.name;
      if (op.description !== undefined) next.description = op.description;
      if (op.status !== undefined) next.status = op.status;
      if (op.autoPublish !== undefined) {
        next.autoPublish = ProjectAutoPublishConfigSchema.parse({
          ...(next.autoPublish ?? {}),
          ...op.autoPublish,
        });
      }
      break;

    case "canvas.update":
      next.canvas = deepMerge(next.canvas, op.patch);
      break;

    case "postProcessing.update":
      next.postProcessing = deepMerge(next.postProcessing, op.patch);
      break;

    case "exportSettings.update":
      next.exportSettings = deepMerge(next.exportSettings, op.patch);
      break;

    case "asset.upsert":
      next.assets = upsertById(next.assets, op.asset);
      break;

    case "asset.remove":
      next.assets = next.assets.filter((a) => a.id !== op.assetId);
      break;

    case "character.upsert":
      next.cast = upsertById(next.cast, op.character);
      break;

    case "character.remove":
      next.cast = next.cast.filter((c) => c.id !== op.characterId);
      break;

    case "scene.add": {
      if (next.scenes.some((s) => s.id === op.scene.id)) {
        throw new Error(`Scene with id '${op.scene.id}' already exists`);
      }
      const idx = op.index === undefined ? next.scenes.length : Math.min(op.index, next.scenes.length);
      next.scenes.splice(idx, 0, op.scene);
      break;
    }

    case "scene.update": {
      const scene = next.scenes.find((s) => s.id === op.sceneId);
      if (!scene) throw new Error(`Scene '${op.sceneId}' not found`);
      Object.assign(scene, deepMerge(scene as unknown as Record<string, unknown>, op.patch));
      break;
    }

    case "scene.remove": {
      if (next.scenes.length <= 1) {
        throw new Error("Cannot remove the last remaining scene in a project");
      }
      const before = next.scenes.length;
      next.scenes = next.scenes.filter((s) => s.id !== op.sceneId);
      if (next.scenes.length === before) throw new Error(`Scene '${op.sceneId}' not found`);
      break;
    }

    case "scene.reorder": {
      const byId = new Map(next.scenes.map((s) => [s.id, s]));
      if (op.sceneIds.length !== next.scenes.length || op.sceneIds.some((id) => !byId.has(id))) {
        throw new Error("scene.reorder requires every existing scene ID exactly once");
      }
      next.scenes = op.sceneIds.map((id) => byId.get(id)!);
      break;
    }

    case "layer.add": {
      const scene = next.scenes.find((s) => s.id === op.sceneId);
      if (!scene) throw new Error(`Scene '${op.sceneId}' not found`);
      if (scene.layers.some((l) => l.id === op.layer.id)) {
        throw new Error(`Layer '${op.layer.id}' already exists in scene '${op.sceneId}'`);
      }
      scene.layers.push(op.layer);
      break;
    }

    case "layer.update": {
      const scene = next.scenes.find((s) => s.id === op.sceneId);
      if (!scene) throw new Error(`Scene '${op.sceneId}' not found`);
      const idx = scene.layers.findIndex((l) => l.id === op.layerId);
      if (idx === -1) throw new Error(`Layer '${op.layerId}' not found in scene '${op.sceneId}'`);
      const merged = deepMerge(scene.layers[idx] as unknown as Record<string, unknown>, op.patch);
      scene.layers[idx] = LayerSchema.parse(merged);
      break;
    }

    case "layer.remove": {
      const scene = next.scenes.find((s) => s.id === op.sceneId);
      if (!scene) throw new Error(`Scene '${op.sceneId}' not found`);
      const before = scene.layers.length;
      scene.layers = scene.layers.filter((l) => l.id !== op.layerId);
      if (scene.layers.length === before) {
        throw new Error(`Layer '${op.layerId}' not found in scene '${op.sceneId}'`);
      }
      break;
    }

    case "keyframe.upsert": {
      const scene = next.scenes.find((s) => s.id === op.sceneId);
      if (!scene) throw new Error(`Scene '${op.sceneId}' not found`);
      const targetMap = op.layerId
        ? (() => {
            const layer = scene.layers.find((l) => l.id === op.layerId);
            if (!layer) throw new Error(`Layer '${op.layerId}' not found in scene '${op.sceneId}'`);
            return layer.keyframes;
          })()
        : scene.camera.keyframes;

      const list = [...(targetMap[op.property] ?? [])];
      const existingIdx = list.findIndex((k) => Math.abs(k.t - op.keyframe.t) < 1e-4);
      if (existingIdx >= 0) {
        list[existingIdx] = op.keyframe;
      } else {
        list.push(op.keyframe);
      }
      list.sort((a, b) => a.t - b.t);
      targetMap[op.property] = list;
      break;
    }

    case "keyframe.remove": {
      const scene = next.scenes.find((s) => s.id === op.sceneId);
      if (!scene) throw new Error(`Scene '${op.sceneId}' not found`);
      const targetMap = op.layerId
        ? (() => {
            const layer = scene.layers.find((l) => l.id === op.layerId);
            if (!layer) throw new Error(`Layer '${op.layerId}' not found in scene '${op.sceneId}'`);
            return layer.keyframes;
          })()
        : scene.camera.keyframes;
      const list = targetMap[op.property] ?? [];
      targetMap[op.property] = list.filter((k) => Math.abs(k.t - op.t) >= 1e-4);
      break;
    }

    case "subtitle.updateStyle":
      if (op.patch) {
        next.subtitles.style = deepMerge(next.subtitles.style, op.patch);
      }
      if (op.enabled !== undefined) {
        next.subtitles.enabled = op.enabled;
      }
      break;

    case "subtitle.upsertCue":
      next.subtitles.cues = upsertById(next.subtitles.cues, op.cue).sort((a, b) => a.start - b.start);
      break;

    case "subtitle.removeCue":
      next.subtitles.cues = next.subtitles.cues.filter((c) => c.id !== op.cueId);
      break;

    case "subtitle.updateWord": {
      const cue = next.subtitles.cues.find((c) => c.id === op.cueId);
      if (!cue) throw new Error(`Subtitle cue '${op.cueId}' not found`);
      const wIdx = cue.words.findIndex((w) => w.id === op.wordId);
      if (wIdx === -1) throw new Error(`Subtitle word '${op.wordId}' not found in cue '${op.cueId}'`);
      cue.words[wIdx] = SubtitleWordSchema.parse(
        deepMerge(cue.words[wIdx] as unknown as Record<string, unknown>, op.patch),
      );
      break;
    }

    case "audioTrack.upsert":
      next.audioTracks = upsertById(next.audioTracks, op.track);
      break;

    case "audioTrack.remove":
      next.audioTracks = next.audioTracks.filter((t) => t.id !== op.trackId);
      break;

    case "audioClip.upsert": {
      const track = next.audioTracks.find((t) => t.id === op.trackId);
      if (!track) throw new Error(`Audio track '${op.trackId}' not found`);
      track.clips = upsertById(track.clips, op.clip).sort((a, b) => a.start - b.start);
      break;
    }

    case "audioClip.remove": {
      const track = next.audioTracks.find((t) => t.id === op.trackId);
      if (!track) throw new Error(`Audio track '${op.trackId}' not found`);
      track.clips = track.clips.filter((c) => c.id !== op.clipId);
      break;
    }

    case "effectClip.upsert":
      next.effectClips = upsertById(next.effectClips, op.effectClip).sort((a, b) => a.start - b.start);
      break;

    case "effectClip.remove":
      next.effectClips = next.effectClips.filter((e) => e.id !== op.effectClipId);
      break;

    case "scene.applyTransitionAll":
      next.scenes.forEach((sc, idx) => {
        if (idx > 0) {
          sc.transitionIn = { ...op.transition };
          next.scenes[idx - 1]!.transitionOut = { ...op.transition };
        }
      });
      break;

    case "subtitle.replaceAllCues":
      next.subtitles.enabled = true;
      next.subtitles.cues = [...op.cues].sort((a, b) => a.start - b.start);
      break;

    case "subtitle.applyStyleToAll": {
      const merged = deepMerge(
        next.subtitles.style as unknown as Record<string, unknown>,
        op.patch as Record<string, unknown>,
      );
      next.subtitles.style = SubtitleStyleSchema.parse(merged);
      if (op.clearCueOverrides) {
        next.subtitles.cues = next.subtitles.cues.map((c) => {
          const { styleOverride: _ignored, ...rest } = c;
          return rest;
        });
      }
      break;
    }

    case "subtitle.updateCueStyle": {
      const idx = next.subtitles.cues.findIndex((c) => c.id === op.cueId);
      if (idx === -1) throw new Error(`Subtitle cue '${op.cueId}' not found`);
      const cue = next.subtitles.cues[idx]!;
      if (op.patch === null) {
        const { styleOverride: _ignored, ...rest } = cue;
        next.subtitles.cues[idx] = rest;
      } else {
        const merged = deepMerge(
          (cue.styleOverride ?? {}) as unknown as Record<string, unknown>,
          op.patch as Record<string, unknown>,
        );
        next.subtitles.cues[idx] = {
          ...cue,
          styleOverride: merged as typeof cue.styleOverride,
        };
      }
      break;
    }

    case "marker.upsert":
      next.markers = upsertById(next.markers ?? [], op.marker).sort((a, b) => a.t - b.t);
      break;

    case "marker.remove":
      next.markers = (next.markers ?? []).filter((m) => m.id !== op.markerId);
      break;

    case "project.applyAnimationStyle": {
      const preset = getAnimationStylePreset(op.styleId);
      const isPaper = preset.id === "c5_paper_cutout";
      const is3D = preset.id === "c1_stylized_3d";
      const isKurzgesagt = preset.id === "c2_kurzgesagt";
      const isSciTech = preset.id === "c6_scitech_infographic";
      const isEditorialCutaway = preset.id === "c7_editorial_cutaway";
      const isCartoon3D = preset.id === "c10_hybrid_2d3d";
      const isCozy = preset.id === "a4_cozy";
      const isHistorical = preset.id === "a5_historical";
      const rh = preset.renderHint;
      const usePixelGrid = Boolean(rh && (rh.pixelSnapVirtualHeight || rh.shader.pixelateOn));
      const useNearest = Boolean(rh?.forceNearestSampling);

      next.animationStyle = preset.id;
      next.canvas.backgroundColor = preset.palette.bg;
      next.canvas.pixelGrid = {
        enabled: usePixelGrid,
        virtualHeight: rh?.pixelSnapVirtualHeight ?? rh?.shader.virtualHeight ?? 270,
        snapTransforms: usePixelGrid,
      };

      // Configure full GPU post-processing pipeline for this art style (flagship or Opuscar renderHint)
      next.postProcessing.preset = preset.postProcessingPreset;
      next.postProcessing.psx.enabled = preset.postProcessingPreset === "psx";
      next.postProcessing.pixelArt.enabled = preset.postProcessingPreset === "pixel_art";

      if (rh) {
        const paperS = rh.shader.paperStrength ?? 0;
        const grainS = rh.shader.grainStrength ?? 0;
        const isPaperMode = paperS >= 0.2;
        const combinedGrain = isPaperMode ? Math.min(0.28, Math.max(0.06, paperS * 0.35)) : grainS;
        next.postProcessing.filmGrain = {
          ...next.postProcessing.filmGrain,
          enabled: combinedGrain > 0.015,
          mode: isPaperMode ? "paper" : "film",
          strength: Number(combinedGrain.toFixed(3)),
        };
        const halS = rh.shader.halationStrength ?? 0;
        next.postProcessing.halation = {
          ...next.postProcessing.halation,
          enabled: halS > 0.05,
          strength: Number(halS.toFixed(3)),
          tint: preset.palette.accent,
        };
        const vigS = rh.shader.vignetteStrength ?? 0;
        next.postProcessing.vignette = {
          ...next.postProcessing.vignette,
          enabled: vigS > 0.01,
          strength: Number(vigS.toFixed(3)),
        };
      } else {
        next.postProcessing.filmGrain = {
          ...next.postProcessing.filmGrain,
          enabled: isPaper || isKurzgesagt || isCozy || isHistorical,
          mode: isPaper ? "paper" : "film",
          strength: isKurzgesagt ? 0.025 : isPaper ? 0.08 : isCozy ? 0.05 : 0.07,
        };
        next.postProcessing.halation = {
          ...next.postProcessing.halation,
          enabled: is3D || isKurzgesagt || isEditorialCutaway || isCozy || isCartoon3D,
          strength: isKurzgesagt ? 0.28 : isCozy ? 0.3 : isEditorialCutaway ? 0.28 : is3D ? 0.28 : isCartoon3D ? 0.24 : 0.2,
          tint: preset.palette.accent,
        };
        next.postProcessing.vignette = {
          ...next.postProcessing.vignette,
          enabled: true,
          strength: isSciTech || isCartoon3D
            ? 0.16
            : isPaper
              ? 0.18
              : isEditorialCutaway
                ? 0.32
                : isHistorical
                  ? 0.26
                  : isKurzgesagt || is3D || isCozy
                    ? 0.22
                    : 0.24,
        };
      }

      // Reset cast character renderStyle to "auto" so characters adopt the chosen style's grammar
      next.cast = next.cast.map((ch) => ({
        ...ch,
        renderStyle: "auto",
      }));

      if (op.updateSubtitles) {
        next.subtitles.style.fontFamily = preset.typography.subtitleFont;
        next.subtitles.style.color = preset.typography.subtitleColor;
        next.subtitles.style.activeWordColor = preset.typography.activeWordColor;
        next.subtitles.style.accentWordColor = preset.typography.accentWordColor;
        next.subtitles.style.strokeColor = preset.typography.strokeColor;
        next.subtitles.style.strokeWidth = preset.typography.strokeWidth;
        next.subtitles.style.uppercase = preset.typography.uppercase;
        next.subtitles.style.extrudeDepth = is3D ? 6 : 0;
        next.subtitles.style.extrudeColor = preset.typography.strokeColor;
        next.subtitles.style.glowIntensity = isKurzgesagt ? 0.22 : isSciTech ? 0.18 : 0;
        next.subtitles.style.glowColor = preset.typography.activeWordColor;
        next.subtitles.style.overlayStyle = isPaper ? "torn_paper" : "none";
        if (isKurzgesagt) {
          next.subtitles.style.presetId = "kurzgesagt_clean";
          next.subtitles.style.position = { x: 0.5, y: 0.87 };
          next.subtitles.style.fontSize = 44;
          next.subtitles.style.fontWeight = 600;
          next.subtitles.style.activeWordEffect = "color";
          next.subtitles.style.keywordFx = "glow";
          next.subtitles.style.alertWordColor = "#e94560";
          next.subtitles.style.animationIn = "fade";
          next.subtitles.style.maxWordsPerWindow = 6;
        } else if (isSciTech) {
          next.subtitles.style.presetId = "scitech_lime_kinetic";
          next.subtitles.style.position = { x: 0.5, y: 0.16 };
          next.subtitles.style.activeWordEffect = "color";
          next.subtitles.style.keywordFx = "glow";
          next.subtitles.style.alertWordColor = "#ff4824";
          next.subtitles.style.animationIn = "rise_fade";
          next.subtitles.style.maxWordsPerWindow = 4;
        } else if (isEditorialCutaway) {
          next.subtitles.style.presetId = "editorial_figma_box";
          next.subtitles.style.position = { x: 0.5, y: 0.16 };
          next.subtitles.style.activeWordEffect = "dim_focus";
          next.subtitles.style.keywordFx = "selection_box";
          next.subtitles.style.alertWordColor = "#f5c24b";
          next.subtitles.style.animationIn = "fade";
          next.subtitles.style.maxWordsPerWindow = 5;
        } else if (isCartoon3D) {
          // Measured cartoon-3d-short style: crisp bold white sans, thin black outline, 1-2 words hard-swapped (optional)
          next.subtitles.style.position = { x: 0.5, y: 0.72 };
          next.subtitles.style.fontSize = 54;
          next.subtitles.style.fontWeight = 800;
          next.subtitles.style.activeWordEffect = "color";
          next.subtitles.style.keywordFx = "none";
          next.subtitles.style.animationIn = "none";
          next.subtitles.style.maxWordsPerWindow = 2;
        }
        next.subtitles.style.backgroundBox = {
          ...next.subtitles.style.backgroundBox,
          enabled: preset.typography.pillBackground,
          color: preset.typography.pillColor,
        };
      }

      // Harmonize scene layers (backgrounds, sampling & HUD typography)
      for (const sc of next.scenes) {
        if (op.updateBackgrounds) {
          sc.mood = preset.background.mood;
          if (rh?.parallaxStrength) {
            sc.camera.parallaxStrength = Math.max(sc.camera.parallaxStrength ?? 1, rh.parallaxStrength);
          } else if (is3D || isPaper || isEditorialCutaway || isCartoon3D) {
            sc.camera.parallaxStrength = Math.max(
              sc.camera.parallaxStrength ?? 1,
              isCartoon3D ? 1.45 : isPaper ? 1.25 : 1.2,
            );
          }
        }
        for (const l of sc.layers) {
          if (l.type === "background") {
            l.scaleMode = useNearest ? "nearest" : "linear";
            if (op.updateBackgrounds && l.sourceType !== "asset") {
              l.sourceType = preset.background.sourceType;
              l.color = preset.background.color;
              l.gradientTop = preset.background.gradientTop;
              l.gradientBottom = preset.background.gradientBottom;
              if (preset.background.proceduralSet) {
                l.proceduralSet = preset.background.proceduralSet as typeof l.proceduralSet;
              }
              l.mood = preset.background.mood;
            }
          } else if (l.type === "sprite") {
            l.scaleMode = useNearest ? "nearest" : "linear";
            l.pixelSnap = usePixelGrid;
          } else if (l.type === "character") {
            l.scaleMode = useNearest ? "nearest" : "linear";
          } else if (l.type === "text" && op.updateSubtitles) {
            l.fontFamily = preset.typography.headingFont;
            l.color = preset.typography.subtitleColor;
            l.accentColor = preset.palette.accent;
            l.strokeColor = preset.typography.strokeColor;
            l.strokeWidth = Math.min(12, preset.typography.strokeWidth);
            l.uppercase = preset.typography.uppercase;
            if (isKurzgesagt) {
              if (l.variant === "kurzgesagt_card") {
                l.variant = "kinetic_title";
              }
              if (l.backgroundBox) {
                l.backgroundBox.enabled = false;
              }
            }
          }
        }
      }

      if (op.updateTransitions) {
        const nextType = preset.defaultTransition as Project["scenes"][number]["transitionIn"]["type"];
        next.scenes.forEach((sc, idx) => {
          if (idx > 0) {
            sc.transitionIn.type = nextType;
            sc.transitionIn.duration = nextType === "cut" ? 0 : Math.max(0.3, sc.transitionIn.duration);
            sc.transitionIn.accentColor = preset.palette.accent;
            const prev = next.scenes[idx - 1]!;
            prev.transitionOut.type = nextType;
            prev.transitionOut.duration = nextType === "cut" ? 0 : Math.max(0.3, prev.transitionOut.duration);
            prev.transitionOut.accentColor = preset.palette.accent;
          }
        });
      }
      break;
    }

    case "project.setBeatGrid":
      next.beatGrid = op.beatGrid ?? undefined;
      break;
  }

  return ProjectSchema.parse(next);
}

export function applyProjectOperations(project: Project, ops: readonly ProjectOperation[]): Project {
  return ops.reduce((acc, op) => applyProjectOperation(acc, op), project);
}
