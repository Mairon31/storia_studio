import { Container, Graphics } from "pixi.js";
import type {
  CharacterDefinition,
  CharacterPose,
  CharacterRenderStyle,
  Layer,
} from "@storia/schema";
import { clamp, hexToNumber, lerp, shadeColor } from "./color.js";
import { drawFacialHair, drawHeadwear } from "./rigHairAndAccessories.js";
import { solveGroundedLegIK, solvePendulumSway } from "./rigKinematics.js";

type CharacterLayer = Extract<Layer, { type: "character" }>;

export interface StickmanPoseSnapshot {
  activePose?: CharacterPose;
  ba1: number;
  ba2: number;
  fa1: number;
  fa2: number;
  torsoTilt?: number;
  sit?: number;
  kneel?: number;
  run?: number;
  walk?: number;
  dance?: number;
}

export interface StickmanExprSnapshot {
  browIn: number;
  browOut: number;
  browLift: number;
  eyeOpen: number;
  smile: number;
  mouthStyle: "line" | "open_smile" | "laugh" | "gasp" | "smirk" | "frown";
  blush: number;
  tears: number;
  tilt: number;
}

/**
 * Dedicated multi-style character renderer implementing all 10 Stickman Video Director
 * drawing grammars (A1 Dark/Light, A2 Modern Beanie, B1/B2/B5 Hand-Drawn, B3 Retro TV,
 * B4 Survival Thriller, A7 Rubber Hose, B6 Dynamic Meme, B7 Pixel Theater, B8 Greek Mythology).
 */
export function renderStyledStickmanCharacter(
  container: Container,
  renderStyle: Exclude<CharacterRenderStyle, "auto" | "editorial">,
  def: CharacterDefinition,
  layer: CharacterLayer,
  pose: StickmanPoseSnapshot,
  expr: StickmanExprSnapshot,
  localTime: number,
  globalTime: number,
  walkSpeed: number,
  faceLeft: boolean,
): void {
  container.removeChildren();
  const root = new Container();

  const ageScale =
    def.age === "toddler" ? 0.62 :
    def.age === "boy" || def.age === "girl" ? 0.78 :
    def.age === "teen" ? 0.9 : 1.0;

  root.scale.set(faceLeft ? -ageScale : ageScale, ageScale);
  container.addChild(root);

  const g = new Graphics();
  root.addChild(g);

  const ph = (def.id.charCodeAt(0) + def.id.length * 7) * 0.73;
  const runW = pose.run ?? 0;
  const sitW = pose.sit ?? 0;
  const kneelW = pose.kneel ?? 0;
  const danceW = pose.dance ?? 0;
  const walkW = clamp(walkSpeed + (pose.walk ?? 0) + runW * 0.92, 0, 1);

  const walkCycle = globalTime * (runW > 0.2 ? 12.2 : 7.6) + ph;
  const walkBounce = Math.abs(Math.sin(walkCycle)) * (runW > 0.2 ? 12 : 6) * walkW;
  const danceBounce = Math.abs(Math.sin(globalTime * 6.4 + ph)) * 9 * danceW;
  const rubberBounce = renderStyle === "rubber_hose" ? Math.abs(Math.sin(globalTime * 5.2 + ph)) * 8 : 0;
  const idleBob = Math.sin(globalTime * 2.2 + ph) * 2.0 + rubberBounce;

  const isPixel = renderStyle === "pixel_theater";
  const snap = (v: number) => (isPixel ? Math.round(v / 8) * 8 : v);

  // Limb angles with live motion (driven by resolved `activePose`, so poseCues work!)
  const activePose = pose.activePose ?? layer.pose;
  let ba1 = pose.ba1;
  let ba2 = pose.ba2;
  let fa1 = pose.fa1;
  let fa2 = pose.fa2;
  if (activePose === "wave" || activePose === "wave_both") {
    const osc = Math.sin(globalTime * 8.2 + ph) * 0.34;
    fa2 += osc;
    if (activePose === "wave_both") ba2 -= osc;
  }
  if (activePose === "celebrate" || activePose === "victory") {
    const pulse = Math.sin(globalTime * 6.4 + ph) * 0.1;
    ba1 += pulse;
    fa1 -= pulse;
  }
  if (activePose === "typing") {
    ba2 += Math.sin(globalTime * 18 + ph) * 0.08;
    fa2 += Math.cos(globalTime * 19 + ph) * 0.08;
  }
  if (danceW > 0.05) {
    const dOsc = Math.sin(globalTime * 6.4 + ph) * 0.48 * danceW;
    ba1 += dOsc;
    fa1 += dOsc;
  }
  if (walkW > 0.02 && sitW < 0.2) {
    const sw = Math.sin(walkCycle) * (runW > 0.2 ? 0.68 : 0.44) * walkW;
    ba1 += sw;
    fa1 -= sw;
  }

  const legh =
    renderStyle === "handdrawn" ? 210 :
    renderStyle === "cozy_minimal" ? 192 :
    renderStyle === "historical_cartoon" ? 198 :
    renderStyle === "cartoon_bean_2d" ? 157 : 196;
  const torsoH =
    renderStyle === "handdrawn" ? 132 :
    renderStyle === "cozy_minimal" ? 120 :
    renderStyle === "historical_cartoon" ? 128 :
    renderStyle === "cartoon_bean_2d" ? 123 : 124;
  const hipY = snap(-legh + 54 * sitW + 72 * kneelW - walkBounce * 0.45 - danceBounce * 0.5);
  const shY = snap(hipY - torsoH + idleBob * 0.5);
  const headR =
    renderStyle === "meme" ? 44 :
    renderStyle === "pixel_theater" ? 40 :
    renderStyle === "greek_mythology" ? 42 :
    renderStyle === "cozy_minimal" ? 37 :
    renderStyle === "historical_cartoon" ? 37 :
    renderStyle === "cartoon_bean_2d" ? 56 :
    renderStyle === "handdrawn" ? 34 : 38;
  const headY = snap(
    renderStyle === "cartoon_bean_2d"
      ? shY - headR + 14 // NO neck: bean head overlaps torso top directly (3.5 HH total)
      : shY - headR - (renderStyle === "historical_cartoon" ? 13 : 14),
  );
  const ua = renderStyle === "handdrawn" ? 74 : renderStyle === "cartoon_bean_2d" ? 58 : 68;
  const fa = renderStyle === "handdrawn" ? 68 : renderStyle === "cartoon_bean_2d" ? 54 : 62;

  const isSilhouette = layer.silhouette;
  const silCol = hexToNumber(layer.tint ?? "#0f1526", 0x0f1526);

  // Palette per style
  const strokeCol = isSilhouette
    ? silCol
    : renderStyle === "classic_dark"
      ? 0xffffff
      : renderStyle === "retro_tv"
        ? 0xf4f7ff
        : renderStyle === "greek_mythology"
          ? 0x2e1b11
          : renderStyle === "cozy_minimal"
            ? 0x1c1821
            : renderStyle === "historical_cartoon"
              ? 0x141318
              : renderStyle === "cartoon_bean_2d"
                ? 0x241726 // Dark plum ink (mromidev/claude-animated-shorts toon.ts)
                : 0x16161c;

  const strokeW =
    renderStyle === "meme" ? 12 :
    renderStyle === "retro_tv" ? 13 :
    renderStyle === "classic_dark" || renderStyle === "classic_light" ? 7.5 :
    renderStyle === "rubber_hose" ? 7.2 :
    renderStyle === "cozy_minimal" ? 8.4 :
    renderStyle === "historical_cartoon" ? 8.6 :
    renderStyle === "cartoon_bean_2d" ? 6.6 : // ~0.055 W single-stroke limbs
    renderStyle === "handdrawn" ? 5.6 : 8.2;

  const accentCol = isSilhouette ? silCol : hexToNumber(def.palette.accent, 0xe11d48);
  const shirtCol = isSilhouette ? silCol : hexToNumber(def.palette.shirt, 0xfacc15);
  const skinCol = isSilhouette ? silCol : hexToNumber(def.palette.skin, 0xe8be98);

  // Ground shadow
  if (renderStyle === "cartoon_bean_2d") {
    // Soft violet-tinted offset contact blob directly under planted feet
    g.ellipse(-6, 5, 52, 11).fill({ color: 0x2d2952, alpha: 0.34 });
  } else if (renderStyle !== "classic_dark" && renderStyle !== "classic_light") {
    g.ellipse(0, 8, 54, 10).fill({
      color: renderStyle === "retro_tv" ? 0x60a5fa : 0x000000,
      alpha: renderStyle === "retro_tv" ? 0.16 : 0.22,
    });
  }

  // Helper: draw 2-segment stick or elastic rubber-hose limb
  const drawLimb = (
    x0: number,
    y0: number,
    a1: number,
    a2: number,
    l1: number,
    l2: number,
    col: number,
    width: number,
    endCap: "none" | "oval" | "white_glove" | "shoe" | "mitten",
  ) => {
    const jx = snap(x0 + Math.sin(a1) * l1);
    const jy = snap(y0 + Math.cos(a1) * l1);
    const ex = snap(jx + Math.sin(a1 + a2) * l2);
    const ey = snap(jy + Math.cos(a1 + a2) * l2);

    if (isPixel) {
      // Crisp blocky pixel segments
      const steps = 6;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const px = snap(lerp(x0, jx, u));
        const py = snap(lerp(y0, jy, u));
        g.rect(px - 6, py - 6, 12, 12).fill(col);
      }
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const px = snap(lerp(jx, ex, u));
        const py = snap(lerp(jy, ey, u));
        g.rect(px - 6, py - 6, 12, 12).fill(col);
      }
      if (endCap === "shoe") g.rect(ex - 6, ey - 4, 22, 12).fill(0x161824);
      return;
    }

    if (renderStyle === "rubber_hose") {
      // Smooth elastic curved Bezier limb (no rigid elbow kink!)
      g.moveTo(x0, y0)
        .quadraticCurveTo(jx, jy, ex, ey)
        .stroke({ color: col, width, cap: "round" });
    } else {
      g.moveTo(x0, y0)
        .lineTo(jx, jy)
        .lineTo(ex, ey)
        .stroke({ color: col, width, cap: "round", join: "round" });
    }

    if (endCap === "white_glove") {
      g.circle(ex, ey, width * 1.45).fill(0xffffff).stroke({ color: strokeCol, width: 3.0 });
    } else if (endCap === "oval") {
      g.ellipse(ex, ey, width * 0.95, width * 0.72).fill(col);
    } else if (endCap === "mitten") {
      g.circle(ex, ey, width * 1.15).fill(renderStyle === "greek_mythology" ? skinCol : col).stroke({ color: strokeCol, width: 2.4 });
    } else if (endCap === "shoe") {
      if (renderStyle === "rubber_hose") {
        g.ellipse(ex + 9, ey + 3, 18, 9).fill(0x141312);
      } else if (renderStyle === "modern_beanie") {
        g.roundRect(ex - 8, ey - 5, 26, 12, 5).fill(0x181a24).stroke({ color: 0xffffff, width: 1.8 });
      } else if (renderStyle === "greek_mythology") {
        g.roundRect(ex - 10, ey - 4, 24, 11, 4).fill(0x7c4d2b).stroke({ color: strokeCol, width: 2.2 });
      } else if (renderStyle === "historical_cartoon") {
        // Simple dark leather period shoes / sandals
        g.roundRect(ex - 8, ey - 4, 23, 10, 5).fill(0x2a1f18).stroke({ color: strokeCol, width: 2.0 });
      } else if (renderStyle === "cozy_minimal") {
        // Short rounded dark foot pill matching A4 stick weight
        g.ellipse(ex + 6, ey + 1, 11, 5.2).fill(col);
      } else if (renderStyle === "cartoon_bean_2d") {
        // Short round-capped foot stroke (~0.20 W long, ~0.07 W thick — NO oversized boot oval!)
        const dir = x0 < 0 ? -1 : 1;
        g.moveTo(ex, ey).lineTo(ex + dir * 20, ey + 0.5).stroke({ color: col, width: 7.8, cap: "round" });
      } else if (renderStyle !== "classic_dark" && renderStyle !== "classic_light") {
        g.ellipse(ex + 7, ey + 2, 13, 6).fill(col);
      }
    }
  };

  // --------------------------------------------------------------------------
  // 1. GROUNDED 2-BONE IK LEGS
  // --------------------------------------------------------------------------
  const legSpread =
    renderStyle === "cartoon_bean_2d"
      ? 18 // ~0.30 W hip spacing
      : renderStyle === "greek_mythology" ||
          renderStyle === "modern_beanie" ||
          renderStyle === "historical_cartoon"
        ? 15
        : renderStyle === "cozy_minimal"
          ? 10
          : 8;
  const ov = layer.boneOverrides;
  for (let i = 0; i < 2; i++) {
    const lx = i === 0 ? -legSpread : legSpread;
    const solvedLeg = solveGroundedLegIK({
      hipX: lx,
      hipY,
      legLen: legh,
      sideIndex: i as 0 | 1,
      walkCycle,
      walkWeight: walkW,
      runWeight: runW,
      sitWeight: sitW,
      kneelWeight: kneelW,
      danceWeight: danceW,
      globalTime,
      phaseOffset: ph,
      overrideThigh: i === 0 ? ov.leftThigh : ov.rightThigh,
      overrideShin: i === 0 ? ov.leftShin : ov.rightShin,
    });
    drawLimb(lx, hipY, solvedLeg.thighAng, solvedLeg.kneeAng, legh * 0.51, legh * 0.49, strokeCol, strokeW, "shoe");
  }

  // Upper body container for lean / tilt / dance
  const upper = new Container();
  upper.position.set(0, hipY);
  upper.rotation =
    (pose.torsoTilt ?? 0) +
    (danceW > 0.05 ? Math.sin(globalTime * 6.4 + ph) * 0.08 * danceW : 0);
  root.addChild(upper);
  const ug = new Graphics();
  upper.addChild(ug);

  const uShY = shY - hipY;
  const uHeadY = headY - hipY;

  // Helper bound to ug for upper limbs
  const drawUpperLimb = (
    x0: number,
    y0: number,
    a1: number,
    a2: number,
    l1: number,
    l2: number,
    col: number,
    width: number,
    endCap: "none" | "oval" | "white_glove" | "mitten" | "black_mitten" | "ink_dot",
  ) => {
    const jx = snap(x0 + Math.sin(a1) * l1);
    const jy = snap(y0 + Math.cos(a1) * l1);
    const ex = snap(jx + Math.sin(a1 + a2) * l2);
    const ey = snap(jy + Math.cos(a1 + a2) * l2);

    if (isPixel) {
      for (let i = 0; i <= 5; i++) {
        const u = i / 5;
        ug.rect(snap(lerp(x0, jx, u)) - 6, snap(lerp(y0, jy, u)) - 6, 12, 12).fill(col);
        ug.rect(snap(lerp(jx, ex, u)) - 6, snap(lerp(jy, ey, u)) - 6, 12, 12).fill(col);
      }
      return;
    }

    if (renderStyle === "rubber_hose") {
      ug.moveTo(x0, y0).quadraticCurveTo(jx, jy, ex, ey).stroke({ color: col, width, cap: "round" });
    } else {
      ug.moveTo(x0, y0).lineTo(jx, jy).lineTo(ex, ey).stroke({ color: col, width, cap: "round", join: "round" });
    }

    if (endCap === "white_glove") {
      ug.circle(ex, ey, width * 1.48).fill(0xffffff).stroke({ color: strokeCol, width: 2.8 });
    } else if (endCap === "oval") {
      ug.ellipse(ex, ey, width * 0.9, width * 0.68).fill(col);
    } else if (endCap === "mitten") {
      ug.circle(ex, ey, width * 1.15).fill(renderStyle === "greek_mythology" ? skinCol : col).stroke({ color: strokeCol, width: 2.4 });
    } else if (endCap === "black_mitten") {
      // A5 Historical Cartoon: compact solid black rounded mitten palm (~18% head diam) + subtle thumb lobe (NO white glove, NO individual fingers)
      const dirX = Math.sin(a1 + a2);
      const dirY = Math.cos(a1 + a2);
      const perpX = -dirY;
      const perpY = dirX;
      const palmX = ex + dirX * 5.2;
      const palmY = ey + dirY * 5.2;
      ug.circle(palmX, palmY, 6.6).fill(col);
      ug.circle(ex + dirX * 8.2, ey + dirY * 8.2, 5.2).fill(col);
      // Subtle integrated thumb lobe on inside of forearm
      const thumbSide = x0 >= 0 ? -1 : 1;
      ug.circle(
        ex + dirX * 3.8 + perpX * thumbSide * 4.8,
        ey + dirY * 3.8 + perpY * thumbSide * 4.8,
        3.5,
      ).fill(col);
    } else if (endCap === "ink_dot") {
      // Cartoon & 3D World: compact filled dark plum ink dot (~0.11 W diameter, NO fingers, NO white glove)
      ug.circle(ex, ey, 7.0).fill(col);
    }
  };

  const handStyle: "none" | "oval" | "white_glove" | "mitten" | "black_mitten" | "ink_dot" =
    renderStyle === "thriller" || renderStyle === "rubber_hose"
      ? "white_glove"
      : renderStyle === "classic_dark" || renderStyle === "classic_light"
        ? "none"
        : renderStyle === "cartoon_bean_2d"
          ? "ink_dot"
          : renderStyle === "historical_cartoon"
            ? "black_mitten"
            : renderStyle === "greek_mythology"
              ? "mitten"
              : "oval";

  const shoulderOffsetX =
    renderStyle === "cartoon_bean_2d"
      ? 40 // Emerges cleanly from inside bean torso sides
      : renderStyle === "historical_cartoon"
        ? 31
        : renderStyle === "modern_beanie" || renderStyle === "greek_mythology" || renderStyle === "pixel_theater"
          ? 28
          : renderStyle === "cozy_minimal"
            ? 14
            : 4;

  // Back arm
  drawUpperLimb(-shoulderOffsetX, uShY + 12, ba1, ba2, ua, fa, strokeCol, strokeW, handStyle);

  // --------------------------------------------------------------------------
  // 2. TORSO PER STYLE
  // --------------------------------------------------------------------------
  if (renderStyle === "cartoon_bean_2d") {
    // Cartoon & 3D World: bean-shaped painted torso (~0.80 W wide) with variable thick-thin #241726 plum ink ring
    const bodyW = def.wardrobe?.bodyShape === "stocky" ? 54 : 46;
    const topY = uShY + 6;
    const botY = 6;
    // Outer variable plum ink contour (weighted thicker toward bottom-right shadow side)
    ug.moveTo(-bodyW - 4, topY + 34)
      .bezierCurveTo(-bodyW - 2, topY - 12, bodyW + 6, topY - 10, bodyW + 6, topY + 36)
      .bezierCurveTo(bodyW + 12, botY - 26, bodyW + 4, botY + 11, 2, botY + 12)
      .bezierCurveTo(-bodyW - 6, botY + 12, -bodyW - 10, botY - 26, -bodyW - 4, topY + 34)
      .closePath()
      .fill(strokeCol);

    // Inner painted coat fill shifted subtly toward upper-left key light
    const coatBase = isSilhouette ? silCol : shirtCol;
    const coatShade = isSilhouette ? silCol : shadeColor(shirtCol, 0.65);
    ug.moveTo(-bodyW + 2, topY + 32)
      .bezierCurveTo(-bodyW + 3, topY - 6, bodyW - 1, topY - 5, bodyW - 1, topY + 34)
      .bezierCurveTo(bodyW + 4, botY - 26, bodyW - 2, botY + 2, -1, botY + 3)
      .bezierCurveTo(-bodyW + 1, botY + 3, -bodyW - 2, botY - 26, -bodyW + 2, topY + 32)
      .closePath()
      .fill(coatBase);

    if (!isSilhouette) {
      // Broad soft shadow crescent on far right/bottom-right side (~0.65 lit ratio)
      ug.moveTo(8, topY - 2)
        .bezierCurveTo(bodyW - 1, topY - 2, bodyW - 1, topY + 34, bodyW + 2, botY - 28)
        .bezierCurveTo(bodyW - 1, botY + 1, 14, botY + 3, 2, botY + 2)
        .bezierCurveTo(22, botY - 24, 24, topY + 32, 8, topY - 2)
        .closePath()
        .fill({ color: coatShade, alpha: 0.78 });
      // Subtle inner warm key highlight along upper-left edge only (never outer frame!)
      ug.moveTo(-bodyW + 8, topY + 12)
        .quadraticCurveTo(-bodyW + 2, topY + 52, -bodyW + 9, botY - 22)
        .stroke({ color: 0xffdfad, width: 2.8, cap: "round", alpha: 0.42 });
      // Clean dark plum belt + brass buckle + buttons
      ug.moveTo(-bodyW + 1, botY - 24)
        .quadraticCurveTo(0, botY - 16, bodyW - 1, botY - 24)
        .stroke({ color: strokeCol, width: 7.2, cap: "round" });
      ug.roundRect(4, botY - 26, 13, 10, 2)
        .fill(accentCol)
        .stroke({ color: strokeCol, width: 1.8 });
      ug.circle(10, topY + 42, 3.2).fill(accentCol).stroke({ color: strokeCol, width: 1.4 });
      ug.circle(11, topY + 62, 3.2).fill(accentCol).stroke({ color: strokeCol, width: 1.4 });
    }
  } else if (renderStyle === "cozy_minimal") {
    // A4 Cozy Storytelling: slim closed tapered solid white torso with crisp dark outline (NO clothing!)
    const torsoFill = isSilhouette ? silCol : 0xffffff;
    // Short connecting spine/neck stub (solid dark line for classic cozy proportion)
    ug.moveTo(0, uShY - 14).lineTo(0, uShY + 6).stroke({ color: strokeCol, width: strokeW * 0.95, cap: "round" });
    ug.moveTo(-13, uShY + 10)
      .quadraticCurveTo(0, uShY + 2, 13, uShY + 10)
      .bezierCurveTo(18, uShY * 0.45, 20, -14, 15, -2)
      .quadraticCurveTo(0, 6, -15, -2)
      .bezierCurveTo(-20, -14, -18, uShY * 0.45, -13, uShY + 10)
      .closePath()
      .fill(torsoFill)
      .stroke({ color: strokeCol, width: 4.5, join: "round" });
  } else if (renderStyle === "historical_cartoon") {
    // A5 Historical Cartoon: adult-proportioned cel-shaded period tunic + shadow fold + belt/buckle
    const tunicFill = shirtCol;
    const tunicShadow = isSilhouette ? silCol : shadeColor(tunicFill, 0.78);
    const hemY = 26;
    ug.moveTo(-34, uShY + 10)
      .quadraticCurveTo(0, uShY - 2, 34, uShY + 10)
      .lineTo(40, hemY)
      .quadraticCurveTo(0, hemY + 10, -40, hemY)
      .closePath()
      .fill(tunicFill)
      .stroke({ color: strokeCol, width: 3.8, join: "round" });
    if (!isSilhouette) {
      ug.moveTo(10, uShY + 4)
        .lineTo(33, uShY + 10)
        .lineTo(39, hemY)
        .quadraticCurveTo(22, hemY + 5, 13, hemY + 4)
        .closePath()
        .fill({ color: tunicShadow, alpha: 0.7 });
      ug.moveTo(-38, hemY - 6)
        .quadraticCurveTo(0, hemY + 3, 38, hemY - 6)
        .stroke({ color: accentCol, width: 3.5, alpha: 0.85 });
      ug.roundRect(-36, -18, 72, 11, 3)
        .fill(0x3a2618)
        .stroke({ color: strokeCol, width: 2.2 });
      ug.roundRect(-8, -20, 16, 15, 2.5)
        .fill(accentCol)
        .stroke({ color: strokeCol, width: 2.0 });
      ug.ellipse(-33, uShY + 15, 11, 13).fill(tunicFill).stroke({ color: strokeCol, width: 3.2 });
      ug.ellipse(33, uShY + 15, 11, 13).fill(tunicShadow).stroke({ color: strokeCol, width: 3.2 });
    }
  } else if (renderStyle === "modern_beanie") {
    // Signature A2 bright yellow t-shirt + dark shorts
    ug.moveTo(-30, uShY + 4)
      .lineTo(30, uShY + 4)
      .lineTo(26, -12)
      .lineTo(-26, -12)
      .closePath()
      .fill(0xfacc15)
      .stroke({ color: 0x16161c, width: 4.0, join: "round" });
    ug.roundRect(-24, -14, 48, 22, 4).fill(0x1f2430).stroke({ color: 0x16161c, width: 3.4 });
  } else if (renderStyle === "greek_mythology") {
    // B8 draped Greek chiton / toga + gold meander trim + shoulder sash
    const toga = 0xf5ebd6;
    ug.moveTo(-36, uShY + 4)
      .lineTo(36, uShY + 4)
      .lineTo(44, 34)
      .quadraticCurveTo(0, 44, -44, 34)
      .closePath()
      .fill(toga)
      .stroke({ color: strokeCol, width: 3.8, join: "round" });
    // Cel-shade side fold
    ug.poly([12, uShY + 4, 36, uShY + 4, 44, 34, 16, 38]).fill({ color: 0xd9c5a3, alpha: 0.65 });
    // Crimson/gold sash drape
    ug.moveTo(-32, uShY + 6).lineTo(34, 14).stroke({ color: accentCol, width: 14, cap: "butt" });
    ug.rect(-42, 22, 84, 9).fill(0xe5b84b).stroke({ color: strokeCol, width: 2.0 });
  } else if (renderStyle === "pixel_theater") {
    // B7 blocky 16-bit character torso
    ug.rect(-24, uShY, 48, Math.abs(uShY) + 8).fill(shirtCol).stroke({ color: 0x0b0e1c, width: 4 });
    ug.rect(-24, -16, 48, 20).fill(0x283259).stroke({ color: 0x0b0e1c, width: 4 });
  } else if (renderStyle === "retro_tv") {
    // B3 rounded white luminous body pill
    ug.roundRect(-18, uShY + 4, 36, Math.abs(uShY) + 4, 18)
      .fill(0xf4f7ff)
      .stroke({ color: 0x93c5fd, width: 2.6, alpha: 0.65 });
  } else {
    // Classic A1 / Hand-Drawn B1-B2-B5 / Thriller B4 / Rubber Hose A7 / Meme B6: expressive single-line spine
    ug.moveTo(0, uShY)
      .quadraticCurveTo(renderStyle === "rubber_hose" ? 10 : 0, uShY * 0.5, 0, 0)
      .stroke({ color: strokeCol, width: strokeW * 1.12, cap: "round" });
  }

  // --------------------------------------------------------------------------
  // 3. HEAD & FACE PER STYLE
  // --------------------------------------------------------------------------
  const headGroup = new Container();
  headGroup.position.set(0, uHeadY);
  const headRot = (ov.head ?? 0) + expr.tilt + Math.sin(globalTime * 1.4 + ph) * 0.025;
  headGroup.rotation = headRot;
  upper.addChild(headGroup);
  const hg = new Graphics();
  headGroup.addChild(hg);

  const stickPendulum = solvePendulumSway({
    timeSec: globalTime,
    phaseOffset: ph,
    walkCycle,
    walkWeight: walkW,
    runWeight: runW,
    danceWeight: danceW,
    headTilt: headRot,
    torsoTilt: upper.rotation,
    strength: def.wardrobe?.secondaryMotion ?? 1.0,
  });

  const isTalking = layer.talkWindows.some(([a, b]) => localTime >= a && localTime <= b);
  const talkAmt = isTalking ? 0.35 + 0.65 * Math.abs(Math.sin(globalTime * 15)) : 0;
  const blink = (globalTime + ph) % 4.0 > 3.86;

  if (isPixel) {
    // B7 Pixel Theater blocky white head + pixel eyes
    hg.rect(-headR, -headR, headR * 2, headR * 2).fill(0xf7f8fc).stroke({ color: 0x0b0e1c, width: 4 });
    if (!blink) {
      hg.rect(-18, -8, 10, 12).fill(0x121420);
      hg.rect(8, -8, 10, 12).fill(0x121420);
    } else {
      hg.rect(-18, -2, 10, 4).fill(0x121420);
      hg.rect(8, -2, 10, 4).fill(0x121420);
    }
    hg.rect(-10, 14, 20, talkAmt > 0.3 ? 10 : 5).fill(0x121420);
  } else if (renderStyle === "classic_dark" || renderStyle === "classic_light") {
    // A1 Classic Minimalist: hollow circle head (no fill!) + optional ultra-minimal expression
    hg.circle(0, 0, headR)
      .fill(renderStyle === "classic_dark" ? 0x06070a : 0xffffff)
      .stroke({ color: strokeCol, width: strokeW });
    // Minimal line expression only when non-neutral
    if (layer.expression !== "neutral") {
      if (!blink) {
        hg.circle(-12, -4, 3.6).fill(strokeCol);
        hg.circle(12, -4, 3.6).fill(strokeCol);
      }
      hg.moveTo(-10, 12)
        .quadraticCurveTo(0, 12 + expr.smile * 1.3, 10, 12)
        .stroke({ color: strokeCol, width: 3.2, cap: "round" });
    }
  } else if (renderStyle === "cozy_minimal") {
    // A4 Cozy Storytelling: solid white circular head, simple dark oval eyes, delicate brows, warm cheek tint — NO hair/hats/clothing
    const headFill = isSilhouette ? silCol : 0xffffff;
    hg.circle(0, 0, headR).fill(headFill).stroke({ color: strokeCol, width: 4.5 });

    if (!isSilhouette) {
      const eyeY = -3;
      const eyeDx = 12.5;
      for (const side of [-1, 1]) {
        const ex = side * eyeDx;
        if (blink || expr.mouthStyle === "laugh") {
          const dy = expr.mouthStyle === "laugh" ? -4.5 : 2.8;
          hg.moveTo(ex - 6, eyeY)
            .quadraticCurveTo(ex, eyeY + dy, ex + 6, eyeY)
            .stroke({ color: strokeCol, width: 3.0, cap: "round" });
        } else {
          hg.ellipse(ex, eyeY, 3.6, 5.4 * expr.eyeOpen).fill(strokeCol);
        }
        const by = -14.5 + expr.browLift * 0.85;
        hg.moveTo(ex - side * 6.5, by + expr.browIn * 0.7)
          .quadraticCurveTo(ex, by - 2.2, ex + side * 6.5, by + expr.browOut * 0.7)
          .stroke({ color: strokeCol, width: 2.4, cap: "round" });
      }
      const blushAlpha = Math.max(0.18, expr.blush * 0.42);
      hg.ellipse(-18.5, 7.5, 6.2, 3.3).fill({ color: 0xf4a261, alpha: blushAlpha });
      hg.ellipse(18.5, 7.5, 6.2, 3.3).fill({ color: 0xf4a261, alpha: blushAlpha });

      if (expr.tears > 0.1) {
        for (const side of [-1, 1]) {
          const dropU = (globalTime * 0.9 + (side < 0 ? 0 : 0.45)) % 1;
          hg.ellipse(side * eyeDx, eyeY + 8 + dropU * 20, 2.6, 4.0).fill({ color: 0x38bdf8, alpha: 0.8 });
        }
      }

      const my = 12.5;
      if (talkAmt > 0.25 || expr.mouthStyle === "gasp" || expr.mouthStyle === "laugh") {
        const mh = expr.mouthStyle === "laugh" ? 8.5 : expr.mouthStyle === "gasp" ? 7.5 : lerp(3.5, 8, talkAmt);
        hg.ellipse(0, my, 7.5, mh * 0.68).fill(strokeCol);
      } else if (expr.mouthStyle === "open_smile") {
        hg.moveTo(-9, my - 1).quadraticCurveTo(0, my + 9, 9, my - 1).closePath().fill(strokeCol);
      } else {
        hg.moveTo(-8.5, my)
          .quadraticCurveTo(0, my + expr.smile * 1.45, 8.5, my)
          .stroke({ color: strokeCol, width: 2.8, cap: "round" });
      }
    }
  } else if (renderStyle === "historical_cartoon") {
    // A5 Historical Cartoon: ONE continuous solid white head + short sturdy neck silhouette entering tunic (ZERO horizontal jaw-neck seam, ZERO floating gap!)
    const headFill = isSilhouette ? silCol : 0xfdfcfa;
    const neckHalfW = 11.5;
    const neckJoinY = Math.sqrt(headR * headR - neckHalfW * neckHalfW);
    const neckBottomY = headR + 21;
    const angL = Math.atan2(neckJoinY, -neckHalfW);
    const angR = Math.atan2(neckJoinY, neckHalfW);

    hg.moveTo(-neckHalfW, neckBottomY)
      .lineTo(-neckHalfW, neckJoinY)
      .arc(0, 0, headR, angL, angR, false)
      .lineTo(neckHalfW, neckBottomY)
      .closePath()
      .fill(headFill);

    hg.moveTo(-neckHalfW, neckBottomY)
      .lineTo(-neckHalfW, neckJoinY)
      .arc(0, 0, headR, angL, angR, false)
      .lineTo(neckHalfW, neckBottomY)
      .stroke({ color: strokeCol, width: 3.9, cap: "round", join: "round" });

    if (!isSilhouette) {
      const hairCol = hexToNumber(def.palette.hair, 0x3b2618);
      if (def.hairStyle !== "bald") {
        hg.arc(0, -4, headR + 1.2, Math.PI * 1.06, Math.PI * 1.94)
          .quadraticCurveTo(10, -headR + 18, -6, -headR + 13)
          .quadraticCurveTo(-20, -headR + 20, -(headR + 1.2) * Math.cos(Math.PI * 0.06), -4 - (headR + 1.2) * Math.sin(Math.PI * 0.06))
          .closePath()
          .fill(hairCol)
          .stroke({ color: strokeCol, width: 2.8, join: "round" });
      }

      if (def.accessories.facialHair !== "none") {
        drawFacialHair({
          g: hg,
          style: def.accessories.facialHair,
          hair: hairCol,
          hairDark: shadeColor(hairCol, 0.72),
          outline: strokeCol,
          fs: headR / 41,
          pendulum: stickPendulum,
        });
      }
      if (def.accessories.hat !== "none") {
        drawHeadwear({
          g: hg,
          hat: def.accessories.hat,
          hatCol: hexToNumber(def.wardrobe?.hatColor ?? def.palette.accent, accentCol),
          accent: accentCol,
          outline: strokeCol,
          fs: headR / 41,
          feather: Boolean(def.wardrobe?.feather),
          pendulum: stickPendulum,
        });
      }

      const eyeY = -4;
      const eyeDx = 12.5;
      for (const side of [-1, 1]) {
        const ex = side * eyeDx;
        if (blink || expr.mouthStyle === "laugh") {
          const dy = expr.mouthStyle === "laugh" ? -4.8 : 2.8;
          hg.moveTo(ex - 6, eyeY)
            .quadraticCurveTo(ex, eyeY + dy, ex + 6, eyeY)
            .stroke({ color: strokeCol, width: 3.1, cap: "round" });
        } else {
          hg.ellipse(ex, eyeY, 4.2, 6.2 * expr.eyeOpen).fill(strokeCol);
        }
        const by = -15.5 + expr.browLift;
        hg.moveTo(ex - side * 7.5, by + expr.browIn)
          .quadraticCurveTo(ex, by - 1.5, ex + side * 7.5, by + expr.browOut)
          .stroke({ color: strokeCol, width: 3.0, cap: "round" });
      }

      hg.moveTo(0, 1.5)
        .quadraticCurveTo(3.2, 4.8, 0.5, 6.8)
        .stroke({ color: strokeCol, width: 2.1, cap: "round" });

      hg.ellipse(-19, 8.5, 5.8, 3.1).fill({ color: 0xe68b73, alpha: Math.max(0.16, expr.blush * 0.4) });
      hg.ellipse(19, 8.5, 5.8, 3.1).fill({ color: 0xe68b73, alpha: Math.max(0.16, expr.blush * 0.4) });

      if (expr.tears > 0.1) {
        for (const side of [-1, 1]) {
          const dropU = (globalTime * 0.9 + (side < 0 ? 0 : 0.45)) % 1;
          hg.ellipse(side * eyeDx, eyeY + 8 + dropU * 20, 2.6, 4.0).fill({ color: 0x38bdf8, alpha: 0.85 });
        }
      }

      const my = 15.5;
      if (talkAmt > 0.25 || expr.mouthStyle === "gasp" || expr.mouthStyle === "laugh") {
        const mh = expr.mouthStyle === "laugh" ? 9.5 : expr.mouthStyle === "gasp" ? 8.2 : lerp(3.8, 8.8, talkAmt);
        hg.ellipse(0, my, 8.5, mh * 0.7).fill(strokeCol);
      } else if (expr.mouthStyle === "open_smile") {
        hg.moveTo(-10, my - 1).quadraticCurveTo(0, my + 10, 10, my - 1).closePath().fill(strokeCol);
      } else {
        hg.moveTo(-9.5, my)
          .quadraticCurveTo(0, my + expr.smile * 1.45, 9.5, my)
          .stroke({ color: strokeCol, width: 2.9, cap: "round" });
      }
    }
  } else if (renderStyle === "cartoon_bean_2d") {
    // Cartoon & 3D World: superellipse bean head (H/W ≈ 0.935, pointed crown 1.75, fuller jaw 2.26, chin taper -0.12, +8% facing bulge)
    // Drawn with thick-thin dark plum #241726 ink ring (w(θ) = w0*(1 + 0.5*cos(θ - 64°))) — ZERO blush, ZERO eye catchlights!
    const rx = 60;
    const ry = 56;
    const steps = 48;
    const thickAng = 1.12; // ~64° bottom-right shadow side
    const w0 = 7.4;
    const outerPts: number[] = [];
    const innerPts: number[] = [];
    for (let i = 0; i < steps; i++) {
      const th = (i / steps) * Math.PI * 2;
      const c = Math.cos(th);
      const s = Math.sin(th);
      const n = s < 0 ? 1.75 : 2.26;
      const exp = 2 / n;
      let px = Math.sign(c) * Math.pow(Math.abs(c), exp);
      const py = Math.sign(s) * Math.pow(Math.abs(s), exp);
      px *= (1 - 0.12 * py) * (1 + 0.08 * Math.sign(px));
      const bx = px * rx;
      const by = py * ry;
      const len = Math.hypot(bx, by) || 1;
      const nx = bx / len;
      const ny = by / len;
      const halfW = 0.5 * w0 * (1 + 0.5 * Math.cos(th - thickAng));
      outerPts.push(bx + nx * halfW, by + ny * halfW);
      innerPts.push(bx - nx * halfW, by - ny * halfW);
    }

    // 1) Outer thick-thin plum ink silhouette
    hg.poly(outerPts, true).fill(strokeCol);

    // 2) Bright pale face fill (median luma ~0.93 — off-white or pale warm skin)
    const faceBase = isSilhouette ? silCol : 0xfff8f2;
    hg.poly(innerPts, true).fill(faceBase);

    if (!isSilhouette) {
      // Soft painted lavender shadow crescent on bottom-right side away from upper-left key light
      hg.moveTo(rx * 0.42, -ry * 0.68)
        .bezierCurveTo(rx * 0.96, -ry * 0.12, rx * 0.88, ry * 0.78, -rx * 0.25, ry * 0.86)
        .bezierCurveTo(rx * 0.36, ry * 0.62, rx * 0.68, ry * 0.06, rx * 0.42, -ry * 0.68)
        .closePath()
        .fill({ color: 0xded3ea, alpha: 0.58 });

      // Subtle warm inner key rim along upper-left lit edge (head interior only!)
      hg.moveTo(-rx * 0.66, -ry * 0.42)
        .quadraticCurveTo(-rx * 0.84, 0, -rx * 0.58, ry * 0.44)
        .stroke({ color: 0xffead0, width: 2.6, cap: "round", alpha: 0.55 });

      const hairCol = hexToNumber(def.palette.hair, 0x4a3022);
      if (def.hairStyle !== "bald" && def.accessories.hat === "none") {
        hg.arc(0, -14, rx * 0.86, Math.PI * 1.08, Math.PI * 1.92)
          .quadraticCurveTo(10, -ry + 24, -14, -ry + 18)
          .closePath()
          .fill(hairCol)
          .stroke({ color: strokeCol, width: 4.0, join: "round" });
      }

      if (def.accessories.hat !== "none") {
        drawHeadwear({
          g: hg,
          hat: def.accessories.hat,
          hatCol: hexToNumber(def.wardrobe?.hatColor ?? def.palette.accent, accentCol),
          accent: accentCol,
          outline: strokeCol,
          fs: headR / 42,
          feather: Boolean(def.wardrobe?.feather),
          pendulum: stickPendulum,
        });
      }

      // Features shifted +0.08 W (+9.5 px) toward facing side; eye spacing = 0.26 W (eyeDx = 15.6 px)
      const fx = 9.5;
      const eyeY = -1;
      const eyeDx = 15.6;
      const isShocked =
        layer.expression === "shock" ||
        layer.expression === "fear" ||
        layer.expression === "awe" ||
        expr.mouthStyle === "gasp";

      // Faster natural blinks every ~1.9s lasting ~4f (0.13s)
      const beanBlink = (globalTime + ph * 0.7) % 1.95 > 1.82;

      for (const side of [-1, 1]) {
        const ex = fx + side * eyeDx;
        if (beanBlink || expr.mouthStyle === "laugh") {
          const dy = expr.mouthStyle === "laugh" ? -4.5 : 0;
          hg.moveTo(ex - 9.5, eyeY)
            .quadraticCurveTo(ex, eyeY + dy, ex + 9.5, eyeY)
            .stroke({ color: strokeCol, width: 4.0, cap: "round" });
        } else if (isShocked) {
          // Measured shock eyes: nearly-touching white sclera circles (~0.22 W diam) + small dark pupil dot (NO catchlight!)
          hg.circle(ex, eyeY, 12.6).fill(0xffffff).stroke({ color: strokeCol, width: 3.6 });
          hg.circle(ex + 2.0, eyeY + 0.5, 3.6).fill(strokeCol);
        } else {
          // Iconic deadpan half-lidded eye: crisp upper lid line + dark half-disc below (NO catchlight!)
          const erx = 9.2;
          const ery = Math.max(4.5, 9.8 * expr.eyeOpen);
          hg.moveTo(ex - erx, eyeY)
            .arc(ex, eyeY, erx, Math.PI, 0, true)
            .closePath()
            .fill(strokeCol);
          if (ery < erx * 0.85) {
            hg.ellipse(ex, eyeY + 2.5, erx * 0.85, ery * 0.55).fill(strokeCol);
          }
          hg.moveTo(ex - erx - 1.6, eyeY)
            .lineTo(ex + erx + 1.6, eyeY)
            .stroke({ color: strokeCol, width: 3.8, cap: "round" });
        }

        // Tapered eyebrows at y ≈ -0.20 W (-23 px), slight skeptical asymmetry on neutral
        const skepOffset = layer.expression === "neutral" && side > 0 ? -4.2 : 0;
        const by = -22 + expr.browLift + skepOffset;
        hg.moveTo(ex - side * 10, by + expr.browIn * 0.85)
          .quadraticCurveTo(ex, by - 2.0, ex + side * 10, by + expr.browOut * 0.85)
          .stroke({ color: strokeCol, width: 4.8, cap: "round" });
      }

      if (def.accessories.facialHair !== "none") {
        drawFacialHair({
          g: hg,
          style: def.accessories.facialHair,
          hair: hairCol,
          hairDark: shadeColor(hairCol, 0.72),
          outline: strokeCol,
          fs: headR / 44,
          pendulum: stickPendulum,
        });
      }

      // NO blush cheeks! (0/40 reference faces have them)
      if (expr.tears > 0.1) {
        for (const side of [-1, 1]) {
          const dropU = (globalTime * 0.9 + (side < 0 ? 0 : 0.45)) % 1;
          hg.ellipse(fx + side * eyeDx, eyeY + 11 + dropU * 22, 3.0, 4.6).fill({ color: 0x38bdf8, alpha: 0.85 });
        }
      }

      // Mouth at y ≈ +0.19 W (+22 px), shifted toward facing side
      const my = 22;
      if (expr.mouthStyle === "open_smile" || expr.mouthStyle === "laugh") {
        // White teeth box with thin dark plum ink dividers
        hg.roundRect(fx - 13, my - 5, 26, 11, 4).fill(0xffffff).stroke({ color: strokeCol, width: 3.0 });
        hg.moveTo(fx - 4.5, my - 5).lineTo(fx - 4.5, my + 6).stroke({ color: strokeCol, width: 1.8 });
        hg.moveTo(fx + 4.5, my - 5).lineTo(fx + 4.5, my + 6).stroke({ color: strokeCol, width: 1.8 });
      } else if (talkAmt > 0.25 || expr.mouthStyle === "gasp") {
        const mh = expr.mouthStyle === "gasp" ? 13 : lerp(4.5, 11, talkAmt);
        hg.ellipse(fx, my + 1, 9.5, mh * 0.78).fill(0x5a1e28).stroke({ color: strokeCol, width: 3.0 });
      } else {
        // Short deadpan tilted dash (0.11 W)
        hg.moveTo(fx - 7.5, my + 1)
          .quadraticCurveTo(fx, my + expr.smile * 1.2, fx + 7.5, my - 1.5)
          .stroke({ color: strokeCol, width: 4.0, cap: "round" });
      }
    }
  } else {
    // Filled cartoon head (white paper for B1-B6/A2/A7, warm skin for B8 Greek Mythology)
    const headFill =
      renderStyle === "greek_mythology"
        ? skinCol
        : renderStyle === "retro_tv"
          ? 0xf4f7ff
          : 0xfdfcfa;

    hg.circle(0, 0, headR).fill(headFill).stroke({
      color: renderStyle === "retro_tv" ? 0x93c5fd : strokeCol,
      width: renderStyle === "meme" ? 7.5 : renderStyle === "retro_tv" ? 3.2 : 4.2,
    });

    const faceInk = renderStyle === "retro_tv" ? 0x0b0e16 : strokeCol;

    // A7 Rubber Hose: signature two fine curved hair tufts + pie-cut eyes
    if (renderStyle === "rubber_hose") {
      hg.moveTo(-6, -headR)
        .quadraticCurveTo(-18, -headR - 22, -2, -headR - 18)
        .stroke({ color: faceInk, width: 3.4, cap: "round" });
      hg.moveTo(4, -headR)
        .quadraticCurveTo(18, -headR - 24, 16, -headR - 12)
        .stroke({ color: faceInk, width: 3.4, cap: "round" });
    }

    // B8 Greek Mythology: hair, laurel wreath & beard
    if (renderStyle === "greek_mythology") {
      const hairCol = hexToNumber(def.palette.hair, 0x3b2618);
      hg.arc(0, -6, headR + 2, Math.PI * 1.05, Math.PI * 1.95).fill(hairCol).stroke({ color: strokeCol, width: 3.2 });
      // Golden Greek laurel leaves
      for (const side of [-1, 1]) {
        for (let k = 0; k < 3; k++) {
          hg.ellipse(side * (16 + k * 9), -headR + 4 + k * 5, 7, 3.5)
            .fill(0xe5b84b)
            .stroke({ color: strokeCol, width: 1.5 });
        }
      }
      if (def.accessories.facialHair !== "none") {
        drawFacialHair({
          g: hg,
          style: def.accessories.facialHair,
          hair: hairCol,
          hairDark: shadeColor(hairCol, 0.72),
          outline: strokeCol,
          fs: headR / 41,
          pendulum: stickPendulum,
        });
      } else if (def.age === "elder") {
        drawFacialHair({
          g: hg,
          style: "full_beard",
          hair: hairCol,
          hairDark: shadeColor(hairCol, 0.72),
          outline: strokeCol,
          fs: headR / 41,
          pendulum: stickPendulum,
        });
      }
    }

    // Optional facial hair & hats on expressive non-minimalist stickman styles
    if (
      renderStyle !== "greek_mythology" &&
      renderStyle !== "modern_beanie" &&
      def.accessories.facialHair !== "none"
    ) {
      const hairCol = hexToNumber(def.palette.hair, 0x1e1a1c);
      drawFacialHair({
        g: hg,
        style: def.accessories.facialHair,
        hair: hairCol,
        hairDark: shadeColor(hairCol, 0.72),
        outline: faceInk,
        fs: headR / 41,
        pendulum: stickPendulum,
      });
    }
    if (
      renderStyle !== "modern_beanie" &&
      def.accessories.hat !== "none"
    ) {
      drawHeadwear({
        g: hg,
        hat: def.accessories.hat,
        hatCol: hexToNumber(def.wardrobe?.hatColor ?? def.palette.accent, accentCol),
        accent: accentCol,
        outline: faceInk,
        fs: headR / 41,
        feather: Boolean(def.wardrobe?.feather),
        pendulum: stickPendulum,
      });
    }

    // B6 Meme: asymmetric short side-part tuft
    if (renderStyle === "meme") {
      hg.moveTo(-26, -headR + 10)
        .quadraticCurveTo(-6, -headR - 16, 22, -headR + 6)
        .stroke({ color: faceInk, width: 6.5, cap: "round" });
    }

    // Eyes
    const eyeY = -4;
    const eyeDx = renderStyle === "handdrawn" ? 13 : 14;
    for (const side of [-1, 1]) {
      const ex = side * eyeDx;
      if (blink || expr.mouthStyle === "laugh") {
        const dy = expr.mouthStyle === "laugh" ? -5 : 3;
        hg.moveTo(ex - 7, eyeY).quadraticCurveTo(ex, eyeY + dy, ex + 7, eyeY).stroke({ color: faceInk, width: 3.5, cap: "round" });
      } else if (renderStyle === "rubber_hose") {
        // 1930s classic oval pie-cut eyes
        hg.ellipse(ex, eyeY, 5.5, 9.5).fill(faceInk);
        hg.poly([ex, eyeY, ex + 6, eyeY - 5, ex + 6, eyeY + 1]).fill(headFill);
      } else if (renderStyle === "greek_mythology") {
        // B8 standard: dark eye shape with single crisp white dot
        hg.ellipse(ex, eyeY, 5.8, 7.2 * expr.eyeOpen).fill(0x141010);
        hg.circle(ex - 1.5, eyeY - 2.2, 2.0).fill(0xffffff);
      } else if (renderStyle === "modern_beanie") {
        // A2 minimal dot eyes (anti-bug-eye rule)
        hg.circle(ex, eyeY, 4.2).fill(faceInk);
      } else {
        // Expressive cartoon oval eyes
        hg.ellipse(ex, eyeY, 4.8, 6.8 * expr.eyeOpen).fill(faceInk);
        if (renderStyle === "meme" || renderStyle === "handdrawn") {
          hg.circle(ex - 1.2, eyeY - 2, 1.5).fill(0xffffff);
        }
      }

      // Expressive eyebrows (stronger in B1, B6 Meme, B8)
      if (renderStyle !== "modern_beanie") {
        const by = -18 + expr.browLift;
        hg.moveTo(ex - side * 8, by + expr.browIn)
          .lineTo(ex + side * 9, by + expr.browOut)
          .stroke({ color: faceInk, width: renderStyle === "meme" ? 5.0 : 3.2, cap: "round" });
      }
    }

    // Blush / Tears
    if (expr.blush > 0.2 && renderStyle !== "retro_tv") {
      hg.ellipse(-20, 9, 7, 3.8).fill({ color: 0xf43f5e, alpha: expr.blush * 0.45 });
      hg.ellipse(20, 9, 7, 3.8).fill({ color: 0xf43f5e, alpha: expr.blush * 0.45 });
    }
    if (expr.tears > 0.1) {
      for (const side of [-1, 1]) {
        const dropU = (globalTime * 0.9 + (side < 0 ? 0 : 0.45)) % 1;
        hg.ellipse(side * eyeDx, eyeY + 9 + dropU * 22, 3, 4.5).fill({ color: 0x38bdf8, alpha: 0.85 });
      }
    }

    // Mouth
    const my = 15;
    if (talkAmt > 0.25 || expr.mouthStyle === "gasp" || expr.mouthStyle === "laugh") {
      const mh = expr.mouthStyle === "laugh" ? 11 : expr.mouthStyle === "gasp" ? 9 : lerp(4, 10, talkAmt);
      hg.ellipse(0, my, 10, mh * 0.72).fill(faceInk);
    } else if (expr.mouthStyle === "open_smile") {
      hg.moveTo(-12, my - 1).quadraticCurveTo(0, my + 12, 12, my - 1).closePath().fill(faceInk);
    } else {
      hg.moveTo(-11, my)
        .quadraticCurveTo(0, my + expr.smile * 1.6, 11, my)
        .stroke({ color: faceInk, width: renderStyle === "meme" ? 4.8 : 3.2, cap: "round" });
    }

    // A2 Modern Beanie: signature smooth rounded red beanie (no pom-pom!)
    if (renderStyle === "modern_beanie") {
      hg.moveTo(-headR - 2, -12)
        .bezierCurveTo(-headR, -headR * 1.55, headR, -headR * 1.55, headR + 2, -12)
        .closePath()
        .fill(0xe11d48)
        .stroke({ color: 0x16161c, width: 3.6, join: "round" });
      hg.roundRect(-headR - 4, -18, headR * 2 + 8, 12, 6)
        .fill(shadeColor(0xe11d48, 0.84))
        .stroke({ color: 0x16161c, width: 3.2 });
    }
  }

  // Front tunic collar rim overlapping neck base for A5 Historical Cartoon (prevents gap during head tilt)
  if (renderStyle === "historical_cartoon" && !isSilhouette) {
    const cg = new Graphics();
    cg.moveTo(-15.5, uShY + 6)
      .quadraticCurveTo(0, uShY + 15, 15.5, uShY + 6)
      .stroke({ color: strokeCol, width: 3.4, cap: "round" });
    upper.addChild(cg);
  }

  // Front arm
  drawUpperLimb(shoulderOffsetX, uShY + 12, fa1, fa2, ua, fa, strokeCol, strokeW, handStyle);
}
