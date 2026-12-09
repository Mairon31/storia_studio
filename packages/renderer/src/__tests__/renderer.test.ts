import { describe, expect, it } from "vitest";
import { applyProjectOperation, createDemoProject } from "@storia/schema";
import {
  evaluateSceneFrame,
  getStyleRenderProfile,
  isStylizedCharacterMode,
  resolveCharacterExpressionAt,
  resolveCharacterPoseAt,
  resolvePostFxUniforms,
  SHADER_PRESET_PLUGINS,
} from "../index.js";

describe("@storia/renderer — deterministic evaluator & modular shader presets", () => {
  it("evaluates active scene, keyframed character position, velocity, and camera zoom deterministically", () => {
    const demo = createDemoProject();
    const f0 = evaluateSceneFrame(demo, 0.7);
    expect(f0).not.toBeNull();
    expect(f0!.scene.id).toBe("scene_01_hook");
    expect(f0!.camera.zoom).toBeGreaterThan(1.0);

    const charEl = f0!.layers.find((l) => l.layer.id === "char_layer_01");
    expect(charEl).toBeDefined();
    expect(charEl!.transform.x).toBeGreaterThan(0.22);
    expect(charEl!.transform.x).toBeLessThan(0.38);
    expect(charEl!.speedNormPerSec).toBeGreaterThan(0.05);
  });

  it("evaluates active word-level subtitle window accurately across time", () => {
    const demo = createDemoProject();
    const f = evaluateSceneFrame(demo, 2.1);
    expect(f?.subtitle).not.toBeNull();
    expect(f?.subtitle?.activeWordId).toBe("w_05");
    expect(f?.subtitle?.windowWords.map((w) => w.text)).toEqual(["al", "pasado", "y"]);
  });

  it("blends articulated character pose and expression cues cleanly", () => {
    const demo = createDemoProject();
    const charLayer = demo.scenes[0]!.layers.find((l) => l.type === "character");
    expect(charLayer?.type).toBe("character");
    if (charLayer && charLayer.type === "character") {
      const before = resolveCharacterPoseAt(charLayer, 1.0);
      const mid = resolveCharacterPoseAt(charLayer, 2.35);
      const after = resolveCharacterPoseAt(charLayer, 3.0);
      expect(mid.fa1).not.toBe(before.fa1);
      expect(after.activePose).toBe("shock");
      expect(after.fa1).toBeGreaterThan(0.5);
      expect(after.ba1).toBeLessThan(-0.5);

      const expAfter = resolveCharacterExpressionAt(charLayer, 3.0);
      expect(expAfter.gasp).toBe(true);
    }
  });

  it("resolves modular shader uniforms for PSX, Pixel Art, Cinematic, and Noir presets", () => {
    expect(Object.keys(SHADER_PRESET_PLUGINS)).toEqual(
      expect.arrayContaining(["clean", "psx", "pixel_art", "cinematic", "noir"]),
    );

    const demo = createDemoProject();
    const psxProj = applyProjectOperation(demo, {
      op: "postProcessing.update",
      patch: { preset: "psx" },
    });
    const uPsx = resolvePostFxUniforms(psxProj.postProcessing);
    expect(uPsx.pixelateOn).toBe(1);
    expect(uPsx.virtualHeight).toBe(240);
    expect(uPsx.colorLevels).toBe(31);
    expect(uPsx.scanlines).toBeGreaterThan(0);

    const pixProj = applyProjectOperation(demo, {
      op: "postProcessing.update",
      patch: { preset: "pixel_art" },
    });
    const uPix = resolvePostFxUniforms(pixProj.postProcessing);
    expect(uPix.pixelateOn).toBe(1);
    expect(uPix.virtualHeight).toBe(270);
    expect(uPix.scanlines).toBe(0);
  });

  it("applies full-pipeline visual render profiles for all 9 curated styles and migrates legacy IDs", () => {
    const demo = createDemoProject();

    // 1. Storia Editorial 2D: warm dusk rim-light + floor shadow, clean sprites
    const pStoria = getStyleRenderProfile("storia_editorial");
    expect(pStoria.castFloorShadow).toBe(true);
    expect(pStoria.rimLightStrength).toBeGreaterThan(0.15);
    expect(pStoria.spriteTreatment).toBe("none");

    // 2. Cozy Storytelling (A4) & Historical Cartoon (A5): dedicated stickman rigs (not stylizedRig) + warm wrap
    const cozyProj = applyProjectOperation(demo, {
      op: "project.applyAnimationStyle",
      styleId: "a4_cozy",
      updateBackgrounds: true,
      updateSubtitles: true,
      updateTransitions: true,
    });
    expect(cozyProj.animationStyle).toBe("a4_cozy");
    const pCozy = getStyleRenderProfile("a4_cozy");
    expect(pCozy.castFloorShadow).toBe(true);
    expect(pCozy.shader.halationStrength).toBeGreaterThan(0.2);
    expect(isStylizedCharacterMode("cozy_minimal")).toBe(false);

    const pHist = getStyleRenderProfile("a5_historical");
    expect(pHist.shapeTreatment).toBe("comic_ink");
    expect(pHist.shader.paperStrength ?? 0).toBe(0);
    expect(isStylizedCharacterMode("historical_cartoon")).toBe(false);

    // 3. 3D Clay, Kurzgesagt, Paper Cutout, Sci-Tech Lab, and Editorial Cutaway
    const p3d = getStyleRenderProfile("c1_stylized_3d");
    expect(p3d.shapeTreatment).toBe("stylized_3d");
    expect(p3d.textTreatment).toBe("extrude_3d");
    expect(p3d.backgroundDofPx).toBeGreaterThan(1);
    expect(isStylizedCharacterMode("stylized_3d")).toBe(true);

    const pKz = getStyleRenderProfile("c2_kurzgesagt");
    expect(pKz.shapeTreatment).toBe("kurzgesagt");
    expect(pKz.spriteTreatment).toBe("kurzgesagt");
    expect(isStylizedCharacterMode("kurzgesagt")).toBe(true);

    const pPaper = getStyleRenderProfile("c5_paper_cutout");
    expect(pPaper.spriteTreatment).toBe("paper_cutout");
    expect(pPaper.applyPostFxToHudAndSubtitles).toBe(true);
    const paperUniforms = resolvePostFxUniforms(demo.postProcessing, 0, [], { styleShader: pPaper.shader });
    expect(paperUniforms.paperStrength).toBeGreaterThan(0.2);

    const pLab = getStyleRenderProfile("c6_scitech_infographic");
    expect(pLab.spriteTreatment).toBe("none");
    expect(pLab.shapeTreatment).toBe("neon_glow");
    expect(pLab.accentColor).toBe("#ccff00");

    const pCut = getStyleRenderProfile("c7_editorial_cutaway");
    expect(pCut.castFloorShadow).toBe(true);
    expect(pCut.accentColor).toBe("#f5c24b");

    const pHybrid = getStyleRenderProfile("c10_hybrid_2d3d");
    expect(pHybrid.spriteTreatment).toBe("hybrid_2d3d");
    expect(pHybrid.inkColor).toBe("#241726");
    expect(pHybrid.backgroundDofPx).toBeGreaterThan(1);
    expect(pHybrid.shader.grainStrength).toBe(0);
    expect(isStylizedCharacterMode("cartoon_bean_2d")).toBe(false);

    // 4. Opuscar Film Library styles resolve bespoke calibrated GPU shader profiles
    const pBp = getStyleRenderProfile("opuscar_blueprint");
    expect(pBp.applyPostFxToHudAndSubtitles).toBe(true);
    expect(pBp.shader.paperStrength).toBeGreaterThan(0.2);

    const pRpg = getStyleRenderProfile("opuscar_pixel_rpg");
    expect(pRpg.forceNearestSampling).toBe(true);
    expect(pRpg.shader.pixelateOn).toBe(1);
    expect(pRpg.shader.virtualHeight).toBe(270);

    const pCrt = getStyleRenderProfile("opuscar_ascii_crt");
    expect(pCrt.shader.scanlines).toBeGreaterThan(0.3);

    const p1bit = getStyleRenderProfile("opuscar_one_bit_dither");
    expect(p1bit.shader.colorLevels).toBe(2);
    expect(p1bit.shader.ditherStrength).toBeGreaterThan(0.8);

    const pTilt = getStyleRenderProfile("opuscar_tilt_shift");
    expect(pTilt.shader.dofStrength).toBeGreaterThan(0.5);

    const pRiso = getStyleRenderProfile("opuscar_risograph");
    expect(pRiso.shader.halftoneStrength).toBeGreaterThan(0.2);

    // 5. Legacy retired style IDs resolve cleanly to mapped active profiles
    expect(getStyleRenderProfile("b8_greek_mythology").id).toBe("a5_historical");
    expect(getStyleRenderProfile("c9_true_3d").id).toBe("c1_stylized_3d");
  });
});
