import type { Graphics } from "pixi.js";
import type { ShapeKind } from "@storia/schema";
import { clamp } from "./color.js";

/**
 * Remotion-inspired procedural vector shapes (`@remotion/shapes`) and progressive stroke reveal
 * (`@remotion/paths` `evolvePath`) implemented cleanly for PixiJS v8 Graphics.
 */

export interface Point2D {
  x: number;
  y: number;
}

export function makePolygonPoints(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  sides: number,
): Point2D[] {
  const n = Math.max(3, Math.round(sides));
  const pts: Point2D[] = [];
  for (let i = 0; i < n; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI * 2) / n;
    pts.push({ x: cx + Math.cos(angle) * rx, y: cy + Math.sin(angle) * ry });
  }
  return pts;
}

export function makeStarPoints(
  cx: number,
  cy: number,
  outerRx: number,
  outerRy: number,
  innerRatio: number,
  points: number,
): Point2D[] {
  const n = Math.max(3, Math.round(points));
  const ir = clamp(innerRatio, 0.1, 0.95);
  const pts: Point2D[] = [];
  for (let i = 0; i < n * 2; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / n;
    const mult = i % 2 === 0 ? 1 : ir;
    pts.push({
      x: cx + Math.cos(angle) * outerRx * mult,
      y: cy + Math.sin(angle) * outerRy * mult,
    });
  }
  return pts;
}

export function makeSparkPoints(
  cx: number,
  cy: number,
  outerRx: number,
  outerRy: number,
  innerRatio: number,
  rays: number,
): Point2D[] {
  // Sharp 4-8 pointed sparkle star with pinched inner concave vertices
  const n = Math.max(4, Math.round(rays));
  const ir = clamp(innerRatio * 0.55, 0.08, 0.45);
  return makeStarPoints(cx, cy, outerRx, outerRy, ir, n);
}

export function makeTrianglePoints(ox: number, oy: number, w: number, h: number): Point2D[] {
  return [
    { x: ox + w * 0.5, y: oy },
    { x: ox + w, y: oy + h },
    { x: ox, y: oy + h },
  ];
}

export function makeArrowPoints(
  ox: number,
  oy: number,
  w: number,
  h: number,
  headSizeRatio = 0.32,
): Point2D[] {
  const headW = clamp(headSizeRatio, 0.15, 0.65) * w;
  const shaftEnd = ox + w - headW;
  const shaftTop = oy + h * 0.3;
  const shaftBot = oy + h * 0.7;
  return [
    { x: ox, y: shaftTop },
    { x: shaftEnd, y: shaftTop },
    { x: shaftEnd, y: oy },
    { x: ox + w, y: oy + h * 0.5 },
    { x: shaftEnd, y: oy + h },
    { x: shaftEnd, y: shaftBot },
    { x: ox, y: shaftBot },
  ];
}

export function makeHeartPoints(
  cx: number,
  cy: number,
  w: number,
  h: number,
  samples = 48,
): Point2D[] {
  const pts: Point2D[] = [];
  const sx = w / 34;
  const sy = h / 32;
  for (let i = 0; i < samples; i++) {
    const t = (i / samples) * Math.PI * 2;
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    pts.push({ x: cx + hx * sx, y: cy + (hy - 1.5) * sy });
  }
  return pts;
}

export function makeCalloutPoints(
  ox: number,
  oy: number,
  w: number,
  h: number,
  tailDirection: "left" | "right" | "bottom" = "bottom",
): Point2D[] {
  const bodyH = h * 0.78;
  const r = Math.min(w * 0.12, bodyH * 0.28, 26);
  const tailTipY = oy + h;
  const pts: Point2D[] = [];

  // Approximate rounded corners for uniform polyline evolution (`evolvePolyline`)
  const arc = (acx: number, acy: number, startA: number, endA: number, steps = 4) => {
    for (let i = 0; i <= steps; i++) {
      const a = startA + ((endA - startA) * i) / steps;
      pts.push({ x: acx + Math.cos(a) * r, y: acy + Math.sin(a) * r });
    }
  };

  // Top-left -> Top-right -> Bottom-right
  arc(ox + r, oy + r, Math.PI, Math.PI * 1.5);
  arc(ox + w - r, oy + r, Math.PI * 1.5, Math.PI * 2);
  arc(ox + w - r, oy + bodyH - r, 0, Math.PI * 0.5);

  // Tail on bottom edge
  if (tailDirection === "right") {
    pts.push({ x: ox + w * 0.76, y: oy + bodyH });
    pts.push({ x: ox + w * 0.86, y: tailTipY });
    pts.push({ x: ox + w * 0.62, y: oy + bodyH });
  } else if (tailDirection === "left") {
    pts.push({ x: ox + w * 0.38, y: oy + bodyH });
    pts.push({ x: ox + w * 0.14, y: tailTipY });
    pts.push({ x: ox + w * 0.24, y: oy + bodyH });
  } else {
    pts.push({ x: ox + w * 0.57, y: oy + bodyH });
    pts.push({ x: ox + w * 0.48, y: tailTipY });
    pts.push({ x: ox + w * 0.41, y: oy + bodyH });
  }

  // Bottom-left
  arc(ox + r, oy + bodyH - r, Math.PI * 0.5, Math.PI);
  return pts;
}

export function makePiePoints(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  progress: number,
  steps = 48,
): Point2D[] {
  const p = clamp(progress, 0, 1);
  if (p <= 0.001) return [];
  const totalAngle = p * Math.PI * 2;
  const segs = Math.max(4, Math.ceil(steps * p));
  const pts: Point2D[] = [];
  if (p < 0.999) {
    pts.push({ x: cx, y: cy });
  }
  for (let i = 0; i <= segs; i++) {
    const a = -Math.PI / 2 + (totalAngle * i) / segs;
    pts.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry });
  }
  return pts;
}

export function makeCirclePoints(cx: number, cy: number, rx: number, ry: number, steps = 48): Point2D[] {
  const pts: Point2D[] = [];
  for (let i = 0; i < steps; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / steps;
    pts.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry });
  }
  return pts;
}

export function makeRoundedRectPoints(
  ox: number,
  oy: number,
  w: number,
  h: number,
  radius: number,
): Point2D[] {
  const r = clamp(radius, 0, Math.min(w, h) * 0.5);
  if (r <= 0.5) {
    return [
      { x: ox, y: oy },
      { x: ox + w, y: oy },
      { x: ox + w, y: oy + h },
      { x: ox, y: oy + h },
    ];
  }
  const pts: Point2D[] = [];
  const arc = (acx: number, acy: number, startA: number, endA: number, steps = 5) => {
    for (let i = 0; i <= steps; i++) {
      const a = startA + ((endA - startA) * i) / steps;
      pts.push({ x: acx + Math.cos(a) * r, y: acy + Math.sin(a) * r });
    }
  };
  arc(ox + r, oy + r, Math.PI, Math.PI * 1.5);
  arc(ox + w - r, oy + r, Math.PI * 1.5, Math.PI * 2);
  arc(ox + w - r, oy + h - r, 0, Math.PI * 0.5);
  arc(ox + r, oy + h - r, Math.PI * 0.5, Math.PI);
  return pts;
}

/**
 * Remotion `@remotion/paths` `evolvePath` equivalent for 2D polylines:
 * returns the exact sub-polyline from 0% to `progress` (0..1) along cumulative arc length.
 */
export function evolvePolyline(
  points: readonly Point2D[],
  progress: number,
  closed = true,
): Point2D[] {
  if (points.length < 2) return [...points];
  const p = clamp(progress, 0, 1);
  if (p <= 0) return [points[0]!];

  const seq = closed ? [...points, points[0]!] : [...points];
  if (p >= 1) return seq;

  const segLengths: number[] = [];
  let totalLen = 0;
  for (let i = 0; i < seq.length - 1; i++) {
    const dx = seq[i + 1]!.x - seq[i]!.x;
    const dy = seq[i + 1]!.y - seq[i]!.y;
    const len = Math.hypot(dx, dy);
    segLengths.push(len);
    totalLen += len;
  }

  if (totalLen <= 1e-6) return [seq[0]!];
  const targetLen = totalLen * p;
  const out: Point2D[] = [seq[0]!];
  let acc = 0;

  for (let i = 0; i < segLengths.length; i++) {
    const segLen = segLengths[i]!;
    const a = seq[i]!;
    const b = seq[i + 1]!;
    if (acc + segLen >= targetLen) {
      const rem = targetLen - acc;
      const frac = segLen > 1e-6 ? clamp(rem / segLen, 0, 1) : 1;
      out.push({
        x: a.x + (b.x - a.x) * frac,
        y: a.y + (b.y - a.y) * frac,
      });
      break;
    }
    out.push(b);
    acc += segLen;
  }

  return out;
}

export interface DrawProceduralShapeParams {
  g: Graphics;
  shape: ShapeKind;
  ox: number;
  oy: number;
  w: number;
  h: number;
  borderRadius: number;
  points?: number;
  innerRadiusRatio?: number;
  progress?: number;
  drawOn?: boolean;
  tailDirection?: "left" | "right" | "bottom";
  arrowHeadSize?: number;
  fillCol?: number;
  strokeCol?: number;
  strokeWidth: number;
  /** Optional scene time in seconds for live procedural infographic animations (FPGA, oscilloscope, radar, Kurzgesagt charts). */
  timeSec?: number;
  /** Optional secondary highlight accent color for multi-tone technical shapes. */
  accentCol?: number;
}

function tracePolyline(g: Graphics, pts: readonly Point2D[], closePath: boolean): void {
  if (pts.length < 2) return;
  g.moveTo(pts[0]!.x, pts[0]!.y);
  for (let i = 1; i < pts.length; i++) {
    g.lineTo(pts[i]!.x, pts[i]!.y);
  }
  if (closePath) g.closePath();
}

export function drawProceduralShape(params: DrawProceduralShapeParams): void {
  const {
    g,
    shape,
    ox,
    oy,
    w,
    h,
    borderRadius,
    points = 5,
    innerRadiusRatio = 0.45,
    progress = 1,
    drawOn = false,
    tailDirection = "bottom",
    arrowHeadSize = 0.32,
    fillCol,
    strokeCol,
    strokeWidth,
    timeSec = 0,
    accentCol,
  } = params;

  const cx = ox + w * 0.5;
  const cy = oy + h * 0.5;
  const rx = Math.max(1, w * 0.5);
  const ry = Math.max(1, h * 0.5);
  const rad = Math.min(rx, ry);
  const p = clamp(progress, 0, 1);

  // ============================================================================
  // SCI-TECH & DOCUMENTARY INFOGRAPHIC SHAPES (6)
  // ============================================================================

  if (shape === "dimension_ruler") {
    const col = strokeCol ?? fillCol ?? 0xf5c24b;
    const sw = Math.max(2.4, strokeWidth || 3);
    const isVert = h >= w;
    if (isVert) {
      const capW = Math.max(12, Math.min(34, w * 0.72));
      const endY = oy + h * p;
      g.moveTo(cx, oy).lineTo(cx, endY).stroke({ color: col, width: sw, cap: "round" });
      g.moveTo(cx - capW * 0.5, oy).lineTo(cx + capW * 0.5, oy).stroke({ color: col, width: sw, cap: "round" });
      if (p > 0.15) {
        g.moveTo(cx - capW * 0.5, endY).lineTo(cx + capW * 0.5, endY).stroke({ color: col, width: sw, cap: "round" });
      }
      const ticks = Math.max(3, Math.floor(h / 42));
      for (let i = 1; i < ticks; i++) {
        const ty = oy + (h * i) / ticks;
        if (ty <= endY) {
          g.moveTo(cx - capW * 0.24, ty).lineTo(cx + capW * 0.24, ty).stroke({ color: col, width: Math.max(1.5, sw * 0.65), alpha: 0.7 });
        }
      }
    } else {
      const capH = Math.max(12, Math.min(34, h * 0.72));
      const endX = ox + w * p;
      g.moveTo(ox, cy).lineTo(endX, cy).stroke({ color: col, width: sw, cap: "round" });
      g.moveTo(ox, cy - capH * 0.5).lineTo(ox, cy + capH * 0.5).stroke({ color: col, width: sw, cap: "round" });
      if (p > 0.15) {
        g.moveTo(endX, cy - capH * 0.5).lineTo(endX, cy + capH * 0.5).stroke({ color: col, width: sw, cap: "round" });
      }
    }
    return;
  }

  if (shape === "chip_grid") {
    const gridN = clamp(Math.round(points || 8), 4, 12);
    const pad = Math.min(w, h) * 0.12;
    const bx = ox + pad;
    const by = oy + pad;
    const bw = Math.max(20, w - pad * 2);
    const bh = Math.max(20, h - pad * 2);
    const frameCol = strokeCol ?? 0x9ca3af;
    const activeCol = fillCol ?? 0xccff00;
    const alertCol = accentCol && accentCol !== activeCol ? accentCol : 0xff4824;

    // External IC metallic pins along all 4 sides
    const pinCount = Math.max(4, Math.min(10, gridN));
    const pinLen = pad * 0.72;
    for (let i = 0; i < pinCount; i++) {
      const frac = (i + 0.5) / pinCount;
      const px = bx + frac * bw;
      const py = by + frac * bh;
      g.moveTo(px, by - pinLen).lineTo(px, by).stroke({ color: frameCol, width: 2.2, alpha: 0.75 });
      g.moveTo(px, by + bh).lineTo(px, by + bh + pinLen).stroke({ color: frameCol, width: 2.2, alpha: 0.75 });
      g.moveTo(bx - pinLen, py).lineTo(bx, py).stroke({ color: frameCol, width: 2.2, alpha: 0.75 });
      g.moveTo(bx + bw, py).lineTo(bx + bw + pinLen, py).stroke({ color: frameCol, width: 2.2, alpha: 0.75 });
    }
    g.roundRect(bx, by, bw, bh, Math.min(14, borderRadius || 10))
      .fill({ color: 0x0f121a, alpha: 0.96 })
      .stroke({ color: frameCol, width: Math.max(2.5, strokeWidth || 3) });

    const innerPad = Math.min(bw, bh) * 0.09;
    const cellGap = Math.max(3, Math.min(bw, bh) * 0.022);
    const cellW = (bw - innerPad * 2 - cellGap * (gridN - 1)) / gridN;
    const cellH = (bh - innerPad * 2 - cellGap * (gridN - 1)) / gridN;
    const stepIdx = Math.floor(timeSec * 3.5);

    for (let r = 0; r < gridN; r++) {
      for (let c = 0; c < gridN; c++) {
        const idx = r * gridN + c;
        const hash = ((idx * 37 + stepIdx * 11 + r * 13) % 100) / 100;
        const isLit = hash < p * 0.42;
        const isHot = hash < p * 0.14;
        const cellCol = isHot ? alertCol : isLit ? activeCol : 0x1e2432;
        const cxCell = bx + innerPad + c * (cellW + cellGap);
        const cyCell = by + innerPad + r * (cellH + cellGap);
        g.roundRect(cxCell, cyCell, cellW, cellH, Math.min(4, cellW * 0.22)).fill({
          color: cellCol,
          alpha: isLit ? 0.94 : 0.75,
        });
      }
    }
    return;
  }

  if (shape === "halftone_disc") {
    const col = fillCol ?? 0xffffff;
    const steps = 10;
    for (let rIdx = 0; rIdx < steps; rIdx++) {
      const f = (rIdx + 1) / steps;
      const ringRx = rx * f;
      const ringRy = ry * f;
      const dots = Math.max(8, Math.round(f * 36));
      for (let d = 0; d < dots; d++) {
        const a = (d / dots) * Math.PI * 2 + rIdx * 0.2;
        const dx = cx + Math.cos(a) * ringRx;
        const dy = cy + Math.sin(a) * ringRy;
        const dotR = Math.max(1.2, (1 - f * 0.55) * Math.min(rx, ry) * 0.055);
        g.circle(dx, dy, dotR).fill({ color: col, alpha: (0.42 - f * 0.26) * p });
      }
    }
    g.ellipse(cx, cy, rx, ry).stroke({ color: strokeCol ?? col, width: Math.max(1.5, strokeWidth || 2), alpha: 0.45 * p });
    return;
  }

  if (shape === "radar_cone") {
    const col = fillCol ?? 0xffd98a;
    const dir = tailDirection ?? "bottom";
    const steps = 14;
    for (let i = steps; i >= 1; i--) {
      const f = (i / steps) * p;
      const alpha = (0.02 + (1 - i / steps) * 0.065);
      if (dir === "left") {
        g.poly([ox + w, cy, ox + w * (1 - f), cy - ry * f, ox + w * (1 - f), cy + ry * f]).fill({ color: col, alpha });
      } else if (dir === "right") {
        g.poly([ox, cy, ox + w * f, cy - ry * f, ox + w * f, cy + ry * f]).fill({ color: col, alpha });
      } else {
        g.poly([cx, oy, cx - rx * f, oy + h * f, cx + rx * f, oy + h * f]).fill({ color: col, alpha });
      }
    }
    // Concentric animated radar pulse arcs
    const waveCol = strokeCol ?? col;
    for (let k = 0; k < 3; k++) {
      const ph = (timeSec * 0.65 + k / 3) % 1;
      const rf = ph * p;
      if (dir === "bottom") {
        g.moveTo(cx - rx * rf * 0.8, oy + h * rf)
          .quadraticCurveTo(cx, oy + h * rf + h * 0.08 * rf, cx + rx * rf * 0.8, oy + h * rf)
          .stroke({ color: waveCol, width: 2.2, alpha: (1 - ph) * 0.55 });
      }
    }
    return;
  }

  if (shape === "oscilloscope") {
    const waveCol = fillCol ?? 0xccff00;
    const frameCol = strokeCol ?? 0x4b5563;
    const r = Math.min(16, borderRadius || 10);
    g.roundRect(ox, oy, w, h, r)
      .fill({ color: 0x0b0f17, alpha: 0.92 })
      .stroke({ color: frameCol, width: Math.max(2, strokeWidth || 2.5) });
    const gx = ox + w * 0.06;
    const gy = oy + h * 0.14;
    const gw = w * 0.88;
    const gh = h * 0.72;
    g.moveTo(gx, gy + gh * 0.5).lineTo(gx + gw, gy + gh * 0.5).stroke({ color: 0xffffff, width: 1, alpha: 0.14 });
    const samples = 48;
    const freq = Math.max(2, Math.min(6, points || 3));
    const wavePts: Point2D[] = [];
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      if (u > p) break;
      const wx = gx + u * gw;
      const env = Math.sin(u * Math.PI);
      const wy =
        gy +
        gh * 0.5 +
        Math.sin(u * Math.PI * 2 * freq - timeSec * 6.5) * gh * 0.34 * (0.65 + 0.35 * env);
      wavePts.push({ x: wx, y: wy });
    }
    if (wavePts.length >= 2) {
      tracePolyline(g, wavePts, false);
      g.stroke({ color: waveCol, width: Math.max(6, (strokeWidth || 3) * 2.4), alpha: 0.22, cap: "round", join: "round" });
      tracePolyline(g, wavePts, false);
      g.stroke({ color: waveCol, width: Math.max(2.6, strokeWidth || 3.2), alpha: 0.96, cap: "round", join: "round" });
    }
    g.circle(ox + w - 14, oy + 12, 3.5).fill({ color: waveCol, alpha: 0.7 + 0.3 * Math.sin(timeSec * 5) });
    return;
  }

  if (shape === "battery_gauge") {
    const nubW = Math.max(6, w * 0.065);
    const bodyW = Math.max(20, w - nubW - 4);
    const r = Math.min(h * 0.28, borderRadius || 12);
    const frameCol = strokeCol ?? 0xf4f6fa;
    const level = clamp(p, 0, 1);
    const barCol =
      fillCol ?? (level > 0.45 ? 0xccff00 : level > 0.2 ? 0xf5c24b : 0xff4824);

    g.roundRect(ox, oy, bodyW, h, r)
      .fill({ color: 0x0e1118, alpha: 0.9 })
      .stroke({ color: frameCol, width: Math.max(2.5, strokeWidth || 3.5) });
    g.roundRect(ox + bodyW + 2, oy + h * 0.28, nubW, h * 0.44, Math.max(2, nubW * 0.35)).fill(frameCol);

    const pad = Math.max(4, Math.min(bodyW, h) * 0.12);
    const innerW = Math.max(0, (bodyW - pad * 2) * level);
    const innerH = Math.max(4, h - pad * 2);
    if (innerW > 2) {
      g.roundRect(ox + pad, oy + pad, innerW, innerH, Math.max(3, r * 0.45)).fill({ color: barCol, alpha: 0.94 });
      const dotSp = Math.max(5, innerH * 0.22);
      for (let dx = pad + dotSp * 0.5; dx < pad + innerW - 2; dx += dotSp) {
        g.circle(ox + dx, oy + pad + innerH * 0.78, Math.max(1.2, dotSp * 0.22)).fill({ color: 0x0b0d12, alpha: 0.26 });
      }
    }
    return;
  }

  // ============================================================================
  // KURZGESAGT / VIDEO-SKILL INFORMATION VISUALIZATION & CALLOUT COMPONENTS (6)
  // ============================================================================

  if (shape === "force_arrow") {
    // Kurzgesagt Force Diagram Arrow (Lift #4facfe, Gravity #fa709a, Thrust #38ef7d, Drag #eb3349)
    const col = fillCol ?? 0x4facfe;
    const pulse = 1 + 0.04 * Math.sin(timeSec * 4.2);
    const animP = clamp(p, 0.05, 1);
    const dir = tailDirection ?? "right";
    const isVert = h > w * 1.15;
    const dirMode = isVert ? (dir === "bottom" ? "down" : "up") : dir === "left" ? "left" : "right";

    const drawStemAndHead = (glow: boolean) => {
      const sw = glow ? Math.min(w, h) * 0.28 : Math.min(w, h) * 0.15;
      const alpha = glow ? 0.22 : 0.98;
      if (dirMode === "up" || dirMode === "down") {
        const sY = dirMode === "up" ? oy + h * 0.9 : oy + h * 0.1;
        const eY = dirMode === "up" ? oy + h * (0.9 - 0.76 * animP) : oy + h * (0.1 + 0.76 * animP);
        const headS = Math.min(w * 0.42, h * 0.28) * pulse;
        const sign = dirMode === "up" ? 1 : -1;
        g.moveTo(cx, sY).lineTo(cx, eY + sign * headS * 0.35).stroke({ color: col, width: sw, cap: "round", alpha });
        g.moveTo(cx - headS, eY + sign * headS * 0.75)
          .lineTo(cx, eY)
          .lineTo(cx + headS, eY + sign * headS * 0.75)
          .stroke({ color: col, width: sw, cap: "round", join: "round", alpha });
      } else {
        const sX = dirMode === "right" ? ox + w * 0.1 : ox + w * 0.9;
        const eX = dirMode === "right" ? ox + w * (0.1 + 0.76 * animP) : ox + w * (0.9 - 0.76 * animP);
        const headS = Math.min(h * 0.42, w * 0.28) * pulse;
        const sign = dirMode === "right" ? -1 : 1;
        g.moveTo(sX, cy).lineTo(eX + sign * headS * 0.35, cy).stroke({ color: col, width: sw, cap: "round", alpha });
        g.moveTo(eX + sign * headS * 0.75, cy - headS)
          .lineTo(eX, cy)
          .lineTo(eX + sign * headS * 0.75, cy + headS)
          .stroke({ color: col, width: sw, cap: "round", join: "round", alpha });
      }
    };
    drawStemAndHead(true);
    drawStemAndHead(false);
    return;
  }

  if (shape === "bar_chart") {
    // video-skill AnimatedBarChart: staggered rounded-top bars rising smoothly in Kurzgesagt semantic palette
    const count = clamp(Math.round(points || 4), 3, 7);
    const palette = [fillCol ?? 0xe94560, accentCol ?? 0x00b8a9, 0xf9ed69, 0x4facfe, 0x38ef7d, 0xa29bfe, 0xff9ff3];
    const heights = [0.92, 0.76, 0.54, 0.84, 0.42, 0.68, 0.6];
    const padX = w * 0.06;
    const padBot = h * 0.12;
    const chartW = w - padX * 2;
    const chartH = h - padBot - h * 0.08;
    const baseY = oy + h - padBot;

    for (let gIdx = 1; gIdx <= 4; gIdx++) {
      const gy = baseY - (chartH * gIdx) / 4;
      g.moveTo(ox + padX, gy).lineTo(ox + w - padX, gy).stroke({ color: 0xffffff, width: 1.2, alpha: 0.1 });
    }
    g.moveTo(ox + padX, baseY).lineTo(ox + w - padX, baseY).stroke({ color: 0xffffff, width: 2, alpha: 0.28 });

    const gap = Math.max(8, chartW * 0.045);
    const barW = Math.max(12, (chartW - gap * (count + 1)) / count);
    const rad = Math.min(8, barW * 0.22);

    for (let i = 0; i < count; i++) {
      const stagger = clamp((p * 1.35 - i * 0.12) / 0.65, 0.04, 1);
      const eased = 1 - Math.pow(1 - stagger, 3);
      const bh = Math.max(6, chartH * heights[i % heights.length]! * eased);
      const bx = ox + padX + gap + i * (barW + gap);
      const by = baseY - bh;
      const bCol = palette[i % palette.length]!;
      g.roundRect(bx - 2, by - 2, barW + 4, bh + 2, rad + 2).fill({ color: bCol, alpha: 0.16 });
      g.roundRect(bx, by, barW, bh, rad).fill({ color: bCol, alpha: 0.96 });
      g.roundRect(bx + 3, by + 3, Math.max(4, barW - 6), Math.min(6, bh * 0.18), 3).fill({ color: 0xffffff, alpha: 0.35 });
    }
    return;
  }

  if (shape === "line_chart") {
    // video-skill AnimatedLineChart: faint reference grid + glowing area fill + progressive trend curve + nodes
    const col = fillCol ?? 0xe94560;
    const padX = w * 0.07;
    const padY = h * 0.12;
    const chartW = w - padX * 2;
    const chartH = h - padY * 2;
    const baseY = oy + padY + chartH;

    for (let i = 0; i <= 4; i++) {
      const gy = oy + padY + (chartH * i) / 4;
      g.moveTo(ox + padX, gy).lineTo(ox + w - padX, gy).stroke({ color: 0xffffff, width: 1.2, alpha: i === 4 ? 0.26 : 0.1 });
    }

    const normVals = [0.14, 0.34, 0.28, 0.56, 0.68, 0.92];
    const pts: Point2D[] = normVals.map((v, i) => ({
      x: ox + padX + (i / (normVals.length - 1)) * chartW,
      y: baseY - v * chartH,
    }));
    const evolved = evolvePolyline(pts, clamp(p, 0.05, 1), false);
    if (evolved.length >= 2) {
      const areaPts: number[] = [];
      areaPts.push(evolved[0]!.x, baseY);
      for (const pt of evolved) areaPts.push(pt.x, pt.y);
      areaPts.push(evolved[evolved.length - 1]!.x, baseY);
      g.poly(areaPts).fill({ color: col, alpha: 0.14 });
      tracePolyline(g, evolved, false);
      g.stroke({ color: col, width: Math.max(8, (strokeWidth || 4) * 2.2), cap: "round", join: "round", alpha: 0.22 });
      tracePolyline(g, evolved, false);
      g.stroke({ color: col, width: Math.max(3.5, strokeWidth || 4.5), cap: "round", join: "round", alpha: 0.98 });
    }
    for (let i = 0; i < pts.length; i++) {
      const threshold = i / (pts.length - 1);
      if (p + 0.04 >= threshold) {
        const pt = pts[i]!;
        const nr = Math.max(5.5, Math.min(w, h) * 0.025);
        g.circle(pt.x, pt.y, nr * 1.9).fill({ color: col, alpha: 0.24 });
        g.circle(pt.x, pt.y, nr).fill(col);
        g.circle(pt.x, pt.y, nr * 0.42).fill(0xffffff);
      }
    }
    return;
  }

  if (shape === "progress_bar") {
    // video-skill ProgressBar: clean rounded pill track + animated glowing gradient fill
    const col = fillCol ?? 0x4facfe;
    const rad = Math.min(h * 0.5, borderRadius || 12);
    const fillW = Math.max(rad * 1.5, w * clamp(p, 0.04, 1));
    g.roundRect(ox, oy, w, h, rad).fill({ color: 0xffffff, alpha: 0.16 });
    g.roundRect(ox - 2, oy - 2, fillW + 4, h + 4, rad + 2).fill({ color: col, alpha: 0.22 });
    g.roundRect(ox, oy, fillW, h, rad).fill({ color: col, alpha: 0.98 });
    g.roundRect(ox + rad * 0.35, oy + h * 0.16, Math.max(4, fillW - rad * 0.7), Math.max(3, h * 0.22), h * 0.12).fill({
      color: 0xffffff,
      alpha: 0.35,
    });
    return;
  }

  if (shape === "zoom_circle") {
    // video-skill ZoomCircle Magnification Callout: glowing focus ring + glass sheen + crosshairs
    const col = fillCol ?? 0xe94560;
    const pulse = 1 + 0.025 * Math.sin(timeSec * 3.8);
    const rMain = rad * clamp(p, 0.1, 1) * pulse;
    g.circle(cx, cy, rMain).fill({ color: col, alpha: 0.1 });
    g.circle(cx, cy, rMain).stroke({ color: col, width: Math.max(10, (strokeWidth || 4) * 2.6), alpha: 0.22 });
    g.circle(cx, cy, rMain).stroke({ color: col, width: Math.max(3.5, strokeWidth || 4.5), alpha: 0.96 });
    g.moveTo(cx - rMain * 0.58, cy - rMain * 0.32)
      .quadraticCurveTo(cx - rMain * 0.34, cy - rMain * 0.66, cx + rMain * 0.05, cy - rMain * 0.68)
      .stroke({ color: 0xffffff, width: Math.max(2.5, rMain * 0.045), cap: "round", alpha: 0.42 });
    const tick = rMain * 0.14;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as [number, number][]) {
      g.moveTo(cx + dx * (rMain - tick), cy + dy * (rMain - tick))
        .lineTo(cx + dx * (rMain + tick * 0.6), cy + dy * (rMain + tick * 0.6))
        .stroke({ color: 0xf9ed69, width: 2.5, cap: "round", alpha: 0.85 });
    }
    return;
  }

  if (shape === "leader_callout") {
    // video-skill LeaderLabel: glowing target dot + animated dashed elbow leader line
    const col = fillCol ?? 0xe94560;
    const fromX = ox + w * 0.08;
    const fromY = oy + h * 0.82;
    const midX = ox + w * 0.38;
    const midY = oy + h * 0.22;
    const toX = ox + w * 0.94;
    const toY = midY;
    const pts = evolvePolyline(
      [
        { x: fromX, y: fromY },
        { x: midX, y: midY },
        { x: toX, y: toY },
      ],
      clamp(p, 0.05, 1),
      false,
    );
    const sw = Math.max(2.5, strokeWidth || 3);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i]!;
      const b = pts[i + 1]!;
      const segLen = Math.hypot(b.x - a.x, b.y - a.y);
      const dashCount = Math.max(2, Math.floor(segLen / 14));
      for (let d = 0; d < dashCount; d += 2) {
        const t0 = d / dashCount;
        const t1 = Math.min(1, (d + 1.2) / dashCount);
        g.moveTo(a.x + (b.x - a.x) * t0, a.y + (b.y - a.y) * t0)
          .lineTo(a.x + (b.x - a.x) * t1, a.y + (b.y - a.y) * t1)
          .stroke({ color: col, width: sw, cap: "round", alpha: 0.92 });
      }
    }
    const pulse = 1 + 0.16 * Math.sin(timeSec * 4.5);
    g.circle(fromX, fromY, sw * 3.4 * pulse).fill({ color: col, alpha: 0.24 });
    g.circle(fromX, fromY, sw * 1.55).fill(col);
    g.circle(fromX, fromY, sw * 0.6).fill(0xffffff);
    return;
  }

  const isLine = shape === "line";
  const isRing = shape === "ring";

  let contour: Point2D[];
  switch (shape) {
    case "circle":
    case "ring":
      contour = makeCirclePoints(cx, cy, rad, rad, 56);
      break;
    case "line":
      contour = [
        { x: ox, y: cy },
        { x: ox + w, y: cy },
      ];
      break;
    case "polygon":
      contour = makePolygonPoints(cx, cy, rx, ry, points);
      break;
    case "star":
      contour = makeStarPoints(cx, cy, rx, ry, innerRadiusRatio, points);
      break;
    case "spark":
      contour = makeSparkPoints(cx, cy, rx, ry, innerRadiusRatio, points);
      break;
    case "triangle":
      contour = makeTrianglePoints(ox, oy, w, h);
      break;
    case "arrow":
      contour = makeArrowPoints(ox, oy, w, h, arrowHeadSize);
      break;
    case "callout":
      contour = makeCalloutPoints(ox, oy, w, h, tailDirection);
      break;
    case "heart":
      contour = makeHeartPoints(cx, cy, w, h, 48);
      break;
    case "pie":
      contour = makePiePoints(cx, cy, rad, rad, p, 56);
      break;
    case "rounded_rect":
      contour = makeRoundedRectPoints(ox, oy, w, h, borderRadius);
      break;
    case "rect":
    default:
      contour = makeRoundedRectPoints(ox, oy, w, h, 0);
      break;
  }

  if (contour.length < 2) return;

  // Fill pass (fade fill in nicely near the end of drawOn so stroke-draw reveals cleanly)
  if (fillCol !== undefined && !isLine && !isRing) {
    const fillAlpha = drawOn ? clamp((p - 0.55) / 0.45, 0, 1) : 1;
    if (fillAlpha > 0.01) {
      tracePolyline(g, contour, true);
      g.fill({ color: fillCol, alpha: fillAlpha });
    }
  }

  // Stroke pass (with progressive `evolvePolyline` when drawOn is enabled or line progress < 1)
  const effectiveStrokeCol = strokeCol ?? (drawOn || isLine || isRing ? fillCol ?? 0xffffff : undefined);
  const effectiveStrokeW = strokeWidth > 0 ? strokeWidth : drawOn || isLine || isRing ? 4 : 0;

  if (effectiveStrokeCol !== undefined && effectiveStrokeW > 0) {
    const shouldEvolve = drawOn || (isLine && p < 0.999) || (isRing && p < 0.999);
    const strokePts = shouldEvolve ? evolvePolyline(contour, p, !isLine) : contour;
    if (strokePts.length >= 2) {
      tracePolyline(g, strokePts, !isLine && !shouldEvolve);
      g.stroke({
        color: effectiveStrokeCol,
        width: effectiveStrokeW,
        cap: "round",
        join: "round",
      });
    }
  }
}
