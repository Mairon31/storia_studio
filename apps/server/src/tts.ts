import { execFile } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import {
  atomicRenameWithRetry,
  buildEnrichedChildEnv,
  resolveBundledScriptPath,
  resolveDefaultTtsModelsDir,
} from "./dataPaths.js";
import { SupportedLocale } from "./i18n.js";
import { probeAudioDurationSec } from "./libraries.js";
import {
  ensureManagedTtsVenv,
  isWslEnvironment,
  resolvePythonRunner as resolveCrossPlatformPythonRunner,
} from "./pythonEnv.js";
import {
  decryptSecret,
  encryptSecret,
  extractOriginSafe,
  normalizeSafeHttpUrl,
  redactSecrets,
} from "./secretVault.js";
import {
  buildCuratedHubEntries,
  CURATED_HF_TTS_MODELS,
  detectTtsHardwareProfile,
  EMPTY_PY_MODULES,
  getHuggingFaceModelDetails,
  HfAccountInfo,
  HfInstallJob,
  HfModelInstallManager,
  InstalledHfModelManifest,
  installPythonRuntimePreset,
  listInstalledHfModels,
  repoIdToSlug,
  RUNTIME_PRESET_PACKAGES,
  RuntimeInstallPreset,
  sanitizeRepoId,
  searchHuggingFaceTtsModels,
  TtsHardwareProfile,
  TtsHubModelEntry,
  TtsPythonModules,
  uninstallHfModel,
  uninstallPythonRuntimePreset,
  verifyHuggingFaceToken,
} from "./ttsHub.js";

const execFileAsync = promisify(execFile);

function loc(locale: SupportedLocale, es: string, en: string, pt: string, fr: string): string {
  return locale === "en" ? en : locale === "pt" ? pt : locale === "fr" ? fr : es;
}
function getLocalTtsScriptPath(): string {
  return resolveBundledScriptPath("tts_local.py");
}
const DEFAULT_MODELS_DIR = resolveDefaultTtsModelsDir();

const ELEVENLABS_BASE = ["https://", "api.elevenlabs.io", "/v1"].join("");
const OPENAI_DEFAULT_BASE = ["https://", "api.openai.com", "/v1"].join("");
const VOICESTUDIO_DEFAULT_BASE = ["http://", "localhost", ":8000"].join("");
const PIPER_HF_BASE = ["https://", "huggingface.co", "/rhasspy/piper-voices/resolve/v1.0.0"].join("");
const GEMINI_API_BASE = ["https://", "generativelanguage.googleapis.com", "/v1beta"].join("");
const GOOGLE_CLOUD_TTS_BASE = ["https://", "texttospeech.googleapis.com", "/v1"].join("");
const HF_INFERENCE_BASE = ["https://", "router.huggingface.co", "/hf-inference/models"].join("");
const KOKORO_RELEASE_BASE = [
  "https://",
  "github.com",
  "/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0",
].join("");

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

export const ALL_TTS_PROVIDER_IDS: TtsProviderId[] = [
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
];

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

export interface TtsStoredConfig {
  huggingfaceToken?: string;
  huggingfaceDefaultModel?: string;
  huggingfaceUseInferenceApi?: string;
  geminiApiKey?: string;
  geminiTtsModel?: string;
  googleCloudTtsApiKey?: string;
  elevenlabsApiKey?: string;
  elevenlabsModel?: string;
  openaiApiKey?: string;
  openaiBaseUrl?: string;
  openaiModel?: string;
  voiceStudioUrl?: string;
  voiceStudioApiKey?: string;
  customApiUrl?: string;
  customApiHeaderName?: string;
  customApiKey?: string;
  customApiBodyTemplate?: string;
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

export interface TtsSynthesizeRequest {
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
}

interface PiperVoiceCatalogEntry {
  id: string;
  name: string;
  language: string;
  gender: string;
  sizeLabel: string;
  onnxUrl: string;
  jsonUrl: string;
}

export const PIPER_CATALOG: PiperVoiceCatalogEntry[] = [
  {
    id: "es_MX-ald-medium",
    name: "Aldo (Español MX · Claro)",
    language: "es-MX",
    gender: "Male",
    sizeLabel: "63 MB",
    onnxUrl: `${PIPER_HF_BASE}/es/es_MX/ald/medium/es_MX-ald-medium.onnx`,
    jsonUrl: `${PIPER_HF_BASE}/es/es_MX/ald/medium/es_MX-ald-medium.onnx.json`,
  },
  {
    id: "es_MX-claude-high",
    name: "Claude (Español MX · Alta calidad)",
    language: "es-MX",
    gender: "Female",
    sizeLabel: "63 MB",
    onnxUrl: `${PIPER_HF_BASE}/es/es_MX/claude/high/es_MX-claude-high.onnx`,
    jsonUrl: `${PIPER_HF_BASE}/es/es_MX/claude/high/es_MX-claude-high.onnx.json`,
  },
  {
    id: "es_AR-daniela-high",
    name: "Daniela (Español AR · Alta calidad)",
    language: "es-AR",
    gender: "Female",
    sizeLabel: "63 MB",
    onnxUrl: `${PIPER_HF_BASE}/es/es_AR/daniela/high/es_AR-daniela-high.onnx`,
    jsonUrl: `${PIPER_HF_BASE}/es/es_AR/daniela/high/es_AR-daniela-high.onnx.json`,
  },
  {
    id: "es_ES-davefx-medium",
    name: "DaveFX (Español ES · Narrador)",
    language: "es-ES",
    gender: "Male",
    sizeLabel: "63 MB",
    onnxUrl: `${PIPER_HF_BASE}/es/es_ES/davefx/medium/es_ES-davefx-medium.onnx`,
    jsonUrl: `${PIPER_HF_BASE}/es/es_ES/davefx/medium/es_ES-davefx-medium.onnx.json`,
  },
  {
    id: "es_ES-sharvard-medium",
    name: "Sharvard (Español ES · Dual)",
    language: "es-ES",
    gender: "Female",
    sizeLabel: "63 MB",
    onnxUrl: `${PIPER_HF_BASE}/es/es_ES/sharvard/medium/es_ES-sharvard-medium.onnx`,
    jsonUrl: `${PIPER_HF_BASE}/es/es_ES/sharvard/medium/es_ES-sharvard-medium.onnx.json`,
  },
  {
    id: "en_US-lessac-medium",
    name: "Lessac (English US · Studio)",
    language: "en-US",
    gender: "Female",
    sizeLabel: "63 MB",
    onnxUrl: `${PIPER_HF_BASE}/en/en_US/lessac/medium/en_US-lessac-medium.onnx`,
    jsonUrl: `${PIPER_HF_BASE}/en/en_US/lessac/medium/en_US-lessac-medium.onnx.json`,
  },
  {
    id: "en_US-ryan-high",
    name: "Ryan (English US · Narrator High)",
    language: "en-US",
    gender: "Male",
    sizeLabel: "114 MB",
    onnxUrl: `${PIPER_HF_BASE}/en/en_US/ryan/high/en_US-ryan-high.onnx`,
    jsonUrl: `${PIPER_HF_BASE}/en/en_US/ryan/high/en_US-ryan-high.onnx.json`,
  },
  {
    id: "en_US-amy-medium",
    name: "Amy (English US · Warm)",
    language: "en-US",
    gender: "Female",
    sizeLabel: "63 MB",
    onnxUrl: `${PIPER_HF_BASE}/en/en_US/amy/medium/en_US-amy-medium.onnx`,
    jsonUrl: `${PIPER_HF_BASE}/en/en_US/amy/medium/en_US-amy-medium.onnx.json`,
  },
  {
    id: "pt_BR-faber-medium",
    name: "Faber (Português BR · Claro)",
    language: "pt-BR",
    gender: "Male",
    sizeLabel: "63 MB",
    onnxUrl: `${PIPER_HF_BASE}/pt/pt_BR/faber/medium/pt_BR-faber-medium.onnx`,
    jsonUrl: `${PIPER_HF_BASE}/pt/pt_BR/faber/medium/pt_BR-faber-medium.onnx.json`,
  },
  {
    id: "fr_FR-siwis-medium",
    name: "Siwis (Français · Studio)",
    language: "fr-FR",
    gender: "Female",
    sizeLabel: "63 MB",
    onnxUrl: `${PIPER_HF_BASE}/fr/fr_FR/siwis/medium/fr_FR-siwis-medium.onnx`,
    jsonUrl: `${PIPER_HF_BASE}/fr/fr_FR/siwis/medium/fr_FR-siwis-medium.onnx.json`,
  },
];

export const KOKORO_VOICES: TtsVoiceInfo[] = [
  { id: "ef_dora", name: "Dora (Español · Femenina suave)", language: "es", gender: "Female", provider: "kokoro" },
  { id: "em_alex", name: "Alex (Español · Masculino)", language: "es", gender: "Male", provider: "kokoro" },
  { id: "em_santa", name: "Santa (Español · Grave)", language: "es", gender: "Male", provider: "kokoro" },
  { id: "af_heart", name: "Heart (English US · Natural)", language: "en", gender: "Female", provider: "kokoro" },
  { id: "af_bella", name: "Bella (English US · Editorial)", language: "en", gender: "Female", provider: "kokoro" },
  { id: "af_nova", name: "Nova (English US · Bright)", language: "en", gender: "Female", provider: "kokoro" },
  { id: "am_michael", name: "Michael (English US · Narrator)", language: "en", gender: "Male", provider: "kokoro" },
  { id: "am_adam", name: "Adam (English US · Deep)", language: "en", gender: "Male", provider: "kokoro" },
  { id: "bf_emma", name: "Emma (English UK · Calm)", language: "en-gb", gender: "Female", provider: "kokoro" },
  { id: "bm_george", name: "George (English UK · Classic)", language: "en-gb", gender: "Male", provider: "kokoro" },
  { id: "pf_dora", name: "Dora (Português BR)", language: "pt", gender: "Female", provider: "kokoro" },
  { id: "pm_alex", name: "Alex (Português BR)", language: "pt", gender: "Male", provider: "kokoro" },
  { id: "ff_siwis", name: "Siwis (Français)", language: "fr", gender: "Female", provider: "kokoro" },
  { id: "jf_alpha", name: "Alpha (日本語 · Japanese)", language: "ja", gender: "Female", provider: "kokoro" },
];

export const EDGE_TTS_FALLBACK_VOICES: TtsVoiceInfo[] = [
  { id: "es-MX-DaliaNeural", name: "Dalia Neural (Español MX · Natural)", language: "es-MX", gender: "Female", provider: "edge_tts" },
  { id: "es-MX-JorgeNeural", name: "Jorge Neural (Español MX · Narrador)", language: "es-MX", gender: "Male", provider: "edge_tts" },
  { id: "es-CR-MariaNeural", name: "María Neural (Español CR · Costa Rica)", language: "es-CR", gender: "Female", provider: "edge_tts" },
  { id: "es-CR-JuanNeural", name: "Juan Neural (Español CR · Costa Rica)", language: "es-CR", gender: "Male", provider: "edge_tts" },
  { id: "es-CO-SalomeNeural", name: "Salomé Neural (Español CO · Suave)", language: "es-CO", gender: "Female", provider: "edge_tts" },
  { id: "es-CO-GonzaloNeural", name: "Gonzalo Neural (Español CO · Documental)", language: "es-CO", gender: "Male", provider: "edge_tts" },
  { id: "es-ES-AlvaroNeural", name: "Álvaro Neural (Español ES · Claro)", language: "es-ES", gender: "Male", provider: "edge_tts" },
  { id: "es-ES-ElviraNeural", name: "Elvira Neural (Español ES · Editorial)", language: "es-ES", gender: "Female", provider: "edge_tts" },
  { id: "es-US-AlonsoNeural", name: "Alonso Neural (Español US · Dinámico)", language: "es-US", gender: "Male", provider: "edge_tts" },
  { id: "es-US-PalomaNeural", name: "Paloma Neural (Español US · Cálida)", language: "es-US", gender: "Female", provider: "edge_tts" },
  { id: "en-US-AndrewMultilingualNeural", name: "Andrew Multilingual (EN/ES · Viral)", language: "en-US", gender: "Male", provider: "edge_tts" },
  { id: "en-US-EmmaMultilingualNeural", name: "Emma Multilingual (EN/ES · Editorial)", language: "en-US", gender: "Female", provider: "edge_tts" },
  { id: "en-US-AriaNeural", name: "Aria Neural (English US · Expressive)", language: "en-US", gender: "Female", provider: "edge_tts" },
  { id: "en-US-GuyNeural", name: "Guy Neural (English US · Documentary)", language: "en-US", gender: "Male", provider: "edge_tts" },
  { id: "pt-BR-FranciscaNeural", name: "Francisca Neural (Português BR)", language: "pt-BR", gender: "Female", provider: "edge_tts" },
  { id: "pt-BR-AntonioNeural", name: "Antonio Neural (Português BR)", language: "pt-BR", gender: "Male", provider: "edge_tts" },
  { id: "fr-FR-DeniseNeural", name: "Denise Neural (Français)", language: "fr-FR", gender: "Female", provider: "edge_tts" },
  { id: "fr-FR-HenriNeural", name: "Henri Neural (Français)", language: "fr-FR", gender: "Male", provider: "edge_tts" },
];

export const GEMINI_TTS_MODELS = [
  { id: "gemini-2.5-flash-preview-tts", label: "Gemini 2.5 Flash TTS (Rápido · Recomendado)" },
  { id: "gemini-2.5-pro-preview-tts", label: "Gemini 2.5 Pro TTS (Máximo control narrativo)" },
  { id: "gemini-3.1-flash-tts-preview", label: "Gemini 3.1 Flash TTS (Preview)" },
];

export const GEMINI_TTS_VOICES: TtsVoiceInfo[] = [
  { id: "Kore", name: "Kore (Firme · Editorial · Multi)", language: "multi", gender: "Female", provider: "gemini_tts" },
  { id: "Puck", name: "Puck (Animada · Dinámica · Multi)", language: "multi", gender: "Male", provider: "gemini_tts" },
  { id: "Charon", name: "Charon (Informativa · Documental · Multi)", language: "multi", gender: "Male", provider: "gemini_tts" },
  { id: "Zephyr", name: "Zephyr (Brillante · Natural · Multi)", language: "multi", gender: "Female", provider: "gemini_tts" },
  { id: "Fenrir", name: "Fenrir (Enérgica · Épica · Multi)", language: "multi", gender: "Male", provider: "gemini_tts" },
  { id: "Aoede", name: "Aoede (Ligera · Storytelling · Multi)", language: "multi", gender: "Female", provider: "gemini_tts" },
  { id: "Orus", name: "Orus (Profunda · Cine · Multi)", language: "multi", gender: "Male", provider: "gemini_tts" },
  { id: "Leda", name: "Leda (Juvenil · Cercana · Multi)", language: "multi", gender: "Female", provider: "gemini_tts" },
  { id: "Callirrhoe", name: "Callirrhoe (Relajada · Conversacional)", language: "multi", gender: "Female", provider: "gemini_tts" },
  { id: "Enceladus", name: "Enceladus (Susurrada · Misterio)", language: "multi", gender: "Male", provider: "gemini_tts" },
  { id: "Iapetus", name: "Iapetus (Clara · Explicadores)", language: "multi", gender: "Male", provider: "gemini_tts" },
  { id: "Umbriel", name: "Umbriel (Tranquila · Ensayo)", language: "multi", gender: "Male", provider: "gemini_tts" },
  { id: "Algieba", name: "Algieba (Suave · Podcast)", language: "multi", gender: "Male", provider: "gemini_tts" },
  { id: "Despina", name: "Despina (Fluida · Narrativa)", language: "multi", gender: "Female", provider: "gemini_tts" },
  { id: "Sulafat", name: "Sulafat (Cálida · Historias)", language: "multi", gender: "Female", provider: "gemini_tts" },
  { id: "Gacrux", name: "Gacrux (Madura · Crónica)", language: "multi", gender: "Female", provider: "gemini_tts" },
];

export const GOOGLE_CLOUD_TTS_FALLBACK_VOICES: TtsVoiceInfo[] = [
  { id: "es-US-Chirp3-HD-Kore", name: "Chirp3 HD Kore (Español LATAM · Studio)", language: "es-US", gender: "Female", provider: "google_cloud_tts" },
  { id: "es-US-Chirp3-HD-Charon", name: "Chirp3 HD Charon (Español LATAM · Documental)", language: "es-US", gender: "Male", provider: "google_cloud_tts" },
  { id: "es-US-Chirp3-HD-Fenrir", name: "Chirp3 HD Fenrir (Español LATAM · Intenso)", language: "es-US", gender: "Male", provider: "google_cloud_tts" },
  { id: "es-US-Neural2-A", name: "Neural2-A (Español US/LATAM)", language: "es-US", gender: "Female", provider: "google_cloud_tts" },
  { id: "es-US-Neural2-B", name: "Neural2-B (Español US/LATAM)", language: "es-US", gender: "Male", provider: "google_cloud_tts" },
  { id: "es-US-Studio-B", name: "Studio-B (Español US · Broadcast)", language: "es-US", gender: "Male", provider: "google_cloud_tts" },
  { id: "es-ES-Chirp3-HD-Aoede", name: "Chirp3 HD Aoede (Español ES)", language: "es-ES", gender: "Female", provider: "google_cloud_tts" },
  { id: "es-ES-Neural2-B", name: "Neural2-B (Español ES)", language: "es-ES", gender: "Male", provider: "google_cloud_tts" },
  { id: "en-US-Chirp3-HD-Puck", name: "Chirp3 HD Puck (English US · Expressive)", language: "en-US", gender: "Male", provider: "google_cloud_tts" },
  { id: "en-US-Chirp3-HD-Zephyr", name: "Chirp3 HD Zephyr (English US · Bright)", language: "en-US", gender: "Female", provider: "google_cloud_tts" },
  { id: "en-US-Studio-Q", name: "Studio-Q (English US · Broadcast)", language: "en-US", gender: "Male", provider: "google_cloud_tts" },
  { id: "pt-BR-Neural2-A", name: "Neural2-A (Português BR)", language: "pt-BR", gender: "Female", provider: "google_cloud_tts" },
  { id: "fr-FR-Neural2-A", name: "Neural2-A (Français)", language: "fr-FR", gender: "Female", provider: "google_cloud_tts" },
];

export const OPENAI_VOICES: TtsVoiceInfo[] = [
  { id: "coral", name: "Coral (Cálida / Narrativa)", language: "multi", gender: "Female", provider: "openai" },
  { id: "nova", name: "Nova (Clara / Editorial)", language: "multi", gender: "Female", provider: "openai" },
  { id: "sage", name: "Sage (Suave / Documental)", language: "multi", gender: "Female", provider: "openai" },
  { id: "alloy", name: "Alloy (Equilibrada)", language: "multi", gender: "Neutral", provider: "openai" },
  { id: "shimmer", name: "Shimmer (Luminosa)", language: "multi", gender: "Female", provider: "openai" },
  { id: "echo", name: "Echo (Masculina suave)", language: "multi", gender: "Male", provider: "openai" },
  { id: "onyx", name: "Onyx (Grave / Cine)", language: "multi", gender: "Male", provider: "openai" },
  { id: "ash", name: "Ash (Directa)", language: "multi", gender: "Male", provider: "openai" },
  { id: "fable", name: "Fable (Storytelling)", language: "multi", gender: "Neutral", provider: "openai" },
];

const ELEVENLABS_FALLBACK_VOICES: TtsVoiceInfo[] = [
  { id: "21m00Tcm4TlvDq8ikWAM", name: "Rachel (Calma · Narración)", language: "multi", gender: "Female", provider: "elevenlabs" },
  { id: "EXAVITQu4vr4xnSDxMaL", name: "Sarah (Suave · Editorial)", language: "multi", gender: "Female", provider: "elevenlabs" },
  { id: "pNInz6obpgDQGcFmaJgB", name: "Adam (Profunda · Documental)", language: "multi", gender: "Male", provider: "elevenlabs" },
  { id: "ErXwobaYiN019PkySvjV", name: "Antoni (Conversacional)", language: "multi", gender: "Male", provider: "elevenlabs" },
];

/**
 * Wraps headerless signed 16-bit little-endian PCM bytes (e.g. Gemini TTS `audio/L16;codec=pcm;rate=24000`)
 * into a standard RIFF/WAV container buffer so FFmpeg and audio players can decode it cleanly.
 */
export function wrapPcmL16AsWav(pcmBytes: Buffer, sampleRate = 24000, channels = 1): Buffer {
  const bitsPerSample = 16;
  const byteRate = sampleRate * channels * (bitsPerSample / 8);
  const blockAlign = channels * (bitsPerSample / 8);
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcmBytes.byteLength, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // PCM format
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcmBytes.byteLength, 40);
  return Buffer.concat([header, pcmBytes]);
}

function toWindowsPathIfWsl(p: string): string {
  const m = p.match(/^\/mnt\/([a-zA-Z])\/(.*)$/);
  if (m && m[1] && m[2] !== undefined) {
    return `${m[1].toUpperCase()}:\\${m[2].replace(/\//g, "\\")}`;
  }
  return p;
}

async function fileExists(p: string): Promise<boolean> {
  try {
    const st = await fs.stat(p);
    return st.isFile() && st.size > 0;
  } catch {
    return false;
  }
}

async function downloadFileAtomic(url: string, destPath: string, headers?: Record<string, string>): Promise<number> {
  await fs.mkdir(path.dirname(destPath), { recursive: true });
  const tmpPath = `${destPath}.part`;
  const res = await fetch(url, {
    headers: { "User-Agent": "StoriaStudio/0.3 (TTS Model Manager)", ...headers },
    redirect: "follow",
    signal: AbortSignal.timeout(300_000),
  });
  if (!res.ok) {
    throw new Error(`Descarga fallida (HTTP ${res.status}) desde ${url}`);
  }
  const ab = await res.arrayBuffer();
  if (ab.byteLength < 64) {
    throw new Error(`Archivo descargado vacío o inválido (${ab.byteLength} bytes)`);
  }
  await fs.writeFile(tmpPath, Buffer.from(ab));
  await atomicRenameWithRetry(tmpPath, destPath);
  return ab.byteLength;
}

async function convertToStudioWav(inputPath: string, outWavPath: string): Promise<number> {
  await fs.mkdir(path.dirname(outWavPath), { recursive: true });
  await execFileAsync(
    "ffmpeg",
    [
      "-y", "-v", "error",
      "-i", inputPath,
      "-ar", "48000",
      "-ac", "2",
      "-c:a", "pcm_s16le",
      outWavPath,
    ],
    { timeout: 60_000, windowsHide: true, env: buildEnrichedChildEnv() },
  );
  return (await probeAudioDurationSec(outWavPath)) ?? 1.5;
}

interface PythonCheckResult {
  pythonAvailable: boolean;
  pythonVersion: string | null;
  torchVersion: string | null;
  cudaAvailable: boolean;
  rocmAvailable: boolean;
  hipVersion: string | null;
  xpuAvailable: boolean;
  cudaDeviceName: string | null;
  cudaVramGb: number | null;
  mpsAvailable: boolean;
  modules: TtsPythonModules;
}

export class TtsManager {
  readonly modelsDir: string;
  readonly configPath: string;
  private cachedWindowsVoices: TtsVoiceInfo[] | null = null;
  private cachedMacVoices: TtsVoiceInfo[] | null = null;
  private cachedEdgeVoices: TtsVoiceInfo[] | null = null;
  private edgeVoicesInFlight: Promise<{ voices: TtsVoiceInfo[]; warning?: string }> | null = null;
  private cachedPyCheck: PythonCheckResult | null = null;
  private cachedPyCheckIncludesTorch = false;
  private cachedPyCheckFailedAt = 0;
  private pyCheckGeneration = 0;
  private pyFastCheckInFlight: Promise<PythonCheckResult> | null = null;
  private pyFullCheckInFlight: Promise<PythonCheckResult> | null = null;
  private cachedHardware: TtsHardwareProfile | null = null;
  private cachedPowerShellOk: boolean | null = null;
  private hfInstaller = new HfModelInstallManager();

  constructor(modelsDir?: string) {
    this.modelsDir = path.resolve(modelsDir ?? DEFAULT_MODELS_DIR);
    this.configPath = path.join(this.modelsDir, "tts-settings.json");
  }

  cancelAllActiveJobs(): void {
    this.hfInstaller.cancelAllJobs();
  }

  private async readStoredConfig(): Promise<TtsStoredConfig> {
    try {
      const raw = await fs.readFile(this.configPath, "utf8");
      const parsed = JSON.parse(raw) as TtsStoredConfig;
      return {
        ...parsed,
        huggingfaceToken: decryptSecret(parsed.huggingfaceToken),
        geminiApiKey: decryptSecret(parsed.geminiApiKey),
        googleCloudTtsApiKey: decryptSecret(parsed.googleCloudTtsApiKey),
        elevenlabsApiKey: decryptSecret(parsed.elevenlabsApiKey),
        openaiApiKey: decryptSecret(parsed.openaiApiKey),
        voiceStudioApiKey: decryptSecret(parsed.voiceStudioApiKey),
        customApiKey: decryptSecret(parsed.customApiKey),
      };
    } catch {
      return {};
    }
  }

  private getEffectiveHfToken(cfg: TtsStoredConfig): string | undefined {
    return (
      cfg.huggingfaceToken?.trim() ||
      process.env.HF_TOKEN?.trim() ||
      process.env.HUGGING_FACE_HUB_TOKEN?.trim() ||
      undefined
    );
  }

  async getPublicConfig(): Promise<TtsPublicConfig> {
    const cfg = await this.readStoredConfig();
    const envHf = this.getEffectiveHfToken(cfg);
    const envGemini = process.env.GEMINI_API_KEY;
    const envGcp = process.env.GOOGLE_CLOUD_TTS_API_KEY;
    const envEl = process.env.ELEVENLABS_API_KEY;
    const envOai = process.env.OPENAI_API_KEY;
    return {
      hasHuggingfaceToken: Boolean(envHf),
      huggingfaceDefaultModel: cfg.huggingfaceDefaultModel || "hexgrad/Kokoro-82M",
      huggingfaceUseInferenceApi: cfg.huggingfaceUseInferenceApi === "true",
      hasGeminiKey: Boolean(cfg.geminiApiKey || envGemini),
      geminiTtsModel: cfg.geminiTtsModel || "gemini-2.5-flash-preview-tts",
      hasGoogleCloudTtsKey: Boolean(cfg.googleCloudTtsApiKey || envGcp),
      hasElevenlabsKey: Boolean(cfg.elevenlabsApiKey || envEl),
      elevenlabsModel: cfg.elevenlabsModel || "eleven_multilingual_v2",
      hasOpenaiKey: Boolean(cfg.openaiApiKey || envOai),
      openaiBaseUrl: cfg.openaiBaseUrl || OPENAI_DEFAULT_BASE,
      openaiModel: cfg.openaiModel || "gpt-4o-mini-tts",
      voiceStudioUrl: cfg.voiceStudioUrl || VOICESTUDIO_DEFAULT_BASE,
      hasVoiceStudioKey: Boolean(cfg.voiceStudioApiKey),
      customApiUrl: cfg.customApiUrl || "",
      customApiHeaderName: cfg.customApiHeaderName || "Authorization",
      hasCustomApiKey: Boolean(cfg.customApiKey),
      customApiBodyTemplate:
        cfg.customApiBodyTemplate ||
        '{"text": "{{text}}", "voice": "{{voice}}", "speed": {{speed}}}',
    };
  }

  async updateConfig(patch: Partial<TtsStoredConfig>): Promise<TtsPublicConfig> {
    const prev = await this.readStoredConfig();
    const next: TtsStoredConfig = { ...prev };

    const urlKeys = new Set<keyof TtsStoredConfig>(["openaiBaseUrl", "voiceStudioUrl", "customApiUrl"]);
    for (const [k, v] of Object.entries(patch) as [keyof TtsStoredConfig, string | undefined][]) {
      if (v === undefined) continue;
      const trimmed = String(v).trim();
      if (trimmed === "__CLEAR__") {
        delete next[k];
      } else if (trimmed !== "") {
        next[k] = urlKeys.has(k) ? normalizeSafeHttpUrl(trimmed) : trimmed;
      }
    }

    // Encrypt all API keys & tokens at rest (AES-256-GCM) with key stored outside the workspace
    const diskPayload: TtsStoredConfig = {
      ...next,
      huggingfaceToken: encryptSecret(next.huggingfaceToken),
      geminiApiKey: encryptSecret(next.geminiApiKey),
      googleCloudTtsApiKey: encryptSecret(next.googleCloudTtsApiKey),
      elevenlabsApiKey: encryptSecret(next.elevenlabsApiKey),
      openaiApiKey: encryptSecret(next.openaiApiKey),
      voiceStudioApiKey: encryptSecret(next.voiceStudioApiKey),
      customApiKey: encryptSecret(next.customApiKey),
    };

    await fs.mkdir(this.modelsDir, { recursive: true, mode: 0o700 });
    await fs.writeFile(this.configPath, JSON.stringify(diskPayload, null, 2), { encoding: "utf8", mode: 0o600 });
    await fs.chmod(this.configPath, 0o600).catch(() => {});
    return this.getPublicConfig();
  }

  private async resolvePythonRunner(preferModule?: string): Promise<{
    bin: string;
    prefixArgs: string[];
    translatePaths: boolean;
  }> {
    const resolved = await resolveCrossPlatformPythonRunner({
      modelsDir: this.modelsDir,
      preferModule,
    });
    return {
      bin: resolved.bin,
      prefixArgs: resolved.prefixArgs,
      translatePaths: resolved.translatePaths,
    };
  }

  private invalidatePythonCache(): void {
    this.pyCheckGeneration++;
    this.cachedPyCheck = null;
    this.cachedPyCheckIncludesTorch = false;
    this.cachedPyCheckFailedAt = 0;
    this.pyFastCheckInFlight = null;
    this.pyFullCheckInFlight = null;
    this.cachedHardware = null;
  }

  private createUnavailablePythonCheck(): PythonCheckResult {
    return {
      pythonAvailable: false,
      pythonVersion: null,
      torchVersion: null,
      cudaAvailable: false,
      rocmAvailable: false,
      hipVersion: null,
      xpuAvailable: false,
      cudaDeviceName: null,
      cudaVramGb: null,
      mpsAvailable: false,
      modules: { ...EMPTY_PY_MODULES },
    };
  }

  private async checkPythonEnvironment(
    force = false,
    opts?: { includeTorch?: boolean },
  ): Promise<PythonCheckResult> {
    const includeTorch = opts?.includeTorch ?? false;
    if (!force) {
      if (this.cachedPyCheck && (!includeTorch || this.cachedPyCheckIncludesTorch)) {
        return this.cachedPyCheck;
      }
      if (this.cachedPyCheckFailedAt > 0 && Date.now() - this.cachedPyCheckFailedAt < 5_000) {
        return this.createUnavailablePythonCheck();
      }
      const existing = includeTorch ? this.pyFullCheckInFlight : this.pyFastCheckInFlight;
      if (existing) return existing;
    }

    const gen = this.pyCheckGeneration;
    const probePromise = (async (): Promise<PythonCheckResult> => {
      try {
        const { bin, prefixArgs, translatePaths } = await this.resolvePythonRunner();
        const tmpPayload = path.join(
          os.tmpdir(),
          `storia-tts-check-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.json`,
        );
        await fs.writeFile(
          tmpPayload,
          JSON.stringify({ engine: "check", probeTorch: includeTorch }),
          "utf8",
        );
        try {
          const scriptPath = getLocalTtsScriptPath();
          const scriptArg = translatePaths ? toWindowsPathIfWsl(scriptPath) : scriptPath;
          const payloadArg = translatePaths ? toWindowsPathIfWsl(tmpPayload) : tmpPayload;
          const { stdout } = await execFileAsync(bin, [...prefixArgs, scriptArg, payloadArg], {
            timeout: includeTorch ? 25_000 : 10_000,
            windowsHide: true,
            env: buildEnrichedChildEnv({ PYTHONIOENCODING: "utf-8" }),
          });
          const parsed = JSON.parse(stdout.trim().split(/\r?\n/).pop() || "{}") as {
            ok?: boolean;
            pythonVersion?: string;
            torchVersion?: string | null;
            cudaAvailable?: boolean;
            rocmAvailable?: boolean;
            hipVersion?: string | null;
            xpuAvailable?: boolean;
            cudaDeviceName?: string | null;
            cudaVramGb?: number | null;
            mpsAvailable?: boolean;
            modules?: Partial<TtsPythonModules>;
          };
          if (!parsed.ok) {
            if (gen === this.pyCheckGeneration) {
              this.cachedPyCheckFailedAt = Date.now();
            }
            return this.createUnavailablePythonCheck();
          }
          const modules: TtsPythonModules = { ...EMPTY_PY_MODULES, ...(parsed.modules ?? {}) };
          const prev = this.cachedPyCheck;
          const preserveTorchMeta = !includeTorch && !force && Boolean(prev && this.cachedPyCheckIncludesTorch);
          const result: PythonCheckResult = {
            pythonAvailable: true,
            pythonVersion: parsed.pythonVersion ?? null,
            torchVersion: preserveTorchMeta ? prev!.torchVersion : (parsed.torchVersion ?? null),
            cudaAvailable: preserveTorchMeta ? prev!.cudaAvailable : Boolean(parsed.cudaAvailable),
            rocmAvailable: preserveTorchMeta ? prev!.rocmAvailable : Boolean(parsed.rocmAvailable),
            hipVersion: preserveTorchMeta ? prev!.hipVersion : (parsed.hipVersion ?? null),
            xpuAvailable: preserveTorchMeta ? prev!.xpuAvailable : Boolean(parsed.xpuAvailable),
            cudaDeviceName: preserveTorchMeta ? prev!.cudaDeviceName : (parsed.cudaDeviceName ?? null),
            cudaVramGb: preserveTorchMeta
              ? prev!.cudaVramGb
              : typeof parsed.cudaVramGb === "number"
                ? parsed.cudaVramGb
                : null,
            mpsAvailable: preserveTorchMeta ? prev!.mpsAvailable : Boolean(parsed.mpsAvailable),
            modules,
          };
          if (gen === this.pyCheckGeneration) {
            this.cachedPyCheck = result;
            this.cachedPyCheckIncludesTorch = includeTorch || preserveTorchMeta;
            this.cachedPyCheckFailedAt = 0;
          }
          return result;
        } finally {
          await fs.rm(tmpPayload, { force: true }).catch(() => {});
        }
      } catch {
        // Do not permanently poison the cache on transient timeout/spawn failure
        if (gen === this.pyCheckGeneration) {
          this.cachedPyCheckFailedAt = Date.now();
        }
        return this.createUnavailablePythonCheck();
      }
    })();

    if (includeTorch) {
      this.pyFullCheckInFlight = probePromise;
    } else {
      this.pyFastCheckInFlight = probePromise;
    }

    try {
      return await probePromise;
    } finally {
      if (includeTorch && this.pyFullCheckInFlight === probePromise) {
        this.pyFullCheckInFlight = null;
      } else if (!includeTorch && this.pyFastCheckInFlight === probePromise) {
        this.pyFastCheckInFlight = null;
      }
    }
  }

  private async hasPiperCli(): Promise<boolean> {
    try {
      await execFileAsync("piper", ["--help"], {
        timeout: 4_000,
        windowsHide: true,
        env: buildEnrichedChildEnv(),
      });
      return true;
    } catch {
      return false;
    }
  }

  private async getPowerShellBin(): Promise<string | null> {
    if (process.platform !== "win32" && !isWslEnvironment()) {
      this.cachedPowerShellOk = false;
      return null;
    }
    if (this.cachedPowerShellOk === true) return "powershell.exe";
    if (this.cachedPowerShellOk === false) return null;
    const bin = process.platform === "win32" ? "powershell.exe" : "powershell.exe";
    try {
      await execFileAsync(bin, ["-NoProfile", "-Command", "Write-Output ok"], {
        timeout: 6_000,
        windowsHide: true,
      });
      this.cachedPowerShellOk = true;
      return bin;
    } catch {
      this.cachedPowerShellOk = false;
      return null;
    }
  }

  async getHardwareProfile(force = false): Promise<TtsHardwareProfile> {
    if (this.cachedHardware && !force) return this.cachedHardware;
    const pythonCheck = await this.checkPythonEnvironment(force, { includeTorch: true });
    this.cachedHardware = await detectTtsHardwareProfile({
      modelsDir: this.modelsDir,
      pythonCheck,
    });
    return this.cachedHardware;
  }

  async verifyHfToken(overrideToken?: string): Promise<HfAccountInfo> {
    const stored = await this.readStoredConfig();
    const token = overrideToken?.trim() || this.getEffectiveHfToken(stored);
    return verifyHuggingFaceToken(token);
  }

  async getHubOverview(
    refresh = false,
    locale: SupportedLocale = "es",
  ): Promise<{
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
  }> {
    const [hardware, stored, config, installed] = await Promise.all([
      this.getHardwareProfile(refresh),
      this.readStoredConfig(),
      this.getPublicConfig(),
      listInstalledHfModels(this.modelsDir),
    ]);
    const hfToken = this.getEffectiveHfToken(stored);
    const account = hfToken
      ? await verifyHuggingFaceToken(hfToken)
      : { hasToken: false, authenticated: false, username: null, fullname: null, plan: null };
    const curated = buildCuratedHubEntries(hardware, installed, Boolean(hfToken), locale);

    const mods = hardware.software.modules;
    const runtimePresets: { id: RuntimeInstallPreset; label: string; hint: string; installed: boolean }[] = (
      Object.entries(RUNTIME_PRESET_PACKAGES) as [RuntimeInstallPreset, { label: string; packages: string[]; hint: string }][]
    ).map(([id, spec]) => {
      const isInstalled =
        id === "edge_tts"
          ? mods.edge_tts
          : id === "piper"
            ? mods.piper
            : id === "kokoro"
              ? mods.kokoro_onnx
              : id === "transformers_tts"
                ? mods.torch && mods.transformers
                : id === "qwen3_tts"
                  ? mods.qwen_tts
                  : id === "chatterbox"
                    ? mods.chatterbox
                    : id === "parler_tts"
                      ? mods.parler_tts
                      : id === "kitten_tts"
                        ? mods.kittentts
                        : mods.f5_tts;
      return { id, label: spec.label, hint: spec.hint, installed: isInstalled };
    });

    return {
      hardware,
      account,
      config,
      curated,
      installed,
      jobs: this.hfInstaller.listJobs(),
      runtimePresets,
    };
  }

  async searchHfHub(opts: {
    query?: string;
    language?: string;
    sort?: "downloads" | "likes" | "trending" | "lastModified";
    limit?: number;
    onlyCompatible?: boolean;
    locale?: SupportedLocale;
  }): Promise<{ items: TtsHubModelEntry[]; warning?: string }> {
    const [hardware, stored, installed] = await Promise.all([
      this.getHardwareProfile(false),
      this.readStoredConfig(),
      listInstalledHfModels(this.modelsDir),
    ]);
    return searchHuggingFaceTtsModels({
      ...opts,
      token: this.getEffectiveHfToken(stored),
      hardware,
      installed,
    });
  }

  async getHfModelDetails(
    repoId: string,
    locale: SupportedLocale = "es",
  ): Promise<{
    model: TtsHubModelEntry;
    files: { filename: string; sizeBytes: number }[];
    totalWeightBytes: number;
  }> {
    const [hardware, stored, installed] = await Promise.all([
      this.getHardwareProfile(false),
      this.readStoredConfig(),
      listInstalledHfModels(this.modelsDir),
    ]);
    return getHuggingFaceModelDetails({
      repoId,
      token: this.getEffectiveHfToken(stored),
      hardware,
      installed,
      locale,
    });
  }

  async startHfModelInstall(repoId: string): Promise<HfInstallJob> {
    const [hardware, stored, installed] = await Promise.all([
      this.getHardwareProfile(false),
      this.readStoredConfig(),
      listInstalledHfModels(this.modelsDir),
    ]);
    return this.hfInstaller.startInstall({
      modelsDir: this.modelsDir,
      repoId,
      token: this.getEffectiveHfToken(stored),
      hardware,
      installed,
    });
  }

  getHfInstallJob(jobId: string): HfInstallJob | null {
    return this.hfInstaller.getJob(jobId);
  }

  cancelHfInstallJob(jobId: string): HfInstallJob | null {
    return this.hfInstaller.cancelJob(jobId);
  }

  async uninstallHfModelById(repoId: string): Promise<{ uninstalled: boolean; repoId: string }> {
    return uninstallHfModel(this.modelsDir, repoId);
  }

  async installPythonRuntime(preset: RuntimeInstallPreset): Promise<{
    ok: boolean;
    preset: RuntimeInstallPreset;
    packages: string[];
    output: string;
    hardware: TtsHardwareProfile;
  }> {
    const { bin } = await this.resolvePythonRunner();
    const res = await installPythonRuntimePreset(bin, preset, this.modelsDir);
    this.invalidatePythonCache();
    const hardware = await this.getHardwareProfile(true);
    return { ...res, hardware };
  }

  async uninstallPythonRuntime(preset: RuntimeInstallPreset): Promise<{
    ok: boolean;
    preset: RuntimeInstallPreset;
    packages: string[];
    output: string;
    hardware: TtsHardwareProfile;
  }> {
    const { bin } = await this.resolvePythonRunner();
    const res = await uninstallPythonRuntimePreset(bin, preset, this.modelsDir);
    this.invalidatePythonCache();
    const hardware = await this.getHardwareProfile(true);
    return { ...res, hardware };
  }

  async listWindowsSapiVoices(refresh = false): Promise<TtsVoiceInfo[]> {
    if (this.cachedWindowsVoices && !refresh) return this.cachedWindowsVoices;
    const ps = await this.getPowerShellBin();
    if (!ps) return [];
    try {
      const { stdout } = await execFileAsync(
        ps,
        [
          "-NoProfile",
          "-Command",
          "Add-Type -AssemblyName System.Speech; $s = New-Object System.Speech.Synthesis.SpeechSynthesizer; $s.GetInstalledVoices() | ForEach-Object { $v = $_.VoiceInfo; Write-Output ($v.Name + '|' + $v.Culture.Name + '|' + $v.Gender) }",
        ],
        { timeout: 10_000, windowsHide: true },
      );
      const voices: TtsVoiceInfo[] = stdout
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.includes("|"))
        .map((line) => {
          const [name = "", culture = "es-ES", gender = "Neutral"] = line.split("|");
          return {
            id: name,
            name: `${name.replace(/^Microsoft\s+/i, "").replace(/\s+Desktop$/i, "")} (${culture})`,
            language: culture,
            gender,
            provider: "windows_sapi" as const,
            installed: true,
          };
        });
      this.cachedWindowsVoices = voices;
      return voices;
    } catch {
      return [];
    }
  }

  async listMacOsSayVoices(refresh = false): Promise<TtsVoiceInfo[]> {
    if (process.platform !== "darwin") return [];
    if (this.cachedMacVoices && !refresh) return this.cachedMacVoices;
    try {
      const { stdout } = await execFileAsync("/usr/bin/say", ["-v", "?"], {
        timeout: 8_000,
        maxBuffer: 2 * 1024 * 1024,
      });
      const voices: TtsVoiceInfo[] = [];
      for (const rawLine of stdout.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line) continue;
        const m = line.match(/^(.+?)\s+([a-z]{2,3}[_-][A-Za-z0-9_]+)\s+#\s*(.*)$/);
        if (!m) continue;
        const voiceName = m[1]!.trim();
        const locale = m[2]!.replace("_", "-");
        const sample = (m[3] ?? "").trim();
        voices.push({
          id: voiceName,
          name: `${voiceName} (${locale})`,
          language: locale,
          provider: "macos_say",
          installed: true,
          description: sample.slice(0, 90),
        });
      }
      voices.sort((a, b) => {
        const score = (lang: string) =>
          lang.toLowerCase().startsWith("es") ? 0 : lang.toLowerCase().startsWith("en") ? 1 : 2;
        return score(a.language) - score(b.language) || a.name.localeCompare(b.name);
      });
      this.cachedMacVoices = voices;
      return voices;
    } catch {
      return [];
    }
  }

  private async listEdgeTtsVoices(refresh = false): Promise<{ voices: TtsVoiceInfo[]; warning?: string }> {
    const pyCheck = await this.checkPythonEnvironment(refresh);
    if (!pyCheck.modules.edge_tts) {
      return {
        voices: EDGE_TTS_FALLBACK_VOICES,
        warning:
          "El paquete Python 'edge-tts' aún no está instalado. Instálalo en 1 clic desde el Hub TTS (o ejecuta: pip install edge-tts).",
      };
    }
    if (this.cachedEdgeVoices && !refresh) {
      return { voices: this.cachedEdgeVoices };
    }
    if (!refresh && this.edgeVoicesInFlight) {
      return this.edgeVoicesInFlight;
    }
    const fetchPromise = (async (): Promise<{ voices: TtsVoiceInfo[]; warning?: string }> => {
      try {
        const { bin, prefixArgs, translatePaths } = await this.resolvePythonRunner("edge_tts");
        const tmpPayload = path.join(
          os.tmpdir(),
          `storia-edge-voices-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.json`,
        );
        await fs.writeFile(tmpPayload, JSON.stringify({ engine: "edge_tts_voices" }), "utf8");
        try {
          const scriptPath = getLocalTtsScriptPath();
          const scriptArg = translatePaths ? toWindowsPathIfWsl(scriptPath) : scriptPath;
          const payloadArg = translatePaths ? toWindowsPathIfWsl(tmpPayload) : tmpPayload;
          const { stdout } = await execFileAsync(bin, [...prefixArgs, scriptArg, payloadArg], {
            timeout: 15_000,
            maxBuffer: 4 * 1024 * 1024,
            windowsHide: true,
            env: buildEnrichedChildEnv({ PYTHONIOENCODING: "utf-8" }),
          });
          const parsed = JSON.parse(stdout.trim().split(/\r?\n/).pop() || "{}") as {
            ok?: boolean;
            voices?: { id: string; name: string; language: string; gender?: string }[];
          };
          if (parsed.ok && Array.isArray(parsed.voices) && parsed.voices.length > 0) {
            const mapped: TtsVoiceInfo[] = parsed.voices
              .filter((v) => v.id)
              .map((v) => ({
                id: v.id,
                name: `${v.id.replace(/Neural$/, "")} (${v.language})`,
                language: v.language || "multi",
                gender: v.gender,
                provider: "edge_tts" as const,
                installed: true,
              }));
            mapped.sort((a, b) => {
              const rank = (lang: string) =>
                lang.startsWith("es-MX") || lang.startsWith("es-CR") || lang.startsWith("es-CO")
                  ? 0
                  : lang.startsWith("es")
                    ? 1
                    : lang.startsWith("en-US")
                      ? 2
                      : lang.startsWith("en")
                        ? 3
                        : lang.startsWith("pt") || lang.startsWith("fr")
                          ? 4
                          : 5;
              return rank(a.language) - rank(b.language) || a.id.localeCompare(b.id);
            });
            this.cachedEdgeVoices = mapped;
            return { voices: mapped };
          }
        } finally {
          await fs.rm(tmpPayload, { force: true }).catch(() => {});
        }
      } catch {
        // Fallback gracefully
      }
      return { voices: EDGE_TTS_FALLBACK_VOICES };
    })();

    this.edgeVoicesInFlight = fetchPromise;
    try {
      return await fetchPromise;
    } finally {
      if (this.edgeVoicesInFlight === fetchPromise) {
        this.edgeVoicesInFlight = null;
      }
    }
  }

  private async probeVoiceStudio(baseUrl: string, apiKey?: string): Promise<{ online: boolean; voices: TtsVoiceInfo[] }> {
    const cleanBase = baseUrl.replace(/\/+$/, "");
    if (!cleanBase) return { online: false, voices: [] };
    const headers: Record<string, string> = { Accept: "application/json" };
    if (apiKey) headers["Authorization"] = `Bearer ${apiKey}`;

    const endpoints = ["/api/voices", "/voices", "/speakers", "/v1/voices", "/health", "/"];
    for (const ep of endpoints) {
      try {
        const res = await fetch(`${cleanBase}${ep}`, {
          headers,
          signal: AbortSignal.timeout(2_000),
        });
        if (!res.ok) continue;
        const ct = (res.headers.get("content-type") ?? "").toLowerCase();
        if (ct.includes("application/json")) {
          const data = (await res.json()) as unknown;
          const rawList = Array.isArray(data)
            ? data
            : (data as Record<string, unknown>)?.voices ??
              (data as Record<string, unknown>)?.speakers ??
              (data as Record<string, unknown>)?.data ??
              [];
          if (Array.isArray(rawList) && rawList.length > 0) {
            const voices: TtsVoiceInfo[] = rawList
              .map((v: unknown, idx: number) => {
                if (typeof v === "string") {
                  return { id: v, name: v, language: "multi", provider: "voicestudio" as const, installed: true };
                }
                const obj = v as Record<string, unknown>;
                const id = String(obj.id ?? obj.voice_id ?? obj.name ?? `voice_${idx + 1}`);
                const name = String(obj.name ?? obj.label ?? id);
                const lang = String(obj.language ?? obj.lang ?? "multi");
                return { id, name, language: lang, provider: "voicestudio" as const, installed: true };
              })
              .slice(0, 100);
            return { online: true, voices };
          }
          return { online: true, voices: [] };
        }
        return { online: true, voices: [] };
      } catch {
        // Try next endpoint
      }
    }
    return { online: false, voices: [] };
  }

  async getProvidersOverview(
    refresh = false,
    locale: SupportedLocale = "es",
  ): Promise<{
    config: TtsPublicConfig;
    providers: TtsProviderStatus[];
  }> {
    const [pub, stored, winVoices, macVoices, pyCheck, piperCli, installedHf] = await Promise.all([
      this.getPublicConfig(),
      this.readStoredConfig(),
      this.listWindowsSapiVoices(refresh),
      this.listMacOsSayVoices(refresh),
      this.checkPythonEnvironment(refresh),
      this.hasPiperCli(),
      listInstalledHfModels(this.modelsDir),
    ]);
    const pyMods = pyCheck.modules;

    const piperDir = path.join(this.modelsDir, "piper");
    const piperModels = await Promise.all(
      PIPER_CATALOG.map(async (m) => ({
        id: m.id,
        name: m.name,
        language: m.language,
        sizeLabel: m.sizeLabel,
        installed: await fileExists(path.join(piperDir, `${m.id}.onnx`)),
      })),
    );
    const piperAnyInstalled = piperModels.some((m) => m.installed);

    const kokoroDir = path.join(this.modelsDir, "kokoro");
    const kokoroReadyFiles =
      (await fileExists(path.join(kokoroDir, "kokoro-v1.0.onnx"))) &&
      (await fileExists(path.join(kokoroDir, "voices-v1.0.bin")));

    const vsProbe = await this.probeVoiceStudio(pub.voiceStudioUrl, stored.voiceStudioApiKey);

    const hfReady = installedHf.length > 0 || (pub.hasHuggingfaceToken && pub.huggingfaceUseInferenceApi);
    const piperCount = piperModels.filter((m) => m.installed).length;

    const providers: TtsProviderStatus[] = [
      {
        id: "windows_sapi",
        name: "Windows TTS (Integrado)",
        kind: "local",
        available: winVoices.length > 0,
        ready: winVoices.length > 0,
        detail:
          winVoices.length > 0
            ? loc(
                locale,
                `${winVoices.length} voces locales listas (offline, $0)`,
                `${winVoices.length} local voices ready (offline, $0)`,
                `${winVoices.length} vozes locais prontas (offline, $0)`,
                `${winVoices.length} voix locales prêtes (hors ligne, 0 €)`,
              )
            : loc(
                locale,
                "System.Speech no disponible en este sistema",
                "System.Speech unavailable on this system",
                "System.Speech indisponível neste sistema",
                "System.Speech indisponible sur ce système",
              ),
      },
      {
        id: "macos_say",
        name: "macOS Voz Nativa (say)",
        kind: "local",
        available: macVoices.length > 0,
        ready: macVoices.length > 0,
        detail:
          macVoices.length > 0
            ? loc(
                locale,
                `${macVoices.length} voces nativas de macOS listas (offline, $0)`,
                `${macVoices.length} native macOS voices ready (offline, $0)`,
                `${macVoices.length} vozes nativas do macOS prontas (offline, $0)`,
                `${macVoices.length} voix natives macOS prêtes (hors ligne, 0 €)`,
              )
            : loc(
                locale,
                "Disponible solo en equipos macOS (AVSpeech / say)",
                "Available on macOS devices only (AVSpeech / say)",
                "Disponível apenas em equipamentos macOS (AVSpeech / say)",
                "Disponible uniquement sur macOS (AVSpeech / say)",
              ),
      },
      {
        id: "edge_tts",
        name: "Edge-TTS (Microsoft Neural · $0)",
        kind: "cloud",
        available: true,
        ready: pyMods.edge_tts,
        pythonPackageInstalled: pyMods.edge_tts,
        pipInstallHint: "pip install edge-tts",
        detail: pyMods.edge_tts
          ? loc(
              locale,
              "300+ voces neuronales gratis (ES-MX, ES-CR, ES-ES, EN, PT, FR) sin API key",
              "300+ free neural voices (EN, ES, PT, FR, JA…) with no API key",
              "300+ vozes neurais gratuitas (PT-BR, ES, EN, FR) sem API key",
              "300+ voix neuronales gratuites (FR, EN, ES, PT) sans clé API",
            )
          : loc(
              locale,
              "Instala el runtime 'edge-tts' en 1 clic desde el Hub TTS (sin API key, $0)",
              "Install the 'edge-tts' runtime in 1 click from the TTS Hub (no API key, $0)",
              "Instale o runtime 'edge-tts' em 1 clique no Hub TTS (sem API key, $0)",
              "Installez le runtime 'edge-tts' en 1 clic depuis le Hub TTS (sans clé API, 0 €)",
            ),
      },
      {
        id: "huggingface",
        name: "Hugging Face TTS Hub",
        kind: "local",
        available: true,
        ready: hfReady,
        requiresApiKey: false,
        pythonPackageInstalled: pyMods.transformers || pyMods.kokoro_onnx || pyMods.qwen_tts,
        pipInstallHint: "pip install torch transformers huggingface-hub soundfile",
        detail:
          installedHf.length > 0
            ? loc(
                locale,
                `${installedHf.length} modelo(s) HF instalados localmente${pub.hasHuggingfaceToken ? " · HF Token activo" : ""}`,
                `${installedHf.length} HF model(s) installed locally${pub.hasHuggingfaceToken ? " · HF Token active" : ""}`,
                `${installedHf.length} modelo(s) HF instalados localmente${pub.hasHuggingfaceToken ? " · HF Token ativo" : ""}`,
                `${installedHf.length} modèle(s) HF installés localement${pub.hasHuggingfaceToken ? " · Jeton HF actif" : ""}`,
              )
            : pub.hasHuggingfaceToken
              ? loc(
                  locale,
                  "HF Token configurado — instala modelos desde el Hub TTS",
                  "HF Token configured — install models from the TTS Hub",
                  "HF Token configurado — instale modelos pelo Hub TTS",
                  "Jeton HF configuré — installez des modèles depuis le Hub TTS",
                )
              : loc(
                  locale,
                  "Explora e instala modelos TTS de Hugging Face evaluados para tu GPU/RAM",
                  "Browse and install Hugging Face TTS models rated for your GPU/RAM",
                  "Explore e instale modelos TTS do Hugging Face avaliados para sua GPU/RAM",
                  "Explorez et installez des modèles TTS Hugging Face évalués pour votre GPU/RAM",
                ),
      },
      {
        id: "gemini_tts",
        name: "Google Gemini TTS",
        kind: "cloud",
        available: true,
        ready: pub.hasGeminiKey,
        requiresApiKey: true,
        detail: pub.hasGeminiKey
          ? loc(
              locale,
              `Conectado · ${pub.geminiTtsModel} (voces + control de estilo)`,
              `Connected · ${pub.geminiTtsModel} (voices + style control)`,
              `Conectado · ${pub.geminiTtsModel} (vozes + controle de estilo)`,
              `Connecté · ${pub.geminiTtsModel} (voix + contrôle de style)`,
            )
          : loc(
              locale,
              "Ingresa tu API key de Google AI Studio (Gemini) para voces expresivas",
              "Enter your Google AI Studio (Gemini) API key for expressive voices",
              "Insira sua chave API do Google AI Studio (Gemini) para vozes expressivas",
              "Saisissez votre clé API Google AI Studio (Gemini) pour des voix expressives",
            ),
      },
      {
        id: "google_cloud_tts",
        name: "Google Cloud TTS (Chirp3 HD)",
        kind: "cloud",
        available: true,
        ready: pub.hasGoogleCloudTtsKey,
        requiresApiKey: true,
        detail: pub.hasGoogleCloudTtsKey
          ? loc(
              locale,
              "Conectado · Chirp 3 HD, Studio y Neural2 listos",
              "Connected · Chirp 3 HD, Studio, and Neural2 ready",
              "Conectado · Chirp 3 HD, Studio e Neural2 prontos",
              "Connecté · Chirp 3 HD, Studio et Neural2 prêts",
            )
          : loc(
              locale,
              "Ingresa tu API key de Google Cloud Text-to-Speech",
              "Enter your Google Cloud Text-to-Speech API key",
              "Insira sua chave API do Google Cloud Text-to-Speech",
              "Saisissez votre clé API Google Cloud Text-to-Speech",
            ),
      },
      {
        id: "elevenlabs",
        name: "ElevenLabs API",
        kind: "cloud",
        available: true,
        ready: pub.hasElevenlabsKey,
        requiresApiKey: true,
        detail: pub.hasElevenlabsKey
          ? loc(
              locale,
              `Conectado · Modelo ${pub.elevenlabsModel}`,
              `Connected · Model ${pub.elevenlabsModel}`,
              `Conectado · Modelo ${pub.elevenlabsModel}`,
              `Connecté · Modèle ${pub.elevenlabsModel}`,
            )
          : loc(
              locale,
              "Ingresa tu API key de ElevenLabs para usar tus voces",
              "Enter your ElevenLabs API key to use your voices",
              "Insira sua chave API da ElevenLabs para usar suas vozes",
              "Saisissez votre clé API ElevenLabs pour utiliser vos voix",
            ),
      },
      {
        id: "voicestudio",
        name: "VoiceStudio (Local)",
        kind: "self_hosted",
        available: true,
        ready: vsProbe.online,
        detail: vsProbe.online
          ? loc(
              locale,
              `Conectado en ${pub.voiceStudioUrl} (${vsProbe.voices.length || "perfil activo"})`,
              `Connected at ${pub.voiceStudioUrl} (${vsProbe.voices.length || "active profile"})`,
              `Conectado em ${pub.voiceStudioUrl} (${vsProbe.voices.length || "perfil ativo"})`,
              `Connecté sur ${pub.voiceStudioUrl} (${vsProbe.voices.length || "profil actif"})`,
            )
          : loc(
              locale,
              `Desconectado (${pub.voiceStudioUrl}) — inicia debpalash/VoiceStudio o ajusta la URL`,
              `Offline (${pub.voiceStudioUrl}) — start debpalash/VoiceStudio or adjust URL`,
              `Desconectado (${pub.voiceStudioUrl}) — inicie debpalash/VoiceStudio ou ajuste a URL`,
              `Hors ligne (${pub.voiceStudioUrl}) — lancez debpalash/VoiceStudio ou ajustez l'URL`,
            ),
      },
      {
        id: "piper",
        name: "Piper TTS (Ligero ONNX)",
        kind: "local",
        available: true,
        ready: (piperCli || pyMods.piper) && piperAnyInstalled,
        pythonPackageInstalled: piperCli || pyMods.piper,
        pipInstallHint: "pip install piper-tts",
        detail:
          (piperCli || pyMods.piper) && piperAnyInstalled
            ? loc(
                locale,
                `${piperCount} voz(ces) ONNX descargadas y listas`,
                `${piperCount} ONNX voice(s) downloaded and ready`,
                `${piperCount} voz(es) ONNX baixadas e prontas`,
                `${piperCount} voix ONNX téléchargée(s) et prête(s)`,
              )
            : piperAnyInstalled
              ? loc(
                  locale,
                  "Voces descargadas — falta instalar runtime (pip install piper-tts)",
                  "Voices downloaded — missing runtime (pip install piper-tts)",
                  "Vozes baixadas — falta instalar o runtime (pip install piper-tts)",
                  "Voix téléchargées — runtime manquant (pip install piper-tts)",
                )
              : loc(
                  locale,
                  "Descarga una voz ligera (~63 MB) para sintetizar 100% offline",
                  "Download a lightweight voice (~63 MB) to synthesize 100% offline",
                  "Baixe uma voz leve (~63 MB) para sintetizar 100% offline",
                  "Téléchargez une voix légère (~63 Mo) pour synthétiser 100 % hors ligne",
                ),
        installableModels: piperModels,
      },
      {
        id: "kokoro",
        name: "Kokoro-82M (Neural ONNX)",
        kind: "local",
        available: true,
        ready: pyMods.kokoro_onnx && kokoroReadyFiles,
        pythonPackageInstalled: pyMods.kokoro_onnx,
        pipInstallHint: "pip install kokoro-onnx soundfile",
        detail:
          pyMods.kokoro_onnx && kokoroReadyFiles
            ? loc(
                locale,
                "Kokoro-82M ONNX v1.0 listo (Español + Inglés + PT/FR/JA)",
                "Kokoro-82M ONNX v1.0 ready (EN + ES + PT/FR/JA)",
                "Kokoro-82M ONNX v1.0 pronto (PT + ES + EN/FR/JA)",
                "Kokoro-82M ONNX v1.0 prêt (FR + EN + ES/PT/JA)",
              )
            : kokoroReadyFiles
              ? loc(
                  locale,
                  "Modelo descargado — falta runtime (pip install kokoro-onnx)",
                  "Model downloaded — missing runtime (pip install kokoro-onnx)",
                  "Modelo baixado — falta instalar o runtime (pip install kokoro-onnx)",
                  "Modèle téléchargé — runtime manquant (pip install kokoro-onnx)",
                )
              : loc(
                  locale,
                  "Descarga Kokoro-82M ONNX (modelo + voces) en 1 clic",
                  "Download Kokoro-82M ONNX (model + voices) in 1 click",
                  "Baixe o Kokoro-82M ONNX (modelo + vozes) em 1 clique",
                  "Téléchargez Kokoro-82M ONNX (modèle + voix) en 1 clic",
                ),
        installableModels: [
          {
            id: "kokoro-v1.0",
            name: "Kokoro-82M v1.0 (ONNX + Voces ES/EN/PT/FR/JA)",
            language: "es/en/pt/fr",
            sizeLabel: "~335 MB",
            installed: kokoroReadyFiles,
          },
        ],
      },
      {
        id: "openai",
        name: "OpenAI / Compatible TTS",
        kind: "cloud",
        available: true,
        ready: pub.hasOpenaiKey || !pub.openaiBaseUrl.includes("api.openai.com"),
        requiresApiKey: true,
        detail: pub.hasOpenaiKey
          ? loc(
              locale,
              `Listo · ${pub.openaiModel} (${pub.openaiBaseUrl})`,
              `Ready · ${pub.openaiModel} (${pub.openaiBaseUrl})`,
              `Pronto · ${pub.openaiModel} (${pub.openaiBaseUrl})`,
              `Prêt · ${pub.openaiModel} (${pub.openaiBaseUrl})`,
            )
          : loc(
              locale,
              "Configura tu API key o URL local compatible con /v1/audio/speech",
              "Configure your API key or local /v1/audio/speech compatible URL",
              "Configure sua chave API ou URL local compatível com /v1/audio/speech",
              "Configurez votre clé API ou une URL locale compatible /v1/audio/speech",
            ),
      },
      {
        id: "custom_api",
        name: "API HTTP Personalizada",
        kind: "cloud",
        available: true,
        ready: Boolean(pub.customApiUrl),
        detail: pub.customApiUrl
          ? `Endpoint: ${pub.customApiUrl}`
          : loc(
              locale,
              "Conecta Cartesia, Fish Audio, MiniMax o tu propio servidor HTTP",
              "Connect Cartesia, Fish Audio, MiniMax, or your own HTTP server",
              "Conecte Cartesia, Fish Audio, MiniMax ou seu próprio servidor HTTP",
              "Connectez Cartesia, Fish Audio, MiniMax ou votre propre serveur HTTP",
            ),
      },
    ];

    return { config: pub, providers };
  }

  async listVoices(
    provider: TtsProviderId,
    refresh = false,
    locale: SupportedLocale = "es",
  ): Promise<{ voices: TtsVoiceInfo[]; warning?: string }> {
    const stored = await this.readStoredConfig();
    const pub = await this.getPublicConfig();

    switch (provider) {
      case "windows_sapi":
        return { voices: await this.listWindowsSapiVoices(refresh) };

      case "macos_say":
        return { voices: await this.listMacOsSayVoices(refresh) };

      case "edge_tts":
        return this.listEdgeTtsVoices(refresh);

      case "huggingface": {
        const installed = await listInstalledHfModels(this.modelsDir);
        const voices: TtsVoiceInfo[] = [];
        for (const m of installed) {
          for (const v of m.voices) {
            voices.push({
              id: `${m.repoId}::${v.id}`,
              modelId: m.repoId,
              name: `${m.name} — ${v.name}`,
              language: v.language || m.languages[0] || "multi",
              gender: v.gender,
              provider: "huggingface",
              installed: true,
              description: `Local (${m.repoId} · ${(m.totalBytes / 1024 ** 2).toFixed(0)} MB)`,
            });
          }
        }
        return {
          voices,
          ...(voices.length === 0
            ? {
                warning: loc(
                  locale,
                  "No tienes modelos de Hugging Face instalados. Abre el Hub de Modelos TTS para descargar un modelo compatible con tu equipo.",
                  "You have no Hugging Face models installed yet. Open the TTS Model Hub to install a model compatible with your hardware.",
                  "Você ainda não tem modelos do Hugging Face instalados. Abra o Hub de Modelos TTS para baixar um modelo compatível com seu hardware.",
                  "Vous n'avez aucun modèle Hugging Face installé. Ouvrez le Hub de Modèles TTS pour télécharger un modèle compatible avec votre matériel.",
                ),
              }
            : {}),
        };
      }

      case "gemini_tts":
        return {
          voices: GEMINI_TTS_VOICES,
          ...(!pub.hasGeminiKey
            ? {
                warning: loc(
                  locale,
                  "Configura tu API key de Google AI Studio (Gemini) para sintetizar con Gemini TTS.",
                  "Configure your Google AI Studio (Gemini) API key to synthesize with Gemini TTS.",
                  "Configure sua chave API do Google AI Studio (Gemini) para sintetizar com Gemini TTS.",
                  "Configurez votre clé API Google AI Studio (Gemini) pour synthétiser avec Gemini TTS.",
                ),
              }
            : {}),
        };

      case "google_cloud_tts": {
        const key = stored.googleCloudTtsApiKey || process.env.GOOGLE_CLOUD_TTS_API_KEY;
        if (!key) {
          return {
            voices: GOOGLE_CLOUD_TTS_FALLBACK_VOICES,
            warning: loc(
              locale,
              "Configura tu API key de Google Cloud Text-to-Speech para listar y usar todas las voces Chirp 3 HD y Neural2.",
              "Configure your Google Cloud Text-to-Speech API key to list and use all Chirp 3 HD and Neural2 voices.",
              "Configure sua chave API do Google Cloud Text-to-Speech para listar e usar todas as vozes Chirp 3 HD e Neural2.",
              "Configurez votre clé API Google Cloud Text-to-Speech pour lister et utiliser toutes les voix Chirp 3 HD et Neural2.",
            ),
          };
        }
        try {
          const res = await fetch(`${GOOGLE_CLOUD_TTS_BASE}/voices?key=${encodeURIComponent(key)}`, {
            headers: { Accept: "application/json" },
            signal: AbortSignal.timeout(10_000),
          });
          if (!res.ok) {
            return {
              voices: GOOGLE_CLOUD_TTS_FALLBACK_VOICES,
              warning: `Google Cloud TTS respondió HTTP ${res.status} al listar voces.`,
            };
          }
          const data = (await res.json()) as {
            voices?: { name: string; languageCodes?: string[]; ssmlGender?: string }[];
          };
          const list: TtsVoiceInfo[] = (data.voices ?? [])
            .filter((v) => v.name && /(?:Chirp3-HD|Studio|Neural2|Wavenet)/i.test(v.name))
            .map((v) => ({
              id: v.name,
              name: `${v.name} (${v.ssmlGender ?? "NEUTRAL"})`,
              language: v.languageCodes?.[0] ?? "multi",
              gender: v.ssmlGender,
              provider: "google_cloud_tts" as const,
            }));
          list.sort((a, b) => {
            const rank = (v: TtsVoiceInfo) =>
              v.language.startsWith("es") && v.id.includes("Chirp3")
                ? 0
                : v.language.startsWith("es")
                  ? 1
                  : v.language.startsWith("en-US") && v.id.includes("Chirp3")
                    ? 2
                    : v.language.startsWith("en")
                      ? 3
                      : 4;
            return rank(a) - rank(b) || a.id.localeCompare(b.id);
          });
          return { voices: list.length > 0 ? list.slice(0, 120) : GOOGLE_CLOUD_TTS_FALLBACK_VOICES };
        } catch (err) {
          return {
            voices: GOOGLE_CLOUD_TTS_FALLBACK_VOICES,
            warning: `No se pudo conectar con Google Cloud TTS: ${redactSecrets(
              err instanceof Error ? err.message : String(err),
              [key],
            )}`,
          };
        }
      }

      case "elevenlabs": {
        const key = stored.elevenlabsApiKey || process.env.ELEVENLABS_API_KEY;
        if (!key) {
          return {
            voices: ELEVENLABS_FALLBACK_VOICES,
            warning: "Configura tu API key de ElevenLabs para cargar tus voces y clones personales.",
          };
        }
        try {
          const res = await fetch(`${ELEVENLABS_BASE}/voices`, {
            headers: { "xi-api-key": key, Accept: "application/json" },
            signal: AbortSignal.timeout(10_000),
          });
          if (!res.ok) {
            return {
              voices: ELEVENLABS_FALLBACK_VOICES,
              warning: `ElevenLabs respondió HTTP ${res.status} al listar voces.`,
            };
          }
          const data = (await res.json()) as {
            voices?: {
              voice_id: string;
              name: string;
              preview_url?: string;
              labels?: Record<string, string>;
              description?: string;
            }[];
          };
          const voices: TtsVoiceInfo[] = (data.voices ?? []).map((v) => ({
            id: v.voice_id,
            name: v.name,
            language: v.labels?.language ?? v.labels?.accent ?? "multi",
            gender: v.labels?.gender,
            provider: "elevenlabs",
            previewUrl: v.preview_url,
            description: v.description,
          }));
          return { voices: voices.length > 0 ? voices : ELEVENLABS_FALLBACK_VOICES };
        } catch (err) {
          return {
            voices: ELEVENLABS_FALLBACK_VOICES,
            warning: `No se pudo conectar con ElevenLabs: ${err instanceof Error ? err.message : String(err)}`,
          };
        }
      }

      case "voicestudio": {
        const probe = await this.probeVoiceStudio(pub.voiceStudioUrl, stored.voiceStudioApiKey);
        if (!probe.online) {
          return {
            voices: [
              { id: "default", name: "Voz predeterminada de VoiceStudio", language: "es", provider: "voicestudio" },
            ],
            warning: `VoiceStudio no respondió en ${pub.voiceStudioUrl}. Inicia tu servidor local o ajusta la URL.`,
          };
        }
        return {
          voices:
            probe.voices.length > 0
              ? probe.voices
              : [{ id: "default", name: "Voz activa en VoiceStudio", language: "es", provider: "voicestudio" }],
        };
      }

      case "piper": {
        const piperDir = path.join(this.modelsDir, "piper");
        const voices: TtsVoiceInfo[] = await Promise.all(
          PIPER_CATALOG.map(async (m) => ({
            id: m.id,
            name: m.name,
            language: m.language,
            gender: m.gender,
            provider: "piper" as const,
            installed: await fileExists(path.join(piperDir, `${m.id}.onnx`)),
            downloadable: true,
            sizeLabel: m.sizeLabel,
          })),
        );
        try {
          const entries = await fs.readdir(piperDir);
          for (const f of entries) {
            if (!f.endsWith(".onnx")) continue;
            const id = f.slice(0, -5);
            if (!voices.some((v) => v.id === id)) {
              voices.unshift({
                id,
                name: `${id} (Local)`,
                language: id.slice(0, 5),
                provider: "piper",
                installed: true,
              });
            }
          }
        } catch {
          // Directory not created yet
        }
        return { voices };
      }

      case "kokoro": {
        const kokoroDir = path.join(this.modelsDir, "kokoro");
        const ready =
          (await fileExists(path.join(kokoroDir, "kokoro-v1.0.onnx"))) &&
          (await fileExists(path.join(kokoroDir, "voices-v1.0.bin")));
        return {
          voices: KOKORO_VOICES.map((v) => ({ ...v, installed: ready, downloadable: true })),
        };
      }

      case "openai":
        return { voices: OPENAI_VOICES };

      case "custom_api":
        return {
          voices: [
            { id: "default", name: "default (usa el ID que pida tu API)", language: "es", provider: "custom_api" },
          ],
        };
    }
  }

  private async ensurePythonPackage(pkgName: "kokoro-onnx" | "piper-tts", importName: "kokoro_onnx" | "piper"): Promise<void> {
    const check = await this.checkPythonEnvironment(true);
    if ((importName === "kokoro_onnx" && check.modules.kokoro_onnx) || (importName === "piper" && check.modules.piper)) {
      return;
    }
    try {
      const venvPython = await ensureManagedTtsVenv(this.modelsDir);
      await execFileAsync(venvPython, ["-m", "pip", "install", "--upgrade", pkgName], {
        timeout: 180_000,
        maxBuffer: 8 * 1024 * 1024,
        windowsHide: true,
        env: buildEnrichedChildEnv({ PYTHONIOENCODING: "utf-8", PIP_DISABLE_PIP_VERSION_CHECK: "1" }),
      });
      this.invalidatePythonCache();
      await this.checkPythonEnvironment(true);
    } catch {
      // Non-fatal here; synthesis will report a clear install hint if still missing
    }
  }

  async installLocalModel(
    provider: "piper" | "kokoro",
    modelId: string,
  ): Promise<{ installed: boolean; modelId: string; totalBytes: number; path: string }> {
    const stored = await this.readStoredConfig();
    const hfToken = this.getEffectiveHfToken(stored);
    const hfHeaders = hfToken ? { Authorization: `Bearer ${hfToken}` } : undefined;

    if (provider === "piper") {
      const entry = PIPER_CATALOG.find((m) => m.id === modelId);
      if (!entry) {
        throw Object.assign(new Error(`Voz Piper desconocida: '${modelId}'`), { statusCode: 400 });
      }
      const dir = path.join(this.modelsDir, "piper");
      const onnxPath = path.join(dir, `${entry.id}.onnx`);
      const jsonPath = path.join(dir, `${entry.id}.onnx.json`);
      const [b1, b2] = await Promise.all([
        downloadFileAtomic(entry.onnxUrl, onnxPath, hfHeaders),
        downloadFileAtomic(entry.jsonUrl, jsonPath, hfHeaders),
      ]);
      await this.ensurePythonPackage("piper-tts", "piper");
      return { installed: true, modelId: entry.id, totalBytes: b1 + b2, path: onnxPath };
    }

    const dir = path.join(this.modelsDir, "kokoro");
    const modelPath = path.join(dir, "kokoro-v1.0.onnx");
    const voicesPath = path.join(dir, "voices-v1.0.bin");
    const b1 = await downloadFileAtomic(`${KOKORO_RELEASE_BASE}/kokoro-v1.0.onnx`, modelPath);
    const b2 = await downloadFileAtomic(`${KOKORO_RELEASE_BASE}/voices-v1.0.bin`, voicesPath);
    await this.ensurePythonPackage("kokoro-onnx", "kokoro_onnx");
    return { installed: true, modelId: "kokoro-v1.0", totalBytes: b1 + b2, path: dir };
  }

  async synthesizeToWav(
    req: TtsSynthesizeRequest,
    outWavPath: string,
  ): Promise<{ durationSec: number; providerLabel: string }> {
    const text = req.text.trim();
    if (!text) {
      throw Object.assign(new Error("El texto a convertir en audio está vacío"), { statusCode: 400 });
    }
    const stored = await this.readStoredConfig();
    const pub = await this.getPublicConfig();
    const speed = Math.max(0.5, Math.min(2.0, req.speed ?? 1.0));
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "storia-tts-"));

    try {
      switch (req.provider) {
        case "windows_sapi": {
          const ps = await this.getPowerShellBin();
          if (!ps) {
            throw Object.assign(new Error("Windows SAPI (PowerShell) no disponible"), { statusCode: 503 });
          }
          const txtPath = path.join(tmpDir, "input.txt");
          const rawWav = path.join(tmpDir, "sapi.wav");
          await fs.writeFile(txtPath, text, "utf8");

          const sapiRate = Math.max(-10, Math.min(10, Math.round((speed - 1.0) * 6)));
          const voiceName = (req.voiceId ?? "").trim();
          const winTxt = toWindowsPathIfWsl(txtPath);
          const winWav = toWindowsPathIfWsl(rawWav);

          // Avoid writing temporary `.ps1` scripts or passing `-ExecutionPolicy Bypass`
          // (common false-positive behavioral trigger in Windows Defender / AV engines).
          // Parameters are passed cleanly through environment variables to a static command.
          const staticSapiCommand = [
            "Add-Type -AssemblyName System.Speech;",
            "$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer;",
            "if ($env:STORIA_SAPI_VOICE) { try { $synth.SelectVoice($env:STORIA_SAPI_VOICE) } catch {} };",
            "$synth.Rate = [int]$env:STORIA_SAPI_RATE;",
            "$synth.SetOutputToWaveFile($env:STORIA_SAPI_WAV);",
            "$txt = [System.IO.File]::ReadAllText($env:STORIA_SAPI_TXT, [System.Text.Encoding]::UTF8);",
            "$synth.Speak($txt);",
            "$synth.Dispose()",
          ].join(" ");

          const wslEnvEntries = [
            process.env.WSLENV?.trim() || "",
            "STORIA_SAPI_TXT",
            "STORIA_SAPI_WAV",
            "STORIA_SAPI_VOICE",
            "STORIA_SAPI_RATE",
          ].filter(Boolean);

          await execFileAsync(
            ps,
            ["-NoProfile", "-NonInteractive", "-Command", staticSapiCommand],
            {
              timeout: 60_000,
              windowsHide: true,
              env: {
                ...process.env,
                STORIA_SAPI_TXT: winTxt,
                STORIA_SAPI_WAV: winWav,
                STORIA_SAPI_VOICE: voiceName,
                STORIA_SAPI_RATE: String(sapiRate),
                ...(isWslEnvironment() ? { WSLENV: wslEnvEntries.join(":") } : {}),
              },
            },
          );

          const durationSec = await convertToStudioWav(rawWav, outWavPath);
          return { durationSec, providerLabel: `Windows SAPI (${req.voiceId || "default"})` };
        }

        case "macos_say": {
          if (process.platform !== "darwin") {
            throw Object.assign(new Error("macOS Voz Nativa (say) solo está disponible en macOS."), { statusCode: 503 });
          }
          const txtPath = path.join(tmpDir, "input.txt");
          const rawAiff = path.join(tmpDir, "macos_say.aiff");
          await fs.writeFile(txtPath, text, "utf8");
          const wpm = Math.max(90, Math.min(360, Math.round(175 * speed)));
          const sayArgs: string[] = [];
          if (req.voiceId?.trim()) {
            sayArgs.push("-v", req.voiceId.trim());
          }
          sayArgs.push("-r", String(wpm), "-o", rawAiff, "-f", txtPath);
          await execFileAsync("/usr/bin/say", sayArgs, { timeout: 60_000 });
          let durationSec: number;
          try {
            durationSec = await convertToStudioWav(rawAiff, outWavPath);
          } catch {
            await fs.mkdir(path.dirname(outWavPath), { recursive: true });
            await execFileAsync(
              "/usr/bin/afconvert",
              ["-f", "WAVE", "-d", "LEI16@48000", "-c", "2", rawAiff, outWavPath],
              { timeout: 60_000 },
            );
            const probed = await probeAudioDurationSec(outWavPath);
            if (probed && probed > 0) {
              durationSec = probed;
            } else {
              const st = await fs.stat(outWavPath);
              durationSec = Number(Math.max(0.25, Math.max(0, st.size - 44) / (48000 * 2 * 2)).toFixed(3));
            }
          }
          return { durationSec, providerLabel: `macOS Say (${req.voiceId || "default"})` };
        }

        case "edge_tts": {
          const voice = req.voiceId || "es-MX-DaliaNeural";
          const rawMp3 = path.join(tmpDir, "edge.mp3");
          await this.runLocalPythonTts({
            engine: "edge_tts",
            text,
            voice,
            speed,
            pitchHz: req.pitch ?? 0,
            outPath: rawMp3,
          });
          const durationSec = await convertToStudioWav(rawMp3, outWavPath);
          return { durationSec, providerLabel: `Edge-TTS (${voice})` };
        }

        case "huggingface": {
          let repoId = req.modelId?.trim() || "";
          let voice = req.voiceId?.trim() || "";
          if (voice.includes("::")) {
            const [rPart, vPart] = voice.split("::", 2);
            if (!repoId && rPart) repoId = rPart.trim();
            voice = vPart?.trim() ?? "";
          }
          if (!repoId) repoId = pub.huggingfaceDefaultModel;
          const safeRepo = sanitizeRepoId(repoId);
          const hfToken = this.getEffectiveHfToken(stored);

          const installedList = await listInstalledHfModels(this.modelsDir);
          const installed = installedList.find((m) => m.repoId.toLowerCase() === safeRepo.toLowerCase());

          // If installed locally, synthesize offline with local model directory
          if (installed) {
            const rawWav = path.join(tmpDir, "hf_local.wav");
            await this.runLocalPythonTts(
              {
                engine: "huggingface",
                text,
                repoId: installed.repoId,
                modelDir: installed.dirPath,
                runtime: installed.runtime,
                voice: voice || installed.defaultVoice,
                language: req.language || "es",
                speed,
                stylePrompt: req.stylePrompt || "",
                outPath: rawWav,
              },
              hfToken ? { HF_TOKEN: hfToken } : undefined,
            );
            const durationSec = await convertToStudioWav(rawWav, outWavPath);
            return { durationSec, providerLabel: `HF Local (${installed.name})` };
          }

          // Optional Hugging Face Inference API fallback when enabled + token present
          if (pub.huggingfaceUseInferenceApi && hfToken) {
            const res = await fetch(`${HF_INFERENCE_BASE}/${safeRepo}`, {
              method: "POST",
              headers: {
                Authorization: `Bearer ${hfToken}`,
                "Content-Type": "application/json",
                Accept: "audio/flac, audio/wav, audio/mpeg, application/octet-stream",
              },
              body: JSON.stringify({ inputs: text }),
              signal: AbortSignal.timeout(90_000),
            });
            if (!res.ok) {
              const errTxt = redactSecrets(await res.text().catch(() => ""), [hfToken]);
              throw Object.assign(
                new Error(`Hugging Face Inference API HTTP ${res.status} (${safeRepo}): ${errTxt.slice(0, 220)}`),
                { statusCode: 502 },
              );
            }
            const ct = (res.headers.get("content-type") ?? "").toLowerCase();
            const ext = ct.includes("mpeg") || ct.includes("mp3") ? ".mp3" : ct.includes("flac") ? ".flac" : ".wav";
            const rawFile = path.join(tmpDir, `hf_api${ext}`);
            await fs.writeFile(rawFile, Buffer.from(await res.arrayBuffer()));
            const durationSec = await convertToStudioWav(rawFile, outWavPath);
            return { durationSec, providerLabel: `HF Inference (${safeRepo})` };
          }

          throw Object.assign(
            new Error(
              `El modelo de Hugging Face '${safeRepo}' no está instalado localmente. Descárgalo desde el Hub TTS (Ajustes › Voz TTS y Modelos) o activa HF Inference API con tu token.`,
            ),
            { statusCode: 400 },
          );
        }

        case "gemini_tts": {
          const key = stored.geminiApiKey || process.env.GEMINI_API_KEY;
          if (!key) {
            throw Object.assign(new Error("Configura tu API key de Google AI Studio (Gemini) antes de sintetizar"), {
              statusCode: 400,
            });
          }
          const model = req.modelId || pub.geminiTtsModel || "gemini-2.5-flash-preview-tts";
          const voiceName = req.voiceId || "Kore";
          const promptText = req.stylePrompt?.trim()
            ? `${req.stylePrompt.trim()}:\n${text}`
            : text;

          const res = await fetch(
            `${GEMINI_API_BASE}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [{ parts: [{ text: promptText }] }],
                generationConfig: {
                  responseModalities: ["AUDIO"],
                  speechConfig: {
                    voiceConfig: {
                      prebuiltVoiceConfig: {
                        voiceName,
                      },
                    },
                  },
                },
              }),
              signal: AbortSignal.timeout(90_000),
            },
          );
          if (!res.ok) {
            const errTxt = redactSecrets(await res.text().catch(() => ""), [key]);
            throw Object.assign(new Error(`Gemini TTS HTTP ${res.status}: ${errTxt.slice(0, 240)}`), { statusCode: 502 });
          }

          const json = (await res.json()) as {
            candidates?: {
              content?: {
                parts?: {
                  inlineData?: { mimeType?: string; data?: string };
                }[];
              };
            }[];
          };
          const inline = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData;
          if (!inline?.data) {
            throw Object.assign(new Error("Gemini TTS no devolvió datos de audio en la respuesta."), { statusCode: 502 });
          }

          const rawBuf = Buffer.from(inline.data, "base64");
          const mime = (inline.mimeType || "audio/L16;codec=pcm;rate=24000").toLowerCase();
          let rawFile: string;
          if (mime.includes("audio/l16") || mime.includes("codec=pcm")) {
            const rateMatch = mime.match(/rate=(\d+)/i);
            const rate = rateMatch?.[1] ? Number.parseInt(rateMatch[1], 10) : 24000;
            const wavBuf = wrapPcmL16AsWav(rawBuf, Number.isFinite(rate) && rate > 0 ? rate : 24000, 1);
            rawFile = path.join(tmpDir, "gemini.wav");
            await fs.writeFile(rawFile, wavBuf);
          } else {
            const ext = mime.includes("mp3") || mime.includes("mpeg") ? ".mp3" : mime.includes("ogg") ? ".ogg" : ".wav";
            rawFile = path.join(tmpDir, `gemini${ext}`);
            await fs.writeFile(rawFile, rawBuf);
          }

          const durationSec = await convertToStudioWav(rawFile, outWavPath);
          return { durationSec, providerLabel: `Gemini TTS (${voiceName})` };
        }

        case "google_cloud_tts": {
          const key = stored.googleCloudTtsApiKey || process.env.GOOGLE_CLOUD_TTS_API_KEY;
          if (!key) {
            throw Object.assign(new Error("Configura tu API key de Google Cloud Text-to-Speech antes de sintetizar"), {
              statusCode: 400,
            });
          }
          const voiceName = req.voiceId || "es-US-Chirp3-HD-Kore";
          const langMatch = voiceName.match(/^([a-z]{2,3}-[A-Z]{2})/);
          const languageCode =
            langMatch?.[1] ??
            (req.language?.toLowerCase().startsWith("en")
              ? "en-US"
              : req.language?.toLowerCase().startsWith("pt")
                ? "pt-BR"
                : req.language?.toLowerCase().startsWith("fr")
                  ? "fr-FR"
                  : "es-US");

          const audioConfig: Record<string, unknown> = {
            audioEncoding: "LINEAR16",
            speakingRate: Math.max(0.25, Math.min(4.0, speed)),
          };
          // Chirp3-HD voices do not support pitch parameter
          if (typeof req.pitch === "number" && req.pitch !== 0 && !/Chirp3/i.test(voiceName)) {
            audioConfig.pitch = Math.max(-20, Math.min(20, req.pitch));
          }

          const res = await fetch(`${GOOGLE_CLOUD_TTS_BASE}/text:synthesize?key=${encodeURIComponent(key)}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              input: { text },
              voice: { languageCode, name: voiceName },
              audioConfig,
            }),
            signal: AbortSignal.timeout(60_000),
          });
          if (!res.ok) {
            const errTxt = redactSecrets(await res.text().catch(() => ""), [key]);
            throw Object.assign(new Error(`Google Cloud TTS HTTP ${res.status}: ${errTxt.slice(0, 240)}`), {
              statusCode: 502,
            });
          }
          const data = (await res.json()) as { audioContent?: string };
          if (!data.audioContent) {
            throw Object.assign(new Error("Google Cloud TTS devolvió respuesta vacía sin audioContent."), {
              statusCode: 502,
            });
          }
          const rawWav = path.join(tmpDir, "gcloud.wav");
          await fs.writeFile(rawWav, Buffer.from(data.audioContent, "base64"));
          const durationSec = await convertToStudioWav(rawWav, outWavPath);
          return { durationSec, providerLabel: `Google Cloud TTS (${voiceName})` };
        }

        case "elevenlabs": {
          const key = stored.elevenlabsApiKey || process.env.ELEVENLABS_API_KEY;
          if (!key) {
            throw Object.assign(new Error("Configura tu API key de ElevenLabs antes de sintetizar"), { statusCode: 400 });
          }
          const voiceId = req.voiceId || ELEVENLABS_FALLBACK_VOICES[0]!.id;
          const modelId = req.modelId || pub.elevenlabsModel;
          const res = await fetch(
            `${ELEVENLABS_BASE}/text-to-speech/${encodeURIComponent(voiceId)}`,
            {
              method: "POST",
              headers: {
                "xi-api-key": key,
                "Content-Type": "application/json",
                Accept: "audio/mpeg",
              },
              body: JSON.stringify({
                text,
                model_id: modelId,
                voice_settings: {
                  stability: req.stability ?? 0.5,
                  similarity_boost: req.similarityBoost ?? 0.78,
                  style: req.style ?? 0.15,
                  use_speaker_boost: true,
                  speed,
                },
              }),
              signal: AbortSignal.timeout(60_000),
            },
          );
          if (!res.ok) {
            const errTxt = redactSecrets(await res.text().catch(() => ""), [key]);
            throw Object.assign(
              new Error(`ElevenLabs HTTP ${res.status}: ${errTxt.slice(0, 220)}`),
              { statusCode: 502 },
            );
          }
          const rawMp3 = path.join(tmpDir, "el.mp3");
          await fs.writeFile(rawMp3, Buffer.from(await res.arrayBuffer()));
          const durationSec = await convertToStudioWav(rawMp3, outWavPath);
          return { durationSec, providerLabel: `ElevenLabs (${modelId})` };
        }

        case "voicestudio": {
          const baseUrl = normalizeSafeHttpUrl(req.voiceStudioUrl || pub.voiceStudioUrl);
          if (!baseUrl) {
            throw Object.assign(new Error("Configura la URL local de VoiceStudio"), { statusCode: 400 });
          }
          const headers: Record<string, string> = {
            "Content-Type": "application/json",
            Accept: "audio/*, application/json",
          };
          const sameOrigin = !req.voiceStudioUrl || extractOriginSafe(baseUrl) === extractOriginSafe(pub.voiceStudioUrl);
          if (stored.voiceStudioApiKey && sameOrigin) {
            headers["Authorization"] = `Bearer ${stored.voiceStudioApiKey}`;
          }

          const payload = {
            text,
            input: text,
            voice: req.voiceId || "default",
            voice_id: req.voiceId || "default",
            speaker: req.voiceId || "default",
            language: req.language || "es",
            speed,
          };

          const endpoints = ["/api/tts", "/tts", "/synthesize", "/v1/audio/speech", "/api/generate"];
          let audioBuf: Buffer | null = null;
          let ext = ".wav";
          let lastErr = "VoiceStudio no respondió en ninguno de los endpoints esperados";

          for (const ep of endpoints) {
            try {
              const res = await fetch(`${baseUrl}${ep}`, {
                method: "POST",
                headers,
                body: JSON.stringify(payload),
                signal: AbortSignal.timeout(90_000),
              });
              if (!res.ok) {
                lastErr = `${ep} -> HTTP ${res.status}`;
                continue;
              }
              const ct = (res.headers.get("content-type") ?? "").toLowerCase();
              if (ct.includes("audio/") || ct.includes("octet-stream")) {
                audioBuf = Buffer.from(await res.arrayBuffer());
                ext = ct.includes("mpeg") || ct.includes("mp3") ? ".mp3" : ct.includes("ogg") ? ".ogg" : ".wav";
                break;
              }
              if (ct.includes("application/json")) {
                const json = (await res.json()) as Record<string, unknown>;
                const b64 = json.audio_base64 ?? json.audio ?? json.data;
                const audioUrl = json.audio_url ?? json.url;
                if (typeof b64 === "string" && b64.length > 64) {
                  audioBuf = Buffer.from(b64.replace(/^data:audio\/[^;]+;base64,/, ""), "base64");
                  break;
                }
                if (typeof audioUrl === "string") {
                  const full = audioUrl.startsWith("http") ? audioUrl : `${baseUrl}/${audioUrl.replace(/^\/+/, "")}`;
                  const dl = await fetch(full, { signal: AbortSignal.timeout(30_000) });
                  if (dl.ok) {
                    audioBuf = Buffer.from(await dl.arrayBuffer());
                    break;
                  }
                }
              }
            } catch (e) {
              lastErr = e instanceof Error ? e.message : String(e);
            }
          }

          if (!audioBuf || audioBuf.byteLength === 0) {
            throw Object.assign(
              new Error(`No se pudo sintetizar con VoiceStudio (${baseUrl}): ${lastErr}`),
              { statusCode: 502 },
            );
          }

          const rawFile = path.join(tmpDir, `vs${ext}`);
          await fs.writeFile(rawFile, audioBuf);
          const durationSec = await convertToStudioWav(rawFile, outWavPath);
          return { durationSec, providerLabel: `VoiceStudio (${req.voiceId || "local"})` };
        }

        case "piper": {
          const voiceId = req.voiceId || PIPER_CATALOG[0]!.id;
          const modelPath = path.join(this.modelsDir, "piper", `${voiceId}.onnx`);
          if (!(await fileExists(modelPath))) {
            throw Object.assign(
              new Error(`La voz Piper '${voiceId}' aún no está descargada. Pulsa 'Descargar' en el panel TTS.`),
              { statusCode: 400 },
            );
          }
          const rawWav = path.join(tmpDir, "piper.wav");
          if (await this.hasPiperCli()) {
            await new Promise<void>((resolve, reject) => {
              const child = execFile(
                "piper",
                [
                  "--model", modelPath,
                  "--output_file", rawWav,
                  "--length_scale", String((1 / speed).toFixed(3)),
                ],
                { timeout: 60_000, windowsHide: true, env: buildEnrichedChildEnv() },
                (err) => (err ? reject(err) : resolve()),
              );
              child.stdin?.on("error", () => {
                // Ignore EPIPE if piper exits before consuming stdin
              });
              child.stdin?.write(text);
              child.stdin?.end();
            });
          } else {
            await this.runLocalPythonTts({
              engine: "piper",
              text,
              modelPath,
              speed,
              outPath: rawWav,
            });
          }
          const durationSec = await convertToStudioWav(rawWav, outWavPath);
          return { durationSec, providerLabel: `Piper ONNX (${voiceId})` };
        }

        case "kokoro": {
          const kokoroDir = path.join(this.modelsDir, "kokoro");
          const rawWav = path.join(tmpDir, "kokoro.wav");
          await this.runLocalPythonTts({
            engine: "kokoro",
            text,
            voice: req.voiceId || "ef_dora",
            language: req.language || "es",
            speed,
            modelDir: kokoroDir,
            outPath: rawWav,
          });
          const durationSec = await convertToStudioWav(rawWav, outWavPath);
          return { durationSec, providerLabel: `Kokoro-82M (${req.voiceId || "ef_dora"})` };
        }

        case "openai": {
          const baseUrl = pub.openaiBaseUrl.replace(/\/+$/, "");
          const key = stored.openaiApiKey || process.env.OPENAI_API_KEY || "";
          if (baseUrl.includes("api.openai.com") && !key) {
            throw Object.assign(new Error("Configura tu API key de OpenAI TTS"), { statusCode: 400 });
          }
          const model = req.modelId || pub.openaiModel;
          const voice = req.voiceId || "coral";
          const headers: Record<string, string> = { "Content-Type": "application/json" };
          if (key) headers["Authorization"] = `Bearer ${key}`;

          const res = await fetch(`${baseUrl}/audio/speech`, {
            method: "POST",
            headers,
            body: JSON.stringify({
              model,
              input: text,
              voice,
              speed,
              response_format: "wav",
            }),
            signal: AbortSignal.timeout(60_000),
          });
          if (!res.ok) {
            const errTxt = redactSecrets(await res.text().catch(() => ""), [key]);
            throw Object.assign(new Error(`OpenAI TTS HTTP ${res.status}: ${errTxt.slice(0, 200)}`), { statusCode: 502 });
          }
          const rawFile = path.join(tmpDir, "oai.wav");
          await fs.writeFile(rawFile, Buffer.from(await res.arrayBuffer()));
          const durationSec = await convertToStudioWav(rawFile, outWavPath);
          return { durationSec, providerLabel: `OpenAI TTS (${voice})` };
        }

        case "custom_api": {
          const url = normalizeSafeHttpUrl(req.customApiUrl || pub.customApiUrl);
          if (!url) {
            throw Object.assign(new Error("Configura la URL de tu API TTS personalizada"), { statusCode: 400 });
          }
          const headers: Record<string, string> = {
            "Content-Type": "application/json",
            Accept: "audio/*, application/json",
          };
          const sameCustomOrigin = !req.customApiUrl || extractOriginSafe(url) === extractOriginSafe(pub.customApiUrl);
          if (stored.customApiKey && sameCustomOrigin) {
            const hName = pub.customApiHeaderName || "Authorization";
            headers[hName] =
              hName.toLowerCase() === "authorization" && !/^bearer\s+/i.test(stored.customApiKey)
                ? `Bearer ${stored.customApiKey}`
                : stored.customApiKey;
          }

          const escapedText = JSON.stringify(text).slice(1, -1);
          const escapedVoice = JSON.stringify(req.voiceId || "default").slice(1, -1);
          const escapedLang = JSON.stringify(req.language || "es").slice(1, -1);
          const bodyStr = pub.customApiBodyTemplate
            .replace(/\{\{text\}\}/g, escapedText)
            .replace(/\{\{voice\}\}/g, escapedVoice)
            .replace(/\{\{language\}\}/g, escapedLang)
            .replace(/\{\{speed\}\}/g, String(speed));

          const res = await fetch(url, {
            method: "POST",
            headers,
            body: bodyStr,
            signal: AbortSignal.timeout(60_000),
          });
          if (!res.ok) {
            const errTxt = redactSecrets(await res.text().catch(() => ""), [stored.customApiKey]);
            throw Object.assign(new Error(`Custom TTS API HTTP ${res.status}: ${errTxt.slice(0, 200)}`), { statusCode: 502 });
          }

          const ct = (res.headers.get("content-type") ?? "").toLowerCase();
          let buf: Buffer;
          let ext = ".wav";
          if (ct.includes("application/json")) {
            const json = (await res.json()) as Record<string, unknown>;
            const b64 = json.audio_base64 ?? json.audio ?? json.data;
            if (typeof b64 !== "string") {
              throw Object.assign(new Error("La API devolvió JSON sin campo 'audio_base64' / 'audio'"), { statusCode: 502 });
            }
            buf = Buffer.from(b64.replace(/^data:audio\/[^;]+;base64,/, ""), "base64");
          } else {
            buf = Buffer.from(await res.arrayBuffer());
            if (ct.includes("mpeg") || ct.includes("mp3")) ext = ".mp3";
            else if (ct.includes("ogg")) ext = ".ogg";
          }

          const rawFile = path.join(tmpDir, `custom${ext}`);
          await fs.writeFile(rawFile, buf);
          const durationSec = await convertToStudioWav(rawFile, outWavPath);
          return { durationSec, providerLabel: "Custom TTS API" };
        }
      }
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
    }
  }

  private async runLocalPythonTts(
    payload: Record<string, unknown>,
    extraEnv?: Record<string, string>,
  ): Promise<void> {
    const engineName = String(payload.engine ?? "");
    const preferMod =
      engineName === "kokoro"
        ? "kokoro_onnx"
        : engineName === "piper"
          ? "piper"
          : engineName === "edge_tts"
            ? "edge_tts"
            : undefined;
    const { bin, prefixArgs, translatePaths } = await this.resolvePythonRunner(preferMod);
    const fixedPayload = { ...payload };
    if (translatePaths) {
      for (const k of ["outPath", "modelPath", "modelDir"]) {
        if (typeof fixedPayload[k] === "string") {
          fixedPayload[k] = toWindowsPathIfWsl(fixedPayload[k] as string);
        }
      }
    }
    const reqFile = path.join(
      os.tmpdir(),
      `storia-tts-req-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.json`,
    );
    await fs.writeFile(reqFile, JSON.stringify(fixedPayload), "utf8");
    try {
      const scriptPath = getLocalTtsScriptPath();
      const scriptArg = translatePaths ? toWindowsPathIfWsl(scriptPath) : scriptPath;
      const reqArg = translatePaths ? toWindowsPathIfWsl(reqFile) : reqFile;
      try {
        const { stdout } = await execFileAsync(bin, [...prefixArgs, scriptArg, reqArg], {
          timeout: 180_000,
          windowsHide: true,
          env: buildEnrichedChildEnv({ PYTHONIOENCODING: "utf-8", ...(extraEnv ?? {}) }),
        });
        const last = stdout.trim().split(/\r?\n/).pop() || "{}";
        const parsed = JSON.parse(last) as { ok?: boolean; error?: string };
        if (parsed.error) {
          throw Object.assign(new Error(parsed.error), { statusCode: 400 });
        }
      } catch (err) {
        const execErr = err as { stdout?: string; stderr?: string; message?: string; statusCode?: number };
        if (execErr.statusCode) throw err;
        const outLine = (execErr.stdout ?? "").trim().split(/\r?\n/).pop() || "";
        let parsedError: string | undefined;
        try {
          const parsed = JSON.parse(outLine) as { error?: string };
          if (parsed.error) parsedError = parsed.error;
        } catch {
          // Not JSON
        }
        if (parsedError) {
          throw Object.assign(new Error(parsedError), { statusCode: 400 });
        }
        throw Object.assign(
          new Error(
            execErr.stderr?.trim().slice(0, 400) ||
              outLine.slice(0, 300) ||
              execErr.message ||
              "Error ejecutando motor TTS local",
          ),
          { statusCode: 500 },
        );
      }
    } finally {
      await fs.rm(reqFile, { force: true }).catch(() => {});
    }
  }
}

export {
  CURATED_HF_TTS_MODELS,
  evaluateModelCompatibility,
  repoIdToSlug,
  sanitizeRepoId,
  type HfAccountInfo,
  type HfInstallJob,
  type InstalledHfModelManifest,
  type RuntimeInstallPreset,
  type TtsHardwareProfile,
  type TtsHubModelEntry,
} from "./ttsHub.js";
