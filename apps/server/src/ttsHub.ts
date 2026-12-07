import { execFile } from "node:child_process";
import crypto from "node:crypto";
import fsSync from "node:fs";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { promisify } from "node:util";
import { atomicRenameWithRetry, buildEnrichedChildEnv } from "./dataPaths.js";
import { SupportedLocale } from "./i18n.js";
import { ensureManagedTtsVenv } from "./pythonEnv.js";
import { redactSecrets } from "./secretVault.js";

const execFileAsync = promisify(execFile);

const HF_ORIGIN = ["https://", "huggingface.co"].join("");
const HF_API_BASE = `${HF_ORIGIN}/api`;

const CURATED_DESCRIPTIONS_I18N: Record<string, Record<SupportedLocale, string>> = {
  "hexgrad/Kokoro-82M": {
    es: "Modelo neuronal ultra-eficiente de 82M parámetros con voces naturales en Español, Inglés, Portugués, Francés y Japonés. Corre instantáneo incluso en CPU vía ONNX.",
    en: "Ultra-efficient 82M-parameter neural TTS with natural voices in Spanish, English, Portuguese, French, and Japanese. Runs instantly even on CPU via ONNX.",
    pt: "Modelo neural ultraeficiente de 82M parâmetros com vozes naturais em Espanhol, Inglês, Português, Francês e Japonês. Roda instantaneamente mesmo em CPU via ONNX.",
    fr: "Modèle neuronal ultra-efficace de 82M paramètres avec des voix naturelles en espagnol, anglais, portugais, français et japonais. Tourne instantanément même sur CPU via ONNX.",
  },
  "facebook/mms-tts-spa": {
    es: "Modelo VITS oficial de Meta para Español (~145 MB). Descarga rápida directa desde Hugging Face, 100% offline y ejecutable en CPU o GPU vía Transformers.",
    en: "Official Meta VITS model for Spanish (~145 MB). Fast direct download from Hugging Face, 100% offline and runnable on CPU or GPU via Transformers.",
    pt: "Modelo VITS oficial da Meta para Espanhol (~145 MB). Download rápido direto do Hugging Face, 100% offline e executável em CPU ou GPU via Transformers.",
    fr: "Modèle VITS officiel de Meta pour l'espagnol (~145 Mo). Téléchargement rapide depuis Hugging Face, 100 % hors ligne sur CPU ou GPU via Transformers.",
  },
  "facebook/mms-tts-eng": {
    es: "Modelo VITS ligero de Meta para narración en inglés (~145 MB). Ideal para pruebas rápidas offline en CPU o GPU.",
    en: "Lightweight Meta VITS model for English narration (~145 MB). Ideal for fast offline testing on CPU or GPU.",
    pt: "Modelo VITS leve da Meta para narração em inglês (~145 MB). Ideal para testes rápidos offline em CPU ou GPU.",
    fr: "Modèle VITS léger de Meta pour la narration en anglais (~145 Mo). Idéal pour des tests rapides hors ligne sur CPU ou GPU.",
  },
  "KittenML/kitten-tts-mini-0.8": {
    es: "Motor ONNX ultracompacto de 80M parámetros diseñado para CPU sin GPU. 8 voces expresivas en inglés con latencia mínima.",
    en: "Ultra-compact 80M-parameter ONNX engine designed for CPU without a GPU. 8 expressive English voices with minimal latency.",
    pt: "Motor ONNX ultracompacto de 80M parâmetros projetado para CPU sem GPU. 8 vozes expressivas em inglês com latência mínima.",
    fr: "Moteur ONNX ultracompact de 80M paramètres conçu pour CPU sans GPU. 8 voix anglaises expressives à latence minimale.",
  },
  "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice": {
    es: "Modelo TTS multilingüe de nueva generación (0.6B) con control de emoción por instrucciones y soporte nativo de Español, Inglés, Japonés, Chino, Portugués y Francés.",
    en: "Next-gen multilingual TTS model (0.6B) with instruction-based emotion control and native support for Spanish, English, Japanese, Chinese, Portuguese, and French.",
    pt: "Modelo TTS multilíngue de nova geração (0.6B) com controle de emoção por instruções e suporte nativo a Espanhol, Inglês, Japonês, Chinês, Português e Francês.",
    fr: "Modèle TTS multilingue nouvelle génération (0.6B) avec contrôle émotionnel par instructions et prise en charge native de l'espagnol, anglais, japonais, chinois, portugais et français.",
  },
  "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice": {
    es: "Versión 1.7B de máxima fidelidad prosódica con dirección emocional por prompt natural. Excelente para narrativa cinematográfica en GPU de 8–16 GB VRAM.",
    en: "1.7B flagship model with high prosodic fidelity and natural-prompt emotion direction. Great for cinematic narration on 8–16 GB VRAM GPUs.",
    pt: "Versão 1.7B de máxima fidelidade prosódica com direção emocional por prompt natural. Excelente para narrativa cinematográfica em GPUs de 8–16 GB VRAM.",
    fr: "Version 1.7B à fidélité prosodique maximale avec direction émotionnelle par prompt naturel. Idéale pour la narration cinématographique sur GPU 8–16 Go VRAM.",
  },
  "ResembleAI/chatterbox": {
    es: "Motor open-source de Resemble AI con control de exageración emocional, 23 idiomas (Español incluido) y clonación de voz zero-shot. Descarga únicamente el checkpoint Multilingual Safetensors (~3.2 GB).",
    en: "Open-source Resemble AI engine with emotion exaggeration control, 23 languages (including Spanish & English), and zero-shot voice cloning. Downloads only the Multilingual Safetensors checkpoint (~3.2 GB).",
    pt: "Motor open-source da Resemble AI com controle de exagero emocional, 23 idiomas (incluindo Português e Espanhol) e clonagem de voz zero-shot. Baixa apenas o checkpoint Multilingual Safetensors (~3.2 GB).",
    fr: "Moteur open-source de Resemble AI avec contrôle d'exagération émotionnelle, 23 langues (français inclus) et clonage vocal zero-shot. Télécharge uniquement le checkpoint Multilingual Safetensors (~3,2 Go).",
  },
  "parler-tts/parler-tts-mini-multilingual-v1.1": {
    es: "Controla tono, velocidad, emoción y acústica describiendo la voz en lenguaje natural. Incluye soporte para Español, Inglés, Francés y Portugués.",
    en: "Control pitch, pace, emotion, and acoustics by describing the voice in natural language. Supports Spanish, English, French, and Portuguese.",
    pt: "Controle tom, velocidade, emoção e acústica descrevendo a voz em linguagem natural. Suporta Espanhol, Inglês, Francês e Português.",
    fr: "Contrôlez le ton, le rythme, l'émotion et l'acoustique en décrivant la voix en langage naturel. Prend en charge l'espagnol, l'anglais, le français et le portugais.",
  },
  "suno/bark-small": {
    es: "Modelo generativo capaz de producir habla expresiva, risas [laughter], suspiros [sighs] y pausas dramáticas en múltiples idiomas incluyendo Español.",
    en: "Generative audio model capable of expressive speech, laughter [laughter], sighs [sighs], and dramatic pauses across multiple languages.",
    pt: "Modelo generativo capaz de produzir fala expressiva, risadas [laughter], suspiros [sighs] e pausas dramáticas em vários idiomas.",
    fr: "Modèle génératif capable de produire une parole expressive, des rires [laughter], des soupirs [sighs] et des pauses dramatiques en plusieurs langues.",
  },
  "microsoft/speecht5_tts": {
    es: "Clásico modelo compacto de Microsoft (~580 MB) compatible nativamente con Transformers en CPU y GPU.",
    en: "Classic compact Microsoft TTS model (~580 MB) natively compatible with Transformers on both CPU and GPU.",
    pt: "Modelo compacto clássico da Microsoft (~580 MB) compatível nativamente com Transformers em CPU e GPU.",
    fr: "Modèle compact classique de Microsoft (~580 Mo) compatible nativement avec Transformers sur CPU et GPU.",
  },
  "nari-labs/Dia-1.6B-0626": {
    es: "Modelo de 1.6B especializado en diálogos realistas multi-hablante ([S1], [S2]) con risas, tos y pausas naturales. Recomendado para GPU ≥ 10 GB VRAM.",
    en: "1.6B model specialized in realistic multi-speaker dialogues ([S1], [S2]) with laughter, coughs, and natural pauses. Recommended for ≥ 10 GB VRAM GPUs.",
    pt: "Modelo de 1.6B especializado em diálogos realistas com múltiplos falantes ([S1], [S2]), risadas e pausas naturais. Recomendado para GPUs ≥ 10 GB VRAM.",
    fr: "Modèle 1.6B spécialisé dans les dialogues réalistes multi-locuteurs ([S1], [S2]) avec rires et pauses naturelles. Recommandé pour GPU ≥ 10 Go VRAM.",
  },
  "sesame/csm-1b": {
    es: "Modelo conversacional 1B de Sesame con prosodia ultra-natural. Requiere Token de Hugging Face y aceptar licencia en huggingface.co/sesame/csm-1b.",
    en: "Sesame 1B conversational speech model with ultra-natural prosody. Requires a Hugging Face Token and license acceptance at huggingface.co/sesame/csm-1b.",
    pt: "Modelo conversacional 1B da Sesame com prosódia ultranatural. Requer Token do Hugging Face e aceitação da licença em huggingface.co/sesame/csm-1b.",
    fr: "Modèle conversationnel 1B de Sesame à prosodie ultra-naturelle. Nécessite un jeton Hugging Face et l'acceptation de la licence sur huggingface.co/sesame/csm-1b.",
  },
  "canopylabs/orpheus-3b-0.1-ft": {
    es: "Modelo de 3B parámetros con expresividad humana de nivel estudio (<laugh>, <sigh>, <chuckle>). Requiere GPU de 12–16 GB VRAM y Token de Hugging Face.",
    en: "3B-parameter studio-grade expressive TTS (<laugh>, <sigh>, <chuckle>). Requires a 12–16 GB VRAM GPU and a Hugging Face Token.",
    pt: "Modelo de 3B parâmetros com expressividade humana de nível estúdio (<laugh>, <sigh>, <chuckle>). Requer GPU de 12–16 GB VRAM e Token do Hugging Face.",
    fr: "Modèle 3B à expressivité humaine de niveau studio (<laugh>, <sigh>, <chuckle>). Nécessite un GPU 12–16 Go VRAM et un jeton Hugging Face.",
  },
};

function localizedCuratedDescription(repoId: string, fallback: string, locale: SupportedLocale = "es"): string {
  return CURATED_DESCRIPTIONS_I18N[repoId]?.[locale] ?? CURATED_DESCRIPTIONS_I18N[repoId]?.en ?? fallback;
}

function localizedCompatText(
  locale: SupportedLocale,
  es: string,
  en: string,
  pt: string,
  fr: string,
): string {
  return locale === "en" ? en : locale === "pt" ? pt : locale === "fr" ? fr : es;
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

export type CompatibilityStatus = "optimal" | "compatible" | "tight" | "incompatible";

export interface TtsPythonModules {
  kokoro_onnx: boolean;
  piper: boolean;
  edge_tts: boolean;
  torch: boolean;
  transformers: boolean;
  huggingface_hub: boolean;
  soundfile: boolean;
  onnxruntime: boolean;
  scipy: boolean;
  accelerate: boolean;
  numpy: boolean;
  parler_tts: boolean;
  chatterbox: boolean;
  f5_tts: boolean;
  kittentts: boolean;
  qwen_tts: boolean;
}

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
    modules: TtsPythonModules;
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
  status: CompatibilityStatus;
  score: number;
  device: "cuda" | "mps" | "onnx_cpu" | "cpu";
  missingPackages: string[];
  needsHfToken: boolean;
  reasons: string[];
}

export interface TtsHubModelVoice {
  id: string;
  name: string;
  language: string;
  gender?: string;
}

export interface CuratedHfTtsSpec {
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
  recommended?: boolean;
  tags: string[];
  defaultVoice: string;
  voices: TtsHubModelVoice[];
  requiredModules: (keyof TtsPythonModules)[];
  runtimePreset: RuntimeInstallPreset;
  pipInstallHint: string;
  /** Optional direct file list to speed up install for specific lightweight models (e.g. ONNX). */
  directFiles?: { url: string; filename: string }[];
  /** Optional whitelist of HF repo filenames to avoid downloading legacy .pt duplicates or alternate checkpoints. */
  includeFiles?: string[];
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
  voices: TtsHubModelVoice[];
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
  voices: TtsHubModelVoice[];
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

export const RUNTIME_PRESET_PACKAGES: Record<
  RuntimeInstallPreset,
  { label: string; packages: string[]; uninstallPackages: string[]; hint: string }
> = {
  edge_tts: {
    label: "Edge-TTS (Microsoft Neural)",
    packages: ["edge-tts"],
    uninstallPackages: ["edge-tts"],
    hint: "pip install edge-tts",
  },
  piper: {
    label: "Piper ONNX",
    packages: ["piper-tts"],
    uninstallPackages: ["piper-tts"],
    hint: "pip install piper-tts",
  },
  kokoro: {
    label: "Kokoro-82M ONNX",
    packages: ["kokoro-onnx", "soundfile", "numpy"],
    uninstallPackages: ["kokoro-onnx"],
    hint: "pip install kokoro-onnx soundfile",
  },
  transformers_tts: {
    label: "Hugging Face Transformers TTS",
    packages: ["torch", "transformers", "huggingface-hub", "soundfile", "scipy", "accelerate"],
    uninstallPackages: ["transformers", "accelerate"],
    hint: "pip install torch transformers huggingface-hub soundfile scipy",
  },
  qwen3_tts: {
    label: "Qwen3-TTS Runtime",
    packages: ["qwen-tts", "huggingface-hub", "soundfile"],
    uninstallPackages: ["qwen-tts"],
    hint: "pip install qwen-tts soundfile",
  },
  chatterbox: {
    label: "Chatterbox TTS",
    packages: ["chatterbox-tts"],
    uninstallPackages: ["chatterbox-tts"],
    hint: "pip install chatterbox-tts",
  },
  parler_tts: {
    label: "Parler-TTS",
    packages: ["transformers", "huggingface-hub", "soundfile", "parler-tts"],
    uninstallPackages: ["parler-tts"],
    hint: "pip install parler-tts soundfile",
  },
  kitten_tts: {
    label: "KittenTTS ONNX",
    packages: ["kittentts", "soundfile"],
    uninstallPackages: ["kittentts"],
    hint: "pip install kittentts soundfile",
  },
  f5_tts: {
    label: "F5-TTS Flow Matching",
    packages: ["f5-tts"],
    uninstallPackages: ["f5-tts"],
    hint: "pip install f5-tts",
  },
};

export const EMPTY_PY_MODULES: TtsPythonModules = {
  kokoro_onnx: false,
  piper: false,
  edge_tts: false,
  torch: false,
  transformers: false,
  huggingface_hub: false,
  soundfile: false,
  onnxruntime: false,
  scipy: false,
  accelerate: false,
  numpy: false,
  parler_tts: false,
  chatterbox: false,
  f5_tts: false,
  kittentts: false,
  qwen_tts: false,
};

const KOKORO_RELEASE_BASE = [
  "https://",
  "github.com",
  "/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0",
].join("");

export const CURATED_HF_TTS_MODELS: CuratedHfTtsSpec[] = [
  {
    repoId: "hexgrad/Kokoro-82M",
    name: "Kokoro-82M v1.0 (ONNX Neural)",
    author: "hexgrad",
    runtime: "kokoro_onnx",
    description:
      "Modelo neuronal ultra-eficiente de 82M parámetros con voces naturales en Español, Inglés, Portugués, Francés y Japonés. Corre instantáneo incluso en CPU vía ONNX.",
    languages: ["es", "en", "pt", "fr", "it", "ja"],
    license: "Apache-2.0",
    diskSizeGb: 0.34,
    minVramGb: 0,
    recVramGb: 0,
    minRamGb: 4,
    cpuSupported: true,
    speedRating: "ultra",
    qualityRating: 5,
    voiceCloning: false,
    stylePromptSupport: false,
    gated: false,
    recommended: true,
    tags: ["onnx", "cpu-ready", "multilingual", "spanish", "fast"],
    defaultVoice: "ef_dora",
    voices: [
      { id: "ef_dora", name: "Dora (Español · Femenina)", language: "es", gender: "Female" },
      { id: "em_alex", name: "Alex (Español · Masculino)", language: "es", gender: "Male" },
      { id: "em_santa", name: "Santa (Español · Grave)", language: "es", gender: "Male" },
      { id: "af_heart", name: "Heart (English US · Natural)", language: "en", gender: "Female" },
      { id: "am_michael", name: "Michael (English US · Narrator)", language: "en", gender: "Male" },
      { id: "pf_dora", name: "Dora (Português BR)", language: "pt", gender: "Female" },
      { id: "ff_siwis", name: "Siwis (Français)", language: "fr", gender: "Female" },
    ],
    requiredModules: ["kokoro_onnx", "numpy"],
    runtimePreset: "kokoro",
    pipInstallHint: "pip install kokoro-onnx soundfile",
    directFiles: [
      { url: `${KOKORO_RELEASE_BASE}/kokoro-v1.0.onnx`, filename: "kokoro-v1.0.onnx" },
      { url: `${KOKORO_RELEASE_BASE}/voices-v1.0.bin`, filename: "voices-v1.0.bin" },
    ],
  },
  {
    repoId: "facebook/mms-tts-spa",
    name: "Meta MMS-TTS Español (VITS)",
    author: "facebook",
    runtime: "transformers_tts",
    description:
      "Modelo VITS oficial de Meta para Español (~145 MB). Descarga rápida directa desde Hugging Face, 100% offline y ejecutable en CPU o GPU vía Transformers.",
    languages: ["es"],
    license: "CC-BY-NC-4.0",
    diskSizeGb: 0.15,
    minVramGb: 0,
    recVramGb: 1,
    minRamGb: 4,
    cpuSupported: true,
    speedRating: "ultra",
    qualityRating: 3,
    voiceCloning: false,
    stylePromptSupport: false,
    gated: false,
    recommended: true,
    tags: ["vits", "spanish", "transformers", "lightweight", "cpu-ready"],
    defaultVoice: "default",
    voices: [{ id: "default", name: "Español MMS (VITS)", language: "es", gender: "Neutral" }],
    requiredModules: ["torch", "transformers", "numpy"],
    runtimePreset: "transformers_tts",
    pipInstallHint: "pip install torch transformers huggingface-hub soundfile",
  },
  {
    repoId: "facebook/mms-tts-eng",
    name: "Meta MMS-TTS English (VITS)",
    author: "facebook",
    runtime: "transformers_tts",
    description:
      "Modelo VITS ligero de Meta para narración en inglés (~145 MB). Ideal para pruebas rápidas offline en CPU o GPU.",
    languages: ["en"],
    license: "CC-BY-NC-4.0",
    diskSizeGb: 0.15,
    minVramGb: 0,
    recVramGb: 1,
    minRamGb: 4,
    cpuSupported: true,
    speedRating: "ultra",
    qualityRating: 3,
    voiceCloning: false,
    stylePromptSupport: false,
    gated: false,
    tags: ["vits", "english", "transformers", "lightweight", "cpu-ready"],
    defaultVoice: "default",
    voices: [{ id: "default", name: "English MMS (VITS)", language: "en", gender: "Neutral" }],
    requiredModules: ["torch", "transformers", "numpy"],
    runtimePreset: "transformers_tts",
    pipInstallHint: "pip install torch transformers huggingface-hub soundfile",
  },
  {
    repoId: "KittenML/kitten-tts-mini-0.8",
    name: "KittenTTS Mini 0.8 (80M ONNX)",
    author: "KittenML",
    runtime: "kitten_tts",
    description:
      "Motor ONNX ultracompacto de 80M parámetros diseñado para CPU sin GPU. 8 voces expresivas en inglés con latencia mínima.",
    languages: ["en"],
    license: "Apache-2.0",
    diskSizeGb: 0.1,
    minVramGb: 0,
    recVramGb: 0,
    minRamGb: 4,
    cpuSupported: true,
    speedRating: "ultra",
    qualityRating: 4,
    voiceCloning: false,
    stylePromptSupport: false,
    gated: false,
    recommended: true,
    tags: ["onnx", "cpu-ready", "ultra-light", "english"],
    defaultVoice: "Bella",
    voices: [
      { id: "Bella", name: "Bella (Female · Warm)", language: "en", gender: "Female" },
      { id: "Jasper", name: "Jasper (Male · Clear)", language: "en", gender: "Male" },
      { id: "Luna", name: "Luna (Female · Soft)", language: "en", gender: "Female" },
      { id: "Bruno", name: "Bruno (Male · Deep)", language: "en", gender: "Male" },
      { id: "Rosie", name: "Rosie (Female · Bright)", language: "en", gender: "Female" },
      { id: "Leo", name: "Leo (Male · Narrator)", language: "en", gender: "Male" },
    ],
    requiredModules: ["kittentts", "numpy"],
    runtimePreset: "kitten_tts",
    pipInstallHint: "pip install kittentts soundfile",
  },
  {
    repoId: "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice",
    name: "Qwen3-TTS 0.6B CustomVoice",
    author: "Qwen",
    runtime: "qwen3_tts",
    description:
      "Modelo TTS multilingüe de nueva generación (0.6B) con control de emoción por instrucciones y soporte nativo de Español, Inglés, Japonés, Chino, Portugués y Francés.",
    languages: ["es", "en", "pt", "fr", "ja", "zh", "ko", "de", "it"],
    license: "Apache-2.0",
    diskSizeGb: 1.6,
    minVramGb: 4,
    recVramGb: 6,
    minRamGb: 8,
    cpuSupported: true,
    speedRating: "fast",
    qualityRating: 5,
    voiceCloning: false,
    stylePromptSupport: true,
    gated: false,
    recommended: true,
    tags: ["multilingual", "spanish", "expressive", "style-prompt", "gpu"],
    defaultVoice: "Vivian",
    voices: [
      { id: "Vivian", name: "Vivian (Expresiva · Multi)", language: "multi", gender: "Female" },
      { id: "Serena", name: "Serena (Suave · Narrativa)", language: "multi", gender: "Female" },
      { id: "Ryan", name: "Ryan (Narrador · Claro)", language: "multi", gender: "Male" },
      { id: "Aiden", name: "Aiden (Cálido · Documental)", language: "multi", gender: "Male" },
      { id: "Ono_Anna", name: "Anna (Dinámica)", language: "multi", gender: "Female" },
    ],
    requiredModules: ["torch", "qwen_tts"],
    runtimePreset: "qwen3_tts",
    pipInstallHint: "pip install qwen-tts soundfile",
  },
  {
    repoId: "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice",
    name: "Qwen3-TTS 1.7B Studio CustomVoice",
    author: "Qwen",
    runtime: "qwen3_tts",
    description:
      "Versión 1.7B de máxima fidelidad prosódica con dirección emocional por prompt natural. Excelente para narrativa cinematográfica en GPU de 8–16 GB VRAM.",
    languages: ["es", "en", "pt", "fr", "ja", "zh", "ko", "de", "it"],
    license: "Apache-2.0",
    diskSizeGb: 3.8,
    minVramGb: 6,
    recVramGb: 10,
    minRamGb: 12,
    cpuSupported: false,
    speedRating: "medium",
    qualityRating: 5,
    voiceCloning: false,
    stylePromptSupport: true,
    gated: false,
    recommended: true,
    tags: ["studio-quality", "multilingual", "spanish", "style-prompt", "cuda"],
    defaultVoice: "Vivian",
    voices: [
      { id: "Vivian", name: "Vivian (Studio · Multi)", language: "multi", gender: "Female" },
      { id: "Serena", name: "Serena (Editorial · Multi)", language: "multi", gender: "Female" },
      { id: "Ryan", name: "Ryan (Cine · Multi)", language: "multi", gender: "Male" },
      { id: "Aiden", name: "Aiden (Documental · Multi)", language: "multi", gender: "Male" },
    ],
    requiredModules: ["torch", "qwen_tts"],
    runtimePreset: "qwen3_tts",
    pipInstallHint: "pip install qwen-tts soundfile",
  },
  {
    repoId: "ResembleAI/chatterbox",
    name: "Chatterbox TTS (Expresivo / Clonación)",
    author: "ResembleAI",
    runtime: "chatterbox",
    description:
      "Motor open-source de Resemble AI con control de exageración emocional, 23 idiomas (Español incluido) y clonación de voz zero-shot. Descarga únicamente el checkpoint Multilingual Safetensors (~3.2 GB).",
    languages: ["es", "en", "fr", "pt", "de", "it", "ja"],
    license: "MIT",
    diskSizeGb: 3.2,
    minVramGb: 6,
    recVramGb: 8,
    minRamGb: 12,
    cpuSupported: false,
    speedRating: "medium",
    qualityRating: 5,
    voiceCloning: true,
    stylePromptSupport: false,
    gated: false,
    recommended: true,
    tags: ["voice-cloning", "expressive", "multilingual", "spanish", "mit", "cuda"],
    defaultVoice: "default",
    voices: [{ id: "default", name: "Chatterbox Multilingual Voice", language: "multi", gender: "Neutral" }],
    requiredModules: ["torch", "chatterbox"],
    runtimePreset: "chatterbox",
    pipInstallHint: "pip install chatterbox-tts",
    includeFiles: [
      "ve.safetensors",
      "t3_mtl23ls_v2.safetensors",
      "s3gen.safetensors",
      "conds.pt",
      "grapheme_mtl_merged_expanded_v1.json",
      "Cangjie5_TC.json",
      "mtl_tokenizer.json",
      "tokenizer.json",
    ],
  },
  {
    repoId: "parler-tts/parler-tts-mini-multilingual-v1.1",
    name: "Parler-TTS Mini Multilingual v1.1",
    author: "parler-tts",
    runtime: "parler_tts",
    description:
      "Controla tono, velocidad, emoción y acústica describiendo la voz en lenguaje natural. Incluye soporte para Español, Inglés, Francés y Portugués.",
    languages: ["es", "en", "fr", "pt", "de", "it", "nl", "pl"],
    license: "Apache-2.0",
    diskSizeGb: 2.4,
    minVramGb: 4,
    recVramGb: 6,
    minRamGb: 12,
    cpuSupported: true,
    speedRating: "medium",
    qualityRating: 4,
    voiceCloning: false,
    stylePromptSupport: true,
    gated: false,
    tags: ["multilingual", "spanish", "style-prompt", "apache-2.0"],
    defaultVoice: "Steven",
    voices: [
      { id: "Steven", name: "Steven (Claro · Narrativo)", language: "es", gender: "Male" },
      { id: "Olivia", name: "Olivia (Cálida · Editorial)", language: "es", gender: "Female" },
      { id: "Jon", name: "Jon (English · Studio)", language: "en", gender: "Male" },
      { id: "Lea", name: "Lea (Français · Douce)", language: "fr", gender: "Female" },
    ],
    requiredModules: ["torch", "transformers", "parler_tts"],
    runtimePreset: "parler_tts",
    pipInstallHint: "pip install parler-tts soundfile",
  },
  {
    repoId: "suno/bark-small",
    name: "Suno Bark Small (Expresivo + Risas)",
    author: "suno",
    runtime: "transformers_tts",
    description:
      "Modelo generativo capaz de producir habla expresiva, risas [laughter], suspiros [sighs] y pausas dramáticas en múltiples idiomas incluyendo Español.",
    languages: ["es", "en", "pt", "fr", "de", "it", "ja"],
    license: "MIT",
    diskSizeGb: 1.5,
    minVramGb: 3,
    recVramGb: 6,
    minRamGb: 8,
    cpuSupported: true,
    speedRating: "medium",
    qualityRating: 4,
    voiceCloning: false,
    stylePromptSupport: false,
    gated: false,
    tags: ["expressive", "non-verbal", "transformers", "multilingual", "spanish"],
    defaultVoice: "v2/es_speaker_6",
    voices: [
      { id: "v2/es_speaker_6", name: "ES Speaker 6 (Narrador)", language: "es", gender: "Male" },
      { id: "v2/es_speaker_8", name: "ES Speaker 8 (Femenina)", language: "es", gender: "Female" },
      { id: "v2/en_speaker_6", name: "EN Speaker 6 (Studio)", language: "en", gender: "Male" },
    ],
    requiredModules: ["torch", "transformers", "numpy"],
    runtimePreset: "transformers_tts",
    pipInstallHint: "pip install torch transformers huggingface-hub soundfile",
  },
  {
    repoId: "microsoft/speecht5_tts",
    name: "Microsoft SpeechT5 TTS",
    author: "microsoft",
    runtime: "transformers_tts",
    description:
      "Clásico modelo compacto de Microsoft (~580 MB) compatible nativamente con Transformers en CPU y GPU.",
    languages: ["en"],
    license: "MIT",
    diskSizeGb: 0.58,
    minVramGb: 0,
    recVramGb: 2,
    minRamGb: 6,
    cpuSupported: true,
    speedRating: "fast",
    qualityRating: 3,
    voiceCloning: false,
    stylePromptSupport: false,
    gated: false,
    tags: ["transformers", "cpu-ready", "mit", "english"],
    defaultVoice: "default",
    voices: [
      { id: "default", name: "SpeechT5 Default", language: "en", gender: "Neutral" },
      { id: "narrator", name: "SpeechT5 Narrator", language: "en", gender: "Male" },
      { id: "warm", name: "SpeechT5 Warm", language: "en", gender: "Female" },
    ],
    requiredModules: ["torch", "transformers", "numpy"],
    runtimePreset: "transformers_tts",
    pipInstallHint: "pip install torch transformers huggingface-hub sentencepiece soundfile",
  },
  {
    repoId: "nari-labs/Dia-1.6B-0626",
    name: "Dia 1.6B (Diálogos + Efectos Vocales)",
    author: "nari-labs",
    runtime: "transformers_tts",
    description:
      "Modelo de 1.6B especializado en diálogos realistas multi-hablante ([S1], [S2]) con risas, tos y pausas naturales. Recomendado para GPU ≥ 10 GB VRAM.",
    languages: ["en"],
    license: "Apache-2.0",
    diskSizeGb: 6.4,
    minVramGb: 8,
    recVramGb: 12,
    minRamGb: 16,
    cpuSupported: false,
    speedRating: "heavy",
    qualityRating: 5,
    voiceCloning: true,
    stylePromptSupport: true,
    gated: false,
    tags: ["dialogue", "non-verbal", "transformers", "studio-quality", "cuda"],
    defaultVoice: "S1",
    voices: [
      { id: "S1", name: "Speaker 1 ([S1])", language: "en", gender: "Neutral" },
      { id: "S2", name: "Speaker 2 ([S2])", language: "en", gender: "Neutral" },
    ],
    requiredModules: ["torch", "transformers", "numpy"],
    runtimePreset: "transformers_tts",
    pipInstallHint: "pip install torch transformers huggingface-hub soundfile",
  },
  {
    repoId: "sesame/csm-1b",
    name: "Sesame CSM-1B (Conversacional · Gated)",
    author: "sesame",
    runtime: "transformers_tts",
    description:
      "Modelo conversacional 1B de Sesame con prosodia ultra-natural. Requiere Token de Hugging Face y aceptar licencia en huggingface.co/sesame/csm-1b.",
    languages: ["en"],
    license: "Apache-2.0",
    diskSizeGb: 4.2,
    minVramGb: 6,
    recVramGb: 8,
    minRamGb: 16,
    cpuSupported: false,
    speedRating: "heavy",
    qualityRating: 5,
    voiceCloning: true,
    stylePromptSupport: false,
    gated: true,
    tags: ["gated", "conversational", "transformers", "cuda"],
    defaultVoice: "0",
    voices: [
      { id: "0", name: "Conversational Speaker 0", language: "en", gender: "Female" },
      { id: "1", name: "Conversational Speaker 1", language: "en", gender: "Male" },
    ],
    requiredModules: ["torch", "transformers", "numpy"],
    runtimePreset: "transformers_tts",
    pipInstallHint: "pip install torch transformers huggingface-hub soundfile",
  },
  {
    repoId: "canopylabs/orpheus-3b-0.1-ft",
    name: "Orpheus 3B Fine-Tuned (Cine · Gated)",
    author: "canopylabs",
    runtime: "transformers_tts",
    description:
      "Modelo de 3B parámetros con expresividad humana de nivel estudio (<laugh>, <sigh>, <chuckle>). Requiere GPU de 12–16 GB VRAM y Token de Hugging Face.",
    languages: ["en", "es", "fr", "de", "it", "pt"],
    license: "Apache-2.0",
    diskSizeGb: 6.8,
    minVramGb: 10,
    recVramGb: 14,
    minRamGb: 16,
    cpuSupported: false,
    speedRating: "heavy",
    qualityRating: 5,
    voiceCloning: false,
    stylePromptSupport: true,
    gated: true,
    tags: ["gated", "studio-quality", "expressive", "cuda", "3b"],
    defaultVoice: "tara",
    voices: [
      { id: "tara", name: "Tara (Expresiva · Natural)", language: "en", gender: "Female" },
      { id: "leo", name: "Leo (Cálido · Narrador)", language: "en", gender: "Male" },
      { id: "leah", name: "Leah (Editorial)", language: "en", gender: "Female" },
      { id: "zac", name: "Zac (Dinámico)", language: "en", gender: "Male" },
    ],
    requiredModules: ["torch", "transformers", "numpy"],
    runtimePreset: "transformers_tts",
    pipInstallHint: "pip install torch transformers huggingface-hub soundfile",
  },
];

export function sanitizeRepoId(raw: string): string {
  const clean = raw
    .trim()
    .replace(/^https?:\/\/(?:www\.)?huggingface\.co\//i, "")
    .replace(/\/(?:tree|blob|resolve)\/.*$/i, "")
    .replace(/^\/+|\/+$/g, "");
  if (!/^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._-]+$/.test(clean)) {
    throw Object.assign(
      new Error("ID de repositorio Hugging Face inválido. Usa el formato 'autor/modelo' (ej. facebook/mms-tts-spa)."),
      { statusCode: 400 },
    );
  }
  return clean;
}

export function repoIdToSlug(repoId: string): string {
  return repoId.replace(/\//g, "__").replace(/[^a-zA-Z0-9._-]/g, "_");
}

function inferRuntimeFromHfRepo(repoId: string, tags: string[], libraryName?: string): {
  runtime: HfTtsRuntimeFamily;
  requiredModules: (keyof TtsPythonModules)[];
  runtimePreset: RuntimeInstallPreset;
  pipInstallHint: string;
} {
  const lower = `${repoId} ${tags.join(" ")} ${libraryName ?? ""}`.toLowerCase();
  if (lower.includes("kokoro") && lower.includes("onnx")) {
    return {
      runtime: "kokoro_onnx",
      requiredModules: ["kokoro_onnx", "numpy"],
      runtimePreset: "kokoro",
      pipInstallHint: "pip install kokoro-onnx soundfile",
    };
  }
  if (lower.includes("piper") && lower.includes("onnx")) {
    return {
      runtime: "piper_onnx",
      requiredModules: ["piper"],
      runtimePreset: "piper",
      pipInstallHint: "pip install piper-tts",
    };
  }
  if (lower.includes("kitten-tts") || lower.includes("kittentts")) {
    return {
      runtime: "kitten_tts",
      requiredModules: ["kittentts", "numpy"],
      runtimePreset: "kitten_tts",
      pipInstallHint: "pip install kittentts soundfile",
    };
  }
  if (lower.includes("qwen3-tts") || lower.includes("qwen-tts")) {
    return {
      runtime: "qwen3_tts",
      requiredModules: ["torch", "qwen_tts"],
      runtimePreset: "qwen3_tts",
      pipInstallHint: "pip install qwen-tts soundfile",
    };
  }
  if (lower.includes("chatterbox")) {
    return {
      runtime: "chatterbox",
      requiredModules: ["torch", "chatterbox"],
      runtimePreset: "chatterbox",
      pipInstallHint: "pip install chatterbox-tts",
    };
  }
  if (lower.includes("parler-tts") || lower.includes("parler_tts")) {
    return {
      runtime: "parler_tts",
      requiredModules: ["torch", "transformers", "parler_tts"],
      runtimePreset: "parler_tts",
      pipInstallHint: "pip install parler-tts soundfile",
    };
  }
  if (lower.includes("f5-tts") || lower.includes("f5_tts") || lower.includes("f5-spanish")) {
    return {
      runtime: "f5_tts",
      requiredModules: ["torch", "f5_tts"],
      runtimePreset: "f5_tts",
      pipInstallHint: "pip install f5-tts",
    };
  }
  return {
    runtime: "transformers_tts",
    requiredModules: ["torch", "transformers", "numpy"],
    runtimePreset: "transformers_tts",
    pipInstallHint: "pip install torch transformers huggingface-hub soundfile",
  };
}

function estimateSizeAndVramFromHfModel(raw: {
  id: string;
  tags?: string[];
  safetensors?: { total?: number };
  siblings?: { rfilename: string; size?: number }[];
}): { diskSizeGb: number; minVramGb: number; recVramGb: number; minRamGb: number; cpuSupported: boolean } {
  const lower = raw.id.toLowerCase();
  const tags = (raw.tags ?? []).map((t) => t.toLowerCase());
  const isOnnx = lower.includes("onnx") || tags.includes("onnx");

  let diskSizeGb = 0;
  if (Array.isArray(raw.siblings) && raw.siblings.length > 0) {
    let totalBytes = 0;
    for (const s of raw.siblings) {
      if (typeof s.size === "number" && s.size > 0) {
        if (/\.(safetensors|onnx|bin|pt|pth|gguf)$/i.test(s.rfilename)) {
          totalBytes += s.size;
        }
      }
    }
    if (totalBytes > 0) {
      diskSizeGb = Number((totalBytes / 1024 ** 3).toFixed(2));
    }
  }

  let paramB = 0;
  if (raw.safetensors?.total && raw.safetensors.total > 0) {
    paramB = raw.safetensors.total / 1e9;
  } else {
    const bm = lower.match(/(\d+(?:\.\d+)?)b\b/);
    const mm = lower.match(/(\d+(?:\.\d+)?)m\b/);
    if (bm?.[1]) paramB = Number.parseFloat(bm[1]);
    else if (mm?.[1]) paramB = Number.parseFloat(mm[1]) / 1000;
  }

  if (diskSizeGb <= 0) {
    if (paramB > 0) {
      diskSizeGb = Number(Math.max(0.08, paramB * (isOnnx ? 1.1 : 2.1)).toFixed(2));
    } else if (isOnnx) {
      diskSizeGb = 0.25;
    } else {
      diskSizeGb = 1.2;
    }
  }

  if (isOnnx || diskSizeGb < 0.4) {
    return {
      diskSizeGb,
      minVramGb: 0,
      recVramGb: 0,
      minRamGb: 4,
      cpuSupported: true,
    };
  }

  const minVramGb = Number(Math.max(2, Math.ceil(diskSizeGb * 1.15)).toFixed(1));
  const recVramGb = Number(Math.max(minVramGb + 2, Math.ceil(diskSizeGb * 1.55)).toFixed(1));
  const minRamGb = Math.max(8, Math.ceil(diskSizeGb * 2 + 4));
  const cpuSupported = diskSizeGb <= 2.5;
  return { diskSizeGb, minVramGb, recVramGb, minRamGb, cpuSupported };
}

/**
 * Evaluates hardware (GPU VRAM, system RAM, disk space) & software (Python runtimes, HF Token)
 * compatibility for a TTS model — inspired by Urakatsu's hardware-rated Hugging Face Model Hub.
 */
export function evaluateModelCompatibility(
  spec: {
    diskSizeGb: number;
    minVramGb: number;
    recVramGb: number;
    minRamGb: number;
    cpuSupported: boolean;
    gated: boolean;
    runtime: HfTtsRuntimeFamily;
    requiredModules: (keyof TtsPythonModules)[];
  },
  hw: TtsHardwareProfile,
  hasHfToken: boolean,
  locale: SupportedLocale = "es",
): TtsModelCompatibility {
  const reasons: string[] = [];
  const missingPackages = spec.requiredModules.filter((m) => !hw.software.modules[m]);
  const needsHfToken = Boolean(spec.gated && !hasHfToken);

  const isOnnx = spec.runtime === "kokoro_onnx" || spec.runtime === "piper_onnx" || spec.runtime === "kitten_tts";
  const hasNvidia = hw.gpu.detected && hw.gpu.vendor === "nvidia" && hw.gpu.vramTotalGb > 0;
  const hasAmd = hw.gpu.detected && hw.gpu.vendor === "amd" && hw.gpu.vramTotalGb > 0;
  const hasIntel = hw.gpu.detected && hw.gpu.vendor === "intel" && hw.gpu.vramTotalGb > 0;
  const hasAmdRocm = hasAmd && Boolean(hw.gpu.rocmAvailable || hw.gpu.cudaAvailable);
  const hasAppleSilicon =
    hw.gpu.detected && hw.gpu.vendor === "apple" && (hw.gpu.mpsAvailable || !hw.software.modules.torch);
  const effectiveVram =
    hasNvidia || hasAmdRocm || hasAppleSilicon
      ? hw.gpu.vramTotalGb
      : hasAmd || (hasIntel && hw.gpu.xpuAvailable)
        ? hw.gpu.vramTotalGb
        : 0;

  let device: TtsModelCompatibility["device"] = "cpu";
  let status: CompatibilityStatus = "compatible";
  let score = 78;

  if (isOnnx) {
    device = "onnx_cpu";
    if (hw.ramTotalGb >= spec.minRamGb) {
      status = "optimal";
      score = 96;
      reasons.push(
        localizedCompatText(
          locale,
          `Motor ONNX ligero: corre rápido en CPU (${hw.cpuCores} hilos, ${hw.ramTotalGb} GB RAM) sin consumir VRAM.`,
          `Lightweight ONNX engine: runs fast on CPU (${hw.cpuCores} threads, ${hw.ramTotalGb} GB RAM) with zero VRAM usage.`,
          `Motor ONNX leve: roda rápido em CPU (${hw.cpuCores} threads, ${hw.ramTotalGb} GB RAM) sem consumir VRAM.`,
          `Moteur ONNX léger : rapide sur CPU (${hw.cpuCores} threads, ${hw.ramTotalGb} Go RAM) sans consommer de VRAM.`,
        ),
      );
    } else {
      status = "tight";
      score = 55;
      reasons.push(
        localizedCompatText(
          locale,
          `RAM ajustada (${hw.ramTotalGb} GB detectados vs ${spec.minRamGb} GB recomendados).`,
          `Tight RAM (${hw.ramTotalGb} GB detected vs ${spec.minRamGb} GB recommended).`,
          `RAM justa (${hw.ramTotalGb} GB detectados vs ${spec.minRamGb} GB recomendados).`,
          `RAM juste (${hw.ramTotalGb} Go détectés contre ${spec.minRamGb} Go recommandés).`,
        ),
      );
    }
  } else if (spec.minVramGb <= 0) {
    if ((hasNvidia && hw.gpu.cudaAvailable) || hasAmdRocm) {
      device = "cuda";
      status = "optimal";
      score = 95;
      reasons.push(
        localizedCompatText(
          locale,
          `Acelerado en GPU ${hw.gpu.name} (${hw.gpu.vramTotalGb} GB VRAM${hasAmdRocm ? " · ROCm" : ""}).`,
          `Accelerated on GPU ${hw.gpu.name} (${hw.gpu.vramTotalGb} GB VRAM${hasAmdRocm ? " · ROCm" : ""}).`,
          `Acelerado na GPU ${hw.gpu.name} (${hw.gpu.vramTotalGb} GB VRAM${hasAmdRocm ? " · ROCm" : ""}).`,
          `Accéléré sur GPU ${hw.gpu.name} (${hw.gpu.vramTotalGb} Go VRAM${hasAmdRocm ? " · ROCm" : ""}).`,
        ),
      );
    } else if (hasAppleSilicon && hw.gpu.mpsAvailable) {
      device = "mps";
      status = "optimal";
      score = 92;
      reasons.push(
        localizedCompatText(
          locale,
          `Acelerado en Apple Silicon (${hw.gpu.vramTotalGb} GB memoria unificada).`,
          `Accelerated on Apple Silicon (${hw.gpu.vramTotalGb} GB unified memory).`,
          `Acelerado no Apple Silicon (${hw.gpu.vramTotalGb} GB de memória unificada).`,
          `Accéléré sur Apple Silicon (${hw.gpu.vramTotalGb} Go de mémoire unifiée).`,
        ),
      );
    } else {
      device = "cpu";
      status = hw.ramTotalGb >= spec.minRamGb ? "compatible" : "tight";
      score = hw.ramTotalGb >= spec.minRamGb ? 76 : 52;
      reasons.push(
        localizedCompatText(
          locale,
          `Ejecutable en CPU (${hw.cpuCores} hilos · ${hw.ramTotalGb} GB RAM).`,
          `Runnable on CPU (${hw.cpuCores} threads · ${hw.ramTotalGb} GB RAM).`,
          `Executável em CPU (${hw.cpuCores} threads · ${hw.ramTotalGb} GB RAM).`,
          `Exécutable sur CPU (${hw.cpuCores} threads · ${hw.ramTotalGb} Go RAM).`,
        ),
      );
    }
  } else {
    // GPU-focused neural TTS model
    const applyCpuTorchWarning = () => {
      if (hasNvidia && !hw.gpu.cudaAvailable && hw.software.modules.torch) {
        device = "cpu";
        status = "tight";
        score = Math.min(score, 62);
        reasons.push(
          localizedCompatText(
            locale,
            "PyTorch está instalado sin soporte CUDA (instala PyTorch con CUDA para aprovechar tu GPU NVIDIA).",
            "PyTorch is installed without CUDA support (install CUDA-enabled PyTorch to use your NVIDIA GPU).",
            "PyTorch está instalado sem suporte CUDA (instale PyTorch com CUDA para usar sua GPU NVIDIA).",
            "PyTorch est installé sans support CUDA (installez PyTorch avec CUDA pour utiliser votre GPU NVIDIA).",
          ),
        );
      } else if (hasAmd && !hasAmdRocm) {
        device = "cpu";
        status = "tight";
        score = Math.min(score, 58);
        reasons.push(
          localizedCompatText(
            locale,
            "GPU AMD detectada sin PyTorch ROCm activo: usará CPU salvo que instales PyTorch con ROCm.",
            "AMD GPU detected without active ROCm PyTorch: will run on CPU unless ROCm-enabled PyTorch is installed.",
            "GPU AMD detectada sem PyTorch ROCm ativo: usará CPU a menos que instale PyTorch com ROCm.",
            "GPU AMD détecté sans PyTorch ROCm actif : utilisera le CPU sauf si PyTorch avec ROCm est installé.",
          ),
        );
      } else if (hasAppleSilicon && !hw.gpu.mpsAvailable && hw.software.modules.torch) {
        device = "cpu";
        status = "tight";
        score = Math.min(score, 62);
        reasons.push(
          localizedCompatText(
            locale,
            "PyTorch está instalado sin soporte Apple MPS; correrá en CPU hasta actualizar PyTorch.",
            "PyTorch is installed without Apple MPS support; will run on CPU until PyTorch is updated.",
            "PyTorch está instalado sem suporte Apple MPS; rodará em CPU até atualizar o PyTorch.",
            "PyTorch est installé sans support Apple MPS ; tournera sur CPU jusqu'à mise à jour.",
          ),
        );
      }
    };

    if (effectiveVram >= spec.recVramGb) {
      device = hasAppleSilicon ? "mps" : "cuda";
      status = "optimal";
      score = 95;
      reasons.push(
        localizedCompatText(
          locale,
          `Tu ${hw.gpu.name} (${effectiveVram} GB VRAM) supera holgadamente los ${spec.recVramGb} GB recomendados.`,
          `Your ${hw.gpu.name} (${effectiveVram} GB VRAM) comfortably exceeds the ${spec.recVramGb} GB recommended.`,
          `Sua ${hw.gpu.name} (${effectiveVram} GB VRAM) supera com folga os ${spec.recVramGb} GB recomendados.`,
          `Votre ${hw.gpu.name} (${effectiveVram} Go VRAM) dépasse largement les ${spec.recVramGb} Go recommandés.`,
        ),
      );
      applyCpuTorchWarning();
    } else if (effectiveVram >= spec.minVramGb) {
      device = hasAppleSilicon ? "mps" : "cuda";
      status = "compatible";
      score = 78;
      reasons.push(
        localizedCompatText(
          locale,
          `Compatible con tu ${hw.gpu.name} (${effectiveVram} GB VRAM ≥ mínimo ${spec.minVramGb} GB; ideal ${spec.recVramGb} GB).`,
          `Compatible with your ${hw.gpu.name} (${effectiveVram} GB VRAM ≥ min ${spec.minVramGb} GB; ideal ${spec.recVramGb} GB).`,
          `Compatível com sua ${hw.gpu.name} (${effectiveVram} GB VRAM ≥ mínimo ${spec.minVramGb} GB; ideal ${spec.recVramGb} GB).`,
          `Compatible avec votre ${hw.gpu.name} (${effectiveVram} Go VRAM ≥ min ${spec.minVramGb} Go ; idéal ${spec.recVramGb} Go).`,
        ),
      );
      applyCpuTorchWarning();
    } else if (spec.cpuSupported && hw.ramTotalGb >= spec.minRamGb) {
      device = "cpu";
      status = "tight";
      score = 50;
      reasons.push(
        effectiveVram > 0
          ? localizedCompatText(
              locale,
              `VRAM insuficiente (${effectiveVram} GB vs ${spec.minVramGb} GB mín.); correrá lento en CPU (${hw.ramTotalGb} GB RAM).`,
              `Insufficient VRAM (${effectiveVram} GB vs ${spec.minVramGb} GB min); will run slowly on CPU (${hw.ramTotalGb} GB RAM).`,
              `VRAM insuficiente (${effectiveVram} GB vs ${spec.minVramGb} GB mín.); rodará lento na CPU (${hw.ramTotalGb} GB RAM).`,
              `VRAM insuffisante (${effectiveVram} Go vs ${spec.minVramGb} Go min) ; tournera lentement sur CPU (${hw.ramTotalGb} Go RAM).`,
            )
          : localizedCompatText(
              locale,
              `Sin GPU dedicada suficiente (${spec.minVramGb} GB VRAM mín.); correrá en CPU más lento.`,
              `No sufficient dedicated GPU (${spec.minVramGb} GB VRAM min); will run slower on CPU.`,
              `Sem GPU dedicada suficiente (${spec.minVramGb} GB VRAM mín.); rodará mais lento na CPU.`,
              `Pas de GPU dédié suffisant (${spec.minVramGb} Go VRAM min) ; exécution plus lente sur CPU.`,
            ),
      );
    } else {
      device = "cpu";
      status = "incompatible";
      score = 20;
      reasons.push(
        localizedCompatText(
          locale,
          `Requiere al menos ${spec.minVramGb} GB de VRAM (detectado: ${effectiveVram > 0 ? `${effectiveVram} GB` : "sin GPU compatible"}).`,
          `Requires at least ${spec.minVramGb} GB VRAM (detected: ${effectiveVram > 0 ? `${effectiveVram} GB` : "no compatible GPU"}).`,
          `Requer pelo menos ${spec.minVramGb} GB de VRAM (detectado: ${effectiveVram > 0 ? `${effectiveVram} GB` : "sem GPU compatível"}).`,
          `Nécessite au moins ${spec.minVramGb} Go de VRAM (détecté : ${effectiveVram > 0 ? `${effectiveVram} Go` : "aucun GPU compatible"}).`,
        ),
      );
    }
  }

  if (hw.diskFreeGb !== null && hw.diskFreeGb < spec.diskSizeGb + 1.0) {
    status = "incompatible";
    score = Math.min(score, 18);
    reasons.push(
      localizedCompatText(
        locale,
        `Espacio libre en disco insuficiente (${hw.diskFreeGb} GB libres vs ~${spec.diskSizeGb} GB necesarios).`,
        `Insufficient free disk space (${hw.diskFreeGb} GB free vs ~${spec.diskSizeGb} GB needed).`,
        `Espaço livre em disco insuficiente (${hw.diskFreeGb} GB livres vs ~${spec.diskSizeGb} GB necessários).`,
        `Espace disque libre insuffisant (${hw.diskFreeGb} Go libres contre ~${spec.diskSizeGb} Go requis).`,
      ),
    );
  }

  if (needsHfToken) {
    score = Math.max(25, score - 18);
    reasons.push(
      localizedCompatText(
        locale,
        "Modelo Gated en Hugging Face: configura tu HF Token (hf_...) y acepta la licencia en el repositorio.",
        "Gated model on Hugging Face: configure your HF Token (hf_...) and accept the license on the repository.",
        "Modelo Gated no Hugging Face: configure seu HF Token (hf_...) e aceite a licença no repositório.",
        "Modèle Gated sur Hugging Face : configurez votre jeton HF (hf_...) et acceptez la licence sur le dépôt.",
      ),
    );
  }

  if (missingPackages.length > 0) {
    score = Math.max(30, score - 12);
    reasons.push(
      localizedCompatText(
        locale,
        `Falta runtime Python: ${missingPackages.join(", ")} (instalable en 1 clic).`,
        `Missing Python runtime: ${missingPackages.join(", ")} (1-click installable).`,
        `Runtime Python ausente: ${missingPackages.join(", ")} (instalável em 1 clique).`,
        `Runtime Python manquant : ${missingPackages.join(", ")} (installable en 1 clic).`,
      ),
    );
  }

  if (!hw.software.pythonAvailable) {
    status = "incompatible";
    score = Math.min(score, 15);
    reasons.push(
      localizedCompatText(
        locale,
        "Python no detectado en el sistema.",
        "Python not detected on this system.",
        "Python não detectado no sistema.",
        "Python non détecté sur ce système.",
      ),
    );
  }

  return {
    status,
    score: Math.max(0, Math.min(100, Math.round(score))),
    device,
    missingPackages,
    needsHfToken,
    reasons,
  };
}

async function probeNvidiaGpu(): Promise<{ name: string; totalGb: number; freeGb: number } | null> {
  const bins = process.platform === "win32" ? ["nvidia-smi.exe", "nvidia-smi"] : ["nvidia-smi", "nvidia-smi.exe"];
  const env = buildEnrichedChildEnv();
  for (const bin of bins) {
    try {
      const { stdout } = await execFileAsync(
        bin,
        ["--query-gpu=name,memory.total,memory.free", "--format=csv,noheader,nounits"],
        { timeout: 4_000, windowsHide: true, env },
      );
      const firstLine = stdout
        .split(/\r?\n/)
        .map((l) => l.trim())
        .find((l) => l.includes(","));
      if (!firstLine) continue;
      const parts = firstLine.split(",").map((s) => s.trim());
      const name = parts[0] || "NVIDIA GPU";
      const totalMb = Number.parseFloat(parts[1] || "0");
      const freeMb = Number.parseFloat(parts[2] || "0");
      if (Number.isFinite(totalMb) && totalMb > 0) {
        return {
          name,
          totalGb: Number((totalMb / 1024).toFixed(1)),
          freeGb: Number((Math.max(0, freeMb) / 1024).toFixed(1)),
        };
      }
    } catch {
      // try next
    }
  }
  return null;
}

async function probeDiskFreeGb(dirPath: string): Promise<number | null> {
  const resolved = path.resolve(dirPath);
  try {
    await fs.mkdir(resolved, { recursive: true }).catch(() => {});
  } catch {
    // Ignore mkdir failure if parent exists
  }

  // 1. Native Node 18.15+ / 22+ / 24+ cross-platform statfs (Windows, macOS, Linux)
  try {
    if (typeof fs.statfs === "function") {
      const st = await fs.statfs(resolved);
      const freeBytes = Number(st.bavail) * Number(st.bsize);
      if (Number.isFinite(freeBytes) && freeBytes >= 0) {
        return Number((freeBytes / 1024 ** 3).toFixed(1));
      }
    }
  } catch {
    // Fall through to sync / OS fallback
  }

  try {
    if (typeof fsSync.statfsSync === "function") {
      const st = fsSync.statfsSync(resolved);
      const freeBytes = Number(st.bavail) * Number(st.bsize);
      if (Number.isFinite(freeBytes) && freeBytes >= 0) {
        return Number((freeBytes / 1024 ** 3).toFixed(1));
      }
    }
  } catch {
    // Fall through to OS command fallback
  }

  // 2. Fallback for virtual/network mounts where statfs is unsupported
  try {
    if (process.platform === "win32") {
      const driveMatch = resolved.match(/^([a-zA-Z]):/);
      const driveLetter = driveMatch?.[1];
      if (driveLetter) {
        const { stdout } = await execFileAsync(
          "powershell.exe",
          ["-NoProfile", "-Command", `(Get-PSDrive -Name '${driveLetter}').Free`],
          { timeout: 4_000, windowsHide: true },
        );
        const bytes = Number.parseFloat(stdout.trim());
        if (Number.isFinite(bytes) && bytes >= 0) {
          return Number((bytes / 1024 ** 3).toFixed(1));
        }
      }
    } else {
      const { stdout } = await execFileAsync("df", ["-kP", resolved], { timeout: 4_000 });
      const lines = stdout.trim().split(/\r?\n/);
      const last = lines[lines.length - 1] ?? "";
      const cols = last.trim().split(/\s+/);
      const availKb = Number.parseFloat(cols[3] ?? "");
      if (Number.isFinite(availKb) && availKb >= 0) {
        return Number(((availKb * 1024) / 1024 ** 3).toFixed(1));
      }
    }
  } catch {
    // Ignore
  }
  return null;
}

function inferGpuVendorFromName(name: string): TtsHardwareProfile["gpu"]["vendor"] {
  if (/nvidia|geforce|rtx|gtx|quadro|tesla/i.test(name)) return "nvidia";
  if (/\bamd\b|radeon|firepro|instinct/i.test(name)) return "amd";
  if (/intel|arc\b|iris|uhd graphics/i.test(name)) return "intel";
  if (/apple/i.test(name)) return "apple";
  return "unknown";
}

async function probeOsDiscreteGpu(): Promise<{
  vendor: TtsHardwareProfile["gpu"]["vendor"];
  name: string;
  totalGb: number;
  freeGb: number;
} | null> {
  const env = buildEnrichedChildEnv();

  if (process.platform === "linux") {
    try {
      const entries = await fs.readdir("/sys/class/drm");
      const cards = entries.filter((e) => /^card\d+$/.test(e)).sort();
      let best: { vendor: TtsHardwareProfile["gpu"]["vendor"]; name: string; totalGb: number; freeGb: number } | null = null;
      for (const card of cards) {
        const devDir = `/sys/class/drm/${card}/device`;
        const vendorHex = (await fs.readFile(`${devDir}/vendor`, "utf8").catch(() => "")).trim().toLowerCase();
        const vendor: TtsHardwareProfile["gpu"]["vendor"] =
          vendorHex === "0x1002" ? "amd" : vendorHex === "0x10de" ? "nvidia" : vendorHex === "0x8086" ? "intel" : "unknown";
        if (vendor === "unknown") continue;
        const totalBytes = Number.parseFloat(
          (await fs.readFile(`${devDir}/mem_info_vram_total`, "utf8").catch(() => "0")).trim(),
        );
        const usedBytes = Number.parseFloat(
          (await fs.readFile(`${devDir}/mem_info_vram_used`, "utf8").catch(() => "0")).trim(),
        );
        const totalGb = Number.isFinite(totalBytes) && totalBytes > 0 ? Number((totalBytes / 1024 ** 3).toFixed(1)) : 0;
        const freeGb =
          totalGb > 0 && Number.isFinite(usedBytes)
            ? Number((Math.max(0, totalBytes - usedBytes) / 1024 ** 3).toFixed(1))
            : totalGb;
        const fallbackName = vendor === "amd" ? "AMD Radeon GPU" : vendor === "intel" ? "Intel GPU" : "NVIDIA GPU";
        if (!best || totalGb > best.totalGb) {
          best = { vendor, name: fallbackName, totalGb, freeGb };
        }
      }
      if (best) {
        try {
          const { stdout } = await execFileAsync("lspci", ["-nn"], { timeout: 2_500, env });
          const line = stdout
            .split(/\r?\n/)
            .find((l) => /(vga compatible controller|3d controller|display controller)/i.test(l) && inferGpuVendorFromName(l) === best!.vendor);
          if (line) {
            const label = line.replace(/^[^:]+:\s*[^:]+:\s*/, "").replace(/\s*\[[0-9a-f]{4}:[0-9a-f]{4}\].*$/i, "").trim();
            if (label) best.name = label;
          }
        } catch {
          // lspci optional
        }
        return best;
      }
    } catch {
      // Ignore non-sysfs systems
    }
    return null;
  }

  if (process.platform === "win32") {
    try {
      // Combine Win32_VideoController with 64-bit registry qwMemorySize (AdapterRAM overflows uint32 at 4 GiB)
      const psScript = [
        "$regMap = @{}",
        "Get-ItemProperty -Path 'HKLM:\\SYSTEM\\ControlSet001\\Control\\Class\\{4d36e968-e325-11ce-bfc1-08002be10318}\\0*' -ErrorAction SilentlyContinue | ForEach-Object {",
        "  $desc = $_.DriverDesc; $qw = $_.'HardwareInformation.qwMemorySize'",
        "  if ($desc -and (($qw -is [uint64]) -or ($qw -is [int64] -and $qw -gt 0))) { $regMap[$desc.Trim()] = [double]$qw }",
        "}",
        "$gpus = Get-CimInstance Win32_VideoController -ErrorAction SilentlyContinue | ForEach-Object {",
        "  $n = ($_.Name | Out-String).Trim()",
        "  $bytes = if ($regMap.ContainsKey($n)) { $regMap[$n] } elseif ($_.AdapterRAM) { [double]$_.AdapterRAM } else { 0 }",
        "  [PSCustomObject]@{ name = $n; bytes = $bytes }",
        "}",
        "$gpus | ConvertTo-Json -Compress",
      ].join("; ");
      const { stdout } = await execFileAsync(
        "powershell.exe",
        ["-NoProfile", "-NonInteractive", "-Command", psScript],
        { timeout: 5_000, windowsHide: true },
      );
      const trimmed = stdout.trim();
      if (!trimmed) return null;
      const raw = JSON.parse(trimmed) as { name?: string; bytes?: number } | Array<{ name?: string; bytes?: number }>;
      const list = Array.isArray(raw) ? raw : [raw];
      const candidates = list
        .map((item) => {
          const name = String(item?.name ?? "").trim();
          const bytes = Number(item?.bytes ?? 0);
          const vendor = inferGpuVendorFromName(name);
          const totalGb = Number.isFinite(bytes) && bytes > 0 ? Number((bytes / 1024 ** 3).toFixed(1)) : 0;
          return { vendor, name, totalGb, freeGb: totalGb };
        })
        .filter((g) => g.name && !/microsoft basic display|remote display|parsec|virtual/i.test(g.name) && g.vendor !== "unknown");
      if (candidates.length > 0) {
        // Prefer discrete NVIDIA/AMD over integrated Intel when VRAM ties
        const rank = (v: TtsHardwareProfile["gpu"]["vendor"]) => (v === "nvidia" ? 3 : v === "amd" ? 2 : v === "intel" ? 1 : 0);
        candidates.sort((a, b) => (b.totalGb !== a.totalGb ? b.totalGb - a.totalGb : rank(b.vendor) - rank(a.vendor)));
        return candidates[0]!;
      }
    } catch {
      // Ignore PowerShell/CIM failure
    }
    return null;
  }

  if (process.platform === "darwin" && process.arch !== "arm64") {
    try {
      const { stdout } = await execFileAsync("system_profiler", ["SPDisplaysDataType", "-json"], {
        timeout: 4_000,
        env,
      });
      const parsed = JSON.parse(stdout) as { SPDisplaysDataType?: Array<Record<string, unknown>> };
      const displays = parsed.SPDisplaysDataType ?? [];
      let best: { vendor: TtsHardwareProfile["gpu"]["vendor"]; name: string; totalGb: number; freeGb: number } | null = null;
      for (const d of displays) {
        const name = String(d.sppci_model ?? d._name ?? "").trim();
        if (!name) continue;
        const vendor = inferGpuVendorFromName(name);
        const vramStr = String(d.spdisplays_vram ?? d.spdisplays_vram_shared ?? "");
        const m = vramStr.match(/([\d.]+)\s*(gb|mb)/i);
        const totalGb = m
          ? Number((m[2]!.toLowerCase() === "gb" ? Number(m[1]) : Number(m[1]) / 1024).toFixed(1))
          : 0;
        if (!best || totalGb > best.totalGb) {
          best = { vendor, name, totalGb, freeGb: totalGb };
        }
      }
      return best;
    } catch {
      // Ignore
    }
  }
  return null;
}

export async function detectTtsHardwareProfile(opts: {
  modelsDir: string;
  pythonCheck: {
    pythonAvailable: boolean;
    pythonVersion: string | null;
    torchVersion: string | null;
    cudaAvailable: boolean;
    rocmAvailable?: boolean;
    hipVersion?: string | null;
    xpuAvailable?: boolean;
    cudaDeviceName: string | null;
    cudaVramGb: number | null;
    mpsAvailable: boolean;
    modules: TtsPythonModules;
  };
}): Promise<TtsHardwareProfile> {
  const env = buildEnrichedChildEnv();
  const [nvidia, diskFreeGb, ffmpegOk, espeakOk] = await Promise.all([
    probeNvidiaGpu(),
    probeDiskFreeGb(opts.modelsDir),
    execFileAsync("ffmpeg", ["-version"], { timeout: 4_000, windowsHide: true, env })
      .then(() => true)
      .catch(() => false),
    execFileAsync(process.platform === "win32" ? "espeak-ng.exe" : "espeak-ng", ["--version"], {
      timeout: 3_000,
      windowsHide: true,
      env,
    })
      .then(() => true)
      .catch(async () => {
        if (process.platform === "win32") {
          try {
            await fs.access("C:\\Program Files\\eSpeak NG\\espeak-ng.exe");
            return true;
          } catch {
            return false;
          }
        }
        return false;
      }),
  ]);
  const osGpu = !nvidia && !(process.platform === "darwin" && process.arch === "arm64")
    ? await probeOsDiscreteGpu()
    : null;

  const cpus = os.cpus();
  const cpuModel = cpus[0]?.model?.trim() || "CPU";
  const ramTotalGb = Number((os.totalmem() / 1024 ** 3).toFixed(1));
  const ramFreeGb = Number((os.freemem() / 1024 ** 3).toFixed(1));

  const isRocm = Boolean(opts.pythonCheck.rocmAvailable);
  const isXpu = Boolean(opts.pythonCheck.xpuAvailable);

  let gpu: TtsHardwareProfile["gpu"] = {
    detected: false,
    vendor: "unknown",
    name: "Sin GPU dedicada detectada (Modo CPU)",
    vramTotalGb: 0,
    vramFreeGb: 0,
    cudaAvailable: false,
    rocmAvailable: false,
    xpuAvailable: false,
    mpsAvailable: false,
  };

  if (nvidia) {
    gpu = {
      detected: true,
      vendor: "nvidia",
      name: nvidia.name,
      vramTotalGb: nvidia.totalGb,
      vramFreeGb: nvidia.freeGb,
      cudaAvailable: opts.pythonCheck.cudaAvailable && !isRocm,
      rocmAvailable: false,
      xpuAvailable: false,
      mpsAvailable: false,
    };
  } else if (opts.pythonCheck.cudaAvailable && opts.pythonCheck.cudaDeviceName) {
    const inferredVendor = isRocm ? "amd" : inferGpuVendorFromName(opts.pythonCheck.cudaDeviceName);
    gpu = {
      detected: true,
      vendor: inferredVendor === "unknown" ? "nvidia" : inferredVendor,
      name: opts.pythonCheck.cudaDeviceName,
      vramTotalGb: opts.pythonCheck.cudaVramGb ?? osGpu?.totalGb ?? 8,
      vramFreeGb: opts.pythonCheck.cudaVramGb ?? osGpu?.freeGb ?? 6,
      cudaAvailable: !isRocm,
      rocmAvailable: isRocm,
      xpuAvailable: false,
      mpsAvailable: false,
    };
  } else if (process.platform === "darwin" && process.arch === "arm64") {
    const unifiedBudget = Number((ramTotalGb * 0.7).toFixed(1));
    gpu = {
      detected: true,
      vendor: "apple",
      name: "Apple Silicon (Unified Memory / MPS)",
      vramTotalGb: unifiedBudget,
      vramFreeGb: Number((ramFreeGb * 0.7).toFixed(1)),
      cudaAvailable: false,
      rocmAvailable: false,
      xpuAvailable: false,
      mpsAvailable: opts.pythonCheck.mpsAvailable,
    };
  } else if (osGpu) {
    gpu = {
      detected: true,
      vendor: osGpu.vendor,
      name: osGpu.name,
      vramTotalGb: osGpu.totalGb,
      vramFreeGb: osGpu.freeGb,
      cudaAvailable: false,
      rocmAvailable: osGpu.vendor === "amd" && isRocm,
      xpuAvailable: osGpu.vendor === "intel" && isXpu,
      mpsAvailable: false,
    };
  } else if (isXpu && opts.pythonCheck.cudaDeviceName) {
    gpu = {
      detected: true,
      vendor: "intel",
      name: opts.pythonCheck.cudaDeviceName,
      vramTotalGb: opts.pythonCheck.cudaVramGb ?? 0,
      vramFreeGb: opts.pythonCheck.cudaVramGb ?? 0,
      cudaAvailable: false,
      rocmAvailable: false,
      xpuAvailable: true,
      mpsAvailable: false,
    };
  }

  return {
    platform: `${os.platform()} ${os.release()}`,
    arch: os.arch(),
    cpuModel,
    cpuCores: cpus.length,
    ramTotalGb,
    ramFreeGb,
    diskFreeGb,
    gpu,
    software: {
      pythonAvailable: opts.pythonCheck.pythonAvailable,
      pythonVersion: opts.pythonCheck.pythonVersion,
      torchVersion: opts.pythonCheck.torchVersion,
      ffmpegAvailable: ffmpegOk,
      espeakAvailable: espeakOk,
      modules: opts.pythonCheck.modules,
    },
  };
}

export async function verifyHuggingFaceToken(token?: string): Promise<HfAccountInfo> {
  const clean = token?.trim();
  if (!clean) {
    return {
      hasToken: false,
      authenticated: false,
      username: null,
      fullname: null,
      plan: null,
    };
  }
  try {
    const res = await fetch(`${HF_API_BASE}/whoami-v2`, {
      headers: {
        Authorization: `Bearer ${clean}`,
        "User-Agent": "StoriaStudio/0.3 (TTS Model Hub)",
      },
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      return {
        hasToken: true,
        authenticated: false,
        username: null,
        fullname: null,
        plan: null,
        error:
          res.status === 401
            ? "Token de Hugging Face inválido o revocado. Genera un token Read en huggingface.co/settings/tokens."
            : `Hugging Face respondió HTTP ${res.status}`,
      };
    }
    const data = (await res.json()) as {
      name?: string;
      fullname?: string;
      isPro?: boolean;
      type?: string;
    };
    return {
      hasToken: true,
      authenticated: true,
      username: data.name ?? null,
      fullname: data.fullname ?? data.name ?? null,
      plan: data.isPro ? "PRO" : "Free",
    };
  } catch (err) {
    return {
      hasToken: true,
      authenticated: false,
      username: null,
      fullname: null,
      plan: null,
      error: redactSecrets(err instanceof Error ? err.message : String(err), [clean]),
    };
  }
}

export async function listInstalledHfModels(modelsDir: string): Promise<InstalledHfModelManifest[]> {
  const hfRoot = path.join(modelsDir, "huggingface");
  const out: InstalledHfModelManifest[] = [];
  try {
    const entries = await fs.readdir(hfRoot, { withFileTypes: true });
    for (const ent of entries) {
      if (!ent.isDirectory()) continue;
      const dirPath = path.join(hfRoot, ent.name);
      const manifestPath = path.join(dirPath, "storia-model.json");
      try {
        const raw = await fs.readFile(manifestPath, "utf8");
        const parsed = JSON.parse(raw) as Partial<InstalledHfModelManifest>;
        if (!parsed.repoId) continue;
        out.push({
          repoId: parsed.repoId,
          slug: ent.name,
          name: parsed.name ?? parsed.repoId,
          runtime: parsed.runtime ?? "transformers_tts",
          installedAt: parsed.installedAt ?? new Date().toISOString(),
          totalBytes: typeof parsed.totalBytes === "number" ? parsed.totalBytes : 0,
          files: Array.isArray(parsed.files) ? parsed.files : [],
          languages: Array.isArray(parsed.languages) && parsed.languages.length > 0 ? parsed.languages : ["multi"],
          defaultVoice: parsed.defaultVoice ?? "default",
          voices:
            Array.isArray(parsed.voices) && parsed.voices.length > 0
              ? parsed.voices
              : [{ id: "default", name: `${parsed.name ?? parsed.repoId} (Local)`, language: "multi" }],
          dirPath,
        });
      } catch {
        // Ignore incomplete/non-manifest folder
      }
    }
  } catch {
    // Directory doesn't exist yet
  }
  out.sort((a, b) => b.installedAt.localeCompare(a.installedAt));
  return out;
}

export async function uninstallHfModel(
  modelsDir: string,
  repoId: string,
): Promise<{ uninstalled: boolean; repoId: string }> {
  const safeRepo = sanitizeRepoId(repoId);
  const slug = repoIdToSlug(safeRepo);
  const hfRoot = path.resolve(modelsDir, "huggingface");
  const targetDir = path.resolve(hfRoot, slug);
  if (!targetDir.startsWith(hfRoot + path.sep)) {
    throw Object.assign(new Error("Ruta de modelo inválida"), { statusCode: 400 });
  }
  await fs.rm(targetDir, { recursive: true, force: true });
  return { uninstalled: true, repoId: safeRepo };
}

export function buildCuratedHubEntries(
  hw: TtsHardwareProfile,
  installed: InstalledHfModelManifest[],
  hasHfToken: boolean,
  locale: SupportedLocale = "es",
): TtsHubModelEntry[] {
  const installedMap = new Map(installed.map((m) => [m.repoId.toLowerCase(), m]));
  return CURATED_HF_TTS_MODELS.map((spec) => {
    const inst = installedMap.get(spec.repoId.toLowerCase());
    const compatibility = evaluateModelCompatibility(spec, hw, hasHfToken, locale);
    return {
      repoId: spec.repoId,
      name: spec.name,
      author: spec.author,
      runtime: spec.runtime,
      description: localizedCuratedDescription(spec.repoId, spec.description, locale),
      languages: spec.languages,
      license: spec.license,
      diskSizeGb: spec.diskSizeGb,
      minVramGb: spec.minVramGb,
      recVramGb: spec.recVramGb,
      minRamGb: spec.minRamGb,
      cpuSupported: spec.cpuSupported,
      speedRating: spec.speedRating,
      qualityRating: spec.qualityRating,
      voiceCloning: spec.voiceCloning,
      stylePromptSupport: spec.stylePromptSupport,
      gated: spec.gated,
      curated: true,
      recommended: Boolean(spec.recommended),
      tags: spec.tags,
      defaultVoice: spec.defaultVoice,
      voices: spec.voices,
      runtimePreset: spec.runtimePreset,
      pipInstallHint: spec.pipInstallHint,
      hfUrl: `${HF_ORIGIN}/${spec.repoId}`,
      installed: Boolean(inst),
      installedPath: inst?.dirPath ?? null,
      installedBytes: inst?.totalBytes ?? 0,
      compatibility,
    };
  });
}

interface HfApiModelItem {
  id?: string;
  modelId?: string;
  author?: string;
  downloads?: number;
  likes?: number;
  gated?: boolean | string;
  tags?: string[];
  library_name?: string;
  pipeline_tag?: string;
  safetensors?: { total?: number };
  siblings?: { rfilename: string; size?: number }[];
  cardData?: {
    license?: string | string[];
    language?: string | string[];
  };
}

function hfItemToHubEntry(
  item: HfApiModelItem,
  hw: TtsHardwareProfile,
  installedMap: Map<string, InstalledHfModelManifest>,
  hasHfToken: boolean,
  locale: SupportedLocale = "es",
): TtsHubModelEntry | null {
  const repoId = (item.id || item.modelId || "").trim();
  if (!repoId || !repoId.includes("/")) return null;

  const curated = CURATED_HF_TTS_MODELS.find((c) => c.repoId.toLowerCase() === repoId.toLowerCase());
  const inst = installedMap.get(repoId.toLowerCase());
  if (curated) {
    const compatibility = evaluateModelCompatibility(curated, hw, hasHfToken, locale);
    return {
      ...curated,
      description: localizedCuratedDescription(curated.repoId, curated.description, locale),
      curated: true,
      recommended: Boolean(curated.recommended),
      downloads: item.downloads,
      likes: item.likes,
      gated: Boolean(item.gated || curated.gated),
      hfUrl: `${HF_ORIGIN}/${curated.repoId}`,
      installed: Boolean(inst),
      installedPath: inst?.dirPath ?? null,
      installedBytes: inst?.totalBytes ?? 0,
      compatibility,
    };
  }

  const tags = Array.isArray(item.tags) ? item.tags : [];
  const rt = inferRuntimeFromHfRepo(repoId, tags, item.library_name);
  const sizing = estimateSizeAndVramFromHfModel({
    id: repoId,
    tags,
    safetensors: item.safetensors,
    siblings: item.siblings,
  });
  const gated = Boolean(item.gated && item.gated !== "false");

  const langTags = tags.filter((t) => /^[a-z]{2}(?:-[a-z]{2})?$/i.test(t) && !["pt", "tf"].includes(t.toLowerCase()));
  const cardLangs = Array.isArray(item.cardData?.language)
    ? item.cardData.language
    : typeof item.cardData?.language === "string"
      ? [item.cardData.language]
      : [];
  const languages = Array.from(new Set([...cardLangs, ...langTags])).slice(0, 8);
  if (languages.length === 0) languages.push("multi");

  const licenseTag = tags.find((t) => t.startsWith("license:"))?.slice("license:".length);
  const cardLic = Array.isArray(item.cardData?.license)
    ? item.cardData.license[0]
    : typeof item.cardData?.license === "string"
      ? item.cardData.license
      : undefined;
  const license = cardLic || licenseTag || "Ver ficha en HF";

function detectUnsupportedFormatReason(
  repoId: string,
  tags: string[],
  runtime: HfTtsRuntimeFamily,
  siblings?: { rfilename: string; size?: number }[],
  locale: SupportedLocale = "es",
): string | null {
  const lower = `${repoId} ${tags.join(" ")}`.toLowerCase();
  const isGgufRepo =
    /(?:^|[\s/_.-])gguf(?:$|[\s/_.-])/.test(lower) ||
    lower.includes("audio.cpp") ||
    lower.includes("tts.cpp");
  const hasSiblings = Array.isArray(siblings) && siblings.length > 0;
  const hasRootConfig = hasSiblings && siblings.some((s) => s.rfilename === "config.json");
  const hasGgufFiles = hasSiblings && siblings.some((s) => s.rfilename.toLowerCase().endsWith(".gguf"));

  if (runtime === "transformers_tts" && (isGgufRepo || (hasGgufFiles && !hasRootConfig))) {
    return localizedCompatText(
      locale,
      "Paquete en formato GGUF (motor C++ externo como audio.cpp/llama.cpp) sin 'config.json' raíz de Transformers; no ejecutable por el motor Python local.",
      "GGUF format bundle (external C++ engine such as audio.cpp/llama.cpp) without a root Transformers 'config.json'; not runnable by the local Python engine.",
      "Pacote no formato GGUF (motor C++ externo como audio.cpp/llama.cpp) sem 'config.json' raiz do Transformers; não executável pelo motor Python local.",
      "Paquet au format GGUF (moteur C++ externe tel qu'audio.cpp/llama.cpp) sans 'config.json' Transformers à la racine ; non exécutable par le moteur Python local.",
    );
  }
  if (runtime === "transformers_tts" && hasSiblings && !hasRootConfig) {
    return localizedCompatText(
      locale,
      "Este repositorio no tiene un 'config.json' de Transformers en la raíz (colección o pesos sueltos no cargables directamente).",
      "This repository does not have a root Transformers 'config.json' (collection or raw weights not directly loadable).",
      "Este repositório não possui um 'config.json' do Transformers na raiz (coleção ou pesos avulsos não carregáveis diretamente).",
      "Ce dépôt ne contient pas de 'config.json' Transformers à la racine (collection ou poids bruts non chargeables directement).",
    );
  }
  return null;
}

  const compatibility = evaluateModelCompatibility(
    {
      ...sizing,
      gated,
      runtime: rt.runtime,
      requiredModules: rt.requiredModules,
    },
    hw,
    hasHfToken,
    locale,
  );
  const unsupportedReason = detectUnsupportedFormatReason(repoId, tags, rt.runtime, item.siblings, locale);
  if (unsupportedReason) {
    compatibility.status = "incompatible";
    compatibility.score = Math.min(compatibility.score, 12);
    compatibility.reasons.unshift(unsupportedReason);
  }

  const author = item.author || repoId.split("/")[0] || "community";
  const shortName = repoId.split("/")[1] || repoId;

  return {
    repoId,
    name: shortName,
    author,
    runtime: rt.runtime,
    description: localizedCompatText(
      locale,
      `Modelo Text-to-Speech de Hugging Face (${item.library_name || rt.runtime}) · ${
        item.downloads ? `${item.downloads.toLocaleString()} descargas` : "Comunidad HF"
      }`,
      `Hugging Face Text-to-Speech model (${item.library_name || rt.runtime}) · ${
        item.downloads ? `${item.downloads.toLocaleString()} downloads` : "HF Community"
      }`,
      `Modelo Text-to-Speech do Hugging Face (${item.library_name || rt.runtime}) · ${
        item.downloads ? `${item.downloads.toLocaleString()} downloads` : "Comunidade HF"
      }`,
      `Modèle Text-to-Speech Hugging Face (${item.library_name || rt.runtime}) · ${
        item.downloads ? `${item.downloads.toLocaleString()} téléchargements` : "Communauté HF"
      }`,
    ),
    languages,
    license,
    ...sizing,
    speedRating: sizing.diskSizeGb < 0.5 ? "ultra" : sizing.diskSizeGb < 2 ? "fast" : sizing.diskSizeGb < 4.5 ? "medium" : "heavy",
    qualityRating: (item.likes ?? 0) > 200 ? 5 : (item.likes ?? 0) > 40 ? 4 : 3,
    voiceCloning: tags.some((t) => /clon|zero-shot|voice-cloning/i.test(t)),
    stylePromptSupport: rt.runtime === "parler_tts" || rt.runtime === "qwen3_tts",
    gated,
    curated: false,
    recommended: false,
    downloads: item.downloads,
    likes: item.likes,
    tags: tags.slice(0, 8),
    defaultVoice: "default",
    voices: [{ id: "default", name: `${shortName} (Default)`, language: languages[0] ?? "multi" }],
    runtimePreset: rt.runtimePreset,
    pipInstallHint: rt.pipInstallHint,
    hfUrl: `${HF_ORIGIN}/${repoId}`,
    installed: Boolean(inst),
    installedPath: inst?.dirPath ?? null,
    installedBytes: inst?.totalBytes ?? 0,
    compatibility,
  };
}

export async function searchHuggingFaceTtsModels(opts: {
  query?: string;
  language?: string;
  sort?: "downloads" | "likes" | "trending" | "lastModified";
  limit?: number;
  onlyCompatible?: boolean;
  token?: string;
  hardware: TtsHardwareProfile;
  installed: InstalledHfModelManifest[];
  locale?: SupportedLocale;
}): Promise<{ items: TtsHubModelEntry[]; warning?: string }> {
  const locale = opts.locale ?? "es";
  const installedMap = new Map(opts.installed.map((m) => [m.repoId.toLowerCase(), m]));
  const hasToken = Boolean(opts.token?.trim());
  const params = new URLSearchParams();
  params.set("pipeline_tag", "text-to-speech");
  params.set("limit", String(Math.max(6, Math.min(40, opts.limit ?? 24))));
  params.set("full", "true");

  const sort = opts.sort ?? "downloads";
  if (sort === "trending") {
    params.set("sort", "trendingScore");
  } else {
    params.set("sort", sort);
    params.set("direction", "-1");
  }
  if (opts.query?.trim()) {
    params.set("search", opts.query.trim());
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
    "User-Agent": "StoriaStudio/0.3 (TTS Model Hub)",
  };
  if (hasToken) {
    headers["Authorization"] = `Bearer ${opts.token!.trim()}`;
  }

  try {
    const res = await fetch(`${HF_API_BASE}/models?${params.toString()}`, {
      headers,
      signal: AbortSignal.timeout(12_000),
    });
    if (!res.ok) {
      throw new Error(`Hugging Face Hub API respondió HTTP ${res.status}`);
    }
    const rawList = (await res.json()) as HfApiModelItem[];
    let items = rawList
      .map((item) => hfItemToHubEntry(item, opts.hardware, installedMap, hasToken, locale))
      .filter((x): x is TtsHubModelEntry => x !== null);

    if (opts.language && opts.language !== "all") {
      const targetLang = opts.language.toLowerCase();
      items = items.filter(
        (m) =>
          m.languages.some((l) => l.toLowerCase().startsWith(targetLang) || l === "multi") ||
          m.name.toLowerCase().includes(targetLang) ||
          m.repoId.toLowerCase().includes(targetLang),
      );
    }

    if (opts.onlyCompatible) {
      items = items.filter((m) => m.compatibility.status !== "incompatible");
    }

    return { items };
  } catch (err) {
    // Graceful fallback to filtered curated catalog when offline
    const q = (opts.query ?? "").trim().toLowerCase();
    let fallback = buildCuratedHubEntries(opts.hardware, opts.installed, hasToken, locale);
    if (q) {
      fallback = fallback.filter(
        (m) =>
          m.repoId.toLowerCase().includes(q) ||
          m.name.toLowerCase().includes(q) ||
          m.description.toLowerCase().includes(q) ||
          m.tags.some((t) => t.toLowerCase().includes(q)),
      );
    }
    if (opts.onlyCompatible) {
      fallback = fallback.filter((m) => m.compatibility.status !== "incompatible");
    }
    return {
      items: fallback,
      warning: `No se pudo consultar Hugging Face online (${redactSecrets(
        err instanceof Error ? err.message : String(err),
        [opts.token],
      )}). Mostrando catálogo local recomendado.`,
    };
  }
}

export async function getHuggingFaceModelDetails(opts: {
  repoId: string;
  token?: string;
  hardware: TtsHardwareProfile;
  installed: InstalledHfModelManifest[];
  locale?: SupportedLocale;
}): Promise<{
  model: TtsHubModelEntry;
  files: { filename: string; sizeBytes: number }[];
  totalWeightBytes: number;
}> {
  const locale = opts.locale ?? "es";
  const safeRepo = sanitizeRepoId(opts.repoId);
  const installedMap = new Map(opts.installed.map((m) => [m.repoId.toLowerCase(), m]));
  const hasToken = Boolean(opts.token?.trim());

  const headers: Record<string, string> = {
    Accept: "application/json",
    "User-Agent": "StoriaStudio/0.3 (TTS Model Hub)",
  };
  if (hasToken) {
    headers["Authorization"] = `Bearer ${opts.token!.trim()}`;
  }

  let apiItem: HfApiModelItem | null = null;
  try {
    const res = await fetch(`${HF_API_BASE}/models/${safeRepo}?blobs=true`, {
      headers,
      signal: AbortSignal.timeout(12_000),
    });
    if (res.ok) {
      apiItem = (await res.json()) as HfApiModelItem;
    } else if (res.status === 401 || res.status === 403) {
      throw Object.assign(
        new Error(
          `Acceso denegado a '${safeRepo}' (HTTP ${res.status}). Si es un modelo privado o Gated, configura tu HF Token y acepta la licencia en ${HF_ORIGIN}/${safeRepo}.`,
        ),
        { statusCode: res.status },
      );
    } else if (res.status === 404) {
      throw Object.assign(new Error(`Repositorio '${safeRepo}' no encontrado en Hugging Face.`), { statusCode: 404 });
    }
  } catch (err) {
    if ((err as { statusCode?: number }).statusCode) throw err;
  }

  const entry =
    (apiItem ? hfItemToHubEntry(apiItem, opts.hardware, installedMap, hasToken, locale) : null) ??
    buildCuratedHubEntries(opts.hardware, opts.installed, hasToken, locale).find(
      (c) => c.repoId.toLowerCase() === safeRepo.toLowerCase(),
    );

  if (!entry) {
    throw Object.assign(new Error(`No se pudo cargar la información del modelo '${safeRepo}'.`), { statusCode: 404 });
  }

  const files = (apiItem?.siblings ?? [])
    .map((s) => ({ filename: s.rfilename, sizeBytes: typeof s.size === "number" ? s.size : 0 }))
    .sort((a, b) => b.sizeBytes - a.sizeBytes);
  const totalWeightBytes = files.reduce((acc, f) => acc + f.sizeBytes, 0);

  return { model: entry, files, totalWeightBytes };
}

function selectEssentialModelFiles(
  siblings: { rfilename: string; size?: number }[],
  includeFiles?: string[],
): { rfilename: string; size: number }[] {
  if (includeFiles && includeFiles.length > 0) {
    const allowed = new Set(includeFiles.map((f) => f.toLowerCase()));
    const matched = siblings
      .filter((s) => allowed.has(s.rfilename.toLowerCase()))
      .map((s) => ({ rfilename: s.rfilename, size: typeof s.size === "number" ? s.size : 0 }));
    if (matched.length > 0) return matched;
  }

  const hasSafetensors = siblings.some((s) => s.rfilename.endsWith(".safetensors"));
  const hasOnnx = siblings.some((s) => s.rfilename.endsWith(".onnx"));
  const safetensorsStems = new Set(
    siblings
      .filter((s) => s.rfilename.toLowerCase().endsWith(".safetensors"))
      .map((s) => s.rfilename.slice(0, -".safetensors".length).toLowerCase()),
  );

  return siblings
    .filter((s) => {
      const fn = s.rfilename;
      if (!fn || fn.startsWith(".") || fn.includes("..")) return false;
      // Skip alternate framework weights if safetensors/onnx exist
      if (/\.(msgpack|h5|ot|tflite|mlmodel)$/i.test(fn)) return false;
      if (/(?:flax_model|tf_model|rust_model)/i.test(fn)) return false;
      if (hasSafetensors && /pytorch_model.*\.bin$/i.test(fn)) return false;
      // Skip legacy .pt / .pth / .bin twins when an identical .safetensors file exists (e.g. s3gen.pt vs s3gen.safetensors)
      const ptMatch = fn.match(/^(.+)\.(pt|pth|bin)$/i);
      if (ptMatch?.[1] && safetensorsStems.has(ptMatch[1].toLowerCase())) return false;
      if (hasOnnx && /\.(ckpt|pt|pth)$/i.test(fn)) return false;
      // Skip huge media/demo/eval folders
      if (/^(?:samples|examples|demos|docs|assets|images|audio_samples)\//i.test(fn)) return false;
      if (/\.(mp4|mov|avi|png|jpg|jpeg|webp|gif|pdf|md)$/i.test(fn) && !/readme/i.test(fn)) return false;
      return /\.(safetensors|onnx|bin|pt|pth|json|txt|model|spm|vocab|tiktoken|py)$/i.test(fn);
    })
    .map((s) => ({ rfilename: s.rfilename, size: typeof s.size === "number" ? s.size : 0 }));
}

export class HfModelInstallManager {
  private jobs = new Map<string, HfInstallJob>();
  private controllers = new Map<string, AbortController>();

  getJob(jobId: string): HfInstallJob | null {
    return this.jobs.get(jobId) ?? null;
  }

  listJobs(): HfInstallJob[] {
    return Array.from(this.jobs.values()).sort((a, b) => b.startedAt.localeCompare(a.startedAt)).slice(0, 20);
  }

  cancelJob(jobId: string): HfInstallJob | null {
    const job = this.jobs.get(jobId);
    if (!job) return null;
    if (job.status === "queued" || job.status === "downloading") {
      job.status = "cancelled";
      job.currentFile = "Descarga cancelada";
      job.error = "Descarga cancelada por el usuario.";
      job.completedAt = new Date().toISOString();
      const ctrl = this.controllers.get(jobId);
      ctrl?.abort();
      this.controllers.delete(jobId);
    }
    return job;
  }

  cancelAllJobs(): void {
    for (const jobId of Array.from(this.controllers.keys())) {
      this.cancelJob(jobId);
    }
  }

  startInstall(opts: {
    modelsDir: string;
    repoId: string;
    token?: string;
    hardware: TtsHardwareProfile;
    installed: InstalledHfModelManifest[];
  }): HfInstallJob {
    const safeRepo = sanitizeRepoId(opts.repoId);
    const existing = Array.from(this.jobs.values()).find(
      (j) => j.repoId.toLowerCase() === safeRepo.toLowerCase() && (j.status === "queued" || j.status === "downloading"),
    );
    if (existing) return existing;

    const curated = CURATED_HF_TTS_MODELS.find((c) => c.repoId.toLowerCase() === safeRepo.toLowerCase());
    const job: HfInstallJob = {
      id: `hf_${Date.now().toString(36)}_${crypto.randomBytes(3).toString("hex")}`,
      repoId: safeRepo,
      name: curated?.name ?? safeRepo,
      status: "queued",
      percent: 0,
      downloadedBytes: 0,
      totalBytes: 0,
      filesCompleted: 0,
      filesTotal: 0,
      currentFile: "Consultando repositorio en Hugging Face…",
      startedAt: new Date().toISOString(),
      completedAt: null,
      error: null,
      installedPath: null,
    };
    this.jobs.set(job.id, job);
    const controller = new AbortController();
    this.controllers.set(job.id, controller);

    void this.runInstallJob(job, opts, controller.signal)
      .catch((err) => {
        if (job.status === "cancelled" || controller.signal.aborted) {
          job.status = "cancelled";
          job.error = "Descarga cancelada por el usuario.";
          job.completedAt = job.completedAt ?? new Date().toISOString();
          return;
        }
        job.status = "failed";
        job.error = redactSecrets(err instanceof Error ? err.message : String(err), [opts.token]);
        job.completedAt = new Date().toISOString();
      })
      .finally(() => {
        this.controllers.delete(job.id);
      });

    return job;
  }

  private async runInstallJob(
    job: HfInstallJob,
    opts: {
      modelsDir: string;
      repoId: string;
      token?: string;
      hardware: TtsHardwareProfile;
      installed: InstalledHfModelManifest[];
    },
    abortSignal: AbortSignal,
  ): Promise<void> {
    const safeRepo = job.repoId;
    const curated = CURATED_HF_TTS_MODELS.find((c) => c.repoId.toLowerCase() === safeRepo.toLowerCase());
    const slug = repoIdToSlug(safeRepo);
    const hfRoot = path.resolve(opts.modelsDir, "huggingface");
    const targetDir = path.resolve(hfRoot, slug);
    if (!targetDir.startsWith(hfRoot + path.sep)) {
      throw new Error("Ruta de destino inválida");
    }

    await fs.mkdir(targetDir, { recursive: true });
    job.status = "downloading";

    const headers: Record<string, string> = {
      "User-Agent": "StoriaStudio/0.3 (TTS Model Hub)",
    };
    if (opts.token?.trim()) {
      headers["Authorization"] = `Bearer ${opts.token.trim()}`;
    }

    let downloadQueue: { url: string; relPath: string; size: number }[] = [];
    let runtime: HfTtsRuntimeFamily = curated?.runtime ?? "transformers_tts";
    let languages: string[] = curated?.languages ?? ["multi"];
    let defaultVoice = curated?.defaultVoice ?? "default";
    let voices: TtsHubModelVoice[] = curated?.voices ?? [
      { id: "default", name: `${job.name} (Local)`, language: "multi" },
    ];

    if (curated?.directFiles && curated.directFiles.length > 0) {
      downloadQueue = curated.directFiles.map((df) => ({
        url: df.url,
        relPath: df.filename,
        size: 0,
      }));
      // Also mirror Kokoro ONNX into `<modelsDir>/kokoro/` if this is hexgrad/Kokoro-82M
    } else {
      const metaRes = await fetch(`${HF_API_BASE}/models/${safeRepo}?blobs=true`, {
        headers: { ...headers, Accept: "application/json" },
        signal: AbortSignal.timeout(20_000),
      });
      if (!metaRes.ok) {
        if (metaRes.status === 401 || metaRes.status === 403) {
          throw new Error(
            `Acceso denegado (HTTP ${metaRes.status}). Este modelo es privado o Gated: configura tu HF Token (hf_...) y acepta la licencia en ${HF_ORIGIN}/${safeRepo}.`,
          );
        }
        throw new Error(`No se pudo consultar '${safeRepo}' en Hugging Face (HTTP ${metaRes.status}).`);
      }
      const meta = (await metaRes.json()) as HfApiModelItem;
      if (meta.gated && meta.gated !== "false" && !opts.token?.trim()) {
        throw new Error(
          `El modelo '${safeRepo}' es Gated en Hugging Face. Configura tu HF Token (hf_...) en el Hub y acepta sus términos en ${HF_ORIGIN}/${safeRepo}.`,
        );
      }

      const rtInfo = inferRuntimeFromHfRepo(safeRepo, meta.tags ?? [], meta.library_name);
      if (!curated) {
        runtime = rtInfo.runtime;
        const langTags = (meta.tags ?? []).filter((t) => /^[a-z]{2}(?:-[a-z]{2})?$/i.test(t));
        if (langTags.length > 0) languages = langTags.slice(0, 8);

        const hasRootConfig = (meta.siblings ?? []).some((s) => s.rfilename === "config.json");
        const isGguf =
          /(?:^|[\s/_.-])gguf(?:$|[\s/_.-])/.test(`${safeRepo} ${(meta.tags ?? []).join(" ")}`.toLowerCase()) ||
          (meta.siblings ?? []).some((s) => s.rfilename.toLowerCase().endsWith(".gguf"));
        if (runtime === "transformers_tts" && (isGguf || !hasRootConfig)) {
          throw new Error(
            isGguf
              ? `El repositorio '${safeRepo}' es un paquete GGUF para motores C++ externos (como audio.cpp) y no es compatible con el motor Python Transformers de Storia Studio. Elige un modelo de la pestaña 'Recomendados' (ej. hexgrad/Kokoro-82M, facebook/mms-tts-spa, Qwen3-TTS o Bark).`
              : `El repositorio '${safeRepo}' no contiene 'config.json' en la raíz y no puede cargarse como modelo Transformers TTS estándar.`,
          );
        }
      }

      const selected = selectEssentialModelFiles(meta.siblings ?? [], curated?.includeFiles);
      if (selected.length === 0) {
        throw new Error(`No se encontraron archivos de modelo descargables (.safetensors, .onnx, .bin, config.json) en '${safeRepo}'.`);
      }
      downloadQueue = selected.map((s) => ({
        url: `${HF_ORIGIN}/${safeRepo}/resolve/main/${s.rfilename.split("/").map(encodeURIComponent).join("/")}`,
        relPath: s.rfilename,
        size: s.size,
      }));
    }

    job.filesTotal = downloadQueue.length;
    job.totalBytes = downloadQueue.reduce((sum, f) => sum + f.size, 0);

    const downloadedFiles: string[] = [];
    let cumulativeBytes = 0;

    try {
      for (let i = 0; i < downloadQueue.length; i++) {
        if (abortSignal.aborted) {
          throw new Error("Descarga cancelada por el usuario.");
        }
        const item = downloadQueue[i]!;
        const normalizedRel = item.relPath.replace(/\\/g, "/").replace(/^\/+/, "");
        const destFile = path.resolve(targetDir, normalizedRel);
        if (!destFile.startsWith(targetDir + path.sep)) {
          continue;
        }
        await fs.mkdir(path.dirname(destFile), { recursive: true });

        job.currentFile = normalizedRel;
        const res = await fetch(item.url, {
          headers,
          redirect: "follow",
          signal: AbortSignal.any([abortSignal, AbortSignal.timeout(600_000)]),
        });
        if (!res.ok) {
          if (res.status === 401 || res.status === 403) {
            throw new Error(
              `Hugging Face rechazó la descarga de '${normalizedRel}' (HTTP ${res.status}). Verifica tu HF Token y que hayas aceptado la licencia en ${HF_ORIGIN}/${safeRepo}.`,
            );
          }
          throw new Error(`Error descargando '${normalizedRel}' (HTTP ${res.status}).`);
        }

        const contentLen = Number.parseInt(res.headers.get("content-length") ?? "0", 10);
        if (item.size === 0 && Number.isFinite(contentLen) && contentLen > 0) {
          job.totalBytes += contentLen;
        }

        const tmpFile = `${destFile}.part`;
        let fileBytes = 0;
        if (res.body) {
          const ws = fsSync.createWriteStream(tmpFile);
          const nodeReadable = Readable.fromWeb(res.body as unknown as import("node:stream/web").ReadableStream);
          nodeReadable.on("data", (chunk: Buffer) => {
            fileBytes += chunk.length;
            job.downloadedBytes = cumulativeBytes + fileBytes;
            if (job.totalBytes > 0) {
              job.percent = Math.min(99, Math.round((job.downloadedBytes / job.totalBytes) * 100));
            } else {
              job.percent = Math.min(99, Math.round(((i + 0.5) / downloadQueue.length) * 100));
            }
          });
          await pipeline(nodeReadable, ws, { signal: abortSignal });
        } else {
          const buf = Buffer.from(await res.arrayBuffer());
          fileBytes = buf.byteLength;
          await fs.writeFile(tmpFile, buf);
        }

        await atomicRenameWithRetry(tmpFile, destFile);
        cumulativeBytes += fileBytes;
        job.downloadedBytes = cumulativeBytes;
        job.filesCompleted = i + 1;
        downloadedFiles.push(normalizedRel);
        job.percent =
          job.totalBytes > 0
            ? Math.min(99, Math.round((cumulativeBytes / Math.max(1, job.totalBytes)) * 100))
            : Math.min(99, Math.round((job.filesCompleted / downloadQueue.length) * 100));
      }
    } catch (err) {
      if (abortSignal.aborted) {
        await fs.rm(targetDir, { recursive: true, force: true }).catch(() => {});
      }
      throw err;
    }

    // If Kokoro-82M was installed from HF Hub, also mirror into `<modelsDir>/kokoro/` so the Kokoro tab is ready immediately
    if (safeRepo.toLowerCase() === "hexgrad/kokoro-82m") {
      const kokoroDir = path.join(opts.modelsDir, "kokoro");
      await fs.mkdir(kokoroDir, { recursive: true });
      for (const fn of ["kokoro-v1.0.onnx", "voices-v1.0.bin"]) {
        const src = path.join(targetDir, fn);
        const dst = path.join(kokoroDir, fn);
        await fs.copyFile(src, dst).catch(() => {});
      }
    }

    const manifest: InstalledHfModelManifest = {
      repoId: safeRepo,
      slug,
      name: job.name,
      runtime,
      installedAt: new Date().toISOString(),
      totalBytes: cumulativeBytes,
      files: downloadedFiles,
      languages,
      defaultVoice,
      voices,
      dirPath: targetDir,
    };
    await fs.writeFile(path.join(targetDir, "storia-model.json"), JSON.stringify(manifest, null, 2), "utf8");

    job.status = "completed";
    job.percent = 100;
    job.totalBytes = Math.max(job.totalBytes, cumulativeBytes);
    job.currentFile = "Instalación completada";
    job.installedPath = targetDir;
    job.completedAt = new Date().toISOString();
  }
}

export async function installPythonRuntimePreset(
  pythonBinOrModelsDir: string,
  preset: RuntimeInstallPreset,
  modelsDirOverride?: string,
): Promise<{ ok: boolean; preset: RuntimeInstallPreset; packages: string[]; output: string }> {
  const spec = RUNTIME_PRESET_PACKAGES[preset];
  if (!spec) {
    throw Object.assign(new Error(`Preset de runtime desconocido: '${preset}'`), { statusCode: 400 });
  }
  const effectiveModelsDir = modelsDirOverride ?? (pythonBinOrModelsDir.includes(path.sep) && !pythonBinOrModelsDir.toLowerCase().includes("python") ? pythonBinOrModelsDir : undefined);
  const venvPython = await ensureManagedTtsVenv(effectiveModelsDir);
  const env = buildEnrichedChildEnv({ PYTHONIOENCODING: "utf-8", PIP_DISABLE_PIP_VERSION_CHECK: "1" });
  const { stdout, stderr } = await execFileAsync(
    venvPython,
    ["-m", "pip", "install", "--upgrade", ...spec.packages],
    {
      timeout: 300_000,
      maxBuffer: 12 * 1024 * 1024,
      windowsHide: true,
      env,
    },
  );
  return {
    ok: true,
    preset,
    packages: spec.packages,
    output: `${stdout}\n${stderr}`.trim().slice(-1500),
  };
}

export async function uninstallPythonRuntimePreset(
  pythonBinOrModelsDir: string,
  preset: RuntimeInstallPreset,
  modelsDirOverride?: string,
): Promise<{ ok: boolean; preset: RuntimeInstallPreset; packages: string[]; output: string }> {
  const spec = RUNTIME_PRESET_PACKAGES[preset];
  if (!spec) {
    throw Object.assign(new Error(`Preset de runtime desconocido: '${preset}'`), { statusCode: 400 });
  }
  const effectiveModelsDir = modelsDirOverride ?? (pythonBinOrModelsDir.includes(path.sep) && !pythonBinOrModelsDir.toLowerCase().includes("python") ? pythonBinOrModelsDir : undefined);
  const venvPython = await ensureManagedTtsVenv(effectiveModelsDir);
  const targets = spec.uninstallPackages;
  const env = buildEnrichedChildEnv({ PYTHONIOENCODING: "utf-8", PIP_DISABLE_PIP_VERSION_CHECK: "1" });
  const { stdout, stderr } = await execFileAsync(
    venvPython,
    ["-m", "pip", "uninstall", "-y", ...targets],
    {
      timeout: 180_000,
      maxBuffer: 8 * 1024 * 1024,
      windowsHide: true,
      env,
    },
  );
  return {
    ok: true,
    preset,
    packages: targets,
    output: `${stdout}\n${stderr}`.trim().slice(-1500),
  };
}
