import type {
  AspectRatio,
  Asset,
  AssetKind,
  EditReceipt,
  ExportSettings,
  Fps,
  Project,
  ProjectOperation,
  ProjectWorkflowStatus,
  ResolutionPreset,
  ScaleMode,
  TransitionConfig,
} from "@storia/schema";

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
  status?: ProjectWorkflowStatus;
  autoPublishEnabled?: boolean;
  aspectRatio: string;
  resolution: string;
  fps: number;
  sceneCount: number;
  durationSec: number;
  updatedAt: string;
  preview?: ProjectPreviewMeta;
}

export interface SystemCapabilities {
  platform: string;
  cpus: number;
  totalMemGb: number;
  nodeVersion: string;
  ffmpegVersion: string | null;
  vaapiDevice?: string | null;
  encoders: {
    h264_nvenc: boolean;
    hevc_nvenc: boolean;
    av1_nvenc: boolean;
    h264_amf?: boolean;
    hevc_amf?: boolean;
    av1_amf?: boolean;
    h264_videotoolbox?: boolean;
    hevc_videotoolbox?: boolean;
    h264_vaapi?: boolean;
    h264_qsv?: boolean;
    libx264: boolean;
    libx265?: boolean;
  };
  recommendedEncoder:
    | "h264_nvenc"
    | "h264_amf"
    | "h264_videotoolbox"
    | "h264_vaapi"
    | "h264_qsv"
    | "libx264";
}

export type ExportJobStatus =
  | "queued"
  | "mixing_audio"
  | "rendering_frames"
  | "finalizing"
  | "completed"
  | "failed"
  | "cancelled";

export interface ExportProbeResult {
  durationSec: number;
  sizeBytes: number;
  bitRate: number;
  video?: {
    codec: string;
    width: number;
    height: number;
    fps: string;
    pixFmt: string;
  };
  audio?: {
    codec: string;
    sampleRate: number;
    channels: number;
  };
}

export interface ExportJob {
  id: string;
  projectId: string;
  status: ExportJobStatus;
  stageLabel: string;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  settings: ExportSettings;
  width: number;
  height: number;
  fps: number;
  codec: string;
  isGpu: boolean;
  fallbackReason?: string;
  concurrency?: number;
  motionBlurSamples?: number;
  shutterAngle?: number;
  totalFrames: number;
  currentFrame: number;
  progress: number;
  renderFps: number;
  etaSec: number | null;
  outputFilename?: string;
  outputPath?: string;
  downloadUrl?: string;
  srtFilename?: string;
  srtDownloadUrl?: string;
  probe?: ExportProbeResult;
  error?: string;
}

export interface ExportFileEntry {
  filename: string;
  sizeBytes: number;
  modifiedAt: string;
  url: string;
}

export type LibraryId =
  | "openverse"
  | "iconify"
  | "wikimedia"
  | "internet_archive"
  | "pixel_game_sprites"
  | "openmoji_props"
  | "svg_backgrounds"
  | "pexels"
  | "pixabay"
  | "wikipedia"
  | "fandom"
  | "safebooru"
  | "wallhaven"
  | "local_videos"
  | "local_workspace";

export type LibraryApiKeyProvider = "pexels" | "pixabay" | "wallhaven";

export type LibraryAssetType =
  | "sfx"
  | "music"
  | "sprites"
  | "backgrounds"
  | "vectors"
  | "icons"
  | "photos"
  | "videos"
  | "portraits";

export interface LibraryCatalogItem {
  id: LibraryId;
  name: string;
  tagline: string;
  description: string;
  kind: "online" | "builtin" | "local";
  assetTypes: LibraryAssetType[];
  license: string;
  estimatedCount: string;
  requiresApiKey: boolean;
  apiKeyProvider?: LibraryApiKeyProvider;
  hasApiKey?: boolean;
  apiKeyPreview?: string | null;
  apiKeyUrl?: string;
  supportsVector: boolean;
  supportsAudio: boolean;
  supportsMedia?: boolean;
  defaultEnabled: boolean;
  enabled: boolean;
  websiteUrl?: string;
}

export type MediaLibrarySource =
  | "pexels"
  | "pixabay"
  | "wikipedia"
  | "wikimedia"
  | "fandom"
  | "safebooru"
  | "wallhaven";

export type MediaOrientation = "all" | "portrait" | "landscape" | "square";

export interface MediaLibraryItem {
  id: string;
  name: string;
  summary?: string;
  source: MediaLibrarySource;
  provider: string;
  mediaType: "photo" | "video";
  previewUrl: string;
  remoteUrl: string;
  thumbnailRemoteUrl?: string;
  sourceUrl?: string;
  author?: string;
  license: string;
  width?: number;
  height?: number;
  durationSec?: number;
  wiki?: string;
  lang?: string;
  tags: string[];
  suggestedPlacement: "background" | "sprite" | "video" | "pip";
}

export interface FandomWikiPreset {
  slug: string;
  label: string;
}

export interface MediaSearchResponse {
  items: MediaLibraryItem[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
  onlineWarning?: string;
  disabledLibrary?: boolean;
  requiresApiKeyMissing?: boolean;
  popularFandomWikis?: FandomWikiPreset[];
}

export interface LibrariesCatalogResponse {
  libraries: LibraryCatalogItem[];
  enabled: Record<LibraryId, boolean>;
}

export type VectorLibrarySource =
  | "videos"
  | "workspace"
  | "iconify"
  | "openverse"
  | "wikimedia"
  | "pixel_game_sprites"
  | "openmoji_props"
  | "svg_backgrounds";
export type VectorLibraryCategory = "backgrounds" | "sprites" | "overlays" | "icons";

export interface VectorLibraryItem {
  id: string;
  name: string;
  source: VectorLibrarySource;
  category: VectorLibraryCategory;
  video?: string;
  collection?: string;
  iconifyName?: string;
  previewUrl: string;
  remoteUrl?: string;
  license: string;
  author?: string;
  sourceUrl?: string;
  tags: string[];
  suggestedPlacement: "background" | "sprite";
  defaultScaleMode: "linear" | "nearest";
}

export interface VectorSearchResponse {
  items: VectorLibraryItem[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
  facets: {
    videos: string[];
    categories: Record<VectorLibraryCategory, number>;
    counts: { videos: number; workspace: number };
  };
  onlineWarning?: string;
  disabledLibrary?: boolean;
}

export type AudioLibrarySource =
  | "openverse"
  | "wikimedia"
  | "internet_archive"
  | "local_workspace"
  | "local_videos";
export type AudioLibraryCategory = "sfx" | "music" | "ambience";

export interface AudioLibraryItem {
  id: string;
  name: string;
  source: AudioLibrarySource;
  provider: string;
  category: AudioLibraryCategory;
  durationSec?: number;
  license: string;
  licenseVersion?: string;
  author?: string;
  attribution?: string;
  previewUrl: string;
  remoteUrl?: string;
  sourceUrl?: string;
  video?: string;
  tags: string[];
}

export interface LibraryCacheStats {
  cacheDir: string;
  searchEntries: number;
  svgFiles: number;
  audioFiles: number;
  totalBytes: number;
}

export interface AudioSearchResponse {
  items: AudioLibraryItem[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
  localCount: number;
  onlineWarning?: string;
  disabledLibrary?: boolean;
}

export type TtsProviderId =
  | "windows_sapi"
  | "macos_say"
  | "edge_tts"
  | "huggingface"
  | "gemini_tts"
  | "google_cloud_tts"
  | "elevenlabs"
  | "voicestudio"
  | "piper"
  | "kokoro"
  | "openai"
  | "custom_api";

export interface TtsVoiceInfo {
  id: string;
  name: string;
  language: string;
  gender?: string;
  provider: TtsProviderId;
  installed?: boolean;
  downloadable?: boolean;
  sizeLabel?: string;
  previewUrl?: string;
  description?: string;
  modelId?: string;
}

export interface TtsPublicConfig {
  hasHuggingfaceToken: boolean;
  huggingfaceDefaultModel: string;
  huggingfaceUseInferenceApi: boolean;
  hasGeminiKey: boolean;
  geminiTtsModel: string;
  hasGoogleCloudTtsKey: boolean;
  hasElevenlabsKey: boolean;
  elevenlabsModel: string;
  hasOpenaiKey: boolean;
  openaiBaseUrl: string;
  openaiModel: string;
  voiceStudioUrl: string;
  hasVoiceStudioKey: boolean;
  customApiUrl: string;
  customApiHeaderName: string;
  hasCustomApiKey: boolean;
  customApiBodyTemplate: string;
}

export type HfTtsRuntimeFamily =
  | "kokoro_onnx"
  | "piper_onnx"
  | "kitten_tts"
  | "transformers_tts"
  | "qwen3_tts"
  | "chatterbox"
  | "f5_tts"
  | "parler_tts";

export type RuntimeInstallPreset =
  | "edge_tts"
  | "piper"
  | "kokoro"
  | "transformers_tts"
  | "qwen3_tts"
  | "chatterbox"
  | "parler_tts"
  | "kitten_tts"
  | "f5_tts";

export interface TtsHardwareProfile {
  platform: string;
  arch: string;
  cpuModel: string;
  cpuCores: number;
  ramTotalGb: number;
  ramFreeGb: number;
  diskFreeGb: number | null;
  gpu: {
    detected: boolean;
    vendor: "nvidia" | "apple" | "amd" | "intel" | "unknown";
    name: string;
    vramTotalGb: number;
    vramFreeGb: number;
    cudaAvailable: boolean;
    rocmAvailable?: boolean;
    xpuAvailable?: boolean;
    mpsAvailable: boolean;
  };
  software: {
    pythonAvailable: boolean;
    pythonVersion: string | null;
    torchVersion: string | null;
    ffmpegAvailable: boolean;
    espeakAvailable: boolean;
    modules: Record<string, boolean>;
  };
}

export interface HfAccountInfo {
  hasToken: boolean;
  authenticated: boolean;
  username: string | null;
  fullname: string | null;
  plan: string | null;
  error?: string;
}

export interface TtsModelCompatibility {
  status: "optimal" | "compatible" | "tight" | "incompatible";
  score: number;
  device: "cuda" | "mps" | "onnx_cpu" | "cpu";
  missingPackages: string[];
  needsHfToken: boolean;
  reasons: string[];
}

export interface TtsHubModelEntry {
  repoId: string;
  name: string;
  author: string;
  runtime: HfTtsRuntimeFamily;
  description: string;
  languages: string[];
  license: string;
  diskSizeGb: number;
  minVramGb: number;
  recVramGb: number;
  minRamGb: number;
  cpuSupported: boolean;
  speedRating: "ultra" | "fast" | "medium" | "heavy";
  qualityRating: 1 | 2 | 3 | 4 | 5;
  voiceCloning: boolean;
  stylePromptSupport: boolean;
  gated: boolean;
  curated: boolean;
  recommended: boolean;
  downloads?: number;
  likes?: number;
  tags: string[];
  defaultVoice: string;
  voices: { id: string; name: string; language: string; gender?: string }[];
  runtimePreset: RuntimeInstallPreset;
  pipInstallHint: string;
  hfUrl: string;
  installed: boolean;
  installedPath: string | null;
  installedBytes: number;
  compatibility: TtsModelCompatibility;
}

export interface InstalledHfModelManifest {
  repoId: string;
  slug: string;
  name: string;
  runtime: HfTtsRuntimeFamily;
  installedAt: string;
  totalBytes: number;
  files: string[];
  languages: string[];
  defaultVoice: string;
  voices: { id: string; name: string; language: string; gender?: string }[];
  dirPath: string;
}

export interface HfInstallJob {
  id: string;
  repoId: string;
  name: string;
  status: "queued" | "downloading" | "completed" | "failed" | "cancelled";
  percent: number;
  downloadedBytes: number;
  totalBytes: number;
  filesCompleted: number;
  filesTotal: number;
  currentFile: string;
  startedAt: string;
  completedAt: string | null;
  error: string | null;
  installedPath: string | null;
}

export interface TtsHubOverviewResponse {
  hardware: TtsHardwareProfile;
  account: HfAccountInfo;
  config: TtsPublicConfig;
  curated: TtsHubModelEntry[];
  installed: InstalledHfModelManifest[];
  jobs: HfInstallJob[];
  runtimePresets: {
    id: RuntimeInstallPreset;
    label: string;
    hint: string;
    installed: boolean;
  }[];
  security?: { localAdminAllowed: boolean; reason?: string };
}

export type AccessMode = "local" | "lan";
export type TunnelProvider = "none" | "ngrok" | "cloudflare";
export type CloudflareTunnelMode = "quick" | "named_token";
export type AiHarnessId =
  | "universal"
  | "claude"
  | "chatgpt"
  | "codex"
  | "antigravity"
  | "opencode"
  | "cursor";
export type AiTransportMode = "tunnel" | "lan" | "stdio";

export type McpToolProfile = "full" | "optimized";

export interface ConnectivityPublicConfig {
  accessMode: AccessMode;
  port: number;
  mcpHttpEnabled: boolean;
  mcpAuthEnabled: boolean;
  mcpAuthToken: string;
  mcpAutoApproveTools?: boolean;
  mcpToolProfile?: McpToolProfile;
  tunnel: {
    provider: TunnelProvider;
    autoStart: boolean;
    ngrok: {
      hasAuthtoken: boolean;
      domain: string;
      region: string;
    };
    cloudflare: {
      mode: CloudflareTunnelMode;
      hasTunnelToken: boolean;
      tunnelId?: string | null;
      persistentHostname: string;
    };
  };
}

export interface CloudflareRouteEntry {
  hostname: string;
  service: string;
  http2Origin?: boolean;
}

export interface LanAddressInfo {
  interfaceName: string;
  address: string;
  studioUrl: string;
  mcpUrl: string;
}

export interface TunnelBinaryStatus {
  installed: boolean;
  binPath: string | null;
  version: string | null;
}

export interface TunnelRuntimeStatus {
  state: "stopped" | "starting" | "running" | "error";
  provider: TunnelProvider;
  publicUrl: string | null;
  mcpUrl: string | null;
  mobileAccessUrl?: string | null;
  tunnelId?: string | null;
  routeHostname?: string | null;
  routeService?: string | null;
  routeRoutes?: CloudflareRouteEntry[];
  configVersion?: number | null;
  routeWarning?: string | null;
  persistent: boolean;
  pid: number | null;
  startedAt: string | null;
  error: string | null;
  recentLogs: string[];
}

export interface ConnectivityStatusResponse {
  config: ConnectivityPublicConfig;
  runtime: {
    listeningHost: string;
    listeningPort: number;
    ipv6LoopbackActive?: boolean;
    lanActiveNow: boolean;
    restartRequiredForBind: boolean;
    localStudioUrl: string;
    localMcpUrl: string;
    cloudflareServiceUrl?: string;
    lanAddresses: LanAddressInfo[];
    mcpStdioEntry: string;
    mcpStdioWindowsEntry: string;
  };
  binaries: {
    ngrok: TunnelBinaryStatus;
    cloudflared: TunnelBinaryStatus;
  };
  tunnel: TunnelRuntimeStatus;
}

export interface AiIntegrationBundle {
  harness: AiHarnessId;
  harnessLabel: string;
  mode: AiTransportMode;
  mcpUrl: string;
  studioUrl: string;
  authRequired: boolean;
  authHeader: string | null;
  configFormat: "json" | "toml";
  configFilename: string;
  configSnippet: string;
  structuredPrompt: string;
}

export interface TtsProviderStatus {
  id: TtsProviderId;
  name: string;
  kind: "local" | "cloud" | "self_hosted";
  available: boolean;
  ready: boolean;
  detail: string;
  requiresApiKey?: boolean;
  installableModels?: {
    id: string;
    name: string;
    language: string;
    sizeLabel: string;
    installed: boolean;
  }[];
  pythonPackageInstalled?: boolean;
  pipInstallHint?: string;
}

let remoteAuthRequiredListener: ((message?: string) => void) | null = null;

export function setRemoteAuthRequiredListener(cb: ((message?: string) => void) | null): void {
  remoteAuthRequiredListener = cb;
}

export function notifyRemoteAuthRequired(message?: string): void {
  remoteAuthRequiredListener?.(message);
}

import { getCurrentLocale, SupportedLocale, tx } from "../i18n";

const DEFAULT_API_HEADERS: Record<string, string> = {
  "ngrok-skip-browser-warning": "true",
};

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    ...DEFAULT_API_HEADERS,
    "X-Storia-Lang": getCurrentLocale(),
  };
  if (init?.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  let res: Response;
  try {
    res = await fetch(url, {
      credentials: "same-origin",
      ...init,
      headers: {
        ...headers,
        ...(init?.headers as Record<string, string> | undefined),
      },
    });
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err);
    throw new Error(
      tx("Sin conexión con el servidor de Storia Studio ({{v0}}). Si estás usando un túnel remoto, abre el enlace seguro para móvil o verifica que el servidor esté encendido.", { v0: raw }),
    );
  }
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    if (res.status === 401 && url.startsWith("/api/") && !url.startsWith("/api/auth/")) {
      remoteAuthRequiredListener?.(
        tx("Sesión remota requerida. Abre el enlace seguro para móvil desde tu PC o ingresa tu código de acceso."),
      );
    }
    throw new Error(`API ${res.status}: ${text}`);
  }
  return (await res.json()) as T;
}

export const studioApi = {
  async getI18nStatus(): Promise<{
    language: SupportedLocale;
    requestLanguage: SupportedLocale;
    supported: { code: SupportedLocale; name: string; nativeName: string; bcp47: string }[];
  }> {
    return fetchJson("/api/i18n");
  },

  async setLanguage(language: SupportedLocale): Promise<{ ok: boolean; language: SupportedLocale }> {
    return fetchJson("/api/i18n/language", {
      method: "POST",
      body: JSON.stringify({ language }),
    });
  },

  async listProjects(): Promise<ProjectSummary[]> {
    const data = await fetchJson<{ projects: ProjectSummary[] }>("/api/projects");
    return data.projects;
  },

  async getProject(id: string): Promise<Project> {
    const data = await fetchJson<{ project: Project }>(`/api/projects/${encodeURIComponent(id)}`);
    return data.project;
  },

  async createProject(params: {
    id?: string;
    name?: string;
    template?: "blank" | "demo";
    aspectRatio?: AspectRatio;
    resolution?: ResolutionPreset;
    fps?: Fps;
  }): Promise<Project> {
    const data = await fetchJson<{ project: Project }>("/api/projects", {
      method: "POST",
      body: JSON.stringify(params),
    });
    return data.project;
  },

  async saveProject(project: Project): Promise<Project> {
    const data = await fetchJson<{ project: Project }>(`/api/projects/${encodeURIComponent(project.id)}`, {
      method: "PUT",
      body: JSON.stringify(project),
    });
    return data.project;
  },

  async duplicateProject(id: string, opts?: { newId?: string; name?: string }): Promise<Project> {
    const data = await fetchJson<{ project: Project }>(
      `/api/projects/${encodeURIComponent(id)}/duplicate`,
      {
        method: "POST",
        body: JSON.stringify(opts ?? {}),
      },
    );
    return data.project;
  },

  async deleteProject(id: string): Promise<{ deleted: boolean }> {
    return fetchJson<{ deleted: boolean }>(`/api/projects/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },

  async saveProjectCover(
    projectId: string,
    dataUrl: string,
  ): Promise<{ ok: boolean; coverUrl: string; coverKind: "captured" }> {
    return fetchJson(`/api/projects/${encodeURIComponent(projectId)}/cover`, {
      method: "POST",
      body: JSON.stringify({ dataUrl }),
    });
  },

  async renderProjectCover(
    projectId: string,
    timeSec?: number,
  ): Promise<{ ok: boolean; coverUrl: string; coverKind: "captured" }> {
    return fetchJson(`/api/projects/${encodeURIComponent(projectId)}/cover/render`, {
      method: "POST",
      body: JSON.stringify(timeSec !== undefined ? { timeSec } : {}),
    });
  },

  async importLegacyManifest(payload: {
    id?: string;
    manifest: Record<string, unknown>;
  }): Promise<Project> {
    const data = await fetchJson<{ project: Project }>("/api/projects/import-legacy", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return data.project;
  },

  async applyOperations(
    projectId: string,
    operations: ProjectOperation[],
    source: "ui" | "mcp" | "api" = "ui",
  ): Promise<{ project: Project; receipt: EditReceipt }> {
    return fetchJson<{ project: Project; receipt: EditReceipt }>(
      `/api/projects/${encodeURIComponent(projectId)}/operations`,
      {
        method: "POST",
        body: JSON.stringify({ operations, source }),
      },
    );
  },

  async restoreSnapshot(projectId: string, snapshotId: string): Promise<Project> {
    const data = await fetchJson<{ project: Project }>(
      `/api/projects/${encodeURIComponent(projectId)}/snapshots/${encodeURIComponent(snapshotId)}/restore`,
      { method: "POST", body: "{}" },
    );
    return data.project;
  },

  async uploadAsset(
    projectId: string,
    payload: {
      name: string;
      filename: string;
      kind: AssetKind;
      scaleMode?: ScaleMode;
      mimeType?: string;
      width?: number;
      height?: number;
      durationSec?: number;
      base64: string;
      insertToTimeline?: boolean;
      audioCategory?: "voice" | "music" | "sfx" | "ambience";
      startSec?: number;
      saveToUserLibrary?: boolean;
    },
  ): Promise<{
    asset: Asset;
    insertedClipId?: string;
    targetTrackId?: string;
    project: Project;
    receipt: EditReceipt;
  }> {
    return fetchJson<{
      asset: Asset;
      insertedClipId?: string;
      targetTrackId?: string;
      project: Project;
      receipt: EditReceipt;
    }>(`/api/projects/${encodeURIComponent(projectId)}/assets`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async getCapabilities(refresh = false): Promise<SystemCapabilities> {
    return fetchJson<SystemCapabilities>(`/api/system/capabilities${refresh ? "?refresh=true" : ""}`);
  },

  async installManagedFfmpeg(): Promise<{
    ok: boolean;
    installed: boolean;
    binDir: string;
    ffmpegPath: string;
    capabilities: SystemCapabilities;
  }> {
    return fetchJson("/api/system/install-ffmpeg", {
      method: "POST",
      body: "{}",
    });
  },

  async startExport(
    projectId: string,
    settings?: Partial<ExportSettings>,
    outputName?: string,
  ): Promise<ExportJob> {
    const data = await fetchJson<{ job: ExportJob }>(
      `/api/projects/${encodeURIComponent(projectId)}/exports`,
      {
        method: "POST",
        body: JSON.stringify({ settings, outputName, wait: false }),
      },
    );
    return data.job;
  },

  async listExports(projectId: string): Promise<{ jobs: ExportJob[]; files: ExportFileEntry[] }> {
    return fetchJson<{ jobs: ExportJob[]; files: ExportFileEntry[] }>(
      `/api/projects/${encodeURIComponent(projectId)}/exports`,
    );
  },

  async getExportJob(jobId: string): Promise<ExportJob> {
    const data = await fetchJson<{ job: ExportJob }>(`/api/exports/${encodeURIComponent(jobId)}`);
    return data.job;
  },

  async cancelExport(jobId: string): Promise<ExportJob> {
    const data = await fetchJson<{ job: ExportJob }>(
      `/api/exports/${encodeURIComponent(jobId)}/cancel`,
      { method: "POST", body: "{}" },
    );
    return data.job;
  },

  async getLibrariesCatalog(): Promise<LibrariesCatalogResponse> {
    return fetchJson<LibrariesCatalogResponse>("/api/libraries/catalog");
  },

  async updateLibrariesConfig(enabled: Partial<Record<LibraryId, boolean>>): Promise<LibrariesCatalogResponse> {
    return fetchJson<LibrariesCatalogResponse>("/api/libraries/config", {
      method: "POST",
      body: JSON.stringify({ enabled }),
    });
  },

  async saveLibraryApiKey(
    provider: LibraryApiKeyProvider,
    apiKey: string | null,
  ): Promise<LibrariesCatalogResponse> {
    return fetchJson<LibrariesCatalogResponse>("/api/libraries/credentials", {
      method: "POST",
      body: JSON.stringify({ provider, apiKey }),
    });
  },

  async searchMedia(params: {
    q?: string;
    source?: "all" | MediaLibrarySource;
    mediaType?: "all" | "photo" | "video";
    orientation?: MediaOrientation;
    lang?: string;
    wiki?: string;
    boardCategory?: "all" | "general" | "anime" | "people";
    page?: number;
    pageSize?: number;
    refresh?: boolean;
  }): Promise<MediaSearchResponse> {
    const sp = new URLSearchParams();
    if (params.q) sp.set("q", params.q);
    if (params.source) sp.set("source", params.source);
    if (params.mediaType) sp.set("mediaType", params.mediaType);
    if (params.orientation) sp.set("orientation", params.orientation);
    if (params.lang) sp.set("lang", params.lang);
    if (params.wiki) sp.set("wiki", params.wiki);
    if (params.boardCategory) sp.set("boardCategory", params.boardCategory);
    if (params.page) sp.set("page", String(params.page));
    if (params.pageSize) sp.set("pageSize", String(params.pageSize));
    if (params.refresh) sp.set("refresh", "true");
    return fetchJson<MediaSearchResponse>(`/api/libraries/media?${sp.toString()}`);
  },

  async importMediaFromLibrary(
    projectId: string,
    payload: {
      remoteUrl: string;
      mediaType: "photo" | "video";
      name: string;
      source: MediaLibrarySource;
      license?: string;
      author?: string;
      sourceUrl?: string;
      insertMode: "asset_only" | "background" | "sprite" | "video" | "pip";
      pipShape?: "rounded" | "polaroid" | "circle" | "rift";
      pipLabel?: string;
      videoFit?: "contain" | "cover" | "stretch";
      videoMuted?: boolean;
      videoLoop?: boolean;
      sceneId?: string;
      replaceLayerId?: string;
      widthNorm?: number;
    },
  ): Promise<{ asset: Project["assets"][number]; insertedLayerId?: string; sceneId?: string; project: Project; receipt: EditReceipt }> {
    return fetchJson(`/api/projects/${encodeURIComponent(projectId)}/libraries/media/import`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async getLibraryCacheStats(): Promise<LibraryCacheStats> {
    return fetchJson<LibraryCacheStats>("/api/libraries/cache");
  },

  async clearLibraryCache(): Promise<LibraryCacheStats> {
    return fetchJson<LibraryCacheStats>("/api/libraries/cache/clear", {
      method: "POST",
      body: "{}",
    });
  },

  async searchVectors(params: {
    q?: string;
    source?: "all" | VectorLibrarySource;
    category?: "all" | VectorLibraryCategory;
    video?: string;
    collection?: string;
    color?: string;
    page?: number;
    pageSize?: number;
    refresh?: boolean;
  }): Promise<VectorSearchResponse> {
    const sp = new URLSearchParams();
    if (params.q) sp.set("q", params.q);
    if (params.source) sp.set("source", params.source);
    if (params.category) sp.set("category", params.category);
    if (params.video) sp.set("video", params.video);
    if (params.collection) sp.set("collection", params.collection);
    if (params.color) sp.set("color", params.color);
    if (params.page) sp.set("page", String(params.page));
    if (params.pageSize) sp.set("pageSize", String(params.pageSize));
    if (params.refresh) sp.set("refresh", "true");
    return fetchJson<VectorSearchResponse>(`/api/libraries/vectors?${sp.toString()}`);
  },

  async importVectorFromLibrary(
    projectId: string,
    payload: {
      itemId?: string;
      iconifyName?: string;
      remoteUrl?: string;
      color?: string;
      name: string;
      source: VectorLibrarySource;
      category?: string;
      license?: string;
      author?: string;
      sourceUrl?: string;
      insertMode: "asset_only" | "sprite" | "background";
      sceneId?: string;
      replaceLayerId?: string;
      widthNorm?: number;
      scaleMode?: ScaleMode;
    },
  ): Promise<{ asset: Asset; insertedLayerId?: string; sceneId?: string; project: Project; receipt: EditReceipt }> {
    return fetchJson(
      `/api/projects/${encodeURIComponent(projectId)}/libraries/vectors/import`,
      {
        method: "POST",
        body: JSON.stringify({ ...payload, requestSource: "ui" }),
      },
    );
  },

  async searchAudio(params: {
    q?: string;
    source?: "openverse" | "wikimedia" | "internet_archive" | "local" | "all";
    category?: "all" | "sfx" | "music" | "ambience" | "psx";
    license?: "all" | "cc0" | "cc-by";
    duration?: "all" | "short" | "medium" | "long";
    page?: number;
    pageSize?: number;
    refresh?: boolean;
  }): Promise<AudioSearchResponse> {
    const sp = new URLSearchParams();
    if (params.q) sp.set("q", params.q);
    if (params.source) sp.set("source", params.source);
    if (params.category) sp.set("category", params.category);
    if (params.license) sp.set("license", params.license);
    if (params.duration) sp.set("duration", params.duration);
    if (params.page) sp.set("page", String(params.page));
    if (params.pageSize) sp.set("pageSize", String(params.pageSize));
    if (params.refresh) sp.set("refresh", "true");
    return fetchJson<AudioSearchResponse>(`/api/libraries/audio?${sp.toString()}`);
  },

  async importAudioFromLibrary(
    projectId: string,
    payload: {
      itemId?: string;
      remoteUrl?: string;
      name: string;
      category: AudioLibraryCategory;
      source: AudioLibrarySource | "local";
      license?: string;
      author?: string;
      attribution?: string;
      sourceUrl?: string;
      durationSec?: number;
      insertToTimeline: boolean;
      startSec?: number;
      trackId?: string;
      replaceTrackId?: string;
      replaceClipId?: string;
      preserveClipDuration?: boolean;
    },
  ): Promise<{ asset: Asset; durationSec: number; insertedClipId?: string; trackId?: string; project: Project; receipt: EditReceipt }> {
    return fetchJson(
      `/api/projects/${encodeURIComponent(projectId)}/libraries/audio/import`,
      {
        method: "POST",
        body: JSON.stringify({ ...payload, requestSource: "ui" }),
      },
    );
  },

  async transcribeAudioClip(
    projectId: string,
    payload: {
      trackId: string;
      clipId: string;
      language?: string;
      model?: "tiny" | "base" | "small" | "medium";
      replaceExisting?: boolean;
    },
  ): Promise<{ language: string; cuesCount: number; project: Project; receipt: EditReceipt }> {
    return fetchJson(`/api/projects/${encodeURIComponent(projectId)}/audio/transcribe`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async processAudioClip(
    projectId: string,
    payload: {
      trackId: string;
      clipId: string;
      action: "denoise" | "voice_enhance" | "normalize" | "trim_silence";
    },
  ): Promise<{ asset: Asset; durationSec: number; project: Project; receipt: EditReceipt }> {
    return fetchJson(`/api/projects/${encodeURIComponent(projectId)}/audio/process`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async applyTransitionWithSfx(
    projectId: string,
    payload: {
      sceneId?: string;
      applyToAll?: boolean;
      transition: TransitionConfig;
      addSoundEffect?: boolean;
    },
  ): Promise<{ appliedCount: number; sfxAssetId?: string; project: Project; receipt: EditReceipt }> {
    return fetchJson(`/api/projects/${encodeURIComponent(projectId)}/transitions/apply`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async getTtsProviders(
    refresh = false,
  ): Promise<{
    config: TtsPublicConfig;
    providers: TtsProviderStatus[];
    security?: { localAdminAllowed: boolean; reason?: string };
  }> {
    return fetchJson(`/api/tts/providers${refresh ? "?refresh=true" : ""}`);
  },

  async updateTtsConfig(patch: Record<string, string | boolean | undefined>): Promise<{ config: TtsPublicConfig }> {
    return fetchJson("/api/tts/config", {
      method: "POST",
      body: JSON.stringify(patch),
    });
  },

  async getTtsHubOverview(refresh = false): Promise<TtsHubOverviewResponse> {
    return fetchJson(`/api/tts/hub${refresh ? "?refresh=true" : ""}`);
  },

  async searchHfTtsModels(params: {
    q?: string;
    language?: string;
    sort?: "downloads" | "likes" | "trending" | "lastModified";
    limit?: number;
    onlyCompatible?: boolean;
  }): Promise<{ items: TtsHubModelEntry[]; warning?: string }> {
    const qs = new URLSearchParams();
    if (params.q) qs.set("q", params.q);
    if (params.language) qs.set("language", params.language);
    if (params.sort) qs.set("sort", params.sort);
    if (params.limit) qs.set("limit", String(params.limit));
    if (params.onlyCompatible) qs.set("onlyCompatible", "true");
    return fetchJson(`/api/tts/hf/search?${qs.toString()}`);
  },

  async getHfTtsModelDetails(repoId: string): Promise<{
    model: TtsHubModelEntry;
    files: { filename: string; sizeBytes: number }[];
    totalWeightBytes: number;
  }> {
    return fetchJson(`/api/tts/hf/model?repoId=${encodeURIComponent(repoId)}`);
  },

  async verifyHfToken(payload: {
    token?: string;
    save?: boolean;
  }): Promise<{ account: HfAccountInfo; config: TtsPublicConfig }> {
    return fetchJson("/api/tts/hf/verify-token", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async installHfTtsModel(repoId: string): Promise<{ job: HfInstallJob }> {
    return fetchJson("/api/tts/hf/install", {
      method: "POST",
      body: JSON.stringify({ repoId }),
    });
  },

  async getHfInstallJob(jobId: string): Promise<{ job: HfInstallJob }> {
    return fetchJson(`/api/tts/hf/install/${encodeURIComponent(jobId)}`);
  },

  async cancelHfInstallJob(jobId: string): Promise<{ job: HfInstallJob }> {
    return fetchJson(`/api/tts/hf/install/${encodeURIComponent(jobId)}/cancel`, {
      method: "POST",
      body: "{}",
    });
  },

  async uninstallHfTtsModel(repoId: string): Promise<{ uninstalled: boolean; repoId: string }> {
    return fetchJson("/api/tts/hf/uninstall", {
      method: "POST",
      body: JSON.stringify({ repoId }),
    });
  },

  async installTtsRuntimePreset(preset: RuntimeInstallPreset): Promise<{
    ok: boolean;
    preset: RuntimeInstallPreset;
    packages: string[];
    output: string;
    hardware: TtsHardwareProfile;
  }> {
    return fetchJson("/api/tts/runtime/install", {
      method: "POST",
      body: JSON.stringify({ preset }),
    });
  },

  async uninstallTtsRuntimePreset(preset: RuntimeInstallPreset): Promise<{
    ok: boolean;
    preset: RuntimeInstallPreset;
    packages: string[];
    output: string;
    hardware: TtsHardwareProfile;
  }> {
    return fetchJson("/api/tts/runtime/uninstall", {
      method: "POST",
      body: JSON.stringify({ preset }),
    });
  },

  async listTtsVoices(
    provider: TtsProviderId,
    refresh = false,
  ): Promise<{ voices: TtsVoiceInfo[]; warning?: string }> {
    return fetchJson(`/api/tts/voices?provider=${encodeURIComponent(provider)}${refresh ? "&refresh=true" : ""}`);
  },

  async installTtsModel(
    provider: "piper" | "kokoro",
    modelId: string,
  ): Promise<{ installed: boolean; modelId: string; totalBytes: number; path: string }> {
    return fetchJson("/api/tts/models/install", {
      method: "POST",
      body: JSON.stringify({ provider, modelId }),
    });
  },

  async previewTtsAudio(payload: {
    provider: TtsProviderId;
    text: string;
    voiceId?: string;
    language?: string;
    speed?: number;
    pitch?: number;
    modelId?: string;
    stylePrompt?: string;
    stability?: number;
    similarityBoost?: number;
    style?: number;
    voiceStudioUrl?: string;
    customApiUrl?: string;
  }): Promise<Blob> {
    const res = await fetch("/api/tts/preview", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        ...DEFAULT_API_HEADERS,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      if (res.status === 401) {
        remoteAuthRequiredListener?.(tx("Sesión remota requerida para pre-escuchar TTS."));
      }
      const txt = await res.text().catch(() => "");
      throw new Error(txt || `TTS preview failed (${res.status})`);
    }
    return res.blob();
  },

  async generateProjectTts(
    projectId: string,
    payload: {
      provider: TtsProviderId;
      text: string;
      voiceId?: string;
      language?: string;
      speed?: number;
      pitch?: number;
      modelId?: string;
      stylePrompt?: string;
      stability?: number;
      similarityBoost?: number;
      style?: number;
      voiceStudioUrl?: string;
      customApiUrl?: string;
      clipName?: string;
      insertToTimeline?: boolean;
      startSec?: number;
      trackId?: string;
      replaceTrackId?: string;
      replaceClipId?: string;
      preserveClipDuration?: boolean;
      autoSubtitles?: boolean;
    },
  ): Promise<{
    asset: Asset;
    durationSec: number;
    providerLabel: string;
    insertedClipId?: string;
    trackId?: string;
    cuesCount: number;
    subtitleWarning?: string;
    project: Project;
    receipt: EditReceipt;
  }> {
    return fetchJson(`/api/projects/${encodeURIComponent(projectId)}/tts/generate`, {
      method: "POST",
      body: JSON.stringify({ ...payload, requestSource: "ui" }),
    });
  },

  async generateProjectTtsFromSubtitles(
    projectId: string,
    payload: {
      provider: TtsProviderId;
      mode: "grouped" | "individual";
      cueIds?: string[];
      voiceId?: string;
      language?: string;
      speed?: number;
      pitch?: number;
      modelId?: string;
      stylePrompt?: string;
      stability?: number;
      similarityBoost?: number;
      style?: number;
      voiceStudioUrl?: string;
      customApiUrl?: string;
      clipName?: string;
      trackId?: string;
      replaceExistingVoiceClips?: boolean;
      syncSubtitleTimings?: boolean;
      autoSubtitles?: boolean;
      minGapSec?: number;
    },
  ): Promise<{
    mode: "grouped" | "individual";
    providerLabel: string;
    trackId: string;
    assets: Asset[];
    insertedClipIds: string[];
    clipsCreated: number;
    cuesProcessed: number;
    cuesUpdated: number;
    totalDurationSec: number;
    subtitleWarning?: string;
    project: Project;
    receipt: EditReceipt;
  }> {
    return fetchJson(`/api/projects/${encodeURIComponent(projectId)}/tts/from-subtitles`, {
      method: "POST",
      body: JSON.stringify({ ...payload, requestSource: "ui" }),
    });
  },

  async getConnectivityStatus(refresh = false): Promise<ConnectivityStatusResponse> {
    return fetchJson(`/api/connectivity${refresh ? "?refresh=true" : ""}`);
  },

  async updateConnectivityConfig(patch: {
    accessMode?: AccessMode;
    port?: number;
    mcpHttpEnabled?: boolean;
    mcpAuthEnabled?: boolean;
    mcpAutoApproveTools?: boolean;
    mcpToolProfile?: McpToolProfile;
    tunnelProvider?: TunnelProvider;
    tunnelAutoStart?: boolean;
    ngrokAuthtoken?: string;
    ngrokDomain?: string;
    ngrokRegion?: string;
    cloudflareMode?: CloudflareTunnelMode;
    cloudflareTunnelToken?: string;
    cloudflarePersistentHostname?: string;
  }): Promise<ConnectivityStatusResponse> {
    return fetchJson("/api/connectivity/config", {
      method: "POST",
      body: JSON.stringify(patch),
    });
  },

  async rotateConnectivityToken(): Promise<ConnectivityStatusResponse> {
    return fetchJson("/api/connectivity/token/rotate", { method: "POST", body: "{}" });
  },

  async rotateMobileAccessCode(): Promise<ConnectivityStatusResponse> {
    return fetchJson("/api/connectivity/mobile-link/rotate", { method: "POST", body: "{}" });
  },

  async unlockRemoteSession(token: string): Promise<{ ok: boolean; authenticated: boolean }> {
    return fetchJson("/api/auth/remote-unlock", {
      method: "POST",
      body: JSON.stringify({ token }),
    });
  },

  async logoutRemoteSession(): Promise<{ ok: boolean }> {
    return fetchJson("/api/auth/remote-logout", { method: "POST", body: "{}" });
  },

  async startTunnel(provider?: "ngrok" | "cloudflare"): Promise<ConnectivityStatusResponse> {
    return fetchJson("/api/connectivity/tunnel/start", {
      method: "POST",
      body: JSON.stringify(provider ? { provider } : {}),
    });
  },

  async stopTunnel(): Promise<ConnectivityStatusResponse> {
    return fetchJson("/api/connectivity/tunnel/stop", { method: "POST", body: "{}" });
  },

  async installTunnelBinary(provider: "ngrok" | "cloudflare"): Promise<ConnectivityStatusResponse> {
    return fetchJson("/api/connectivity/tunnel/install", {
      method: "POST",
      body: JSON.stringify({ provider }),
    });
  },

  async getOAuthStatus(): Promise<OAuthStatusSummary> {
    return fetchJson("/api/connectivity/oauth/status");
  },

  async revokeAllOAuthSessions(): Promise<OAuthStatusSummary> {
    return fetchJson("/api/connectivity/oauth/revoke-all", {
      method: "POST",
      body: "{}",
    });
  },

  async getAiIntegrationBundle(
    harness: AiHarnessId,
    mode: AiTransportMode,
  ): Promise<AiIntegrationBundle> {
    const sp = new URLSearchParams({ harness, mode });
    return fetchJson(`/api/connectivity/ai-prompt?${sp.toString()}`);
  },

  async importSubtitles(
    projectId: string,
    payload: {
      content: string;
      format?: "auto" | "srt" | "vtt";
      tiktokMode?: boolean;
      combineTokensWithinMs?: number;
      breakOnSilenceAfterMs?: number;
      maxWordsPerPage?: number;
      replaceExisting?: boolean;
    },
  ): Promise<{ format: "srt" | "vtt"; importedCount: number; project: Project }> {
    return fetchJson(`/api/projects/${encodeURIComponent(projectId)}/subtitles/import`, {
      method: "POST",
      body: JSON.stringify({ ...payload, requestSource: "ui" }),
    });
  },

  async rechunkSubtitlesTikTok(
    projectId: string,
    payload: {
      combineTokensWithinMs?: number;
      breakOnSilenceAfterMs?: number;
      maxWordsPerPage?: number;
    } = {},
  ): Promise<{ pagesCount: number; project: Project }> {
    return fetchJson(`/api/projects/${encodeURIComponent(projectId)}/subtitles/tiktok-rechunk`, {
      method: "POST",
      body: JSON.stringify({ ...payload, requestSource: "ui" }),
    });
  },

  async getSvgAssetCode(
    projectId: string,
    assetId: string,
  ): Promise<{ asset: Asset; filename: string; svgCode: string; editable: boolean }> {
    return fetchJson(
      `/api/projects/${encodeURIComponent(projectId)}/assets/${encodeURIComponent(assetId)}/svg`,
    );
  },

  async updateSvgAssetCode(
    projectId: string,
    assetId: string,
    payload: {
      svgCode: string;
      mode: "replace" | "copy";
      copyName?: string;
      updateLayerRef?: { sceneId: string; layerId: string };
    },
  ): Promise<{ asset: Asset; svgCode: string; mode: "replace" | "copy"; project: Project; receipt: EditReceipt }> {
    return fetchJson(
      `/api/projects/${encodeURIComponent(projectId)}/assets/${encodeURIComponent(assetId)}/svg`,
      {
        method: "PUT",
        body: JSON.stringify({ ...payload, requestSource: "ui" }),
      },
    );
  },

  async getStorageStats(): Promise<StorageStatsResponse> {
    return fetchJson("/api/storage/stats");
  },

  async getOnboardingStatus(): Promise<OnboardingStatusPayload> {
    return fetchJson("/api/onboarding/status");
  },

  async completeOnboarding(payload: {
    projectsDir?: string;
    modelsDir?: string;
    customAssetsDir?: string;
    enabledLibraries?: Partial<Record<LibraryId, boolean>>;
    connectivity?: {
      accessMode?: AccessMode;
      mcpHttpEnabled?: boolean;
      mcpAuthEnabled?: boolean;
      tunnelProvider?: TunnelProvider;
      tunnelAutoStart?: boolean;
    };
    preferences?: Partial<OnboardingPreferences>;
    createStarterProject?: boolean;
  }): Promise<{
    ok: boolean;
    completed: boolean;
    restartRequired: boolean;
    starterProjectId: string | null;
    status: OnboardingStatusPayload;
  }> {
    return fetchJson("/api/onboarding/complete", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async skipOnboarding(): Promise<{ ok: boolean; completed: boolean }> {
    return fetchJson("/api/onboarding/skip", { method: "POST", body: "{}" });
  },

  async resetOnboarding(): Promise<{ ok: boolean; completed: boolean }> {
    return fetchJson("/api/onboarding/reset", { method: "POST", body: "{}" });
  },

  async getUpdatesStatus(): Promise<UpdateStatusPayload> {
    return fetchJson("/api/updates/status");
  },

  async updateUpdatesConfig(payload: {
    channel?: UpdateChannel;
    autoCheck?: boolean;
  }): Promise<{ ok: boolean; config: UpdateConfig; status: UpdateStatusPayload }> {
    return fetchJson("/api/updates/config", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async checkForUpdates(channel?: UpdateChannel): Promise<{
    ok: boolean;
    result: UpdateCheckResult;
    status: UpdateStatusPayload;
  }> {
    return fetchJson("/api/updates/check", {
      method: "POST",
      body: JSON.stringify(channel ? { channel } : {}),
    });
  },

  async downloadUpdate(
    channel?: UpdateChannel,
    wait = false,
  ): Promise<{ ok: boolean; download: UpdateDownloadState }> {
    return fetchJson("/api/updates/download", {
      method: "POST",
      body: JSON.stringify({ ...(channel ? { channel } : {}), wait }),
    });
  },

  async audioJumpCut(
    projectId: string,
    payload: {
      trackId: string;
      clipId: string;
      noiseDb?: number;
      minSilenceSec?: number;
      padSec?: number;
      syncSubtitles?: boolean;
      syncScenes?: boolean;
    },
  ): Promise<{
    ok: boolean;
    removedSec: number;
    cutsCount: number;
    silencesDetected: number;
    project: Project;
    receipt?: EditReceipt;
  }> {
    return fetchJson(`/api/projects/${encodeURIComponent(projectId)}/audio/jump-cut`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async detectAudioBeats(
    projectId: string,
    payload?: {
      trackId?: string;
      clipId?: string;
      alignScenes?: boolean;
      addMarkers?: boolean;
    },
  ): Promise<{
    ok: boolean;
    beatGrid: {
      bpm: number;
      beats: number[];
      strongBeats: number[];
      sourceClipId?: string;
      sourceAssetId?: string;
      snapEnabled: boolean;
    };
    project: Project;
    receipt: EditReceipt;
  }> {
    return fetchJson(`/api/projects/${encodeURIComponent(projectId)}/audio/beats`, {
      method: "POST",
      body: JSON.stringify(payload ?? {}),
    });
  },

  async listBrandKits(): Promise<{ kits: BrandKit[] }> {
    return fetchJson("/api/brand-kits");
  },

  async saveBrandKit(kit: BrandKitInput): Promise<{ kit: BrandKit; kits: BrandKit[] }> {
    return fetchJson("/api/brand-kits", {
      method: "POST",
      body: JSON.stringify(kit),
    });
  },

  async deleteBrandKit(kitId: string): Promise<{ ok: boolean; kits: BrandKit[] }> {
    return fetchJson(`/api/brand-kits/${encodeURIComponent(kitId)}`, {
      method: "DELETE",
    });
  },

  async applyBrandKit(
    projectId: string,
    kitId: string,
  ): Promise<{ ok: boolean; kit: BrandKit; project: Project; receipt: EditReceipt }> {
    return fetchJson(
      `/api/projects/${encodeURIComponent(projectId)}/brand-kits/${encodeURIComponent(kitId)}/apply`,
      { method: "POST", body: JSON.stringify({ requestSource: "ui" }) },
    );
  },

  async generateThumbnail(
    projectId: string,
    payload: ThumbnailRequestPayload,
  ): Promise<{
    ok: boolean;
    filename: string;
    downloadUrl: string;
    width: number;
    height: number;
    pngDataUrl: string;
  }> {
    return fetchJson(`/api/projects/${encodeURIComponent(projectId)}/thumbnail`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  getExportStoriaUrl(projectId: string, asTemplate = false): string {
    return `/api/projects/${encodeURIComponent(projectId)}/export-storia${asTemplate ? "?template=true" : ""}`;
  },

  async importStoriaPackage(payload: {
    base64: string;
    projectId?: string;
    name?: string;
  }): Promise<{ ok: boolean; project: Project; importedAssets: number }> {
    return fetchJson("/api/projects/import-storia", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async listCommunityPacks(): Promise<{ packs: InstalledCommunityPack[] }> {
    return fetchJson("/api/community-packs");
  },

  async installCommunityPack(payload: {
    archiveBase64?: string;
    manifest?: unknown;
  }): Promise<{ ok: boolean; pack: InstalledCommunityPack; packs: InstalledCommunityPack[] }> {
    return fetchJson("/api/community-packs/install", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async deleteCommunityPack(packId: string): Promise<{ ok: boolean; packs: InstalledCommunityPack[] }> {
    return fetchJson(`/api/community-packs/${encodeURIComponent(packId)}`, {
      method: "DELETE",
    });
  },

  async listFonts(): Promise<ServerFontsResponse> {
    return fetchJson("/api/fonts");
  },

  async importFonts(payload: {
    files: {
      filename: string;
      base64: string;
      family?: string;
      category?: ServerFontCategory;
      weight?: number;
      style?: "normal" | "italic";
      license?: string;
    }[];
  }): Promise<ServerFontsResponse & { ok: boolean; imported: ServerFontRecord[] }> {
    return fetchJson("/api/fonts/import", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async searchOnlineFonts(params?: {
    q?: string;
    source?: "all" | OnlineFontSourceId;
    category?: "all" | ServerFontCategory;
    subset?: string;
    page?: number;
    pageSize?: number;
    refresh?: boolean;
  }): Promise<OnlineFontSearchResult> {
    const sp = new URLSearchParams();
    if (params?.q) sp.set("q", params.q);
    if (params?.source) sp.set("source", params.source);
    if (params?.category) sp.set("category", params.category);
    if (params?.subset) sp.set("subset", params.subset);
    if (params?.page) sp.set("page", String(params.page));
    if (params?.pageSize) sp.set("pageSize", String(params.pageSize));
    if (params?.refresh) sp.set("refresh", "true");
    const qs = sp.toString();
    return fetchJson(`/api/fonts/library/search${qs ? `?${qs}` : ""}`);
  },

  async installOnlineFont(payload: {
    source: OnlineFontSourceId;
    fontId: string;
    family?: string;
    weights?: number[];
    includeItalic?: boolean;
    subset?: string;
    category?: ServerFontCategory;
  }): Promise<ServerFontsResponse & { ok: boolean; installed: ServerFontRecord[] }> {
    return fetchJson("/api/fonts/library/install", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async updateFontMetadata(
    idOrFamily: string,
    patch: { family?: string; category?: ServerFontCategory; byFamily?: boolean },
  ): Promise<ServerFontsResponse & { ok: boolean; updated: ServerFontRecord[] }> {
    return fetchJson(`/api/fonts/${encodeURIComponent(idOrFamily)}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
  },

  async deleteFont(
    idOrFamily: string,
    byFamily = false,
  ): Promise<ServerFontsResponse & { ok: boolean; removed: ServerFontRecord[] }> {
    const qs = byFamily ? "?byFamily=true" : "";
    return fetchJson(`/api/fonts/${encodeURIComponent(idOrFamily)}${qs}`, {
      method: "DELETE",
    });
  },

  async getAssetsGallery(params?: {
    q?: string;
    kind?: "all" | GalleryAssetKind;
    scope?: "all" | "used" | "unused" | "created" | "local" | "library";
    projectId?: string;
    sort?: "recent" | "most_used" | "name" | "size";
    limit?: number;
  }): Promise<AssetsGalleryResponse> {
    const sp = new URLSearchParams();
    if (params?.q) sp.set("q", params.q);
    if (params?.kind && params.kind !== "all") sp.set("kind", params.kind);
    if (params?.scope && params.scope !== "all") sp.set("scope", params.scope);
    if (params?.projectId && params.projectId !== "all") sp.set("projectId", params.projectId);
    if (params?.sort) sp.set("sort", params.sort);
    if (params?.limit) sp.set("limit", String(params.limit));
    const qs = sp.toString();
    return fetchJson<AssetsGalleryResponse>(`/api/assets/gallery${qs ? `?${qs}` : ""}`);
  },

  async copyAssetBetweenProjects(payload: {
    sourceProjectId: string;
    assetId: string;
    targetProjectId: string;
  }): Promise<{ ok: boolean; asset: Asset; project: Project }> {
    return fetchJson("/api/assets/gallery/copy", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async listDirectorStyles(params?: {
    collection?: "all" | "storia" | "opuscar";
    category?: string;
    q?: string;
    compact?: boolean;
  }): Promise<{
    count: number;
    totalCount: number;
    flagshipCount: number;
    opuscarCount: number;
    styles: unknown[];
    guides: string[];
  }> {
    const sp = new URLSearchParams();
    if (params?.collection) sp.set("collection", params.collection);
    if (params?.category) sp.set("category", params.category);
    if (params?.q) sp.set("q", params.q);
    if (params?.compact !== undefined) sp.set("compact", String(params.compact));
    const qs = sp.toString();
    return fetchJson(`/api/director/styles${qs ? `?${qs}` : ""}`);
  },

  async getDirectorGuide(
    filenameOrStyleId: string,
    maxChars = 65000,
  ): Promise<{ filename: string; content: string; truncated: boolean }> {
    const sp = new URLSearchParams({ maxChars: String(maxChars) });
    const opusMatch = filenameOrStyleId.trim().match(/^opuscar\/([a-z0-9-]+(?:\.md)?)$/i);
    if (opusMatch) {
      return fetchJson(`/api/director/guides/opuscar/${encodeURIComponent(opusMatch[1]!)}?${sp.toString()}`);
    }
    return fetchJson(`/api/director/guides/${encodeURIComponent(filenameOrStyleId)}?${sp.toString()}`);
  },
};

export interface BrandKit {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  palette: {
    background: string;
    primary: string;
    accent: string;
    text: string;
    stroke: string;
  };
  fontFamily: string;
  headingFont: string;
  animationStyle: string;
  subtitlePresetId: string;
  aspectRatio: "9:16" | "16:9" | "1:1" | "custom";
  fps: 24 | 30 | 60;
  narrator?: {
    ttsProvider?: string;
    voiceId?: string;
    language: string;
    speed: number;
  };
  watermark?: {
    enabled: boolean;
    text: string;
    position: "top_left" | "top_right" | "bottom_left" | "bottom_right";
    opacity: number;
  };
  introText?: string;
  outroText?: string;
}

export type BrandKitInput = Omit<BrandKit, "id" | "createdAt" | "updatedAt"> & { id?: string };

export interface ThumbnailRequestPayload {
  timeSec: number;
  aspectRatio: "16:9" | "9:16" | "1:1";
  headline?: string;
  subheadline?: string;
  badgeText?: string;
  accentColor?: string;
  textColor?: string;
  contrastBoost?: number;
  saturationBoost?: number;
  vignette?: boolean;
  borderAccent?: boolean;
  burnSubtitles?: boolean;
}

export interface InstalledCommunityPack {
  format: "storia-community-pack-v1";
  id: string;
  name: string;
  version: string;
  author: string;
  license: string;
  description: string;
  installedAt: string;
  props: {
    id: string;
    name: string;
    category: "prop" | "background" | "icon";
    svgCode: string;
    scaleMode: "linear" | "nearest";
  }[];
  subtitlePresets: {
    id: string;
    name: string;
    description: string;
    patch: Record<string, unknown>;
  }[];
  characters: Record<string, unknown>[];
  themes: {
    id: string;
    name: string;
    background: string;
    gradientTop: string;
    gradientBottom: string;
    accent: string;
    textColor: string;
  }[];
}

export type FontFormatId = "ttf" | "otf" | "woff2" | "woff";
export type ServerFontCategory = "sans-serif" | "serif" | "display" | "handwriting" | "monospace";
export type OnlineFontSourceId = "google_fonts" | "fontsource" | "fontshare";
export type FontSourceId = "bundled" | "imported" | OnlineFontSourceId;

export interface ServerFontRecord {
  id: string;
  family: string;
  filename: string;
  url: string;
  sizeBytes: number;
  license: string;
  format?: FontFormatId;
  weight?: number;
  style?: "normal" | "italic";
  category?: ServerFontCategory;
  source?: FontSourceId;
  sourceId?: string;
  author?: string;
  sourceUrl?: string;
  installedAt?: string;
  deletable?: boolean;
}

export interface ServerFontsResponse {
  fonts: ServerFontRecord[];
  count: number;
  bundledCount?: number;
  installedCount?: number;
  fontsDir?: string;
}

export interface OnlineFontCatalogItem {
  id: string;
  fontId: string;
  family: string;
  source: OnlineFontSourceId;
  category: ServerFontCategory;
  weights: number[];
  styles: ("normal" | "italic")[];
  subsets: string[];
  variable: boolean;
  license: string;
  author?: string;
  previewCssUrl: string;
  installed?: boolean;
  installedWeights?: number[];
  installedIds?: string[];
}

export interface OnlineFontSearchResult {
  items: OnlineFontCatalogItem[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
  offlineFallback: boolean;
  sourceCounts: Record<"all" | OnlineFontSourceId, number>;
  warnings: string[];
}

export type GalleryAssetKind = "svg" | "image" | "video" | "audio" | "font";

export interface GalleryAssetItem {
  uid: string;
  id: string;
  projectId: string;
  projectName: string;
  projectUpdatedAt: string;
  name: string;
  filename: string;
  kind: GalleryAssetKind;
  rawKind: string;
  mimeType: string;
  url: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  durationSec?: number;
  scaleMode: "linear" | "nearest";
  tags: string[];
  origin: "created" | "local" | "library";
  provenanceSource: string;
  license?: string;
  author?: string;
  sourceUrl?: string;
  usageCount: number;
  usedInScenes: number;
  sceneNames: string[];
}

export interface AssetsGalleryResponse {
  items: GalleryAssetItem[];
  total: number;
  totalBytes: number;
  counts: {
    all: number;
    svg: number;
    image: number;
    video: number;
    audio: number;
    font: number;
    used: number;
    unused: number;
    created: number;
    local: number;
    library: number;
  };
  projects: { id: string; name: string; assetCount: number }[];
}

export type UpdateChannel = "stable" | "nightly";

export interface InstalledBuildInfo {
  version: string;
  channel: UpdateChannel;
  commitSha: string;
  commitShort: string;
  commitMessage: string;
  builtAt: string;
  repo: string;
  platformKey: string;
  isDesktopApp: boolean;
}

export interface RemotePlatformAsset {
  filename: string;
  url: string;
  sha256: string;
  size: number;
  kind: "runtime" | "nsis" | "msi" | "dmg" | "appimage" | "deb" | "rpm" | "launcher" | "other";
}

export interface UpdateConfig {
  channel: UpdateChannel;
  autoCheck: boolean;
  lastCheckedAt?: string;
}

export interface UpdateCheckResult {
  checkedAt: string;
  channel: UpdateChannel;
  updateAvailable: boolean;
  switchingChannel: boolean;
  reason: string;
  current: InstalledBuildInfo;
  remote: {
    version: string;
    tag: string;
    commitSha: string;
    commitShort: string;
    commitMessage: string;
    publishedAt: string;
    releaseUrl: string;
    notes: string;
  } | null;
  runtime?: RemotePlatformAsset | null;
  asset: RemotePlatformAsset | null;
  error?: string;
}

export interface UpdateDownloadState {
  phase: "idle" | "downloading" | "verifying" | "extracting" | "ready" | "error";
  installKind?: "runtime" | "installer";
  channel?: UpdateChannel;
  filename?: string;
  localPath?: string;
  extractedRuntimeDir?: string;
  sha256?: string;
  bytesDownloaded: number;
  totalBytes: number;
  percent: number;
  error?: string;
  readyAt?: string;
}

export interface UpdateStatusPayload {
  current: InstalledBuildInfo;
  config: UpdateConfig;
  lastCheck: UpdateCheckResult | null;
  download: UpdateDownloadState;
  canAutoInstall: boolean;
  localAdminAllowed?: boolean;
}

export interface OnboardingPreferences {
  theme: "dark" | "light";
  language: "es" | "en" | "pt" | "fr";
  defaultAspectRatio: "9:16" | "16:9" | "1:1";
  defaultResolution: "720p" | "1080p" | "2k" | "4k";
  defaultFps: 24 | 30 | 60;
  defaultTtsProvider: string;
  whisperModel: "tiny" | "base" | "small" | "medium";
}

export interface OnboardingStatusPayload {
  completed: boolean;
  shouldShow: boolean;
  isDesktopApp: boolean;
  localAdminAllowed?: boolean;
  completedAt?: string;
  paths: {
    installDir: string;
    dataDir: string;
    projectsDir: string;
    modelsDir: string;
    customAssetsDir: string;
    defaults: {
      dataDir: string;
      projectsDir: string;
      modelsDir: string;
    };
  };
  preferences: OnboardingPreferences;
  system?: {
    platform: string;
    cpus: number;
    totalMemGb: number;
    ffmpegAvailable: boolean;
    ffmpegVersion: string | null;
    recommendedEncoder: string;
    nvencAvailable: boolean;
    pythonAvailable: boolean;
  };
}

export interface OAuthStatusSummary {
  enabled: boolean;
  clientsCount: number;
  activeTokensCount: number;
  clients: {
    clientId: string;
    clientName: string;
    redirectHost: string;
    createdAt: string;
  }[];
}

export interface StorageStatsResponse {
  totalBytes: number;
  projects: { bytes: number; files: number; count: number; dir: string };
  exports: { bytes: number; files: number };
  cache: { searchEntries: number; svgFiles: number; audioFiles: number; totalBytes: number; cacheDir: string };
  models: { bytes: number; files: number; dir: string };
  runtime: {
    uptimeSec: number;
    nodeVersion: string;
    platform: string;
    arch: string;
    osRelease: string;
    cpuModel: string;
    cpus: number;
    freeMemGb: number;
    totalMemGb: number;
    listeningHost: string;
    listeningPort: number;
  };
}

export type ProjectSocketMessage =
  | {
      type: "project.snapshot" | "project.updated";
      projectId: string;
      source?: string;
      receipt?: EditReceipt;
      project: Project;
    }
  | {
      type: "export.progress" | "export.completed" | "export.failed";
      projectId: string;
      job: ExportJob;
    }
  | {
      type: "asset.svg_updated";
      projectId: string;
      assetId: string;
      mode: "replace" | "copy";
      source?: string;
      asset: Asset;
      svgCode: string;
    }
  | {
      type: "mcp.activity";
      projectId: string;
      status: "running" | "done" | "error";
      toolName?: string;
      summary: string;
      receiptId?: string;
      snapshotId?: string;
      timestamp: string;
    };

export function connectProjectSocket(
  projectId: string,
  handlers: {
    onMessage: (msg: ProjectSocketMessage) => void;
    onStatus: (status: "connected" | "connecting" | "offline") => void;
  },
): () => void {
  let closed = false;
  let ws: WebSocket | null = null;
  let retryTimer: number | null = null;
  let retryAttempt = 0;

  const scheduleReconnect = () => {
    if (closed || retryTimer !== null) return;
    const isHidden = typeof document !== "undefined" && document.visibilityState === "hidden";
    const baseDelay = Math.min(15_000, 2_000 * 2 ** Math.min(retryAttempt, 3));
    const delayMs = isHidden ? Math.max(baseDelay, 30_000) : baseDelay;
    retryAttempt = Math.min(retryAttempt + 1, 6);
    retryTimer = window.setTimeout(() => {
      retryTimer = null;
      connect();
    }, delayMs);
  };

  const connect = () => {
    if (closed) return;
    if (retryTimer !== null) {
      window.clearTimeout(retryTimer);
      retryTimer = null;
    }
    handlers.onStatus("connecting");
    const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
    const url = `${proto}//${window.location.host}/ws/projects/${encodeURIComponent(projectId)}`;
    ws = new WebSocket(url);

    ws.onopen = () => {
      retryAttempt = 0;
      handlers.onStatus("connected");
    };
    ws.onmessage = (evt) => {
      try {
        const msg = JSON.parse(String(evt.data)) as ProjectSocketMessage;
        handlers.onMessage(msg);
      } catch {
        // Ignore malformed frames
      }
    };
    ws.onerror = () => handlers.onStatus("offline");
    ws.onclose = () => {
      ws = null;
      if (closed) return;
      handlers.onStatus("offline");
      scheduleReconnect();
    };
  };

  const triggerImmediateRetry = () => {
    if (closed || ws !== null || retryTimer === null) return;
    if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
    retryAttempt = 0;
    connect();
  };

  window.addEventListener("online", triggerImmediateRetry);
  document.addEventListener("visibilitychange", triggerImmediateRetry);

  connect();

  return () => {
    closed = true;
    window.removeEventListener("online", triggerImmediateRetry);
    document.removeEventListener("visibilitychange", triggerImmediateRetry);
    if (retryTimer !== null) {
      window.clearTimeout(retryTimer);
      retryTimer = null;
    }
    ws?.close();
    ws = null;
  };
}
