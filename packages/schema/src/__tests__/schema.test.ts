import { describe, expect, it } from "vitest";
import {
  ANIMATION_STYLE_LIST,
  applyProjectOperation,
  applyProjectOperations,
  createDemoProject,
  evaluateEasing,
  evaluateKeyframes,
  FLAGSHIP_ANIMATION_STYLE_LIST,
  getAnimationStylePreset,
  getProjectDuration,
  importLegacyStoriaManifest,
  LayerSchema,
  normalizeAnimationStyleId,
  OPUSCAR_ANIMATION_STYLE_LIST,
  OPUSCAR_CATEGORIES,
  projectLayerToScreen,
  ProjectSchema,
  resolveCameraFramingBase,
  resolveCanvasDimensions,
  resolveSafeZones,
  resolveSceneAtTime,
} from "../index.js";

describe("@storia/schema — primitives & canvas resolution", () => {
  it("resolves exact even dimensions across 9:16, 16:9, 1:1, and custom presets", () => {
    expect(resolveCanvasDimensions({ aspectRatio: "9:16", resolution: "360p" })).toMatchObject({ width: 360, height: 640 });
    expect(resolveCanvasDimensions({ aspectRatio: "9:16", resolution: "1080p" })).toMatchObject({ width: 1080, height: 1920 });
    expect(resolveCanvasDimensions({ aspectRatio: "9:16", resolution: "2k" })).toMatchObject({ width: 1440, height: 2560 });
    expect(resolveCanvasDimensions({ aspectRatio: "9:16", resolution: "4k" })).toMatchObject({ width: 2160, height: 3840 });
    expect(resolveCanvasDimensions({ aspectRatio: "16:9", resolution: "4k" })).toMatchObject({ width: 3840, height: 2160 });
    expect(resolveCanvasDimensions({ aspectRatio: "1:1", resolution: "1080p" })).toMatchObject({ width: 1080, height: 1080 });
    expect(resolveCanvasDimensions({ aspectRatio: "custom", resolution: "custom", customWidth: 1001, customHeight: 777 }))
      .toMatchObject({ width: 1002, height: 778 });
  });

  it("returns calibrated safe zones per aspect ratio", () => {
    expect(resolveSafeZones("9:16")).toHaveLength(2);
    expect(resolveSafeZones("16:9")[0]?.label).toContain("Broadcast");
    expect(resolveSafeZones("1:1")[0]?.label).toContain("Square");
  });
});

describe("@storia/schema — keyframes & easing evaluation", () => {
  it("evaluates linear, step, spring, and cubicBezier curves deterministically", () => {
    expect(evaluateEasing(0.5, "linear")).toBeCloseTo(0.5, 5);
    expect(evaluateEasing(0.99, "step")).toBe(0);
    expect(evaluateEasing(1.0, "step")).toBe(1);
    expect(evaluateEasing(0, "cubicBezier", [0.25, 0.1, 0.25, 1])).toBe(0);
    expect(evaluateEasing(1, "cubicBezier", [0.25, 0.1, 0.25, 1])).toBe(1);
    expect(evaluateEasing(0.5, "spring")).toBeGreaterThan(0.5);
  });

  it("interpolates unsorted keyframes and clamps boundary values", () => {
    const keys = [
      { t: 2, value: 1.5, easing: "linear" as const },
      { t: 0, value: 1.0, easing: "linear" as const },
    ];
    expect(evaluateKeyframes(keys, -1, 0)).toBe(1.0);
    expect(evaluateKeyframes(keys, 1, 0)).toBeCloseTo(1.25, 5);
    expect(evaluateKeyframes(keys, 5, 0)).toBe(1.5);
    expect(evaluateKeyframes([], 1, 42)).toBe(42);
  });
});

describe("@storia/schema — project validation & atomic operations", () => {
  it("creates a valid demo project with normalized coordinates and computes timeline lookup", () => {
    const demo = createDemoProject();
    expect(() => ProjectSchema.parse(demo)).not.toThrow();
    expect(getProjectDuration(demo)).toBeCloseTo(12.0, 5);

    const mid = resolveSceneAtTime(demo, 5.2);
    expect(mid?.scene.id).toBe("scene_02_memory");
    expect(mid?.localTime).toBeCloseTo(0.7, 5);
  });

  it("applies atomic operations for canvas, layers, keyframes, and word-level subtitles", () => {
    const base = createDemoProject();
    const updated = applyProjectOperations(base, [
      { op: "canvas.update", patch: { aspectRatio: "16:9", resolution: "4k", fps: 60 } },
      {
        op: "layer.add",
        sceneId: "scene_01_hook",
        layer: {
          id: "pixel_watch_sprite",
          type: "sprite",
          name: "Reloj Pixel Art",
          proceduralProp: "pocket_watch",
          widthNorm: 0.28,
          scaleMode: "nearest",
          pixelSnap: true,
          start: 0,
          visible: true,
          locked: false,
          zIndex: 12,
          parallaxDepth: 1.0,
          blendMode: "normal",
          transform: { x: 0.5, y: 0.45, anchor: { x: 0.5, y: 0.5 }, scaleX: 1, scaleY: 1, rotation: 0, opacity: 1, flipX: false, flipY: false },
          keyframes: {},
          bobAmplitude: 0.01,
          bobSpeed: 1.2,
        },
      },
      {
        op: "keyframe.upsert",
        sceneId: "scene_01_hook",
        layerId: "pixel_watch_sprite",
        property: "rotation",
        keyframe: { t: 0, value: -8, easing: "easeInOut" },
      },
      {
        op: "keyframe.upsert",
        sceneId: "scene_01_hook",
        layerId: "pixel_watch_sprite",
        property: "rotation",
        keyframe: { t: 2.0, value: 8, easing: "easeInOut" },
      },
      {
        op: "subtitle.updateStyle",
        patch: { fontFamily: "Space Grotesk", strokeWidth: 10, activeWordColor: "#f7c8d6" },
      },
      {
        op: "subtitle.updateWord",
        cueId: "cue_01",
        wordId: "w_05",
        patch: { text: "PASADO", emphasis: "alert" },
      },
    ]);

    expect(updated.canvas.aspectRatio).toBe("16:9");
    expect(updated.canvas.resolution).toBe("4k");
    expect(updated.canvas.fps).toBe(60);

    const sprite = updated.scenes[0]?.layers.find((l) => l.id === "pixel_watch_sprite");
    expect(sprite?.type).toBe("sprite");
    expect(sprite?.keyframes.rotation).toHaveLength(2);

    expect(updated.subtitles.style.fontFamily).toBe("Space Grotesk");
    const word = updated.subtitles.cues[0]?.words.find((w) => w.id === "w_05");
    expect(word?.text).toBe("PASADO");
    expect(word?.emphasis).toBe("alert");
  });

  it("prevents removing the last scene and rejects invalid hex colors", () => {
    const base = createDemoProject();
    const oneScene = applyProjectOperations(base, [
      { op: "scene.remove", sceneId: "scene_02_memory" },
      { op: "scene.remove", sceneId: "scene_03_outro" },
    ]);
    expect(() => applyProjectOperation(oneScene, { op: "scene.remove", sceneId: "scene_01_hook" })).toThrow();
    expect(() =>
      applyProjectOperation(base, {
        op: "canvas.update",
        patch: { backgroundColor: "not-a-color" as unknown as string },
      }),
    ).toThrow();
  });

  it("imports a legacy Storia v5.x manifest into normalized Storia Studio coordinates", () => {
    const imported = importLegacyStoriaManifest({
      project: "Episodum Video14 Test",
      aspect_ratio: "9:16",
      resolution: "4k",
      fps: 30,
      gpu: true,
      cast: {
        protagonist: { role: "formal", hair_col: "1c191a", shirt: "eef0f2" },
      },
      shots: [
        {
          t0: 0,
          t1: 6,
          beats: [
            { dur: 3, bg: { sprite: "bg_01" }, chars: [{ name: "protagonist", x: 540, y: 1536, scale: 1.1 }] },
            { dur: 3, bg: { type: "living_room" }, chars: [] },
          ],
        },
      ],
    });
    expect(imported.scenes).toHaveLength(2);
    expect(imported.exportSettings.encoder).toBe("h264_nvenc");
    const charLayer = imported.scenes[0]?.layers.find((l) => l.type === "character");
    expect(charLayer?.transform.x).toBeCloseTo(0.5, 3);
    expect(charLayer?.transform.y).toBeCloseTo(0.8, 3);
  });

  it("defaults text layers to fixed screen-space HUD (parallaxDepth: 0) and projects camera framing accurately", () => {
    const hudTitle = LayerSchema.parse({
      id: "title_hud",
      type: "text",
      name: "Título",
      text: "APARECEN EN MASA",
    });
    expect(hudTitle.parallaxDepth).toBe(0);

    const worldTitle = LayerSchema.parse({
      id: "title_world",
      type: "text",
      name: "Etiqueta mundo",
      text: "SEÑAL",
      parallaxDepth: 1,
    });
    expect(worldTitle.parallaxDepth).toBe(1);

    const sprite = LayerSchema.parse({
      id: "prop_default",
      type: "sprite",
      name: "Prop",
    });
    expect(sprite.parallaxDepth).toBe(1);

    const cam = resolveCameraFramingBase(
      { framing: "medium", x: 0.5, y: 0.5, zoom: 1 },
      [{ id: "chr", type: "character", visible: true, x: 0.74, y: 0.61 }],
    );
    expect(cam.x).toBeCloseTo(0.608, 4);
    expect(cam.y).toBeCloseTo(0.4895, 4);
    expect(cam.zoom).toBeCloseTo(1.12, 4);
    expect(cam.targetLayerId).toBe("chr");

    const hudProj = projectLayerToScreen(0.5, 0.15, hudTitle.parallaxDepth, { ...cam, parallaxStrength: 1 });
    expect(hudProj).toEqual({ x: 0.5, y: 0.15, scale: 1 });

    const worldProj = projectLayerToScreen(0.5, 0.15, worldTitle.parallaxDepth, { ...cam, parallaxStrength: 1 });
    expect(worldProj.x).toBeCloseTo(0.37904, 4);
    expect(worldProj.y).toBeCloseTo(0.11976, 4);
    expect(worldProj.scale).toBeCloseTo(1.12, 4);
  });

  it("exposes 9 flagship + 98 Lemo-Opuscar styles (107 total, excl. Clawd) with deep rules and legacy ID migration", () => {
    expect(FLAGSHIP_ANIMATION_STYLE_LIST).toHaveLength(9);
    expect(OPUSCAR_ANIMATION_STYLE_LIST).toHaveLength(98);
    expect(ANIMATION_STYLE_LIST).toHaveLength(107);
    expect(OPUSCAR_CATEGORIES).toHaveLength(15);
    expect(OPUSCAR_CATEGORIES.reduce((s, c) => s + c.count, 0)).toBe(98);

    expect(FLAGSHIP_ANIMATION_STYLE_LIST.map((s) => s.id)).toEqual([
      "storia_editorial",
      "a4_cozy",
      "a5_historical",
      "c1_stylized_3d",
      "c2_kurzgesagt",
      "c5_paper_cutout",
      "c6_scitech_infographic",
      "c7_editorial_cutaway",
      "c10_hybrid_2d3d",
    ]);

    // living-screencast (Clawd) must remain excluded
    expect(OPUSCAR_ANIMATION_STYLE_LIST.some((s) => s.opuscarSlug === "living-screencast")).toBe(false);

    for (const st of ANIMATION_STYLE_LIST) {
      expect(st.directionGuideFile.endsWith(".md")).toBe(true);
      expect(st.artPhilosophy.length).toBeGreaterThan(20);
      expect(st.castGuidance.length).toBeGreaterThan(20);
      expect(st.creativeRules.length).toBeGreaterThan(0);
      expect(st.svgCraftingRules.length).toBeGreaterThan(0);
      expect(st.antiPatterns.length).toBeGreaterThan(0);
      expect(st.compositionChecklist.length).toBeGreaterThan(0);
      if (st.collection === "opuscar") {
        expect(st.coverImage).toBe(`./style-covers/opuscar/${st.opuscarSlug}.jpg`);
        expect(st.renderHint).toBeDefined();
        expect(st.creativeRules).toHaveLength(4);
        expect(st.svgCraftingRules).toHaveLength(4);
        expect(st.antiPatterns).toHaveLength(4);
        expect(st.compositionChecklist).toHaveLength(4);
      } else {
        expect(st.coverImage).toBe(`./style-covers/${st.id}.svg`);
      }
    }

    expect(getAnimationStylePreset("a4_cozy").characterRenderStyle).toBe("cozy_minimal");
    expect(getAnimationStylePreset("a5_historical").characterRenderStyle).toBe("historical_cartoon");
    expect(getAnimationStylePreset("c10_hybrid_2d3d").name).toBe("Cartoon & 3D World");
    expect(getAnimationStylePreset("c10_hybrid_2d3d").characterRenderStyle).toBe("cartoon_bean_2d");
    expect(getAnimationStylePreset("c10_hybrid_2d3d").directionGuideFile).toBe("cartoon-3d-world.md");

    // 3 image-gen styles flagged cleanly
    const imgGenSlugs = OPUSCAR_ANIMATION_STYLE_LIST.filter((s) => s.requiresImageGen)
      .map((s) => s.opuscarSlug)
      .sort();
    expect(imgGenSlugs).toEqual(["comic-history", "manga-panels", "text-flash-cuts"]);

    // Backwards-compatible migration + Opuscar slug/code normalization
    expect(normalizeAnimationStyleId("b8_greek_mythology")).toBe("a5_historical");
    expect(normalizeAnimationStyleId("c9_true_3d")).toBe("c1_stylized_3d");
    expect(normalizeAnimationStyleId("b2_colorful_handdrawn")).toBe("c5_paper_cutout");
    expect(normalizeAnimationStyleId("KZ")).toBe("c2_kurzgesagt");
    expect(normalizeAnimationStyleId("C3D")).toBe("c10_hybrid_2d3d");
    expect(normalizeAnimationStyleId("blueprint")).toBe("opuscar_blueprint");
    expect(normalizeAnimationStyleId("ink-wash")).toBe("opuscar_ink_wash");
    expect(normalizeAnimationStyleId("O44")).toBe("opuscar_blueprint");

    // Applying an Opuscar pixel style activates pixelGrid & nearest sampling
    const demoBase = createDemoProject();
    const rpgProj = applyProjectOperation(demoBase, {
      op: "project.applyAnimationStyle",
      styleId: "opuscar_pixel_rpg",
      updateBackgrounds: true,
      updateSubtitles: true,
      updateTransitions: true,
    });
    expect(rpgProj.canvas.pixelGrid.enabled).toBe(true);
    expect(rpgProj.postProcessing.pixelArt.enabled).toBe(true);
    expect(rpgProj.scenes[0]!.layers.find((l) => l.type === "background")!.scaleMode).toBe("nearest");

    const demo = createDemoProject();
    const migrated = ProjectSchema.parse({ ...demo, animationStyle: "b8_greek_mythology" });
    expect(migrated.animationStyle).toBe("a5_historical");
  });
});
