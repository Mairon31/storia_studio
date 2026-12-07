import { Container, Graphics } from "pixi.js";
import type { CharacterDefinition, CharacterRenderStyle, CharacterWardrobe, GlassesStyle, HatStyle, Layer } from "@storia/schema";
import { resolveRolePreset } from "@storia/schema";
import { renderCinematicRealisticCharacter } from "./cinematicRig.js";
import { clamp, hexToNumber, lerp, shadeColor } from "./color.js";
import { drawBackHair, drawFacialHair, drawFrontHair, drawHeadwear } from "./rigHairAndAccessories.js";
import { solveGroundedLegIK, solvePendulumSway } from "./rigKinematics.js";
import type { StickmanExprSnapshot, StickmanPoseSnapshot } from "./stickmanRig.js";

type CharacterLayer = Extract<Layer, { type: "character" }>;

export type StylizedCharacterMode =
  | "cinematic_realistic"
  | "stylized_3d"
  | "kurzgesagt"
  | "anime_cel"
  | "retro_psx"
  | "paper_cutout"
  | "pixel_theater";

export function isStylizedCharacterMode(style: CharacterRenderStyle): style is StylizedCharacterMode {
  return (
    style === "cinematic_realistic" ||
    style === "stylized_3d" ||
    style === "kurzgesagt" ||
    style === "anime_cel" ||
    style === "retro_psx" ||
    style === "paper_cutout" ||
    style === "pixel_theater"
  );
}

/**
 * Draws an anatomically tapered limb segment (thigh/calf/bicep/forearm) with
 * 3-tone directional shading (key highlight + core + shadow side) and optional crisp ink edge.
 */
function drawTaperedLimbSegment(
  g: Graphics,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  r0: number,
  r1: number,
  baseCol: number,
  opts: {
    inkCol?: number;
    inkWidth?: number;
    volumetric3D?: boolean;
    cuffColor?: number;
  },
): void {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const darkCol = shadeColor(baseCol, opts.volumetric3D ? 0.62 : 0.72);
  const lightCol = shadeColor(baseCol, opts.volumetric3D ? 1.28 : 1.18);

  const ax = x0 - nx * r0;
  const ay = y0 - ny * r0;
  const bx = x0 + nx * r0;
  const by = y0 + ny * r0;
  const cx = x1 + nx * r1;
  const cy = y1 + ny * r1;
  const ex = x1 - nx * r1;
  const ey = y1 - ny * r1;

  // Base sculpted tapered capsule
  g.circle(x0, y0, r0).fill(baseCol);
  g.circle(x1, y1, r1).fill(baseCol);
  g.poly([ax, ay, bx, by, cx, cy, ex, ey]).fill(baseCol);

  // Shadow side wedge (right / lower side away from upper-left key light)
  const mid0x = x0 + nx * r0 * 0.14;
  const mid0y = y0 + ny * r0 * 0.14;
  const mid1x = x1 + nx * r1 * 0.14;
  const mid1y = y1 + ny * r1 * 0.14;
  g.poly([mid0x, mid0y, bx, by, cx, cy, mid1x, mid1y]).fill({
    color: darkCol,
    alpha: opts.volumetric3D ? 0.62 : 0.48,
  });

  // Lit ridge on upper-left key edge
  const hi0x = x0 - nx * r0 * 0.52;
  const hi0y = y0 - ny * r0 * 0.52;
  const hi1x = x1 - nx * r1 * 0.52;
  const hi1y = y1 - ny * r1 * 0.52;
  g.moveTo(hi0x, hi0y).lineTo(hi1x, hi1y).stroke({
    color: lightCol,
    width: Math.max(2, (r0 + r1) * (opts.volumetric3D ? 0.28 : 0.18)),
    cap: "round",
    alpha: opts.volumetric3D ? 0.65 : 0.42,
  });

  // Optional sleeve/trouser cuff band near distal end
  if (opts.cuffColor !== undefined) {
    const tC = 0.84;
    const fx = lerp(x0, x1, tC);
    const fy = lerp(y0, y1, tC);
    const rc = lerp(r0, r1, tC) * 1.07;
    g.moveTo(fx - nx * rc, fy - ny * rc)
      .lineTo(fx + nx * rc, fy + ny * rc)
      .stroke({ color: opts.cuffColor, width: Math.max(4, rc * 0.65), cap: "round" });
  }

  // Crisp studio outline along the outer contour
  if (opts.inkCol !== undefined && (opts.inkWidth ?? 0) > 0) {
    const iw = opts.inkWidth!;
    g.moveTo(ax, ay).lineTo(ex, ey).stroke({ color: opts.inkCol, width: iw, cap: "round" });
    g.moveTo(bx, by).lineTo(cx, cy).stroke({ color: opts.inkCol, width: iw, cap: "round" });
  }
}

/**
 * Draws an expressive sculpted hand oriented along the forearm vector (palm + thumb + curled fingers).
 */
function drawSculptedHand(
  g: Graphics,
  wx: number,
  wy: number,
  forearmAngle: number,
  skinCol: number,
  size: number,
  inkCol?: number,
): void {
  const dirX = Math.sin(forearmAngle);
  const dirY = Math.cos(forearmAngle);
  const perpX = Math.cos(forearmAngle);
  const perpY = -Math.sin(forearmAngle);
  const darkSkin = shadeColor(skinCol, 0.78);
  const lightSkin = shadeColor(skinCol, 1.15);

  const px = wx + dirX * size * 0.45;
  const py = wy + dirY * size * 0.45;
  // Palm + curled finger silhouette
  const pts = [
    wx - perpX * size * 0.58, wy - perpY * size * 0.58,
    px + dirX * size * 0.72 - perpX * size * 0.42, py + dirY * size * 0.72 - perpY * size * 0.42,
    px + dirX * size * 0.96 + perpX * size * 0.12, py + dirY * size * 0.96 + perpY * size * 0.12,
    px + dirX * size * 0.42 + perpX * size * 0.62, py + dirY * size * 0.42 + perpY * size * 0.62,
    wx + perpX * size * 0.54, wy + perpY * size * 0.54,
  ];
  g.poly(pts).fill(skinCol);
  // Subtle palm shadow & knuckle highlight
  g.circle(px + perpX * size * 0.18, py + perpY * size * 0.18, size * 0.36).fill({ color: darkSkin, alpha: 0.42 });
  g.circle(px - perpX * size * 0.14, py - perpY * size * 0.14, size * 0.24).fill({ color: lightSkin, alpha: 0.5 });
  // Angled thumb
  const tx = wx + dirX * size * 0.55 + perpX * size * 0.72;
  const ty = wy + dirY * size * 0.55 + perpY * size * 0.72;
  g.moveTo(wx + perpX * size * 0.35, wy + perpY * size * 0.35)
    .lineTo(tx, ty)
    .stroke({ color: skinCol, width: size * 0.42, cap: "round" });
  if (inkCol !== undefined) {
    g.poly(pts).stroke({ color: inkCol, width: 1.85, join: "round" });
    g.moveTo(wx + perpX * size * 0.45, wy + perpY * size * 0.45)
      .lineTo(tx, ty)
      .stroke({ color: inkCol, width: 1.5, cap: "round", alpha: 0.72 });
  }
}

/**
 * Draws a detailed sculpted sneaker/boot with contrast sole, vamp shading, tongue, and toe specular.
 */
function drawSculptedShoe(
  g: Graphics,
  fx: number,
  fy: number,
  shoeCol: number,
  accentCol: number,
  volumetric3D: boolean,
  inkCol?: number,
): void {
  const sDark = shadeColor(shoeCol, 0.64);
  const sLight = shadeColor(shoeCol, 1.32);
  // Ankle collar
  g.roundRect(fx - 10, fy - 9, 19, 10, 4).fill(sDark);
  // Sculpted upper shoe silhouette
  g.moveTo(fx - 11, fy - 4)
    .quadraticCurveTo(fx + 2, fy - 9, fx + 15, fy - 2)
    .quadraticCurveTo(fx + 26, fy + 1, fx + 25, fy + 9)
    .lineTo(fx - 11, fy + 9)
    .closePath()
    .fill(shoeCol);
  // Lower heel shadow + toe cap specular highlight
  g.moveTo(fx - 11, fy + 1).lineTo(fx + 24, fy + 3).lineTo(fx + 24, fy + 9).lineTo(fx - 11, fy + 9).closePath().fill({ color: sDark, alpha: 0.48 });
  g.ellipse(fx + 14, fy + 1, 7, 2.8).fill({ color: sLight, alpha: volumetric3D ? 0.55 : 0.32 });
  // Stylish accent side stripe + lace bars
  g.moveTo(fx - 2, fy + 2).lineTo(fx + 10, fy - 2).stroke({ color: accentCol, width: 2.2, cap: "round", alpha: 0.85 });
  g.moveTo(fx + 4, fy - 4.5).lineTo(fx + 8, fy - 2.5).stroke({ color: 0xffffff, width: 1.4, cap: "round", alpha: 0.75 });
  g.moveTo(fx + 8, fy - 3).lineTo(fx + 12, fy - 1).stroke({ color: 0xffffff, width: 1.4, cap: "round", alpha: 0.75 });
  // Crisp rubber sole
  g.roundRect(fx - 12, fy + 7.5, 38, 5, 2.5).fill(0xeef2f7);
  g.roundRect(fx - 11, fy + 10.5, 36, 2.2, 1).fill(0x94a3b8);
  if (inkCol !== undefined) {
    g.moveTo(fx - 11, fy - 4)
      .quadraticCurveTo(fx + 2, fy - 9, fx + 15, fy - 2)
      .quadraticCurveTo(fx + 26, fy + 1, fx + 25, fy + 11)
      .lineTo(fx - 12, fy + 11)
      .closePath()
      .stroke({ color: inkCol, width: 2.1, join: "round" });
  }
}

/**
 * Draws detailed glasses / eyewear with frames, tinted glass lens & diagonal specular glint.
 */
function drawStylizedGlasses(
  g: Graphics,
  glasses: CharacterDefinition["accessories"]["glasses"],
  eyeDx: number,
  eyeY: number,
  fs: number,
  frameTint?: number,
): void {
  if (glasses === "none") return;
  if (glasses === "eyepatch") {
    g.moveTo(-36 * fs, -24 * fs).lineTo(36 * fs, 12 * fs).stroke({ color: 0x16141a, width: 3.2 });
    g.ellipse(eyeDx, eyeY, 12.5 * fs, 11.5 * fs).fill(0x18151d).stroke({ color: 0x4b5563, width: 1.8 });
    return;
  }
  if (glasses === "monocle") {
    const gr = 11.5 * fs;
    g.circle(eyeDx, eyeY, gr).fill({ color: 0xdff5ff, alpha: 0.24 }).stroke({ color: 0xeab308, width: 2.4 });
    g.moveTo(eyeDx + gr, eyeY + 2)
      .bezierCurveTo(eyeDx + gr + 6, eyeY + 26, eyeDx + 4, eyeY + 52, eyeDx - 3, eyeY + 60)
      .stroke({ color: 0xeab308, width: 1.4, alpha: 0.85 });
    return;
  }
  const gRad = 11.2 * fs;
  const isSun = glasses === "sunglasses";
  const frameCol = frameTint ?? (glasses === "round" ? 0xd9a841 : 0x181b26);
  for (const side of [-1, 1]) {
    const gx = side * eyeDx;
    if (glasses === "round") {
      g.circle(gx, eyeY, gRad)
        .fill({ color: isSun ? 0x0e1320 : 0xdaf2ff, alpha: isSun ? 0.88 : 0.2 })
        .stroke({ color: frameCol, width: 2.5 });
    } else if (glasses === "cat_eye") {
      g.moveTo(gx - gRad, eyeY - gRad * 0.55)
        .lineTo(gx + gRad * (side > 0 ? 1.15 : 0.95), eyeY - gRad * (side > 0 ? 0.85 : 0.55))
        .lineTo(gx + gRad * 0.95, eyeY + gRad * 0.55)
        .quadraticCurveTo(gx, eyeY + gRad * 0.88, gx - gRad * 0.95, eyeY + gRad * 0.55)
        .closePath()
        .fill({ color: isSun ? 0x0e1320 : 0xdaf2ff, alpha: isSun ? 0.88 : 0.2 })
        .stroke({ color: frameCol, width: 2.5, join: "round" });
    } else {
      g.roundRect(gx - gRad, eyeY - gRad * 0.72, gRad * 2, gRad * 1.44, 4.5)
        .fill({ color: isSun ? 0x0e1320 : 0xdaf2ff, alpha: isSun ? 0.88 : 0.2 })
        .stroke({ color: frameCol, width: 2.5 });
    }
    // Crisp glass specular reflection slash
    g.moveTo(gx - gRad * 0.45, eyeY - gRad * 0.28)
      .lineTo(gx - gRad * 0.06, eyeY - gRad * 0.58)
      .stroke({ color: 0xffffff, width: 2.1, alpha: 0.72, cap: "round" });
  }
  // Metallic bridge + temple tips
  g.moveTo(-eyeDx + gRad, eyeY - 1).quadraticCurveTo(0, eyeY - 4, eyeDx - gRad, eyeY - 1).stroke({ color: frameCol, width: 2.3 });
}

/**
 * Draws a chunky 16-bit integer-grid pixel line with dark 1-block outline.
 */
function drawPixelBlockLine(
  g: Graphics,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  px: number,
  fillCol: number,
  outlineCol: number,
): void {
  const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (px * 0.75)));
  const snap = (v: number) => Math.round(v / px) * px;
  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    pts.push([snap(lerp(x0, x1, u)), snap(lerp(y0, y1, u))]);
  }
  for (const [bx, by] of pts) {
    g.rect(bx - px * 1.1, by - px * 1.1, px * 2.2, px * 2.2).fill(outlineCol);
  }
  for (const [bx, by] of pts) {
    g.rect(bx - px * 0.65, by - px * 0.65, px * 1.3, px * 1.3).fill(fillCol);
  }
}

/**
 * Renders 6 dedicated, full-craft character visual grammars:
 * - `stylized_3d`: Smooth clay/plastic 3D shading with volumetric speculars & contact shadows
 * - `kurzgesagt`: Iconic lineless flat-vector geometric character with two-tone light split
 * - `anime_cel`: Vivid anime cel-shaded character with luminous dual-catchlight eyes & hair halo
 * - `retro_psx`: 1998 PlayStation low-poly faceted character with flat-shaded polygons & vertex jitter
 * - `paper_cutout`: Multi-plane craft-paper stop-motion puppet with white die-cut border & drop shadow
 * - `pixel_theater`: True 16-bit integer-block pixel-art sprite character
 */
export function renderStylizedCharacter(
  container: Container,
  mode: StylizedCharacterMode,
  def: CharacterDefinition,
  layer: CharacterLayer,
  pose: StickmanPoseSnapshot,
  expr: StickmanExprSnapshot,
  localTime: number,
  globalTime: number,
  walkSpeed: number,
  faceLeft: boolean,
): void {
  if (mode === "cinematic_realistic") {
    renderCinematicRealisticCharacter(container, def, layer, pose, expr, localTime, globalTime, walkSpeed, faceLeft);
    return;
  }
  container.removeChildren();
  const root = new Container();

  const ageScale =
    def.age === "toddler" ? 0.64 :
    def.age === "boy" || def.age === "girl" ? 0.78 :
    def.age === "teen" ? 0.9 : 1.0;

  root.scale.set(faceLeft ? -ageScale : ageScale, ageScale);
  container.addChild(root);

  const ph = (def.id.charCodeAt(0) + def.id.length * 7) * 0.73;
  const runW = pose.run ?? 0;
  const sitW = pose.sit ?? 0;
  const kneelW = pose.kneel ?? 0;
  const danceW = pose.dance ?? 0;
  const walkW = clamp(walkSpeed + (pose.walk ?? 0) + runW * 0.92, 0, 1);

  const walkCycle = globalTime * (runW > 0.2 ? 12.0 : 7.4) + ph;
  const walkBounce = Math.abs(Math.sin(walkCycle)) * (runW > 0.2 ? 12 : 6) * walkW;
  const danceBounce = Math.abs(Math.sin(globalTime * 6.2 + ph)) * 9 * danceW;
  const idleBob = Math.sin(globalTime * 2.2 + ph) * 2.2;

  const isPixel = mode === "pixel_theater";
  const isPsx = mode === "retro_psx";
  const px = 8;
  const psxSnap = (v: number) =>
    isPixel ? Math.round(v / px) * px : isPsx ? Math.round(v / 5) * 5 + Math.sin(Math.floor(globalTime * 12) * 3.1 + v) * 0.8 : v;

  const activePose = pose.activePose ?? layer.pose;
  let ba1 = pose.ba1;
  let ba2 = pose.ba2;
  let fa1 = pose.fa1;
  let fa2 = pose.fa2;
  if (activePose === "wave" || activePose === "wave_both") {
    const osc = Math.sin(globalTime * 8.0 + ph) * 0.32;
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
    const dOsc = Math.sin(globalTime * 6.2 + ph) * 0.44 * danceW;
    ba1 += dOsc;
    fa1 += dOsc;
  }
  if (walkW > 0.02 && sitW < 0.2) {
    const sw = Math.sin(walkCycle) * (runW > 0.2 ? 0.65 : 0.42) * walkW;
    ba1 += sw;
    fa1 -= sw;
  }

  const isSil = layer.silhouette;
  const silCol = hexToNumber(layer.tint ?? "#0f1526", 0x0f1526);
  const skinCol = isSil ? silCol : hexToNumber(def.palette.skin, 0xe8be98);
  const hairCol = isSil ? silCol : hexToNumber(def.palette.hair, 0x221c22);

  // Merge automatic role preset defaults with explicit character overrides
  const rolePreset = resolveRolePreset(def.role);
  const wSpec: Partial<CharacterWardrobe> = {
    ...(rolePreset?.wardrobe ?? {}),
    ...(def.wardrobe ?? {}),
  };

  // Use role preset colors as smart fallback if character still uses default casual colors for a specialized role
  const useRolePalette = Boolean(rolePreset && rolePreset.id !== "casual" && rolePreset.id !== "formal");
  const isDefaultShirt = def.palette.shirt.toLowerCase() === "#eceef2" || def.palette.shirt.toLowerCase() === "#edf0f4";

  const shirtCol = isSil
    ? silCol
    : hexToNumber(useRolePalette && isDefaultShirt ? rolePreset!.palette.shirt : def.palette.shirt, mode === "kurzgesagt" ? 0x00d4ff : 0x5c85ff);
  const jacketRaw = def.palette.jacket ?? (useRolePalette ? rolePreset?.palette.jacket : undefined);
  const jacketCol = isSil ? silCol : jacketRaw ? hexToNumber(jacketRaw) : undefined;
  const pantsCol = isSil
    ? silCol
    : hexToNumber(useRolePalette && def.palette.pants === "#232833" ? rolePreset!.palette.pants : def.palette.pants, 0x252d44);
  const shoeCol = isSil
    ? silCol
    : hexToNumber(useRolePalette && def.palette.shoes === "#141418" ? rolePreset!.palette.shoes : def.palette.shoes, 0x161924);
  const accentCol = isSil
    ? silCol
    : hexToNumber(useRolePalette && def.palette.accent === "#f7c8d6" ? rolePreset!.palette.accent : def.palette.accent, 0xffd447);
  const torsoMainCol = jacketCol ?? shirtCol;
  const isFemale = def.genderPresentation === "feminine";
  const hasDress = Boolean(wSpec.dress);
  const outfitStyle = wSpec.outfitStyle ?? "classic";
  const pantsStyle = wSpec.pantsStyle ?? (wSpec.skirt ? "pleated_skirt" : "trousers");
  const hasSkirt = (Boolean(wSpec.skirt) || pantsStyle === "pleated_skirt" || pantsStyle === "pencil_skirt") && !hasDress;
  const vestCol = !isSil && wSpec.vestColor ? hexToNumber(wSpec.vestColor) : undefined;
  const tieCol = !isSil && wSpec.tieColor
    ? hexToNumber(wSpec.tieColor)
    : !isSil && def.role === "formal" && !isFemale
      ? accentCol
      : undefined;
  const scarfCol = !isSil && wSpec.scarfColor ? hexToNumber(wSpec.scarfColor) : undefined;
  const capeCol = !isSil && wSpec.capeColor ? hexToNumber(wSpec.capeColor) : undefined;
  const apronCol = !isSil && wSpec.apronColor ? hexToNumber(wSpec.apronColor) : undefined;
  const effectiveHat: HatStyle =
    def.accessories.hat !== "none" ? def.accessories.hat : rolePreset?.hat ?? "none";
  const effectiveGlasses: GlassesStyle =
    def.accessories.glasses !== "none" ? def.accessories.glasses : rolePreset?.glasses ?? "none";

  const legH = isPixel ? 168 : mode === "kurzgesagt" ? 172 : mode === "anime_cel" || mode === "stylized_3d" ? 178 : 194;
  const torsoH = isPixel ? 116 : mode === "kurzgesagt" ? 124 : mode === "anime_cel" || mode === "stylized_3d" ? 136 : 132;
  const hipY = psxSnap(-legH + 50 * sitW + 68 * kneelW - walkBounce * 0.45 - danceBounce * 0.5);
  const shoulderY = psxSnap(hipY - torsoH + idleBob * 0.55);
  const headR = mode === "stylized_3d" ? 46 : mode === "kurzgesagt" ? 45 : mode === "anime_cel" ? 43 : isPixel ? 40 : 42;
  const headY = psxSnap(shoulderY - headR - (mode === "kurzgesagt" ? 14 : 12));
  const armU = isPixel ? 62 : 68;
  const armF = isPixel ? 56 : 62;

  const isTalking = layer.talkWindows.some(([s, e]) => localTime >= s && localTime <= e);
  const talkAmt = isTalking ? 0.35 + 0.65 * Math.abs(Math.sin(globalTime * 15)) : 0;
  const isBlinking = (globalTime + ph) % 4.0 > 3.88;
  const hasCuff =
    (Boolean(jacketCol) || outfitStyle === "suit" || outfitStyle === "trench_coat" || outfitStyle === "denim_jacket" || Boolean(wSpec.labCoat) || Boolean(wSpec.longcoat)) &&
    !hasDress;

  // Ground contact shadow
  const shadowG = new Graphics();
  if (mode === "stylized_3d") {
    shadowG.ellipse(0, 10, 68, 16).fill({ color: 0x050814, alpha: 0.34 });
    shadowG.ellipse(0, 10, 44, 9).fill({ color: 0x02040a, alpha: 0.28 });
  } else if (mode === "paper_cutout") {
    shadowG.ellipse(8, 10, 56, 11).fill({ color: 0x1a140e, alpha: 0.24 });
  } else if (isPixel) {
    shadowG.rect(-48, 0, 96, 12).fill({ color: 0x050814, alpha: 0.42 });
  } else {
    shadowG.ellipse(0, 9, 54, 11).fill({ color: 0x060a18, alpha: 0.26 });
  }
  root.addChild(shadowG);

  const legG = new Graphics();
  root.addChild(legG);

  const legSpread = mode === "stylized_3d" || mode === "kurzgesagt" ? 18 : 16;
  const bo = layer.boneOverrides;

  // =========================================================================
  // 1. LEGS (Style-Specific Geometry)
  // =========================================================================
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
    const kx = psxSnap(hx + Math.sin(ik.thighAng) * u1);
    const ky = psxSnap(hipY + Math.cos(ik.thighAng) * u1);
    const fx = psxSnap(kx + Math.sin(ik.thighAng + ik.kneeAng) * u2);
    const fy = psxSnap(ky + Math.cos(ik.thighAng + ik.kneeAng) * u2);
    const pCol = sideIdx === 0 ? shadeColor(pantsCol, 0.88) : pantsCol;

    if (mode === "stylized_3d") {
      // Sculpted volumetric 3D tapered thigh -> knee -> calf + tailored cuff + styled 3D sneaker
      const cuffCol = shadeColor(pCol, 0.72);
      drawTaperedLimbSegment(legG, hx, hipY, kx, ky, 16.8, 12.2, pCol, { volumetric3D: true });
      drawTaperedLimbSegment(legG, kx, ky, fx, fy, 12.0, 9.2, pCol, { volumetric3D: true, cuffColor: cuffCol });
      // Soft knee joint crease highlight
      legG.ellipse(kx - 2, ky, 5, 3).fill({ color: shadeColor(pCol, 1.24), alpha: 0.35 });
      drawSculptedShoe(legG, fx, fy + 2, shoeCol, accentCol, true);
    } else if (mode === "kurzgesagt") {
      // Lineless crisp flat-geometric pill legs with 2-tone light/shadow split + Kurzgesagt rounded sneaker/boot
      const legW = isFemale ? 18 : 21;
      const bareLeg = hasDress || hasSkirt || pantsStyle === "shorts";
      const segCol = bareLeg ? (sideIdx === 0 ? shadeColor(skinCol, 0.9) : skinCol) : pCol;
      legG.moveTo(hx, hipY).lineTo(kx, ky).lineTo(fx, fy).stroke({ color: segCol, width: legW, cap: "round", join: "round" });
      legG.moveTo(hx + 2.5, hipY).lineTo(kx + 2.5, ky).lineTo(fx + 2.5, fy).stroke({
        color: shadeColor(segCol, 0.78),
        width: legW * 0.38,
        cap: "round",
        join: "round",
        alpha: 0.52,
      });
      // Boot shaft or trouser cuff
      const sCol = sideIdx === 0 ? shadeColor(shoeCol, 0.82) : shoeCol;
      if (wSpec.shoeStyle === "boots") {
        const bootTopX = lerp(kx, fx, 0.56);
        const bootTopY = lerp(ky, fy, 0.56);
        legG.moveTo(bootTopX, bootTopY).lineTo(fx, fy).stroke({ color: sCol, width: legW + 2, cap: "round" });
        legG.moveTo(bootTopX - legW * 0.52, bootTopY)
          .lineTo(bootTopX + legW * 0.52, bootTopY)
          .stroke({ color: accentCol, width: 3.5, cap: "round" });
      } else if (!bareLeg) {
        const cuffX = lerp(kx, fx, 0.86);
        const cuffY = lerp(ky, fy, 0.86);
        legG.moveTo(cuffX - legW * 0.48, cuffY)
          .lineTo(cuffX + legW * 0.48, cuffY)
          .stroke({ color: shadeColor(pCol, 0.72), width: 3.2, cap: "round" });
      }
      legG.roundRect(fx - 10, fy - 5, 31, 15, 7.5).fill(sCol);
      legG.roundRect(fx - 8, fy + 6, 27, 4, 2).fill({ color: 0xffffff, alpha: 0.35 });
    } else if (mode === "anime_cel") {
      // Studio anime/HD-2D tapered anatomical leg (thigh -> knee fold -> slim calf -> sneaker/boot)
      const ink = 0x161829;
      const thighR = isFemale ? 15.2 : 16.8;
      const kneeR = isFemale ? 10.8 : 12.2;
      const ankleR = isFemale ? 8.2 : 9.4;
      drawTaperedLimbSegment(legG, hx, hipY, kx, ky, thighR, kneeR, pCol, { inkCol: ink, inkWidth: 2.1 });
      drawTaperedLimbSegment(legG, kx, ky, fx, fy, kneeR, ankleR, pCol, {
        inkCol: ink,
        inkWidth: 2.0,
        cuffColor: shadeColor(pCol, 0.76),
      });
      // Crisp anime knee-crease shadow stroke
      legG.moveTo(kx - 4, ky + 1).quadraticCurveTo(kx + 1, ky + 4, kx + 5, ky + 1).stroke({ color: shadeColor(pCol, 0.58), width: 1.8, cap: "round", alpha: 0.65 });
      drawSculptedShoe(legG, fx, fy + 2, shoeCol, accentCol, false, ink);
    } else if (mode === "retro_psx") {
      // Faceted low-poly trapezoidal thigh & shin blocks
      const pLight = shadeColor(pCol, 1.15);
      const pDark = shadeColor(pCol, 0.65);
      legG.poly([hx - 11, hipY, hx + 11, hipY, kx + 9, ky, kx - 9, ky]).fill(pLight);
      legG.poly([hx, hipY, hx + 11, hipY, kx + 9, ky, kx, ky]).fill(pDark);
      legG.poly([kx - 9, ky, kx + 9, ky, fx + 7, fy, fx - 7, fy]).fill(pCol);
      legG.poly([kx, ky, kx + 9, ky, fx + 7, fy, fx, fy]).fill(pDark);
      legG.poly([fx - 9, fy - 4, fx + 18, fy - 2, fx + 20, fy + 10, fx - 10, fy + 10]).fill(shoeCol);
    } else if (mode === "paper_cutout") {
      // Drop shadow -> white die-cut border -> textured paper fill
      legG.moveTo(hx + 7, hipY + 7).lineTo(kx + 7, ky + 7).lineTo(fx + 7, fy + 7).stroke({ color: 0x000000, width: 28, cap: "round", join: "round", alpha: 0.22 });
      legG.moveTo(hx, hipY).lineTo(kx, ky).lineTo(fx, fy).stroke({ color: 0xfbf7ef, width: 30, cap: "round", join: "round" });
      legG.moveTo(hx, hipY).lineTo(kx, ky).lineTo(fx, fy).stroke({ color: pCol, width: 20, cap: "round", join: "round" });
      legG.roundRect(fx - 12, fy - 7, 34, 18, 8).fill(0xfbf7ef);
      legG.roundRect(fx - 9, fy - 4, 28, 12, 6).fill(shoeCol);
    } else if (mode === "pixel_theater") {
      drawPixelBlockLine(legG, hx, hipY, kx, ky, px, pCol, 0x0b0e1c);
      drawPixelBlockLine(legG, kx, ky, fx, fy, px, pCol, 0x0b0e1c);
      // Chunky 16-bit boot
      legG.rect(fx - px, fy - px * 0.5, px * 3.5, px * 1.8).fill(0x0b0e1c);
      legG.rect(fx - px * 0.6, fy - px * 0.2, px * 2.7, px * 1.1).fill(shoeCol);
      legG.rect(fx - px * 0.3, fy - px * 0.1, px * 1.1, px * 0.45).fill(shadeColor(shoeCol, 1.45));
    }
  }

  // Pelvis/hip bridge so thighs connect seamlessly into hips on studio modes
  if (mode === "anime_cel" || mode === "stylized_3d") {
    const pelvW = isFemale ? 33 : 35;
    legG.ellipse(0, hipY + 4, pelvW, 18).fill(pantsCol);
    legG.ellipse(8, hipY + 6, pelvW * 0.65, 14).fill({ color: shadeColor(pantsCol, 0.76), alpha: 0.5 });
  }

  // =========================================================================
  // 2. UPPER BODY CONTAINER (BACK HAIR, TORSO, ARMS, HEAD)
  // =========================================================================
  const upper = new Container();
  upper.position.set(0, hipY);
  upper.rotation = (pose.torsoTilt ?? 0) + (danceW > 0.05 ? Math.sin(globalTime * 6.2 + ph) * 0.07 * danceW : 0);
  root.addChild(upper);

  const uShY = shoulderY - hipY;
  const uHeadY = headY - hipY;
  const shOffX = mode === "stylized_3d" ? (isFemale ? 31 : 37) : mode === "anime_cel" ? (isFemale ? 30 : 36) : mode === "kurzgesagt" ? 34 : isPixel ? 32 : 34;

  const headRot = (bo.head ?? 0) + expr.tilt + Math.sin(globalTime * 1.4 + ph) * 0.025;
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

  // Dedicated back-hair plane BEHIND torso/shoulders (supports all 26 hairstyles cleanly!)
  if ((mode === "anime_cel" || mode === "stylized_3d") && !isSil) {
    const backHairGroup = new Container();
    backHairGroup.position.set(0, uHeadY);
    backHairGroup.rotation = headRot;
    upper.addChild(backHairGroup);
    const bhg = new Graphics();
    backHairGroup.addChild(bhg);
    drawBackHair({
      g: bhg,
      hairStyle: def.hairStyle,
      hair: hairCol,
      hairDark: shadeColor(hairCol, 0.72),
      hairLight: shadeColor(hairCol, 1.32),
      accent: accentCol,
      outline: mode === "stylized_3d" ? shadeColor(hairCol, 0.56) : 0x161829,
      fs: headR / 41,
      isFemale,
      isSilhouette: isSil,
      hairBow: Boolean(def.wardrobe?.hairBow),
      effectiveHat: def.accessories.hat,
      pendulum,
    });
  } else if (mode === "kurzgesagt" && !isSil && def.hairStyle !== "bald" && def.hairStyle !== "buzz") {
    // Lineless flat-geometric back hair BEHIND torso & neck (never wraps under chin!)
    const backHairGroup = new Container();
    backHairGroup.position.set(0, uHeadY);
    backHairGroup.rotation = headRot;
    upper.addChild(backHairGroup);
    const bhg = new Graphics();
    backHairGroup.addChild(bhg);
    const kzHairDark = shadeColor(hairCol, 0.76);
    const sway = pendulum.swayX * (headR / 41);
    const lagY = pendulum.lagY * (headR / 41) * 0.35;
    if (
      def.hairStyle === "long" ||
      def.hairStyle === "wavy" ||
      def.hairStyle === "long_layered" ||
      def.hairStyle === "bangs_long" ||
      def.hairStyle === "half_up"
    ) {
      const botY = headR * 2.35 + lagY;
      bhg.moveTo(-headR * 0.96, -headR * 0.25)
        .bezierCurveTo(-headR * 1.24, headR * 0.7, -headR * 1.22 + sway, headR * 1.75 + lagY, -headR * 0.98 + sway, botY)
        .lineTo(headR * 0.98 + sway, botY)
        .bezierCurveTo(headR * 1.22 + sway, headR * 1.75 + lagY, headR * 1.24, headR * 0.7, headR * 0.96, -headR * 0.25)
        .closePath()
        .fill(kzHairDark);
    } else if (def.hairStyle === "bob") {
      // Clean chin/shoulder-length geometric bob silhouette behind neck & shoulders
      const botY = headR * 1.48 + lagY * 0.5;
      bhg.moveTo(-headR * 0.98, -headR * 0.28)
        .bezierCurveTo(-headR * 1.22, headR * 0.45, -headR * 1.18 + sway * 0.4, headR * 1.15, -headR * 0.88 + sway * 0.3, botY)
        .quadraticCurveTo(sway * 0.2, botY + 6, headR * 0.88 + sway * 0.3, botY)
        .bezierCurveTo(headR * 1.18 + sway * 0.4, headR * 1.15, headR * 1.22, headR * 0.45, headR * 0.98, -headR * 0.28)
        .closePath()
        .fill(kzHairDark);
    } else if (def.hairStyle === "ponytail") {
      bhg.moveTo(-headR * 0.45, -headR * 0.35)
        .bezierCurveTo(-headR * 1.48, -headR * 0.15, -headR * 1.55 + sway, headR * 0.95, -headR * 1.05 + sway, headR * 1.95 + lagY)
        .bezierCurveTo(-headR * 0.78 + sway * 0.4, headR * 1.15, -headR * 0.88, headR * 0.15, -headR * 0.45, -headR * 0.05)
        .closePath()
        .fill(kzHairDark);
      bhg.circle(-headR * 0.74, -headR * 0.24, 7).fill(accentCol);
    } else if (def.hairStyle === "twin_tails" || def.hairStyle === "braids") {
      for (const side of [-1, 1]) {
        bhg.moveTo(side * headR * 0.68, -headR * 0.38)
          .bezierCurveTo(side * headR * 1.42, -headR * 0.15, side * headR * 1.46 + sway * 0.8, headR * 0.9, side * headR * 1.06 + sway * 0.8, headR * 1.98 + lagY)
          .bezierCurveTo(side * headR * 0.76 + sway * 0.3, headR * 1.2, side * headR * 0.88, headR * 0.2, side * headR * 0.68, -headR * 0.12)
          .closePath()
          .fill(kzHairDark);
        bhg.circle(side * headR * 0.84, -headR * 0.28, 6.5).fill(accentCol);
      }
    } else if (def.hairStyle === "side_bun") {
      bhg.circle(headR * 0.94, -headR * 0.28, 19).fill(kzHairDark);
      bhg.circle(headR * 0.8, -headR * 0.28, 6).fill(accentCol);
    } else if (def.hairStyle === "afro") {
      bhg.circle(0, -headR * 0.18, headR * 1.32).fill(kzHairDark);
    }
  }

  const ug = new Graphics();
  upper.addChild(ug);

  const drawArm = (sx: number, sy: number, a1: number, a2: number, isBack: boolean) => {
    const ex = psxSnap(sx + Math.sin(a1) * armU);
    const ey = psxSnap(sy + Math.cos(a1) * armU);
    const wx = psxSnap(ex + Math.sin(a1 + a2) * armF);
    const wy = psxSnap(ey + Math.cos(a1 + a2) * armF);
    const armCol = isBack ? shadeColor(torsoMainCol, 0.84) : torsoMainCol;
    const hCol = isBack ? shadeColor(skinCol, 0.9) : skinCol;

    if (mode === "stylized_3d") {
      const cuffCol = shadeColor(armCol, 0.74);
      drawTaperedLimbSegment(ug, sx, sy, ex, ey, isFemale ? 10.5 : 12.2, isFemale ? 8.6 : 9.8, armCol, { volumetric3D: true });
      drawTaperedLimbSegment(ug, ex, ey, wx, wy, isFemale ? 8.4 : 9.5, isFemale ? 6.6 : 7.4, armCol, {
        volumetric3D: true,
        cuffColor: cuffCol,
      });
      drawSculptedHand(ug, wx, wy, a1 + a2, hCol, isFemale ? 9.5 : 10.8);
    } else if (mode === "kurzgesagt") {
      const armW = isFemale ? 14.5 : 17;
      const cuffCol = hasCuff ? (jacketCol ? shirtCol : 0xf8fafc) : accentCol;
      ug.moveTo(sx, sy).lineTo(ex, ey).lineTo(wx, wy).stroke({ color: armCol, width: armW, cap: "round", join: "round" });
      // Subtle sleeve cuff accent near wrist
      const aTotal = a1 + a2;
      const cx = wx - Math.sin(aTotal) * 9;
      const cy = wy - Math.cos(aTotal) * 9;
      const nx = Math.cos(aTotal) * (armW * 0.46);
      const ny = -Math.sin(aTotal) * (armW * 0.46);
      ug.moveTo(cx - nx, cy - ny).lineTo(cx + nx, cy + ny).stroke({ color: cuffCol, width: 3.5, cap: "round" });
      ug.circle(wx, wy, isFemale ? 8.5 : 9.5).fill(hCol);
    } else if (mode === "anime_cel") {
      const ink = 0x161829;
      const cuffCol = shadeColor(armCol, 1.15);
      drawTaperedLimbSegment(ug, sx, sy, ex, ey, isFemale ? 9.8 : 11.4, isFemale ? 8.0 : 9.2, armCol, { inkCol: ink, inkWidth: 2.0 });
      drawTaperedLimbSegment(ug, ex, ey, wx, wy, isFemale ? 7.8 : 9.0, isFemale ? 6.2 : 7.0, armCol, {
        inkCol: ink,
        inkWidth: 1.9,
        cuffColor: cuffCol,
      });
      drawSculptedHand(ug, wx, wy, a1 + a2, hCol, isFemale ? 9.2 : 10.4, ink);
    } else if (mode === "retro_psx") {
      ug.moveTo(sx, sy).lineTo(ex, ey).stroke({ color: shadeColor(armCol, 1.1), width: 16, cap: "butt" });
      ug.moveTo(ex, ey).lineTo(wx, wy).stroke({ color: shadeColor(armCol, 0.78), width: 13, cap: "butt" });
      ug.rect(wx - 7, wy - 7, 14, 14).fill(hCol);
    } else if (mode === "paper_cutout") {
      ug.moveTo(sx + 6, sy + 6).lineTo(ex + 6, ey + 6).lineTo(wx + 6, wy + 6).stroke({ color: 0x000000, width: 24, cap: "round", join: "round", alpha: 0.2 });
      ug.moveTo(sx, sy).lineTo(ex, ey).lineTo(wx, wy).stroke({ color: 0xfbf7ef, width: 26, cap: "round", join: "round" });
      ug.moveTo(sx, sy).lineTo(ex, ey).lineTo(wx, wy).stroke({ color: armCol, width: 17, cap: "round", join: "round" });
      ug.circle(wx, wy, 12.5).fill(0xfbf7ef);
      ug.circle(wx, wy, 9).fill(hCol);
    } else if (mode === "pixel_theater") {
      drawPixelBlockLine(ug, sx, sy, ex, ey, px, armCol, 0x0b0e1c);
      drawPixelBlockLine(ug, ex, ey, wx, wy, px, armCol, 0x0b0e1c);
      ug.rect(wx - px * 0.9, wy - px * 0.9, px * 1.8, px * 1.8).fill(0x0b0e1c);
      ug.rect(wx - px * 0.55, wy - px * 0.55, px * 1.1, px * 1.1).fill(hCol);
    }
  };

  // Back arm
  drawArm(-shOffX, uShY + 14, ba1, ba2, true);

  // =========================================================================
  // 3. TORSO (Style-Specific Sculpted Design)
  // =========================================================================
  const tH = Math.abs(uShY) + 12;
  if (mode === "stylized_3d") {
    // Sculpted 3D Pixar/Arcane anatomical torso: sloped shoulders, layered jacket over inner shirt, collar, belt & folds
    const shW = isFemale ? 33 : 41;
    const waistW = isFemale ? 25 : 33;
    const hipW = isFemale ? 32 : 35;
    const tDark = shadeColor(torsoMainCol, 0.62);
    const tLight = shadeColor(torsoMainCol, 1.24);
    const innerShirt = jacketCol ? shirtCol : 0xf4f7fc;

    // Sculpted anatomical silhouette
    ug.moveTo(-shW, uShY + 6)
      .quadraticCurveTo(0, uShY - 8, shW, uShY + 6)
      .bezierCurveTo(shW + 2, uShY + tH * 0.4, waistW + 3, uShY + tH * 0.66, waistW, uShY + tH * 0.78)
      .quadraticCurveTo(hipW, 6, hipW - 2, 16)
      .quadraticCurveTo(0, 22, -hipW + 2, 16)
      .quadraticCurveTo(-hipW, 6, -waistW, uShY + tH * 0.78)
      .bezierCurveTo(-waistW - 3, uShY + tH * 0.66, -shW - 2, uShY + tH * 0.4, -shW, uShY + 6)
      .closePath()
      .fill(torsoMainCol);

    // Volumetric 3D side shading + upper-left chest key highlight
    ug.moveTo(shW * 0.15, uShY - 2)
      .lineTo(shW, uShY + 6)
      .bezierCurveTo(shW + 2, uShY + tH * 0.4, waistW + 3, uShY + tH * 0.66, hipW - 2, 16)
      .lineTo(0, 20)
      .closePath()
      .fill({ color: tDark, alpha: 0.44 });
    ug.ellipse(-shW * 0.36, uShY + tH * 0.28, shW * 0.34, tH * 0.24).fill({ color: tLight, alpha: 0.4 });
    ug.ellipse(-shW * 0.44, uShY + tH * 0.2, shW * 0.15, tH * 0.09).fill({ color: 0xffffff, alpha: 0.2 });

    // Layered open-jacket inner shirt V-panel + lapels + center seam
    ug.poly([-15, uShY - 2, 15, uShY - 2, 9, uShY + tH * 0.78, -9, uShY + tH * 0.78]).fill(innerShirt);
    ug.poly([-15, uShY - 2, -26, uShY + 14, -13, uShY + 42, -8, uShY + 42]).fill(shadeColor(torsoMainCol, 1.15));
    ug.poly([15, uShY - 2, 26, uShY + 14, 13, uShY + 42, 8, uShY + 42]).fill(tDark);
    // Accent chest badge / tech pin + cloth waist crease
    ug.roundRect(-24, uShY + 46, 14, 10, 3).fill(accentCol);
    ug.moveTo(-waistW + 6, uShY + tH * 0.62).quadraticCurveTo(0, uShY + tH * 0.68, waistW - 6, uShY + tH * 0.62).stroke({ color: tDark, width: 2.2, alpha: 0.38, cap: "round" });

    // Sculpted leather/tech belt + metallic buckle
    ug.roundRect(-waistW - 1, -2, (waistW + 1) * 2, 11, 4).fill(0x181d2c);
    ug.roundRect(-8, -3, 16, 13, 3).fill(accentCol);
    ug.roundRect(-4.5, 0, 9, 7, 1.5).fill(0x181d2c);

    // Sculpted anatomical neck + under-chin shadow + shirt collar
    ug.roundRect(-11, uShY - 20, 22, 26, 8).fill(skinCol);
    ug.poly([-11, uShY - 18, 11, uShY - 18, 0, uShY - 1]).fill({ color: shadeColor(skinCol, 0.72), alpha: 0.68 });
    ug.poly([-16, uShY - 4, -2, uShY + 10, -10, uShY + 14]).fill(0xffffff);
    ug.poly([16, uShY - 4, 2, uShY + 10, 10, uShY + 14]).fill(0xe2e8f0);
  } else if (mode === "kurzgesagt") {
    // Lineless geometric torso with 50/50 flat-vector split, female/male tailoring, role wardrobe & clean anatomy
    const shW = isFemale ? 31 : 40;
    const waistW = isFemale ? 25 : 37;
    const hipW = isFemale ? 34 : 38;
    const tDark = shadeColor(torsoMainCol, 0.78);
    const innerShirt = jacketCol ? shirtCol : 0xf8fafc;

    // 1. Clean lineless flat-geometric neck + under-chin shadow
    ug.roundRect(-9.5, uShY - 22, 19, 26, 8).fill(skinCol);
    ug.rect(0, uShY - 22, 9.5, 26).fill({ color: shadeColor(skinCol, 0.82), alpha: 0.52 });
    ug.ellipse(0, uShY - 14, 9.5, 4.5).fill({ color: shadeColor(skinCol, 0.7), alpha: 0.5 });

    // 2. Tailored torso silhouette (curved shoulders, natural waist taper on female, crisp pill hem)
    if (hasDress) {
      const hemY = 66;
      const flareW = isFemale ? 52 : 48;
      ug.moveTo(-shW, uShY + 6)
        .quadraticCurveTo(0, uShY - 4, shW, uShY + 6)
        .bezierCurveTo(shW, uShY + 42, waistW, -26, waistW, -20)
        .bezierCurveTo(waistW * 1.15, 10, flareW, hemY - 20, flareW, hemY)
        .quadraticCurveTo(0, hemY + 10, -flareW, hemY)
        .bezierCurveTo(-flareW, hemY - 20, -waistW * 1.15, 10, -waistW, -20)
        .bezierCurveTo(-waistW, -26, -shW, uShY + 42, -shW, uShY + 6)
        .closePath()
        .fill(shirtCol);
      ug.moveTo(0, uShY - 1)
        .quadraticCurveTo(shW * 0.55, uShY + 1, shW, uShY + 6)
        .bezierCurveTo(shW, uShY + 42, waistW, -26, waistW, -20)
        .bezierCurveTo(waistW * 1.15, 10, flareW, hemY - 20, flareW, hemY)
        .quadraticCurveTo(flareW * 0.5, hemY + 5, 0, hemY + 5)
        .closePath()
        .fill({ color: shadeColor(shirtCol, 0.78), alpha: 0.52 });
      ug.roundRect(-waistW, -24, waistW * 2, 9, 4.5).fill(accentCol);
    } else {
      ug.moveTo(-shW, uShY + 8)
        .quadraticCurveTo(0, uShY - 4, shW, uShY + 8)
        .bezierCurveTo(shW + 1, uShY + 44, waistW, -28, waistW, -16)
        .quadraticCurveTo(hipW, -4, hipW, 8)
        .quadraticCurveTo(0, 14, -hipW, 8)
        .quadraticCurveTo(-hipW, -4, -waistW, -16)
        .bezierCurveTo(-waistW, -28, -shW - 1, uShY + 44, -shW, uShY + 8)
        .closePath()
        .fill(torsoMainCol);
      // 50/50 Kurzgesagt vertical right-half shadow split
      ug.moveTo(0, uShY + 2)
        .quadraticCurveTo(shW * 0.55, uShY + 3, shW, uShY + 8)
        .bezierCurveTo(shW + 1, uShY + 44, waistW, -28, waistW, -16)
        .quadraticCurveTo(hipW, -4, hipW, 8)
        .quadraticCurveTo(hipW * 0.5, 11, 0, 11)
        .closePath()
        .fill({ color: tDark, alpha: 0.52 });

      // Inner V-neck / shirt panel + tailored jacket lapels or vest + tie/badge
      if (wSpec.labCoat || wSpec.longcoat || jacketCol !== undefined || outfitStyle === "suit") {
        const coatBot = wSpec.labCoat || wSpec.longcoat ? 46 : 10;
        if (coatBot > 12) {
          ug.roundRect(-hipW - 2, -6, (hipW + 2) * 2, coatBot + 6, 12).fill(torsoMainCol);
          ug.roundRect(0, -6, hipW + 2, coatBot + 6, 10).fill({ color: tDark, alpha: 0.52 });
        }
        // Inner shirt V-opening + clean lapels
        ug.poly([-14, uShY + 1, 14, uShY + 1, 7, uShY + 54, -7, uShY + 54]).fill(innerShirt);
        ug.poly([-14, uShY + 1, -24, uShY + 18, -12, uShY + 42, -6, uShY + 48]).fill(shadeColor(torsoMainCol, 1.12));
        ug.poly([14, uShY + 1, 24, uShY + 18, 12, uShY + 42, 6, uShY + 48]).fill(tDark);
      } else if (vestCol !== undefined) {
        // Tailored vest over collared shirt
        ug.moveTo(-shW * 0.72, uShY + 4)
          .lineTo(0, uShY + 34)
          .lineTo(shW * 0.72, uShY + 4)
          .lineTo(hipW * 0.94, 4)
          .lineTo(-hipW * 0.94, 4)
          .closePath()
          .fill(vestCol);
        ug.moveTo(0, uShY + 34)
          .lineTo(shW * 0.72, uShY + 4)
          .lineTo(hipW * 0.94, 4)
          .lineTo(0, 4)
          .closePath()
          .fill({ color: shadeColor(vestCol, 0.76), alpha: 0.52 });
        ug.poly([-14, uShY + 1, 14, uShY + 1, 0, uShY + 32]).fill(innerShirt);
      } else {
        // Crisp geometric collar / neckline
        if (isFemale) {
          ug.ellipse(0, uShY + 4, 15, 9).fill(skinCol);
          ug.ellipse(0, uShY + 4, 15, 9).stroke({ color: accentCol, width: 3.5 });
        } else {
          ug.poly([-15, uShY + 1, 0, uShY + 24, 15, uShY + 1]).fill(innerShirt);
        }
      }

      // Tie, scarf, pocket badge & belt
      if (tieCol !== undefined) {
        ug.poly([-4, uShY + 14, 4, uShY + 14, 6, uShY + 48, 0, uShY + 56, -6, uShY + 48]).fill(tieCol);
      }
      if (scarfCol !== undefined) {
        ug.roundRect(-shW * 0.62, uShY - 3, shW * 1.24, 13, 6).fill(scarfCol);
        ug.roundRect(8, uShY + 6, 12, 34, 5).fill(shadeColor(scarfCol, 0.88));
      }
      if (apronCol !== undefined) {
        ug.roundRect(-hipW * 0.86, -8, hipW * 1.72, 48, 8).fill(apronCol);
      }
      // Pocket & ID/science badge
      ug.roundRect(-shW * 0.68, uShY + 38, 14, 11, 3).fill({ color: tDark, alpha: 0.65 });
      ug.roundRect(-shW * 0.66, uShY + 35, 11, 4, 2).fill(accentCol);

      // Belt & waistband + optional pleated/pencil skirt
      ug.roundRect(-hipW + 1, -4, (hipW - 1) * 2, 10, 4).fill(shadeColor(pantsCol, 0.84));
      ug.roundRect(-6, -5, 12, 12, 3).fill(accentCol);

      if (hasSkirt) {
        const skirtBot = pantsStyle === "pencil_skirt" ? 56 : 48;
        const skirtHemW = pantsStyle === "pencil_skirt" ? hipW * 0.96 : hipW * 1.38;
        ug.poly([-hipW + 1, 5, hipW - 1, 5, skirtHemW, skirtBot, -skirtHemW, skirtBot]).fill(pantsCol);
        ug.poly([0, 5, hipW - 1, 5, skirtHemW, skirtBot, 0, skirtBot]).fill({ color: shadeColor(pantsCol, 0.78), alpha: 0.52 });
      }
    }
  } else if (mode === "anime_cel") {
    // Studio Anime / HD-2D anatomical torso with tailored jacket lapels, inner shirt, tie/scarf, belt & fabric folds
    const ink = 0x161829;
    const shW = isFemale ? 32 : 40;
    const waistW = isFemale ? 23 : 32;
    const hipW = isFemale ? 31 : 35;
    const tDark = shadeColor(torsoMainCol, 0.7);
    const tLight = shadeColor(torsoMainCol, 1.18);
    const innerShirt = jacketCol ? shirtCol : 0xf8fafc;

    // Anatomical shoulder-waist-hip contour
    ug.moveTo(-shW, uShY + 5)
      .quadraticCurveTo(0, uShY - 7, shW, uShY + 5)
      .bezierCurveTo(shW + 1, uShY + tH * 0.36, waistW + 3, uShY + tH * 0.65, waistW, uShY + tH * 0.78)
      .quadraticCurveTo(hipW, 6, hipW - 2, 16)
      .quadraticCurveTo(0, 21, -hipW + 2, 16)
      .quadraticCurveTo(-hipW, 6, -waistW, uShY + tH * 0.78)
      .bezierCurveTo(-waistW - 3, uShY + tH * 0.65, -shW - 1, uShY + tH * 0.36, -shW, uShY + 5)
      .closePath()
      .fill(torsoMainCol)
      .stroke({ color: ink, width: 2.3, join: "round" });

    // Hard-edged anime cel shadow wedge + subtle left rim light
    ug.moveTo(shW * 0.22, uShY + 1)
      .lineTo(shW, uShY + 5)
      .lineTo(waistW, uShY + tH * 0.78)
      .lineTo(hipW - 2, 16)
      .lineTo(hipW * 0.14, 19)
      .closePath()
      .fill({ color: tDark, alpha: 0.56 });
    ug.moveTo(-shW + 3, uShY + 10).lineTo(-waistW + 2, uShY + tH * 0.7).stroke({ color: tLight, width: 3.0, alpha: 0.45, cap: "round" });

    // Inner shirt V-opening + crisp collar + structured tie / scarf
    ug.poly([-15, uShY - 1, 15, uShY - 1, 7, uShY + 58, -7, uShY + 58]).fill(innerShirt).stroke({ color: ink, width: 1.8 });
    ug.poly([-15, uShY - 1, -26, uShY + 18, -14, uShY + 46, -6, uShY + 54]).fill(tLight).stroke({ color: ink, width: 1.7, join: "round" });
    ug.poly([15, uShY - 1, 26, uShY + 18, 14, uShY + 46, 6, uShY + 54]).fill(tDark).stroke({ color: ink, width: 1.7, join: "round" });

    // Tie / collar ribbon in accent color
    ug.poly([-4.5, uShY + 12, 4.5, uShY + 12, 6.5, uShY + 50, 0, uShY + 60, -6.5, uShY + 50]).fill(accentCol).stroke({ color: ink, width: 1.6, join: "round" });
    ug.roundRect(-5, uShY + 9, 10, 7, 2).fill(shadeColor(accentCol, 0.8)).stroke({ color: ink, width: 1.5 });

    // Tailored breast pocket + subtle fabric waist tension folds
    ug.roundRect(-25, uShY + 48, 13, 10, 2.5).fill(shadeColor(torsoMainCol, 0.84)).stroke({ color: ink, width: 1.4 });
    ug.moveTo(-24, uShY + 50).lineTo(-13, uShY + 50).stroke({ color: accentCol, width: 2.0 });
    ug.moveTo(-waistW + 6, uShY + tH * 0.65).quadraticCurveTo(-8, uShY + tH * 0.72, -2, uShY + tH * 0.68).stroke({ color: ink, width: 1.4, alpha: 0.42, cap: "round" });
    ug.moveTo(waistW - 6, uShY + tH * 0.65).quadraticCurveTo(8, uShY + tH * 0.72, 2, uShY + tH * 0.68).stroke({ color: ink, width: 1.4, alpha: 0.42, cap: "round" });

    // Belt with metallic buckle + jacket hem split
    ug.roundRect(-waistW - 1, -2, (waistW + 1) * 2, 10, 3).fill(0x161926).stroke({ color: ink, width: 1.5 });
    ug.roundRect(-7, -3, 14, 12, 2.5).fill(accentCol).stroke({ color: ink, width: 1.5 });
    ug.moveTo(0, 8).lineTo(0, 19).stroke({ color: ink, width: 2.0 });

    // Sculpted neck with collarbone hint & cast shadow under chin
    ug.roundRect(-9.5, uShY - 19, 19, 24, 5).fill(skinCol).stroke({ color: ink, width: 2.1 });
    ug.poly([-9, uShY - 17, 9, uShY - 17, 0, uShY - 2]).fill({ color: shadeColor(skinCol, 0.74), alpha: 0.65 });
    ug.poly([-16, uShY - 4, -2, uShY + 10, -11, uShY + 15]).fill(innerShirt).stroke({ color: ink, width: 1.6, join: "round" });
    ug.poly([16, uShY - 4, 2, uShY + 10, 11, uShY + 15]).fill(innerShirt).stroke({ color: ink, width: 1.6, join: "round" });
  } else if (mode === "retro_psx") {
    // Faceted low-poly chest with distinct bright/mid/dark polygons
    const tW = 40;
    const wW = 30;
    ug.poly([-tW, uShY, 0, uShY - 6, 0, 12, -wW, 10]).fill(shadeColor(torsoMainCol, 1.18));
    ug.poly([0, uShY - 6, tW, uShY, wW, 10, 0, 12]).fill(shadeColor(torsoMainCol, 0.72));
    ug.poly([-wW, -8, wW, -8, wW - 2, 12, -wW + 2, 12]).fill(pantsCol);
    ug.poly([-14, uShY + 20, 14, uShY + 20, 0, uShY + 46]).fill(accentCol);
    ug.rect(-10, uShY - 16, 20, 16).fill(shadeColor(skinCol, 0.88));
  } else if (mode === "paper_cutout") {
    const tW = isFemale ? 36 : 42;
    // Physical paper drop shadow
    ug.roundRect(-tW + 8, uShY + 6, tW * 2, tH, 16).fill({ color: 0x000000, alpha: 0.22 });
    // White die-cut paper margin
    ug.roundRect(-tW - 5, uShY - 7, tW * 2 + 10, tH + 10, 20).fill(0xfbf7ef);
    // Colored craft paper torso
    ug.roundRect(-tW, uShY - 2, tW * 2, tH, 15).fill(torsoMainCol);
    // Paper fold crease down center
    ug.rect(0, uShY - 2, tW, tH).fill({ color: 0x000000, alpha: 0.08 });
    // Cutout collar & pocket
    ug.poly([-18, uShY - 2, 0, uShY + 24, 18, uShY - 2]).fill(accentCol);
    ug.roundRect(-24, uShY + 42, 18, 20, 4).fill(shadeColor(torsoMainCol, 0.82));
  } else if (mode === "pixel_theater") {
    // True 16-bit integer-block pixel-art torso with shading, collar, belt & dark 1-px outline
    const bW = px * 8;
    const bH = Math.round(tH / px) * px;
    const topY = Math.round(uShY / px) * px;
    // 1-block dark outline
    ug.rect(-bW * 0.5 - px, topY - px, bW + px * 2, bH + px * 2).fill(0x0b0e1c);
    // Main shirt fill
    ug.rect(-bW * 0.5, topY, bW, bH).fill(torsoMainCol);
    // Left highlight pixel column & right shadow pixel columns
    ug.rect(-bW * 0.5, topY, px, bH - px * 2).fill(shadeColor(torsoMainCol, 1.28));
    ug.rect(bW * 0.5 - px * 2, topY, px * 2, bH - px * 2).fill(shadeColor(torsoMainCol, 0.72));
    // Pixel collar + tie/accent
    ug.rect(-px * 2, topY, px * 4, px).fill(0xffffff);
    ug.rect(-px, topY + px, px * 2, px * 4).fill(accentCol);
    // Pixel belt & pants waistband
    ug.rect(-bW * 0.5, topY + bH - px * 3, bW, px).fill(0x1a1c2c);
    ug.rect(-px, topY + bH - px * 3, px * 2, px).fill(0xffd447);
    ug.rect(-bW * 0.5, topY + bH - px * 2, bW, px * 2).fill(pantsCol);
  }

  // =========================================================================
  // 4. HEAD & EXPRESSIVE FACE (Style-Specific Craft)
  // =========================================================================
  const headGroup = new Container();
  headGroup.position.set(0, uHeadY);
  headGroup.rotation = headRot;
  upper.addChild(headGroup);

  const hg = new Graphics();
  headGroup.addChild(hg);

  const eyeDx = mode === "anime_cel" ? 16 : 15;
  const eyeY = mode === "anime_cel" ? -2 : -4;
  const mouthY = 17;

  if (mode === "pixel_theater") {
    // True 16-bit pixel-art head (10x9 pixel grid scaled by `px = 8`)
    const hw = px * 5;
    const hh = px * 4.5;
    // Back hair for long styles
    if (!isSil && (def.hairStyle === "long" || def.hairStyle === "wavy" || def.hairStyle === "bob" || def.hairStyle === "long_layered")) {
      hg.rect(-hw - px * 2, -hh, (hw + px * 2) * 2, hh * 2 + px * 5).fill(0x0b0e1c);
      hg.rect(-hw - px, -hh + px, (hw + px) * 2, hh * 2 + px * 3).fill(shadeColor(hairCol, 0.72));
    }
    // 1-block pixel outline + face fill
    hg.rect(-hw - px, -hh - px, hw * 2 + px * 2, hh * 2 + px * 2).fill(0x0b0e1c);
    hg.rect(-hw, -hh, hw * 2, hh * 2).fill(skinCol);
    // 16-bit side shading & forehead highlight
    hg.rect(hw - px * 2, -hh, px * 2, hh * 2).fill(shadeColor(skinCol, 0.84));
    hg.rect(-hw + px, -hh + px, px * 2, px).fill(shadeColor(skinCol, 1.15));
    // Pixel hair crown & bangs
    if (def.hairStyle !== "bald") {
      hg.rect(-hw - px, -hh - px * 2, hw * 2 + px * 2, px * 3).fill(0x0b0e1c);
      hg.rect(-hw, -hh - px, hw * 2, px * 2.5).fill(hairCol);
      hg.rect(-hw + px, -hh - px, px * 4, px * 0.8).fill(shadeColor(hairCol, 1.32));
      // Pixel side hair
      hg.rect(-hw, -hh + px, px, px * 2).fill(hairCol);
      hg.rect(hw - px, -hh + px, px, px * 2).fill(shadeColor(hairCol, 0.78));
    }
    // Pixel eyes (with white specular pixel!)
    for (const side of [-1, 1]) {
      const ex = side * px * 2 - px * 0.5;
      if (isBlinking || expr.mouthStyle === "laugh") {
        hg.rect(ex, -px * 0.2, px * 1.4, px * 0.5).fill(0x0b0e1c);
      } else {
        hg.rect(ex, -px, px * 1.3, px * 1.6).fill(0x0b0e1c);
        hg.rect(ex + px * 0.2, -px * 0.8, px * 0.5, px * 0.5).fill(0xffffff);
      }
      // Pixel eyebrows
      const browY = -px * 2 + Math.round(expr.browLift * 0.3) * px * 0.5;
      hg.rect(ex - px * 0.2, browY, px * 1.7, px * 0.45).fill(shadeColor(hairCol, 0.7));
    }
    // Pixel blush
    if (expr.blush > 0.22) {
      hg.rect(-hw + px * 0.6, px * 0.8, px * 1.2, px * 0.7).fill({ color: 0xff6b8b, alpha: 0.6 });
      hg.rect(hw - px * 1.8, px * 0.8, px * 1.2, px * 0.7).fill({ color: 0xff6b8b, alpha: 0.6 });
    }
    // Pixel mouth
    if (talkAmt > 0.25 || expr.mouthStyle === "gasp" || expr.mouthStyle === "laugh") {
      hg.rect(-px, px * 1.6, px * 2, px * 1.3).fill(0x3a121e);
      hg.rect(-px * 0.6, px * 2.2, px * 1.2, px * 0.5).fill(0xff6b8b);
    } else if (expr.smile < -1.5) {
      hg.rect(-px * 1.2, px * 2.1, px * 2.4, px * 0.6).fill(0x0b0e1c);
    } else {
      hg.rect(-px * 1.1, px * 1.9, px * 2.2, px * 0.6).fill(0x0b0e1c);
    }
  } else if (mode === "stylized_3d") {
    // Sculpted 3D Pixar / Arcane Character Head (real jawline, volumetric 3-point shading, multi-tone iris, all 26 hairstyles + eyewear)
    const sDark = shadeColor(skinCol, 0.72);
    const sLight = shadeColor(skinCol, 1.18);
    const fs = headR / 41;
    const irisCol = def.wardrobe?.eyeColor
      ? hexToNumber(def.wardrobe.eyeColor)
      : isFemale
        ? 0x2b7cb3
        : 0x3b4d78;

    // Sculpted ears with inner depth
    for (const side of [-1, 1]) {
      hg.ellipse(side * (headR * 0.92), 4, 8.5, 11.5).fill(side === 1 ? sDark : skinCol);
      hg.ellipse(side * (headR * 0.9), 4, 4.5, 6.5).fill({ color: shadeColor(skinCol, 0.78), alpha: 0.55 });
    }

    // Tapered sculptural head contour (cranium + gentle cheek + defined chin)
    const drawHeadContour = (ox: number, oy: number, sc: number, fillCol: number) => {
      const r = headR * sc;
      hg.moveTo(ox - r * 0.92, oy - r * 0.28)
        .bezierCurveTo(ox - r * 0.96, oy + r * 0.34, ox - r * 0.52, oy + r * 0.88, ox, oy + r * 1.04)
        .bezierCurveTo(ox + r * 0.52, oy + r * 0.88, ox + r * 0.96, oy + r * 0.34, ox + r * 0.92, oy - r * 0.28)
        .bezierCurveTo(ox + r * 0.88, oy - r * 1.12, ox - r * 0.88, oy - r * 1.12, ox - r * 0.92, oy - r * 0.28)
        .closePath()
        .fill(fillCol);
    };
    drawHeadContour(1.5, 1.5, 1.0, sDark);
    drawHeadContour(-1.5, -1.5, 0.95, skinCol);
    // Right cheek volumetric ambient shadow crescent + forehead key highlight
    hg.moveTo(14, -34)
      .bezierCurveTo(38, -6, 36, 26, 2, headR * 0.98)
      .bezierCurveTo(22, 22, 24, -8, 14, -34)
      .closePath()
      .fill({ color: sDark, alpha: 0.42 });
    hg.ellipse(-14, -18, headR * 0.38, headR * 0.24).fill({ color: sLight, alpha: 0.42 });
    hg.ellipse(-18, -22, headR * 0.14, headR * 0.09).fill({ color: 0xffffff, alpha: 0.22 });

    // Sculpted 3D nose bridge + subtle nostril shadow
    hg.moveTo(-1, -4).quadraticCurveTo(-3, 5, 0, 9).stroke({ color: sLight, width: 2.8, cap: "round", alpha: 0.65 });
    hg.ellipse(1, 10, 5.2, 2.8).fill({ color: sDark, alpha: 0.55 });

    // Expressive glossy Pixar-grade eyes (3-tone iris, upper eyelid shadow, dual catchlights, brow arch)
    for (const side of [-1, 1]) {
      const ex = side * eyeDx;
      if (isBlinking || expr.mouthStyle === "laugh") {
        hg.moveTo(ex - 9, eyeY).quadraticCurveTo(ex, eyeY + (expr.mouthStyle === "laugh" ? -6.5 : 5), ex + 9, eyeY).stroke({ color: 0x1b1f30, width: 3.6, cap: "round" });
      } else {
        const eyH = 10.5 * expr.eyeOpen;
        hg.ellipse(ex, eyeY, 9.2, eyH).fill(0xffffff);
        // Soft upper eyelid shadow across top of sclera
        hg.ellipse(ex, eyeY - eyH * 0.55, 8.6, eyH * 0.42).fill({ color: 0xbac7db, alpha: 0.55 });
        // Layered 3-tone iris with natural calm upper-eyelid shadow
        hg.circle(ex + 0.4, eyeY + 0.6, 5.8).fill(shadeColor(irisCol, 0.45));
        hg.circle(ex + 0.4, eyeY + 1.0, 4.9).fill(irisCol);
        hg.ellipse(ex + 0.4, eyeY + 2.8, 3.6, 1.8).fill({ color: shadeColor(irisCol, 1.4), alpha: 0.75 });
        hg.circle(ex + 0.4, eyeY + 0.6, 2.7).fill(0x0b0f1c);
        // Calm upper eyelid cast shadow across top 30% of iris
        hg.ellipse(ex, eyeY - eyH * 0.48, 8.8, eyH * 0.42).fill({ color: shadeColor(irisCol, 0.35), alpha: 0.34 });
        // Dual specular catchlights
        hg.circle(ex - 2.2, eyeY - 2.2, 2.2).fill(0xffffff);
        hg.circle(ex + 2.4, eyeY + 2.6, 1.05).fill({ color: 0xffffff, alpha: 0.85 });
        // Sculpted upper lash line & eyelid crease
        hg.moveTo(ex - 10, eyeY - 2.5).quadraticCurveTo(ex, eyeY - eyH - 2, ex + 10, eyeY - 2.5).stroke({ color: 0x181c2c, width: isFemale ? 3.8 : 2.8, cap: "round" });
        hg.moveTo(ex - 6, eyeY - eyH - 3).quadraticCurveTo(ex, eyeY - eyH - 5.5, ex + 6, eyeY - eyH - 3).stroke({ color: sDark, width: 1.3, alpha: 0.55, cap: "round" });
      }
      const by = -18 + clamp(expr.browLift, -3, 2.5);
      hg.moveTo(ex - side * 8.5, by + expr.browIn * 0.6).quadraticCurveTo(ex, by - 2.5, ex + side * 9.5, by + expr.browOut * 0.6).stroke({ color: shadeColor(hairCol, 0.68), width: 3.6, cap: "round" });
    }
    // Warm subsurface blush on cheeks
    hg.ellipse(-22, 11, 8.5, 4.5).fill({ color: 0xff6b88, alpha: Math.max(0.18, expr.blush * 0.48) });
    hg.ellipse(22, 11, 8.5, 4.5).fill({ color: 0xff6b88, alpha: Math.max(0.18, expr.blush * 0.48) });

    // Sculpted lips / expressive mouth
    if (talkAmt > 0.25 || expr.mouthStyle === "gasp" || expr.mouthStyle === "laugh") {
      const mH = lerp(5, 10.5, Math.max(talkAmt, 0.6));
      hg.ellipse(0, mouthY + 2, 10.5, mH).fill(0x521827);
      hg.roundRect(-7, mouthY + 2 - mH + 1, 14, Math.min(4, mH * 0.5), 2).fill(0xffffff);
      hg.ellipse(0, mouthY + 5, 6, 3.0).fill(0xe85a70);
    } else {
      hg.moveTo(-10, mouthY + 2).quadraticCurveTo(0, mouthY + 2 + expr.smile * 1.4, 10, mouthY + 2).stroke({ color: 0x451f28, width: 2.8, cap: "round" });
      hg.moveTo(-4, mouthY + 6).quadraticCurveTo(0, mouthY + 7.5, 4, mouthY + 6).stroke({ color: sDark, width: 1.4, alpha: 0.45, cap: "round" });
    }

    // Eyewear (all styles)
    drawStylizedGlasses(hg, effectiveGlasses, eyeDx, eyeY, fs);

    // Full 26-hairstyle sculptural 3D front hair + glossy crown halo
    drawFrontHair({
      g: hg,
      hairStyle: def.hairStyle,
      hair: hairCol,
      hairDark: shadeColor(hairCol, 0.66),
      hairLight: shadeColor(hairCol, 1.38),
      accent: accentCol,
      outline: shadeColor(hairCol, 0.56),
      fs,
      isFemale,
      isSilhouette: isSil,
      hairBow: Boolean(def.wardrobe?.hairBow),
      effectiveHat: def.accessories.hat,
      pendulum,
    });
    if (def.hairStyle !== "bald" && def.hairStyle !== "buzz") {
      hg.moveTo(-22, -34).quadraticCurveTo(0, -45, 22, -33).stroke({ color: shadeColor(hairCol, 1.55), width: 4.8, alpha: 0.42, cap: "round" });
    }
  } else if (mode === "kurzgesagt") {
    // Authentic Kurzgesagt lineless flat-geometric head with crisp closed 50/50 light-shadow split
    // Base sphere + clean geometric vertical half-shadow plane (closed subpath for PixiJS v8!)
    hg.circle(0, 0, headR).fill(skinCol);
    hg.moveTo(0, -headR)
      .arc(0, 0, headR, -Math.PI * 0.5, Math.PI * 0.5)
      .closePath()
      .fill({ color: shadeColor(skinCol, 0.84), alpha: 0.58 });
    // Soft lit highlight lobe on upper-left cheek/forehead
    hg.ellipse(-headR * 0.34, -headR * 0.24, headR * 0.26, headR * 0.16).fill({ color: 0xffffff, alpha: 0.16 });
    // Sculpted lineless geometric hair cap + clean temple framing locks (never wraps under chin!)
    if (def.hairStyle !== "bald") {
      if (def.hairStyle === "updo" || def.hairStyle === "messy_bun") {
        hg.circle(0, -headR * 1.18, 17).fill(hairCol);
      } else if (def.hairStyle === "half_up") {
        hg.circle(0, -headR * 1.14, 13).fill(hairCol);
      }
      hg.moveTo(-headR - 2, -6)
        .arc(0, -6, headR + 3, Math.PI, Math.PI * 2)
        .lineTo(headR * 0.66, -12)
        .quadraticCurveTo(headR * 0.12, -24, -headR * 0.84, -8)
        .closePath()
        .fill(hairCol);
      // Slim temple side-locks for bob / long / wavy / bangs_long framing only the upper cheeks
      if (
        def.hairStyle === "bob" ||
        def.hairStyle === "long" ||
        def.hairStyle === "long_layered" ||
        def.hairStyle === "wavy" ||
        def.hairStyle === "bangs_long"
      ) {
        const sideDrop = def.hairStyle === "bob" ? headR * 0.42 : headR * 0.68;
        hg.moveTo(-headR - 2, -10)
          .quadraticCurveTo(-headR * 1.08, sideDrop * 0.5, -headR * 0.86, sideDrop)
          .quadraticCurveTo(-headR * 0.8, sideDrop * 0.35, -headR * 0.84, -8)
          .closePath()
          .fill(hairCol);
        hg.moveTo(headR + 2, -10)
          .quadraticCurveTo(headR * 1.08, sideDrop * 0.5, headR * 0.86, sideDrop)
          .quadraticCurveTo(headR * 0.8, sideDrop * 0.35, headR * 0.84, -10)
          .closePath()
          .fill(shadeColor(hairCol, 0.82));
      }
      hg.ellipse(-headR * 0.28, -headR * 0.74, headR * 0.36, headR * 0.14).fill({
        color: shadeColor(hairCol, 1.32),
        alpha: 0.62,
      });
    }
    // Eyewear & round glasses support in Kurzgesagt mode
    drawStylizedGlasses(hg, effectiveGlasses, eyeDx, eyeY, headR / 41);
    // Expressive Kurzgesagt geometric eyes with specular catchlight
    for (const side of [-1, 1]) {
      const ex = side * eyeDx;
      if (isBlinking || expr.mouthStyle === "laugh") {
        hg.moveTo(ex - 7.5, eyeY).quadraticCurveTo(ex, eyeY + (expr.mouthStyle === "laugh" ? -5.5 : 4.5), ex + 7.5, eyeY).stroke({ color: 0x16213e, width: 3.8, cap: "round" });
      } else {
        hg.circle(ex, eyeY, 6.4).fill(0x16213e);
        hg.circle(ex - 2.1, eyeY - 2.1, 2.2).fill(0xffffff);
      }
      const by = -16 + clamp(expr.browLift, -3, 2);
      hg.moveTo(ex - side * 7.5, by + expr.browIn * 0.5).lineTo(ex + side * 8, by + expr.browOut * 0.5).stroke({ color: shadeColor(hairCol, 0.78), width: 4, cap: "round" });
    }
    hg.circle(-23, 8, 6.5).fill({ color: 0xe94560, alpha: Math.max(0.24, expr.blush * 0.52) });
    hg.circle(23, 8, 6.5).fill({ color: 0xe94560, alpha: Math.max(0.24, expr.blush * 0.52) });
    if (talkAmt > 0.25 || expr.mouthStyle === "gasp" || expr.mouthStyle === "laugh") {
      hg.ellipse(0, mouthY, 9.5, lerp(4, 9, Math.max(talkAmt, 0.55))).fill(0x16213e);
      hg.ellipse(0, mouthY + 3, 5.5, 2.8).fill(0xe94560);
    } else {
      hg.moveTo(-10, mouthY).quadraticCurveTo(0, mouthY + expr.smile * 1.4, 10, mouthY).stroke({ color: 0x16213e, width: 3.6, cap: "round" });
    }
  } else if (mode === "anime_cel") {
    // High-Craft Studio Anime / HD-2D Head (ears, sculpted jawline, 3-tone luminous iris, eyewear & all 26 hairstyles)
    const ink = 0x161829;
    const fs = headR / 41;
    const sDark = shadeColor(skinCol, 0.8);

    // Sculpted ears behind jawline
    for (const side of [-1, 1]) {
      hg.ellipse(side * (headR * 0.9), 4, 7.2, 10.2).fill(skinCol).stroke({ color: ink, width: 2.0 });
      hg.moveTo(side * (headR * 0.86), 1).quadraticCurveTo(side * (headR * 0.94), 4, side * (headR * 0.86), 8).stroke({ color: sDark, width: 1.5, cap: "round" });
    }

    // Tapered anime chin & cheek contour
    hg.moveTo(-headR * 0.9, -16)
      .bezierCurveTo(-headR * 0.94, 16, -headR * 0.52, 37, 0, headR * 1.07)
      .bezierCurveTo(headR * 0.52, 37, headR * 0.94, 16, headR * 0.9, -16)
      .bezierCurveTo(headR * 0.84, -headR * 1.15, -headR * 0.84, -headR * 1.15, -headR * 0.9, -16)
      .closePath()
      .fill(skinCol)
      .stroke({ color: ink, width: 2.3, join: "round" });

    // Hard-edged anime cel shadow crescent + cheek highlight
    hg.moveTo(15, -34)
      .bezierCurveTo(37, -6, 35, 25, 2, headR * 1.02)
      .bezierCurveTo(22, 23, 24, -7, 15, -34)
      .closePath()
      .fill({ color: sDark, alpha: 0.52 });
    hg.ellipse(-20, 12, 8.5, 4.2).fill({ color: 0xff6b8a, alpha: Math.max(0.18, expr.blush * 0.45) });
    hg.ellipse(20, 12, 8.5, 4.2).fill({ color: 0xff6b8a, alpha: Math.max(0.18, expr.blush * 0.45) });

    // Luminous anime eyes: upper sclera shadow, 3-tone iris glow, deep pupil, dual catchlights & winged lashes
    const irisCol = def.wardrobe?.eyeColor
      ? hexToNumber(def.wardrobe.eyeColor)
      : isFemale
        ? 0x2b7cb3
        : 0x3b4d78;
    for (const side of [-1, 1]) {
      const ex = side * eyeDx;
      if (isBlinking || expr.mouthStyle === "laugh") {
        hg.moveTo(ex - 10, eyeY).quadraticCurveTo(ex, eyeY + (expr.mouthStyle === "laugh" ? -6.5 : 5), ex + 10, eyeY).stroke({ color: ink, width: 3.4, cap: "round" });
      } else {
        const eyH = 11.2 * expr.eyeOpen;
        hg.ellipse(ex, eyeY, 9.6, eyH).fill(0xffffff);
        hg.ellipse(ex, eyeY - eyH * 0.52, 9.0, eyH * 0.44).fill({ color: 0xc2d0e6, alpha: 0.55 });
        // 3-tone luminous anime iris with calm upper-lid shadow
        hg.ellipse(ex, eyeY + 0.8, 6.4, 8.2 * expr.eyeOpen).fill(shadeColor(irisCol, 0.46));
        hg.ellipse(ex, eyeY + 1.4, 5.5, 7.0 * expr.eyeOpen).fill(irisCol);
        hg.ellipse(ex, eyeY + 4.0 * expr.eyeOpen, 4.0, 2.2 * expr.eyeOpen).fill({ color: shadeColor(irisCol, 1.45), alpha: 0.82 });
        hg.circle(ex, eyeY + 0.8, 2.8).fill(0x0b0e1a);
        hg.ellipse(ex, eyeY - eyH * 0.46, 9.2, eyH * 0.44).fill({ color: shadeColor(irisCol, 0.32), alpha: 0.32 });
        // Crisp dual catchlights
        hg.circle(ex - 2.7, eyeY - 2.9, 2.4).fill(0xffffff);
        hg.circle(ex + 2.6, eyeY + 3.0, 1.25).fill(0xffffff);
        // Winged anime upper eyelash + crease fold + delicate lower lash
        hg.moveTo(ex - 10.5, eyeY - 2)
          .quadraticCurveTo(ex, eyeY - eyH - 2.5, ex + 10.5 + side * 2, eyeY - 3)
          .stroke({ color: ink, width: isFemale ? 4.0 : 3.1, cap: "round" });
        hg.moveTo(ex - 6.5, eyeY - eyH - 3.5).quadraticCurveTo(ex, eyeY - eyH - 5.8, ex + 6.5, eyeY - eyH - 3.5).stroke({ color: ink, width: 1.2, alpha: 0.5, cap: "round" });
        hg.moveTo(ex - 5, eyeY + eyH * 0.9).quadraticCurveTo(ex, eyeY + eyH * 1.05, ex + 5, eyeY + eyH * 0.9).stroke({ color: ink, width: 1.1, alpha: 0.42, cap: "round" });
      }
      const by = -18 + clamp(expr.browLift, -3, 2);
      hg.moveTo(ex - side * 9, by + expr.browIn * 0.6).quadraticCurveTo(ex, by - 2, ex + side * 10, by + expr.browOut * 0.6).stroke({ color: shadeColor(hairCol, 0.65), width: 2.6, cap: "round" });
    }

    // Refined anime nose shadow + expressive mouth with upper teeth/lip sheen
    hg.moveTo(-0.5, 4).lineTo(1.5, 9.5).lineTo(-1, 11).stroke({ color: sDark, width: 1.7, cap: "round", join: "round" });
    if (talkAmt > 0.25 || expr.mouthStyle === "gasp" || expr.mouthStyle === "laugh") {
      const mH = lerp(4.5, 9.8, Math.max(talkAmt, 0.55));
      hg.ellipse(0, mouthY + 4, 8.8, mH).fill(0x7a2036).stroke({ color: ink, width: 1.9 });
      hg.roundRect(-6, mouthY + 4 - mH + 1, 12, Math.min(3.5, mH * 0.45), 1.5).fill(0xffffff);
      hg.ellipse(0, mouthY + 6.5, 5, 2.4).fill(0xf06584);
    } else {
      hg.moveTo(-8, mouthY + 4).quadraticCurveTo(0, mouthY + 4 + expr.smile * 1.25, 8, mouthY + 4).stroke({ color: ink, width: 2.2, cap: "round" });
      hg.moveTo(-3, mouthY + 7.5).quadraticCurveTo(0, mouthY + 8.8, 3, mouthY + 7.5).stroke({ color: sDark, width: 1.3, alpha: 0.5, cap: "round" });
    }

    // Eyewear (round / classic / cat_eye / sunglasses / monocle / eyepatch)
    drawStylizedGlasses(hg, effectiveGlasses, eyeDx, eyeY, fs);

    // Subtle side-swept temple bangs so hairstyles like ponytail frame the face naturally
    if (def.hairStyle === "ponytail" || def.hairStyle === "updo" || def.hairStyle === "side_bun" || def.hairStyle === "twin_tails") {
      hg.moveTo(-headR * 0.9, -22)
        .quadraticCurveTo(-headR * 0.48, -14, -headR * 0.14, -22)
        .quadraticCurveTo(headR * 0.32, -13, headR * 0.86, -22)
        .quadraticCurveTo(headR * 0.65, -36, 0, -38)
        .quadraticCurveTo(-headR * 0.65, -36, -headR * 0.9, -22)
        .closePath()
        .fill(hairCol);
      hg.moveTo(-headR * 0.94, -18).quadraticCurveTo(-headR * 0.98, 4, -headR * 0.82, 16).lineTo(-headR * 0.78, -12).closePath().fill(hairCol);
      hg.moveTo(headR * 0.94, -18).quadraticCurveTo(headR * 0.98, 4, headR * 0.82, 16).lineTo(headR * 0.78, -12).closePath().fill(shadeColor(hairCol, 0.76));
    }
    // All 26 dynamic hairstyles via drawFrontHair + signature anime glossy halo ribbon
    drawFrontHair({
      g: hg,
      hairStyle: def.hairStyle,
      hair: hairCol,
      hairDark: shadeColor(hairCol, 0.7),
      hairLight: shadeColor(hairCol, 1.48),
      accent: accentCol,
      outline: ink,
      fs,
      isFemale,
      isSilhouette: isSil,
      hairBow: Boolean(def.wardrobe?.hairBow),
      effectiveHat: def.accessories.hat,
      pendulum,
    });
    if (def.hairStyle !== "bald" && def.hairStyle !== "buzz") {
      hg.moveTo(-24, -30).quadraticCurveTo(-10, -37, -2, -31).stroke({ color: shadeColor(hairCol, 1.58), width: 4.2, alpha: 0.68, cap: "round" });
      hg.moveTo(6, -32).quadraticCurveTo(16, -37, 25, -30).stroke({ color: shadeColor(hairCol, 1.58), width: 4.2, alpha: 0.68, cap: "round" });
    }
  } else if (mode === "retro_psx") {
    // Low-poly 1998 PlayStation faceted octagonal head with flat-shaded light/shadow faces
    const r = headR;
    const pts = [
      -r * 0.48, -r * 0.96,
      r * 0.48, -r * 0.96,
      r * 0.96, -r * 0.38,
      r * 0.88, r * 0.48,
      r * 0.34, r * 0.98,
      -r * 0.34, r * 0.98,
      -r * 0.88, r * 0.48,
      -r * 0.96, -r * 0.38,
    ];
    hg.poly(pts).fill(skinCol);
    // Faceted right shadow plane
    hg.poly([0, -r * 0.96, r * 0.48, -r * 0.96, r * 0.96, -r * 0.38, r * 0.88, r * 0.48, r * 0.34, r * 0.98, 0, r * 0.98]).fill({ color: shadeColor(skinCol, 0.78), alpha: 0.65 });
    // Angular low-poly hair prism
    if (def.hairStyle !== "bald") {
      hg.poly([-r * 1.02, -10, -r * 0.85, -r * 1.06, 0, -r * 1.18, r * 0.85, -r * 1.06, r * 1.02, -10, r * 0.4, -24, -r * 0.4, -24]).fill(hairCol);
      hg.poly([0, -r * 1.18, r * 0.85, -r * 1.06, r * 1.02, -10, r * 0.4, -24, 0, -24]).fill(shadeColor(hairCol, 0.7));
    }
    // Crisp low-res PSX eyes & mouth
    for (const side of [-1, 1]) {
      const ex = side * eyeDx;
      hg.rect(ex - 6, eyeY - 5, 12, isBlinking ? 3 : 10).fill(0x090b16);
      if (!isBlinking) hg.rect(ex - 4, eyeY - 3, 4, 4).fill(0xffffff);
    }
    hg.rect(-9, mouthY, 18, talkAmt > 0.25 ? 10 : 4).fill(0x28101c);
  } else if (mode === "paper_cutout") {
    // Craft paper cutout head: drop shadow -> crisp white sticker border -> craft paper face
    if (def.hairStyle === "long" || def.hairStyle === "wavy" || def.hairStyle === "bob" || def.hairStyle === "long_layered") {
      hg.roundRect(-headR * 1.2 + 7, -headR * 0.4 + 7, headR * 2.4, headR * 2.2, 24).fill({ color: 0x000000, alpha: 0.22 });
      hg.roundRect(-headR * 1.24, -headR * 0.44, headR * 2.48, headR * 2.28, 26).fill(0xfbf7ef);
      hg.roundRect(-headR * 1.14, -headR * 0.36, headR * 2.28, headR * 2.12, 22).fill(shadeColor(hairCol, 0.82));
    }
    hg.circle(7, 7, headR + 4).fill({ color: 0x000000, alpha: 0.22 });
    hg.circle(0, 0, headR + 5).fill(0xfbf7ef);
    hg.circle(0, 0, headR).fill(skinCol);
    // Subtle paper-cut cheek circles
    hg.circle(-21, 9, 7).fill({ color: 0xe05a47, alpha: 0.24 });
    hg.circle(21, 9, 7).fill({ color: 0xe05a47, alpha: 0.24 });
    // Layered cutout hair piece with its own drop shadow + sculpted bangs
    if (def.hairStyle !== "bald") {
      hg.moveTo(-headR + 1, -6)
        .arc(2, -4, headR + 2, Math.PI, Math.PI * 2)
        .closePath()
        .fill({ color: 0x000000, alpha: 0.18 });
      hg.moveTo(-headR - 2, -8)
        .arc(0, -8, headR + 3, Math.PI, Math.PI * 2)
        .lineTo(headR * 0.68, -14)
        .lineTo(headR * 0.32, -26)
        .lineTo(-headR * 0.05, -14)
        .lineTo(-headR * 0.45, -24)
        .lineTo(-headR * 0.88, -12)
        .closePath()
        .fill(hairCol);
      hg.ellipse(-headR * 0.34, -headR * 0.72, headR * 0.3, headR * 0.11).fill({
        color: shadeColor(hairCol, 1.38),
        alpha: 0.45,
      });
    }
    for (const side of [-1, 1]) {
      const ex = side * eyeDx;
      if (isBlinking) {
        hg.moveTo(ex - 7, eyeY).lineTo(ex + 7, eyeY).stroke({ color: 0x201b16, width: 3.4, cap: "round" });
      } else {
        hg.circle(ex, eyeY, 6.5).fill(0xffffff);
        hg.circle(ex + 1, eyeY, 3.6).fill(0x201b16);
      }
      const by = -16 + clamp(expr.browLift, -3, 2);
      hg.moveTo(ex - side * 8, by + expr.browIn * 0.6).lineTo(ex + side * 8, by + expr.browOut * 0.6).stroke({ color: 0x201b16, width: 3.6, cap: "round" });
    }
    if (talkAmt > 0.25 || expr.mouthStyle === "gasp" || expr.mouthStyle === "laugh") {
      hg.ellipse(0, mouthY, 10, lerp(4, 9.5, Math.max(talkAmt, 0.55))).fill(0x201b16);
    } else {
      hg.moveTo(-10, mouthY).quadraticCurveTo(0, mouthY + expr.smile * 1.5, 10, mouthY).stroke({ color: 0x201b16, width: 3.4, cap: "round" });
    }
  }

  // Optional facial hair & hats across all stylized modes (except pixel which has its own hat/beard overlay)
  if (!isPixel && !isSil) {
    const faceOutline = mode === "kurzgesagt" ? shadeColor(hairCol, 0.72) : 0x161926;
    if (def.accessories.facialHair !== "none") {
      drawFacialHair({
        g: hg,
        style: def.accessories.facialHair,
        hair: hairCol,
        hairDark: shadeColor(hairCol, 0.72),
        outline: faceOutline,
        fs: headR / 41,
        pendulum,
      });
    }
    if (effectiveHat !== "none") {
      drawHeadwear({
        g: hg,
        hat: effectiveHat,
        hatCol: hexToNumber(wSpec.hatColor ?? def.palette.accent, accentCol),
        accent: accentCol,
        outline: faceOutline,
        fs: headR / 41,
        feather: Boolean(wSpec.feather),
        pendulum,
      });
    }
  } else if (isPixel && !isSil && effectiveHat !== "none") {
    // Chunky pixel hat cap on top of 16-bit head
    const hatCol = hexToNumber(wSpec.hatColor ?? def.palette.accent, accentCol);
    const hw = px * 5;
    const topHatY = -px * 4.5 - px * 2;
    hg.rect(-hw - px, topHatY - px, hw * 2 + px * 3, px * 2.5).fill(0x0b0e1c);
    hg.rect(-hw, topHatY - px * 0.5, hw * 2, px * 1.5).fill(hatCol);
    hg.rect(-hw, topHatY + px * 0.5, hw * 2 + px * 2, px * 0.8).fill(shadeColor(hatCol, 0.75));
  }

  // Front arm (rendered cleanly in front of torso)
  drawArm(shOffX, uShY + 14, fa1, fa2, false);
}
