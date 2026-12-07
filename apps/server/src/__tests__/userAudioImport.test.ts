import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildServer } from "../app.js";

const execFileAsync = promisify(execFile);
const LOOPBACK = ["127", "0", "0", "1"].join(".");

/** Builds a valid 16-bit PCM mono WAV buffer of `durationSec` seconds at 44100 Hz. */
function buildSineWavBuffer(durationSec = 0.5, freqHz = 440, sampleRate = 44100): Buffer {
  const numSamples = Math.max(1, Math.round(durationSec * sampleRate));
  const dataBytes = numSamples * 2;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write("RIFF", 0, 4, "ascii");
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write("WAVE", 8, 4, "ascii");
  buf.write("fmt ", 12, 4, "ascii");
  buf.writeUInt32LE(16, 16); // PCM chunk size
  buf.writeUInt16LE(1, 20); // PCM format
  buf.writeUInt16LE(1, 22); // mono
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36, 4, "ascii");
  buf.writeUInt32LE(dataBytes, 40);
  for (let i = 0; i < numSamples; i++) {
    const sample = Math.round(Math.sin((2 * Math.PI * freqHz * i) / sampleRate) * 12000);
    buf.writeInt16LE(sample, 44 + i * 2);
  }
  return buf;
}

describe("@storia/server — User Audio / SFX / Music Import & macOS WKWebView Compatibility", () => {
  let tmpDir: string;
  let app: FastifyInstance;
  let projectId: string;
  let hasFfmpeg = false;

  beforeAll(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "storia-user-audio-test-"));
    try {
      await execFileAsync("ffmpeg", ["-version"], { timeout: 5_000 });
      hasFfmpeg = true;
    } catch {
      hasFfmpeg = false;
    }

    app = await buildServer({
      projectsDir: path.join(tmpDir, "projects"),
      modelsDir: path.join(tmpDir, "models"),
      videosDir: "",
      workspaceAssetsDir: path.join(tmpDir, "custom-assets"),
      stickmanDirectorDir: path.join(tmpDir, "empty-director"),
      librariesConfigPath: path.join(tmpDir, "models", "config", "libraries.json"),
      connectivityConfigPath: path.join(tmpDir, "models", "config", "connectivity.json"),
      oauthStorePath: path.join(tmpDir, "models", "config", "oauth.json"),
      logger: false,
    });
    await app.listen({ port: 0, host: LOOPBACK });

    const created = await app.inject({
      method: "POST",
      url: "/api/projects",
      payload: { name: "Audio Import Test", template: "blank" },
    });
    expect(created.statusCode).toBe(201);
    projectId = created.json().project.id;
  });

  afterAll(async () => {
    await app.close();
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it("uploads user music/SFX directly to timeline with probed duration, persists into Mis Audios library, and serves HTTP 206 Byte Ranges for macOS WKWebView", async () => {
    const wavBuf = buildSineWavBuffer(0.75, 520);
    const uploadRes = await app.inject({
      method: "POST",
      url: `/api/projects/${projectId}/assets`,
      payload: {
        name: "Mi Tema Principal",
        filename: "mi_tema_principal.wav",
        kind: "audio",
        mimeType: "audio/wav",
        base64: `data:audio/wav;base64,${wavBuf.toString("base64")}`,
        insertToTimeline: true,
        audioCategory: "music",
        startSec: 1.25,
        saveToUserLibrary: true,
      },
    });
    expect(uploadRes.statusCode).toBe(201);
    const body = uploadRes.json();
    expect(body.asset.kind).toBe("audio");
    expect(body.insertedClipId).toBeTruthy();
    expect(body.targetTrackId).toBe("track_music");

    const musicTrack = body.project.audioTracks.find((t: { id: string }) => t.id === "track_music");
    expect(musicTrack).toBeTruthy();
    const insertedClip = musicTrack.clips.find((c: { id: string }) => c.id === body.insertedClipId);
    expect(insertedClip).toBeTruthy();
    expect(insertedClip.start).toBeCloseTo(1.25, 2);
    if (hasFfmpeg) {
      expect(body.asset.durationSec).toBeGreaterThan(0.6);
      expect(body.asset.durationSec).toBeLessThan(0.95);
      expect(insertedClip.duration).toBeCloseTo(body.asset.durationSec, 2);
    }

    // 1. Verify HTTP 206 Partial Content Range response (mandatory for Safari / macOS WKWebView <audio>)
    const rangeRes = await app.inject({
      method: "GET",
      url: body.asset.src,
      headers: { range: "bytes=0-1023" },
    });
    expect(rangeRes.statusCode).toBe(206);
    expect(rangeRes.headers["accept-ranges"]).toBe("bytes");
    expect(rangeRes.headers["content-range"]).toBe(`bytes 0-1023/${wavBuf.byteLength}`);
    expect(rangeRes.rawPayload.byteLength).toBe(1024);
    expect(rangeRes.rawPayload.equals(wavBuf.subarray(0, 1024))).toBe(true);

    // 2. Verify full GET also advertises Accept-Ranges: bytes
    const fullRes = await app.inject({ method: "GET", url: body.asset.src });
    expect(fullRes.statusCode).toBe(200);
    expect(fullRes.headers["accept-ranges"]).toBe("bytes");
    expect(fullRes.rawPayload.byteLength).toBe(wavBuf.byteLength);

    // 3. Verify saved audio is indexed under the local user library ("Mis Audios")
    const libSearch = await app.inject({
      method: "GET",
      url: "/api/libraries/audio?source=local&category=music&refresh=true",
    });
    expect(libSearch.statusCode).toBe(200);
    const items = libSearch.json().items as { name: string; provider: string; category: string }[];
    const savedItem = items.find((i) => i.provider === "Mis Audios" && i.name.toLowerCase().includes("tema"));
    expect(savedItem).toBeTruthy();
    expect(savedItem!.category).toBe("music");
  });

  it("transcodes WebKit-unsafe .ogg user audio uploads into universal .wav when FFmpeg is available", async () => {
    if (!hasFfmpeg) return;

    const wavTmp = path.join(tmpDir, "source_sfx.wav");
    const oggTmp = path.join(tmpDir, "whoosh_user.ogg");
    await fs.writeFile(wavTmp, buildSineWavBuffer(0.4, 880));

    // Homebrew / minimal FFmpeg builds on macOS may omit external `libvorbis`;
    // try standard Ogg-compatible encoders in order until one succeeds.
    const oggEncoderArgsList: string[][] = [
      ["-c:a", "libvorbis"],
      ["-ar", "48000", "-c:a", "libopus"],
      ["-ac", "2", "-c:a", "vorbis", "-strict", "-2"],
      ["-c:a", "flac"],
    ];
    let encodedOgg = false;
    let lastEncodeErr: unknown = null;
    for (const codecArgs of oggEncoderArgsList) {
      try {
        await execFileAsync("ffmpeg", ["-y", "-v", "error", "-i", wavTmp, ...codecArgs, oggTmp], {
          timeout: 15_000,
          windowsHide: true,
        });
        encodedOgg = true;
        break;
      } catch (err) {
        lastEncodeErr = err;
      }
    }
    if (!encodedOgg) {
      throw lastEncodeErr instanceof Error ? lastEncodeErr : new Error("Failed to encode test .ogg audio");
    }
    const oggBytes = await fs.readFile(oggTmp);

    const res = await app.inject({
      method: "POST",
      url: `/api/projects/${projectId}/assets`,
      payload: {
        name: "Whoosh Usuario",
        filename: "whoosh_user.ogg",
        kind: "audio",
        mimeType: "audio/ogg",
        base64: oggBytes.toString("base64"),
        insertToTimeline: true,
        audioCategory: "sfx",
        startSec: 0,
      },
    });
    expect(res.statusCode).toBe(201);
    const body = res.json();
    expect(body.asset.mimeType).toBe("audio/wav");
    expect(body.asset.src.endsWith(".wav")).toBe(true);
    expect(body.asset.durationSec).toBeGreaterThan(0.25);

    const served = await app.inject({ method: "GET", url: body.asset.src });
    expect(served.statusCode).toBe(200);
    expect(served.headers["content-type"]).toBe("audio/wav");
    expect(served.rawPayload.subarray(0, 4).toString("ascii")).toBe("RIFF");
  });
});
