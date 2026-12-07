import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildServer } from "../app.js";
import { evaluateModelCompatibility, sanitizeRepoId, wrapPcmL16AsWav } from "../tts.js";
import { EMPTY_PY_MODULES, TtsHardwareProfile } from "../ttsHub.js";

describe("@storia/server — Multi-Provider TTS Suite & Hugging Face Model Hub", () => {
  let tmpRoot: string;
  let projectsDir: string;
  let ttsModelsDir: string;
  let app: FastifyInstance;

  beforeAll(async () => {
    tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), "storia-tts-test-"));
    projectsDir = path.join(tmpRoot, "projects");
    ttsModelsDir = path.join(tmpRoot, "models-tts");

    app = await buildServer({
      projectsDir,
      ttsModelsDir,
      logger: false,
    });

    const created = await app.inject({
      method: "POST",
      url: "/api/projects",
      payload: { id: "tts_proj_01", template: "demo" },
    });
    expect(created.statusCode).toBe(201);
  });

  afterAll(async () => {
    await app.close();
    await fs.rm(tmpRoot, { recursive: true, force: true });
  });

  it("exposes all 12 TTS providers, persists encrypted tokens without leaking secrets, and lists voices", async () => {
    const provRes = await app.inject({ method: "GET", url: "/api/tts/providers" });
    expect(provRes.statusCode).toBe(200);
    const provJson = provRes.json();
    const ids = provJson.providers.map((p: { id: string }) => p.id);
    expect(ids).toEqual([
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

    // Update settings and ensure API keys / HF Token are never echoed back in plaintext
    const cfgRes = await app.inject({
      method: "POST",
      url: "/api/tts/config",
      payload: {
        huggingfaceToken: "hf_super_secret_token_99999",
        huggingfaceDefaultModel: "facebook/mms-tts-spa",
        huggingfaceUseInferenceApi: true,
        geminiApiKey: "AIza_gemini_secret_test_777",
        geminiTtsModel: "gemini-2.5-pro-preview-tts",
        googleCloudTtsApiKey: "AIza_gcp_secret_test_888",
        elevenlabsApiKey: "sk_test_secret_12345",
        elevenlabsModel: "eleven_flash_v2_5",
        voiceStudioUrl: ["http://", "localhost", ":8099"].join(""),
      },
    });
    expect(cfgRes.statusCode).toBe(200);
    const cfgJson = cfgRes.json();
    expect(cfgJson.config.hasHuggingfaceToken).toBe(true);
    expect(cfgJson.config.huggingfaceDefaultModel).toBe("facebook/mms-tts-spa");
    expect(cfgJson.config.huggingfaceUseInferenceApi).toBe(true);
    expect(cfgJson.config.hasGeminiKey).toBe(true);
    expect(cfgJson.config.geminiTtsModel).toBe("gemini-2.5-pro-preview-tts");
    expect(cfgJson.config.hasGoogleCloudTtsKey).toBe(true);
    expect(cfgJson.config.hasElevenlabsKey).toBe(true);
    expect(cfgJson.config.elevenlabsModel).toBe("eleven_flash_v2_5");
    const serialized = JSON.stringify(cfgJson);
    expect(serialized).not.toContain("hf_super_secret_token_99999");
    expect(serialized).not.toContain("AIza_gemini_secret_test_777");
    expect(serialized).not.toContain("AIza_gcp_secret_test_888");
    expect(serialized).not.toContain("sk_test_secret_12345");

    // Piper, Kokoro, Edge-TTS, Hugging Face, Gemini & Google Cloud voice catalogs list voices
    const piperVoices = await app.inject({ method: "GET", url: "/api/tts/voices?provider=piper" });
    expect(piperVoices.statusCode).toBe(200);
    expect(piperVoices.json().voices.some((v: { language: string }) => v.language.startsWith("es"))).toBe(true);

    const kokoroVoices = await app.inject({ method: "GET", url: "/api/tts/voices?provider=kokoro" });
    expect(kokoroVoices.statusCode).toBe(200);
    expect(kokoroVoices.json().voices.some((v: { id: string }) => v.id === "ef_dora")).toBe(true);

    const edgeVoices = await app.inject({ method: "GET", url: "/api/tts/voices?provider=edge_tts" });
    expect(edgeVoices.statusCode).toBe(200);
    expect(edgeVoices.json().voices.length).toBeGreaterThan(5);

    const hfVoicesEmpty = await app.inject({ method: "GET", url: "/api/tts/voices?provider=huggingface" });
    expect(hfVoicesEmpty.statusCode).toBe(200);
    expect(hfVoicesEmpty.json().voices).toEqual([]);
    expect(hfVoicesEmpty.json().warning).toBeTruthy();

    // When a local HF model manifest exists on disk, only installed HF models are listed
    const fakeHfDir = path.join(ttsModelsDir, "huggingface", "Qwen__Qwen3-TTS-12Hz-0.6B-CustomVoice");
    await fs.mkdir(fakeHfDir, { recursive: true });
    await fs.writeFile(
      path.join(fakeHfDir, "storia-model.json"),
      JSON.stringify({
        repoId: "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice",
        slug: "Qwen__Qwen3-TTS-12Hz-0.6B-CustomVoice",
        name: "Qwen3-TTS 0.6B CustomVoice",
        runtime: "qwen3_tts",
        installedAt: new Date().toISOString(),
        totalBytes: 1_500_000_000,
        files: ["config.json"],
        languages: ["es", "en"],
        defaultVoice: "Ryan",
        voices: [{ id: "Ryan", name: "Ryan (Narrador · Claro)", language: "multi" }],
      }),
      "utf8",
    );
    const hfVoicesInstalled = await app.inject({ method: "GET", url: "/api/tts/voices?provider=huggingface" });
    expect(hfVoicesInstalled.statusCode).toBe(200);
    expect(hfVoicesInstalled.json().voices).toHaveLength(1);
    expect(hfVoicesInstalled.json().voices[0].modelId).toBe("Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice");
    expect(hfVoicesInstalled.json().voices[0].installed).toBe(true);

    const geminiVoices = await app.inject({ method: "GET", url: "/api/tts/voices?provider=gemini_tts" });
    expect(geminiVoices.statusCode).toBe(200);
    expect(geminiVoices.json().voices.some((v: { id: string }) => v.id === "Kore")).toBe(true);
  }, 20_000);

  it("exposes Hugging Face TTS Hub hardware diagnostics, compatibility scoring, PCM WAV wrapping, and repo validation", async () => {
    const hubRes = await app.inject({ method: "GET", url: "/api/tts/hub" });
    expect(hubRes.statusCode).toBe(200);
    const hub = hubRes.json();
    expect(hub.hardware.cpuCores).toBeGreaterThan(0);
    expect(hub.hardware.ramTotalGb).toBeGreaterThan(0);
    expect(Array.isArray(hub.curated)).toBe(true);
    expect(hub.curated.length).toBeGreaterThanOrEqual(10);
    expect(Array.isArray(hub.runtimePresets)).toBe(true);
    expect(hub.runtimePresets.some((r: { id: string }) => r.id === "edge_tts")).toBe(true);

    // Repo ID sanitizer accepts author/model and full HF URLs, rejects traversal
    expect(sanitizeRepoId("https://huggingface.co/facebook/mms-tts-spa/tree/main")).toBe("facebook/mms-tts-spa");
    expect(sanitizeRepoId("Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice")).toBe("Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice");
    expect(() => sanitizeRepoId("../etc/passwd")).toThrow();

    // Compatibility evaluator: 16GB RTX GPU vs CPU-only PC
    const rtxHw: TtsHardwareProfile = {
      platform: "win32",
      arch: "x64",
      cpuModel: "Ryzen 7",
      cpuCores: 16,
      ramTotalGb: 64,
      ramFreeGb: 40,
      diskFreeGb: 200,
      gpu: {
        detected: true,
        vendor: "nvidia",
        name: "NVIDIA GeForce RTX 5060 Ti",
        vramTotalGb: 16,
        vramFreeGb: 14,
        cudaAvailable: true,
        mpsAvailable: false,
      },
      software: {
        pythonAvailable: true,
        pythonVersion: "3.12.0",
        torchVersion: "2.6.0",
        ffmpegAvailable: true,
        espeakAvailable: true,
        modules: { ...EMPTY_PY_MODULES, torch: true, transformers: true, qwen_tts: true, kokoro_onnx: true, numpy: true },
      },
    };
    const qwenCompat = evaluateModelCompatibility(
      {
        diskSizeGb: 3.8,
        minVramGb: 6,
        recVramGb: 10,
        minRamGb: 12,
        cpuSupported: false,
        gated: false,
        runtime: "qwen3_tts",
        requiredModules: ["torch", "qwen_tts"],
      },
      rtxHw,
      true,
    );
    expect(qwenCompat.status).toBe("optimal");
    expect(qwenCompat.device).toBe("cuda");
    expect(qwenCompat.score).toBeGreaterThanOrEqual(90);

    const cpuOnlyHw: TtsHardwareProfile = {
      ...rtxHw,
      ramTotalGb: 8,
      gpu: {
        detected: false,
        vendor: "unknown",
        name: "CPU",
        vramTotalGb: 0,
        vramFreeGb: 0,
        cudaAvailable: false,
        mpsAvailable: false,
      },
    };
    const heavyOnCpu = evaluateModelCompatibility(
      {
        diskSizeGb: 6.8,
        minVramGb: 10,
        recVramGb: 14,
        minRamGb: 16,
        cpuSupported: false,
        gated: true,
        runtime: "transformers_tts",
        requiredModules: ["torch", "transformers"],
      },
      cpuOnlyHw,
      false,
    );
    expect(heavyOnCpu.status).toBe("incompatible");
    expect(heavyOnCpu.needsHfToken).toBe(true);

    // PCM L16 -> RIFF/WAV header wrapper for Gemini TTS
    const pcm = Buffer.alloc(4800, 0);
    const wav = wrapPcmL16AsWav(pcm, 24000, 1);
    expect(wav.subarray(0, 4).toString("ascii")).toBe("RIFF");
    expect(wav.subarray(8, 12).toString("ascii")).toBe("WAVE");
    expect(wav.byteLength).toBe(44 + 4800);
  }, 20_000);

  it("synthesizes real offline audio with Windows SAPI (when available), inserts onto timeline, and replaces in-place", async () => {
    const voicesRes = await app.inject({ method: "GET", url: "/api/tts/voices?provider=windows_sapi" });
    expect(voicesRes.statusCode).toBe(200);
    const winVoices = voicesRes.json().voices as { id: string; language: string }[];
    if (winVoices.length === 0) {
      // Non-Windows headless CI fallback: verify clean error handling on empty text
      const bad = await app.inject({
        method: "POST",
        url: "/api/projects/tts_proj_01/tts/generate",
        payload: { provider: "windows_sapi", text: "" },
      });
      expect(bad.statusCode).toBe(400);
      return;
    }

    const chosen = winVoices.find((v) => v.language.toLowerCase().startsWith("es")) ?? winVoices[0]!;

    // 1. Preview endpoint returns real WAV bytes
    const prev = await app.inject({
      method: "POST",
      url: "/api/tts/preview",
      payload: {
        provider: "windows_sapi",
        text: "Hola desde Storia Studio.",
        voiceId: chosen.id,
        speed: 1.05,
      },
    });
    expect(prev.statusCode).toBe(200);
    expect(prev.headers["content-type"]).toContain("audio/wav");
    expect(prev.rawPayload.byteLength).toBeGreaterThan(2000);

    // 2. Generate & insert into project voice track
    const gen = await app.inject({
      method: "POST",
      url: "/api/projects/tts_proj_01/tts/generate",
      payload: {
        provider: "windows_sapi",
        text: "Prueba de narración automática en el timeline.",
        voiceId: chosen.id,
        clipName: "Voz Test 1",
        insertToTimeline: true,
        startSec: 1.5,
      },
    });
    expect(gen.statusCode).toBe(201);
    const genJson = gen.json();
    expect(genJson.durationSec).toBeGreaterThan(0.5);
    expect(genJson.insertedClipId).toBeTruthy();
    expect(genJson.trackId).toBe("track_voice");

    // 3. Replace that exact clip in-place via TTS
    const rep = await app.inject({
      method: "POST",
      url: "/api/projects/tts_proj_01/tts/generate",
      payload: {
        provider: "windows_sapi",
        text: "Nueva locución reemplazada.",
        voiceId: chosen.id,
        clipName: "Voz Reemplazada",
        insertToTimeline: true,
        replaceTrackId: genJson.trackId,
        replaceClipId: genJson.insertedClipId,
      },
    });
    expect(rep.statusCode).toBe(201);
    const repJson = rep.json();
    expect(repJson.insertedClipId).toBe(genJson.insertedClipId);
    const voiceTrack = repJson.project.audioTracks.find((t: { id: string }) => t.id === genJson.trackId);
    const updatedClip = voiceTrack.clips.find((c: { id: string }) => c.id === genJson.insertedClipId);
    expect(updatedClip.start).toBe(1.5);
    expect(updatedClip.name).toBe("Voz Reemplazada");
  }, 20_000);

  it("generates TTS narration directly from existing subtitles in both grouped (1 piece) and individual (per-cue synced) modes", async () => {
    const voicesRes = await app.inject({ method: "GET", url: "/api/tts/voices?provider=windows_sapi" });
    expect(voicesRes.statusCode).toBe(200);
    const winVoices = voicesRes.json().voices as { id: string; language: string }[];
    if (winVoices.length === 0) return;
    const chosen = winVoices.find((v) => v.language.toLowerCase().startsWith("es")) ?? winVoices[0]!;

    // 1. Grouped mode (1 continuous audio piece from all subtitle blocks)
    const grouped = await app.inject({
      method: "POST",
      url: "/api/projects/tts_proj_01/tts/from-subtitles",
      payload: {
        provider: "windows_sapi",
        mode: "grouped",
        voiceId: chosen.id,
        replaceExistingVoiceClips: true,
      },
    });
    expect(grouped.statusCode).toBe(201);
    const groupedJson = grouped.json();
    expect(groupedJson.mode).toBe("grouped");
    expect(groupedJson.clipsCreated).toBe(1);
    expect(groupedJson.cuesProcessed).toBeGreaterThanOrEqual(2);
    expect(groupedJson.totalDurationSec).toBeGreaterThan(0.8);
    const groupedVoiceTrack = groupedJson.project.audioTracks.find((t: { id: string }) => t.id === groupedJson.trackId);
    expect(groupedVoiceTrack.clips).toHaveLength(1);

    // 2. Individual mode (1 dedicated TTS clip per subtitle + timing sync without overlaps)
    const indiv = await app.inject({
      method: "POST",
      url: "/api/projects/tts_proj_01/tts/from-subtitles",
      payload: {
        provider: "windows_sapi",
        mode: "individual",
        voiceId: chosen.id,
        replaceExistingVoiceClips: true,
        syncSubtitleTimings: true,
        minGapSec: 0.08,
      },
    });
    expect(indiv.statusCode).toBe(201);
    const indivJson = indiv.json();
    expect(indivJson.mode).toBe("individual");
    expect(indivJson.clipsCreated).toBe(indivJson.cuesProcessed);
    expect(indivJson.cuesUpdated).toBe(indivJson.cuesProcessed);
    const indivTrack = indivJson.project.audioTracks.find((t: { id: string }) => t.id === indivJson.trackId);
    expect(indivTrack.clips).toHaveLength(indivJson.cuesProcessed);
    for (let i = 1; i < indivTrack.clips.length; i++) {
      const prev = indivTrack.clips[i - 1];
      const cur = indivTrack.clips[i];
      expect(cur.start).toBeGreaterThanOrEqual(prev.start + prev.duration - 0.01);
    }
  }, 30_000);
});
