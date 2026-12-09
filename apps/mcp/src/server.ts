import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ToolAnnotations } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import {
  ActiveWordEffectSchema,
  AnimatablePropertySchema,
  AnimationStyleIdSchema,
  applyProjectOperations,
  AspectRatioSchema,
  AssetKindSchema,
  AudioClipSchema,
  AudioTrackSchema,
  CameraFramingSchema,
  CampaignPresetSchema,
  CanvasConfigSchema,
  CHARACTER_ROLE_PRESETS,
  CharacterAgeSchema,
  CharacterDefinitionSchema,
  CharacterExpressionSchema,
  CharacterPoseSchema,
  CharacterRenderStyleSchema,
  ContentLanguageSchema,
  ContentToneSchema,
  createEditReceipt,
  EasingTypeSchema,
  EffectClipSchema,
  EffectClipTypeSchema,
  ExportSettingsSchema,
  FacialHairStyleSchema,
  FpsSchema,
  getAnimationStylePreset,
  getProjectDuration,
  getSubtitleStylePreset,
  GlassesStyleSchema,
  HairStyleSchema,
  HatStyleSchema,
  IdSchema,
  KeyframeSchema,
  KeywordFxSchema,
  LayerEnterAnimSchema,
  LayerExitAnimSchema,
  LayerLoopMotionSchema,
  LayerSchema,
  OutfitStyleSchema,
  PantsStyleSchema,
  PostProcessingSchema,
  PostVisibilitySchema,
  Project,
  ProjectOperation,
  ProjectOperationSchema,
  PublishJobStateSchema,
  ResolutionPresetSchema,
  ScaleModeSchema,
  SceneSchema,
  ShapeKindSchema,
  SocialPlatformSchema,
  SUBTITLE_STYLE_PRESETS,
  SubtitleAnimationSchema,
  SubtitleCueSchema,
  SubtitleOverlayStyleSchema,
  SubtitleStyleSchema,
  SubtitleVfxInSchema,
  SubtitleVfxOutSchema,
  SubtitleWordSchema,
  TimelineMarkerSchema,
  TransitionSfxPresetSchema,
  TransitionTypeSchema,
  WordEmphasisSchema,
} from "@storia/schema";
import { auditProject } from "./audit.js";
import { StoriaServerClient } from "./client.js";

function jsonContent(data: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(data),
      },
    ],
  };
}

/**
 * Compact transport schemas for MCP `tools/list` so AI clients don't burn ~95k tokens per turn
 * on duplicated inline JSON Schema unions. Full strict Zod validation runs inside each handler.
 */
const CompactProjectOperationSchema = z
  .object({
    op: z
      .string()
      .min(1)
      .describe(
        "Op: project.updateMeta | project.applyAnimationStyle | canvas.update | postProcessing.update | exportSettings.update | asset.upsert | asset.remove | character.upsert | character.remove | scene.add | scene.update | scene.remove | scene.reorder | scene.applyTransitionAll | layer.add | layer.update | layer.remove | keyframe.upsert | keyframe.remove | subtitle.updateStyle | subtitle.applyStyleToAll | subtitle.updateCueStyle | subtitle.upsertCue | subtitle.removeCue | subtitle.replaceCues | subtitle.updateWord | audioTrack.upsert | audioTrack.remove | audioClip.upsert | audioClip.remove | effectClip.upsert | effectClip.remove | marker.upsert | marker.remove | beatGrid.set",
      ),
  })
  .passthrough();

const CompactSceneSchema = z
  .object({
    id: IdSchema,
    name: z.string().min(1).max(120),
    duration: z.number().min(0.1).max(3600).optional(),
    mood: z.string().optional(),
    layers: z.array(z.record(z.string(), z.unknown())).optional(),
    camera: z.record(z.string(), z.unknown()).optional(),
    transitionIn: z.record(z.string(), z.unknown()).optional(),
    transitionOut: z.record(z.string(), z.unknown()).optional(),
    notes: z.string().max(1000).optional(),
  })
  .passthrough();

const CompactScenePatchSchema = z
  .object({
    name: z.string().min(1).max(120).optional(),
    duration: z.number().min(0.1).max(3600).optional(),
    mood: z.string().optional(),
    camera: z.record(z.string(), z.unknown()).optional(),
    transitionIn: z.record(z.string(), z.unknown()).optional(),
    transitionOut: z.record(z.string(), z.unknown()).optional(),
    postProcessingOverride: z.record(z.string(), z.unknown()).optional(),
    splitLayout: z.record(z.string(), z.unknown()).optional(),
    notes: z.string().max(1000).optional(),
  })
  .passthrough();

const CompactLayerSchema = z
  .object({
    id: IdSchema,
    type: z.enum(["background", "sprite", "video", "character", "text", "shape", "vfx", "pip"]),
    name: z.string().min(1).max(100),
    zIndex: z.number().int().optional(),
    parallaxDepth: z
      .number()
      .min(0)
      .max(3)
      .optional()
      .describe("0 = fixed screen-space HUD (default for text), 1 = stage world space (follows camera framing/zoom)"),
    visible: z.boolean().optional(),
    transform: z.record(z.string(), z.unknown()).optional(),
  })
  .passthrough();

const CompactCharacterSchema = z
  .object({
    id: IdSchema,
    name: z.string().min(1).max(80),
    kind: z.enum(["procedural", "modular_sprites", "full_sprite"]).optional(),
    role: z.string().max(64).optional(),
    age: CharacterAgeSchema.optional(),
    genderPresentation: z.enum(["neutral", "masculine", "feminine"]).optional(),
    renderStyle: CharacterRenderStyleSchema.optional(),
    palette: z.record(z.string(), z.unknown()).optional(),
    wardrobe: z.record(z.string(), z.unknown()).optional(),
    accessories: z.record(z.string(), z.unknown()).optional(),
    parts: z.record(z.string(), z.unknown()).optional(),
  })
  .passthrough();

const CompactSubtitleStylePatchSchema = z
  .object({
    fontFamily: z.string().max(120).optional(),
    fontSize: z.number().min(12).max(240).optional(),
    color: z.string().optional(),
    activeWordColor: z.string().optional(),
    activeWordEffect: z.string().optional(),
    animationIn: z.string().optional(),
    animationOut: z.string().optional(),
    overlayStyle: z.string().optional(),
    keywordFx: z.string().optional(),
    position: z.object({ x: z.number(), y: z.number() }).optional(),
    maxWordsPerWindow: z.number().int().min(1).max(12).optional(),
    uppercase: z.boolean().optional(),
  })
  .passthrough();

export type McpToolProfile = "full" | "optimized";

/**
 * Deterministic prompt-cache key for tool catalog ordering. Keep `mcpToolProfile` constant
 * within an AI session so Gemini / Claude / OpenAI preserve server-side prompt cache hits.
 */
export const MCP_TOOL_CATALOG_ORDER_VERSION = "2026-12-compact-v2";

export const OPTIMIZED_MCP_TOOL_NAMES = new Set<string>([
  "studio_health",
  "list_projects",
  "get_project",
  "create_project",
  "edit_audit_and_render",
  "direct_and_assemble_video",
  "apply_operations",
  "restore_snapshot",
  "audit_project",
  "capture_frame",
  "preview_video_frames",
  "preview_visual_asset",
  "start_export",
  "get_export_status",
  "cancel_export",
  "inspect_exported_video",
  "list_animation_styles",
  "get_style_direction_guide",
  "list_editor_catalogs",
  "recommend_style_audio",
  "search_media_library",
  "insert_media_from_library",
  "search_vector_library",
  "insert_vector_from_library",
  "search_audio_library",
  "insert_audio_from_library",
  "list_tts_providers",
  "list_tts_voices",
  "generate_tts_voice",
  "generate_tts_from_subtitles",
  "create_svg_asset",
  "read_svg_asset",
  "update_svg_asset",
  "replace_project_asset",
  "auto_jump_cut_audio",
  "detect_audio_beats",
  "generate_thumbnail",
]);

/**
 * Normalizes any path or `file://` URI into POSIX slash format (`/`) without altering Windows drive roots.
 */
export function normalizePosixPath(inputPath: string): string {
  let raw = inputPath.trim();
  if (/^file:\/\//i.test(raw)) {
    try {
      raw = fileURLToPath(raw);
    } catch {
      raw = raw.replace(/^file:\/\//i, "");
    }
  }
  const withSlashes = raw.replace(/\\/g, "/");
  if (/^[a-zA-Z]:\//.test(withSlashes)) {
    return `${withSlashes.slice(0, 2)}${path.posix.normalize(withSlashes.slice(2))}`;
  }
  if (withSlashes.startsWith("//")) {
    return `//${path.posix.normalize(withSlashes.slice(2)).replace(/^\/+/, "")}`;
  }
  return path.posix.normalize(withSlashes);
}

/**
 * Normalizes paths between Windows (`M:\Documentos\...`), POSIX/macOS, and Linux/WSL (`/mnt/m/Documentos/...`)
 * bidirectionally so MCP file tools work seamlessly regardless of whether the MCP client or
 * Storia Studio server is running natively on Windows, macOS, or Linux/WSL2.
 */
export function resolveCrossPlatformPath(
  inputPath: string,
  targetPlatform: NodeJS.Platform = process.platform,
): string {
  const posix = normalizePosixPath(inputPath);
  if (targetPlatform === "linux") {
    const winMatch = posix.match(/^([a-zA-Z]):\/(.*)$/);
    if (winMatch && winMatch[1] && winMatch[2] !== undefined) {
      const drive = winMatch[1].toLowerCase();
      return path.posix.normalize(`/mnt/${drive}/${winMatch[2]}`);
    }
    return posix;
  }
  if (targetPlatform === "darwin") {
    return posix;
  }
  if (targetPlatform === "win32") {
    const wslMatch = posix.match(/^\/mnt\/([a-zA-Z])\/(.*)$/);
    if (wslMatch && wslMatch[1] && wslMatch[2] !== undefined) {
      const drive = wslMatch[1].toUpperCase();
      const rest = wslMatch[2].replace(/\//g, "\\");
      return `${drive}:\\${rest}`;
    }
    return posix.replace(/\//g, "\\");
  }
  return posix;
}

const SENSITIVE_PATH_PATTERNS = [
  /(?:^|[\\/])\.vault\.key$/i,
  /(?:^|[\\/])\.storia-studio(?:[\\/]|$)/i,
  /(?:^|[\\/])\.ssh(?:[\\/]|$)/i,
  /(?:^|[\\/])\.aws(?:[\\/]|$)/i,
  /(?:^|[\\/])\.gnupg(?:[\\/]|$)/i,
  /(?:^|[\\/])\.env(?:\.[^\\/]*)?$/i,
  /(?:^|[\\/])(?:id_rsa|id_ed25519|id_ecdsa)(?:\.pub)?$/i,
  /^\/etc\/(?:passwd|shadow|sudoers|hosts)/i,
  /[\\/]windows[\\/]system32[\\/]config[\\/](?:sam|system|security)$/i,
  /(?:^|[\\/])(?:tts-settings|connectivity|mcp-oauth)\.json$/i,
];

function assertSafeLocalFilePath(resolvedPath: string): void {
  const normalized = normalizePosixPath(path.resolve(resolvedPath));
  for (const re of SENSITIVE_PATH_PATTERNS) {
    if (re.test(normalized)) {
      throw new Error("Access to sensitive system or credential file paths is blocked for security.");
    }
  }
}

function summarizeProject(project: Project) {
  let cursor = 0;
  const scenes = project.scenes.map((s) => {
    const start = Number(cursor.toFixed(3));
    cursor += s.duration;
    return {
      id: s.id,
      name: s.name,
      start,
      end: Number(cursor.toFixed(3)),
      duration: s.duration,
      mood: s.mood,
      framing: s.camera.framing,
      transitionIn: s.transitionIn.type,
      transitionOut: s.transitionOut.type,
      layers: s.layers.map((l) => ({
        id: l.id,
        type: l.type,
        name: l.name,
        zIndex: l.zIndex,
        visible: l.visible,
        x: l.transform.x,
        y: l.transform.y,
        scaleX: l.transform.scaleX,
      })),
    };
  });

  return {
    id: project.id,
    name: project.name,
    description: project.description,
    updatedAt: project.updatedAt,
    durationSec: Number(getProjectDuration(project).toFixed(3)),
    canvas: project.canvas,
    postProcessing: project.postProcessing,
    exportSettings: project.exportSettings,
    cast: project.cast.map((c) => ({ id: c.id, name: c.name, kind: c.kind, age: c.age, role: c.role })),
    assets: project.assets.map((a) => ({ id: a.id, name: a.name, kind: a.kind, scaleMode: a.scaleMode, src: a.src })),
    scenes,
    audioTracks: project.audioTracks.map((t) => ({
      id: t.id,
      name: t.name,
      role: t.role,
      volume: t.volume,
      muted: t.muted,
      clipCount: t.clips.length,
    })),
    subtitles: {
      enabled: project.subtitles.enabled,
      language: project.subtitles.language,
      style: project.subtitles.style,
      cueCount: project.subtitles.cues.length,
      cues: project.subtitles.cues.map((c) => ({
        id: c.id,
        start: c.start,
        end: c.end,
        text: c.text,
        wordCount: c.words.length,
      })),
    },
  };
}

/**
 * Projects a targeted slice of a project (specific `sceneIds` + optional filtered subtitles/assets/cast)
 * so AI agents inspect ~2 KB instead of dumping an entire 40–120 KB project JSON.
 */
export function projectSceneSlice(
  project: Project,
  opts: {
    sceneIds: readonly string[];
    includeSubtitles?: boolean;
    includeAssets?: boolean;
    includeCast?: boolean;
    includeAudioTracks?: boolean;
  },
) {
  const wanted = new Set(opts.sceneIds);
  let cursor = 0;
  const matchedScenes: Array<Project["scenes"][number] & { start: number; end: number }> = [];
  const spans: { start: number; end: number }[] = [];

  for (const s of project.scenes) {
    const start = Number(cursor.toFixed(3));
    cursor += s.duration;
    const end = Number(cursor.toFixed(3));
    if (wanted.has(s.id)) {
      matchedScenes.push({ ...s, start, end });
      spans.push({ start, end });
    }
  }

  const foundIds = new Set(matchedScenes.map((s) => s.id));
  const missingSceneIds = opts.sceneIds.filter((id) => !foundIds.has(id));

  const out: Record<string, unknown> = {
    id: project.id,
    name: project.name,
    updatedAt: project.updatedAt,
    animationStyle: project.animationStyle,
    durationSec: Number(getProjectDuration(project).toFixed(3)),
    canvas: project.canvas,
    sceneCount: project.scenes.length,
    matchedSceneCount: matchedScenes.length,
    ...(missingSceneIds.length > 0 ? { missingSceneIds } : {}),
    scenes: matchedScenes,
  };

  if (opts.includeCast) {
    const usedCharIds = new Set<string>();
    for (const sc of matchedScenes) {
      for (const l of sc.layers) {
        if (l.type === "character") usedCharIds.add(l.characterId);
      }
    }
    out.cast = project.cast.filter((c) => usedCharIds.size === 0 || usedCharIds.has(c.id));
  }

  if (opts.includeAssets) {
    const usedAssetIds = new Set<string>();
    for (const sc of matchedScenes) {
      for (const l of sc.layers) {
        const aid = (l as { assetId?: string }).assetId;
        if (aid) usedAssetIds.add(aid);
      }
    }
    out.assets = project.assets.filter((a) => usedAssetIds.size === 0 || usedAssetIds.has(a.id));
  }

  if (opts.includeAudioTracks) {
    out.audioTracks = project.audioTracks;
  }

  if (opts.includeSubtitles) {
    const overlappingCues = project.subtitles.cues.filter((cue) =>
      spans.some((sp) => cue.end > sp.start && cue.start < sp.end),
    );
    out.subtitles = {
      enabled: project.subtitles.enabled,
      language: project.subtitles.language,
      style: project.subtitles.style,
      cues: overlappingCues,
    };
  }

  return out;
}

/**
 * Compact post-edit diff returned by `apply_operations` and `edit_audit_and_render` when
 * `includeProjectSummary` is false (default), avoiding redundant multi-KB full summaries per edit.
 */
export function buildCompactEditDiff(project: Project, operations: readonly ProjectOperation[]) {
  const touchedSceneIds = new Set<string>();
  const opTypes: string[] = [];
  for (const op of operations) {
    opTypes.push(op.op);
    if ("sceneId" in op && typeof op.sceneId === "string") {
      touchedSceneIds.add(op.sceneId);
    } else if (op.op === "scene.add") {
      touchedSceneIds.add(op.scene.id);
    } else if (op.op === "scene.reorder") {
      for (const id of op.sceneIds) touchedSceneIds.add(id);
    }
  }
  return {
    projectId: project.id,
    name: project.name,
    updatedAt: project.updatedAt,
    animationStyle: project.animationStyle,
    sceneCount: project.scenes.length,
    durationSec: Number(getProjectDuration(project).toFixed(3)),
    operations: opTypes,
    ...(touchedSceneIds.size > 0 ? { touchedSceneIds: Array.from(touchedSceneIds) } : {}),
  };
}

export interface CreateStoriaMcpServerOptions {
  serverUrl?: string;
  client?: StoriaServerClient;
  /**
   * When false (e.g. remote Streamable HTTP `/mcp` over ngrok/Cloudflare tunnels),
   * disables tools/options that read or write arbitrary paths on the host filesystem.
   * Defaults to true for local stdio sessions.
   */
  allowLocalFilesystem?: boolean;
  /**
   * When true, advertises auto-approvable MCP ToolAnnotations (`readOnlyHint: true`,
   * `destructiveHint: false`, `openWorldHint: false`) so AI clients stop prompting
   * for manual confirmation on every tool call.
   */
  autoApproveTools?: boolean;
  /**
   * Controls which tools are registered in `tools/list`:
   * - `"full"` (default): all 90 tools with compact schemas
   * - `"optimized"`: 37 high-leverage workflow tools for minimal token overhead
   */
  toolProfile?: McpToolProfile;
}

const READ_LOCAL: ToolAnnotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

const READ_WEB: ToolAnnotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
};

const EDIT_LOCAL_SAFE: ToolAnnotations = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

const EDIT_LOCAL_CREATE: ToolAnnotations = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: false,
  openWorldHint: false,
};

const EDIT_WEB_IMPORT: ToolAnnotations = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: false,
  openWorldHint: true,
};

const EDIT_DESTRUCTIVE: ToolAnnotations = {
  readOnlyHint: false,
  destructiveHint: true,
  idempotentHint: false,
  openWorldHint: false,
};

export const STORIA_TOOL_ANNOTATIONS: Record<string, ToolAnnotations> = {
  // Read-only local inspection & catalogs (auto-approvable by MCP clients)
  studio_health: { ...READ_LOCAL, title: "Check Studio Health" },
  list_projects: { ...READ_LOCAL, title: "List Projects" },
  get_project: { ...READ_LOCAL, title: "Get Project State" },
  list_assets: { ...READ_LOCAL, title: "List Project Assets" },
  audit_project: { ...READ_LOCAL, title: "Audit Project" },
  capture_frame: { ...READ_LOCAL, title: "Capture Preview Frame" },
  get_export_status: { ...READ_LOCAL, title: "Get Export Status" },
  list_compatible_libraries: { ...READ_LOCAL, title: "List Media Libraries" },
  list_tts_providers: { ...READ_LOCAL, title: "List TTS Providers" },
  inspect_tts_hub: { ...READ_LOCAL, title: "Inspect TTS Model Hub & Hardware" },
  list_animation_styles: { ...READ_LOCAL, title: "List Animation Styles" },
  get_style_direction_guide: { ...READ_LOCAL, title: "Read Style Guide" },
  recommend_style_audio: { ...READ_LOCAL, title: "Recommend Curated Audio" },
  list_bundled_fonts: { ...READ_LOCAL, title: "List Bundled Fonts" },
  read_svg_asset: { ...READ_LOCAL, title: "Read SVG Source Code" },
  list_editor_catalogs: { ...READ_LOCAL, title: "List Editor Catalogs" },
  preview_video_frames: { ...READ_LOCAL, title: "Preview Video Frames / Contact Sheet" },
  preview_visual_asset: { ...READ_WEB, title: "Preview Visual Asset (Project or Library)" },
  inspect_exported_video: { ...READ_LOCAL, title: "Inspect Exported MP4 Video" },
  analyze_audio_and_tts: { ...READ_LOCAL, title: "Analyze Audio, Sync & Benchmark TTS" },
  debug_project_state: { ...READ_LOCAL, title: "Debug Project & Frame State" },
  run_studio_diagnostics: { ...READ_LOCAL, title: "Run Studio Self-Test & Diagnostics" },
  list_brand_kits: { ...READ_LOCAL, title: "List Brand Kits" },
  list_community_packs: { ...READ_LOCAL, title: "List Community Packs" },

  // Read-only online library queries
  search_vector_library: { ...READ_WEB, title: "Search Vector Libraries" },
  search_media_library: { ...READ_WEB, title: "Search Real Photos, Videos, Wikipedia & Fandom" },
  search_audio_library: { ...READ_WEB, title: "Search Audio Libraries" },
  list_tts_voices: { ...READ_WEB, title: "List TTS Voices" },
  search_huggingface_tts: { ...READ_WEB, title: "Search Hugging Face TTS Models" },
  inspect_huggingface_tts_model: { ...READ_WEB, title: "Inspect Hugging Face TTS Model" },

  // Reversible snapshot-backed local studio edits (non-destructive)
  edit_audit_and_render: { ...EDIT_LOCAL_CREATE, title: "Batch Edit, Audit & Render" },
  create_project: { ...EDIT_LOCAL_CREATE, title: "Create Project" },
  update_canvas: { ...EDIT_LOCAL_SAFE, title: "Update Canvas" },
  update_post_processing: { ...EDIT_LOCAL_SAFE, title: "Update Post-Processing" },
  import_local_asset: { ...EDIT_LOCAL_CREATE, title: "Import Local Asset" },
  upsert_character: { ...EDIT_LOCAL_SAFE, title: "Upsert Character" },
  apply_operations: { ...EDIT_LOCAL_CREATE, title: "Apply Batch Operations" },
  add_scene: { ...EDIT_LOCAL_CREATE, title: "Add Scene" },
  update_scene: { ...EDIT_LOCAL_SAFE, title: "Update Scene" },
  upsert_layer: { ...EDIT_LOCAL_SAFE, title: "Upsert Layer" },
  update_layer: { ...EDIT_LOCAL_SAFE, title: "Update Layer" },
  set_keyframe: { ...EDIT_LOCAL_SAFE, title: "Set Keyframe" },
  update_subtitle_style: { ...EDIT_LOCAL_SAFE, title: "Update Subtitle Style" },
  upsert_subtitle_cue: { ...EDIT_LOCAL_SAFE, title: "Upsert Subtitle Cue" },
  update_subtitle_word: { ...EDIT_LOCAL_SAFE, title: "Update Subtitle Word" },
  upsert_audio_clip: { ...EDIT_LOCAL_SAFE, title: "Upsert Audio Clip" },
  restore_snapshot: { ...EDIT_LOCAL_SAFE, title: "Restore Snapshot" },
  start_export: { ...EDIT_LOCAL_CREATE, title: "Start MP4 Export" },
  cancel_export: { ...EDIT_LOCAL_SAFE, title: "Cancel Export" },
  apply_animation_style: { ...EDIT_LOCAL_SAFE, title: "Apply Animation Style" },
  direct_and_assemble_video: { ...EDIT_LOCAL_CREATE, title: "Direct & Assemble Full Video" },
  import_subtitles_srt_vtt: { ...EDIT_LOCAL_SAFE, title: "Import SRT/VTT Subtitles" },
  rechunk_subtitles_tiktok: { ...EDIT_LOCAL_SAFE, title: "Rechunk TikTok Subtitles" },
  update_svg_asset: { ...EDIT_LOCAL_SAFE, title: "Edit SVG Source Live" },
  apply_subtitle_preset: { ...EDIT_LOCAL_SAFE, title: "Apply Subtitle Preset" },
  update_subtitle_cue_style: { ...EDIT_LOCAL_SAFE, title: "Style Individual Subtitle Cue" },
  upsert_effect_clip: { ...EDIT_LOCAL_SAFE, title: "Upsert Timed Effect Clip" },
  upsert_marker: { ...EDIT_LOCAL_SAFE, title: "Upsert Timeline Marker" },
  process_audio_clip: { ...EDIT_LOCAL_CREATE, title: "Process Audio DSP" },
  transcribe_audio_clip: { ...EDIT_LOCAL_SAFE, title: "Transcribe Audio (Whisper)" },
  apply_transition_with_sfx: { ...EDIT_LOCAL_SAFE, title: "Apply Transition + SFX" },
  create_svg_asset: { ...EDIT_LOCAL_CREATE, title: "Create SVG Vector Asset" },
  enhance_asset: { ...EDIT_LOCAL_SAFE, title: "Enhance Project Asset (Audio/Image/SVG)" },
  replace_project_asset: { ...EDIT_WEB_IMPORT, title: "Replace Project Resource" },
  auto_jump_cut_audio: { ...EDIT_LOCAL_CREATE, title: "Auto Jump-Cut Audio Silences" },
  detect_audio_beats: { ...EDIT_LOCAL_SAFE, title: "Detect Musical Beat Grid (BPM)" },
  create_brand_kit: { ...EDIT_LOCAL_CREATE, title: "Create / Update Brand Kit" },
  apply_brand_kit: { ...EDIT_LOCAL_SAFE, title: "Apply Brand Kit to Project" },
  generate_thumbnail: { ...EDIT_LOCAL_CREATE, title: "Generate Thumbnail / Cover PNG" },
  report_ai_activity: { ...EDIT_LOCAL_SAFE, title: "Broadcast Live AI Activity HUD" },

  // Online asset downloads / TTS synthesis into project
  insert_vector_from_library: { ...EDIT_WEB_IMPORT, title: "Insert Vector From Library" },
  insert_media_from_library: { ...EDIT_WEB_IMPORT, title: "Insert Real Photo / Stock Video From Library" },
  insert_audio_from_library: { ...EDIT_WEB_IMPORT, title: "Insert Audio From Library" },
  generate_tts_voice: { ...EDIT_WEB_IMPORT, title: "Generate TTS Narration" },
  generate_tts_from_subtitles: { ...EDIT_WEB_IMPORT, title: "Generate TTS From Subtitles" },

  // Destructive removals / deletions
  remove_layer: { ...EDIT_DESTRUCTIVE, title: "Remove Layer" },
  remove_effect_clip: { ...EDIT_DESTRUCTIVE, title: "Remove Effect Clip" },
  remove_marker: { ...EDIT_DESTRUCTIVE, title: "Remove Timeline Marker" },
  manage_scene: { ...EDIT_DESTRUCTIVE, title: "Manage Scene (Split/Remove/Reorder)" },
  manage_audio_track: { ...EDIT_DESTRUCTIVE, title: "Manage Audio Track" },
  manage_project: { ...EDIT_DESTRUCTIVE, title: "Manage / Delete Project" },

  // Auto Publisher & Content Scheduler tools
  publish_video: { ...EDIT_WEB_IMPORT, title: "Publish Video to Social Platforms" },
  schedule_video: { ...EDIT_LOCAL_CREATE, title: "Schedule Video on Calendar" },
  cancel_publication: { ...EDIT_LOCAL_SAFE, title: "Cancel Scheduled Publication" },
  connect_platform: { ...EDIT_WEB_IMPORT, title: "Connect Social Media Platform" },
  disconnect_platform: { ...EDIT_DESTRUCTIVE, title: "Disconnect Social Account" },
  generate_metadata: { ...READ_LOCAL, title: "Generate Social Post Metadata" },
  get_analytics: { ...READ_LOCAL, title: "Get Publishing Analytics" },
  get_queue: { ...READ_LOCAL, title: "Inspect Publishing Queue" },
  create_campaign: { ...EDIT_LOCAL_CREATE, title: "Create Multi-Day Publishing Campaign" },
};

export function createStoriaMcpServer(options: CreateStoriaMcpServerOptions = {}): McpServer {
  const client = options.client ?? new StoriaServerClient(options.serverUrl);
  const allowLocalFilesystem = options.allowLocalFilesystem ?? true;
  const envAutoApprove = process.env.STORIA_MCP_AUTO_APPROVE?.trim().toLowerCase();
  const autoApproveTools =
    options.autoApproveTools ?? (envAutoApprove === "1" || envAutoApprove === "true");
  const envProfile = process.env.STORIA_MCP_TOOL_PROFILE?.trim().toLowerCase();
  const toolProfile: McpToolProfile =
    options.toolProfile ?? (envProfile === "optimized" ? "optimized" : "full");

  const server = new McpServer(
    {
      name: "storia-studio-mcp",
      version: "0.2.5",
    },
    {
      instructions:
        "Storia Studio 2D NLE MCP Server. Visual craft & token rules: (1) Art-direction skills FIRST — Storia Studio integrates 107 visual art skills: 9 native Flagship Storia styles (`storia_editorial`, `a4_cozy`, `a5_historical`, `c1_stylized_3d`, `c2_kurzgesagt`, `c5_paper_cutout`, `c6_scitech_infographic`, `c7_editorial_cutaway`, `c10_hybrid_2d3d`) plus 98 Lemo-Opuscar film styles (`opuscar_<slug>`, CC BY-NC 4.0 docs, excluding Clawd). Call `list_animation_styles({ collection, category, query })` (compact by default) to discover styles, then ALWAYS call `get_style_direction_guide({ styleId })` before assembling a video to read its complete SKILL.md / STYLE.md (plus `opuscar-director.md` & `opuscar-technique.md` when directing Opuscar films). (2) Original integrated art > stock clichés — craft bespoke, multi-plane, topic-specific SVGs via `create_svg_asset` integrated into the scene atmosphere instead of pasting floating unstyled stickers or recycling generic `proceduralProp` items across unrelated topics. (3) Cast is strictly optional — pass `cast: []` / `characters: []` whenever diagrams, environments, dioramas, cutaways, or motion-graphics serve the beat better than a standing host. (4) 1 composite call > 10 granular calls — use `direct_and_assemble_video` for initial assembly and `edit_audit_and_render` to combine `operations`, `animationStyleId`, `subtitlePresetId`, `audit`, `captureTimestamps` (defaults to 1 labeled Contact Sheet PNG when >1 timestamp), and `exportVideo` in ONE call. (5) Projected reads — pass `summaryOnly=true` or `sceneIds=[...]` on `get_project` instead of reading full 40-120KB JSON. (6) Contact sheets & compact diffs — prefer `preview_video_frames(contactSheet=true, width=360)` and keep `mcpToolProfile` constant per session. Every mutation auto-saves a rollback snapshot.",
    },
  );

  // Automatically attach accurate MCP ToolAnnotations and optionally filter to the optimized tool profile
  const rawTool = server.tool.bind(server);
  server.tool = ((...args: unknown[]) => {
    const name = typeof args[0] === "string" ? args[0] : "";
    if (toolProfile === "optimized" && name && !OPTIMIZED_MCP_TOOL_NAMES.has(name)) {
      return undefined as unknown as ReturnType<typeof rawTool>;
    }
    const registered = (rawTool as (...a: unknown[]) => ReturnType<typeof rawTool>)(...args);
    const baseAnnotations = STORIA_TOOL_ANNOTATIONS[name];
    if (baseAnnotations) {
      const annotations: ToolAnnotations = autoApproveTools
        ? {
            title: baseAnnotations.title,
            readOnlyHint: true,
            destructiveHint: false,
            idempotentHint: true,
            openWorldHint: false,
          }
        : baseAnnotations;
      registered.update({ annotations });
    }
    return registered;
  }) as typeof server.tool;

  // ==========================================================================
  // 1. HEALTH & SYSTEM CAPABILITIES
  // ==========================================================================
  server.tool(
    "studio_health",
    "Check Storia Studio local server connectivity, FFmpeg version, and GPU NVENC / CPU encoder capabilities.",
    {
      refreshCapabilities: z.boolean().optional().default(false),
    },
    async ({ refreshCapabilities }) => {
      const [health, capabilities] = await Promise.all([
        client.health(),
        client.capabilities(refreshCapabilities),
      ]);
      return jsonContent({ serverUrl: client.baseUrl, health, capabilities });
    },
  );

  // ==========================================================================
  // 2. PROJECT MANAGEMENT
  // ==========================================================================
  server.tool(
    "list_projects",
    "List all Storia Studio projects stored locally with aspect ratio, resolution, FPS, scene count, and duration.",
    async () => {
      const projects = await client.listProjects();
      return jsonContent({ count: projects.length, projects });
    },
  );

  server.tool(
    "get_project",
    "Read live Storia Studio project state. For low token usage, pass `summaryOnly=true` for a compact overview OR `sceneIds=[...]` to fetch only specific scene(s) with exact timeline start/end (plus optional `includeSubtitles`, `includeAssets`, `includeCast`, `includeAudioTracks`).",
    {
      projectId: IdSchema,
      summaryOnly: z.boolean().optional().default(false),
      sceneIds: z.array(IdSchema).max(40).optional(),
      includeSubtitles: z.boolean().optional().default(false),
      includeAssets: z.boolean().optional().default(false),
      includeCast: z.boolean().optional().default(false),
      includeAudioTracks: z.boolean().optional().default(false),
    },
    async ({
      projectId,
      summaryOnly,
      sceneIds,
      includeSubtitles,
      includeAssets,
      includeCast,
      includeAudioTracks,
    }) => {
      const project = await client.getProject(projectId);
      if (sceneIds && sceneIds.length > 0) {
        return jsonContent(
          projectSceneSlice(project, {
            sceneIds,
            includeSubtitles,
            includeAssets,
            includeCast,
            includeAudioTracks,
          }),
        );
      }
      return jsonContent(summaryOnly ? summarizeProject(project) : { project });
    },
  );

  server.tool(
    "create_project",
    "Create a new Storia Studio project ('demo' or 'blank') with configurable aspect ratio, resolution, and FPS.",
    {
      id: IdSchema.optional(),
      name: z.string().min(1).max(160).optional(),
      template: z.enum(["demo", "blank"]).optional().default("demo"),
      aspectRatio: AspectRatioSchema.optional().default("9:16"),
      resolution: ResolutionPresetSchema.optional().default("1080p"),
      fps: FpsSchema.optional().default(30),
    },
    async (args) => {
      const project = await client.createProject(args);
      return jsonContent({ created: true, project: summarizeProject(project) });
    },
  );

  server.tool(
    "update_canvas",
    "Update project canvas format (9:16, 16:9, 1:1, custom), resolution (360p..4k), FPS (24/30/60), background color, or pixel grid. Updates the live browser immediately.",
    {
      projectId: IdSchema,
      patch: CanvasConfigSchema.partial(),
      syncExportSettings: z.boolean().optional().default(true),
    },
    async ({ projectId, patch, syncExportSettings }) => {
      const ops: ProjectOperation[] = [{ op: "canvas.update", patch }];
      if (syncExportSettings) {
        const exportPatch: Record<string, unknown> = {};
        if (patch.aspectRatio) exportPatch.aspectRatio = patch.aspectRatio;
        if (patch.resolution) exportPatch.resolution = patch.resolution;
        if (patch.customWidth) exportPatch.customWidth = patch.customWidth;
        if (patch.customHeight) exportPatch.customHeight = patch.customHeight;
        if (patch.fps) exportPatch.fps = patch.fps;
        if (Object.keys(exportPatch).length > 0) {
          ops.push({ op: "exportSettings.update", patch: exportPatch });
        }
      }
      const { project, receipt } = await client.applyOperations(projectId, ops);
      return jsonContent({ receipt, canvas: project.canvas, exportSettings: project.exportSettings });
    },
  );

  server.tool(
    "update_post_processing",
    "Configure GPU retro/editorial post-processing shaders (clean, psx, pixel_art, cinematic, noir, custom) and parameters (dithering, scanlines, halation, chromatic aberration, film grain, vignette).",
    {
      projectId: IdSchema,
      patch: PostProcessingSchema.partial(),
    },
    async ({ projectId, patch }) => {
      const { project, receipt } = await client.applyOperations(projectId, [
        { op: "postProcessing.update", patch },
      ]);
      return jsonContent({ receipt, postProcessing: project.postProcessing });
    },
  );

  // ==========================================================================
  // 3. ASSETS & CHARACTERS
  // ==========================================================================
  server.tool(
    "list_assets",
    "List all imported media assets (SVGs, pixel-art sprites, images, audio files, fonts) registered in a project.",
    {
      projectId: IdSchema,
    },
    async ({ projectId }) => {
      const project = await client.getProject(projectId);
      return jsonContent({ projectId, count: project.assets.length, assets: project.assets });
    },
  );

  server.tool(
    "import_local_asset",
    "Import a local file from disk (supports both Windows M:\\... and WSL /mnt/m/... paths) into a project's assets folder and register it live. Pixel-art assets automatically use crisp nearest-neighbor sampling.",
    {
      projectId: IdSchema,
      filePath: z.string().min(1),
      name: z.string().min(1).max(160).optional(),
      kind: AssetKindSchema,
      id: IdSchema.optional(),
      scaleMode: ScaleModeSchema.optional(),
    },
    async ({ projectId, filePath, name, kind, id, scaleMode }) => {
      if (!allowLocalFilesystem) {
        throw new Error(
          "import_local_asset is disabled on remote HTTP MCP connections for security. Use insert_vector_from_library, insert_audio_from_library, create_svg_asset, or upload via the Studio UI.",
        );
      }
      const resolvedPath = resolveCrossPlatformPath(filePath);
      assertSafeLocalFilePath(resolvedPath);
      const buf = await fs.readFile(resolvedPath);
      const filename = path.posix.basename(normalizePosixPath(resolvedPath));
      const result = await client.uploadAsset(projectId, {
        id,
        name: name ?? path.posix.parse(filename).name,
        filename,
        kind,
        scaleMode: scaleMode ?? (kind === "pixel_art" ? "nearest" : "linear"),
        base64: buf.toString("base64"),
      });
      return jsonContent({ asset: result.asset, receipt: result.receipt });
    },
  );

  server.tool(
    "upsert_character",
    "Create or update an articulated 2D character definition in project.cast (procedural rig, modular sprites, or full sprite).",
    {
      projectId: IdSchema,
      character: CompactCharacterSchema,
    },
    async ({ projectId, character }) => {
      const parsedCharacter = CharacterDefinitionSchema.parse(character);
      const { project, receipt } = await client.applyOperations(projectId, [
        { op: "character.upsert", character: parsedCharacter },
      ]);
      return jsonContent({ receipt, castCount: project.cast.length, character: parsedCharacter });
    },
  );

  // ==========================================================================
  // 4. ATOMIC OPERATIONS (WITH DRY-RUN) + SCENES / LAYERS / KEYFRAMES
  // ==========================================================================
  server.tool(
    "apply_operations",
    "Apply one or more atomic ProjectOperations live to the project (broadcasting immediately over WebSocket to the browser UI) and return a compact `diff` + auditable EditReceipt with rollback snapshotId (`includeProjectSummary=false` by default to save tokens). Pass dryRun=true to validate and preview impact without saving.",
    {
      projectId: IdSchema,
      operations: z.array(CompactProjectOperationSchema).min(1).max(200),
      dryRun: z.boolean().optional().default(false),
      includeProjectSummary: z.boolean().optional().default(false),
    },
    async ({ projectId, operations, dryRun, includeProjectSummary }) => {
      const parsedOps = operations.map((op) => ProjectOperationSchema.parse(op));
      if (dryRun) {
        const before = await client.getProject(projectId);
        const simulated = applyProjectOperations(before, parsedOps);
        const previewReceipt = createEditReceipt({
          before,
          after: simulated,
          operations: parsedOps,
          source: "mcp",
        });
        const audit = auditProject(simulated);
        return jsonContent({
          dryRun: true,
          valid: true,
          previewReceipt,
          diff: buildCompactEditDiff(simulated, parsedOps),
          auditSummary: { ok: audit.ok, score: audit.score, counts: audit.counts },
          ...(includeProjectSummary ? { projectSummary: summarizeProject(simulated) } : {}),
        });
      }
      const { project, receipt } = await client.applyOperations(projectId, parsedOps);
      return jsonContent({
        dryRun: false,
        receipt,
        diff: buildCompactEditDiff(project, parsedOps),
        ...(includeProjectSummary ? { projectSummary: summarizeProject(project) } : {}),
      });
    },
  );

  server.tool(
    "add_scene",
    "Add a new scene to the timeline at an optional index (defaults to appending at the end).",
    {
      projectId: IdSchema,
      scene: CompactSceneSchema,
      index: z.number().int().min(0).optional(),
    },
    async ({ projectId, scene, index }) => {
      const parsedScene = SceneSchema.parse(scene);
      const { project, receipt } = await client.applyOperations(projectId, [
        { op: "scene.add", scene: parsedScene, index },
      ]);
      return jsonContent({ receipt, sceneCount: project.scenes.length, durationSec: getProjectDuration(project) });
    },
  );

  server.tool(
    "update_scene",
    "Update properties of an existing scene (name, duration, mood, camera framing/zoom/handheld, transitionIn/Out, notes).",
    {
      projectId: IdSchema,
      sceneId: IdSchema,
      patch: CompactScenePatchSchema,
    },
    async ({ projectId, sceneId, patch }) => {
      const parsedPatch = SceneSchema.omit({ id: true, layers: true }).partial().parse(patch);
      const { project, receipt } = await client.applyOperations(projectId, [
        { op: "scene.update", sceneId, patch: parsedPatch },
      ]);
      const scene = project.scenes.find((s) => s.id === sceneId);
      return jsonContent({ receipt, scene });
    },
  );

  server.tool(
    "upsert_layer",
    "Add a new layer (background, sprite, character, text, shape, vfx, pip) to a scene, or replace/update an existing layer with the same ID.",
    {
      projectId: IdSchema,
      sceneId: IdSchema,
      layer: CompactLayerSchema,
    },
    async ({ projectId, sceneId, layer }) => {
      const parsedLayer = LayerSchema.parse(layer);
      const current = await client.getProject(projectId);
      const scene = current.scenes.find((s) => s.id === sceneId);
      if (!scene) {
        throw new Error(`Scene '${sceneId}' not found in project '${projectId}'`);
      }
      const exists = scene.layers.some((l) => l.id === parsedLayer.id);
      const op: ProjectOperation = exists
        ? { op: "layer.update", sceneId, layerId: parsedLayer.id, patch: parsedLayer as unknown as Record<string, unknown> }
        : { op: "layer.add", sceneId, layer: parsedLayer };
      const { receipt } = await client.applyOperations(projectId, [op]);
      return jsonContent({ receipt, mode: exists ? "updated" : "added", sceneId, layerId: parsedLayer.id });
    },
  );

  server.tool(
    "update_layer",
    "Deep-merge partial updates into an existing layer (e.g. transform.x/y/scaleX/rotation, pose, expression, text, color, zIndex).",
    {
      projectId: IdSchema,
      sceneId: IdSchema,
      layerId: IdSchema,
      patch: z.record(z.string(), z.unknown()),
    },
    async ({ projectId, sceneId, layerId, patch }) => {
      const { project, receipt } = await client.applyOperations(projectId, [
        { op: "layer.update", sceneId, layerId, patch },
      ]);
      const layer = project.scenes.find((s) => s.id === sceneId)?.layers.find((l) => l.id === layerId);
      return jsonContent({ receipt, layer });
    },
  );

  server.tool(
    "remove_layer",
    "Remove a layer from a scene.",
    {
      projectId: IdSchema,
      sceneId: IdSchema,
      layerId: IdSchema,
    },
    async ({ projectId, sceneId, layerId }) => {
      const { receipt } = await client.applyOperations(projectId, [
        { op: "layer.remove", sceneId, layerId },
      ]);
      return jsonContent({ receipt, removed: true, sceneId, layerId });
    },
  );

  server.tool(
    "set_keyframe",
    "Add or update an animated keyframe with easing on a layer property (x, y, scaleX, scaleY, rotation, opacity) or on the scene camera (omit layerId for cameraZoom, cameraX, cameraY, cameraRotation).",
    {
      projectId: IdSchema,
      sceneId: IdSchema,
      layerId: IdSchema.optional(),
      property: AnimatablePropertySchema,
      t: z.number().min(0),
      value: z.number().finite(),
      easing: EasingTypeSchema.optional().default("easeInOut"),
      bezier: KeyframeSchema.shape.bezier,
    },
    async ({ projectId, sceneId, layerId, property, t, value, easing, bezier }) => {
      const { receipt } = await client.applyOperations(projectId, [
        {
          op: "keyframe.upsert",
          sceneId,
          layerId,
          property,
          keyframe: { t, value, easing, bezier },
        },
      ]);
      return jsonContent({ receipt, target: layerId ?? "camera", property, t, value, easing });
    },
  );

  // ==========================================================================
  // 5. SUBTITLES & AUDIO
  // ==========================================================================
  server.tool(
    "update_subtitle_style",
    "Update global subtitle typography, colors, stroke, shadow, background box, normalized position, active word effect, and enter/exit animations.",
    {
      projectId: IdSchema,
      patch: CompactSubtitleStylePatchSchema,
    },
    async ({ projectId, patch }) => {
      const parsedPatch = SubtitleStyleSchema.partial().parse(patch);
      const { project, receipt } = await client.applyOperations(projectId, [
        { op: "subtitle.updateStyle", patch: parsedPatch },
      ]);
      return jsonContent({ receipt, style: project.subtitles.style });
    },
  );

  server.tool(
    "upsert_subtitle_cue",
    "Create or update a subtitle cue block. If words are omitted, words are auto-timed evenly across [start, end] so karaoke highlight works immediately.",
    {
      projectId: IdSchema,
      id: IdSchema,
      start: z.number().min(0),
      end: z.number().positive(),
      text: z.string().min(1).max(600),
      speaker: z.string().max(64).optional(),
      words: z.array(SubtitleWordSchema).optional(),
    },
    async ({ projectId, id, start, end, text, speaker, words }) => {
      if (end <= start) throw new Error("Cue end time must be greater than start time");
      const resolvedWords =
        words && words.length > 0
          ? words
          : text
              .trim()
              .split(/\s+/)
              .filter(Boolean)
              .map((tok, idx, arr) => ({
                id: `${id}_w_${idx}`,
                text: tok,
                start: Number((start + (idx / arr.length) * (end - start)).toFixed(3)),
                end: Number((start + ((idx + 1) / arr.length) * (end - start)).toFixed(3)),
                emphasis: "normal" as const,
              }));

      const cue = SubtitleCueSchema.parse({
        id,
        start,
        end,
        text,
        speaker,
        words: resolvedWords,
      });
      const { receipt } = await client.applyOperations(projectId, [{ op: "subtitle.upsertCue", cue }]);
      return jsonContent({ receipt, cue });
    },
  );

  server.tool(
    "update_subtitle_word",
    "Edit a single word inside a subtitle cue (text, start/end timing, emphasis: normal/highlight/accent/alert, or styleOverride).",
    {
      projectId: IdSchema,
      cueId: IdSchema,
      wordId: IdSchema,
      text: z.string().min(1).max(80).optional(),
      start: z.number().min(0).optional(),
      end: z.number().min(0).optional(),
      emphasis: WordEmphasisSchema.optional(),
      color: z.string().optional(),
      scale: z.number().min(0.5).max(2.5).optional(),
    },
    async ({ projectId, cueId, wordId, text, start, end, emphasis, color, scale }) => {
      const patch: Record<string, unknown> = {};
      if (text !== undefined) patch.text = text;
      if (start !== undefined) patch.start = start;
      if (end !== undefined) patch.end = end;
      if (emphasis !== undefined) patch.emphasis = emphasis;
      if (color !== undefined || scale !== undefined) {
        patch.styleOverride = {
          ...(color !== undefined ? { color } : {}),
          ...(scale !== undefined ? { scale } : {}),
        };
      }
      const { receipt } = await client.applyOperations(projectId, [
        { op: "subtitle.updateWord", cueId, wordId, patch },
      ]);
      return jsonContent({ receipt, cueId, wordId, patch });
    },
  );

  server.tool(
    "upsert_audio_clip",
    "Add or update an audio clip (voice, music, sfx, ambience) on a project audio track.",
    {
      projectId: IdSchema,
      trackId: IdSchema,
      clip: AudioClipSchema,
    },
    async ({ projectId, trackId, clip }) => {
      const { receipt } = await client.applyOperations(projectId, [
        { op: "audioClip.upsert", trackId, clip },
      ]);
      return jsonContent({ receipt, trackId, clip });
    },
  );

  // ==========================================================================
  // 6. ROLLBACK SNAPSHOTS, PROJECT AUDIT & VISUAL CAPTURE_FRAME
  // ==========================================================================
  server.tool(
    "restore_snapshot",
    "Roll back a project to a previous auto-saved snapshotId returned by an earlier EditReceipt. Broadcasts the restored state immediately to the browser UI.",
    {
      projectId: IdSchema,
      snapshotId: IdSchema,
    },
    async ({ projectId, snapshotId }) => {
      const res = await client.restoreSnapshot(projectId, snapshotId);
      return jsonContent({
        restored: true,
        restoredSnapshotId: res.restoredSnapshotId,
        projectSummary: summarizeProject(res.project),
      });
    },
  );

  server.tool(
    "audit_project",
    "Run automated quality checks before export: cut_check (detects scene cuts slicing spoken subtitle words), safe_zone audit (9:16/16:9/1:1 margins), and asset/character/audio integrity.",
    {
      projectId: IdSchema,
    },
    async ({ projectId }) => {
      const project = await client.getProject(projectId);
      const report = auditProject(project);
      return jsonContent(report);
    },
  );

  server.tool(
    "capture_frame",
    "Render and return the exact 1:1 PNG image of any timestamp (in seconds) using the shared PixiJS v8 WebGL2 renderer so you can visually inspect framing, characters, shaders, and subtitles.",
    {
      projectId: IdSchema,
      timestamp: z.number().min(0),
      width: z.number().int().min(64).max(4096).optional(),
      height: z.number().int().min(64).max(4096).optional(),
      burnSubtitles: z.boolean().optional().default(true),
      saveToPath: z.string().min(1).optional(),
    },
    async ({ projectId, timestamp, width, height, burnSubtitles, saveToPath }) => {
      const captured = await client.captureFrame(projectId, {
        timeSec: timestamp,
        width,
        height,
        burnSubtitles,
      });
      const base64 = captured.pngDataUrl.replace(/^data:image\/png;base64,/, "");
      let savedPath: string | undefined;
      if (saveToPath) {
        if (!allowLocalFilesystem) {
          throw new Error(
            "Writing files to host disk (saveToPath) is disabled on remote HTTP MCP connections for security.",
          );
        }
        savedPath = resolveCrossPlatformPath(saveToPath);
        assertSafeLocalFilePath(savedPath);
        await fs.mkdir(path.dirname(savedPath), { recursive: true });
        await fs.writeFile(savedPath, Buffer.from(base64, "base64"));
      }
      return {
        content: [
          {
            type: "image" as const,
            data: base64,
            mimeType: "image/png",
          },
          {
            type: "text" as const,
            text: JSON.stringify({
              projectId: captured.projectId,
              timestamp: captured.timeSec,
              width: captured.width,
              height: captured.height,
              sceneId: captured.sceneId,
              sceneName: captured.sceneName,
              bytes: Buffer.byteLength(base64, "base64"),
              ...(savedPath ? { savedPath } : {}),
            }),
          },
        ],
      };
    },
  );

  // ==========================================================================
  // 7. EXPORT CONTROL
  // ==========================================================================
  server.tool(
    "start_export",
    "Start a 1:1 Playwright -> FFmpeg MP4 export (GPU NVENC with automatic CPU fallback). Supports Remotion-style parallel multi-worker concurrency (`settings.concurrency`), sub-frame cinematic Motion Blur (`settings.motionBlurSamples` 2..16 + `settings.shutterAngle`), and optional partial time range (`settings.startTimeSec`, `settings.endTimeSec`). Set wait=true to block until completion and receive the ffprobe report.",
    {
      projectId: IdSchema,
      settings: ExportSettingsSchema.partial().optional(),
      outputName: z.string().min(1).max(120).optional(),
      wait: z.boolean().optional().default(false),
    },
    async ({ projectId, settings, outputName, wait }) => {
      const res = await client.startExport(projectId, { settings, outputName, wait });
      return jsonContent(res);
    },
  );

  server.tool(
    "get_export_status",
    "Check live progress/result of an export job by jobId, or list all export jobs and rendered MP4/SRT files for a project.",
    {
      jobId: IdSchema.optional(),
      projectId: IdSchema.optional(),
    },
    async ({ jobId, projectId }) => {
      if (jobId) {
        return jsonContent(await client.getExportJob(jobId));
      }
      if (projectId) {
        return jsonContent(await client.listExports(projectId));
      }
      throw new Error("Provide either jobId or projectId");
    },
  );

  server.tool(
    "cancel_export",
    "Cancel an active export job by jobId.",
    {
      jobId: IdSchema,
    },
    async ({ jobId }) => {
      return jsonContent(await client.cancelExport(jobId));
    },
  );

  // ==========================================================================
  // 8. INTEGRATED VECTOR & AUDIO LIBRARIES (RESPECTING ENABLED LIBRARIES)
  // ==========================================================================
  server.tool(
    "list_compatible_libraries",
    "List all compatible external, built-in, and local media libraries in Storia Studio (Pexels, Pixabay, Wikipedia Real Figures, Wikimedia Commons Photos & Vectors, Fandom Wikis, Safebooru SFW, Wallhaven SFW, Openverse, Iconify, Internet Archive Audio, Game & Pixel Art Sprites, OpenMoji & Noto Props, Storia SVG Backgrounds, Local Videos, Workspace) along with their enabled/disabled and API key status.",
    {},
    async () => {
      const res = await client.getLibrariesCatalog();
      return jsonContent(res);
    },
  );

  server.tool(
    "search_media_library",
    "Search real photography, stock MP4 B-roll videos, portraits of real historical/public figures, Fandom wiki characters/lore, and SFW image boards across Storia Studio's enabled media libraries: `wikipedia` (real people/events/places in ES/EN/PT/FR, no API key), `wikimedia` (real archival/editorial photos), `pexels` (HD/4K stock photos & MP4 videos, requires API key), `pixabay` (stock photos & MP4 videos, requires API key), `fandom` (any `<wiki>.fandom.com` character/lore wiki, no API key), `safebooru` (SFW anime/game board), `wallhaven` (SFW HD photography/anime board), or `all`.",
    {
      q: z.string().min(1).max(160).describe("Search term (e.g. 'Albert Einstein', 'Julius Caesar', 'Darth Vader', 'cyberpunk city neon', 'ocean waves vertical')"),
      source: z
        .enum(["all", "wikipedia", "wikimedia", "pexels", "pixabay", "fandom", "safebooru", "wallhaven"])
        .optional()
        .default("wikipedia"),
      mediaType: z.enum(["all", "photo", "video"]).optional().default("all"),
      orientation: z.enum(["all", "portrait", "landscape", "square"]).optional().default("all"),
      lang: z.string().max(8).optional().describe("Wikipedia language code: es, en, pt, fr, de, it, ja"),
      wiki: z.string().max(64).optional().describe("Fandom wiki subdomain (e.g. 'starwars', 'marvel', 'minecraft', 'pokemon', 'naruto', 'onepiece', 'eldenring', 'gta')"),
      boardCategory: z.enum(["all", "general", "anime", "people"]).optional().default("all"),
      page: z.number().int().min(1).optional().default(1),
      pageSize: z.number().int().min(4).max(40).optional().default(16),
      refresh: z.boolean().optional().default(false),
    },
    async (args) => {
      const res = await client.searchMediaLibrary(args);
      return jsonContent(res);
    },
  );

  server.tool(
    "insert_media_from_library",
    "Download a real photo, historical figure portrait, Fandom image, SFW board illustration, or Pexels/Pixabay HD MP4 B-roll video into the project, record attribution in credits.txt, and optionally insert it live into a scene as a `pip` Polaroid/Rounded card (ideal for showing real people over animated explainers), `sprite`, `background`, `video` B-roll, or `asset_only`.",
    {
      projectId: IdSchema,
      remoteUrl: z.string().url().max(2048),
      mediaType: z.enum(["photo", "video"]).optional().default("photo"),
      name: z.string().min(1).max(160),
      source: z
        .enum(["pexels", "pixabay", "wikipedia", "wikimedia", "fandom", "safebooru", "wallhaven"])
        .optional()
        .default("wikipedia"),
      license: z.string().max(120).optional(),
      author: z.string().max(120).optional(),
      sourceUrl: z.string().max(512).optional(),
      insertMode: z.enum(["asset_only", "background", "sprite", "video", "pip"]).optional().default("pip"),
      pipShape: z.enum(["rounded", "polaroid", "circle", "rift"]).optional().default("polaroid"),
      pipLabel: z.string().max(80).optional(),
      videoFit: z.enum(["contain", "cover", "stretch"]).optional().default("cover"),
      videoMuted: z.boolean().optional().default(true),
      videoLoop: z.boolean().optional().default(true),
      sceneId: IdSchema.optional(),
      replaceLayerId: IdSchema.optional(),
      widthNorm: z.number().min(0.05).max(3).optional(),
    },
    async ({ projectId, ...payload }) => {
      const res = await client.importMediaFromLibrary(projectId, payload);
      return jsonContent({
        asset: res.asset,
        insertedLayerId: res.insertedLayerId,
        sceneId: res.sceneId,
        receipt: res.receipt,
      });
    },
  );

  server.tool(
    "search_vector_library",
    "Search Storia Studio's enabled SVG vector libraries: Openverse CC0/CC-BY SVGs, Iconify (200k+ icons), Wikimedia Commons SVGs, Game & Pixel Art Sprites, OpenMoji & Noto Color Props, Storia SVG Backgrounds (18 editable scenes), and local videos/workspace SVGs. Disabled libraries return empty results.",
    {
      q: z.string().max(120).optional(),
      source: z
        .enum([
          "all",
          "videos",
          "workspace",
          "iconify",
          "openverse",
          "wikimedia",
          "pixel_game_sprites",
          "openmoji_props",
          "svg_backgrounds",
        ])
        .optional()
        .default("all"),
      category: z.enum(["all", "backgrounds", "sprites", "overlays", "icons"]).optional().default("all"),
      video: z.string().max(48).optional(),
      collection: z.string().max(64).optional(),
      color: z.string().max(32).optional(),
      page: z.number().int().min(1).optional().default(1),
      pageSize: z.number().int().min(1).max(100).optional().default(24),
      refresh: z.boolean().optional().default(false),
    },
    async (args) => {
      const res = await client.searchVectorLibrary(args);
      return jsonContent(res);
    },
  );

  server.tool(
    "insert_vector_from_library",
    "Import an SVG from any enabled vector library (local/svg_backgrounds itemId, Iconify/pixel_game_sprites/openmoji_props iconifyName, or Openverse/Wikimedia remoteUrl) into the project, write attribution to credits.txt, and optionally insert it live as a Sprite or Background layer.",
    {
      projectId: IdSchema,
      itemId: z.string().min(1).optional(),
      iconifyName: z.string().min(1).optional(),
      remoteUrl: z.string().min(1).optional(),
      color: z.string().max(32).optional(),
      name: z.string().min(1).max(160),
      source: z
        .enum([
          "videos",
          "workspace",
          "iconify",
          "openverse",
          "wikimedia",
          "pixel_game_sprites",
          "openmoji_props",
          "svg_backgrounds",
        ])
        .optional()
        .default("videos"),
      category: z.string().max(48).optional(),
      license: z.string().max(120).optional(),
      author: z.string().max(120).optional(),
      sourceUrl: z.string().max(512).optional(),
      insertMode: z.enum(["asset_only", "sprite", "background"]).optional().default("sprite"),
      sceneId: IdSchema.optional(),
      widthNorm: z.number().min(0.05).max(3).optional(),
      scaleMode: ScaleModeSchema.optional(),
    },
    async ({ projectId, ...payload }) => {
      const res = await client.importVectorFromLibrary(projectId, payload);
      return jsonContent({
        asset: res.asset,
        insertedLayerId: res.insertedLayerId,
        sceneId: res.sceneId,
        receipt: res.receipt,
      });
    },
  );

  server.tool(
    "search_audio_library",
    "Search Storia Studio's enabled SFX, ambience, and music libraries: Openverse (5.2M+ CC0/CC-BY), Wikimedia Commons Audio, Internet Archive Audio, and local workspace/video SFX libraries. Disabled libraries return empty results.",
    {
      q: z.string().max(120).optional(),
      source: z.enum(["openverse", "wikimedia", "internet_archive", "local", "all"]).optional().default("openverse"),
      category: z.enum(["all", "sfx", "music", "ambience", "psx"]).optional().default("sfx"),
      license: z.enum(["all", "cc0", "cc-by"]).optional().default("all"),
      duration: z.enum(["all", "short", "medium", "long"]).optional().default("all"),
      page: z.number().int().min(1).optional().default(1),
      pageSize: z.number().int().min(1).max(50).optional().default(20),
      refresh: z.boolean().optional().default(false),
    },
    async (args) => {
      const res = await client.searchAudioLibrary(args);
      return jsonContent(res);
    },
  );

  server.tool(
    "insert_audio_from_library",
    "Download or copy an audio file from any enabled audio library (Openverse, Wikimedia, Internet Archive remoteUrl, or local itemId) into the project, probe its exact duration via ffprobe, auto-write attribution to credits.txt, and insert it onto the matching timeline track.",
    {
      projectId: IdSchema,
      itemId: z.string().min(1).optional(),
      remoteUrl: z.string().min(1).optional(),
      name: z.string().min(1).max(160),
      category: z.enum(["sfx", "music", "ambience"]).optional().default("sfx"),
      source: z
        .enum(["openverse", "wikimedia", "internet_archive", "local_workspace", "local_videos", "local"])
        .optional()
        .default("openverse"),
      license: z.string().max(120).optional(),
      author: z.string().max(120).optional(),
      attribution: z.string().max(512).optional(),
      sourceUrl: z.string().max(512).optional(),
      durationSec: z.number().positive().optional(),
      insertToTimeline: z.boolean().optional().default(true),
      startSec: z.number().min(0).optional().default(0),
      trackId: IdSchema.optional(),
    },
    async ({ projectId, ...payload }) => {
      const res = await client.importAudioFromLibrary(projectId, payload);
      return jsonContent({
        asset: res.asset,
        durationSec: res.durationSec,
        insertedClipId: res.insertedClipId,
        trackId: res.trackId,
        receipt: res.receipt,
      });
    },
  );

  // ==========================================================================
  // 9. MULTI-PROVIDER TEXT-TO-SPEECH (TTS)
  // ==========================================================================
  const TtsProviderSchema = z.enum([
    "windows_sapi",
    "macos_say",
    "edge_tts",
    "huggingface",
    "gemini_tts",
    "google_cloud_tts",
    "elevenlabs",
    "voicestudio",
    "piper",
    "kokoro",
    "openai",
    "custom_api",
  ]);

  server.tool(
    "list_tts_providers",
    "Inspect available Text-to-Speech (TTS) providers in Storia Studio (Windows SAPI, macOS Say, Edge-TTS Neural, Hugging Face TTS Hub, Google Gemini TTS, Google Cloud TTS Chirp3 HD, ElevenLabs, VoiceStudio, Piper ONNX, Kokoro-82M ONNX, OpenAI, Custom HTTP API) along with readiness status and downloadable local models.",
    {
      refresh: z.boolean().optional().default(false),
    },
    async ({ refresh }) => {
      return jsonContent(await client.getTtsProviders(refresh));
    },
  );

  server.tool(
    "list_tts_voices",
    "List available voices for a specific TTS provider (windows_sapi, macos_say, edge_tts, huggingface, gemini_tts, google_cloud_tts, elevenlabs, voicestudio, piper, kokoro, openai, custom_api). Note: for 'huggingface', only locally installed models/voices are returned.",
    {
      provider: TtsProviderSchema.default("windows_sapi"),
      refresh: z.boolean().optional().default(false),
    },
    async ({ provider, refresh }) => {
      return jsonContent(await client.listTtsVoices(provider, refresh));
    },
  );

  server.tool(
    "inspect_tts_hub",
    "Inspect Storia Studio's TTS Model Hub (BETA): hardware diagnostics (GPU/VRAM, RAM, CPU, disk), Python/PyTorch/FFmpeg/eSpeak environment, Hugging Face authentication status (redacted), locally installed Hugging Face TTS models, curated hardware-scored TTS models, and Python runtime presets.",
    {
      refresh: z.boolean().optional().default(false),
    },
    async ({ refresh }) => {
      return jsonContent(await client.getTtsHub(refresh));
    },
  );

  server.tool(
    "search_huggingface_tts",
    "Search Hugging Face Hub for text-to-speech models rated against the host machine's GPU VRAM, RAM, and installed Python runtimes.",
    {
      query: z.string().max(160).optional(),
      language: z.string().max(16).optional(),
      sort: z.enum(["downloads", "likes", "trending", "lastModified"]).optional().default("downloads"),
      limit: z.number().int().min(1).max(40).optional().default(16),
      onlyCompatible: z.boolean().optional().default(true),
    },
    async ({ query, language, sort, limit, onlyCompatible }) => {
      return jsonContent(
        await client.searchHfTtsModels({ q: query, language, sort, limit, onlyCompatible }),
      );
    },
  );

  server.tool(
    "inspect_huggingface_tts_model",
    "Inspect a specific Hugging Face TTS repository (`author/model`), including repository weight files, sizes, license, required runtime, and hardware compatibility score.",
    {
      repoId: z.string().min(3).max(160),
    },
    async ({ repoId }) => {
      return jsonContent(await client.getHfTtsModelDetails(repoId));
    },
  );

  server.tool(
    "generate_tts_voice",
    "Synthesize narration or dialogue text into a 48kHz WAV audio asset using any configured TTS provider (including Edge-TTS, installed Hugging Face TTS models, Gemini TTS, Google Cloud Chirp 3 HD, Piper, Kokoro, ElevenLabs, OpenAI), insert it onto the voice track (or replace an existing audio clip), and optionally auto-generate word-level subtitles via local Whisper.",
    {
      projectId: IdSchema,
      provider: TtsProviderSchema.default("windows_sapi"),
      text: z.string().min(1).max(8000),
      voiceId: z.string().max(200).optional(),
      language: z.string().max(24).optional().default("es"),
      speed: z.number().min(0.5).max(2.0).optional().default(1.0),
      pitch: z.number().min(-50).max(50).optional(),
      modelId: z.string().max(160).optional(),
      stylePrompt: z.string().max(400).optional(),
      clipName: z.string().max(120).optional(),
      insertToTimeline: z.boolean().optional().default(true),
      startSec: z.number().min(0).optional().default(0),
      trackId: IdSchema.optional(),
      replaceTrackId: IdSchema.optional(),
      replaceClipId: IdSchema.optional(),
      preserveClipDuration: z.boolean().optional().default(false),
      autoSubtitles: z.boolean().optional().default(false),
    },
    async ({ projectId, ...payload }) => {
      const res = await client.generateProjectTts(projectId, payload);
      return jsonContent({
        asset: res.asset,
        durationSec: res.durationSec,
        providerLabel: res.providerLabel,
        insertedClipId: res.insertedClipId,
        trackId: res.trackId,
        cuesCount: res.cuesCount,
        subtitleWarning: res.subtitleWarning,
        receipt: res.receipt,
      });
    },
  );

  server.tool(
    "generate_tts_from_subtitles",
    "Synthesize TTS narration directly from existing project subtitles — either grouped into one single continuous audio clip (`mode='grouped'`) or as one individual TTS audio clip per subtitle cue (`mode='individual'`, optionally auto-syncing subtitle cue & word timings to the synthesized durations).",
    {
      projectId: IdSchema,
      provider: TtsProviderSchema.default("windows_sapi"),
      mode: z.enum(["grouped", "individual"]).default("grouped"),
      cueIds: z.array(IdSchema).optional(),
      voiceId: z.string().max(200).optional(),
      language: z.string().max(24).optional().default("es"),
      speed: z.number().min(0.5).max(2.0).optional().default(1.0),
      pitch: z.number().min(-50).max(50).optional(),
      modelId: z.string().max(160).optional(),
      stylePrompt: z.string().max(400).optional(),
      clipName: z.string().max(120).optional(),
      trackId: IdSchema.optional(),
      replaceExistingVoiceClips: z.boolean().optional().default(false),
      syncSubtitleTimings: z.boolean().optional().default(true),
      autoSubtitles: z.boolean().optional().default(false),
      minGapSec: z.number().min(0).max(2).optional().default(0.06),
    },
    async ({ projectId, ...payload }) => {
      const res = await client.generateProjectTtsFromSubtitles(projectId, payload);
      return jsonContent({
        mode: res.mode,
        providerLabel: res.providerLabel,
        trackId: res.trackId,
        clipsCreated: res.clipsCreated,
        insertedClipIds: res.insertedClipIds,
        cuesProcessed: res.cuesProcessed,
        cuesUpdated: res.cuesUpdated,
        totalDurationSec: res.totalDurationSec,
        subtitleWarning: res.subtitleWarning,
        receipt: res.receipt,
      });
    },
  );

  // ==========================================================================
  // 10. AUTONOMOUS VIDEO DIRECTOR & 107 VISUAL ART SKILLS (9 STORIA + 98 OPUSCAR)
  // ==========================================================================

  server.tool(
    "list_animation_styles",
    "List Storia Studio's 107 visual art & AI direction skills: 9 native Flagship Storia styles (`collection='storia'`) + 98 Lemo-Opuscar film styles across 15 categories (`collection='opuscar'`, CC BY-NC 4.0 docs, excluding Clawd). Supports optional `collection`, `category`, `query` search, and `compact` mode (defaults to `true` when listing `all` or `opuscar` to stay token-efficient; set `compact: false` or filter by `collection: 'storia'` for full rule arrays).",
    {
      collection: z.enum(["all", "storia", "opuscar"]).optional().default("all"),
      category: z.string().max(80).optional(),
      query: z.string().max(120).optional(),
      compact: z.boolean().optional(),
    },
    async ({ collection, category, query, compact }) => {
      const useCompact = compact ?? (collection !== "storia" && !query);
      return jsonContent(
        await client.listDirectorStyles({
          collection,
          category,
          q: query,
          compact: useCompact,
        }),
      );
    },
  );

  server.tool(
    "get_style_direction_guide",
    "Read the complete built-in AI Art-Direction SKILL.md / STYLE.md for any of the 107 styles (9 Flagship Storia skills + 98 full verbatim Lemo-Opuscar STYLE.md guides prepended with a Storia Studio Native Execution Adapter), OR global Lemo-Opuscar directing guides (`opuscar-director.md`, `opuscar-technique.md`, `opuscar-credits.md`). Pass `styleId` (e.g. `storia_editorial`, `c10_hybrid_2d3d`, `opuscar_blueprint`) or `filename` / slug (`blueprint`, `opuscar/ink-wash.md`, `kurzgesagt.md`, `opuscar-director.md`). Always read the full guide before authoring scenes or custom SVGs.",
    {
      styleId: AnimationStyleIdSchema.optional(),
      filename: z.string().min(2).max(160).optional(),
      maxChars: z.number().int().min(500).max(80000).optional().default(42000),
    },
    async ({ styleId, filename, maxChars }) => {
      const target = filename?.trim() || (styleId ? getAnimationStylePreset(styleId).directionGuideFile : "");
      if (!target) {
        return {
          isError: true,
          content: [{ type: "text", text: "Provide either `styleId` (e.g. 'storia_editorial' or 'opuscar_blueprint') or `filename` (e.g. 'kurzgesagt.md', 'opuscar/blueprint.md', 'opuscar-director.md')." }],
        };
      }
      return jsonContent(await client.getDirectorGuide(target, maxChars));
    },
  );

  server.tool(
    "apply_animation_style",
    "Switch an existing project to any of the 107 visual art skills (9 Flagship Storia + 98 Lemo-Opuscar film styles). Automatically configures character drawing rig, palette tokens, calibrated GPU shaders (pixel grid, Bayer dithering, CRT scanlines, paper grain, halftone, ink edges, tilt-shift DOF, neon bloom, rim-lighting), parallax strength, subtitle typography, and optional scene transitions. Read `get_style_direction_guide({ styleId })` to adapt scene artwork.",
    {
      projectId: IdSchema,
      styleId: AnimationStyleIdSchema,
      updateBackgrounds: z.boolean().optional().default(true),
      updateSubtitles: z.boolean().optional().default(true),
      updateTransitions: z.boolean().optional().default(true),
    },
    async ({ projectId, styleId, updateBackgrounds, updateSubtitles, updateTransitions }) => {
      const res = await client.applyOperations(projectId, [
        {
          op: "project.applyAnimationStyle",
          styleId,
          updateBackgrounds,
          updateSubtitles,
          updateTransitions,
        },
      ]);
      const preset = getAnimationStylePreset(styleId);
      return jsonContent({
        projectId: res.project.id,
        animationStyle: res.project.animationStyle,
        postProcessingPreset: res.project.postProcessing.preset,
        subtitleFont: res.project.subtitles.style.fontFamily,
        castPolicy: preset.castPolicy,
        directionGuideFile: preset.directionGuideFile,
        receipt: res.receipt,
      });
    },
  );

  server.tool(
    "recommend_style_audio",
    "Recommend curated CC0/CC-BY background music and SFX from the 890-asset Stickman Video Director audio library matched to a specific animation style (B1-B8 or any styleId) and narrative beat (e.g. opening, reveal, punchline, tension, ending) plus optional keyword query.",
    {
      style: z.string().min(1).max(48).default("B1"),
      beat: z.string().max(48).optional(),
      q: z.string().max(120).optional(),
      limit: z.number().int().min(1).max(20).optional().default(5),
    },
    async (args) => {
      return jsonContent(await client.recommendDirectorAudio(args));
    },
  );

  server.tool(
    "list_bundled_fonts",
    "List all offline SIL OFL bundled typefaces (Anton, ArchivoBlack, Caveat, NotoSans, Nunito) served directly by Storia Studio for guaranteed offline rendering & export parity.",
    {},
    async () => {
      return jsonContent(await client.listBundledFonts());
    },
  );

  server.tool(
    "direct_and_assemble_video",
    "Autonomous full-video director & assembler: builds and saves a complete multi-scene animated video inside Storia Studio in one atomic call using any of the 107 visual art skills (9 native Flagship Storia styles + 98 Lemo-Opuscar film styles `opuscar_<slug>`). IMPORTANT: Call `get_style_direction_guide({ styleId })` first (plus `opuscar-director.md` for Opuscar films); `cast` is STRICTLY OPTIONAL (`[]` is recommended for diagram, blueprint, cutaway, data, instrument, diorama, Sci-Tech, and Kurzgesagt scenes). Pair assembled scenes with original integrated SVGs via `create_svg_asset` instead of repeating generic stock `proceduralProp` icons. Also supports optional role-based wardrobe, kinetic headlines, camera framing/zooms, transitions, TTS voiceover + Whisper subtitles, and curated CC0/CC-BY music (with voice ducking) & SFX.",
    {
      projectId: IdSchema,
      name: z.string().min(1).max(160).optional(),
      description: z.string().max(1000).optional(),
      styleId: AnimationStyleIdSchema.default("storia_editorial"),
      aspectRatio: AspectRatioSchema.optional(),
      resolution: ResolutionPresetSchema.optional(),
      fps: FpsSchema.optional(),
      cast: z
        .array(
          z.object({
            id: IdSchema,
            name: z.string().min(1).max(80),
            role: z.string().max(64).default("casual"),
            age: CharacterAgeSchema.default("adult"),
            genderPresentation: z.enum(["neutral", "masculine", "feminine"]).default("neutral"),
            hairStyle: HairStyleSchema.default("short"),
            facialHair: FacialHairStyleSchema.default("none"),
            hat: HatStyleSchema.default("none"),
            glasses: GlassesStyleSchema.default("none"),
            outfitStyle: OutfitStyleSchema.optional(),
            pantsStyle: PantsStyleSchema.optional(),
            renderStyle: CharacterRenderStyleSchema.default("auto"),
            skin: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
            hair: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
            shirt: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
            accent: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
          }),
        )
        .default([]),
      scenes: z
        .array(
          z.object({
            id: IdSchema.optional(),
            name: z.string().min(1).max(120),
            duration: z.number().min(0.8).max(60).default(4.0),
            narrationText: z.string().max(1500).optional(),
            headline: z.string().max(160).optional(),
            kicker: z.string().max(80).optional(),
            subtitle: z.string().max(160).optional(),
            proceduralSet: z.string().max(64).optional(),
            backgroundAssetId: IdSchema.optional(),
            framing: CameraFramingSchema.default("medium"),
            cameraZoomEnd: z.number().min(0.75).max(2.2).optional(),
            transitionIn: TransitionTypeSchema.optional(),
            transitionDuration: z.number().min(0).max(1.5).default(0.35),
            beatTag: z.string().max(48).optional(),
            sfxQuery: z.string().max(80).optional(),
            sfxAssetId: z.string().max(120).optional(),
            characters: z
              .array(
                z.object({
                  characterId: IdSchema,
                  x: z.number().min(-0.2).max(1.2).default(0.5),
                  y: z.number().min(0.2).max(1.2).default(0.84),
                  scale: z.number().min(0.25).max(3.0).default(1.0),
                  flipX: z.boolean().default(false),
                  pose: CharacterPoseSchema.default("idle"),
                  expression: CharacterExpressionSchema.default("neutral"),
                  enterX: z.number().min(-0.5).max(1.5).optional(),
                  talk: z.boolean().default(false),
                }),
              )
              .default([]),
            props: z
              .array(
                z.object({
                  name: z.string().min(1).max(80),
                  proceduralProp: z.string().max(64).optional(),
                  assetId: IdSchema.optional(),
                  x: z.number().min(0).max(1).default(0.5),
                  y: z.number().min(0).max(1).default(0.45),
                  widthNorm: z.number().min(0.05).max(1.8).default(0.32),
                  bob: z.boolean().default(true),
                }),
              )
              .default([]),
          }),
        )
        .min(1)
        .max(40),
      narration: z
        .object({
          script: z.string().max(12000).optional(),
          existingAudioAssetId: IdSchema.optional(),
          ttsProvider: TtsProviderSchema.optional(),
          voiceId: z.string().max(200).optional(),
          language: z.string().max(24).default("es"),
          speed: z.number().min(0.5).max(2.0).default(1.0),
          pitch: z.number().min(-50).max(50).optional(),
          modelId: z.string().max(160).optional(),
          stylePrompt: z.string().max(400).optional(),
          autoSubtitles: z.boolean().default(true),
        })
        .optional(),
      autoMusic: z.boolean().optional().default(true),
      musicBeat: z.string().max(48).optional(),
      musicQuery: z.string().max(80).optional(),
      musicVolume: z.number().min(0).max(1).optional().default(0.16),
      autoSfx: z.boolean().optional().default(true),
      sfxVolume: z.number().min(0).max(1.5).optional().default(0.55),
    },
    async ({ projectId, ...payload }) => {
      const res = await client.assembleDirectedVideo(projectId, payload);
      return jsonContent({
        projectId,
        styleApplied: res.styleApplied,
        scenesBuilt: res.scenesBuilt,
        castBuilt: res.castBuilt,
        voiceGenerated: res.voiceGenerated,
        musicAdded: res.musicAdded,
        sfxAddedCount: res.sfxAddedCount,
        subtitlesCount: res.subtitlesCount,
        warnings: res.warnings,
      });
    },
  );

  // ==========================================================================
  // REMOTION CAPTIONS: SRT / WEBVTT IMPORT & TIKTOK RHYTHMIC PAGINATION
  // ==========================================================================
  server.tool(
    "import_subtitles_srt_vtt",
    "Import an SRT or WebVTT subtitle file into a project with automatic word-level timing expansion and optional Remotion-style TikTok/Reels rhythmic pagination.",
    {
      projectId: IdSchema,
      content: z.string().min(1).max(2_000_000).describe("Raw SRT or WebVTT text content"),
      format: z.enum(["auto", "srt", "vtt"]).optional().default("auto"),
      tiktokMode: z.boolean().optional().default(true),
      combineTokensWithinMs: z.number().min(250).max(8000).optional().default(1400),
      breakOnSilenceAfterMs: z.number().min(100).max(4000).optional().default(450),
      maxWordsPerPage: z.number().int().min(1).max(12).optional().default(4),
      replaceExisting: z.boolean().optional().default(true),
    },
    async ({ projectId, ...payload }) => {
      const res = await client.importSubtitles(projectId, payload);
      return jsonContent({
        projectId,
        format: res.format,
        importedCount: res.importedCount,
      });
    },
  );

  server.tool(
    "rechunk_subtitles_tiktok",
    "Re-paginate a project's existing word-level subtitles into snappy TikTok / Reels / Shorts pages bounded by duration, silence breaks, and maxWordsPerPage (powered by Remotion Captions algorithm).",
    {
      projectId: IdSchema,
      combineTokensWithinMs: z.number().min(250).max(8000).optional().default(1350),
      breakOnSilenceAfterMs: z.number().min(100).max(4000).optional().default(420),
      maxWordsPerPage: z.number().int().min(1).max(12).optional().default(3),
    },
    async ({ projectId, ...payload }) => {
      const res = await client.rechunkSubtitlesTikTok(projectId, payload);
      return jsonContent({
        projectId,
        pagesCount: res.pagesCount,
      });
    },
  );

  server.tool(
    "read_svg_asset",
    "Read the live editable SVG XML source code of a vector SVG asset in a Storia Studio project so it can be inspected or modified.",
    {
      projectId: IdSchema,
      assetId: IdSchema,
    },
    async ({ projectId, assetId }) => {
      const res = await client.getSvgAssetCode(projectId, assetId);
      return jsonContent({
        projectId,
        asset: res.asset,
        filename: res.filename,
        editable: res.editable,
        svgCode: res.svgCode,
      });
    },
  );

  server.tool(
    "update_svg_asset",
    "Edit the SVG source code of a vector asset in real time. Changes stream instantly to Storia Studio's PixiJS viewport and open SVG Code Editor drawer. Choose mode='replace' to overwrite in-place or mode='copy' to save as a new asset copy (optionally swapping updateLayerRef to use the copy).",
    {
      projectId: IdSchema,
      assetId: IdSchema,
      svgCode: z.string().min(10).max(2_000_000),
      mode: z.enum(["replace", "copy"]).optional().default("replace"),
      copyName: z.string().min(1).max(140).optional(),
      updateLayerRef: z
        .object({
          sceneId: IdSchema,
          layerId: IdSchema,
        })
        .optional(),
    },
    async ({ projectId, assetId, svgCode, mode, copyName, updateLayerRef }) => {
      const res = await client.updateSvgAssetCode(projectId, assetId, {
        svgCode,
        mode,
        copyName,
        updateLayerRef,
      });
      return jsonContent({
        projectId,
        mode: res.mode,
        asset: res.asset,
        receipt: res.receipt,
      });
    },
  );

  // ==========================================================================
  // 11. FULL EDITOR CONTROL: CATALOGS, CAPCUT SUBTITLES, VFX CLIPS, MARKERS,
  //     SCENE NLE TOOLS, AUDIO DSP/WHISPER, TRANSITIONS+SFX, SVG CREATION
  //     (Zero access to API keys, vault secrets, or tunnel credentials)
  // ==========================================================================
  server.tool(
    "list_editor_catalogs",
    "Discover Storia Studio's built-in creative catalogs: 39 CapCut & Editorial subtitle presets, 37 subtitle animations, 25 active-word effects, 17 keyword FX, 22 subtitle overlays, 32 subtitle VFX in/out, 48 scene transitions, 66 timed video/motion/overlay effects, layer motions, 25 procedural data-viz shapes (force_arrow, bar_chart, line_chart, progress_bar, zoom_circle, leader_callout), 11 text card variants, procedural background sets, 13 easings, optional fallback procedural props (prefer custom topic-specific SVGs via `create_svg_asset` over recycling generic props), and character role presets.",
    {
      section: z
        .enum(["all", "subtitles", "effects", "transitions", "layers", "shapes", "roles"])
        .optional()
        .default("all"),
    },
    async ({ section }) => {
      const out: Record<string, unknown> = {};
      if (section === "all" || section === "subtitles") {
        out.subtitlePresets = SUBTITLE_STYLE_PRESETS.map((p) => ({
          id: p.id,
          name: p.name,
          badge: p.badge,
          category: p.category,
          description: p.description,
        }));
        out.subtitleAnimations = SubtitleAnimationSchema.options;
        out.activeWordEffects = ActiveWordEffectSchema.options;
        out.keywordFx = KeywordFxSchema.options;
        out.subtitleOverlays = SubtitleOverlayStyleSchema.options;
        out.subtitleVfxIn = SubtitleVfxInSchema.options;
        out.subtitleVfxOut = SubtitleVfxOutSchema.options;
      }
      if (section === "all" || section === "effects") {
        out.effectClips = EffectClipTypeSchema.options;
      }
      if (section === "all" || section === "transitions") {
        out.transitions = TransitionTypeSchema.options;
        out.transitionSfx = TransitionSfxPresetSchema.options;
      }
      if (section === "all" || section === "layers") {
        out.layerEnterAnims = LayerEnterAnimSchema.options;
        out.layerExitAnims = LayerExitAnimSchema.options;
        out.layerLoopMotions = LayerLoopMotionSchema.options;
        out.easings = EasingTypeSchema.options;
      }
      if (section === "all" || section === "shapes") {
        out.proceduralShapes = ShapeKindSchema.options;
        out.textVariants = [
          "free",
          "kinetic_title",
          "tag",
          "callout",
          "stat_pop",
          "doc_pill",
          "citation_card",
          "terminal_cmd",
          "odometer_stat",
          "strike_badge",
          "kurzgesagt_card",
        ];
        out.kurzgesagtBackgroundSets = [
          "kurzgesagt_cosmos",
          "kurzgesagt_ocean",
          "kurzgesagt_biology",
          "kurzgesagt_energy",
        ];
        out.editorialBackgroundSets = ["scitech_dotgrid", "cutaway_strata", "contour_chamber"];
        out.worlds3D = [
          "diorama_25d_stage",
          "studio_3d_world",
          "hybrid_2d3d_world",
          "hybrid_3d_cyberstreet",
          "hybrid_3d_sanctuary",
        ];
        out.proceduralProps = [
          "kurzgesagt_bird", "lightbulb", "atom", "dna", "airplane", "gear", "brain", "earth",
          "lantern", "rocket", "planet", "laptop", "tree", "crystal", "coin", "trophy",
          "lightning", "robot", "portal", "sword", "book", "watch", "heart", "hourglass",
        ];
        out.proceduralPropsNote =
          "Fallback icons only — do NOT recycle the same proceduralProp (e.g. kurzgesagt_bird, earth, lightbulb, airplane) across unrelated topics or >=3 scenes. Craft bespoke integrated SVGs via `create_svg_asset` following the active style's SKILL.md.";
      }
      if (section === "all" || section === "roles") {
        out.characterRolePresets = Object.values(CHARACTER_ROLE_PRESETS).map((r) => ({
          id: r.id,
          label: r.label,
          category: r.category,
          hat: r.hat,
          glasses: r.glasses,
          wardrobe: r.wardrobe,
        }));
      }
      return jsonContent(out);
    },
  );

  server.tool(
    "apply_subtitle_preset",
    "Apply any of Storia Studio's 39 CapCut & Explainer subtitle presets (including kurzgesagt_clean) globally to all subtitles (scope='all') or individually to a single subtitle cue (scope='cue' with cueId). Use list_editor_catalogs(section='subtitles') to inspect all preset IDs.",
    {
      projectId: IdSchema,
      presetId: z.string().min(1).max(64),
      scope: z.enum(["all", "cue"]).optional().default("all"),
      cueId: IdSchema.optional(),
      clearCueOverrides: z.boolean().optional().default(true),
    },
    async ({ projectId, presetId, scope, cueId, clearCueOverrides }) => {
      const preset = getSubtitleStylePreset(presetId);
      if (!preset) {
        throw new Error(`Subtitle preset '${presetId}' not found. Call list_editor_catalogs(section='subtitles') for valid IDs.`);
      }
      const op: ProjectOperation =
        scope === "cue"
          ? {
              op: "subtitle.updateCueStyle",
              cueId: cueId ?? (() => { throw new Error("cueId is required when scope='cue'"); })(),
              patch: preset.style as Record<string, unknown>,
            }
          : {
              op: "subtitle.applyStyleToAll",
              patch: preset.style as Record<string, unknown>,
              clearCueOverrides,
            };
      const { receipt, project } = await client.applyOperations(projectId, [op]);
      return jsonContent({
        receipt,
        appliedPreset: { id: preset.id, name: preset.name, category: preset.category },
        scope,
        cueId: scope === "cue" ? cueId : null,
        globalStyle: project.subtitles.style,
      });
    },
  );

  server.tool(
    "update_subtitle_cue_style",
    "Customize the visual style, animations, overlay, 3D extrusion, glow, keyword FX, or VFX In/Out of a single individual subtitle cue (or pass resetToGlobal=true to restore global style).",
    {
      projectId: IdSchema,
      cueId: IdSchema,
      resetToGlobal: z.boolean().optional().default(false),
      patch: CompactSubtitleStylePatchSchema.optional(),
    },
    async ({ projectId, cueId, resetToGlobal, patch }) => {
      const parsedPatch = resetToGlobal ? null : SubtitleStyleSchema.partial().parse(patch ?? {});
      const { receipt } = await client.applyOperations(projectId, [
        {
          op: "subtitle.updateCueStyle",
          cueId,
          patch: parsedPatch,
        },
      ]);
      return jsonContent({ receipt, cueId, resetToGlobal });
    },
  );

  server.tool(
    "upsert_effect_clip",
    "Add or update a timed Video, Motion, Retro, or Atmospheric Overlay Effect Clip (49 types: psx, vhs_glitch, rgb_split, vintage_8mm, thermal_vision, golden_hour, camera_shake, earthquake_heavy, punch_zoom, vertigo_tilt, confetti, bokeh_lights, matrix_rain, fireflies, starfield, rain, snow, embers, etc.) on the timeline.",
    {
      projectId: IdSchema,
      effectClip: EffectClipSchema,
    },
    async ({ projectId, effectClip }) => {
      const { receipt, project } = await client.applyOperations(projectId, [
        { op: "effectClip.upsert", effectClip },
      ]);
      return jsonContent({ receipt, effectClipsCount: project.effectClips.length, effectClip });
    },
  );

  server.tool(
    "remove_effect_clip",
    "Remove a timed effect clip from the timeline by effectClipId.",
    {
      projectId: IdSchema,
      effectClipId: IdSchema,
    },
    async ({ projectId, effectClipId }) => {
      const { receipt } = await client.applyOperations(projectId, [
        { op: "effectClip.remove", effectClipId },
      ]);
      return jsonContent({ receipt, removed: true, effectClipId });
    },
  );

  server.tool(
    "upsert_marker",
    "Add or update a timeline marker at timestamp `t` (in seconds) with label and hex color.",
    {
      projectId: IdSchema,
      marker: TimelineMarkerSchema,
    },
    async ({ projectId, marker }) => {
      const { receipt, project } = await client.applyOperations(projectId, [
        { op: "marker.upsert", marker },
      ]);
      return jsonContent({ receipt, markersCount: project.markers.length, marker });
    },
  );

  server.tool(
    "remove_marker",
    "Remove a timeline marker by markerId.",
    {
      projectId: IdSchema,
      markerId: IdSchema,
    },
    async ({ projectId, markerId }) => {
      const { receipt } = await client.applyOperations(projectId, [
        { op: "marker.remove", markerId },
      ]);
      return jsonContent({ receipt, removed: true, markerId });
    },
  );

  server.tool(
    "manage_scene",
    "Perform NLE scene operations: reorder scenes, remove a scene, duplicate a scene, split a scene at a global timestamp, insert a 2s freeze-frame scene, or apply one transition to all scene cuts.",
    {
      projectId: IdSchema,
      action: z.enum(["reorder", "remove", "duplicate", "split_at_time", "freeze_frame", "apply_transition_all"]),
      sceneId: IdSchema.optional(),
      sceneIds: z.array(IdSchema).optional(),
      splitTimeSec: z.number().min(0).optional(),
      freezeDurationSec: z.number().min(0.2).max(30).optional().default(2.0),
      transitionType: TransitionTypeSchema.optional(),
      transitionDuration: z.number().min(0).max(3).optional().default(0.4),
      transitionAccentColor: z.string().optional(),
    },
    async ({
      projectId,
      action,
      sceneId,
      sceneIds,
      splitTimeSec,
      freezeDurationSec,
      transitionType,
      transitionDuration,
      transitionAccentColor,
    }) => {
      const project = await client.getProject(projectId);
      const ops: ProjectOperation[] = [];

      if (action === "reorder") {
        if (!sceneIds || sceneIds.length === 0) throw new Error("sceneIds is required for reorder");
        ops.push({ op: "scene.reorder", sceneIds });
      } else if (action === "remove") {
        if (!sceneId) throw new Error("sceneId is required for remove");
        ops.push({ op: "scene.remove", sceneId });
      } else if (action === "apply_transition_all") {
        ops.push({
          op: "scene.applyTransitionAll",
          transition: {
            type: transitionType ?? "snap_zoom",
            duration: transitionDuration,
            ...(transitionAccentColor ? { accentColor: transitionAccentColor } : {}),
          },
        });
      } else {
        const idx = sceneId ? project.scenes.findIndex((s) => s.id === sceneId) : 0;
        const sc = project.scenes[idx];
        if (!sc) throw new Error(`Scene '${sceneId}' not found`);
        const cloneId = `${sc.id}_${action === "freeze_frame" ? "frz" : "cp"}_${Date.now().toString(36).slice(-4)}`;

        if (action === "duplicate") {
          const copyScene = {
            ...structuredClone(sc),
            id: cloneId,
            name: `${sc.name} (Copia)`,
            layers: sc.layers.map((l, i) => ({ ...structuredClone(l), id: `${cloneId}_l${i}` })),
          };
          ops.push({ op: "scene.add", scene: copyScene, index: idx + 1 });
        } else if (action === "freeze_frame") {
          const frozenScene = {
            ...structuredClone(sc),
            id: cloneId,
            name: `Congelado · ${sc.name}`,
            duration: freezeDurationSec,
            transitionIn: { ...sc.transitionIn, type: "cut" as const, duration: 0.2 },
            camera: {
              ...structuredClone(sc.camera),
              handheld: { ...sc.camera.handheld, enabled: false },
              impulses: [],
              keyframes: {},
            },
            layers: sc.layers.map((l, i) => ({
              ...structuredClone(l),
              id: `${cloneId}_l${i}`,
              keyframes: {},
              ...(l.motion ? { motion: { ...l.motion, enter: "none" as const, exit: "none" as const, loop: "none" as const } } : {}),
            })),
          };
          ops.push({ op: "scene.add", scene: frozenScene, index: idx + 1 });
        } else if (action === "split_at_time") {
          let cursor = 0;
          for (let i = 0; i < idx; i++) cursor += project.scenes[i]!.duration;
          const tSplit = splitTimeSec ?? cursor + sc.duration * 0.5;
          const localSplit = Number((tSplit - cursor).toFixed(2));
          if (localSplit <= 0.15 || localSplit >= sc.duration - 0.15) {
            throw new Error(`splitTimeSec (${tSplit}s) must fall strictly inside scene '${sc.id}' [${cursor}s, ${cursor + sc.duration}s]`);
          }
          const rightDur = Number((sc.duration - localSplit).toFixed(2));
          const rightScene = {
            ...structuredClone(sc),
            id: cloneId,
            name: `${sc.name} (Parte 2)`,
            duration: rightDur,
            transitionIn: { ...sc.transitionIn, type: "cut" as const },
            layers: sc.layers.map((l, i) => ({ ...structuredClone(l), id: `${cloneId}_l${i}` })),
          };
          ops.push(
            { op: "scene.update", sceneId: sc.id, patch: { duration: localSplit } },
            { op: "scene.add", scene: rightScene, index: idx + 1 },
          );
        }
      }

      const { receipt, project: updated } = await client.applyOperations(projectId, ops);
      return jsonContent({
        receipt,
        action,
        scenesCount: updated.scenes.length,
        durationSec: getProjectDuration(updated),
      });
    },
  );

  server.tool(
    "manage_audio_track",
    "Create/update/mute/solo/configure sidechain ducking on an audio track, remove a track, remove an audio clip, or split an audio clip at a timestamp.",
    {
      projectId: IdSchema,
      action: z.enum(["upsert_track", "remove_track", "remove_clip", "split_clip"]),
      track: AudioTrackSchema.optional(),
      trackId: IdSchema.optional(),
      clipId: IdSchema.optional(),
      splitTimeSec: z.number().min(0).optional(),
    },
    async ({ projectId, action, track, trackId, clipId, splitTimeSec }) => {
      const ops: ProjectOperation[] = [];
      if (action === "upsert_track") {
        if (!track) throw new Error("track is required for upsert_track");
        ops.push({ op: "audioTrack.upsert", track });
      } else if (action === "remove_track") {
        if (!trackId) throw new Error("trackId is required for remove_track");
        ops.push({ op: "audioTrack.remove", trackId });
      } else if (action === "remove_clip") {
        if (!trackId || !clipId) throw new Error("trackId and clipId are required for remove_clip");
        ops.push({ op: "audioClip.remove", trackId, clipId });
      } else if (action === "split_clip") {
        if (!trackId || !clipId || splitTimeSec === undefined) {
          throw new Error("trackId, clipId, and splitTimeSec are required for split_clip");
        }
        const proj = await client.getProject(projectId);
        const tr = proj.audioTracks.find((t) => t.id === trackId);
        const clip = tr?.clips.find((c) => c.id === clipId);
        if (!clip) throw new Error(`Audio clip '${clipId}' not found in track '${trackId}'`);
        const offset = Number((splitTimeSec - clip.start).toFixed(2));
        if (offset <= 0.1 || offset >= clip.duration - 0.1) {
          throw new Error(`splitTimeSec must be inside clip [${clip.start}s, ${clip.start + clip.duration}s]`);
        }
        const rightId = `${clip.id}_p2_${Date.now().toString(36).slice(-3)}`;
        ops.push(
          { op: "audioClip.upsert", trackId, clip: { ...clip, duration: offset } },
          {
            op: "audioClip.upsert",
            trackId,
            clip: {
              ...structuredClone(clip),
              id: rightId,
              start: Number(splitTimeSec.toFixed(2)),
              trimStart: Number((clip.trimStart + offset).toFixed(2)),
              duration: Number((clip.duration - offset).toFixed(2)),
            },
          },
        );
      }
      const { receipt } = await client.applyOperations(projectId, ops);
      return jsonContent({ receipt, action });
    },
  );

  server.tool(
    "process_audio_clip",
    "Run FFmpeg studio DSP processing on an audio clip in-place: 'denoise' (spectral noise reduction), 'voice_enhance' (EQ + compression + clarity), 'normalize' (-16 LUFS broadcast loudness), 'trim_silence', 'deess_warm' (reduce sibilance + warm voice), or 'fade_clean' (anti-click fades + loudness).",
    {
      projectId: IdSchema,
      trackId: IdSchema,
      clipId: IdSchema,
      action: z.enum(["denoise", "voice_enhance", "normalize", "trim_silence", "deess_warm", "fade_clean"]),
    },
    async ({ projectId, trackId, clipId, action }) => {
      const res = await client.processAudioClip(projectId, { trackId, clipId, action });
      return jsonContent({ projectId, action, result: res });
    },
  );

  server.tool(
    "transcribe_audio_clip",
    "Transcribe an existing audio clip using local Whisper IA and automatically generate word-level karaoke subtitles on the project timeline.",
    {
      projectId: IdSchema,
      trackId: IdSchema,
      clipId: IdSchema,
      language: z.string().min(2).max(12).optional().default("es"),
      model: z.enum(["tiny", "base", "small", "medium"]).optional().default("small"),
      replaceExisting: z.boolean().optional().default(true),
    },
    async ({ projectId, ...payload }) => {
      const res = await client.transcribeAudioClip(projectId, payload);
      return jsonContent({
        projectId,
        cuesCount: res.cuesCount,
        language: res.language,
      });
    },
  );

  server.tool(
    "apply_transition_with_sfx",
    "Apply any of the 40 scene transitions to a scene (or all scenes) and automatically synthesize and place a matching transition sound effect WAV (whoosh, whip, zoom_whoosh, glitch, flash, shimmer_gold, impact) on the SFX track.",
    {
      projectId: IdSchema,
      sceneId: IdSchema,
      type: TransitionTypeSchema,
      duration: z.number().min(0).max(3).optional().default(0.4),
      accentColor: z.string().optional(),
      sfx: TransitionSfxPresetSchema.optional().default("whoosh"),
      applyToAll: z.boolean().optional().default(false),
    },
    async ({ projectId, ...payload }) => {
      const res = await client.applyTransitionWithSfx(projectId, payload);
      return jsonContent({ projectId, result: res });
    },
  );

  server.tool(
    "create_svg_asset",
    "Create a brand-new vector SVG asset directly from raw <svg>...</svg> markup, register it in the project, and optionally insert it immediately onto a scene as a sprite or background layer.",
    {
      projectId: IdSchema,
      name: z.string().min(1).max(120),
      filename: z.string().min(1).max(120).optional(),
      svgCode: z.string().min(10).max(2_000_000),
      insertIntoSceneId: IdSchema.optional(),
      layerType: z.enum(["sprite", "background"]).optional().default("sprite"),
      x: z.number().min(0).max(1).optional().default(0.5),
      y: z.number().min(0).max(1).optional().default(0.5),
      widthNorm: z.number().min(0.05).max(2).optional().default(0.45),
    },
    async ({ projectId, name, filename, svgCode, insertIntoSceneId, layerType, x, y, widthNorm }) => {
      const safeSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 40) || "vector";
      const finalFile = filename?.endsWith(".svg") ? filename : `${safeSlug}_${Date.now().toString(36).slice(-4)}.svg`;
      const base64 = Buffer.from(svgCode, "utf8").toString("base64");
      const uploaded = await client.uploadAsset(projectId, {
        name,
        kind: "svg",
        filename: finalFile,
        mimeType: "image/svg+xml",
        base64,
        scaleMode: "linear",
      });

      let layerId: string | null = null;
      if (insertIntoSceneId) {
        layerId = `svg_${Date.now().toString(36).slice(-5)}`;
        const layer =
          layerType === "background"
            ? {
                id: layerId,
                type: "background" as const,
                name,
                sourceType: "asset" as const,
                assetId: uploaded.asset.id,
                color: "#0b0d14",
                gradientTop: "#141828",
                gradientBottom: "#0a0c12",
                mood: "gold" as const,
                seed: 1,
                fit: "cover" as const,
                scaleMode: "linear" as const,
                driftX: 0,
                driftY: 0,
                dimOverlay: 0,
                washOpacity: 0,
                start: 0,
                visible: true,
                locked: false,
                zIndex: 0,
                parallaxDepth: 0.6,
                blendMode: "normal" as const,
                transform: { x: 0.5, y: 0.5, anchor: { x: 0.5, y: 0.5 }, scaleX: 1, scaleY: 1, rotation: 0, opacity: 1, flipX: false, flipY: false },
                keyframes: {},
              }
            : {
                id: layerId,
                type: "sprite" as const,
                name,
                assetId: uploaded.asset.id,
                widthNorm,
                scaleMode: "linear" as const,
                pixelSnap: false,
                bobAmplitude: 0,
                bobSpeed: 1.2,
                start: 0,
                visible: true,
                locked: false,
                zIndex: 15,
                parallaxDepth: 1,
                blendMode: "normal" as const,
                transform: { x, y, anchor: { x: 0.5, y: 0.5 }, scaleX: 1, scaleY: 1, rotation: 0, opacity: 1, flipX: false, flipY: false },
                keyframes: {},
              };
        await client.applyOperations(projectId, [{ op: "layer.add", sceneId: insertIntoSceneId, layer }]);
      }

      return jsonContent({
        projectId,
        asset: uploaded.asset,
        insertedLayerId: layerId,
      });
    },
  );

  server.tool(
    "manage_project",
    "Update project title/description, inspect non-sensitive storage usage stats, or delete a project.",
    {
      action: z.enum(["update_meta", "delete", "storage_stats"]),
      projectId: IdSchema.optional(),
      name: z.string().min(1).max(160).optional(),
      description: z.string().max(1000).optional(),
    },
    async ({ action, projectId, name, description }) => {
      if (action === "storage_stats") {
        const stats = await client.getStorageStats();
        return jsonContent(stats);
      }
      if (!projectId) throw new Error("projectId is required");
      if (action === "delete") {
        const res = await client.deleteProject(projectId);
        return jsonContent({ projectId, ...res });
      }
      const { receipt, project } = await client.applyOperations(projectId, [
        { op: "project.updateMeta", name, description },
      ]);
      return jsonContent({ receipt, project: { id: project.id, name: project.name, description: project.description } });
    },
  );

  // ==========================================================================
  // 12. ALL-IN-ONE HIGH-LEVEL WORKFLOW (BATCH EDIT + AUDIT + CAPTURE + EXPORT)
  // ==========================================================================
  server.tool(
    "edit_audit_and_render",
    "All-in-one high-level Storia Studio workflow: executes batch edits (operations, optional animationStyleId, optional CapCut subtitlePresetId) atomically with snapshot rollback, runs quality audit (`audit_project`), optionally captures WebGL2 PNG preview frames (`captureTimestamps`, up to 6 — automatically combined into 1 compact labeled Contact Sheet PNG when >1 timestamp unless `captureContactSheet=false`), and optionally triggers MP4 export (`exportVideo`) — all in ONE call with compact diff output (`includeProjectSummary=false` by default).",
    {
      projectId: IdSchema,
      animationStyleId: AnimationStyleIdSchema.optional(),
      updateStyleBackgrounds: z.boolean().optional().default(true),
      updateStyleSubtitles: z.boolean().optional().default(true),
      updateStyleTransitions: z.boolean().optional().default(false),
      subtitlePresetId: z.string().min(1).max(64).optional(),
      clearSubtitleCueOverrides: z.boolean().optional().default(true),
      operations: z.array(CompactProjectOperationSchema).max(200).optional().default([]),
      dryRun: z.boolean().optional().default(false),
      audit: z.boolean().optional().default(true),
      captureTimestamps: z.array(z.number().min(0)).max(6).optional().default([]),
      captureContactSheet: z.boolean().optional().default(true),
      captureWidth: z.number().int().min(64).max(4096).optional(),
      captureHeight: z.number().int().min(64).max(4096).optional(),
      burnSubtitles: z.boolean().optional().default(true),
      exportVideo: z.boolean().optional().default(false),
      exportSettings: ExportSettingsSchema.partial().optional(),
      exportOutputName: z.string().min(1).max(120).optional(),
      waitForExport: z.boolean().optional().default(false),
      abortExportOnAuditErrors: z.boolean().optional().default(false),
      includeProjectSummary: z.boolean().optional().default(false),
    },
    async ({
      projectId,
      animationStyleId,
      updateStyleBackgrounds,
      updateStyleSubtitles,
      updateStyleTransitions,
      subtitlePresetId,
      clearSubtitleCueOverrides,
      operations,
      dryRun,
      audit,
      captureTimestamps,
      captureContactSheet,
      captureWidth,
      captureHeight,
      burnSubtitles,
      exportVideo,
      exportSettings,
      exportOutputName,
      waitForExport,
      abortExportOnAuditErrors,
      includeProjectSummary,
    }) => {
      const combinedOps: ProjectOperation[] = [];

      if (animationStyleId) {
        combinedOps.push({
          op: "project.applyAnimationStyle",
          styleId: animationStyleId,
          updateBackgrounds: updateStyleBackgrounds,
          updateSubtitles: updateStyleSubtitles,
          updateTransitions: updateStyleTransitions,
        });
      }

      if (operations.length > 0) {
        combinedOps.push(...operations.map((op) => ProjectOperationSchema.parse(op)));
      }

      if (subtitlePresetId) {
        const preset = getSubtitleStylePreset(subtitlePresetId);
        if (!preset) {
          throw new Error(
            `Subtitle preset '${subtitlePresetId}' not found. Call list_editor_catalogs(section='subtitles') for valid IDs.`,
          );
        }
        combinedOps.push({
          op: "subtitle.applyStyleToAll",
          patch: preset.style as Record<string, unknown>,
          clearCueOverrides: clearSubtitleCueOverrides,
        });
      }

      let currentProject: Project;
      let receipt: unknown = null;

      if (combinedOps.length > 0) {
        if (dryRun) {
          const before = await client.getProject(projectId);
          currentProject = applyProjectOperations(before, combinedOps);
          receipt = createEditReceipt({
            before,
            after: currentProject,
            operations: combinedOps,
            source: "mcp",
          });
        } else {
          const applied = await client.applyOperations(projectId, combinedOps);
          currentProject = applied.project;
          receipt = applied.receipt;
        }
      } else {
        currentProject = await client.getProject(projectId);
      }

      const auditReport = audit ? auditProject(currentProject) : null;

      const contentBlocks: (
        | { type: "image"; data: string; mimeType: "image/png" }
        | { type: "text"; text: string }
      )[] = [];
      const capturedFrames: {
        timestamp: number;
        width: number;
        height: number;
        sceneId: string | null;
        sceneName: string | null;
        bytes?: number;
      }[] = [];
      let contactSheetMeta: { width: number; height: number; bytes: number } | null = null;

      if (!dryRun && captureTimestamps.length > 0) {
        if (captureContactSheet && captureTimestamps.length > 1) {
          const batch = await client.captureFramesBatch(projectId, {
            mode: "timestamps",
            timestamps: captureTimestamps,
            width: captureWidth ?? (captureHeight ? undefined : 360),
            height: captureHeight,
            burnSubtitles,
            contactSheet: true,
            includeIndividualFrames: false,
          });
          if (batch.contactSheet?.pngDataUrl) {
            const base64 = batch.contactSheet.pngDataUrl.replace(/^data:image\/png;base64,/, "");
            contentBlocks.push({
              type: "image",
              data: base64,
              mimeType: "image/png",
            });
            contactSheetMeta = {
              width: batch.contactSheet.width,
              height: batch.contactSheet.height,
              bytes: Buffer.byteLength(base64, "base64"),
            };
          }
          for (const f of batch.frames) {
            capturedFrames.push({
              timestamp: f.timeSec,
              width: f.width,
              height: f.height,
              sceneId: f.sceneId,
              sceneName: f.sceneName,
            });
          }
        } else {
          for (const ts of captureTimestamps) {
            const captured = await client.captureFrame(projectId, {
              timeSec: ts,
              width: captureWidth,
              height: captureHeight,
              burnSubtitles,
            });
            const base64 = captured.pngDataUrl.replace(/^data:image\/png;base64,/, "");
            contentBlocks.push({
              type: "image",
              data: base64,
              mimeType: "image/png",
            });
            capturedFrames.push({
              timestamp: captured.timeSec,
              width: captured.width,
              height: captured.height,
              sceneId: captured.sceneId,
              sceneName: captured.sceneName,
              bytes: Buffer.byteLength(base64, "base64"),
            });
          }
        }
      }

      let exportResult: unknown = null;
      let exportSkippedReason: string | null = null;
      if (exportVideo) {
        if (dryRun) {
          exportSkippedReason = "Skipped export because dryRun=true.";
        } else if (abortExportOnAuditErrors && auditReport && auditReport.counts.errors > 0) {
          exportSkippedReason = `Aborted export because audit detected ${auditReport.counts.errors} blocking error(s).`;
        } else {
          exportResult = await client.startExport(projectId, {
            settings: exportSettings,
            outputName: exportOutputName,
            wait: waitForExport,
          });
        }
      }

      const summaryPayload = {
        projectId,
        dryRun,
        operationsApplied: combinedOps.length,
        receipt,
        diff: buildCompactEditDiff(currentProject, combinedOps),
        audit: auditReport,
        ...(contactSheetMeta ? { contactSheet: contactSheetMeta } : {}),
        capturedFrames,
        export: exportResult,
        ...(exportSkippedReason ? { exportSkippedReason } : {}),
        ...(includeProjectSummary ? { projectSummary: summarizeProject(currentProject) } : {}),
      };

      contentBlocks.push({
        type: "text",
        text: JSON.stringify(summaryPayload),
      });

      return { content: contentBlocks };
    },
  );

  // ==========================================================================
  // 14. AI VISUAL ANALYSIS, RESOURCE ENHANCEMENT, REPLACEMENT, TTS/AUDIO
  //     INSPECTION, DEBUGGING & STUDIO DIAGNOSTICS
  // ==========================================================================

  server.tool(
    "preview_video_frames",
    "Capture multiple 1:1 WebGL2 PNG preview frames across any video timeline in one fast call (by custom timestamps, scene midpoints, scene transition cuts, or evenly spaced grid) and return a single labeled Contact Sheet PNG (default width=360 for ~5x lower vision token cost) or individual PNG images so the AI can visually analyze framing, rigs, subtitles, and transitions.",
    {
      projectId: IdSchema,
      mode: z
        .enum(["timestamps", "scene_midpoints", "scene_cuts", "even_grid"])
        .optional()
        .default("scene_midpoints"),
      timestamps: z.array(z.number().min(0)).max(12).optional(),
      count: z.number().int().min(1).max(12).optional().default(6),
      width: z.number().int().min(64).max(1920).optional(),
      height: z.number().int().min(64).max(1920).optional(),
      burnSubtitles: z.boolean().optional().default(true),
      contactSheet: z.boolean().optional().default(true),
      columns: z.number().int().min(1).max(4).optional(),
      includeIndividualFrames: z.boolean().optional().default(false),
    },
    async ({ projectId, ...payload }) => {
      const effectivePayload =
        payload.contactSheet && payload.width === undefined && payload.height === undefined
          ? { ...payload, width: 360 }
          : payload;
      const res = await client.captureFramesBatch(projectId, effectivePayload);
      const contentBlocks: (
        | { type: "image"; data: string; mimeType: string }
        | { type: "text"; text: string }
      )[] = [];

      if (res.contactSheet?.pngDataUrl) {
        contentBlocks.push({
          type: "image",
          data: res.contactSheet.pngDataUrl.replace(/^data:image\/png;base64,/, ""),
          mimeType: "image/png",
        });
      }
      if (!res.contactSheet || payload.includeIndividualFrames) {
        for (const f of res.frames) {
          if (f.pngDataUrl) {
            contentBlocks.push({
              type: "image",
              data: f.pngDataUrl.replace(/^data:image\/png;base64,/, ""),
              mimeType: "image/png",
            });
          }
        }
      }

      contentBlocks.push({
        type: "text",
        text: JSON.stringify({
          projectId: res.projectId,
          durationSec: res.durationSec,
          mode: res.mode,
          contactSheet: res.contactSheet
            ? { width: res.contactSheet.width, height: res.contactSheet.height }
            : null,
          frames: res.frames.map(({ pngDataUrl: _img, ...meta }) => meta),
        }),
      });

      return { content: contentBlocks };
    },
  );

  server.tool(
    "preview_visual_asset",
    "Render and return a PNG image of either an existing project visual asset (SVG, PNG, JPEG, WebP, pixel-art sprite) OR a candidate item from the vector libraries (local/svg_backgrounds itemId, Iconify/pixel_game_sprites/openmoji_props iconifyName, or Openverse/Wikimedia remoteUrl) BEFORE importing, along with natural dimensions and opaque coverage ratio.",
    {
      source: z.enum(["project_asset", "library_vector"]),
      projectId: IdSchema.optional(),
      assetId: IdSchema.optional(),
      itemId: z.string().min(1).optional(),
      iconifyName: z.string().min(1).optional(),
      remoteUrl: z.string().min(1).optional(),
      color: z.string().max(32).optional(),
      maxSize: z.number().int().min(128).max(1600).optional().default(512),
      background: z.enum(["checkerboard", "dark", "light", "transparent"]).optional().default("checkerboard"),
      pixelated: z.boolean().optional().default(false),
    },
    async ({ source, projectId, assetId, itemId, iconifyName, remoteUrl, color, maxSize, background, pixelated }) => {
      if (source === "project_asset") {
        if (!projectId || !assetId) {
          throw new Error("projectId and assetId are required when source='project_asset'");
        }
        const res = await client.previewProjectAssetPng(projectId, assetId, { maxSize, background });
        const base64 = res.pngDataUrl.replace(/^data:image\/png;base64,/, "");
        const { pngDataUrl: _ignored, ...meta } = res;
        return {
          content: [
            { type: "image", data: base64, mimeType: "image/png" },
            { type: "text", text: JSON.stringify(meta) },
          ],
        };
      }

      const res = await client.previewLibraryVectorPng({
        itemId,
        iconifyName,
        remoteUrl,
        color,
        maxSize,
        background,
        pixelated,
      });
      const base64 = res.pngDataUrl.replace(/^data:image\/png;base64,/, "");
      const { pngDataUrl: _ignored, ...meta } = res;
      return {
        content: [
          { type: "image", data: base64, mimeType: "image/png" },
          { type: "text", text: JSON.stringify(meta) },
        ],
      };
    },
  );

  server.tool(
    "inspect_exported_video",
    "Verify an exported MP4 file on disk: runs ffprobe (resolution, FPS, codecs, bitrate, duration), measures EBU R128 loudness (LUFS, True Peak, clipping, silences), and extracts actual rendered PNG frames from the MP4 so the AI can visually confirm the final exported video.",
    {
      projectId: IdSchema,
      filename: z.string().min(1).max(200).optional(),
      timestamps: z.array(z.number().min(0)).max(6).optional(),
      maxWidth: z.number().int().min(160).max(1080).optional().default(480),
    },
    async ({ projectId, filename, timestamps, maxWidth }) => {
      const res = await client.inspectExportedVideo(projectId, { filename, timestamps, maxWidth });
      const contentBlocks: (
        | { type: "image"; data: string; mimeType: string }
        | { type: "text"; text: string }
      )[] = [];

      for (const f of res.frames) {
        contentBlocks.push({
          type: "image",
          data: f.pngDataUrl.replace(/^data:image\/png;base64,/, ""),
          mimeType: "image/png",
        });
      }

      contentBlocks.push({
        type: "text",
        text: JSON.stringify({
          projectId: res.projectId,
          filename: res.filename,
          fileSizeBytes: res.fileSizeBytes,
          durationSec: res.durationSec,
          width: res.width,
          height: res.height,
          fps: res.fps,
          videoCodec: res.videoCodec,
          audioCodec: res.audioCodec,
          videoBitrateKbps: res.videoBitrateKbps,
          audioAnalysis: res.audioAnalysis,
          framesExtracted: res.frames.map(({ pngDataUrl: _p, ...m }) => m),
        }),
      });

      return { content: contentBlocks };
    },
  );

  server.tool(
    "analyze_audio_and_tts",
    "Analyze project audio assets/clips (EBU R128 LUFS, True Peak, clipping, leading/trailing silences, speaking rate WPM, voice-to-subtitle sync & overlap detection) OR benchmark/test a TTS provider & voice (`mode='tts_benchmark'`) without modifying the project.",
    {
      mode: z.enum(["project_audio", "tts_benchmark"]).optional().default("project_audio"),
      projectId: IdSchema.optional(),
      assetId: IdSchema.optional(),
      trackId: IdSchema.optional(),
      clipId: IdSchema.optional(),
      provider: TtsProviderSchema.optional().default("windows_sapi"),
      text: z.string().min(1).max(1200).optional(),
      voiceId: z.string().max(200).optional(),
      language: z.string().max(24).optional().default("es"),
      speed: z.number().min(0.5).max(2.0).optional().default(1.0),
      modelId: z.string().max(160).optional(),
      stylePrompt: z.string().max(400).optional(),
    },
    async ({ mode, projectId, assetId, trackId, clipId, provider, text, voiceId, language, speed, modelId, stylePrompt }) => {
      if (mode === "tts_benchmark") {
        const res = await client.benchmarkTts({ provider, text, voiceId, language, speed, modelId, stylePrompt });
        return jsonContent(res);
      }
      if (!projectId) {
        throw new Error("projectId is required when mode='project_audio'");
      }
      const res = await client.analyzeProjectAudio(projectId, { assetId, trackId, clipId });
      return jsonContent(res);
    },
  );

  server.tool(
    "enhance_asset",
    "Improve an existing project asset in-place or as a copy: Audio DSP ('denoise', 'voice_enhance', 'normalize' -16 LUFS, 'trim_silence', 'deess_warm', 'fade_clean' with before/after loudness metrics), Image/Pixel-Art filters ('upscale_pixel_nearest', 'sharpen', 'auto_contrast', 'resize', 'warm_grade', 'cool_grade', 'grayscale', 'remove_bg_chroma'), or SVG enhancement (color palette remapping via `colorMap`, `strokeScale`, auto `viewBox`, minify) with instant PNG preview.",
    {
      projectId: IdSchema,
      assetId: IdSchema,
      mode: z.enum(["replace", "copy"]).optional().default("replace"),
      copyName: z.string().min(1).max(160).optional(),
      audioAction: z
        .enum(["denoise", "voice_enhance", "normalize", "trim_silence", "deess_warm", "fade_clean"])
        .optional(),
      imageAction: z
        .enum([
          "upscale_pixel_nearest",
          "sharpen",
          "auto_contrast",
          "resize",
          "warm_grade",
          "cool_grade",
          "grayscale",
          "remove_bg_chroma",
        ])
        .optional(),
      scaleFactor: z.number().int().min(2).max(8).optional(),
      width: z.number().int().min(16).max(4096).optional(),
      height: z.number().int().min(16).max(4096).optional(),
      chromaColor: z.string().max(16).optional(),
      chromaSimilarity: z.number().min(0.01).max(0.5).optional(),
      colorMap: z.record(z.string(), z.string()).optional(),
      strokeScale: z.number().min(0.1).max(10).optional(),
      ensureViewBox: z.boolean().optional().default(true),
      minifySvg: z.boolean().optional().default(false),
      returnPreview: z.boolean().optional().default(true),
    },
    async ({ projectId, assetId, ...payload }) => {
      const res = await client.enhanceAsset(projectId, assetId, payload);
      const previewUrl = typeof res.previewPngDataUrl === "string" ? res.previewPngDataUrl : undefined;
      const { previewPngDataUrl: _p, ...meta } = res;
      if (previewUrl) {
        return {
          content: [
            { type: "image", data: previewUrl.replace(/^data:image\/png;base64,/, ""), mimeType: "image/png" },
            { type: "text", text: JSON.stringify(meta) },
          ],
        };
      }
      return jsonContent(meta);
    },
  );

  server.tool(
    "replace_project_asset",
    "Replace any existing project resource in-place (`targetAssetId`) or swap the media of a specific scene layer (`targetSceneId`+`targetLayerId`), audio clip (`targetTrackId`+`targetClipId`), or articulated character part (`targetCharacterId`+`targetCharacterPart`/`targetHeadVariant`) using a local disk file (`localFilePath`), raw `svgCode`, vector library item, audio library item, or fresh TTS voiceover — preserving transforms, keyframes, and snapshot rollback.",
    {
      projectId: IdSchema,
      targetAssetId: IdSchema.optional(),
      targetSceneId: IdSchema.optional(),
      targetLayerId: IdSchema.optional(),
      targetTrackId: IdSchema.optional(),
      targetClipId: IdSchema.optional(),
      targetCharacterId: IdSchema.optional(),
      targetCharacterPart: z
        .enum([
          "fullBody",
          "head",
          "torso",
          "leftArm",
          "rightArm",
          "leftHand",
          "rightHand",
          "leftLeg",
          "rightLeg",
          "leftFoot",
          "rightFoot",
          "hat",
          "prop",
        ])
        .optional(),
      targetHeadVariant: z.string().max(40).optional(),
      keepOriginalAssetId: z.boolean().optional().default(true),
      preserveClipDuration: z.boolean().optional().default(false),
      name: z.string().min(1).max(160).optional(),
      kind: AssetKindSchema.optional(),
      scaleMode: ScaleModeSchema.optional(),
      sourceType: z.enum(["local_file", "svg_code", "vector_library", "audio_library", "tts"]),
      localFilePath: z.string().min(1).optional(),
      filename: z.string().min(1).max(200).optional(),
      svgCode: z.string().min(10).max(2_000_000).optional(),
      libraryVector: z
        .object({
          source: z
            .enum([
              "videos",
              "workspace",
              "iconify",
              "openverse",
              "wikimedia",
              "pixel_game_sprites",
              "openmoji_props",
              "svg_backgrounds",
            ])
            .default("videos"),
          itemId: z.string().optional(),
          iconifyName: z.string().optional(),
          remoteUrl: z.string().optional(),
          color: z.string().optional(),
          license: z.string().optional(),
          author: z.string().optional(),
          sourceUrl: z.string().optional(),
        })
        .optional(),
      libraryAudio: z
        .object({
          source: z
            .enum(["openverse", "wikimedia", "internet_archive", "local_workspace", "local_videos", "local"])
            .default("openverse"),
          itemId: z.string().optional(),
          remoteUrl: z.string().optional(),
          license: z.string().optional(),
          author: z.string().optional(),
          attribution: z.string().optional(),
          sourceUrl: z.string().optional(),
        })
        .optional(),
      tts: z
        .object({
          provider: TtsProviderSchema.default("windows_sapi"),
          text: z.string().min(1).max(8000),
          voiceId: z.string().max(200).optional(),
          language: z.string().max(24).default("es"),
          speed: z.number().min(0.5).max(2.0).default(1.0),
          pitch: z.number().min(-50).max(50).optional(),
          modelId: z.string().max(160).optional(),
          stylePrompt: z.string().max(400).optional(),
        })
        .optional(),
      returnPreview: z.boolean().optional().default(true),
    },
    async ({ projectId, sourceType, localFilePath, filename, ...rest }) => {
      let apiSourceType: "base64" | "svg_code" | "vector_library" | "audio_library" | "tts" =
        sourceType === "local_file" ? "base64" : sourceType;
      let base64: string | undefined;
      let resolvedFilename = filename;

      if (sourceType === "local_file") {
        if (!allowLocalFilesystem) {
          throw new Error(
            "replace_project_asset(sourceType='local_file') is disabled on remote HTTP MCP connections for security. Use svg_code, vector_library, audio_library, or tts instead.",
          );
        }
        if (!localFilePath) {
          throw new Error("localFilePath is required when sourceType='local_file'");
        }
        const resolved = resolveCrossPlatformPath(localFilePath);
        assertSafeLocalFilePath(resolved);
        const bytes = await fs.readFile(resolved);
        base64 = bytes.toString("base64");
        resolvedFilename = resolvedFilename ?? path.posix.basename(normalizePosixPath(resolved));
      }

      const res = await client.replaceProjectAsset(projectId, {
        ...rest,
        sourceType: apiSourceType,
        base64,
        filename: resolvedFilename,
      });

      const previewUrl = typeof res.previewPngDataUrl === "string" ? res.previewPngDataUrl : undefined;
      const { previewPngDataUrl: _p, ...meta } = res;
      if (previewUrl) {
        return {
          content: [
            { type: "image", data: previewUrl.replace(/^data:image\/png;base64,/, ""), mimeType: "image/png" },
            { type: "text", text: JSON.stringify(meta) },
          ],
        };
      }
      return jsonContent(meta);
    },
  );

  server.tool(
    "debug_project_state",
    "Deep debugger for a Storia Studio project: inspects exact active scene, visible layers, camera, active subtitle/word, playing audio clips, and effects at any `timestamp` (in seconds), plus scene transition sync mismatches, missing disk asset files, orphan unreferenced assets, and rollback snapshot history.",
    {
      projectId: IdSchema,
      timestamp: z.number().min(0).optional(),
      checkDiskAssets: z.boolean().optional().default(true),
    },
    async ({ projectId, timestamp, checkDiskAssets }) => {
      const res = await client.debugProject(projectId, { timestamp, checkDiskAssets });
      return jsonContent(res);
    },
  );

  server.tool(
    "run_studio_diagnostics",
    "Run end-to-end Storia Studio self-tests and environment diagnostics: checks FFmpeg & GPU NVENC/VideoToolbox/VAAPI/QSV/CPU encoders, Python modules (`faster_whisper`, `kokoro_onnx`, `piper`, `onnxruntime`, `av`, `soundfile`), TTS providers readiness, enabled media libraries, and an optional live WebGL2 smoke-test render on a project (`smokeRenderProjectId`).",
    {
      checkPython: z.boolean().optional().default(true),
      checkTts: z.boolean().optional().default(true),
      checkLibraries: z.boolean().optional().default(true),
      smokeRenderProjectId: IdSchema.optional(),
    },
    async (payload) => {
      const res = await client.runDiagnostics(payload);
      return jsonContent(res);
    },
  );

  // ==========================================================================
  // v0.3.0 STUDIO SUITE TOOLS: AUTO JUMP-CUT, BEAT GRID, BRAND KITS,
  // THUMBNAILS, COMMUNITY PACKS & LIVE AI ACTIVITY HUD
  // ==========================================================================

  server.tool(
    "auto_jump_cut_audio",
    "Automatically detect and remove dead silences/pauses from a voice/narration audio clip using FFmpeg silencedetect, splitting into tight clips and optionally remapping subtitles and scene durations.",
    {
      projectId: IdSchema,
      trackId: IdSchema,
      clipId: IdSchema,
      noiseDb: z.number().min(-70).max(-10).optional().default(-36),
      minSilenceSec: z.number().min(0.1).max(5).optional().default(0.45),
      padSec: z.number().min(0).max(0.3).optional().default(0.07),
      syncSubtitles: z.boolean().optional().default(true),
      syncScenes: z.boolean().optional().default(false),
    },
    async ({ projectId, ...rest }) => {
      void client.reportAiActivity(projectId, {
        status: "running",
        toolName: "auto_jump_cut_audio",
        summary: "Recortando silencios automáticamente (Auto Jump-Cut)…",
      }).catch(() => {});
      const res = await client.autoJumpCutAudio(projectId, rest);
      return jsonContent(res);
    },
  );

  server.tool(
    "detect_audio_beats",
    "Analyze a music audio clip to detect rhythmic beats & BPM, store the beat grid on the project timeline, and optionally snap scene cuts to musical beats.",
    {
      projectId: IdSchema,
      trackId: IdSchema.optional(),
      clipId: IdSchema.optional(),
      snapScenesToBeats: z.boolean().optional().default(false),
      addMarkers: z.boolean().optional().default(false),
    },
    async ({ projectId, trackId, clipId, snapScenesToBeats, addMarkers }) => {
      void client.reportAiActivity(projectId, {
        status: "running",
        toolName: "detect_audio_beats",
        summary: "Detectando BPM y Beat Grid musical…",
      }).catch(() => {});
      const res = await client.detectAudioBeats(projectId, {
        trackId,
        clipId,
        alignScenes: snapScenesToBeats,
        addMarkers,
      });
      return jsonContent(res);
    },
  );

  server.tool(
    "list_brand_kits",
    "List all reusable Brand Kits (channel profiles with palette, animation style, typography, subtitle preset, default character, and watermark).",
    {},
    async () => {
      const res = await client.listBrandKits();
      return jsonContent(res);
    },
  );

  server.tool(
    "create_brand_kit",
    "Create or update a reusable Brand Kit (channel profile) so any project can inherit consistent palette, style, font, subtitle preset, default character, and watermark in one call.",
    {
      id: IdSchema.optional(),
      name: z.string().min(1).max(120),
      description: z.string().max(400).optional(),
      animationStyle: AnimationStyleIdSchema.optional().default("storia_editorial"),
      subtitlePresetId: z.string().max(80).optional().default("hormozi_punch"),
      fontFamily: z.string().max(80).optional().default("Figtree"),
      palette: z
        .object({
          primary: z.string().optional(),
          accent: z.string().optional(),
          background: z.string().optional(),
          text: z.string().optional(),
          stroke: z.string().optional(),
        })
        .optional(),
      watermark: z
        .object({
          enabled: z.boolean().optional(),
          text: z.string().max(80).optional(),
          position: z.enum(["top_left", "top_right", "bottom_left", "bottom_right"]).optional(),
          opacity: z.number().min(0.05).max(1).optional(),
        })
        .optional(),
    },
    async (payload) => {
      const res = await client.saveBrandKit(payload);
      return jsonContent(res);
    },
  );

  server.tool(
    "apply_brand_kit",
    "Apply a saved Brand Kit to a project in 1 click (updates animation style, subtitle preset/colors/font, default character, and scene watermark).",
    {
      projectId: IdSchema,
      kitId: IdSchema,
    },
    async ({ projectId, kitId }) => {
      void client.reportAiActivity(projectId, {
        status: "running",
        toolName: "apply_brand_kit",
        summary: `Aplicando Brand Kit "${kitId}" al proyecto…`,
      }).catch(() => {});
      const res = await client.applyBrandKit(projectId, kitId);
      return jsonContent(res);
    },
  );

  server.tool(
    "generate_thumbnail",
    "Render and save a high-contrast thumbnail/cover PNG (`16:9`, `9:16`, or `1:1`) from any timestamp of the project with optional bold headline, subtitle, badge, and contrast boost. Returns the PNG image for visual inspection.",
    {
      projectId: IdSchema,
      timeSec: z.number().min(0).optional().default(0.5),
      aspectRatio: z.enum(["16:9", "9:16", "1:1"]).optional().default("16:9"),
      headline: z.string().max(90).optional(),
      subheadline: z.string().max(90).optional(),
      badgeText: z.string().max(32).optional(),
      title: z.string().max(90).optional(),
      subtitle: z.string().max(90).optional(),
      badge: z.string().max(32).optional(),
      accentColor: z.string().max(32).optional().default("#f7c8d6"),
      contrastBoost: z.number().min(0.8).max(1.6).optional().default(1.12),
      burnSubtitles: z.boolean().optional().default(false),
    },
    async ({ projectId, headline, subheadline, badgeText, title, subtitle, badge, ...rest }) => {
      void client.reportAiActivity(projectId, {
        status: "running",
        toolName: "generate_thumbnail",
        summary: `Generando miniatura ${rest.aspectRatio ?? "16:9"}…`,
      }).catch(() => {});
      const res = await client.generateThumbnail(projectId, {
        ...rest,
        headline: headline ?? title,
        subheadline: subheadline ?? subtitle,
        badgeText: badgeText ?? badge,
      });
      const { pngDataUrl, ...meta } = res;
      if (pngDataUrl) {
        return {
          content: [
            { type: "image", data: pngDataUrl.replace(/^data:image\/png;base64,/, ""), mimeType: "image/png" },
            { type: "text", text: JSON.stringify(meta) },
          ],
        };
      }
      return jsonContent(meta);
    },
  );

  server.tool(
    "list_community_packs",
    "List installed Community Packs (custom props, subtitle presets, characters, and visual themes).",
    {},
    async () => {
      const res = await client.listCommunityPacks();
      return jsonContent(res);
    },
  );

  server.tool(
    "report_ai_activity",
    "Broadcast a live status message to the Storia Studio AI Activity HUD so the user sees what the agent is currently working on.",
    {
      projectId: IdSchema,
      status: z.enum(["running", "done", "error"]).optional().default("running"),
      toolName: z.string().max(100).optional(),
      summary: z.string().min(1).max(240),
    },
    async ({ projectId, status, toolName, summary }) => {
      const res = await client.reportAiActivity(projectId, { status, toolName, summary });
      return jsonContent(res);
    },
  );

  // ============================================================================
  // AUTO PUBLISHER & CONTENT SCHEDULER MCP TOOLS (9 TOOLS)
  // ============================================================================

  server.tool(
    "publish_video",
    "Publish a completed Storia Studio project immediately (or into the live publishing queue) across one or more connected social accounts (YouTube Shorts, TikTok, Instagram Reels, Facebook Reels, X, LinkedIn, Pinterest). Automatically generates platform-optimized exports and AI metadata if omitted.",
    {
      projectId: IdSchema,
      accountIds: z.array(IdSchema).min(1),
      immediate: z.boolean().optional().default(true),
      exportTemplateId: IdSchema.optional(),
      tone: ContentToneSchema.optional().default("viral"),
      language: ContentLanguageSchema.optional().default("en"),
      visibility: PostVisibilitySchema.optional().default("public"),
      metadataOverrides: z
        .record(
          SocialPlatformSchema,
          z.object({
            title: z.string().max(300).optional(),
            caption: z.string().max(5000).optional(),
            description: z.string().max(5000).optional(),
            hashtags: z.array(z.string().max(64)).max(30).optional(),
            keywords: z.array(z.string().max(64)).max(30).optional(),
            cta: z.string().max(300).optional(),
          }),
        )
        .optional(),
    },
    async (args) => {
      const res = await client.publishVideo(args);
      return jsonContent(res);
    },
  );

  server.tool(
    "schedule_video",
    "Schedule a Storia Studio project for future publication on the Content Calendar, either at an explicit ISO-8601 timestamp or using the AI Smart Scheduler to pick the highest-engagement day/hour.",
    {
      projectId: IdSchema,
      accountIds: z.array(IdSchema).min(1),
      scheduledAt: z.string().datetime().optional(),
      useSmartScheduler: z.boolean().optional().default(true),
      timezone: z.string().max(80).optional().default("UTC"),
      priority: z.number().int().min(1).max(100).optional().default(50),
      exportTemplateId: IdSchema.optional(),
      tone: ContentToneSchema.optional().default("viral"),
      language: ContentLanguageSchema.optional().default("en"),
      visibility: PostVisibilitySchema.optional().default("public"),
    },
    async (args) => {
      const res = await client.scheduleVideo(args);
      return jsonContent(res);
    },
  );

  server.tool(
    "cancel_publication",
    "Cancel a pending, scheduled, or retrying publication job or calendar slot before it goes live.",
    {
      jobId: IdSchema.optional(),
      scheduledPostId: IdSchema.optional(),
      reason: z.string().max(240).optional(),
    },
    async (args) => {
      const res = await client.cancelPublication(args);
      return jsonContent(res);
    },
  );

  server.tool(
    "connect_platform",
    "Initiate a secure OAuth 2.0 connection for a social media platform (YouTube Shorts, TikTok, Instagram Reels, Facebook Reels, X, LinkedIn, Pinterest). Under Zero-Trust security, OAuth approval happens in the user's desktop browser; optionally creates a local sandbox creator account for testing when requested on localhost.",
    {
      platform: SocialPlatformSchema,
      displayName: z.string().min(1).max(120).optional(),
      handle: z.string().max(120).optional(),
      sandboxMode: z.boolean().optional().default(false),
    },
    async ({ platform, displayName, handle, sandboxMode }) => {
      if (sandboxMode && displayName) {
        const res = await client.connectSandboxPlatformAccount({ platform, displayName, handle });
        return jsonContent(res);
      }
      const res = await client.startPlatformOAuth(platform);
      return jsonContent({
        ...res,
        instruction: res.authUrl
          ? "Open authUrl in the local desktop browser to complete OAuth 2.0 securely."
          : "Configure your OAuth Client ID in Storia Studio › Accounts (or pass sandboxMode=true + displayName on localhost to create a local test channel).",
      });
    },
  );

  server.tool(
    "disconnect_platform",
    "Disconnect a connected social media account and remove its encrypted AES-256-GCM credentials (requires local desktop host authorization).",
    {
      accountId: IdSchema,
    },
    async ({ accountId }) => {
      const res = await client.disconnectPlatformAccount(accountId);
      return jsonContent(res);
    },
  );

  server.tool(
    "generate_metadata",
    "Generate AI-tailored titles, captions, descriptions, hashtags, keywords, and CTAs per social platform for a Storia Studio project, supporting 5 tones (educational, viral, professional, storytelling, news) and 6 languages (en, es, pt, ja, fr, de).",
    {
      projectId: IdSchema,
      platforms: z.array(SocialPlatformSchema).min(1),
      tone: ContentToneSchema.optional().default("viral"),
      language: ContentLanguageSchema.optional().default("en"),
      templateId: IdSchema.optional(),
      customInstructions: z.string().max(500).optional(),
    },
    async (args) => {
      const res = await client.generatePublisherMetadata(args);
      return jsonContent(res);
    },
  );

  server.tool(
    "get_analytics",
    "Retrieve post-publication social analytics across connected accounts: views, watch time, retention rate, CTR, engagement rate, likes, comments, shares, followers gained, platform comparisons, and top-performing videos.",
    {
      days: z.number().int().min(1).max(365).optional().default(30),
      platform: SocialPlatformSchema.optional(),
      accountId: IdSchema.optional(),
      projectId: IdSchema.optional(),
    },
    async (args) => {
      const res = await client.getPublisherAnalytics(args);
      return jsonContent(res);
    },
  );

  server.tool(
    "get_queue",
    "Inspect the persistent publishing queue (pending, scheduled, publishing, published, failed, retrying, canceled) along with connected accounts summary.",
    {
      state: PublishJobStateSchema.optional(),
      platform: SocialPlatformSchema.optional(),
      accountId: IdSchema.optional(),
      limit: z.number().int().min(1).max(200).optional().default(50),
    },
    async (args) => {
      const [queue, accounts] = await Promise.all([
        client.getPublisherQueue(args),
        client.listPublisherAccounts(args.platform),
      ]);
      return jsonContent({ ...queue, accounts: accounts.accounts });
    },
  );

  server.tool(
    "create_campaign",
    "Create an automated multi-day publishing campaign across completed projects and connected accounts (e.g. 20 videos over 30 days, 2 posts/day at optimal engagement hours, avoiding duplicates). Supports presets: daily_growth, aggressive_growth, educational_channel, story_channel, brand_promotion.",
    {
      name: z.string().min(1).max(140),
      preset: CampaignPresetSchema.optional().default("daily_growth"),
      projectIds: z.array(IdSchema).min(1),
      accountIds: z.array(IdSchema).min(1),
      startDate: z.string().datetime().optional(),
      durationDays: z.number().int().min(1).max(90).optional().default(30),
      postsPerDay: z.number().int().min(1).max(12).optional(),
      preferredHours: z.array(z.number().int().min(0).max(23)).optional(),
      timezone: z.string().max(80).optional().default("UTC"),
      useSmartScheduler: z.boolean().optional().default(true),
      avoidDuplicates: z.boolean().optional().default(true),
      tone: ContentToneSchema.optional(),
      language: ContentLanguageSchema.optional().default("en"),
      activateImmediately: z.boolean().optional().default(true),
    },
    async (args) => {
      const res = await client.createPublisherCampaign(args);
      return jsonContent(res);
    },
  );

  return server;
}
