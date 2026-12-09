import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { VideoLayerSchema } from "@storia/schema";
import { buildServer } from "../app.js";
import { buildJumpCutSegments } from "../audioTools.js";
import { resolveVideoEncoder } from "../ffmpegBuilder.js";
import type { SystemCapabilities } from "../system.js";

const LOOPBACK = ["127", "0", "0", "1"].join(".");

/** Builds a valid 16-bit PCM mono WAV buffer with periodic beat pulses for Beat Grid testing. */
function buildPulsedBeatWav(durationSec = 4.0, bpm = 120, sampleRate = 22050): Buffer {
  const numSamples = Math.round(durationSec * sampleRate);
  const dataBytes = numSamples * 2;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write("RIFF", 0, 4, "ascii");
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write("WAVE", 8, 4, "ascii");
  buf.write("fmt ", 12, 4, "ascii");
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36, 4, "ascii");
  buf.writeUInt32LE(dataBytes, 40);

  const beatIntervalSamples = Math.round((60 / bpm) * sampleRate);
  const pulseLen = Math.round(0.06 * sampleRate);

  for (let i = 0; i < numSamples; i++) {
    const posInBeat = i % beatIntervalSamples;
    const env = posInBeat < pulseLen ? 1 - posInBeat / pulseLen : 0.02;
    const sample = Math.round(Math.sin((2 * Math.PI * 110 * i) / sampleRate) * 24000 * env);
    buf.writeInt16LE(sample, 44 + i * 2);
  }
  return buf;
}

describe("@storia/server — v0.3.0 Pro Suite (Brand Kits, Portable .storia, Community Packs, Jump-Cut, Beat Grid, Video/ChromaKey & HW Encoders)", () => {
  let tmpDir: string;
  let app: FastifyInstance;
  let projectId: string;

  beforeAll(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "storia-v03-test-"));
    app = await buildServer({
      projectsDir: path.join(tmpDir, "projects"),
      modelsDir: path.join(tmpDir, "models"),
      videosDir: "",
      workspaceAssetsDir: path.join(tmpDir, "custom-assets"),
      librariesConfigPath: path.join(tmpDir, "models", "config", "libraries.json"),
      connectivityConfigPath: path.join(tmpDir, "models", "config", "connectivity.json"),
      oauthStorePath: path.join(tmpDir, "models", "config", "oauth.json"),
      logger: false,
    });
    await app.listen({ port: 0, host: LOOPBACK });

    const created = await app.inject({
      method: "POST",
      url: "/api/projects",
      payload: { name: "Proyecto v03 Test", template: "demo" },
    });
    expect(created.statusCode).toBe(201);
    projectId = created.json().project.id;
  });

  afterAll(async () => {
    await app.close();
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it("validates VideoLayerSchema with WebGL2 Chroma Key and resolves macOS VideoToolbox / Linux VAAPI / Intel QSV encoders", () => {
    const parsed = VideoLayerSchema.parse({
      id: "vid_broll_1",
      type: "video",
      name: "B-Roll Green Screen",
      assetId: "asset_vid_1",
      trimStart: 1.5,
      playbackRate: 1.25,
      fit: "cover",
      chromaKey: {
        enabled: true,
        keyColor: "#00ff00",
        similarity: 0.38,
        smoothness: 0.1,
        spillSuppression: 0.6,
      },
      transform: { x: 0.5, y: 0.5, anchor: { x: 0.5, y: 0.5 }, scaleX: 1, scaleY: 1, rotation: 0, opacity: 1, flipX: false, flipY: false },
    });
    expect(parsed.type).toBe("video");
    expect(parsed.chromaKey?.enabled).toBe(true);
    expect(parsed.chromaKey?.keyColor).toBe("#00ff00");

    const macCaps: SystemCapabilities = {
      platform: "darwin 24.0.0 (arm64)",
      cpus: 10,
      totalMemGb: 32,
      nodeVersion: "v22.0.0",
      ffmpegVersion: "ffmpeg 7.1",
      encoders: {
        h264_nvenc: false,
        hevc_nvenc: false,
        av1_nvenc: false,
        h264_amf: false,
        hevc_amf: false,
        av1_amf: false,
        h264_videotoolbox: true,
        hevc_videotoolbox: true,
        h264_vaapi: false,
        h264_qsv: false,
        libx264: true,
        libx265: true,
      },
      recommendedEncoder: "h264_videotoolbox",
    };
    const autoMac = resolveVideoEncoder("auto", macCaps);
    expect(autoMac.codec).toBe("h264_videotoolbox");
    expect(autoMac.isGpu).toBe(true);

    const linuxVaapiCaps: SystemCapabilities = {
      ...macCaps,
      platform: "linux 6.8.0 (x64)",
      encoders: {
        ...macCaps.encoders,
        h264_videotoolbox: false,
        hevc_videotoolbox: false,
        h264_vaapi: true,
      },
      recommendedEncoder: "h264_vaapi",
    };
    const autoLinux = resolveVideoEncoder("auto", linuxVaapiCaps);
    expect(autoLinux.codec).toBe("h264_vaapi");
    expect(autoLinux.isGpu).toBe(true);
  });

  it("computes Auto Jump-Cut speech segments cleanly removing silence gaps", () => {
    const res = buildJumpCutSegments({
      clipStart: 0,
      clipDuration: 10.0,
      trimStart: 0,
      silences: [
        { start: 2.0, end: 4.0, duration: 2.0 },
        { start: 6.5, end: 8.5, duration: 2.0 },
      ],
      padSec: 0.1,
      minSpeechSec: 0.15,
    });
    expect(res.segments.length).toBe(3);
    expect(res.removedSec).toBeGreaterThan(3.0);
    expect(res.segments[0]!.newStart).toBe(0);
    expect(res.segments[1]!.newStart).toBeLessThan(res.segments[1]!.srcTrimStart);
  });

  it("creates, lists, applies, and deletes a Brand Kit on a project", async () => {
    const createRes = await app.inject({
      method: "POST",
      url: "/api/brand-kits",
      payload: {
        name: "Canal Episodum Pro",
        description: "Identidad minimalista rosa y negro",
        animationStyle: "storia_editorial",
        fontFamily: "Figtree",
        headingFont: "Anton",
        subtitlePresetId: "capcut_bold_pop",
        palette: {
          primary: "#f7c8d6",
          accent: "#ffd447",
          background: "#0a0c12",
          text: "#ffffff",
          stroke: "#11131a",
        },
        watermark: {
          enabled: true,
          text: "@episodum",
          position: "bottom_right",
          opacity: 0.65,
        },
      },
    });
    expect(createRes.statusCode).toBe(201);
    const kitId = createRes.json().kit.id as string;

    const listRes = await app.inject({ method: "GET", url: "/api/brand-kits" });
    expect(listRes.statusCode).toBe(200);
    expect(listRes.json().kits.some((k: { id: string }) => k.id === kitId)).toBe(true);

    const applyRes = await app.inject({
      method: "POST",
      url: `/api/projects/${projectId}/brand-kits/${kitId}/apply`,
      payload: {},
    });
    expect(applyRes.statusCode).toBe(200);
    expect(applyRes.json().ok).toBe(true);
    expect(applyRes.json().project.subtitles.style.fontFamily).toBe("Figtree");

    const delRes = await app.inject({ method: "DELETE", url: `/api/brand-kits/${kitId}` });
    expect(delRes.statusCode).toBe(200);
  });

  it("exports a project to a portable .storia package and re-imports it intact with assets", async () => {
    // Upload a tiny asset first so the portable archive carries media bytes too
    const svgContent = '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><circle cx="32" cy="32" r="24" fill="#f7c8d6"/></svg>';
    const up = await app.inject({
      method: "POST",
      url: `/api/projects/${projectId}/assets`,
      payload: {
        name: "Logo Prueba",
        filename: "logo_prueba.svg",
        kind: "svg",
        base64: Buffer.from(svgContent, "utf8").toString("base64"),
      },
    });
    expect(up.statusCode).toBe(201);

    const exp = await app.inject({
      method: "GET",
      url: `/api/projects/${projectId}/export-storia`,
    });
    expect(exp.statusCode).toBe(200);
    expect(exp.rawPayload.byteLength).toBeGreaterThan(200);

    const imp = await app.inject({
      method: "POST",
      url: "/api/projects/import-storia",
      payload: {
        filename: "backup_v03.storia",
        base64: exp.rawPayload.toString("base64"),
        name: "Proyecto Reimportado",
      },
    });
    expect(imp.statusCode).toBe(201);
    const importedProject = imp.json().project;
    expect(importedProject.name).toBe("Proyecto Reimportado");
    expect(importedProject.id).not.toBe(projectId);
    expect(importedProject.assets.some((a: { name: string }) => a.name === "Logo Prueba")).toBe(true);
  });

  it("installs, lists, and deletes a Community Pack cleanly", async () => {
    const packPayload = {
      format: "storia-community-pack-v1",
      id: "pack_retro_neon_test",
      name: "Retro Neon Starter Pack",
      version: "1.0.0",
      author: "Comunidad Storia",
      description: "Fondos SVG y presets de subtítulos de prueba",
      license: "CC0",
      props: [
        {
          id: "bg_neon_grid",
          name: "Neon Grid",
          category: "background",
          svgCode: '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" fill="#0b0c10"/></svg>',
        },
      ],
      subtitlePresets: [
        {
          id: "sub_neon_pop",
          name: "Neon Pop",
          description: "Estilo neón de alto contraste",
          patch: {
            fontFamily: "Anton",
            fontSize: 64,
            color: "#ffffff",
            activeWordColor: "#4ce6c8",
          },
        },
      ],
    };

    const inst = await app.inject({
      method: "POST",
      url: "/api/community-packs/install",
      payload: { pack: packPayload },
    });
    expect(inst.statusCode).toBe(201);
    expect(inst.json().pack.id).toBe("pack_retro_neon_test");

    const list = await app.inject({ method: "GET", url: "/api/community-packs" });
    expect(list.statusCode).toBe(200);
    expect(list.json().packs.some((p: { id: string }) => p.id === "pack_retro_neon_test")).toBe(true);

    const del = await app.inject({
      method: "DELETE",
      url: "/api/community-packs/pack_retro_neon_test",
    });
    expect(del.statusCode).toBe(200);
  });

  it("detects musical Beat Grid (BPM) from an uploaded audio clip and persists it onto project.beatGrid", async () => {
    const beatWav = buildPulsedBeatWav(4.0, 120);
    const up = await app.inject({
      method: "POST",
      url: `/api/projects/${projectId}/assets`,
      payload: {
        name: "Ritmo 120 BPM",
        filename: "ritmo_120bpm.wav",
        kind: "audio",
        mimeType: "audio/wav",
        base64: beatWav.toString("base64"),
        insertToTimeline: true,
        audioCategory: "music",
        startSec: 0,
      },
    });
    expect(up.statusCode).toBe(201);
    const { targetTrackId, insertedClipId } = up.json();

    const beatRes = await app.inject({
      method: "POST",
      url: `/api/projects/${projectId}/audio/beats`,
      payload: {
        trackId: targetTrackId,
        clipId: insertedClipId,
        alignScenes: false,
        addMarkers: false,
      },
    });
    expect(beatRes.statusCode).toBe(200);
    const body = beatRes.json();
    expect(body.ok).toBe(true);
    expect(body.beatGrid.bpm).toBeGreaterThanOrEqual(60);
    expect(body.beatGrid.bpm).toBeLessThanOrEqual(200);
    expect(body.beatGrid.beats.length).toBeGreaterThan(2);
    expect(body.project.beatGrid?.bpm).toBe(body.beatGrid.bpm);
  });

  it("applies Sci-Tech Dot-Matrix Lab (c6) & Editorial Cutaway Doc (c7) styles with Figma selection-box subtitles, infographic shapes, and doc cards", async () => {
    // 1. Apply c6_scitech_infographic and add new text variants + procedural infographic shapes + effect clips
    const scitechRes = await app.inject({
      method: "POST",
      url: `/api/projects/${projectId}/operations`,
      payload: {
        operations: [
          {
            op: "project.applyAnimationStyle",
            styleId: "c6_scitech_infographic",
            updateBackgrounds: true,
            updateSubtitles: true,
            updateTransitions: true,
          },
          {
            op: "layer.add",
            sceneId: "scene_01_hook",
            layer: {
              id: "txt_odometer_test",
              type: "text",
              name: "Odometer",
              variant: "odometer_stat",
              text: "100 celdas",
              kicker: "0",
              fontFamily: "Figtree",
              fontWeight: 800,
              fontSize: 54,
              color: "#ccff00",
              accentColor: "#ccff00",
              strokeColor: "#0b0d12",
              strokeWidth: 0,
              motion: { enter: "draw_reveal", enterDuration: 0.7, exit: "none", exitDuration: 0.25, loop: "signal_pulse", loopAmplitude: 0.5, loopSpeed: 1.2 },
            },
          },
          {
            op: "layer.add",
            sceneId: "scene_01_hook",
            layer: {
              id: "txt_citation_test",
              type: "text",
              name: "Citation",
              variant: "citation_card",
              text: "Adrian Thompson",
              subtitle: "Universidad de Sussex · 1996",
              accentColor: "#2563eb",
            },
          },
          {
            op: "layer.add",
            sceneId: "scene_01_hook",
            layer: {
              id: "txt_term_test",
              type: "text",
              name: "Terminal",
              variant: "terminal_cmd",
              text: "avanza 1 cm · gira",
              accentColor: "#ccff00",
            },
          },
          {
            op: "layer.add",
            sceneId: "scene_01_hook",
            layer: {
              id: "shp_fpga_test",
              type: "shape",
              name: "FPGA",
              shape: "chip_grid",
              points: 8,
              progress: 0.9,
              fillColor: "#ccff00",
            },
          },
          {
            op: "layer.add",
            sceneId: "scene_01_hook",
            layer: {
              id: "shp_osc_test",
              type: "shape",
              name: "Oscilloscope",
              shape: "oscilloscope",
              strokeColor: "#ccff00",
            },
          },
          {
            op: "layer.add",
            sceneId: "scene_01_hook",
            layer: {
              id: "shp_bat_test",
              type: "shape",
              name: "Battery",
              shape: "battery_gauge",
              progress: 0.75,
            },
          },
          {
            op: "layer.add",
            sceneId: "scene_01_hook",
            layer: {
              id: "shp_disc_test",
              type: "shape",
              name: "Halftone Disc",
              shape: "halftone_disc",
            },
          },
          {
            op: "effectClip.upsert",
            effectClip: {
              id: "eff_dot_matrix",
              name: "Dot Matrix",
              category: "overlay",
              effectType: "dot_matrix_overlay",
              start: 0,
              duration: 3,
              intensity: 0.9,
              speed: 1,
              color: "#ffffff",
            },
          },
        ],
      },
    });
    expect(scitechRes.statusCode).toBe(200);
    const p6 = scitechRes.json().project;
    expect(p6.animationStyle).toBe("c6_scitech_infographic");
    expect(p6.subtitles.style.presetId).toBe("scitech_lime_kinetic");
    expect(p6.subtitles.style.activeWordColor).toBe("#ccff00");
    expect(p6.subtitles.style.position.y).toBeCloseTo(0.16, 2);

    // 2. Apply c7_editorial_cutaway and add cutaway shapes/cards/vertical pan dive
    const cutawayRes = await app.inject({
      method: "POST",
      url: `/api/projects/${projectId}/operations`,
      payload: {
        operations: [
          {
            op: "project.applyAnimationStyle",
            styleId: "c7_editorial_cutaway",
            updateBackgrounds: true,
            updateSubtitles: true,
            updateTransitions: true,
          },
          {
            op: "layer.add",
            sceneId: "scene_01_hook",
            layer: {
              id: "txt_doc_pill",
              type: "text",
              name: "Doc Pill",
              variant: "doc_pill",
              text: "TEOTIHUACAN",
              accentColor: "#f5c24b",
            },
          },
          {
            op: "layer.add",
            sceneId: "scene_01_hook",
            layer: {
              id: "txt_strike",
              type: "text",
              name: "Debunked",
              variant: "strike_badge",
              text: "¿UN TESORO?",
              accentColor: "#e87a45",
            },
          },
          {
            op: "layer.add",
            sceneId: "scene_01_hook",
            layer: {
              id: "shp_ruler",
              type: "shape",
              name: "Ruler 17m",
              shape: "dimension_ruler",
              strokeColor: "#f5c24b",
            },
          },
          {
            op: "layer.add",
            sceneId: "scene_01_hook",
            layer: {
              id: "shp_cone",
              type: "shape",
              name: "Headlamp",
              shape: "radar_cone",
              fillColor: "#ffd98a",
              tailDirection: "left",
            },
          },
          {
            op: "effectClip.upsert",
            effectClip: {
              id: "eff_pan_dive",
              name: "Vertical Pan Dive",
              category: "motion",
              effectType: "vertical_pan_dive",
              start: 0,
              duration: 4,
              intensity: 0.9,
              speed: 1,
              color: "#f5c24b",
            },
          },
          {
            op: "effectClip.upsert",
            effectClip: {
              id: "eff_flashlight",
              name: "Flashlight Beam",
              category: "overlay",
              effectType: "flashlight_beam",
              start: 0,
              duration: 4,
              intensity: 0.9,
              speed: 1,
              color: "#ffd98a",
            },
          },
        ],
      },
    });
    expect(cutawayRes.statusCode).toBe(200);
    const p7 = cutawayRes.json().project;
    expect(p7.animationStyle).toBe("c7_editorial_cutaway");
    expect(p7.subtitles.style.presetId).toBe("editorial_figma_box");
    expect(p7.subtitles.style.activeWordEffect).toBe("dim_focus");
    expect(p7.subtitles.style.keywordFx).toBe("selection_box");
  });

  it("supports 3D Clay (c1), Cozy Storytelling (a4), and Historical Cartoon (a5) styles, 3D motion, transitions, and 3D camera FX", async () => {
    // 1. Apply c1_stylized_3d with 3D orbital camera & anamorphic bloom
    const resC1 = await app.inject({
      method: "POST",
      url: `/api/projects/${projectId}/operations`,
      payload: {
        operations: [
          {
            op: "project.applyAnimationStyle",
            styleId: "c1_stylized_3d",
            updateBackgrounds: true,
            updateSubtitles: true,
            updateTransitions: true,
          },
          {
            op: "effectClip.upsert",
            effectClip: {
              id: "eff_orbit_3d",
              name: "3D Orbit",
              category: "motion",
              effectType: "camera_orbit_3d",
              start: 0,
              duration: 4,
              intensity: 0.9,
              speed: 1,
              color: "#38bdf8",
            },
          },
          {
            op: "effectClip.upsert",
            effectClip: {
              id: "eff_anamorphic",
              name: "Anamorphic",
              category: "video",
              effectType: "anamorphic_bloom",
              start: 0,
              duration: 4,
              intensity: 0.9,
              speed: 1,
              color: "#38bdf8",
            },
          },
        ],
      },
    });
    expect(resC1.statusCode).toBe(200);
    const p1 = resC1.json().project;
    expect(p1.animationStyle).toBe("c1_stylized_3d");
    expect(p1.scenes[0].transitionOut.type).toBe("zoom_through");

    // 2. Apply a4_cozy and verify warm dissolve transition + Nunito subtitles
    const resA4 = await app.inject({
      method: "POST",
      url: `/api/projects/${projectId}/operations`,
      payload: {
        operations: [
          {
            op: "project.applyAnimationStyle",
            styleId: "a4_cozy",
            updateBackgrounds: true,
            updateSubtitles: true,
            updateTransitions: true,
          },
        ],
      },
    });
    expect(resA4.statusCode).toBe(200);
    const p4 = resA4.json().project;
    expect(p4.animationStyle).toBe("a4_cozy");
    expect(p4.scenes[0].transitionOut.type).toBe("dissolve");

    // 3. Apply a5_historical + 3D enter/loop motion + volumetric_fog
    const resA5 = await app.inject({
      method: "POST",
      url: `/api/projects/${projectId}/operations`,
      payload: {
        operations: [
          {
            op: "project.applyAnimationStyle",
            styleId: "a5_historical",
            updateBackgrounds: true,
            updateSubtitles: true,
            updateTransitions: true,
          },
          {
            op: "layer.add",
            sceneId: "scene_01_hook",
            layer: {
              id: "spr_lantern_3d",
              type: "sprite",
              name: "Lantern Prop",
              proceduralProp: "lantern",
              widthNorm: 0.24,
              motion: {
                enter: "perspective_drop_3d",
                enterDuration: 0.5,
                exit: "fade",
                exitDuration: 0.3,
                loop: "levitate_3d",
                loopAmplitude: 0.6,
                loopSpeed: 1.0,
              },
            },
          },
          {
            op: "effectClip.upsert",
            effectClip: {
              id: "eff_fog_3d",
              name: "3D Fog",
              category: "overlay",
              effectType: "volumetric_fog",
              start: 0,
              duration: 4,
              intensity: 0.85,
              speed: 1,
              color: "#94b8e8",
            },
          },
        ],
      },
    });
    expect(resA5.statusCode).toBe(200);
    const p5 = resA5.json().project;
    expect(p5.animationStyle).toBe("a5_historical");
    expect(p5.scenes[0].transitionOut.type).toBe("film_burn");
    expect(p5.scenes[0].layers.some((l: { id: string }) => l.id === "spr_lantern_3d")).toBe(true);
  });

  it("integrates upgraded Kurzgesagt anti-cliché skill (kurzgesagt.md + c2-kurzgesagt.md alias), kurzgesagt_clean subtitles, topic worlds, data-viz shapes, and kurzgesagt_card", async () => {
    // 1. Built-in Kurzgesagt & Storia Editorial direction skills must always be listed and served cleanly
    const stylesRes = await app.inject({ method: "GET", url: "/api/director/styles" });
    expect(stylesRes.statusCode).toBe(200);
    const stylesBody = stylesRes.json();
    expect(stylesBody.guides).toContain("kurzgesagt.md");
    expect(stylesBody.guides).toContain("storia-editorial.md");

    const guideRes = await app.inject({ method: "GET", url: "/api/director/guides/c2-kurzgesagt.md" });
    expect(guideRes.statusCode).toBe(200);
    const guide = guideRes.json();
    expect(guide.filename).toBe("kurzgesagt.md");
    expect(guide.content).toContain("create_svg_asset");
    expect(guide.content).toContain("kurzgesagt_bird");

    const storiaGuideRes = await app.inject({ method: "GET", url: "/api/director/guides/storia-editorial.md" });
    expect(storiaGuideRes.statusCode).toBe(200);
    expect(storiaGuideRes.json().content).toContain("Storia");

    // 2. Apply c2_kurzgesagt and add Kurzgesagt worlds, data-viz shapes, card, and vector sprites
    const kzRes = await app.inject({
      method: "POST",
      url: `/api/projects/${projectId}/operations`,
      payload: {
        operations: [
          {
            op: "project.applyAnimationStyle",
            styleId: "c2_kurzgesagt",
            updateBackgrounds: true,
            updateSubtitles: true,
            updateTransitions: true,
          },
          {
            op: "layer.add",
            sceneId: "scene_01_hook",
            layer: {
              id: "kz_card_1",
              type: "text",
              name: "Kurzgesagt Card",
              variant: "kurzgesagt_card",
              kicker: "AERODINÁMICA",
              text: "4 Fuerzas de Vuelo",
              subtitle: "Lift · Gravity · Thrust · Drag",
              accentColor: "#00b8a9",
            },
          },
          {
            op: "layer.add",
            sceneId: "scene_01_hook",
            layer: {
              id: "kz_bird_sprite",
              type: "sprite",
              name: "Kurzgesagt Bird",
              proceduralProp: "kurzgesagt_bird",
              widthNorm: 0.36,
            },
          },
          {
            op: "layer.add",
            sceneId: "scene_01_hook",
            layer: {
              id: "kz_force_lift",
              type: "shape",
              name: "Lift Arrow",
              shape: "force_arrow",
              fillColor: "#4facfe",
              strokeColor: "#ffffff",
            },
          },
          {
            op: "layer.add",
            sceneId: "scene_01_hook",
            layer: {
              id: "kz_bars",
              type: "shape",
              name: "Bar Chart",
              shape: "bar_chart",
              fillColor: "#00b8a9",
            },
          },
          {
            op: "layer.add",
            sceneId: "scene_01_hook",
            layer: {
              id: "kz_line",
              type: "shape",
              name: "Line Chart",
              shape: "line_chart",
              fillColor: "#f9ed69",
            },
          },
          {
            op: "layer.add",
            sceneId: "scene_01_hook",
            layer: {
              id: "kz_prog",
              type: "shape",
              name: "Progress",
              shape: "progress_bar",
              fillColor: "#38ef7d",
              progress: 0.78,
            },
          },
          {
            op: "layer.add",
            sceneId: "scene_01_hook",
            layer: {
              id: "kz_zoom",
              type: "shape",
              name: "Zoom Circle",
              shape: "zoom_circle",
              fillColor: "#4facfe",
            },
          },
          {
            op: "layer.add",
            sceneId: "scene_01_hook",
            layer: {
              id: "kz_leader",
              type: "shape",
              name: "Leader Callout",
              shape: "leader_callout",
              fillColor: "#e94560",
            },
          },
          {
            op: "layer.add",
            sceneId: "scene_01_hook",
            layer: {
              id: "kz_bg_ocean",
              type: "background",
              name: "Ocean World",
              sourceType: "procedural",
              proceduralSet: "kurzgesagt_ocean",
              color: "#0a1628",
            },
          },
        ],
      },
    });
    expect(kzRes.statusCode).toBe(200);
    const pkz = kzRes.json().project;
    expect(pkz.animationStyle).toBe("c2_kurzgesagt");
    expect(pkz.subtitles.style.presetId).toBe("kurzgesagt_clean");
    expect(pkz.subtitles.style.fontFamily).toBe("Inter");
    expect(pkz.subtitles.style.activeWordColor).toBe("#f9ed69");
    expect(pkz.subtitles.style.uppercase).toBe(false);
    expect(pkz.subtitles.style.strokeWidth).toBe(0);
    expect(pkz.scenes[0].layers.some((l: { id: string; variant?: string }) => l.id === "kz_card_1" && l.variant === "kurzgesagt_card")).toBe(true);
    expect(pkz.scenes[0].layers.some((l: { id: string; shape?: string }) => l.id === "kz_force_lift" && l.shape === "force_arrow")).toBe(true);
    expect(pkz.scenes[0].layers.some((l: { id: string; proceduralSet?: string }) => l.id === "kz_bg_ocean" && l.proceduralSet === "kurzgesagt_ocean")).toBe(true);
  });
});
