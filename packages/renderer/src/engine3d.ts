import type { Graphics } from "pixi.js";
import { clamp, createSeededRng } from "./color.js";

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Camera3D {
  x: number;
  y: number;
  z: number;
  yaw: number;   // radians
  pitch: number; // radians
  fov: number;   // focal length multiplier
}

export interface SceneCamera3DInput {
  /** Normalized 2D scene camera offset around 0.5 */
  camX: number;
  camY: number;
  camZoom: number;
  orbitYawDeg?: number;
  cranePitchDeg?: number;
  dollyZ?: number;
  mood?: "day" | "dusk" | "gold" | "night" | "ice" | "noir";
}

interface ProjectedPt {
  sx: number;
  sy: number;
  vz: number;
  scale: number;
}

interface Face3D {
  verts: Vec3[];
  color: number;
  emissive?: number;
  specular?: number;
  strokeColor?: number;
  strokeAlpha?: number;
  alpha?: number;
  windows?: {
    rows: number;
    cols: number;
    color: number;
    seed: number;
    litChance?: number;
  };
}

interface LightRig3D {
  keyDir: Vec3;
  keyColor: [number, number, number];
  fillDir: Vec3;
  fillColor: [number, number, number];
  ambient: [number, number, number];
  fogColor: [number, number, number];
  fogDensity: number;
}

function norm3(v: Vec3): Vec3 {
  const l = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / l, y: v.y / l, z: v.z / l };
}

function sub3(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

function cross3(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

function dot3(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function hexToRgb255(c: number): [number, number, number] {
  return [(c >> 16) & 0xff, (c >> 8) & 0xff, c & 0xff];
}

function rgb255ToHex(r: number, g: number, b: number): number {
  const cr = clamp(Math.round(r), 0, 255);
  const cg = clamp(Math.round(g), 0, 255);
  const cb = clamp(Math.round(b), 0, 255);
  return (cr << 16) | (cg << 8) | cb;
}

function toViewSpace(p: Vec3, cam: Camera3D): Vec3 {
  const dx = p.x - cam.x;
  const dy = p.y - cam.y;
  const dz = p.z - cam.z;
  const cy = Math.cos(-cam.yaw);
  const sy = Math.sin(-cam.yaw);
  const rx = dx * cy - dz * sy;
  const rz = dx * sy + dz * cy;
  const cp = Math.cos(-cam.pitch);
  const sp = Math.sin(-cam.pitch);
  const ry = dy * cp - rz * sp;
  const vz = dy * sp + rz * cp;
  return { x: rx, y: ry, z: vz };
}

function projectPoint3D(p: Vec3, cam: Camera3D, w: number, h: number): ProjectedPt | null {
  const v = toViewSpace(p, cam);
  if (v.z <= 0.18) return null;
  const f = Math.min(w, h) * cam.fov;
  const scale = f / v.z;
  return {
    sx: w * 0.5 + v.x * scale,
    sy: h * 0.52 - v.y * scale,
    vz: v.z,
    scale,
  };
}

function drawSkyGradient(
  g: Graphics,
  w: number,
  h: number,
  stops: { t: number; color: number }[],
  steps = 30,
): void {
  const bandH = h / steps;
  for (let i = 0; i < steps; i++) {
    const u = i / Math.max(1, steps - 1);
    let a = stops[0]!;
    let b = stops[stops.length - 1]!;
    for (let s = 0; s < stops.length - 1; s++) {
      if (u >= stops[s]!.t && u <= stops[s + 1]!.t) {
        a = stops[s]!;
        b = stops[s + 1]!;
        break;
      }
    }
    const localT = b.t > a.t ? (u - a.t) / (b.t - a.t) : 0;
    const [ar, ag, ab] = hexToRgb255(a.color);
    const [br, bg, bb] = hexToRgb255(b.color);
    const col = rgb255ToHex(ar + (br - ar) * localT, ag + (bg - ag) * localT, ab + (bb - ab) * localT);
    g.rect(0, i * bandH, w, bandH + 1.5).fill(col);
  }
}

function shadeFaceColor(
  baseHex: number,
  normal: Vec3,
  viewDir: Vec3,
  dist: number,
  light: LightRig3D,
  specularStrength = 0.25,
  emissive = 0,
): number {
  const [br, bg, bb] = hexToRgb255(baseHex);
  const ndlKey = Math.max(0, dot3(normal, light.keyDir));
  const ndlFill = Math.max(0, dot3(normal, light.fillDir));

  // Blinn-Phong specular highlight
  const halfVec = norm3({
    x: light.keyDir.x + viewDir.x,
    y: light.keyDir.y + viewDir.y,
    z: light.keyDir.z + viewDir.z,
  });
  const spec = Math.pow(Math.max(0, dot3(normal, halfVec)), 18) * specularStrength;

  // Fresnel grazing rim boost
  const fresnel = Math.pow(1 - Math.max(0, Math.abs(dot3(normal, viewDir))), 3) * 0.28;

  const lr = light.ambient[0] + ndlKey * light.keyColor[0] + ndlFill * light.fillColor[0] + emissive;
  const lg = light.ambient[1] + ndlKey * light.keyColor[1] + ndlFill * light.fillColor[1] + emissive;
  const lb = light.ambient[2] + ndlKey * light.keyColor[2] + ndlFill * light.fillColor[2] + emissive;

  let r = br * lr + (spec + fresnel * 0.5) * light.keyColor[0] * 255;
  let g = bg * lg + (spec + fresnel * 0.5) * light.keyColor[1] * 255;
  let b = bb * lb + (spec + fresnel * 0.5) * light.keyColor[2] * 255;

  // Exponential atmospheric distance fog
  const fogFactor = 1 - Math.exp(-Math.max(0, dist - 3.5) * light.fogDensity);
  r = r * (1 - fogFactor) + light.fogColor[0] * fogFactor;
  g = g * (1 - fogFactor) + light.fogColor[1] * fogFactor;
  b = b * (1 - fogFactor) + light.fogColor[2] * fogFactor;

  return rgb255ToHex(r, g, b);
}

function bilerp3(a: Vec3, b: Vec3, c: Vec3, d: Vec3, u: number, v: number): Vec3 {
  const topX = a.x + (b.x - a.x) * u;
  const topY = a.y + (b.y - a.y) * u;
  const topZ = a.z + (b.z - a.z) * u;
  const botX = d.x + (c.x - d.x) * u;
  const botY = d.y + (c.y - d.y) * u;
  const botZ = d.z + (c.z - d.z) * u;
  return {
    x: topX + (botX - topX) * v,
    y: topY + (botY - topY) * v,
    z: topZ + (botZ - topZ) * v,
  };
}

function addBox3D(
  faces: Face3D[],
  cx: number,
  by: number, // bottom Y
  cz: number,
  bw: number,
  bh: number,
  bd: number,
  colors: {
    top: number;
    front: number;
    side: number;
    stroke?: number;
    specular?: number;
    emissive?: number;
    windows?: Face3D["windows"];
  },
  yawRad = 0,
): void {
  const hw = bw * 0.5;
  const hd = bd * 0.5;
  const c = Math.cos(yawRad);
  const s = Math.sin(yawRad);
  const v = (lx: number, ly: number, lz: number): Vec3 => ({
    x: cx + lx * c - lz * s,
    y: by + ly,
    z: cz + lx * s + lz * c,
  });

  const p000 = v(-hw, 0, -hd);
  const p100 = v(hw, 0, -hd);
  const p110 = v(hw, bh, -hd);
  const p010 = v(-hw, bh, -hd);
  const p001 = v(-hw, 0, hd);
  const p101 = v(hw, 0, hd);
  const p111 = v(hw, bh, hd);
  const p011 = v(-hw, bh, hd);

  // Front (-Z facing camera)
  faces.push({
    verts: [p010, p110, p100, p000],
    color: colors.front,
    strokeColor: colors.stroke,
    specular: colors.specular ?? 0.22,
    emissive: colors.emissive,
    windows: colors.windows,
  });
  // Back (+Z)
  faces.push({
    verts: [p111, p011, p001, p101],
    color: colors.front,
    strokeColor: colors.stroke,
    specular: colors.specular ?? 0.16,
    emissive: colors.emissive,
  });
  // Left (-X)
  faces.push({
    verts: [p011, p010, p000, p001],
    color: colors.side,
    strokeColor: colors.stroke,
    specular: colors.specular ?? 0.2,
    emissive: colors.emissive,
    windows: colors.windows ? { ...colors.windows, seed: colors.windows.seed + 71 } : undefined,
  });
  // Right (+X)
  faces.push({
    verts: [p110, p111, p101, p100],
    color: colors.side,
    strokeColor: colors.stroke,
    specular: colors.specular ?? 0.2,
    emissive: colors.emissive,
    windows: colors.windows ? { ...colors.windows, seed: colors.windows.seed + 137 } : undefined,
  });
  // Top (+Y)
  faces.push({
    verts: [p011, p111, p110, p010],
    color: colors.top,
    strokeColor: colors.stroke,
    specular: (colors.specular ?? 0.25) + 0.12,
    emissive: colors.emissive,
  });
}

function addColumn3D(
  faces: Face3D[],
  cx: number,
  by: number,
  cz: number,
  radius: number,
  height: number,
  sides: number,
  color: number,
  capColor: number,
  stroke?: number,
): void {
  const n = Math.max(6, sides);
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2;
    const a1 = ((i + 1) / n) * Math.PI * 2;
    const x0 = cx + Math.cos(a0) * radius;
    const z0 = cz + Math.sin(a0) * radius;
    const x1 = cx + Math.cos(a1) * radius;
    const z1 = cz + Math.sin(a1) * radius;
    faces.push({
      verts: [
        { x: x0, y: by + height, z: z0 },
        { x: x1, y: by + height, z: z1 },
        { x: x1, y: by, z: z1 },
        { x: x0, y: by, z: z0 },
      ],
      color,
      specular: 0.32,
      strokeColor: stroke,
      strokeAlpha: 0.14,
    });
  }
  // Base plinth & capital crown
  addBox3D(faces, cx, by, cz, radius * 2.55, height * 0.08, radius * 2.55, {
    top: capColor,
    front: capColor,
    side: capColor,
    specular: 0.26,
  });
  addBox3D(faces, cx, by + height * 0.92, cz, radius * 2.65, height * 0.09, radius * 2.65, {
    top: capColor,
    front: capColor,
    side: capColor,
    specular: 0.34,
  });
}

function renderSortedFaces3D(
  g: Graphics,
  faces: readonly Face3D[],
  cam: Camera3D,
  light: LightRig3D,
  w: number,
  h: number,
): void {
  interface DrawCmd {
    zSort: number;
    polyPts: number[];
    shadedCol: number;
    alpha: number;
    strokeColor?: number;
    strokeAlpha?: number;
    face: Face3D;
    dist: number;
  }

  const cmds: DrawCmd[] = [];

  for (const f of faces) {
    if (f.verts.length < 3) continue;
    const v0 = f.verts[0]!;
    const v1 = f.verts[1]!;
    const v2 = f.verts[2]!;

    // World centroid & normal
    let cx = 0;
    let cy = 0;
    let cz = 0;
    for (const v of f.verts) {
      cx += v.x;
      cy += v.y;
      cz += v.z;
    }
    cx /= f.verts.length;
    cy /= f.verts.length;
    cz /= f.verts.length;

    const e1 = sub3(v1, v0);
    const e2 = sub3(v2, v0);
    const normal = norm3(cross3(e1, e2));
    const viewDir = norm3({ x: cam.x - cx, y: cam.y - cy, z: cam.z - cz });

    // Back-face cull in 3D world space
    if (dot3(normal, viewDir) <= -0.02) continue;

    const projected: ProjectedPt[] = [];
    let allVisible = true;
    let avgVz = 0;
    for (const v of f.verts) {
      const p = projectPoint3D(v, cam, w, h);
      if (!p) {
        allVisible = false;
        break;
      }
      projected.push(p);
      avgVz += p.vz;
    }
    if (!allVisible || projected.length < 3) continue;
    avgVz /= projected.length;

    const polyPts: number[] = [];
    for (const p of projected) {
      polyPts.push(p.sx, p.sy);
    }

    const dist = Math.hypot(cx - cam.x, cy - cam.y, cz - cam.z);
    const shadedCol = shadeFaceColor(
      f.color,
      normal,
      viewDir,
      dist,
      light,
      f.specular ?? 0.22,
      f.emissive ?? 0,
    );

    cmds.push({
      zSort: avgVz,
      polyPts,
      shadedCol,
      alpha: f.alpha ?? 1,
      strokeColor: f.strokeColor,
      strokeAlpha: f.strokeAlpha ?? 0.35,
      face: f,
      dist,
    });
  }

  // Painter's algorithm: farthest first
  cmds.sort((a, b) => b.zSort - a.zSort);

  for (const cmd of cmds) {
    g.poly(cmd.polyPts).fill({ color: cmd.shadedCol, alpha: cmd.alpha });

    // Optional perspective-mapped lit architectural window grid on building faces
    if (cmd.face.windows && cmd.face.verts.length === 4 && cmd.dist < 38) {
      const [a, b, c, d] = cmd.face.verts as [Vec3, Vec3, Vec3, Vec3];
      const { rows, cols, color, seed, litChance = 0.48 } = cmd.face.windows;
      const rng = createSeededRng(seed);
      const fogVis = Math.exp(-Math.max(0, cmd.dist - 4) * light.fogDensity * 0.85);
      for (let r = 0; r < rows; r++) {
        const v0 = (r + 0.18) / rows;
        const v1 = (r + 0.72) / rows;
        for (let colIdx = 0; colIdx < cols; colIdx++) {
          const roll = rng();
          if (roll > litChance) continue;
          const u0 = (colIdx + 0.18) / cols;
          const u1 = (colIdx + 0.82) / cols;
          const p1 = projectPoint3D(bilerp3(a, b, c, d, u0, v0), cam, w, h);
          const p2 = projectPoint3D(bilerp3(a, b, c, d, u1, v0), cam, w, h);
          const p3 = projectPoint3D(bilerp3(a, b, c, d, u1, v1), cam, w, h);
          const p4 = projectPoint3D(bilerp3(a, b, c, d, u0, v1), cam, w, h);
          if (!p1 || !p2 || !p3 || !p4) continue;
          g.poly([p1.sx, p1.sy, p2.sx, p2.sy, p3.sx, p3.sy, p4.sx, p4.sy]).fill({
            color,
            alpha: (0.45 + (1 - roll / Math.max(0.01, litChance)) * 0.45) * fogVis,
          });
        }
      }
    }

    if (cmd.strokeColor !== undefined) {
      g.poly(cmd.polyPts).stroke({
        color: cmd.strokeColor,
        width: 1.25,
        alpha: cmd.strokeAlpha ?? 0.35,
      });
    }
  }
}

function drawPerspectiveFloorGrid(
  g: Graphics,
  cam: Camera3D,
  w: number,
  h: number,
  opts: {
    floorY: number;
    zMin: number;
    zMax: number;
    xRange: number;
    stepX: number;
    stepZ: number;
    baseColor: number;
    horizonColor: number;
    lineColor: number;
    lineAlpha: number;
    glowPoolColor?: number;
  },
): void {
  // Ground horizon polygon
  const fl = projectPoint3D({ x: -opts.xRange * 2.5, y: opts.floorY, z: opts.zMax }, cam, w, h);
  const fr = projectPoint3D({ x: opts.xRange * 2.5, y: opts.floorY, z: opts.zMax }, cam, w, h);
  const horizonY = fl && fr ? Math.min(fl.sy, fr.sy) : h * 0.56;
  const clampedH = clamp(horizonY, h * 0.25, h * 0.88);
  const steps = 18;
  const bandH = (h - clampedH) / steps;
  const [hr, hg, hb] = hexToRgb255(opts.horizonColor);
  const [br, bg, bb] = hexToRgb255(opts.baseColor);
  for (let i = 0; i < steps; i++) {
    const k = i / Math.max(1, steps - 1);
    const col = rgb255ToHex(hr + (br - hr) * k, hg + (bg - hg) * k, hb + (bb - hb) * k);
    g.rect(0, clampedH + i * bandH, w, bandH + 1.5).fill(col);
  }

  // Optional glowing specular floor reflection pool
  if (opts.glowPoolColor !== undefined) {
    const center = projectPoint3D({ x: 0, y: opts.floorY, z: 7.5 }, cam, w, h);
    if (center) {
      g.ellipse(center.sx, center.sy, w * 0.44, h * 0.08).fill({ color: opts.glowPoolColor, alpha: 0.14 });
      g.ellipse(center.sx, center.sy, w * 0.22, h * 0.04).fill({ color: opts.glowPoolColor, alpha: 0.18 });
    }
  }

  // True 3D perspective floor grid lines
  for (let x = -opts.xRange; x <= opts.xRange; x += opts.stepX) {
    const pNear = projectPoint3D({ x, y: opts.floorY, z: opts.zMin }, cam, w, h);
    const pFar = projectPoint3D({ x, y: opts.floorY, z: opts.zMax }, cam, w, h);
    if (!pNear || !pFar) continue;
    g.moveTo(pNear.sx, pNear.sy).lineTo(pFar.sx, pFar.sy).stroke({
      color: opts.lineColor,
      width: 1.25,
      alpha: opts.lineAlpha,
    });
  }
  for (let z = opts.zMin; z <= opts.zMax; z += opts.stepZ) {
    const pL = projectPoint3D({ x: -opts.xRange, y: opts.floorY, z }, cam, w, h);
    const pR = projectPoint3D({ x: opts.xRange, y: opts.floorY, z }, cam, w, h);
    if (!pL || !pR) continue;
    const fade = 1 - (z - opts.zMin) / Math.max(1, opts.zMax - opts.zMin);
    g.moveTo(pL.sx, pL.sy).lineTo(pR.sx, pR.sy).stroke({
      color: opts.lineColor,
      width: 1.15 + fade * 0.8,
      alpha: opts.lineAlpha * (0.25 + fade * 0.85),
    });
  }
}

function drawLitSphere3D(
  g: Graphics,
  pos: Vec3,
  radiusWorld: number,
  color: number,
  cam: Camera3D,
  w: number,
  h: number,
  rimColor = 0xffffff,
): void {
  const p = projectPoint3D(pos, cam, w, h);
  if (!p) return;
  const r = radiusWorld * p.scale;
  if (r < 2) return;
  const [cr, cg, cb] = hexToRgb255(color);
  const darkCol = rgb255ToHex(cr * 0.34, cg * 0.36, cb * 0.44);
  const midCol = rgb255ToHex(cr * 0.78, cg * 0.8, cb * 0.84);
  const hiCol = rgb255ToHex(Math.min(255, cr * 1.35 + 45), Math.min(255, cg * 1.35 + 45), Math.min(255, cb * 1.35 + 45));

  // Soft outer glow
  g.circle(p.sx, p.sy, r * 1.35).fill({ color: rimColor, alpha: 0.1 });
  // Base shadow hemisphere
  g.circle(p.sx, p.sy, r).fill(darkCol);
  // Lit core offset toward upper-left key light
  g.circle(p.sx - r * 0.14, p.sy - r * 0.14, r * 0.86).fill(midCol);
  g.circle(p.sx - r * 0.24, p.sy - r * 0.24, r * 0.62).fill(color);
  // Crisp PBR specular catchlight
  g.circle(p.sx - r * 0.34, p.sy - r * 0.36, r * 0.24).fill({ color: hiCol, alpha: 0.88 });
  g.circle(p.sx - r * 0.38, p.sy - r * 0.4, r * 0.1).fill({ color: 0xffffff, alpha: 0.95 });
  // Subtle lower-right bounce rim
  g.circle(p.sx, p.sy, r).stroke({ color: rimColor, width: Math.max(1.2, r * 0.05), alpha: 0.32 });
}

function drawVolumetricLantern3D(
  g: Graphics,
  pos: Vec3,
  color: number,
  cam: Camera3D,
  w: number,
  h: number,
  timeSec: number,
  seed: number,
): void {
  const p = projectPoint3D(pos, cam, w, h);
  if (!p) return;
  const r = 0.22 * p.scale;
  const flick = 0.88 + 0.12 * Math.sin(timeSec * 6.5 + seed * 3.1);
  // Layered volumetric warm light bloom
  g.circle(p.sx, p.sy, r * 6.5 * flick).fill({ color, alpha: 0.065 });
  g.circle(p.sx, p.sy, r * 3.8 * flick).fill({ color, alpha: 0.14 });
  g.circle(p.sx, p.sy, r * 1.9 * flick).fill({ color, alpha: 0.28 });
  g.roundRect(p.sx - r * 0.65, p.sy - r * 0.95, r * 1.3, r * 1.9, r * 0.25)
    .fill(color)
    .stroke({ color: 0x1f1916, width: Math.max(1.5, r * 0.2) });
  g.circle(p.sx, p.sy, r * 0.55).fill({ color: 0xffffff, alpha: 0.92 });
}

function buildSceneCamera3D(input: SceneCamera3DInput, baseY: number, baseZ: number, basePitch: number, fov = 1.15): Camera3D {
  const panX = (input.camX - 0.5) * 4.4;
  const panY = -(input.camY - 0.5) * 2.4;
  const zoomDelta = (input.camZoom - 1) * 3.8;
  const orbitYaw = ((input.orbitYawDeg ?? 0) * Math.PI) / 180 + (input.camX - 0.5) * 0.22;
  const cranePitch = ((input.cranePitchDeg ?? 0) * Math.PI) / 180;
  const dollyZ = input.dollyZ ?? 0;

  return {
    x: panX + Math.sin(orbitYaw) * 2.6,
    y: baseY + panY + Math.max(0, cranePitch) * 2.4,
    z: Math.min(-0.8, baseZ + zoomDelta + dollyZ),
    yaw: orbitYaw,
    pitch: basePitch - cranePitch * 0.45,
    fov,
  };
}

// ============================================================================
// RICH SECONDARY-DETAIL HELPERS FOR 2.5D / 3D STUDIO WORLDS
// ============================================================================

function drawPainterlyCloud(
  g: Graphics,
  cx: number,
  cy: number,
  scaleX: number,
  scaleY: number,
  baseCol: number,
  midCol: number,
  rimCol: number,
  alpha = 0.92,
): void {
  // Unified single-path sculpted cumulus silhouette (zero overlapping Venn-diagram ellipse rings!)
  const drawCumulusSilhouette = (ox: number, oy: number, sx: number, sy: number, col: number, a: number) => {
    g.moveTo(ox - sx * 0.98, oy + sy * 0.34)
      .bezierCurveTo(ox - sx * 1.04, oy - sy * 0.08, ox - sx * 0.68, oy - sy * 0.34, ox - sx * 0.42, oy - sy * 0.24)
      .bezierCurveTo(ox - sx * 0.28, oy - sy * 0.72, ox + sx * 0.24, oy - sy * 0.78, ox + sx * 0.4, oy - sy * 0.28)
      .bezierCurveTo(ox + sx * 0.68, oy - sy * 0.42, ox + sx * 1.02, oy - sy * 0.08, ox + sx * 0.96, oy + sy * 0.34)
      .quadraticCurveTo(ox, oy + sy * 0.46, ox - sx * 0.98, oy + sy * 0.34)
      .closePath()
      .fill({ color: col, alpha: a });
  };
  // 1. Sunlit glowing top rim shifted gently upward
  drawCumulusSilhouette(cx, cy - scaleY * 0.1, scaleX * 1.02, scaleY * 1.02, rimCol, alpha * 0.92);
  // 2. Main painterly cloud body
  drawCumulusSilhouette(cx, cy, scaleX, scaleY * 0.96, midCol, alpha);
  // 3. Soft cool flat-bottom underside shadow plane
  g.moveTo(cx - scaleX * 0.92, cy + scaleY * 0.32)
    .quadraticCurveTo(cx - scaleX * 0.25, cy + scaleY * 0.06, cx + scaleX * 0.32, cy + scaleY * 0.14)
    .quadraticCurveTo(cx + scaleX * 0.72, cy + scaleY * 0.18, cx + scaleX * 0.92, cy + scaleY * 0.32)
    .quadraticCurveTo(cx, cy + scaleY * 0.44, cx - scaleX * 0.92, cy + scaleY * 0.32)
    .closePath()
    .fill({ color: baseCol, alpha: alpha * 0.78 });
}

function draw3DCatenaryWire(
  g: Graphics,
  a: Vec3,
  b: Vec3,
  sag: number,
  cam: Camera3D,
  w: number,
  h: number,
  color: number,
  width = 1.6,
  alpha = 0.72,
): void {
  const segs = 12;
  let prev: ProjectedPt | null = null;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const drop = Math.sin(t * Math.PI) * sag;
    const pt = projectPoint3D(
      {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t - drop,
        z: a.z + (b.z - a.z) * t,
      },
      cam,
      w,
      h,
    );
    if (prev && pt) {
      g.moveTo(prev.sx, prev.sy).lineTo(pt.sx, pt.sy).stroke({ color, width, alpha, cap: "round" });
    }
    prev = pt;
  }
}

function draw3DProjectedRing(
  g: Graphics,
  center: Vec3,
  radius: number,
  tiltX: number,
  tiltZ: number,
  rotY: number,
  cam: Camera3D,
  w: number,
  h: number,
  color: number,
  width = 3,
  alpha = 0.85,
  glow = true,
): void {
  const steps = 44;
  const pts: ProjectedPt[] = [];
  const cx = Math.cos(tiltX);
  const sx = Math.sin(tiltX);
  const cz = Math.cos(tiltZ);
  const sz = Math.sin(tiltZ);
  for (let i = 0; i <= steps; i++) {
    const a = rotY + (i / steps) * Math.PI * 2;
    const lx = Math.cos(a) * radius;
    const lz = Math.sin(a) * radius;
    const y1 = -lz * sx;
    const z1 = lz * cx;
    const x2 = lx * cz - y1 * sz;
    const y2 = lx * sz + y1 * cz;
    const p = projectPoint3D({ x: center.x + x2, y: center.y + y2, z: center.z + z1 }, cam, w, h);
    if (p) pts.push(p);
  }
  if (pts.length < 4) return;
  if (glow) {
    g.moveTo(pts[0]!.sx, pts[0]!.sy);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i]!.sx, pts[i]!.sy);
    g.stroke({ color, width: width * 3.2, alpha: alpha * 0.2, cap: "round" });
  }
  g.moveTo(pts[0]!.sx, pts[0]!.sy);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i]!.sx, pts[i]!.sy);
  g.stroke({ color, width, alpha, cap: "round" });
}

function draw3DFoliageTuft(
  g: Graphics,
  pos: Vec3,
  worldSize: number,
  cam: Camera3D,
  w: number,
  h: number,
  baseCol: number,
  hiCol: number,
  flowerCol?: number,
  timeSec = 0,
  seed = 1,
): void {
  const p = projectPoint3D(pos, cam, w, h);
  if (!p) return;
  const s = worldSize * p.scale;
  if (s < 3) return;
  const sway = Math.sin(timeSec * 1.9 + seed * 2.3) * s * 0.08;
  // Ground AO shadow
  g.ellipse(p.sx, p.sy + s * 0.12, s * 0.95, s * 0.24).fill({ color: 0x050912, alpha: 0.35 });
  // Layered botanical bush lobes (deep base -> mid -> moonlit rim)
  g.circle(p.sx - s * 0.38, p.sy - s * 0.18, s * 0.44).fill(baseCol);
  g.circle(p.sx + s * 0.36, p.sy - s * 0.14, s * 0.4).fill(baseCol);
  g.circle(p.sx + sway, p.sy - s * 0.42, s * 0.5).fill(baseCol);
  g.circle(p.sx - s * 0.12 + sway, p.sy - s * 0.52, s * 0.34).fill({ color: hiCol, alpha: 0.72 });
  g.circle(p.sx + s * 0.24 + sway * 0.6, p.sy - s * 0.28, s * 0.24).fill({ color: hiCol, alpha: 0.5 });
  // Grass blades peeking up
  for (let b = -2; b <= 2; b++) {
    const bx = p.sx + b * s * 0.26;
    g.moveTo(bx, p.sy + s * 0.06)
      .quadraticCurveTo(bx + b * s * 0.08 + sway, p.sy - s * 0.45, bx + b * s * 0.22 + sway * 1.3, p.sy - s * 0.65)
      .stroke({ color: hiCol, width: Math.max(1.5, s * 0.06), cap: "round", alpha: 0.8 });
  }
  if (flowerCol !== undefined) {
    const pulse = 0.78 + 0.22 * Math.sin(timeSec * 3.2 + seed);
    for (const [fx, fy] of [[-0.24, -0.45], [0.18, -0.34], [-0.04, -0.62]] as [number, number][]) {
      g.circle(p.sx + fx * s + sway, p.sy + fy * s, s * 0.16).fill({ color: flowerCol, alpha: 0.22 * pulse });
      g.circle(p.sx + fx * s + sway, p.sy + fy * s, s * 0.075).fill({ color: flowerCol, alpha: 0.95 });
    }
  }
}

function drawNeonSignBillboard3D(
  g: Graphics,
  pos: Vec3,
  worldW: number,
  worldH: number,
  cam: Camera3D,
  w: number,
  h: number,
  neonCol: number,
  timeSec: number,
  seed: number,
): void {
  const p = projectPoint3D(pos, cam, w, h);
  if (!p) return;
  const sw = worldW * p.scale;
  const sh = worldH * p.scale;
  if (sw < 6 || sh < 10) return;
  const flicker = seed % 5 === 0 ? (Math.sin(timeSec * 19 + seed) > -0.75 ? 1 : 0.42) : 0.9 + 0.1 * Math.sin(timeSec * 3.4 + seed);

  // Soft volumetric neon halo bloom
  g.roundRect(p.sx - sw * 0.78, p.sy - sh * 0.62, sw * 1.56, sh * 1.24, sw * 0.35).fill({
    color: neonCol,
    alpha: 0.12 * flicker,
  });
  // Dark metallic housing box + glowing neon border tube
  g.roundRect(p.sx - sw * 0.5, p.sy - sh * 0.5, sw, sh, Math.min(8, sw * 0.18))
    .fill({ color: 0x0b0d18, alpha: 0.92 })
    .stroke({ color: neonCol, width: Math.max(1.8, sw * 0.085), alpha: 0.95 * flicker });
  // Crisp white hot core tube inner line
  g.roundRect(p.sx - sw * 0.44, p.sy - sh * 0.45, sw * 0.88, sh * 0.9, Math.min(6, sw * 0.14)).stroke({
    color: 0xffffff,
    width: Math.max(0.9, sw * 0.032),
    alpha: 0.6 * flicker,
  });
  // Geometric stylized cyberpunk kanji/glyph bars inside sign
  const rows = Math.max(3, Math.min(6, Math.round(sh / Math.max(12, sw * 0.55))));
  const padY = sh * 0.14;
  const stepY = (sh - padY * 2) / rows;
  for (let r = 0; r < rows; r++) {
    const gy = p.sy - sh * 0.5 + padY + (r + 0.5) * stepY;
    const gw = sw * (0.45 + (((seed + r * 13) % 5) / 10));
    g.roundRect(p.sx - gw * 0.5, gy - stepY * 0.18, gw, Math.max(2, stepY * 0.32), 2).fill({
      color: r === 0 ? 0xffffff : neonCol,
      alpha: 0.92 * flicker,
    });
    if ((seed + r) % 2 === 0) {
      g.roundRect(p.sx - gw * 0.1, gy - stepY * 0.34, Math.max(2, sw * 0.12), stepY * 0.68, 1.5).fill({
        color: neonCol,
        alpha: 0.85 * flicker,
      });
    }
  }
}

// ============================================================================
// 1. HD-2D / 2.5D DIORAMA STAGE (`diorama_25d_stage`) — OCTOPATH / ORI CRAFT
// ============================================================================
export function drawDiorama25DStage(
  g: Graphics,
  w: number,
  h: number,
  timeSec: number,
  camIn: SceneCamera3DInput,
): void {
  const cam = buildSceneCamera3D(camIn, 3.0, -9.0, -0.15, 1.18);
  const rng = createSeededRng(2501);
  const parX = (camIn.camX - 0.5) * w * 0.15;

  // 1. Rich twilight-indigo sky with warm amber horizon luminescence
  drawSkyGradient(g, w, h * 0.64, [
    { t: 0, color: 0x070d1f },
    { t: 0.42, color: 0x152548 },
    { t: 0.78, color: 0x333c63 },
    { t: 1, color: 0x87564c },
  ], 36);

  // Starfield + shooting star glint
  for (let i = 0; i < 65; i++) {
    const sx = rng() * w;
    const sy = rng() * h * 0.38;
    const tw = 0.35 + 0.65 * Math.sin(timeSec * (1.2 + rng() * 2.2) + i);
    const sr = 0.8 + rng() * 1.7;
    g.circle(sx, sy, sr).fill({ color: i % 5 === 0 ? 0xbae6fd : 0xfff6d8, alpha: 0.72 * tw });
  }

  // Luminous full moon with silky 12-layer feathered halo (zero ring banding!)
  const moonX = w * 0.76 - parX * 0.12;
  const moonY = h * 0.17;
  const moonR = Math.min(w, h) * 0.078;
  for (let k = 12; k >= 1; k--) {
    const u = k / 12;
    g.circle(moonX, moonY, moonR * (1.02 + u * u * 3.1)).fill({ color: 0xffe4a8, alpha: 0.014 * (1.2 - u * 0.7) });
  }
  g.circle(moonX, moonY, moonR).fill(0xfff5d6);
  g.circle(moonX + moonR * 0.22, moonY - moonR * 0.12, moonR * 0.22).fill({ color: 0xe6d3a3, alpha: 0.42 });
  g.circle(moonX - moonR * 0.26, moonY + moonR * 0.2, moonR * 0.16).fill({ color: 0xe6d3a3, alpha: 0.38 });

  // Painterly moonlit clouds drifting slowly across the twilight sky
  const cloudDrift = Math.sin(timeSec * 0.12) * w * 0.04;
  drawPainterlyCloud(g, w * 0.22 - parX * 0.18 + cloudDrift, h * 0.23, w * 0.2, h * 0.042, 0x182545, 0x2a3b66, 0x7b8db8, 0.58);
  drawPainterlyCloud(g, w * 0.74 - parX * 0.22 - cloudDrift * 0.7, h * 0.28, w * 0.24, h * 0.046, 0x1c284a, 0x354470, 0xd8a88a, 0.54);
  drawPainterlyCloud(g, w * 0.46 - parX * 0.14 + cloudDrift * 0.5, h * 0.35, w * 0.28, h * 0.038, 0x242f54, 0x454a73, 0xe89e78, 0.42);

  // 2. Multi-plane sculpted alpine mountain range with snow-lit ridges + pine valley silhouette
  // Far snowy peaks
  const farPts = [
    -w * 0.15, h * 0.62,
    w * 0.08 - parX * 0.22, h * 0.36,
    w * 0.22 - parX * 0.22, h * 0.46,
    w * 0.39 - parX * 0.22, h * 0.31,
    w * 0.56 - parX * 0.22, h * 0.44,
    w * 0.74 - parX * 0.22, h * 0.29,
    w * 0.92 - parX * 0.22, h * 0.43,
    w * 1.15, h * 0.62,
  ];
  g.poly(farPts).fill(0x16223d);
  // Moonlit ridge highlight facets on mountain peaks
  for (const [pkX, pkY, span] of [[0.39, 0.31, 0.07], [0.74, 0.29, 0.085], [0.08, 0.36, 0.06]] as [number, number, number][]) {
    const px = w * pkX - parX * 0.22;
    const py = h * pkY;
    g.poly([px, py, px + w * span, py + h * 0.1, px + w * span * 0.25, py + h * 0.075]).fill({ color: 0x7c97c4, alpha: 0.26 });
  }
  // Midground forested hills + tiny warm distant village lights
  g.ellipse(w * 0.24 - parX * 0.36, h * 0.58, w * 0.46, h * 0.14).fill(0x131d33);
  g.ellipse(w * 0.8 - parX * 0.38, h * 0.57, w * 0.48, h * 0.15).fill(0x10192b);
  for (let t = 0; t < 26; t++) {
    const tx = (t / 25) * w * 1.1 - w * 0.05 - parX * 0.4;
    const ty = h * (0.48 + ((t * 17) % 7) * 0.009);
    const th = h * (0.04 + ((t * 11) % 4) * 0.01);
    g.poly([tx, ty - th, tx - th * 0.36, ty + th * 0.3, tx + th * 0.36, ty + th * 0.3]).fill(0x0c1424);
  }
  // Warm distant hamlet lights twinkling along the valley ridge
  for (let v = 0; v < 9; v++) {
    const vx = w * (0.14 + v * 0.09) - parX * 0.36;
    const vy = h * (0.49 + (v % 3) * 0.014);
    g.circle(vx, vy, 5).fill({ color: 0xfbbf24, alpha: 0.16 });
    g.circle(vx, vy, 1.8).fill({ color: 0xffeba8, alpha: 0.82 });
  }

  // Soft moonlit valley mist ribbon
  g.rect(0, h * 0.44, w, h * 0.15).fill({ color: 0x7898c8, alpha: 0.11 });

  // 3. Lower reflecting moat / misty courtyard waters below diorama plinth
  drawPerspectiveFloorGrid(g, cam, w, h, {
    floorY: -0.75,
    zMin: 0.6,
    zMax: 24,
    xRange: 14,
    stepX: 1.8,
    stepZ: 1.8,
    baseColor: 0x0a1324,
    horizonColor: 0x1b2944,
    lineColor: 0x38bdf8,
    lineAlpha: 0.14,
    glowPoolColor: 0xfbbf24,
  });

  const light: LightRig3D = {
    keyDir: norm3({ x: -0.5, y: 0.85, z: -0.45 }),
    keyColor: [1.08, 0.88, 0.6],
    fillDir: norm3({ x: 0.72, y: 0.35, z: -0.3 }),
    fillColor: [0.34, 0.62, 0.95],
    ambient: [0.3, 0.35, 0.5],
    fogColor: [24, 34, 58],
    fogDensity: 0.042,
  };

  const faces: Face3D[] = [];

  // Main stepped stone diorama stage plinth with beveled trim + side retaining walls
  addBox3D(faces, 0, -0.78, 4.4, 9.2, 0.78, 6.4, {
    top: 0x45546d,
    front: 0x263145,
    side: 0x1c2536,
    stroke: 0xfbbf24,
    specular: 0.28,
  });
  // Recessed glowing rune inlay slab in center of diorama courtyard
  addBox3D(faces, 0, 0.01, 4.2, 4.4, 0.05, 3.2, {
    top: 0x36445c,
    front: 0x273245,
    side: 0x20293a,
    stroke: 0x38bdf8,
    specular: 0.42,
  });
  // Perspective stone flagstones across diorama deck
  for (let ix = -3; ix <= 3; ix++) {
    for (let iz = 0; iz < 3; iz++) {
      if (Math.abs(ix) <= 1 && iz === 1) continue;
      addBox3D(faces, ix * 1.22, 0.0, 2.2 + iz * 1.8, 1.04, 0.04, 1.5, {
        top: (ix + iz) % 2 === 0 ? 0x4e5f7a : 0x3d4c66,
        front: 0x2a3548,
        side: 0x242e40,
      });
    }
  }

  // Carved low stone parapet wall & wooden balusters along left & right edges
  for (const sx of [-4.25, 4.25]) {
    addBox3D(faces, sx, 0, 4.2, 0.38, 0.62, 5.6, {
      top: 0x64748b,
      front: 0x39465c,
      side: 0x2c374a,
    });
    for (let pIdx = 0; pIdx < 3; pIdx++) {
      addBox3D(faces, sx, 0.62, 2.0 + pIdx * 2.2, 0.48, 0.32, 0.48, {
        top: 0x8fa0b8,
        front: 0x4b5b75,
        side: 0x3b485e,
        stroke: 0xfbbf24,
      });
    }
  }

  // Upper rear sanctuary terrace + central carved stone staircase with side curbs
  addBox3D(faces, 0, 0, 8.9, 11.2, 1.35, 4.6, {
    top: 0x4e5e78,
    front: 0x2b364b,
    side: 0x20293b,
    stroke: 0x94a3b8,
  });
  for (let s = 0; s < 4; s++) {
    addBox3D(faces, 0, s * 0.34, 6.2 + s * 0.42, 3.0, 0.34, 0.62, {
      top: 0x6c7d96,
      front: 0x39465c,
      side: 0x2d374a,
    });
  }
  for (const sx of [-1.72, 1.72]) {
    addBox3D(faces, sx, 0, 6.8, 0.38, 1.35, 2.0, {
      top: 0x7c8ea8,
      front: 0x3f4e66,
      side: 0x303c52,
    });
  }

  // Twin foreground lantern posts & sculpted temple sanctuary pillars + double-tiered Torii/Shrine roof arch
  for (const sx of [-3.35, 3.35]) {
    addColumn3D(faces, sx, 0, 5.8, 0.38, 4.1, 10, 0x62738c, 0x95a5bd, 0x38bdf8);
    // Glowing recessed crystal rune band on each column
    addBox3D(faces, sx, 2.2, 5.4, 0.16, 0.72, 0.14, {
      top: 0x38bdf8,
      front: 0x38bdf8,
      side: 0x38bdf8,
      emissive: 0.95,
    });
    addColumn3D(faces, sx * 1.24, 1.35, 9.5, 0.46, 4.7, 10, 0x4d5d78, 0x7a8ca8);
    // Ornate carved stone lantern pedestal in foreground
    addBox3D(faces, sx * 0.8, 0, 3.3, 0.48, 0.32, 0.48, { top: 0x64748b, front: 0x384559, side: 0x2a3445 });
    addBox3D(faces, sx * 0.8, 0.32, 3.3, 0.28, 1.55, 0.28, { top: 0x475569, front: 0x2c3647, side: 0x222a38 });
    addBox3D(faces, sx * 0.8, 1.87, 3.3, 0.62, 0.18, 0.62, { top: 0x7a8ca8, front: 0x3b485e, side: 0x2c3647, stroke: 0xfbbf24 });
  }
  // Double-eaved shrine lintel + curved pagoda roof beam
  addBox3D(faces, 0, 5.6, 9.5, 10.6, 0.52, 1.2, { top: 0x7b8da8, front: 0x45546e, side: 0x313d52, stroke: 0xfbbf24 });
  addBox3D(faces, 0, 6.18, 9.5, 11.8, 0.42, 1.65, { top: 0x24344f, front: 0x1b273d, side: 0x151e30, stroke: 0x38bdf8 });
  // Central shrine altar & glowing blue monolith crystal on upper terrace
  addBox3D(faces, 0, 1.35, 9.4, 2.2, 0.72, 1.4, { top: 0x64748b, front: 0x3a475e, side: 0x2c364a, stroke: 0xfbbf24 });
  addBox3D(faces, 0, 2.08, 9.4, 0.55, 1.55, 0.55, {
    top: 0x7dd3fc,
    front: 0x38bdf8,
    side: 0x0ea5e9,
    emissive: 0.75,
    specular: 0.9,
  }, timeSec * 0.4);

  renderSortedFaces3D(g, faces, cam, light, w, h);

  // Hanging lantern garland cord draped between rear shrine columns
  draw3DCatenaryWire(g, { x: -4.15, y: 5.55, z: 9.4 }, { x: 4.15, y: 5.55, z: 9.4 }, 0.85, cam, w, h, 0x1e293b, 2.2, 0.85);
  for (let li = -2; li <= 2; li++) {
    const t = (li + 3) / 6;
    const lx = -4.15 + 8.3 * t;
    const ly = 5.55 - Math.sin(t * Math.PI) * 0.85 - 0.18;
    drawVolumetricLantern3D(g, { x: lx, y: ly, z: 9.4 }, 0xffb74d, cam, w, h, timeSec, 20 + li);
  }

  // Hanging emerald ivy vines draping over the front edge of the stone diorama plinth
  for (const vx of [-3.6, -2.4, -0.9, 1.4, 3.1]) {
    const topP = projectPoint3D({ x: vx, y: 0.0, z: 1.2 }, cam, w, h);
    const botP = projectPoint3D({ x: vx + Math.sin(timeSec + vx) * 0.08, y: -0.92, z: 1.2 }, cam, w, h);
    if (topP && botP) {
      g.moveTo(topP.sx, topP.sy)
        .quadraticCurveTo((topP.sx + botP.sx) * 0.5 + 6, (topP.sy + botP.sy) * 0.5, botP.sx, botP.sy)
        .stroke({ color: 0x15803d, width: 3.2, cap: "round", alpha: 0.85 });
      for (let k = 0.25; k <= 0.9; k += 0.28) {
        const lx = topP.sx + (botP.sx - topP.sx) * k;
        const ly = topP.sy + (botP.sy - topP.sy) * k;
        g.ellipse(lx + (k > 0.5 ? 5 : -5), ly, 5.5, 3).fill({ color: 0x4ade80, alpha: 0.82 });
      }
    }
  }

  // Rich botanical foliage tufts, mossy boulders & glowing fantasy flowers framing the diorama
  draw3DFoliageTuft(g, { x: -3.85, y: 0.05, z: 3.8 }, 0.72, cam, w, h, 0x14532d, 0x22c55e, 0xfbbf24, timeSec, 1);
  draw3DFoliageTuft(g, { x: 3.9, y: 0.05, z: 4.1 }, 0.78, cam, w, h, 0x166534, 0x4ade80, 0x38bdf8, timeSec, 2);
  draw3DFoliageTuft(g, { x: -3.2, y: 1.38, z: 8.1 }, 0.82, cam, w, h, 0x14532d, 0x34d399, 0xfde047, timeSec, 3);
  draw3DFoliageTuft(g, { x: 3.3, y: 1.38, z: 8.2 }, 0.8, cam, w, h, 0x14532d, 0x2dd4bf, 0x7dd3fc, timeSec, 4);
  draw3DFoliageTuft(g, { x: -4.2, y: 0.04, z: 2.2 }, 0.55, cam, w, h, 0x166534, 0x4ade80, 0xfbbf24, timeSec, 5);
  draw3DFoliageTuft(g, { x: 4.2, y: 0.04, z: 2.3 }, 0.58, cam, w, h, 0x14532d, 0x34d399, 0x38bdf8, timeSec, 6);

  // Volumetric glowing golden & arcane blue HD-2D lanterns
  drawVolumetricLantern3D(g, { x: -2.68, y: 2.2, z: 3.3 }, 0xfbbf24, cam, w, h, timeSec, 1);
  drawVolumetricLantern3D(g, { x: 2.68, y: 2.2, z: 3.3 }, 0xfbbf24, cam, w, h, timeSec, 2);
  drawVolumetricLantern3D(g, { x: -3.35, y: 4.35, z: 5.8 }, 0x38bdf8, cam, w, h, timeSec, 3);
  drawVolumetricLantern3D(g, { x: 3.35, y: 4.35, z: 5.8 }, 0x38bdf8, cam, w, h, timeSec, 4);

  // Warm diagonal volumetric light rays slanting from upper moon / lanterns
  for (let r = 0; r < 3; r++) {
    const rx = w * (0.28 + r * 0.24) + Math.sin(timeSec * 0.35 + r) * 18;
    g.poly([rx, 0, rx + w * 0.09, 0, rx - w * 0.08, h * 0.78, rx - w * 0.22, h * 0.78]).fill({
      color: r === 1 ? 0xffe4a8 : 0x7dd3fc,
      alpha: 0.042,
    });
  }

  // Drifting golden & cyan HD-2D bokeh fireflies in 3 depth scales
  for (let i = 0; i < 32; i++) {
    const fx = ((rng() * w + Math.sin(timeSec * (0.55 + rng()) + i) * 42) % w + w) % w;
    const fy = h * (0.22 + rng() * 0.66) + Math.cos(timeSec * 0.85 + i * 1.7) * 20;
    const fr = (1.8 + rng() * 4.2) * (Math.min(w, h) / 720);
    const pulse = 0.4 + 0.6 * Math.sin(timeSec * 2.4 + i * 2.1);
    g.circle(fx, fy, fr * 2.8).fill({ color: i % 3 === 0 ? 0x38bdf8 : 0xfbbf24, alpha: 0.14 * pulse });
    g.circle(fx, fy, fr).fill({ color: 0xfff8dc, alpha: 0.82 * pulse });
  }
}

// ============================================================================
// 2. TRUE 3D VOLUMETRIC CINEMA WORLD (`studio_3d_world`) — MONUMENTAL SCI-FI ATRIUM
// ============================================================================
export function drawStudio3DWorld(
  g: Graphics,
  w: number,
  h: number,
  timeSec: number,
  camIn: SceneCamera3DInput,
): void {
  const cam = buildSceneCamera3D(camIn, 2.55, -8.8, -0.09, 1.14);
  const rng = createSeededRng(3309);

  // 1. Deep cosmic-cinematic sky + luminous cyan/amber nebula depth
  drawSkyGradient(g, w, h * 0.62, [
    { t: 0, color: 0x030712 },
    { t: 0.48, color: 0x0a162e },
    { t: 0.85, color: 0x152c54 },
    { t: 1, color: 0x204272 },
  ], 34);

  // Deep atmospheric glow pools behind central vault
  g.ellipse(w * 0.5, h * 0.44, w * 0.52, h * 0.24).fill({ color: 0x38bdf8, alpha: 0.08 });
  g.ellipse(w * 0.72, h * 0.36, w * 0.28, h * 0.16).fill({ color: 0xf97316, alpha: 0.065 });

  // Volumetric studio ceiling spotlight cones + overhead structural vault arches
  for (const [sx, col] of [
    [0.2, 0x38bdf8],
    [0.5, 0x7dd3fc],
    [0.8, 0xf97316],
  ] as [number, number][]) {
    const sway = Math.sin(timeSec * 0.55 + sx * 9) * w * 0.035;
    g.poly([w * sx, 0, w * sx + w * 0.15 + sway, h * 0.76, w * sx - w * 0.15 + sway, h * 0.76]).fill({
      color: col,
      alpha: 0.055,
    });
  }

  // 2. Reflective mirror-obsidian 3D gallery floor
  drawPerspectiveFloorGrid(g, cam, w, h, {
    floorY: 0,
    zMin: 0.5,
    zMax: 32,
    xRange: 18,
    stepX: 1.5,
    stepZ: 1.5,
    baseColor: 0x050a16,
    horizonColor: 0x132648,
    lineColor: 0x38bdf8,
    lineAlpha: 0.2,
    glowPoolColor: 0x38bdf8,
  });

  // Mirrored vertical light reflections on the polished floor for flanking monolith strips
  for (let row = 0; row < 4; row++) {
    const z = 4.6 + row * 4.6;
    for (const side of [-1, 1]) {
      const x = side * (3.7 + row * 0.38);
      const baseP = projectPoint3D({ x, y: 0, z }, cam, w, h);
      const refP = projectPoint3D({ x, y: -3.2, z }, cam, w, h);
      if (baseP && refP) {
        const col = side < 0 ? 0x38bdf8 : 0xf97316;
        g.moveTo(baseP.sx, baseP.sy).lineTo(refP.sx, refP.sy).stroke({
          color: col,
          width: Math.max(4, baseP.scale * 0.18),
          alpha: 0.18,
          cap: "round",
        });
      }
    }
  }

  const light: LightRig3D = {
    keyDir: norm3({ x: -0.5, y: 0.85, z: -0.55 }),
    keyColor: [0.95, 0.98, 1.18],
    fillDir: norm3({ x: 0.75, y: 0.28, z: -0.3 }),
    fillColor: [1.05, 0.54, 0.24],
    ambient: [0.22, 0.28, 0.44],
    fogColor: [14, 30, 60],
    fogDensity: 0.04,
  };

  const faces: Face3D[] = [];

  // Flanking monumental sci-fi cathedral monoliths + structural ribs + overhead vaulting skybridges
  for (let row = 0; row < 4; row++) {
    const z = 4.6 + row * 4.6;
    const mh = 6.2 + (row % 2) * 1.4;
    for (const side of [-1, 1]) {
      const x = side * (4.4 + row * 0.38);
      const accent = side < 0 ? 0x38bdf8 : 0xf97316;
      // Stepped metallic base plinth
      addBox3D(faces, x, 0, z, 1.85, 0.55, 1.85, { top: 0x364d78, front: 0x1a2947, side: 0x121e36, stroke: accent, specular: 0.6 });
      // Main tall column body
      addBox3D(faces, x, 0.55, z, 1.38, mh - 0.55, 1.38, {
        top: 0x456091,
        front: 0x1c2c4d,
        side: 0x14203b,
        stroke: accent,
        specular: 0.62,
      });
      // Horizontal architectural structural ribs along the monolith
      for (let rib = 1; rib <= 3; rib++) {
        addBox3D(faces, x, rib * 1.7, z, 1.56, 0.18, 1.56, {
          top: 0x5d7aa8,
          front: 0x2a3f69,
          side: 0x1e2e4f,
          specular: 0.7,
        });
      }
      // Inner vertical glowing LED fin strip
      addBox3D(faces, x - side * 0.74, 0.7, z, 0.14, mh - 1.2, 0.2, {
        top: accent,
        front: accent,
        side: accent,
        emissive: 0.96,
      });
    }
    // Overhead architectural vault gantry beam spanning across the gallery ceiling
    if (row >= 1) {
      addBox3D(faces, 0, mh + 0.1, z, (4.4 + row * 0.38) * 2 + 1.2, 0.48, 0.72, {
        top: 0x3b5280,
        front: 0x1e2e4f,
        side: 0x142038,
        stroke: row % 2 === 0 ? 0x38bdf8 : 0xf97316,
        specular: 0.55,
      });
    }
  }

  // Distant monumental horizon gateway arch
  addBox3D(faces, -3.2, 0, 21.5, 1.8, 9.2, 1.8, { top: 0x2c426b, front: 0x162440, side: 0x101c33, stroke: 0x38bdf8 });
  addBox3D(faces, 3.2, 0, 21.5, 1.8, 9.2, 1.8, { top: 0x2c426b, front: 0x162440, side: 0x101c33, stroke: 0xf97316 });
  addBox3D(faces, 0, 8.8, 21.5, 9.2, 1.1, 1.8, { top: 0x3b5587, front: 0x1b2d52, side: 0x142240, stroke: 0x7dd3fc });

  // Multi-tiered circular-bevel hero podium platform (with recessed glowing LED cyan rim!)
  addBox3D(faces, 0, 0, 3.9, 6.0, 0.18, 4.4, { top: 0x1e3054, front: 0x101d36, side: 0x0c162b, stroke: 0x38bdf8, specular: 0.72 });
  addBox3D(faces, 0, 0.18, 3.9, 5.1, 0.08, 3.6, { top: 0x38bdf8, front: 0x38bdf8, side: 0x38bdf8, emissive: 0.85 });
  addBox3D(faces, 0, 0.26, 3.9, 4.8, 0.16, 3.3, { top: 0x263c66, front: 0x162542, side: 0x111d36, stroke: 0x7dd3fc, specular: 0.78 });

  // Floating rotating 3D faceted architectural sculptures flanking the stage
  const spin = timeSec * 0.5;
  addBox3D(faces, -2.55, 3.1 + Math.sin(timeSec * 1.25) * 0.28, 9.6, 1.12, 1.12, 1.12, {
    top: 0x7dd3fc,
    front: 0x1d4ed8,
    side: 0x0ea5e9,
    stroke: 0xe0f2fe,
    specular: 0.9,
  }, spin);
  addBox3D(faces, 2.65, 3.3 + Math.cos(timeSec * 1.05) * 0.28, 10.6, 1.0, 1.0, 1.0, {
    top: 0xfdba74,
    front: 0xea580c,
    side: 0xf97316,
    stroke: 0xffedd5,
    specular: 0.9,
  }, -spin * 0.85);

  renderSortedFaces3D(g, faces, cam, light, w, h);

  // Monumental floating 3D holographic gyroscope core behind hero stage!
  const coreCenter: Vec3 = { x: 0, y: 4.5 + Math.sin(timeSec * 0.9) * 0.2, z: 14.5 };
  draw3DProjectedRing(g, coreCenter, 2.75, 0.42, 0.22, timeSec * 0.45, cam, w, h, 0x38bdf8, 2.8, 0.82, true);
  draw3DProjectedRing(g, coreCenter, 2.15, -0.58, 0.48, -timeSec * 0.65, cam, w, h, 0xf97316, 2.4, 0.76, true);
  draw3DProjectedRing(g, coreCenter, 1.5, 0.85, -0.3, timeSec * 0.9, cam, w, h, 0xe0f2fe, 1.8, 0.72, false);
  drawLitSphere3D(g, coreCenter, 0.78, 0x38bdf8, cam, w, h, 0xe0f2fe);

  // Glowing floor holographic projection ring around the hero podium
  draw3DProjectedRing(g, { x: 0, y: 0.04, z: 3.9 }, 3.45, 0, 0, timeSec * 0.3, cam, w, h, 0x38bdf8, 2.2, 0.52, true);

  // Orbiting specular chrome & solar-amber spheres
  const orbAngle = timeSec * 0.55;
  drawLitSphere3D(g, { x: Math.cos(orbAngle) * 3.1, y: 4.8 + Math.sin(timeSec) * 0.3, z: 12.2 + Math.sin(orbAngle) * 1.8 }, 0.56, 0x38bdf8, cam, w, h, 0xbae6fd);
  drawLitSphere3D(g, { x: -Math.cos(orbAngle) * 3.2, y: 2.5 + Math.cos(timeSec * 1.2) * 0.25, z: 11.0 - Math.sin(orbAngle) * 1.6 }, 0.44, 0xf97316, cam, w, h, 0xfed7aa);

  // Fine drifting volumetric light dust motes in 3D space
  for (let i = 0; i < 36; i++) {
    const mx = ((rng() * w + Math.sin(timeSec * 0.6 + i) * 28) % w + w) % w;
    const my = (((rng() * h - timeSec * (8 + (i % 4) * 5)) % h) + h) % h;
    const mr = 1.1 + (i % 3) * 0.9;
    g.circle(mx, my, mr).fill({ color: i % 3 === 0 ? 0xfdba74 : 0xbae6fd, alpha: 0.46 });
  }
}

// ============================================================================
// 3. 2D CHARACTERS IN 3D WORLD — SUNSET ROOFTOP SKYLINE (`hybrid_2d3d_world`)
//    Makoto Shinkai / Spider-Verse Painterly Sunset + Detailed Rooftop Stage
// ============================================================================
export function drawHybrid2D3DWorld(
  g: Graphics,
  w: number,
  h: number,
  timeSec: number,
  camIn: SceneCamera3DInput,
): void {
  const cam = buildSceneCamera3D(camIn, 2.25, -7.8, -0.07, 1.15);
  const rng = createSeededRng(4207);
  const parX = (camIn.camX - 0.5) * w * 0.16;

  // 1. Dramatic Makoto Shinkai / Spider-Verse twilight-violet-magenta-gold sky
  drawSkyGradient(g, w, h * 0.62, [
    { t: 0, color: 0x0b1029 },
    { t: 0.34, color: 0x202354 },
    { t: 0.64, color: 0x623162 },
    { t: 0.86, color: 0xc95b63 },
    { t: 1, color: 0xffa35e },
  ], 38);

  // Early twilight stars peeking near zenith
  for (let i = 0; i < 36; i++) {
    const sx = rng() * w;
    const sy = rng() * h * 0.26;
    const tw = 0.4 + 0.6 * Math.sin(timeSec * 1.8 + i);
    g.circle(sx, sy, 0.9 + rng() * 1.3).fill({ color: 0xfff5dc, alpha: 0.55 * tw });
  }

  // Towering painterly anime sunset cumulonimbus clouds lit in blazing coral & gold!
  const cDrift = Math.sin(timeSec * 0.1) * w * 0.03;
  drawPainterlyCloud(g, w * 0.18 - parX * 0.18 + cDrift, h * 0.25, w * 0.24, h * 0.068, 0x3b2654, 0x7d3b68, 0xffa66b, 0.82);
  drawPainterlyCloud(g, w * 0.82 - parX * 0.2 - cDrift, h * 0.22, w * 0.26, h * 0.074, 0x32224d, 0x733866, 0xffb878, 0.84);
  drawPainterlyCloud(g, w * 0.5 - parX * 0.14 + cDrift * 0.5, h * 0.36, w * 0.34, h * 0.062, 0x5c3061, 0xb85266, 0xffdb99, 0.78);

  // Smooth feathered golden-coral sunset sun disc + soft horizontal anamorphic flare
  const sunX = w * 0.5 - parX * 0.25;
  const sunY = h * 0.48;
  const sunR = Math.min(w, h) * 0.135;
  for (let i = 7; i >= 1; i--) {
    const f = i / 7;
    g.circle(sunX, sunY, sunR * (0.62 + f * 2.2)).fill({
      color: i > 4 ? 0xff7b5c : i > 2 ? 0xffbd70 : 0xfff3cf,
      alpha: 0.035 + (1 - f) * 0.065,
    });
  }
  g.circle(sunX, sunY, sunR * 0.52).fill({ color: 0xfff9e6, alpha: 0.82 });
  g.ellipse(sunX, sunY, w * 0.45, sunR * 0.09).fill({ color: 0xffd08a, alpha: 0.22 });

  // Distant atmospheric silhouette skyscrapers + blinking red aviation spires
  const farSkyline: [number, number, number][] = [
    [0.06, 0.38, 0.08], [0.16, 0.33, 0.07], [0.27, 0.4, 0.09],
    [0.42, 0.34, 0.07], [0.58, 0.32, 0.08], [0.71, 0.37, 0.09],
    [0.85, 0.31, 0.08], [0.95, 0.39, 0.08],
  ];
  for (let i = 0; i < farSkyline.length; i++) {
    const [bxN, topN, bwN] = farSkyline[i]!;
    const bx = bxN * w - parX * 0.32;
    const bw = bwN * w;
    const by = topN * h;
    g.rect(bx - bw * 0.5, by, bw, h * 0.62 - by).fill({ color: 0x2d234a, alpha: 0.72 });
    if (i % 2 === 1) {
      g.moveTo(bx, by).lineTo(bx, by - h * 0.055).stroke({ color: 0x534375, width: 2 });
      const blink = Math.sin(timeSec * 3.5 + i * 2) > 0.2 ? 0.95 : 0.2;
      g.circle(bx, by - h * 0.055, 6).fill({ color: 0xff3b5c, alpha: 0.22 * blink });
      g.circle(bx, by - h * 0.055, 2.2).fill({ color: 0xff5c77, alpha: blink });
    }
  }

  // Tiny distant soaring birds gliding across the sunset sky
  for (let b = 0; b < 5; b++) {
    const bx = ((w * (0.28 + b * 0.11) + timeSec * (14 + b * 2)) % (w * 1.15)) - w * 0.08;
    const by = h * (0.29 + (b % 3) * 0.032) + Math.sin(timeSec * 4 + b * 2) * 4;
    const flap = Math.sin(timeSec * 7 + b * 1.7) * 4;
    g.moveTo(bx - 8, by + flap).quadraticCurveTo(bx - 3, by - 4, bx, by).quadraticCurveTo(bx + 3, by - 4, bx + 8, by + flap).stroke({ color: 0x1a1530, width: 1.8, cap: "round" });
  }

  // 2. Perspective 3D rooftop concrete slab terrace floor
  drawPerspectiveFloorGrid(g, cam, w, h, {
    floorY: 0,
    zMin: 0.5,
    zMax: 16,
    xRange: 14,
    stepX: 1.5,
    stepZ: 1.5,
    baseColor: 0x181f33,
    horizonColor: 0x332f4f,
    lineColor: 0x94a3b8,
    lineAlpha: 0.16,
    glowPoolColor: 0xff8a65,
  });

  // Rainwater puddle on the rooftop reflecting the golden-coral sunset sky!
  const puddleC = projectPoint3D({ x: 0.2, y: 0.01, z: 3.1 }, cam, w, h);
  if (puddleC) {
    g.ellipse(puddleC.sx, puddleC.sy, w * 0.24, h * 0.034).fill({ color: 0xff9a6b, alpha: 0.16 });
    g.ellipse(puddleC.sx + 10, puddleC.sy + 2, w * 0.16, h * 0.02).fill({ color: 0xffe0a3, alpha: 0.18 });
    g.ellipse(puddleC.sx, puddleC.sy, w * 0.24, h * 0.034).stroke({ color: 0xffc796, width: 1.1, alpha: 0.22 });
  }

  const light: LightRig3D = {
    keyDir: norm3({ x: -0.22, y: 0.52, z: 0.86 }),
    keyColor: [1.22, 0.78, 0.54],
    fillDir: norm3({ x: 0.68, y: 0.65, z: -0.58 }),
    fillColor: [0.46, 0.7, 1.08],
    ambient: [0.3, 0.27, 0.44],
    fogColor: [122, 68, 102],
    fogDensity: 0.032,
  };

  const faces: Face3D[] = [];

  // Dense multi-tiered 3D Skyline Skyscrapers with setbacks, rooftop penthouses & glowing billboards
  const towers: [number, number, number, number, number, number, number][] = [
    [-7.6, 15.2, 3.2, 14.2, 3.2, 101, 0x38bdf8],
    [-4.3, 19.0, 2.9, 17.0, 2.9, 202, 0xff5c8a],
    [4.4, 18.2, 3.1, 16.2, 3.1, 303, 0xfbbf24],
    [7.9, 14.5, 3.3, 13.4, 3.3, 404, 0x00e5ff],
    [-1.6, 23.5, 2.6, 12.2, 2.6, 505, 0xff8a65],
    [1.8, 25.0, 2.8, 13.8, 2.8, 606, 0x38bdf8],
  ];
  for (const [tx, tz, tw, th, td, seed, signCol] of towers) {
    // Main tower shaft
    addBox3D(faces, tx, -2.5, tz, tw, th, td, {
      top: 0x3e3e69,
      front: 0x1e2444,
      side: 0x2c294f,
      stroke: 0xff9478,
      specular: 0.34,
      windows: { rows: 11, cols: 4, color: 0xffe4a0, seed, litChance: 0.48 },
    });
    // Rooftop stepped mechanical penthouse + glowing billboard crown
    addBox3D(faces, tx, -2.5 + th, tz, tw * 0.62, 1.35, td * 0.62, {
      top: 0x4b4c7a,
      front: 0x262c50,
      side: 0x32315c,
      stroke: signCol,
    });
    addBox3D(faces, tx, -2.5 + th + 0.3, tz - td * 0.52, tw * 0.72, 0.9, 0.14, {
      top: signCol,
      front: signCol,
      side: signCol,
      emissive: 0.9,
    });
  }

  // Detailed rooftop concrete parapet wall + coping ledge
  addBox3D(faces, 0, 0, 8.6, 14.2, 0.92, 0.62, {
    top: 0x5c6685,
    front: 0x28304a,
    side: 0x1e2438,
    stroke: 0xff9478,
  });
  addBox3D(faces, 0, 0.92, 8.6, 14.4, 0.14, 0.78, {
    top: 0x7682a6,
    front: 0x3e4766,
    side: 0x2d354f,
  });

  // Left rooftop HVAC chiller unit + industrial duct pipe + glowing status light
  addBox3D(faces, -4.2, 0, 6.4, 1.8, 1.45, 1.55, {
    top: 0x5e6d8c,
    front: 0x2d3754,
    side: 0x212940,
    stroke: 0x38bdf8,
  });
  addBox3D(faces, -3.1, 0.4, 6.4, 0.45, 0.45, 1.6, { top: 0x7887a6, front: 0x455270, side: 0x35405c });
  // Right rooftop stairwell shed + raised water tower tank on supports
  addBox3D(faces, 4.4, 0, 6.8, 1.6, 2.0, 1.5, {
    top: 0x5e6d8c,
    front: 0x2d3754,
    side: 0x212940,
    stroke: 0xff5c8a,
  });
  addColumn3D(faces, 4.4, 2.0, 6.8, 0.68, 1.45, 10, 0x4b5a78, 0x6f7fa1, 0xff9478);

  renderSortedFaces3D(g, faces, cam, light, w, h);

  // Metal safety railing fence posts & dual horizontal rails atop the concrete parapet!
  for (let px = -6.0; px <= 6.0; px += 1.5) {
    const pBot = projectPoint3D({ x: px, y: 1.04, z: 8.6 }, cam, w, h);
    const pTop = projectPoint3D({ x: px, y: 2.15, z: 8.6 }, cam, w, h);
    if (pBot && pTop) {
      g.moveTo(pBot.sx, pBot.sy).lineTo(pTop.sx, pTop.sy).stroke({ color: 0x94a3b8, width: 2.4, alpha: 0.78 });
    }
  }
  for (const ry of [1.55, 2.12]) {
    const rL = projectPoint3D({ x: -6.4, y: ry, z: 8.6 }, cam, w, h);
    const rR = projectPoint3D({ x: 6.4, y: ry, z: 8.6 }, cam, w, h);
    if (rL && rR) {
      g.moveTo(rL.sx, rL.sy).lineTo(rR.sx, rR.sy).stroke({ color: 0xffcbb0, width: 2.2, alpha: 0.68 });
    }
  }

  // Swooping catenary power lines crossing the sunset twilight sky!
  draw3DCatenaryWire(g, { x: -7.5, y: 8.4, z: 12.5 }, { x: 7.5, y: 7.8, z: 13.0 }, 1.25, cam, w, h, 0x161426, 1.7, 0.62);
  draw3DCatenaryWire(g, { x: -7.5, y: 7.6, z: 12.5 }, { x: 7.5, y: 7.0, z: 13.0 }, 1.4, cam, w, h, 0x161426, 1.3, 0.52);

  // HVAC spinning fan grille detail on the left rooftop unit
  const fanP = projectPoint3D({ x: -4.2, y: 0.72, z: 5.6 }, cam, w, h);
  if (fanP) {
    const fr = 0.42 * fanP.scale;
    g.circle(fanP.sx, fanP.sy, fr).fill(0x111726).stroke({ color: 0x7685a3, width: 2 });
    for (let b = 0; b < 4; b++) {
      const a = timeSec * 4.5 + (b * Math.PI) / 2;
      g.moveTo(fanP.sx, fanP.sy).lineTo(fanP.sx + Math.cos(a) * fr * 0.85, fanP.sy + Math.sin(a) * fr * 0.85).stroke({ color: 0x475569, width: 3.5, cap: "round" });
    }
  }

  // Warm diagonal sunset light shafts + drifting golden evening embers/petals
  for (let i = -2; i <= 2; i++) {
    const spread = i * 0.16 + Math.sin(timeSec * 0.4 + i) * 0.02;
    g.poly([sunX, sunY, sunX + (spread - 0.055) * w * 1.35, h, sunX + (spread + 0.055) * w * 1.35, h]).fill({
      color: 0xffb870,
      alpha: 0.042,
    });
  }
  for (let i = 0; i < 24; i++) {
    const px = ((rng() * w + timeSec * (22 + (i % 4) * 8)) % w + w) % w;
    const py = h * (0.28 + rng() * 0.62) + Math.sin(timeSec * 2.2 + i) * 16;
    g.ellipse(px, py, 3.8, 1.8).fill({ color: i % 2 === 0 ? 0xffd599 : 0xff8fab, alpha: 0.62 });
  }
}

// ============================================================================
// 4. 3D NEON CYBER-ALLEY WORLD (`hybrid_3d_cyberstreet`) — AKIRA / EDGERUNNERS
// ============================================================================
export function drawHybrid3DCyberStreet(
  g: Graphics,
  w: number,
  h: number,
  timeSec: number,
  camIn: SceneCamera3DInput,
): void {
  const cam = buildSceneCamera3D(camIn, 2.25, -7.2, -0.05, 1.16);
  const rng = createSeededRng(7711);
  const parX = (camIn.camX - 0.5) * w * 0.14;

  // 1. Moody cyber-violet night sky + colossal distant megastructure pyramid + flying traffic trails
  drawSkyGradient(g, w, h * 0.58, [
    { t: 0, color: 0x040611 },
    { t: 0.5, color: 0x10112c },
    { t: 0.85, color: 0x261340 },
    { t: 1, color: 0x3b1852 },
  ], 34);

  // Colossal distant cyberpunk arcology megatower silhouetted in neon haze
  const mx = w * 0.5 - parX * 0.25;
  g.poly([mx - w * 0.26, h * 0.58, mx - w * 0.11, h * 0.16, mx + w * 0.11, h * 0.16, mx + w * 0.26, h * 0.58]).fill({ color: 0x161230, alpha: 0.85 });
  g.moveTo(mx, h * 0.16).lineTo(mx, h * 0.07).stroke({ color: 0x00e5ff, width: 2.2, alpha: 0.65 });
  g.circle(mx, h * 0.07, 8).fill({ color: 0x00e5ff, alpha: 0.22 });
  g.circle(mx, h * 0.07, 2.5).fill(0xffffff);
  // Horizontal glowing structural bands on distant megatower
  for (let b = 0; b < 5; b++) {
    const by = h * (0.22 + b * 0.065);
    const bw = w * (0.11 + b * 0.025);
    g.moveTo(mx - bw, by).lineTo(mx + bw, by).stroke({ color: b % 2 === 0 ? 0x00e5ff : 0xff2a85, width: 1.6, alpha: 0.35 });
  }
  // Distant flying spinner cars gliding across the neon canyon with glowing light trails
  for (let t = 0; t < 4; t++) {
    const dir = t % 2 === 0 ? 1 : -1;
    const tx = (((timeSec * (55 + t * 22) * dir + t * 240) % (w + 180)) + (w + 180)) % (w + 180) - 90;
    const ty = h * (0.2 + t * 0.065);
    const col = dir > 0 ? 0x00e5ff : 0xff2a85;
    g.moveTo(tx - dir * 48, ty).lineTo(tx, ty).stroke({ color: col, width: 2.2, alpha: 0.58, cap: "round" });
    g.circle(tx, ty, 2.4).fill(0xffffff);
  }

  // 2. Wet reflective 3D rain-slick asphalt road + crosswalk stripes + center dashed line
  drawPerspectiveFloorGrid(g, cam, w, h, {
    floorY: 0,
    zMin: 0.5,
    zMax: 30,
    xRange: 8,
    stepX: 1.6,
    stepZ: 1.8,
    baseColor: 0x080a14,
    horizonColor: 0x1f1336,
    lineColor: 0x00e5ff,
    lineAlpha: 0.14,
    glowPoolColor: 0xff2a85,
  });

  // Worn white pedestrian zebra crosswalk bars in foreground perspective
  for (let cw = -2.2; cw <= 2.2; cw += 0.88) {
    const p1 = projectPoint3D({ x: cw - 0.24, y: 0.02, z: 2.2 }, cam, w, h);
    const p2 = projectPoint3D({ x: cw + 0.24, y: 0.02, z: 2.2 }, cam, w, h);
    const p3 = projectPoint3D({ x: cw + 0.24, y: 0.02, z: 3.4 }, cam, w, h);
    const p4 = projectPoint3D({ x: cw - 0.24, y: 0.02, z: 3.4 }, cam, w, h);
    if (p1 && p2 && p3 && p4) {
      g.poly([p1.sx, p1.sy, p2.sx, p2.sy, p3.sx, p3.sy, p4.sx, p4.sy]).fill({ color: 0xcbd5e1, alpha: 0.16 });
    }
  }
  // Glowing yellow center road dashes receding into neon fog
  for (let z = 4.4; z < 24; z += 2.2) {
    const a = projectPoint3D({ x: 0, y: 0.02, z }, cam, w, h);
    const b = projectPoint3D({ x: 0, y: 0.02, z: z + 1.0 }, cam, w, h);
    if (a && b) {
      g.moveTo(a.sx, a.sy).lineTo(b.sx, b.sy).stroke({ color: 0xffd447, width: Math.max(1.5, a.scale * 0.05), alpha: 0.58 });
    }
  }

  const light: LightRig3D = {
    keyDir: norm3({ x: -0.7, y: 0.65, z: -0.3 }),
    keyColor: [0.38, 0.96, 1.2],
    fillDir: norm3({ x: 0.75, y: 0.45, z: -0.35 }),
    fillColor: [1.18, 0.28, 0.68],
    ambient: [0.18, 0.18, 0.32],
    fogColor: [32, 18, 56],
    fogDensity: 0.046,
  };

  const faces: Face3D[] = [];

  // Raised concrete sidewalks on left & right of road
  addBox3D(faces, -3.55, 0, 14, 1.35, 0.22, 26, { top: 0x24283d, front: 0x161929, side: 0x191d30, stroke: 0x00e5ff });
  addBox3D(faces, 3.55, 0, 14, 1.35, 0.22, 26, { top: 0x29213d, front: 0x181429, side: 0x1c1730, stroke: 0xff2a85 });

  for (let i = 0; i < 5; i++) {
    const z = 3.2 + i * 4.4;
    // Left building + street-level warm ramen/tech shopfront + awning + external AC units
    addBox3D(faces, -5.2, 0, z, 3.6, 11.5 + (i % 2) * 2.5, 3.6, {
      top: 0x1d233b,
      front: 0x121628,
      side: 0x191f36,
      stroke: 0x00e5ff,
      windows: { rows: 8, cols: 3, color: i % 2 === 0 ? 0x38bdf8 : 0xffdf78, seed: 800 + i * 17, litChance: 0.5 },
    });
    // Glowing ground-floor shopfront window & slanted canopy awning
    addBox3D(faces, -3.35, 0.25, z, 0.14, 1.7, 2.2, { top: 0xffd447, front: 0xffb84d, side: 0xffb84d, emissive: 0.75 });
    addBox3D(faces, -3.05, 1.95, z, 0.72, 0.22, 2.4, { top: 0x0ea5e9, front: 0x0284c7, side: 0x0369a1, stroke: 0x7dd3fc });
    // External AC unit mounted on upper wall
    addBox3D(faces, -3.22, 4.4 + (i % 2) * 1.1, z + 0.9, 0.42, 0.52, 0.65, { top: 0x475569, front: 0x262e42, side: 0x1e2436 });

    // Right building + warm magenta shopfront + awning + vending machine at sidewalk!
    addBox3D(faces, 5.2, 0, z + 0.8, 3.6, 11.0 + ((i + 1) % 2) * 3.0, 3.6, {
      top: 0x281b3d,
      front: 0x181228,
      side: 0x211834,
      stroke: 0xff2a85,
      windows: { rows: 8, cols: 3, color: i % 2 === 0 ? 0xff5c8a : 0x7dd3fc, seed: 900 + i * 23, litChance: 0.5 },
    });
    addBox3D(faces, 3.35, 0.25, z + 0.8, 0.14, 1.7, 2.2, { top: 0xff5c8a, front: 0xff2a85, side: 0xff2a85, emissive: 0.72 });
    addBox3D(faces, 3.05, 1.95, z + 0.8, 0.72, 0.22, 2.4, { top: 0xdb2777, front: 0xbe185d, side: 0x9d174d, stroke: 0xff85b3 });
    if (i < 2) {
      // Glowing Japanese-style drink vending machine on right sidewalk
      addBox3D(faces, 3.12, 0.22, z - 0.9, 0.55, 1.45, 0.85, { top: 0x38bdf8, front: 0xe0f2fe, side: 0x0284c7, emissive: 0.68 });
    }
  }

  renderSortedFaces3D(g, faces, cam, light, w, h);

  // Overhanging cantilevered detailed NEON BLADE SIGNS with glowing kanji-style glyphs!
  const leftCols = [0x00e5ff, 0xffd447, 0x38ef7d, 0x00e5ff];
  const rightCols = [0xff2a85, 0x00e5ff, 0xff7b54, 0xff2a85];
  for (let i = 0; i < 4; i++) {
    const zL = 4.2 + i * 4.4;
    const zR = 5.0 + i * 4.4;
    drawNeonSignBillboard3D(g, { x: -2.65, y: 3.6 + (i % 2) * 1.2, z: zL }, 0.78, 2.35, cam, w, h, leftCols[i]!, timeSec, 11 + i);
    drawNeonSignBillboard3D(g, { x: 2.65, y: 4.1 + ((i + 1) % 2) * 1.1, z: zR }, 0.78, 2.25, cam, w, h, rightCols[i]!, timeSec, 31 + i);
  }

  // Criss-crossing overhead cyberpunk power cables + hanging red/cyan alley lanterns
  for (let c = 0; c < 4; c++) {
    const cz = 4.8 + c * 4.5;
    draw3DCatenaryWire(g, { x: -3.5, y: 6.4 + (c % 2) * 0.6, z: cz }, { x: 3.5, y: 6.1 + ((c + 1) % 2) * 0.7, z: cz + 1.1 }, 0.75, cam, w, h, 0x0a0c18, 1.9, 0.85);
    draw3DCatenaryWire(g, { x: -3.5, y: 5.8, z: cz + 0.4 }, { x: 3.5, y: 6.7, z: cz - 0.5 }, 0.6, cam, w, h, 0x161b30, 1.3, 0.72);
  }

  // Rising luminous street steam plumes from sidewalk vents
  for (const [sx, sz, col] of [[-2.5, 4.5, 0x00e5ff], [2.4, 7.6, 0xff2a85]] as [number, number, number][]) {
    const sp = projectPoint3D({ x: sx, y: 0.4, z: sz }, cam, w, h);
    if (sp) {
      for (let k = 0; k < 4; k++) {
        const rise = ((timeSec * 0.45 + k * 0.25) % 1);
        const rad = (0.35 + rise * 0.85) * sp.scale;
        g.circle(sp.sx + Math.sin(timeSec * 2 + k) * 12, sp.sy - rise * sp.scale * 2.1, rad).fill({
          color: col,
          alpha: (1 - rise) * 0.085,
        });
      }
    }
  }

  // Rich wet-asphalt specular reflections (shimmering neon pools + puddle ripples)
  const pulse = 0.84 + 0.16 * Math.sin(timeSec * 3.4);
  for (const [rx, col] of [
    [w * 0.2, 0x00e5ff],
    [w * 0.5, 0xffd447],
    [w * 0.8, 0xff2a85],
  ] as [number, number][]) {
    for (let k = 4; k >= 1; k--) {
      const f = k / 4;
      g.ellipse(rx, h * (0.78 + f * 0.055), w * 0.1 * f, h * 0.085 * f).fill({
        color: col,
        alpha: 0.048 * (1.3 - f * 0.55) * pulse,
      });
    }
    for (let s = 0; s < 6; s++) {
      const sy = h * (0.72 + s * 0.044);
      const sw = w * (0.04 + s * 0.018);
      g.roundRect(rx - sw * 0.5 + Math.sin(timeSec * 3 + s) * 3, sy, sw, 2.6, 1.5).fill({
        color: col,
        alpha: (0.32 - s * 0.03) * pulse,
      });
    }
  }

  // Crisp subtle diagonal anime rain streaks catching neon light
  for (let r = 0; r < 38; r++) {
    const rx = ((rng() * w - timeSec * 70) % w + w) % w;
    const ry = ((rng() * h + timeSec * (320 + (r % 4) * 80)) % h + h) % h;
    const rLen = 14 + (r % 4) * 7;
    g.moveTo(rx, ry).lineTo(rx - rLen * 0.18, ry + rLen).stroke({
      color: r % 3 === 0 ? 0x7dd3fc : r % 3 === 1 ? 0xff9ec4 : 0xffffff,
      width: 1.1,
      alpha: 0.24,
      cap: "round",
    });
  }
}

// ============================================================================
// 5. 3D SUNLIT MARBLE SANCTUARY ATRIUM (`hybrid_3d_sanctuary`) — GHIBLI / MONET
// ============================================================================
export function drawHybrid3DSanctuary(
  g: Graphics,
  w: number,
  h: number,
  timeSec: number,
  camIn: SceneCamera3DInput,
): void {
  const cam = buildSceneCamera3D(camIn, 2.35, -8.2, -0.06, 1.15);
  const rng = createSeededRng(5521);
  const parX = (camIn.camX - 0.5) * w * 0.14;

  // 1. Vibrant Ghibli azure-to-warm-gold sunlit sky + towering sculpted cumulus clouds
  drawSkyGradient(g, w, h * 0.62, [
    { t: 0, color: 0x1b4c8c },
    { t: 0.45, color: 0x5292cf },
    { t: 0.82, color: 0xaad3eb },
    { t: 1, color: 0xfae1b1 },
  ], 34);

  const cDrift = Math.sin(timeSec * 0.09) * w * 0.035;
  drawPainterlyCloud(g, w * 0.22 - parX * 0.15 + cDrift, h * 0.24, w * 0.26, h * 0.075, 0x9ab4d6, 0xebf4fc, 0xffffff, 0.94);
  drawPainterlyCloud(g, w * 0.78 - parX * 0.18 - cDrift, h * 0.22, w * 0.28, h * 0.082, 0x95b0d4, 0xf2f7fc, 0xfff8e6, 0.94);
  drawPainterlyCloud(g, w * 0.5 - parX * 0.12 + cDrift * 0.4, h * 0.36, w * 0.34, h * 0.065, 0xb2c2db, 0xfbf4e6, 0xffffff, 0.88);

  // Distant sunlit green Mediterranean hills
  g.ellipse(w * 0.22 - parX * 0.28, h * 0.59, w * 0.44, h * 0.12).fill(0x528278);
  g.ellipse(w * 0.8 - parX * 0.3, h * 0.58, w * 0.46, h * 0.13).fill(0x47736b);

  // 2. Warm marble tile atrium floor + central reflecting water mirror basin!
  drawPerspectiveFloorGrid(g, cam, w, h, {
    floorY: 0,
    zMin: 0.5,
    zMax: 28,
    xRange: 14,
    stepX: 1.8,
    stepZ: 1.8,
    baseColor: 0xd9cbb6,
    horizonColor: 0xf4e3c6,
    lineColor: 0x947b5c,
    lineAlpha: 0.24,
    glowPoolColor: 0xffe4a0,
  });

  // Shallow reflecting sanctuary pool mirroring the azure sky down the center nave
  const p1 = projectPoint3D({ x: -1.9, y: 0.02, z: 3.0 }, cam, w, h);
  const p2 = projectPoint3D({ x: 1.9, y: 0.02, z: 3.0 }, cam, w, h);
  const p3 = projectPoint3D({ x: 1.9, y: 0.02, z: 15.0 }, cam, w, h);
  const p4 = projectPoint3D({ x: -1.9, y: 0.02, z: 15.0 }, cam, w, h);
  if (p1 && p2 && p3 && p4) {
    g.poly([p1.sx, p1.sy, p2.sx, p2.sy, p3.sx, p3.sy, p4.sx, p4.sy])
      .fill({ color: 0x67b4db, alpha: 0.48 })
      .stroke({ color: 0xf8f1e5, width: 2.5, alpha: 0.8 });
    // Gentle sunlit water ripples
    for (let r = 0; r < 5; r++) {
      const rp = projectPoint3D({ x: Math.sin(timeSec + r) * 0.6, y: 0.03, z: 4.5 + r * 2.2 }, cam, w, h);
      if (rp) g.ellipse(rp.sx, rp.sy, rp.scale * 0.7, rp.scale * 0.09).fill({ color: 0xffffff, alpha: 0.32 });
    }
  }

  const light: LightRig3D = {
    keyDir: norm3({ x: -0.45, y: 0.78, z: 0.45 }),
    keyColor: [1.18, 1.0, 0.74],
    fillDir: norm3({ x: 0.7, y: 0.45, z: -0.5 }),
    fillColor: [0.58, 0.78, 1.0],
    ambient: [0.48, 0.46, 0.5],
    fogColor: [244, 224, 192],
    fogDensity: 0.032,
  };

  const faces: Face3D[] = [];
  for (let i = 0; i < 4; i++) {
    const z = 4.2 + i * 4.2;
    addColumn3D(faces, -3.5, 0, z, 0.46, 5.8, 10, 0xf4ece0, 0xe8d8c1, 0x8a7254);
    addColumn3D(faces, 3.5, 0, z, 0.46, 5.8, 10, 0xf4ece0, 0xe8d8c1, 0x8a7254);
  }
  addBox3D(faces, -3.5, 5.8, 10.5, 1.35, 0.68, 14.5, { top: 0xf8f2e8, front: 0xe5d6c0, side: 0xd4c2a8 });
  addBox3D(faces, 3.5, 5.8, 10.5, 1.35, 0.68, 14.5, { top: 0xf8f2e8, front: 0xe5d6c0, side: 0xd4c2a8 });
  addBox3D(faces, 0, 0, 17.5, 4.8, 0.85, 3.2, { top: 0xf7ebd6, front: 0xdcc6a8, side: 0xc4ad8b, stroke: 0xd4a348 });

  renderSortedFaces3D(g, faces, cam, light, w, h);

  // Hanging emerald ivy garlands draped between marble columns + lush floral bushes at bases
  for (let i = 0; i < 3; i++) {
    const z0 = 4.2 + i * 4.2;
    const z1 = z0 + 4.2;
    draw3DCatenaryWire(g, { x: -3.5, y: 5.4, z: z0 }, { x: -3.5, y: 5.4, z: z1 }, 0.85, cam, w, h, 0x2f855a, 4.2, 0.82);
    draw3DCatenaryWire(g, { x: 3.5, y: 5.4, z: z0 }, { x: 3.5, y: 5.4, z: z1 }, 0.85, cam, w, h, 0x2f855a, 4.2, 0.82);
  }
  draw3DFoliageTuft(g, { x: -3.3, y: 0.04, z: 3.6 }, 0.68, cam, w, h, 0x276749, 0x48bb78, 0xfff5e6, timeSec, 1);
  draw3DFoliageTuft(g, { x: 3.3, y: 0.04, z: 3.8 }, 0.72, cam, w, h, 0x276749, 0x68d391, 0xfee2e2, timeSec, 2);

  // Floating golden sunlit altar astrolabe rings
  draw3DProjectedRing(g, { x: 0, y: 2.5, z: 17.2 }, 1.35, 0.35, 0.2, timeSec * 0.5, cam, w, h, 0xf6c968, 2.5, 0.88, true);
  drawLitSphere3D(g, { x: 0, y: 2.5, z: 17.2 }, 0.42, 0xf6c968, cam, w, h, 0xfffbeb);

  // Warm diagonal golden god-ray shafts + swirling sunlit blossom petals
  for (let i = 0; i < 4; i++) {
    const shift = Math.sin(timeSec * 0.45 + i) * w * 0.025;
    const xTop = w * (0.12 + i * 0.22) + shift;
    g.poly([xTop, 0, xTop + w * 0.095, 0, xTop + w * 0.32, h, xTop + w * 0.13, h]).fill({
      color: 0xffe49e,
      alpha: 0.085,
    });
  }
  for (let i = 0; i < 24; i++) {
    const px = ((rng() * w + timeSec * (26 + (i % 4) * 10)) % w + w) % w;
    const py = ((rng() * h + timeSec * (18 + (i % 3) * 8)) % h + h) % h;
    g.ellipse(px, py, 4.2, 2.2).fill({ color: i % 3 === 0 ? 0xffd1dc : 0xffffff, alpha: 0.75 });
  }
}
