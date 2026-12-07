import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { SubtitleCue, SubtitleCueSchema, TransitionSfxPreset } from "@storia/schema";
import { buildEnrichedChildEnv, resolveBundledScriptPath } from "./dataPaths.js";
import { probeAudioDurationSec } from "./libraries.js";
import { resolvePythonRunner } from "./pythonEnv.js";

const execFileAsync = promisify(execFile);
function getTranscribeScriptPath(): string {
  return resolveBundledScriptPath("transcribe_audio.py");
}

export type AudioProcessAction =
  | "denoise"
  | "voice_enhance"
  | "normalize"
  | "trim_silence"
  | "deess_warm"
  | "fade_clean";

function toWindowsPathIfWsl(p: string): string {
  const m = p.match(/^\/mnt\/([a-zA-Z])\/(.*)$/);
  if (m && m[1] && m[2] !== undefined) {
    return `${m[1].toUpperCase()}:\\${m[2].replace(/\//g, "\\")}`;
  }
  return p;
}

async function resolveWhisperPython(): Promise<{ bin: string; prefixArgs: string[]; translatePaths: boolean }> {
  const resolved = await resolvePythonRunner({ preferModule: "faster_whisper" });
  return {
    bin: resolved.bin,
    prefixArgs: resolved.prefixArgs,
    translatePaths: resolved.translatePaths,
  };
}

export interface TranscribeResult {
  language: string;
  durationSec: number;
  cues: SubtitleCue[];
}

/**
 * Runs local Faster-Whisper ASR on a voice audio file and returns validated
 * word-level SubtitleCue blocks ready to insert into `project.subtitles.cues`.
 */
export async function transcribeAudioFileToCues(params: {
  audioFilePath: string;
  language?: string;
  model?: string;
  clipStartOffsetSec?: number;
}): Promise<TranscribeResult> {
  const { bin, prefixArgs, translatePaths } = await resolveWhisperPython();
  const scriptPath = getTranscribeScriptPath();
  const scriptArg = translatePaths ? toWindowsPathIfWsl(scriptPath) : scriptPath;
  const audioArg = translatePaths ? toWindowsPathIfWsl(params.audioFilePath) : params.audioFilePath;
  const langArg = params.language ?? "es";
  const modelArg = params.model ?? "small";

  let stdout = "";
  let stderr = "";
  try {
    const out = await execFileAsync(
      bin,
      [...prefixArgs, scriptArg, audioArg, langArg, modelArg],
      {
        timeout: 180_000,
        maxBuffer: 16 * 1024 * 1024,
        windowsHide: true,
        env: buildEnrichedChildEnv({ PYTHONIOENCODING: "utf-8" }),
      },
    );
    stdout = out.stdout;
    stderr = out.stderr;
  } catch (err) {
    const execErr = err as { stdout?: string; stderr?: string; message?: string };
    const outLine = (execErr.stdout ?? "").trim().split(/\r?\n/).filter(Boolean).pop() || "";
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
      new Error(execErr.stderr?.trim().slice(0, 500) || execErr.message || "Error ejecutando transcripción Whisper"),
      { statusCode: 500 },
    );
  }

  const lines = stdout.trim().split(/\r?\n/).filter(Boolean);
  const lastJson = lines[lines.length - 1];
  if (!lastJson) {
    throw new Error(`Whisper returned empty output. stderr: ${stderr.slice(0, 400)}`);
  }

  const parsed = JSON.parse(lastJson) as {
    error?: string;
    language?: string;
    durationSec?: number;
    cues?: unknown[];
  };
  if (parsed.error) {
    throw new Error(`Whisper ASR error: ${parsed.error}`);
  }

  const offset = params.clipStartOffsetSec ?? 0;
  const rawCues = Array.isArray(parsed.cues) ? parsed.cues : [];
  const cues: SubtitleCue[] = rawCues.map((c) => {
    const obj = c as {
      id: string;
      start: number;
      end: number;
      text: string;
      words?: { id: string; text: string; start: number; end: number; emphasis?: string }[];
    };
    return SubtitleCueSchema.parse({
      id: obj.id,
      start: Number((obj.start + offset).toFixed(3)),
      end: Number((obj.end + offset).toFixed(3)),
      text: obj.text,
      words: (obj.words ?? []).map((w) => ({
        id: w.id,
        text: w.text,
        start: Number((w.start + offset).toFixed(3)),
        end: Number((w.end + offset).toFixed(3)),
        emphasis: "normal",
      })),
    });
  });

  return {
    language: parsed.language ?? langArg,
    durationSec: parsed.durationSec ?? 0,
    cues,
  };
}

/**
 * Applies professional FFmpeg audio processing to an existing clip file
 * and writes a clean 48kHz stereo WAV asset.
 */
export async function processAudioWithFfmpeg(params: {
  inputPath: string;
  outPath: string;
  action: AudioProcessAction;
}): Promise<{ durationSec: number }> {
  const { inputPath, outPath, action } = params;
  await fs.mkdir(path.dirname(outPath), { recursive: true });

  if (action === "normalize") {
    // True 2-pass EBU R128 -16 LUFS linear normalization
    let applied2Pass = false;
    try {
      const pass1 = await execFileAsync(
        "ffmpeg",
        [
          "-v", "info",
          "-i", inputPath,
          "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json",
          "-f", "null", "-",
        ],
        { timeout: 60_000, maxBuffer: 8 * 1024 * 1024, windowsHide: true, env: buildEnrichedChildEnv() },
      );
      const m = pass1.stderr.match(/\{[^{}]*"input_i"[^{}]*\}/s);
      if (m) {
        const stats = JSON.parse(m[0]) as Record<string, string>;
        if (stats.input_i && stats.input_i !== "-inf") {
          const af2 =
            `loudnorm=I=-16:TP=-1.5:LRA=11:` +
            `measured_I=${stats.input_i}:measured_TP=${stats.input_tp}:` +
            `measured_LRA=${stats.input_lra}:measured_thresh=${stats.input_thresh}:` +
            `offset=${stats.target_offset}:linear=true`;
          await execFileAsync(
            "ffmpeg",
            ["-y", "-v", "error", "-i", inputPath, "-af", af2, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", outPath],
            { timeout: 60_000, maxBuffer: 8 * 1024 * 1024, windowsHide: true, env: buildEnrichedChildEnv() },
          );
          applied2Pass = true;
        }
      }
    } catch {
      applied2Pass = false;
    }
    if (!applied2Pass) {
      await execFileAsync(
        "ffmpeg",
        ["-y", "-v", "error", "-i", inputPath, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", outPath],
        { timeout: 60_000, maxBuffer: 8 * 1024 * 1024, windowsHide: true, env: buildEnrichedChildEnv() },
      );
    }
  } else {
    const filterByAction: Record<Exclude<AudioProcessAction, "normalize">, string> = {
      denoise: "highpass=f=75,afftdn=nf=-25:tn=1",
      voice_enhance:
        "highpass=f=80,afftdn=nf=-22:tn=1,equalizer=f=240:t=q:w=1.2:g=-2,equalizer=f=3200:t=q:w=1.2:g=3,acompressor=threshold=-20dB:ratio=3:attack=8:release=120,loudnorm=I=-16:TP=-1.5:LRA=9",
      trim_silence:
        "silenceremove=start_periods=1:start_silence=0.1:start_threshold=-42dB:stop_periods=-1:stop_duration=0.45:stop_threshold=-42dB",
      deess_warm:
        "highpass=f=65,equalizer=f=180:t=q:w=1.1:g=2.2,equalizer=f=6800:t=q:w=2.0:g=-4.5,acompressor=threshold=-18dB:ratio=2.4:attack=10:release=110,loudnorm=I=-16:TP=-1.5:LRA=9",
      fade_clean:
        "highpass=f=60,afade=t=in:st=0:d=0.04,areverse,afade=t=in:st=0:d=0.08,areverse,loudnorm=I=-16:TP=-1.5:LRA=11",
    };

    await execFileAsync(
      "ffmpeg",
      [
        "-y", "-v", "error",
        "-i", inputPath,
        "-af", filterByAction[action],
        "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
        outPath,
      ],
      { timeout: 90_000, windowsHide: true, env: buildEnrichedChildEnv() },
    );
  }

  const durationSec = (await probeAudioDurationSec(outPath)) ?? 1;
  return { durationSec };
}

/**
 * Synthesizes crisp procedural transition SFX WAVs via FFmpeg lavfi so any CapCut-style
 * transition-with-sound works immediately offline with zero external dependencies.
 */
export async function synthesizeTransitionSfxWav(
  preset: Exclude<TransitionSfxPreset, "none">,
  outPath: string,
): Promise<{ durationSec: number }> {
  await fs.mkdir(path.dirname(outPath), { recursive: true });

  const specs: Record<Exclude<TransitionSfxPreset, "none">, { input: string; af: string; dur: number }> = {
    whoosh: {
      input: "anoisesrc=color=pink:duration=0.48:amplitude=0.75",
      af: "bandpass=f=900:w=700,afade=t=in:st=0:d=0.16,afade=t=out:st=0.22:d=0.26,volume=1.1",
      dur: 0.48,
    },
    whoosh_deep: {
      input: "anoisesrc=color=brown:duration=0.65:amplitude=0.85",
      af: "lowpass=f=520,afade=t=in:st=0:d=0.2,afade=t=out:st=0.28:d=0.37,volume=1.3",
      dur: 0.65,
    },
    whip: {
      input: "anoisesrc=color=white:duration=0.28:amplitude=0.8",
      af: "bandpass=f=1800:w=1400,afade=t=in:st=0:d=0.05,afade=t=out:st=0.09:d=0.19,volume=1.15",
      dur: 0.28,
    },
    zoom_whoosh: {
      input: "aevalsrc=0.45*sin(2*PI*(140+620*t)*t)+0.35*random(0):d=0.42:s=48000",
      af: "lowpass=f=1600,afade=t=in:st=0:d=0.12,afade=t=out:st=0.18:d=0.24",
      dur: 0.42,
    },
    glitch: {
      input: "aevalsrc=0.5*sin(2*PI*(180+1400*floor(mod(t*28,5)))*t)*gt(sin(2*PI*34*t),0):d=0.32:s=48000",
      af: "highpass=f=160,afade=t=out:st=0.16:d=0.16,volume=0.85",
      dur: 0.32,
    },
    flash: {
      input: "aevalsrc=0.5*sin(2*PI*1320*t)*exp(-7*t)+0.35*sin(2*PI*2640*t)*exp(-10*t):d=0.45:s=48000",
      af: "afade=t=in:st=0:d=0.015,afade=t=out:st=0.18:d=0.27",
      dur: 0.45,
    },
    shimmer_gold: {
      input: "aevalsrc=0.3*sin(2*PI*880*t)+0.25*sin(2*PI*1318.5*t)+0.2*sin(2*PI*1760*t):d=0.75:s=48000",
      af: "afade=t=in:st=0:d=0.12,afade=t=out:st=0.25:d=0.5,volume=0.95",
      dur: 0.75,
    },
    impact: {
      input: "aevalsrc=0.85*sin(2*PI*(110*exp(-4*t)+42)*t)*exp(-4.5*t)+0.3*random(0)*exp(-14*t):d=0.55:s=48000",
      af: "lowpass=f=480,afade=t=out:st=0.28:d=0.27,volume=1.1",
      dur: 0.55,
    },
  };

  const spec = specs[preset];
  await execFileAsync(
    "ffmpeg",
    [
      "-y", "-v", "error",
      "-f", "lavfi", "-i", spec.input,
      "-af", spec.af,
      "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
      outPath,
    ],
    { timeout: 20_000, windowsHide: true, env: buildEnrichedChildEnv() },
  );

  return { durationSec: (await probeAudioDurationSec(outPath)) ?? spec.dur };
}

// ============================================================================
// AUTO JUMP-CUT (FFMPEG SILENCEDETECT)
// ============================================================================

export interface SilenceSpan {
  start: number;
  end: number;
  duration: number;
}

export interface SpeechSegment {
  start: number;
  end: number;
  duration: number;
}

/**
 * Detects silence regions in an audio file using FFmpeg's `silencedetect` filter.
 */
export async function detectAudioSilences(params: {
  inputPath: string;
  noiseDb?: number;
  minSilenceSec?: number;
}): Promise<{ durationSec: number; silences: SilenceSpan[] }> {
  const noiseDb = Math.max(-70, Math.min(-10, params.noiseDb ?? -36));
  const minSilenceSec = Math.max(0.1, Math.min(5, params.minSilenceSec ?? 0.45));
  const durationSec = (await probeAudioDurationSec(params.inputPath)) ?? 0;

  const { stderr } = await execFileAsync(
    "ffmpeg",
    [
      "-v",
      "info",
      "-i",
      params.inputPath,
      "-af",
      `silencedetect=noise=${noiseDb}dB:d=${minSilenceSec.toFixed(2)}`,
      "-f",
      "null",
      "-",
    ],
    { timeout: 60_000, maxBuffer: 8 * 1024 * 1024, windowsHide: true, env: buildEnrichedChildEnv() },
  );

  const silences: SilenceSpan[] = [];
  let pendingStart: number | null = null;
  for (const line of stderr.split(/\r?\n/)) {
    const mStart = line.match(/silence_start:\s*([0-9.]+)/);
    if (mStart) {
      pendingStart = Number.parseFloat(mStart[1]!);
      continue;
    }
    const mEnd = line.match(/silence_end:\s*([0-9.]+)\s*\|\s*silence_duration:\s*([0-9.]+)/);
    if (mEnd) {
      const end = Number.parseFloat(mEnd[1]!);
      const dur = Number.parseFloat(mEnd[2]!);
      const start = pendingStart !== null ? pendingStart : Math.max(0, end - dur);
      silences.push({
        start: Number(start.toFixed(3)),
        end: Number(end.toFixed(3)),
        duration: Number(Math.max(0, end - start).toFixed(3)),
      });
      pendingStart = null;
    }
  }
  if (pendingStart !== null && durationSec > pendingStart + 0.05) {
    silences.push({
      start: Number(pendingStart.toFixed(3)),
      end: Number(durationSec.toFixed(3)),
      duration: Number((durationSec - pendingStart).toFixed(3)),
    });
  }

  return { durationSec, silences };
}

/**
 * Converts detected silences into kept speech segments with smooth edge padding,
 * and computes a time-remapping function so subtitles & scenes stay 1:1 synced after jump-cutting.
 */
export function buildJumpCutSegments(params: {
  clipStart: number;
  clipDuration: number;
  trimStart: number;
  silences: readonly SilenceSpan[];
  padSec?: number;
  minSpeechSec?: number;
}): {
  segments: { srcTrimStart: number; duration: number; newStart: number }[];
  removedSec: number;
  newTotalDuration: number;
  remapGlobalTime: (t: number) => number;
} {
  const pad = Math.max(0, Math.min(0.3, params.padSec ?? 0.07));
  const minSpeech = Math.max(0.05, params.minSpeechSec ?? 0.12);
  const windowStart = params.trimStart;
  const windowEnd = params.trimStart + params.clipDuration;

  const clippedSilences = params.silences
    .map((s) => ({
      start: Math.max(windowStart, s.start + pad),
      end: Math.min(windowEnd, s.end - pad),
    }))
    .filter((s) => s.end > s.start + 0.03)
    .sort((a, b) => a.start - b.start);

  const keptRaw: SpeechSegment[] = [];
  let cursor = windowStart;
  for (const sil of clippedSilences) {
    if (sil.start > cursor) {
      keptRaw.push({ start: cursor, end: sil.start, duration: sil.start - cursor });
    }
    cursor = Math.max(cursor, sil.end);
  }
  if (windowEnd > cursor) {
    keptRaw.push({ start: cursor, end: windowEnd, duration: windowEnd - cursor });
  }

  const kept = keptRaw.filter((s) => s.duration >= minSpeech);
  if (kept.length === 0) {
    return {
      segments: [{ srcTrimStart: params.trimStart, duration: params.clipDuration, newStart: params.clipStart }],
      removedSec: 0,
      newTotalDuration: params.clipDuration,
      remapGlobalTime: (t) => t,
    };
  }

  let outCursor = params.clipStart;
  const segments = kept.map((seg) => {
    const item = {
      srcTrimStart: Number(seg.start.toFixed(3)),
      duration: Number(seg.duration.toFixed(3)),
      newStart: Number(outCursor.toFixed(3)),
      oldGlobalStart: params.clipStart + (seg.start - params.trimStart),
      oldGlobalEnd: params.clipStart + (seg.end - params.trimStart),
    };
    outCursor += seg.duration;
    return item;
  });

  const newTotalDuration = Number((outCursor - params.clipStart).toFixed(3));
  const removedSec = Number(Math.max(0, params.clipDuration - newTotalDuration).toFixed(3));

  const remapGlobalTime = (t: number): number => {
    if (t <= params.clipStart) return t;
    const oldEnd = params.clipStart + params.clipDuration;
    if (t >= oldEnd) return Number(Math.max(params.clipStart, t - removedSec).toFixed(3));
    for (const seg of segments) {
      if (t <= seg.oldGlobalStart) {
        return seg.newStart;
      }
      if (t <= seg.oldGlobalEnd) {
        return Number((seg.newStart + (t - seg.oldGlobalStart)).toFixed(3));
      }
    }
    return Number((params.clipStart + newTotalDuration).toFixed(3));
  };

  return {
    segments: segments.map(({ srcTrimStart, duration, newStart }) => ({ srcTrimStart, duration, newStart })),
    removedSec,
    newTotalDuration,
    remapGlobalTime,
  };
}

// ============================================================================
// BEAT GRID & BPM DETECTOR (PURE NODE + FFMPEG PCM ENERGY ONSET DETECTOR)
// ============================================================================

export interface BeatGridDetectionResult {
  bpm: number;
  beats: number[];
  strongBeats: number[];
  durationSec: number;
}

/**
 * Decodes an audio file to low-rate mono 16-bit PCM via FFmpeg and detects BPM + beat timestamps
 * using energy-flux onset detection and autocorrelation (zero Python/librosa dependency).
 */
export async function detectAudioBeats(params: {
  inputPath: string;
  clipStartSec?: number;
  trimStartSec?: number;
  clipDurationSec?: number;
}): Promise<BeatGridDetectionResult> {
  const sampleRate = 11025;
  const args = ["-v", "error"];
  if (params.trimStartSec && params.trimStartSec > 0) {
    args.push("-ss", params.trimStartSec.toFixed(3));
  }
  args.push("-i", params.inputPath);
  if (params.clipDurationSec && params.clipDurationSec > 0) {
    args.push("-t", Math.min(300, params.clipDurationSec).toFixed(3));
  } else {
    args.push("-t", "300");
  }
  args.push("-ac", "1", "-ar", String(sampleRate), "-f", "s16le", "pipe:1");

  const { stdout } = await execFileAsync("ffmpeg", args, {
    encoding: "buffer",
    timeout: 45_000,
    maxBuffer: 32 * 1024 * 1024,
    windowsHide: true,
    env: buildEnrichedChildEnv(),
  });

  const buf = Buffer.isBuffer(stdout) ? stdout : Buffer.from(stdout);
  const sampleCount = Math.floor(buf.byteLength / 2);
  const durationSec = sampleCount / sampleRate;
  const offsetSec = params.clipStartSec ?? 0;

  if (sampleCount < sampleRate * 0.8) {
    return { bpm: 120, beats: [], strongBeats: [], durationSec };
  }

  // Compute short-time RMS energy envelope in 23ms frames (~43.06 fps)
  const hopSize = 256;
  const frameRate = sampleRate / hopSize;
  const numFrames = Math.floor(sampleCount / hopSize);
  const energy = new Float32Array(numFrames);

  for (let f = 0; f < numFrames; f++) {
    let sumSq = 0;
    const base = f * hopSize;
    for (let i = 0; i < hopSize; i++) {
      const s = buf.readInt16LE((base + i) * 2) / 32768;
      sumSq += s * s;
    }
    energy[f] = Math.sqrt(sumSq / hopSize);
  }

  // Half-wave rectified first-order difference = onset strength curve
  const onset = new Float32Array(numFrames);
  let meanOnset = 0;
  for (let f = 1; f < numFrames; f++) {
    const diff = Math.max(0, energy[f]! - energy[f - 1]!);
    onset[f] = diff;
    meanOnset += diff;
  }
  meanOnset /= Math.max(1, numFrames);

  // Autocorrelation over musical tempo range [65..185 BPM]
  const minLag = Math.max(4, Math.floor((60 / 185) * frameRate));
  const maxLag = Math.min(numFrames - 2, Math.ceil((60 / 65) * frameRate));
  let bestLag = Math.round((60 / 120) * frameRate);
  let bestScore = -1;

  for (let lag = minLag; lag <= maxLag; lag++) {
    let corr = 0;
    const limit = numFrames - lag;
    for (let i = 0; i < limit; i++) {
      corr += onset[i]! * onset[i + lag]!;
    }
    // Slight Gaussian prior favoring 95..140 BPM to avoid half/double-time drift
    const candBpm = (60 * frameRate) / lag;
    const prior = Math.exp(-0.5 * Math.pow((candBpm - 118) / 48, 2));
    const score = (corr / Math.max(1, limit)) * (0.75 + 0.25 * prior);
    if (score > bestScore) {
      bestScore = score;
      bestLag = lag;
    }
  }

  let bpm = Number(((60 * frameRate) / bestLag).toFixed(1));
  if (!Number.isFinite(bpm) || bpm < 60 || bpm > 200) bpm = 120;

  // Find best phase offset aligning the regular beat grid to strongest onsets
  const beatPeriodFrames = (60 / bpm) * frameRate;
  let bestPhase = 0;
  let bestPhaseScore = -1;
  const phaseSteps = Math.max(1, Math.round(beatPeriodFrames));
  for (let p = 0; p < phaseSteps; p++) {
    let score = 0;
    for (let pos = p; pos < numFrames; pos += beatPeriodFrames) {
      const idx = Math.round(pos);
      if (idx >= 0 && idx < numFrames) {
        score += onset[idx]!;
      }
    }
    if (score > bestPhaseScore) {
      bestPhaseScore = score;
      bestPhase = p;
    }
  }

  // Refine each beat slightly toward local onset peak within ±70ms
  const searchRadius = Math.max(1, Math.round(0.07 * frameRate));
  const beats: number[] = [];
  const strongBeats: number[] = [];
  let beatIdx = 0;
  for (let pos = bestPhase; pos < numFrames; pos += beatPeriodFrames) {
    const center = Math.round(pos);
    let peakIdx = center;
    let peakVal = onset[center] ?? 0;
    for (let d = -searchRadius; d <= searchRadius; d++) {
      const j = center + d;
      if (j >= 0 && j < numFrames && onset[j]! > peakVal * 1.15) {
        peakVal = onset[j]!;
        peakIdx = j;
      }
    }
    const sec = Number((offsetSec + peakIdx / frameRate).toFixed(3));
    if (beats.length === 0 || sec > beats[beats.length - 1]! + 0.12) {
      beats.push(sec);
      if (beatIdx % 4 === 0 || peakVal > meanOnset * 3.2) {
        strongBeats.push(sec);
      }
      beatIdx++;
    }
  }

  return {
    bpm,
    beats,
    strongBeats,
    durationSec: Number(durationSec.toFixed(3)),
  };
}
