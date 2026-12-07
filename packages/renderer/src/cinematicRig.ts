import { Container, Graphics } from "pixi.js";
import type { CharacterDefinition, Layer } from "@storia/schema";
import { clamp, hexToNumber, lerp, shadeColor } from "./color.js";
import { drawHeadwear } from "./rigHairAndAccessories.js";
import { solveGroundedLegIK, solvePendulumSway } from "./rigKinematics.js";
import type { StickmanExprSnapshot, StickmanPoseSnapshot } from "./stickmanRig.js";

type CharacterLayer = Extract<Layer, { type: "character" }>;

function mixColor(a: number, b: number, t: number): number {
  const k = clamp(t, 0, 1);
  const ar = (a >> 16) & 0xff;
  const ag = (a >> 8) & 0xff;
  const ab = a & 0xff;
  const br = (b >> 16) & 0xff;
  const bg = (b >> 8) & 0xff;
  const bb = b & 0xff;
  const r = Math.round(ar + (br - ar) * k);
  const g = Math.round(ag + (bg - ag) * k);
  const bl = Math.round(ab + (bb - ab) * k);
  return (r << 16) | (g << 8) | bl;
}

/**
 * Gently tempers hyper-saturated cartoon primaries into grounded cinematic fabric tones
 * while preserving the user's chosen hue identity.
 */
function cinemaFabricTone(col: number): number {
  return mixColor(col, 0x222938, 0.14);
}

/**
 * Draws a smooth lineless painterly tapered limb (thigh, calf, bicep, forearm)
 * with 4-value directional shading (ambient shadow, core shadow, lit core, specular edge)
 * and soft rim bounce light — zero cartoon black outlines.
 */
function drawPainterlyLimb(
  g: Graphics,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  r0: number,
  r1: number,
  baseCol: number,
  opts: {
    rimCol?: number;
    cuffCol?: number;
    isBack?: boolean;
  } = {},
): void {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const mul = opts.isBack ? 0.82 : 1.0;
  const main = shadeColor(baseCol, mul);
  const coreShadow = shadeColor(main, 0.64);
  const deepEdge = shadeColor(main, 0.48);
  const keyLight = shadeColor(main, 1.2);
  const rim = opts.rimCol ?? shadeColor(main, 1.38);

  const ax = x0 - nx * r0;
  const ay = y0 - ny * r0;
  const bx = x0 + nx * r0;
  const by = y0 + ny * r0;
  const cx = x1 + nx * r1;
  const cy = y1 + ny * r1;
  const ex = x1 - nx * r1;
  const ey = y1 - ny * r1;

  // Base volume
  g.circle(x0, y0, r0).fill(main);
  g.circle(x1, y1, r1).fill(main);
  g.poly([ax, ay, bx, by, cx, cy, ex, ey]).fill(main);

  // Sculpted painterly shadow plane on the right/back side
  const m0x = x0 + nx * r0 * 0.06;
  const m0y = y0 + ny * r0 * 0.06;
  const m1x = x1 + nx * r1 * 0.06;
  const m1y = y1 + ny * r1 * 0.06;
  g.poly([m0x, m0y, bx, by, cx, cy, m1x, m1y]).fill({ color: coreShadow, alpha: 0.72 });

  // Deeper terminator edge on outer right silhouette
  const d0x = x0 + nx * r0 * 0.56;
  const d0y = y0 + ny * r0 * 0.56;
  const d1x = x1 + nx * r1 * 0.56;
  const d1y = y1 + ny * r1 * 0.56;
  g.poly([d0x, d0y, bx, by, cx, cy, d1x, d1y]).fill({ color: deepEdge, alpha: 0.48 });

  // Broad soft key-light plane on upper-left flank
  const l0x = x0 - nx * r0 * 0.44;
  const l0y = y0 - ny * r0 * 0.44;
  const l1x = x1 - nx * r1 * 0.44;
  const l1y = y1 - ny * r1 * 0.44;
  g.moveTo(l0x, l0y).lineTo(l1x, l1y).stroke({
    color: keyLight,
    width: Math.max(2.2, (r0 + r1) * 0.3),
    cap: "round",
    alpha: 0.45,
  });

  // Crisp subtle key rim along left contour
  g.moveTo(ax, ay).lineTo(ex, ey).stroke({
    color: rim,
    width: 1.4,
    cap: "round",
    alpha: opts.isBack ? 0.16 : 0.36,
  });

  if (opts.cuffCol !== undefined) {
    const tC = 0.85;
    const fx = lerp(x0, x1, tC);
    const fy = lerp(y0, y1, tC);
    const rc = lerp(r0, r1, tC) * 1.08;
    g.moveTo(fx - nx * rc, fy - ny * rc)
      .lineTo(fx + nx * rc, fy + ny * rc)
      .stroke({ color: opts.cuffCol, width: Math.max(4, rc * 0.65), cap: "butt" });
  }
}

/**
 * Draws an anatomically proportional slender hand (palm + angled thumb + tapered fingers).
 */
function drawRealisticHand(
  g: Graphics,
  wx: number,
  wy: number,
  ang: number,
  skinCol: number,
  size: number,
): void {
  const dx = Math.sin(ang);
  const dy = Math.cos(ang);
  const px = Math.cos(ang);
  const py = -Math.sin(ang);
  const sDark = shadeColor(skinCol, 0.72);
  const sLight = shadeColor(skinCol, 1.12);

  // Slender palm + tapered fingers silhouette
  const pts = [
    wx - px * size * 0.44, wy - py * size * 0.44,
    wx + dx * size * 0.9 - px * size * 0.48, wy + dy * size * 0.9 - py * size * 0.48,
    wx + dx * size * 1.55 - px * size * 0.12, wy + dy * size * 1.55 - py * size * 0.12,
    wx + dx * size * 1.35 + px * size * 0.36, wy + dy * size * 1.35 + py * size * 0.36,
    wx + dx * size * 0.72 + px * size * 0.52, wy + dy * size * 0.72 + py * size * 0.52,
    wx + px * size * 0.42, wy + py * size * 0.42,
  ];
  g.poly(pts).fill(skinCol);
  // Subtle palm core shadow & dorsal highlight
  g.poly([
    wx + dx * size * 0.2, wy + dy * size * 0.2,
    wx + dx * size * 1.35 + px * size * 0.36, wy + dy * size * 1.35 + py * size * 0.36,
    wx + dx * size * 0.72 + px * size * 0.52, wy + dy * size * 0.72 + py * size * 0.52,
    wx + px * size * 0.42, wy + py * size * 0.42,
  ]).fill({ color: sDark, alpha: 0.46 });
  g.moveTo(wx + dx * size * 0.25 - px * size * 0.25, wy + dy * size * 0.25 - py * size * 0.25)
    .lineTo(wx + dx * size * 1.15 - px * size * 0.15, wy + dy * size * 1.15 - py * size * 0.15)
    .stroke({ color: sLight, width: 1.8, alpha: 0.48, cap: "round" });
  // Natural angled thumb
  g.moveTo(wx + dx * size * 0.22 + px * size * 0.36, wy + dy * size * 0.22 + py * size * 0.36)
    .lineTo(wx + dx * size * 0.85 + px * size * 0.76, wy + dy * size * 0.85 + py * size * 0.76)
    .stroke({ color: skinCol, width: size * 0.34, cap: "round" });
}

/**
 * Draws a proportional cinematic leather boot / modern tailored shoe (no oversized cartoon clown feet).
 */
function drawRealisticBoot(
  g: Graphics,
  fx: number,
  fy: number,
  shoeCol: number,
  isFemale: boolean,
): void {
  const sMain = cinemaFabricTone(shoeCol);
  const sDark = shadeColor(sMain, 0.56);
  const sLight = shadeColor(sMain, 1.35);
  const len = isFemale ? 22 : 25;

  // Boot ankle shaft
  g.roundRect(fx - 8.5, fy - 12, 16, 13, 3.5).fill(sDark);
  // Sculpted upper leather vamp
  g.moveTo(fx - 9, fy - 3)
    .quadraticCurveTo(fx + 2, fy - 7, fx + len * 0.55, fy - 1)
    .quadraticCurveTo(fx + len, fy + 1.5, fx + len, fy + 7.5)
    .lineTo(fx - 9.5, fy + 7.5)
    .closePath()
    .fill(sMain);
  // Lower shadow plane + subtle toe leather sheen
  g.poly([fx - 9, fy + 2, fx + len, fy + 3.5, fx + len, fy + 7.5, fx - 9.5, fy + 7.5]).fill({ color: sDark, alpha: 0.58 });
  g.ellipse(fx + len * 0.58, fy + 0.5, 5.5, 1.9).fill({ color: sLight, alpha: 0.38 });
  // Sleek low-profile heel & dark welt sole
  g.roundRect(fx - 10, fy + 6.8, len + 10.5, 3.8, 1.4).fill(0x111520);
  g.rect(fx - 9.5, fy + 6.4, len + 9.5, 1.1).fill({ color: 0x64748b, alpha: 0.55 });
}

/**
 * Draws realistic painterly volume back-hair (no black anime outlines, natural fall & layered depth).
 */
function drawCinematicHairBack(
  g: Graphics,
  hairStyle: CharacterDefinition["hairStyle"],
  hairCol: number,
  accentCol: number,
  rx: number,
  ry: number,
  swayX: number,
  lagY: number,
): void {
  if (hairStyle === "bald" || hairStyle === "buzz" || hairStyle === "short" || hairStyle === "undercut" || hairStyle === "pompadour" || hairStyle === "spiky" || hairStyle === "slick_back" || hairStyle === "side_sweep" || hairStyle === "parted" || hairStyle === "mohawk") {
    return;
  }
  const hDeep = shadeColor(hairCol, 0.55);
  const hMid = shadeColor(hairCol, 0.8);
  const hSheen = shadeColor(hairCol, 1.24);
  const s = swayX * 0.65;

  if (hairStyle === "ponytail") {
    // Sleek gathered high-to-mid realistic ponytail draping gracefully over the back shoulder
    g.moveTo(-rx * 0.55, -ry * 0.25)
      .bezierCurveTo(-rx * 1.45, -ry * 0.1, -rx * 1.78 + s, ry * 0.95, -rx * 1.18 + s * 1.1, ry * 2.55 + lagY)
      .bezierCurveTo(-rx * 0.72 + s * 0.5, ry * 1.65, -rx * 0.92, ry * 0.45, -rx * 0.48, ry * 0.05)
      .closePath()
      .fill(hDeep);
    // Layered mid-strand ribbon inside ponytail
    g.moveTo(-rx * 0.72, -ry * 0.14)
      .bezierCurveTo(-rx * 1.38, ry * 0.1, -rx * 1.5 + s * 0.9, ry * 1.15, -rx * 1.06 + s, ry * 2.28 + lagY)
      .stroke({ color: hMid, width: 6.5, cap: "round", alpha: 0.8 });
    g.moveTo(-rx * 0.85, ry * 0.15)
      .quadraticCurveTo(-rx * 1.3 + s * 0.6, ry * 0.95, -rx * 1.12 + s * 0.8, ry * 1.68)
      .stroke({ color: hSheen, width: 2.2, cap: "round", alpha: 0.42 });
    // Minimal fabric hair tie
    g.ellipse(-rx * 0.76, -ry * 0.16, 4.2, 6.2).fill(cinemaFabricTone(accentCol));
  } else if (hairStyle === "bob") {
    g.moveTo(-rx * 1.08, -ry * 0.62)
      .bezierCurveTo(-rx * 1.38, ry * 0.2, -rx * 1.24 + s * 0.3, ry * 1.32, -rx * 0.58 + s * 0.2, ry * 1.28)
      .lineTo(rx * 0.58 + s * 0.2, ry * 1.28)
      .bezierCurveTo(rx * 1.24 + s * 0.3, ry * 1.32, rx * 1.38, ry * 0.2, rx * 1.08, -ry * 0.62)
      .closePath()
      .fill(hDeep);
  } else if (hairStyle === "updo" || hairStyle === "side_bun") {
    const bx = hairStyle === "side_bun" ? rx * 0.88 : 0;
    const by = hairStyle === "side_bun" ? -ry * 0.28 : -ry * 1.12;
    g.ellipse(bx, by, 13.5, 11.5).fill(hDeep);
    g.ellipse(bx - 2, by - 2, 9.5, 7.5).fill(hMid);
  } else if (hairStyle === "afro") {
    g.ellipse(0, -ry * 0.28, rx * 1.78, ry * 1.48).fill(hDeep);
    g.ellipse(-4, -ry * 0.34, rx * 1.56, ry * 1.3).fill(hMid);
  } else {
    // long / wavy / long_layered / half_up / braids / twin_tails / dreadlocks
    const wave = hairStyle === "wavy" ? 6 : 0;
    g.moveTo(-rx * 1.04, -ry * 0.68)
      .bezierCurveTo(-rx * 1.44 - wave, ry * 0.2, -rx * 1.34 + s + wave, ry * 1.9, -rx * 0.88 + s, ry * 2.95 + lagY)
      .quadraticCurveTo(s * 0.45, ry * 3.18 + lagY, rx * 0.88 + s, ry * 2.95 + lagY)
      .bezierCurveTo(rx * 1.34 + s - wave, ry * 1.9, rx * 1.44 + wave, ry * 0.2, rx * 1.04, -ry * 0.68)
      .closePath()
      .fill(hDeep);
    for (const dx of [-0.65, 0.65]) {
      g.moveTo(dx * rx, ry * 0.4)
        .quadraticCurveTo(dx * rx * 1.06 + s * 0.5, ry * 1.6, dx * rx * 0.82 + s, ry * 2.65 + lagY)
        .stroke({ color: hMid, width: 3.5, alpha: 0.5, cap: "round" });
    }
  }
}

/**
 * Draws realistic painterly volume front-hair (layered locks, forehead cast shadow, soft silk sheen — zero Dragon Ball spikes!).
 */
function drawCinematicHairFront(
  g: Graphics,
  hairStyle: CharacterDefinition["hairStyle"],
  hairCol: number,
  rx: number,
  ry: number,
  isFemale: boolean,
): void {
  if (hairStyle === "bald") return;
  const hDark = shadeColor(hairCol, 0.64);
  const hLight = shadeColor(hairCol, 1.32);
  const hRim = shadeColor(hairCol, 1.52);

  if (hairStyle === "buzz") {
    g.moveTo(-rx * 0.94, -ry * 0.34)
      .bezierCurveTo(-rx * 0.92, -ry * 1.1, rx * 0.92, -ry * 1.1, rx * 0.94, -ry * 0.34)
      .quadraticCurveTo(0, -ry * 0.56, -rx * 0.94, -ry * 0.34)
      .closePath()
      .fill({ color: hDark, alpha: 0.92 });
    return;
  }

  // Soft realistic cast shadow from hairline onto forehead
  g.moveTo(-rx * 0.88, -ry * 0.34)
    .quadraticCurveTo(0, -ry * 0.46, rx * 0.88, -ry * 0.34)
    .lineTo(rx * 0.82, -ry * 0.18)
    .quadraticCurveTo(0, -ry * 0.3, -rx * 0.82, -ry * 0.18)
    .closePath()
    .fill({ color: 0x1a1420, alpha: 0.14 });

  if (hairStyle === "spiky" || hairStyle === "undercut" || hairStyle === "pompadour") {
    // Modern cinematic tousled textured quiff / swept fade (natural volume, NEVER cartoon triangles!)
    // Tapered temple sides
    g.moveTo(-rx * 1.0, -ry * 0.14).quadraticCurveTo(-rx * 1.04, -ry * 0.45, -rx * 0.9, -ry * 0.74).lineTo(-rx * 0.74, -ry * 0.46).lineTo(-rx * 0.88, -ry * 0.08).closePath().fill(hDark);
    g.moveTo(rx * 1.0, -ry * 0.14).quadraticCurveTo(rx * 1.04, -ry * 0.45, rx * 0.9, -ry * 0.74).lineTo(rx * 0.74, -ry * 0.46).lineTo(rx * 0.88, -ry * 0.08).closePath().fill(hDark);
    // Main sculpted hair mass sweeping naturally from left to right
    g.moveTo(-rx * 0.98, -ry * 0.32)
      .bezierCurveTo(-rx * 1.12, -ry * 0.96, -rx * 0.58, -ry * 1.38, rx * 0.16, -ry * 1.32)
      .bezierCurveTo(rx * 0.86, -ry * 1.26, rx * 1.12, -ry * 0.86, rx * 0.98, -ry * 0.28)
      .bezierCurveTo(rx * 0.68, -ry * 0.54, rx * 0.24, -ry * 0.46, -rx * 0.08, -ry * 0.52)
      .bezierCurveTo(-rx * 0.46, -ry * 0.56, -rx * 0.76, -ry * 0.48, -rx * 0.98, -ry * 0.32)
      .closePath()
      .fill(hairCol);
    // Right shaded volume + sculpted organic frontal lock
    g.moveTo(rx * 0.1, -ry * 1.3)
      .bezierCurveTo(rx * 0.82, -ry * 1.24, rx * 1.1, -ry * 0.86, rx * 0.98, -ry * 0.28)
      .bezierCurveTo(rx * 0.68, -ry * 0.54, rx * 0.34, -ry * 0.5, rx * 0.22, -ry * 0.72)
      .closePath()
      .fill({ color: hDark, alpha: 0.56 });
    // Subtle natural loose strands over forehead
    g.moveTo(-rx * 0.32, -ry * 0.62).quadraticCurveTo(-rx * 0.2, -ry * 0.36, -rx * 0.04, -ry * 0.28).quadraticCurveTo(-rx * 0.1, -ry * 0.48, -rx * 0.16, -ry * 0.66).closePath().fill(hairCol);
    g.moveTo(rx * 0.16, -ry * 0.64).quadraticCurveTo(rx * 0.34, -ry * 0.42, rx * 0.48, -ry * 0.32).quadraticCurveTo(rx * 0.42, -ry * 0.52, rx * 0.34, -ry * 0.68).closePath().fill(hDark);
    // Soft painted silk sheen strokes following hair flow
    g.moveTo(-rx * 0.66, -ry * 0.88).quadraticCurveTo(-rx * 0.12, -ry * 1.18, rx * 0.46, -ry * 0.96).stroke({ color: hLight, width: 3.6, alpha: 0.48, cap: "round" });
    g.moveTo(-rx * 0.48, -ry * 0.74).quadraticCurveTo(0, -ry * 0.96, rx * 0.28, -ry * 0.82).stroke({ color: hRim, width: 1.8, alpha: 0.36, cap: "round" });
  } else if (hairStyle === "ponytail" || hairStyle === "updo" || hairStyle === "side_bun" || hairStyle === "slick_back") {
    // Sleek pulled-back realistic crown with soft side-parted framing locks along temples
    g.moveTo(-rx * 1.0, -ry * 0.24)
      .bezierCurveTo(-rx * 1.08, -ry * 1.14, rx * 1.08, -ry * 1.14, rx * 1.0, -ry * 0.24)
      .bezierCurveTo(rx * 0.62, -ry * 0.56, rx * 0.1, -ry * 0.6, -rx * 0.22, -ry * 0.42)
      .bezierCurveTo(-rx * 0.54, -ry * 0.34, -rx * 0.8, -ry * 0.38, -rx * 1.0, -ry * 0.24)
      .closePath()
      .fill(hairCol);
    // Right crown shadow
    g.moveTo(rx * 0.08, -ry * 1.12)
      .bezierCurveTo(rx * 0.92, -ry * 1.04, rx * 1.06, -ry * 0.54, rx * 1.0, -ry * 0.24)
      .quadraticCurveTo(rx * 0.56, -ry * 0.56, rx * 0.24, -ry * 0.68)
      .closePath()
      .fill({ color: hDark, alpha: 0.52 });
    // Graceful temple-framing face strands (gives realistic editorial portrait framing!)
    if (isFemale || hairStyle === "ponytail") {
      g.moveTo(-rx * 0.96, -ry * 0.32).bezierCurveTo(-rx * 1.08, ry * 0.08, -rx * 0.98, ry * 0.52, -rx * 0.78, ry * 0.78)
        .bezierCurveTo(-rx * 0.82, ry * 0.44, -rx * 0.88, ry * 0.05, -rx * 0.8, -ry * 0.28).closePath().fill(hairCol);
      g.moveTo(rx * 0.96, -ry * 0.32).bezierCurveTo(rx * 1.06, ry * 0.08, rx * 0.96, ry * 0.48, rx * 0.78, ry * 0.72)
        .bezierCurveTo(rx * 0.82, ry * 0.4, rx * 0.86, ry * 0.05, rx * 0.8, -ry * 0.28).closePath().fill(hDark);
    }
    // Natural parted hairline silk sheen
    g.moveTo(-rx * 0.58, -ry * 0.82).quadraticCurveTo(-rx * 0.1, -ry * 1.02, rx * 0.42, -ry * 0.84).stroke({ color: hLight, width: 3.2, alpha: 0.46, cap: "round" });
  } else {
    // Natural parted / layered short, bob, long, wavy, curly editorial volume
    g.moveTo(-rx * 1.04, -ry * 0.16)
      .bezierCurveTo(-rx * 1.14, -ry * 1.18, rx * 1.14, -ry * 1.18, rx * 1.04, -ry * 0.16)
      .bezierCurveTo(rx * 0.68, -ry * 0.56, rx * 0.18, -ry * 0.58, -rx * 0.14, -ry * 0.42)
      .bezierCurveTo(-rx * 0.52, -ry * 0.36, -rx * 0.82, -ry * 0.34, -rx * 1.04, -ry * 0.16)
      .closePath()
      .fill(hairCol);
    g.moveTo(rx * 0.14, -ry * 1.14)
      .bezierCurveTo(rx * 0.96, -ry * 1.04, rx * 1.12, -ry * 0.52, rx * 1.04, -ry * 0.16)
      .quadraticCurveTo(rx * 0.6, -ry * 0.56, rx * 0.28, -ry * 0.64)
      .closePath()
      .fill({ color: hDark, alpha: 0.5 });
    if (isFemale || hairStyle === "long" || hairStyle === "wavy" || hairStyle === "bob" || hairStyle === "long_layered") {
      g.moveTo(-rx * 1.02, -ry * 0.26).bezierCurveTo(-rx * 1.16, ry * 0.22, -rx * 1.02, ry * 0.82, -rx * 0.74, ry * 1.12)
        .bezierCurveTo(-rx * 0.84, ry * 0.64, -rx * 0.9, ry * 0.16, -rx * 0.84, -ry * 0.24).closePath().fill(hairCol);
      g.moveTo(rx * 1.02, -ry * 0.26).bezierCurveTo(rx * 1.16, ry * 0.22, rx * 1.02, ry * 0.82, rx * 0.74, ry * 1.12)
        .bezierCurveTo(rx * 0.84, ry * 0.64, rx * 0.9, ry * 0.16, rx * 0.84, -ry * 0.24).closePath().fill(hDark);
    }
    g.moveTo(-rx * 0.6, -ry * 0.84).quadraticCurveTo(-rx * 0.08, -ry * 1.06, rx * 0.48, -ry * 0.84).stroke({ color: hLight, width: 3.4, alpha: 0.45, cap: "round" });
  }
}

/**
 * Draws slender realistic designer eyeglasses (thin metallic wire / modern acetate + subtle glass glint).
 */
function drawCinematicGlasses(
  g: Graphics,
  glasses: CharacterDefinition["accessories"]["glasses"],
  eyeDx: number,
  eyeY: number,
): void {
  if (glasses === "none") return;
  const gW = 7.4;
  const gH = glasses === "round" ? 6.8 : 5.2;
  const isSun = glasses === "sunglasses";
  const frameCol = glasses === "round" ? 0xc9a152 : 0x1e222e;

  if (glasses === "eyepatch") {
    g.moveTo(-21, -14).lineTo(21, 8).stroke({ color: 0x16141a, width: 2.2 });
    g.ellipse(eyeDx, eyeY, 8.2, 6.8).fill(0x18151d);
    return;
  }
  if (glasses === "monocle") {
    g.circle(eyeDx, eyeY, 7.2).fill({ color: 0xdff5ff, alpha: 0.18 }).stroke({ color: 0xc9a152, width: 1.5 });
    return;
  }
  for (const side of [-1, 1]) {
    const gx = side * eyeDx;
    if (glasses === "round") {
      g.circle(gx, eyeY + 0.5, gH)
        .fill({ color: isSun ? 0x0b0f1a : 0xdaf2ff, alpha: isSun ? 0.86 : 0.14 })
        .stroke({ color: frameCol, width: 1.45 });
    } else {
      g.roundRect(gx - gW, eyeY - gH * 0.85, gW * 2, gH * 1.7, 2.8)
        .fill({ color: isSun ? 0x0b0f1a : 0xdaf2ff, alpha: isSun ? 0.86 : 0.14 })
        .stroke({ color: frameCol, width: 1.45 });
    }
    g.moveTo(gx - gW * 0.45, eyeY - gH * 0.28)
      .lineTo(gx - gW * 0.08, eyeY - gH * 0.56)
      .stroke({ color: 0xffffff, width: 1.2, alpha: 0.55, cap: "round" });
  }
  g.moveTo(-eyeDx + gW * 0.88, eyeY - 0.5)
    .quadraticCurveTo(0, eyeY - 2.2, eyeDx - gW * 0.88, eyeY - 0.5)
    .stroke({ color: frameCol, width: 1.4 });
}

/**
 * Renders a semi-realistic 7-head-proportion cinematic character (Arcane / Graphic Novel painterly planes).
 * Zero black cartoon outlines, adult facial geometry, orbital socket shading, natural almond eyes,
 * sculpted trapezius/shoulders, layered tailored jacket/coat, and volume-painted hair.
 */
export function renderCinematicRealisticCharacter(
  container: Container,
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
    def.age === "teen" ? 0.91 : 1.0;

  root.scale.set(faceLeft ? -ageScale : ageScale, ageScale);
  container.addChild(root);

  const ph = (def.id.charCodeAt(0) + def.id.length * 7) * 0.73;
  const runW = pose.run ?? 0;
  const sitW = pose.sit ?? 0;
  const kneelW = pose.kneel ?? 0;
  const danceW = pose.dance ?? 0;
  const walkW = clamp(walkSpeed + (pose.walk ?? 0) + runW * 0.92, 0, 1);

  const walkCycle = globalTime * (runW > 0.2 ? 11.4 : 7.0) + ph;
  const walkBounce = Math.abs(Math.sin(walkCycle)) * (runW > 0.2 ? 10 : 5) * walkW;
  const danceBounce = Math.abs(Math.sin(globalTime * 6.0 + ph)) * 7 * danceW;
  const idleBob = Math.sin(globalTime * 2.0 + ph) * 1.8;

  const activePose = pose.activePose ?? layer.pose;
  let ba1 = pose.ba1;
  let ba2 = pose.ba2;
  let fa1 = pose.fa1;
  let fa2 = pose.fa2;
  if (activePose === "wave" || activePose === "wave_both") {
    const osc = Math.sin(globalTime * 7.2 + ph) * 0.26;
    fa2 += osc;
    if (activePose === "wave_both") ba2 -= osc;
  }
  if (activePose === "celebrate" || activePose === "victory") {
    const pulse = Math.sin(globalTime * 5.8 + ph) * 0.08;
    ba1 += pulse;
    fa1 -= pulse;
  }
  if (danceW > 0.05) {
    const dOsc = Math.sin(globalTime * 6.0 + ph) * 0.36 * danceW;
    ba1 += dOsc;
    fa1 += dOsc;
  }
  if (walkW > 0.02 && sitW < 0.2) {
    const sw = Math.sin(walkCycle) * (runW > 0.2 ? 0.56 : 0.36) * walkW;
    ba1 += sw;
    fa1 -= sw;
  }

  const isSil = layer.silhouette;
  const silCol = hexToNumber(layer.tint ?? "#0f1526", 0x0f1526);
  const rawSkin = hexToNumber(def.palette.skin, 0xe2b490);
  const skinCol = isSil ? silCol : mixColor(rawSkin, 0xd8a282, 0.14);
  const hairCol = isSil ? silCol : hexToNumber(def.palette.hair, 0x221b26);
  const shirtCol = isSil ? silCol : cinemaFabricTone(hexToNumber(def.palette.shirt, 0x36557d));
  const jacketCol = isSil ? silCol : def.palette.jacket ? cinemaFabricTone(hexToNumber(def.palette.jacket)) : undefined;
  const pantsCol = isSil ? silCol : cinemaFabricTone(hexToNumber(def.palette.pants, 0x1f2636));
  const shoeCol = isSil ? silCol : cinemaFabricTone(hexToNumber(def.palette.shoes, 0x161922));
  const accentCol = isSil ? silCol : cinemaFabricTone(hexToNumber(def.palette.accent, 0xc99c4a));
  const torsoMainCol = jacketCol ?? shirtCol;
  const isFemale = def.genderPresentation === "feminine";

  // 6.8 - 7.1 head heroic human proportions (~420px tall, head height ~61px!)
  const legH = isFemale ? 212 : 216;
  const torsoH = isFemale ? 136 : 142;
  const headRx = isFemale ? 21.8 : 23.2;
  const headRy = isFemale ? 29.5 : 30.8;
  const hipY = -legH + 46 * sitW + 66 * kneelW - walkBounce * 0.45 - danceBounce * 0.45;
  const shoulderY = hipY - torsoH + idleBob * 0.5;
  const headY = shoulderY - headRy - 13.5;
  const armU = isFemale ? 69 : 73;
  const armF = isFemale ? 64 : 68;

  const isTalking = layer.talkWindows.some(([s, e]) => localTime >= s && localTime <= e);
  const talkAmt = isTalking ? 0.35 + 0.65 * Math.abs(Math.sin(globalTime * 14)) : 0;
  const isBlinking = (globalTime + ph) % 4.3 > 4.18;

  // Soft grounded ambient occlusion shadow
  const shadowG = new Graphics();
  shadowG.ellipse(0, 8, 56, 12).fill({ color: 0x040710, alpha: 0.32 });
  shadowG.ellipse(0, 8, 34, 6.5).fill({ color: 0x02040a, alpha: 0.26 });
  root.addChild(shadowG);

  // =========================================================================
  // 1. ANATOMICAL LEGS & TAILORED TROUSERS
  // =========================================================================
  const legG = new Graphics();
  root.addChild(legG);
  const legSpread = isFemale ? 15.5 : 17.5;
  const bo = layer.boneOverrides;

  for (let sideIdx = 0; sideIdx < 2; sideIdx++) {
    const hx = sideIdx === 0 ? -legSpread : legSpread;
    const ik = solveGroundedLegIK({
      hipX: hx,
      hipY,
      legLen: legH,
      sideIndex: sideIdx as 0 | 1,
      walkCycle,
      walkWeight: walkW,
      runWeight: runW,
      sitWeight: sitW,
      kneelWeight: kneelW,
      danceWeight: danceW,
      globalTime,
      phaseOffset: ph,
      overrideThigh: sideIdx === 0 ? bo.leftThigh : bo.rightThigh,
      overrideShin: sideIdx === 0 ? bo.leftShin : bo.rightShin,
    });
    const u1 = legH * 0.51;
    const u2 = legH * 0.49;
    const kx = hx + Math.sin(ik.thighAng) * u1;
    const ky = hipY + Math.cos(ik.thighAng) * u1;
    const fx = kx + Math.sin(ik.thighAng + ik.kneeAng) * u2;
    const fy = ky + Math.cos(ik.thighAng + ik.kneeAng) * u2;
    const isBack = sideIdx === 0;

    const thighR = isFemale ? 15.8 : 17.2;
    const kneeR = isFemale ? 10.6 : 11.8;
    const ankleR = isFemale ? 7.2 : 8.2;

    drawPainterlyLimb(legG, hx, hipY, kx, ky, thighR, kneeR, pantsCol, { isBack });
    drawPainterlyLimb(legG, kx, ky, fx, fy, kneeR, ankleR, pantsCol, {
      isBack,
      cuffCol: shadeColor(pantsCol, 0.7),
    });
    // Subtle fabric knee-fold crease shadow
    legG.moveTo(kx - 4, ky + 1).quadraticCurveTo(kx + 1, ky + 3.5, kx + 5, ky + 0.5).stroke({
      color: shadeColor(pantsCol, 0.48),
      width: 1.5,
      alpha: 0.55,
      cap: "round",
    });
    drawRealisticBoot(legG, fx, fy + 1, shoeCol, isFemale);
  }

  // Sculpted pelvis/hip join
  const hipW = isFemale ? 34 : 35;
  legG.ellipse(0, hipY + 5, hipW, 18).fill(pantsCol);
  legG.ellipse(9, hipY + 7, hipW * 0.62, 14).fill({ color: shadeColor(pantsCol, 0.64), alpha: 0.6 });

  // =========================================================================
  // 2. UPPER BODY CONTAINER (BACK HAIR, BACK ARM, TORSO/COAT, NECK, HEAD, FRONT ARM)
  // =========================================================================
  const upper = new Container();
  upper.position.set(0, hipY);
  upper.rotation = (pose.torsoTilt ?? 0) + (danceW > 0.05 ? Math.sin(globalTime * 6.0 + ph) * 0.05 * danceW : 0);
  root.addChild(upper);

  const uShY = shoulderY - hipY;
  const uHeadY = headY - hipY;
  const shOffX = isFemale ? 31.5 : 39.5;
  const headRot = (bo.head ?? 0) + expr.tilt + Math.sin(globalTime * 1.3 + ph) * 0.018;

  const pendulum = solvePendulumSway({
    timeSec: globalTime,
    phaseOffset: ph,
    walkCycle,
    walkWeight: walkW,
    runWeight: runW,
    danceWeight: danceW,
    headTilt: headRot,
    torsoTilt: upper.rotation,
    strength: def.wardrobe?.secondaryMotion ?? 1,
  });

  // Back hair behind torso/shoulders
  if (!isSil) {
    const backHairGroup = new Container();
    backHairGroup.position.set(0, uHeadY);
    backHairGroup.rotation = headRot;
    upper.addChild(backHairGroup);
    const bhg = new Graphics();
    backHairGroup.addChild(bhg);
    drawCinematicHairBack(bhg, def.hairStyle, hairCol, accentCol, headRx, headRy, pendulum.swayX, pendulum.lagY);
  }

  const ug = new Graphics();
  upper.addChild(ug);

  const drawArm = (sx: number, sy: number, a1: number, a2: number, isBack: boolean) => {
    const ex = sx + Math.sin(a1) * armU;
    const ey = sy + Math.cos(a1) * armU;
    const wx = ex + Math.sin(a1 + a2) * armF;
    const wy = ey + Math.cos(a1 + a2) * armF;
    const hCol = isBack ? shadeColor(skinCol, 0.86) : skinCol;

    drawPainterlyLimb(ug, sx, sy, ex, ey, isFemale ? 10.2 : 12.2, isFemale ? 8.2 : 9.4, torsoMainCol, { isBack });
    drawPainterlyLimb(ug, ex, ey, wx, wy, isFemale ? 8.0 : 9.2, isFemale ? 5.6 : 6.4, torsoMainCol, {
      isBack,
      cuffCol: shadeColor(torsoMainCol, 0.68),
    });
    // Subtle inner elbow fabric fold
    ug.circle(ex + 1, ey, 3.5).fill({ color: shadeColor(torsoMainCol, 0.52), alpha: 0.36 });
    drawRealisticHand(ug, wx, wy, a1 + a2, hCol, isFemale ? 7.8 : 8.8);
  };

  // Back arm
  drawArm(-shOffX, uShY + 17, ba1, ba2, true);

  // =========================================================================
  // 3. SCULPTED ANATOMICAL TORSO, TRAPEZIUS & LAYERED CINEMATIC COAT/JACKET
  // =========================================================================
  const shW = isFemale ? 36 : 45;
  const waistW = isFemale ? 23.5 : 31.5;
  const hemW = isFemale ? 33 : 36;
  const tH = Math.abs(uShY) + 16;
  const tDark = shadeColor(torsoMainCol, 0.58);
  const tDeep = shadeColor(torsoMainCol, 0.42);
  const tLight = shadeColor(torsoMainCol, 1.24);
  const innerCol = jacketCol ? shirtCol : mixColor(0xeef2f7, torsoMainCol, 0.1);

  // Natural sloped trapezius shoulders bridging neck into torso (zero boxy robot shoulders!)
  ug.moveTo(-12, uShY - 12)
    .quadraticCurveTo(-shW * 0.56, uShY - 4, -shW, uShY + 8)
    .bezierCurveTo(-shW - 1, uShY + tH * 0.36, -waistW - 3, uShY + tH * 0.62, -waistW, uShY + tH * 0.74)
    .quadraticCurveTo(-hemW, 6, -hemW + 1, 20)
    .quadraticCurveTo(0, 26, hemW - 1, 20)
    .quadraticCurveTo(hemW, 6, waistW, uShY + tH * 0.74)
    .bezierCurveTo(waistW + 3, uShY + tH * 0.62, shW + 1, uShY + tH * 0.36, shW, uShY + 8)
    .quadraticCurveTo(shW * 0.56, uShY - 4, 12, uShY - 12)
    .closePath()
    .fill(torsoMainCol);

  // Sculpted painterly shadow plane across right side of chest/waist
  ug.moveTo(4, uShY - 10)
    .quadraticCurveTo(shW * 0.56, uShY - 4, shW, uShY + 8)
    .bezierCurveTo(shW + 1, uShY + tH * 0.36, waistW + 3, uShY + tH * 0.62, hemW - 1, 20)
    .lineTo(2, 23)
    .closePath()
    .fill({ color: tDark, alpha: 0.64 });

  // Broad upper-left key-light chest plane + subtle fabric tension folds
  ug.ellipse(-shW * 0.38, uShY + tH * 0.25, shW * 0.34, tH * 0.22).fill({ color: tLight, alpha: 0.34 });
  if (isFemale) {
    // Subtle painterly bust light/shadow plane
    ug.ellipse(-10, uShY + 38, 12, 8).fill({ color: tLight, alpha: 0.22 });
    ug.moveTo(-20, uShY + 49).quadraticCurveTo(0, uShY + 55, 20, uShY + 49).stroke({ color: tDeep, width: 2.2, alpha: 0.32, cap: "round" });
  } else {
    // Subtle pectoral plane & shoulder seam
    ug.moveTo(-24, uShY + 44).quadraticCurveTo(-6, uShY + 48, 22, uShY + 44).stroke({ color: tDeep, width: 2.0, alpha: 0.28, cap: "round" });
  }

  // Open tailored jacket inner shirt V-panel + crisp structured coat lapels + inner tie/turtleneck
  ug.poly([-13, uShY - 4, 13, uShY - 4, 6.5, uShY + 72, -6.5, uShY + 72]).fill(innerCol);
  ug.poly([0, uShY - 4, 13, uShY - 4, 6.5, uShY + 72, 0, uShY + 72]).fill({ color: shadeColor(innerCol, 0.8), alpha: 0.55 });
  // Structured left & right notched jacket lapels
  ug.poly([-13, uShY - 5, -24, uShY + 14, -18, uShY + 24, -22, uShY + 30, -8, uShY + 68, -6, uShY + 68]).fill(tLight);
  ug.poly([13, uShY - 5, 24, uShY + 14, 18, uShY + 24, 22, uShY + 30, 8, uShY + 68, 6, uShY + 68]).fill(tDeep);
  // Refined slim tie / scarf accent
  ug.poly([-3.5, uShY + 10, 3.5, uShY + 10, 5, uShY + 54, 0, uShY + 64, -5, uShY + 54]).fill(accentCol);
  ug.poly([0, uShY + 10, 3.5, uShY + 10, 5, uShY + 54, 0, uShY + 64]).fill({ color: shadeColor(accentCol, 0.72), alpha: 0.55 });
  // Welt chest pocket + subtle diagonal fabric waist creases
  ug.moveTo(-26, uShY + 48).lineTo(-14, uShY + 48).stroke({ color: tDeep, width: 2.4, cap: "round" });
  ug.moveTo(-waistW + 5, uShY + tH * 0.64).quadraticCurveTo(-8, uShY + tH * 0.72, -3, uShY + tH * 0.68).stroke({ color: tDeep, width: 1.5, alpha: 0.45, cap: "round" });
  ug.moveTo(waistW - 5, uShY + tH * 0.64).quadraticCurveTo(8, uShY + tH * 0.72, 3, uShY + tH * 0.68).stroke({ color: tDeep, width: 1.5, alpha: 0.45, cap: "round" });

  // Tailored dark leather belt + brushed metallic buckle + coat hem split
  ug.roundRect(-waistW - 0.5, -2, (waistW + 0.5) * 2, 9.5, 2.5).fill(0x141822);
  ug.roundRect(-6.5, -2.5, 13, 10.5, 2).fill(0x94a3b8);
  ug.roundRect(-3.8, -0.5, 7.6, 6.5, 1).fill(0x141822);
  ug.moveTo(0, 7.5).lineTo(0, 22).stroke({ color: tDeep, width: 1.8, alpha: 0.7 });

  // Anatomical neck with clavicle hollow & realistic cast jaw shadow
  const neckW = isFemale ? 7.8 : 9.4;
  ug.roundRect(-neckW, uShY - 24, neckW * 2, 28, 5).fill(skinCol);
  ug.poly([0, uShY - 24, neckW, uShY - 24, neckW, uShY + 4, 0, uShY + 4]).fill({ color: shadeColor(skinCol, 0.74), alpha: 0.55 });
  ug.poly([-neckW, uShY - 22, neckW, uShY - 22, 1, uShY - 3]).fill({ color: shadeColor(skinCol, 0.62), alpha: 0.72 });
  // Raised shirt collar wings
  ug.poly([-14, uShY - 7, -2, uShY + 8, -10, uShY + 12]).fill(innerCol);
  ug.poly([14, uShY - 7, 2, uShY + 8, 10, uShY + 12]).fill(shadeColor(innerCol, 0.84));

  // =========================================================================
  // 4. SEMI-REALISTIC HEAD & FACIAL PLANES (ASARO HEAD / ARCANE STYLE — ZERO ANIME!)
  // =========================================================================
  const headGroup = new Container();
  headGroup.position.set(0, uHeadY);
  headGroup.rotation = headRot;
  upper.addChild(headGroup);

  const hg = new Graphics();
  headGroup.addChild(hg);

  const sShadow = shadeColor(skinCol, 0.68);
  const sDeep = shadeColor(skinCol, 0.54);
  const sSss = mixColor(shadeColor(skinCol, 0.8), 0xc45a4c, 0.24); // warm subsurface terminator
  const sLight = shadeColor(skinCol, 1.15);

  // Proportionally discrete anatomical ears (aligned from brow to nose base)
  for (const side of [-1, 1]) {
    hg.ellipse(side * (headRx * 0.96), 2, 4.4, 7.4).fill(side > 0 ? sShadow : skinCol);
    hg.ellipse(side * (headRx * 0.94), 2.5, 2.2, 4.2).fill({ color: sDeep, alpha: 0.45 });
  }

  // Adult sculpted head & jawline contour (distinct masculine angular jaw vs refined feminine oval)
  const jawW = isFemale ? headRx * 0.62 : headRx * 0.74;
  const chinW = isFemale ? 4.2 : 6.2;
  hg.moveTo(-headRx, -headRy * 0.22)
    .bezierCurveTo(-headRx * 1.02, headRy * 0.16, -headRx * 0.92, headRy * 0.48, -jawW, headRy * 0.66)
    .quadraticCurveTo(-chinW * 1.6, headRy * 0.94, -chinW, headRy * 1.0)
    .lineTo(chinW, headRy * 1.0)
    .quadraticCurveTo(chinW * 1.6, headRy * 0.94, jawW, headRy * 0.66)
    .bezierCurveTo(headRx * 0.92, headRy * 0.48, headRx * 1.02, headRy * 0.16, headRx, -headRy * 0.22)
    .bezierCurveTo(headRx * 0.95, -headRy * 1.08, -headRx * 0.95, -headRy * 1.08, -headRx, -headRy * 0.22)
    .closePath()
    .fill(skinCol);

  // Arcane-style Asaro painterly shadow plane across right temple, cheekbone & jawline
  hg.moveTo(headRx * 0.22, -headRy * 0.88)
    .bezierCurveTo(headRx * 0.86, -headRy * 0.72, headRx * 1.02, -headRy * 0.18, headRx, headRy * 0.14)
    .bezierCurveTo(headRx * 0.92, headRy * 0.48, jawW, headRy * 0.66, chinW, headRy * 1.0)
    .lineTo(0, headRy * 1.0)
    .bezierCurveTo(headRx * 0.42, headRy * 0.64, headRx * 0.56, headRy * 0.15, headRx * 0.34, -headRy * 0.32)
    .closePath()
    .fill({ color: sShadow, alpha: 0.62 });

  // Warm subsurface scattering (SSS) transition ribbon along light/shadow terminator
  hg.moveTo(headRx * 0.18, -headRy * 0.55)
    .bezierCurveTo(headRx * 0.46, -headRy * 0.05, headRx * 0.36, headRy * 0.52, 0, headRy * 0.96)
    .stroke({ color: sSss, width: 4.5, alpha: 0.34, cap: "round" });

  // Key-light planar highlights on forehead, left cheekbone & chin
  hg.ellipse(-headRx * 0.32, -headRy * 0.44, headRx * 0.32, headRy * 0.18).fill({ color: sLight, alpha: 0.42 });
  hg.ellipse(-headRx * 0.46, headRy * 0.22, headRx * 0.24, headRy * 0.14).fill({ color: sLight, alpha: 0.36 });
  hg.ellipse(-2, headRy * 0.84, 5.2, 2.6).fill({ color: sLight, alpha: 0.34 });

  // Subtle cheekbone hollow shadows (gives adult sculptural structure)
  hg.moveTo(jawW * 0.85, headRy * 0.42).quadraticCurveTo(headRx * 0.46, headRy * 0.54, headRx * 0.38, headRy * 0.28).stroke({ color: sDeep, width: 2.2, alpha: 0.22, cap: "round" });

  // Orbital eye socket shadow (key secret of realistic human portraits!)
  const eyeDx = isFemale ? 9.4 : 9.8;
  const eyeY = -1.8;
  for (const side of [-1, 1]) {
    const ex = side * eyeDx;
    hg.ellipse(ex, eyeY - 1.2, 7.6, 5.2).fill({ color: sShadow, alpha: side > 0 ? 0.36 : 0.22 });
  }

  // Natural adult almond eyes (human proportions — NOT giant anime discs!)
  const irisCol = def.wardrobe?.eyeColor
    ? hexToNumber(def.wardrobe.eyeColor)
    : isFemale
      ? 0x3b6e8c
      : 0x455a75;

  for (const side of [-1, 1]) {
    const ex = side * eyeDx;
    if (isBlinking || expr.mouthStyle === "laugh") {
      hg.moveTo(ex - 5.8, eyeY)
        .quadraticCurveTo(ex, eyeY + (expr.mouthStyle === "laugh" ? -2.8 : 2.2), ex + 5.8, eyeY)
        .stroke({ color: 0x221b24, width: 2.0, cap: "round" });
    } else {
      const eW = 5.9;
      const eH = clamp(3.3 * expr.eyeOpen, 1.5, 4.2);
      // Natural almond eye opening (soft ivory sclera, never glowing pure white)
      hg.moveTo(ex - eW, eyeY + 0.4)
        .quadraticCurveTo(ex, eyeY - eH * 1.15, ex + eW, eyeY + 0.2)
        .quadraticCurveTo(ex, eyeY + eH * 0.95, ex - eW, eyeY + 0.4)
        .closePath()
        .fill(0xeaf0f6);
      // Discrete natural iris partially tucked under upper eyelid
      hg.circle(ex + 0.2, eyeY + 0.3, 2.75).fill(shadeColor(irisCol, 0.52));
      hg.circle(ex + 0.2, eyeY + 0.45, 2.2).fill(irisCol);
      hg.circle(ex + 0.2, eyeY + 0.3, 1.25).fill(0x0c0f18);
      // Upper eyelid cast shadow across sclera & top of iris
      hg.moveTo(ex - eW, eyeY + 0.2)
        .quadraticCurveTo(ex, eyeY - eH * 1.1, ex + eW, eyeY + 0.1)
        .quadraticCurveTo(ex, eyeY - eH * 0.2, ex - eW, eyeY + 0.2)
        .closePath()
        .fill({ color: 0x2a2433, alpha: 0.38 });
      // Single realistic micro-catchlight
      hg.circle(ex - 0.9, eyeY - 0.7, 0.85).fill({ color: 0xffffff, alpha: 0.88 });
      // Defined upper lash line + delicate eyelid fold crease
      hg.moveTo(ex - eW - 0.6, eyeY + 0.5)
        .quadraticCurveTo(ex, eyeY - eH * 1.22, ex + eW + 0.8, eyeY + 0.2)
        .stroke({ color: 0x1a1520, width: isFemale ? 2.2 : 1.85, cap: "round" });
      hg.moveTo(ex - 4.4, eyeY - eH - 1.8)
        .quadraticCurveTo(ex, eyeY - eH - 3.2, ex + 4.4, eyeY - eH - 1.6)
        .stroke({ color: sDeep, width: 1.0, alpha: 0.48, cap: "round" });
      hg.moveTo(ex - 3.8, eyeY + eH + 0.6)
        .quadraticCurveTo(ex, eyeY + eH + 1.3, ex + 3.8, eyeY + eH + 0.5)
        .stroke({ color: sShadow, width: 0.9, alpha: 0.42, cap: "round" });
    }

    // Sculpted natural eyebrows sitting close to the orbital brow ridge
    const by = -8.5 + clamp(expr.browLift * 0.55, -2.0, 1.8);
    const bInnerY = by + expr.browIn * 0.45;
    const bOuterY = by + expr.browOut * 0.45;
    hg.moveTo(ex - side * 5.8, bInnerY)
      .quadraticCurveTo(ex + side * 1.0, by - 1.6, ex + side * 6.8, bOuterY)
      .stroke({ color: shadeColor(hairCol, 0.72), width: isFemale ? 2.2 : 2.9, cap: "round" });
  }

  // Sculpted anatomical nose (bridge key-highlight, right lateral shadow plane, triangular base & subtle nostrils)
  hg.moveTo(0.8, -5.5)
    .lineTo(2.4, 7.6)
    .lineTo(0.2, 9.6)
    .lineTo(-1.2, 8.2)
    .closePath()
    .fill({ color: sShadow, alpha: 0.46 });
  hg.moveTo(-0.8, -4.5).lineTo(-1.2, 6.4).stroke({ color: sLight, width: 1.9, alpha: 0.55, cap: "round" });
  hg.poly([-3.6, 8.6, 0.2, 10.6, 3.8, 8.6, 0.2, 7.6]).fill({ color: sDeep, alpha: 0.45 });
  hg.circle(-2.2, 8.6, 0.95).fill({ color: sDeep, alpha: 0.65 });
  hg.circle(2.4, 8.6, 0.95).fill({ color: sDeep, alpha: 0.65 });

  // Natural adult sculpted lips (Cupid's bow upper lip in shadow, natural lip seam, lit lower lip + mentolabial shadow)
  const mouthY = 17.5;
  const lipUpper = mixColor(sShadow, isFemale ? 0xa84858 : 0x8f4e4c, isFemale ? 0.48 : 0.3);
  const lipLower = mixColor(skinCol, isFemale ? 0xc46070 : 0xa66560, isFemale ? 0.36 : 0.22);

  if (talkAmt > 0.25 || expr.mouthStyle === "gasp" || expr.mouthStyle === "laugh") {
    const mH = lerp(2.8, 6.2, Math.max(talkAmt, 0.52));
    hg.ellipse(0, mouthY + 1, 7.2, mH).fill(0x3b151e);
    hg.roundRect(-4.8, mouthY + 1 - mH + 0.6, 9.6, Math.min(2.4, mH * 0.45), 1).fill(0xf1f5f9);
    hg.moveTo(-7.2, mouthY + 0.5).quadraticCurveTo(0, mouthY - mH - 0.6, 7.2, mouthY + 0.5).stroke({ color: lipUpper, width: 1.8, cap: "round" });
    hg.moveTo(-6.0, mouthY + mH + 1.2).quadraticCurveTo(0, mouthY + mH + 2.4, 6.0, mouthY + mH + 1.2).stroke({ color: lipLower, width: 1.9, cap: "round" });
  } else {
    const sm = clamp(expr.smile * 0.55, -1.8, 2.2);
    // Upper lip (Cupid's bow in subtle shadow)
    hg.moveTo(-7.4, mouthY)
      .quadraticCurveTo(-2.4, mouthY - 2.2, 0, mouthY - 1.2)
      .quadraticCurveTo(2.4, mouthY - 2.2, 7.4, mouthY)
      .quadraticCurveTo(0, mouthY + 0.6 + sm * 0.4, -7.4, mouthY)
      .closePath()
      .fill(lipUpper);
    // Lower lip (fuller, catching light)
    hg.moveTo(-6.2, mouthY + 0.6)
      .quadraticCurveTo(0, mouthY + 3.8 + sm * 0.5, 6.2, mouthY + 0.6)
      .quadraticCurveTo(0, mouthY + 1.2 + sm * 0.3, -6.2, mouthY + 0.6)
      .closePath()
      .fill(lipLower);
    // Crisp mouth parting line + under-lip chin shadow
    hg.moveTo(-7.2, mouthY + 0.2).quadraticCurveTo(0, mouthY + 0.9 + sm * 0.45, 7.2, mouthY + 0.2).stroke({ color: 0x381e22, width: 1.25, alpha: 0.72, cap: "round" });
    hg.moveTo(-3.6, mouthY + 4.8).quadraticCurveTo(0, mouthY + 5.8, 3.6, mouthY + 4.8).stroke({ color: sDeep, width: 1.3, alpha: 0.36, cap: "round" });
  }

  // Optional subtle realistic facial hair (stubble / goatee / beard)
  if (!isSil && def.accessories.facialHair !== "none") {
    const fCol = shadeColor(hairCol, 0.78);
    if (def.accessories.facialHair === "stubble") {
      hg.moveTo(-jawW * 0.9, headRy * 0.45)
        .quadraticCurveTo(-chinW * 1.5, headRy * 0.95, 0, headRy * 1.0)
        .quadraticCurveTo(chinW * 1.5, headRy * 0.95, jawW * 0.9, headRy * 0.45)
        .quadraticCurveTo(0, headRy * 0.66, -jawW * 0.9, headRy * 0.45)
        .closePath()
        .fill({ color: fCol, alpha: 0.26 });
    } else {
      hg.moveTo(-jawW * 0.92, headRy * 0.36)
        .quadraticCurveTo(-chinW * 1.6, headRy * 1.02, 0, headRy * 1.08)
        .quadraticCurveTo(chinW * 1.6, headRy * 1.02, jawW * 0.92, headRy * 0.36)
        .quadraticCurveTo(0, headRy * 0.68, -jawW * 0.92, headRy * 0.36)
        .closePath()
        .fill({ color: fCol, alpha: 0.86 });
    }
  }

  // Slender designer eyeglasses
  if (!isSil && def.accessories.glasses !== "none") {
    drawCinematicGlasses(hg, def.accessories.glasses, eyeDx, eyeY);
  }

  // Volume-painted front hair (zero black outlines or cartoon spikes)
  if (!isSil) {
    drawCinematicHairFront(hg, def.hairStyle, hairCol, headRx, headRy, isFemale);
    if (def.accessories.hat !== "none") {
      drawHeadwear({
        g: hg,
        hat: def.accessories.hat,
        hatCol: cinemaFabricTone(hexToNumber(def.wardrobe?.hatColor ?? def.palette.accent, accentCol)),
        accent: accentCol,
        outline: shadeColor(hairCol, 0.52),
        fs: headRy / 41,
        feather: Boolean(def.wardrobe?.feather),
        pendulum,
      });
    }
  }

  // Front arm cleanly over torso
  drawArm(shOffX, uShY + 17, fa1, fa2, false);
}
