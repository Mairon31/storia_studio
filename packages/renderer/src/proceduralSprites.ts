import type { Graphics } from "pixi.js";
import { shadeColor } from "./color.js";
import type { SpriteStyleTreatment } from "./styleEngine.js";

/**
 * Rich, multi-layered, style-aware procedural sprite library (20+ built-in detailed props).
 * Automatically adapts stroke weight, cel shading, 3D speculars, and paper-cutout rims to the active style.
 */
export function drawRichProceduralProp(
  g: Graphics,
  propName: string,
  sizePx: number,
  timeSec: number,
  treatment: SpriteStyleTreatment = "none",
): void {
  g.clear();
  const r = sizePx * 0.44;
  const key = propName.toLowerCase();
  const is3D = treatment === "stylized_3d" || treatment === "diorama_25d";
  const isLineless = treatment === "kurzgesagt";
  const isPaper = treatment === "paper_cutout";
  const inkW = isLineless ? 0 : treatment === "anime_cel" || treatment === "hybrid_2d3d" ? 3.8 : 2.8;
  const inkCol = isPaper ? 0x261f18 : 0x111624;

  // Ground contact shadow only for grounded physical props (skip floating cosmic/science icons)
  const isAerial =
    key.includes("planet") ||
    key.includes("saturn") ||
    key.includes("rocket") ||
    key.includes("portal") ||
    key.includes("robot") ||
    key.includes("drone") ||
    key.includes("atom") ||
    key.includes("dna") ||
    key.includes("airplane") ||
    key.includes("plane") ||
    key.includes("gear") ||
    key.includes("earth") ||
    key.includes("globe") ||
    key.includes("lightbulb") ||
    key.includes("bulb") ||
    key.includes("brain") ||
    key.includes("lightning") ||
    key.includes("bolt");
  if (!isAerial) {
    g.ellipse(0, r * 0.96, r * 0.72, r * 0.16).fill({ color: 0x050814, alpha: is3D ? 0.34 : 0.2 });
  }

  const strokeIf = (col = inkCol, width = inkW) => (width > 0 ? { color: col, width } : undefined);

  // ============================================================================
  // KURZGESAGT / VIDEO-SKILL SIGNATURE EDUCATIONAL ILLUSTRATIONS (8 NEW PROPS)
  // ============================================================================

  if (key.includes("bird") || key.includes("duck") || key.includes("pajaro") || key.includes("pato")) {
    // Iconic Kurzgesagt geometric bird: round 2-tone turquoise body, layered crest & wing feathers, expressive eye, golden diamond beak
    const bob = Math.sin(timeSec * 4.2) * r * 0.04;
    const wingAng = Math.sin(timeSec * 6.5) * 0.16;
    const stepL = Math.sin(timeSec * 4.2) * r * 0.07;
    const stepR = -stepL;
    const blink = (timeSec % 4.2) > 4.06;

    // Soft Kurzgesagt ambient halo
    g.circle(0, bob, r * 1.02).fill({ color: 0x00b8a9, alpha: 0.11 });

    // Sculpted orange geometric legs & 3-toed Kurzgesagt feet
    const lx = -r * 0.17 + stepL * 0.35;
    const rx = r * 0.17 + stepR * 0.35;
    g.roundRect(lx - r * 0.045, r * 0.48 + bob, r * 0.09, r * 0.4 - bob, r * 0.04).fill(0xf59e0b);
    g.poly([lx - r * 0.12, r * 0.89, lx + r * 0.18, r * 0.89, lx + r * 0.08, r * 0.81, lx - r * 0.06, r * 0.81]).fill(0xfbbf24);
    g.roundRect(rx - r * 0.045, r * 0.48 + bob, r * 0.09, r * 0.4 - bob, r * 0.04).fill(0xd97706);
    g.poly([rx - r * 0.12, r * 0.89, rx + r * 0.18, r * 0.89, rx + r * 0.08, r * 0.81, rx - r * 0.06, r * 0.81]).fill(0xf59e0b);

    // Layered geometric tail plumes (deep ocean teal + cyan tip)
    g.poly([-r * 0.42, r * 0.16 + bob, -r * 0.96, -r * 0.04 + bob, -r * 0.84, r * 0.24 + bob, -r * 0.42, r * 0.34 + bob]).fill(0x0d9488);
    g.poly([-r * 0.44, r * 0.26 + bob, -r * 0.88, r * 0.24 + bob, -r * 0.78, r * 0.46 + bob, -r * 0.4, r * 0.44 + bob]).fill(0x0f766e);

    // Crown crest feathers (3 staggered Kurzgesagt rounded plumes with bright highlight tips)
    g.ellipse(-r * 0.21, -r * 0.66 + bob, r * 0.085, r * 0.17).fill(0x55efc4);
    g.ellipse(-r * 0.07, -r * 0.76 + bob, r * 0.115, r * 0.25).fill(0x00b8a9);
    g.ellipse(-r * 0.09, -r * 0.82 + bob, r * 0.055, r * 0.11).fill({ color: 0xa7f3d0, alpha: 0.75 });
    g.ellipse(r * 0.07, -r * 0.69 + bob, r * 0.095, r * 0.19).fill(0x38bdf8);

    // Main round geometric body (vibrant teal + crisp right-side 50/50 shadow crescent)
    g.ellipse(0, r * 0.04 + bob, r * 0.62, r * 0.66).fill(0x00b8a9);
    g.moveTo(r * 0.04, -r * 0.62 + bob)
      .arc(0, r * 0.04 + bob, r * 0.62, -Math.PI * 0.48, Math.PI * 0.52)
      .closePath()
      .fill({ color: 0x0d7c74, alpha: 0.52 });
    // Soft sunlit chest/belly highlight
    g.ellipse(-r * 0.14, r * 0.18 + bob, r * 0.34, r * 0.36).fill({ color: 0x55efc4, alpha: 0.34 });
    g.ellipse(-r * 0.24, -r * 0.34 + bob, r * 0.18, r * 0.11).fill({ color: 0xffffff, alpha: 0.22 });

    // Multi-layered flapping geometric wing (navy base + electric blue feather tips)
    const wy = r * 0.15 + bob + wingAng * r * 0.5;
    g.ellipse(-r * 0.25, wy, r * 0.36, r * 0.23).fill(0x0f3460);
    g.ellipse(-r * 0.29, wy - r * 0.04, r * 0.28, r * 0.14).fill({ color: 0x38bdf8, alpha: 0.82 });
    g.ellipse(-r * 0.33, wy + r * 0.07, r * 0.22, r * 0.09).fill({ color: 0x00b8a9, alpha: 0.72 });

    // Expressive Kurzgesagt eye + dual specular catchlights + warm rose cheek
    if (blink) {
      g.moveTo(r * 0.11, -r * 0.18 + bob)
        .quadraticCurveTo(r * 0.22, -r * 0.11 + bob, r * 0.33, -r * 0.18 + bob)
        .stroke({ color: 0x16213e, width: Math.max(2.5, r * 0.065), cap: "round" });
    } else {
      g.circle(r * 0.22, -r * 0.18 + bob, r * 0.13).fill(0x16213e);
      g.circle(r * 0.175, -r * 0.225 + bob, r * 0.048).fill(0xffffff);
      g.circle(r * 0.265, -r * 0.13 + bob, r * 0.022).fill({ color: 0xffffff, alpha: 0.8 });
    }
    g.ellipse(r * 0.25, r * 0.015 + bob, r * 0.095, r * 0.06).fill({ color: 0xe94560, alpha: 0.52 });

    // Crisp diamond golden beak (upper bright solar yellow + lower warm amber)
    g.poly([r * 0.47, -r * 0.22 + bob, r * 0.94, -r * 0.08 + bob, r * 0.51, -r * 0.015 + bob]).fill(0xf9ed69);
    g.poly([r * 0.51, -r * 0.015 + bob, r * 0.87, -r * 0.06 + bob, r * 0.47, r * 0.09 + bob]).fill(0xf59e0b);
    return;
  }

  if (key.includes("lightbulb") || key.includes("bulb") || key.includes("idea") || key.includes("foco")) {
    // True pear-shaped Kurzgesagt lightbulb silhouette + glowing tungsten coil + machined screw cap
    const pulse = 0.9 + 0.1 * Math.sin(timeSec * 4.5);
    g.circle(0, -r * 0.18, r * 1.18 * pulse).fill({ color: 0xffeaa7, alpha: 0.14 });
    g.circle(0, -r * 0.18, r * 0.82 * pulse).fill({ color: 0xfdcb6e, alpha: 0.22 });

    // Smooth pear-shaped glass bulb path narrowing cleanly into the collar
    g.moveTo(-r * 0.29, r * 0.4)
      .bezierCurveTo(-r * 0.32, r * 0.18, -r * 0.62, r * 0.04, -r * 0.62, -r * 0.26)
      .bezierCurveTo(-r * 0.62, -r * 0.68, -r * 0.34, -r * 0.9, 0, -r * 0.9)
      .bezierCurveTo(r * 0.34, -r * 0.9, r * 0.62, -r * 0.68, r * 0.62, -r * 0.26)
      .bezierCurveTo(r * 0.62, r * 0.04, r * 0.32, r * 0.18, r * 0.29, r * 0.4)
      .closePath()
      .fill(0xfdcb6e);

    // Warm sunlit inner core + right-side glass shading + curved specular reflection
    g.ellipse(-r * 0.08, -r * 0.28, r * 0.44, r * 0.5).fill({ color: 0xffeaa7, alpha: 0.84 });
    g.moveTo(0, -r * 0.9)
      .bezierCurveTo(r * 0.34, -r * 0.9, r * 0.62, -r * 0.68, r * 0.62, -r * 0.26)
      .bezierCurveTo(r * 0.62, r * 0.04, r * 0.32, r * 0.18, r * 0.29, r * 0.4)
      .lineTo(r * 0.06, r * 0.4)
      .bezierCurveTo(r * 0.16, r * 0.12, r * 0.24, -r * 0.56, 0, -r * 0.9)
      .closePath()
      .fill({ color: 0xf59e0b, alpha: 0.34 });
    g.moveTo(-r * 0.36, -r * 0.48)
      .quadraticCurveTo(-r * 0.42, -r * 0.24, -r * 0.32, -r * 0.06)
      .stroke({ color: 0xffffff, width: Math.max(3, r * 0.075), alpha: 0.78, cap: "round" });

    // Glowing tungsten support stems & triple-loop incandescent filament
    const fCol = 0xe17055;
    g.moveTo(-r * 0.14, r * 0.4).lineTo(-r * 0.18, -r * 0.12).stroke({ color: fCol, width: Math.max(2, r * 0.045), cap: "round" });
    g.moveTo(r * 0.14, r * 0.4).lineTo(r * 0.18, -r * 0.12).stroke({ color: fCol, width: Math.max(2, r * 0.045), cap: "round" });
    g.moveTo(-r * 0.18, -r * 0.12)
      .quadraticCurveTo(-r * 0.12, -r * 0.38, -r * 0.06, -r * 0.12)
      .quadraticCurveTo(0, -r * 0.38, r * 0.06, -r * 0.12)
      .quadraticCurveTo(r * 0.12, -r * 0.38, r * 0.18, -r * 0.12)
      .stroke({ color: fCol, width: Math.max(2.6, r * 0.065), cap: "round" });
    g.ellipse(0, -r * 0.22, r * 0.22, r * 0.12).fill({ color: 0xffffff, alpha: 0.45 * pulse });

    // Glass collar + 3-tier metallic screw base + contact tip
    g.roundRect(-r * 0.33, r * 0.38, r * 0.66, r * 0.11, r * 0.05).fill(0x94a3b8);
    g.roundRect(-r * 0.31, r * 0.51, r * 0.62, r * 0.11, r * 0.05).fill(0xcbd5e1);
    g.roundRect(-r * 0.28, r * 0.64, r * 0.56, r * 0.11, r * 0.05).fill(0x94a3b8);
    g.roundRect(-r * 0.23, r * 0.77, r * 0.46, r * 0.1, r * 0.05).fill(0x64748b);
    g.circle(0, r * 0.91, r * 0.1).fill(0x475569);
    return;
  }

  if (key.includes("atom") || key.includes("quantum") || key.includes("atomo")) {
    const orbits = [
      { ang: 0.48, col: 0x4facfe, speed: 2.2 },
      { ang: -0.48, col: 0xe94560, speed: -1.9 },
      { ang: 1.57, col: 0xf9ed69, speed: 2.5 },
    ];
    // Quantum probability cloud aura
    g.circle(0, 0, r * 1.1).fill({ color: 0x4facfe, alpha: 0.08 });
    g.circle(0, 0, r * 0.72).fill({ color: 0x00b8a9, alpha: 0.1 });

    for (let i = 0; i < orbits.length; i++) {
      const o = orbits[i]!;
      const cosA = Math.cos(o.ang);
      const sinA = Math.sin(o.ang);
      const pts: number[] = [];
      for (let s = 0; s <= 48; s++) {
        const th = (s / 48) * Math.PI * 2;
        const lx = Math.cos(th) * r * 0.94;
        const ly = Math.sin(th) * r * 0.35;
        pts.push(lx * cosA - ly * sinA, lx * sinA + ly * cosA);
      }
      g.poly(pts).closePath().stroke({ color: o.col, width: Math.max(2.5, r * 0.058), alpha: 0.74 });

      // Luminous electron trail arc + glowing electron sphere
      const eth = timeSec * o.speed + i * 2.1;
      const trailPts: number[] = [];
      for (let tStep = 0; tStep <= 8; tStep++) {
        const aTrail = eth - (tStep / 8) * 0.85 * Math.sign(o.speed);
        const tx = Math.cos(aTrail) * r * 0.94;
        const ty = Math.sin(aTrail) * r * 0.35;
        trailPts.push(tx * cosA - ty * sinA, tx * sinA + ty * cosA);
      }
      g.moveTo(trailPts[0]!, trailPts[1]!);
      for (let k = 2; k < trailPts.length; k += 2) g.lineTo(trailPts[k]!, trailPts[k + 1]!);
      g.stroke({ color: o.col, width: Math.max(3, r * 0.075), cap: "round", alpha: 0.45 });

      const ex = Math.cos(eth) * r * 0.94;
      const ey = Math.sin(eth) * r * 0.35;
      const rx = ex * cosA - ey * sinA;
      const ry = ex * sinA + ey * cosA;
      g.circle(rx, ry, r * 0.19).fill({ color: o.col, alpha: 0.28 });
      g.circle(rx, ry, r * 0.095).fill(o.col);
      g.circle(rx - r * 0.03, ry - r * 0.03, r * 0.038).fill(0xffffff);
    }

    // Multi-nucleon shaded proton/neutron cluster with specular glints
    g.circle(0, 0, r * 0.32).fill({ color: 0xf9ed69, alpha: 0.22 });
    const nucleons: [number, number, number, number][] = [
      [-r * 0.1, -r * 0.09, r * 0.125, 0xe94560],
      [r * 0.11, -r * 0.08, r * 0.12, 0x4facfe],
      [-r * 0.11, r * 0.08, r * 0.115, 0x00b8a9],
      [r * 0.1, r * 0.09, r * 0.12, 0xf9ed69],
      [0, 0, r * 0.145, 0xff6b8b],
    ];
    for (const [nx, ny, nr, ncol] of nucleons) {
      g.circle(nx, ny, nr).fill(ncol);
      g.circle(nx - nr * 0.32, ny - nr * 0.32, nr * 0.34).fill({ color: 0xffffff, alpha: 0.65 });
    }
    return;
  }

  if (key.includes("dna") || key.includes("helix") || key.includes("gene")) {
    const rungs = 10;
    const strandA: [number, number][] = [];
    const strandB: [number, number][] = [];
    for (let i = 0; i < rungs; i++) {
      const u = i / (rungs - 1);
      const y = (u - 0.5) * r * 1.78;
      const ph = u * Math.PI * 2.2 + timeSec * 2.2;
      const xA = Math.sin(ph) * r * 0.54;
      const xB = -xA;
      const depth = Math.cos(ph);
      strandA.push([xA, y]);
      strandB.push([xB, y]);
      g.moveTo(xA, y).lineTo(xB, y).stroke({
        color: i % 2 === 0 ? 0xf9ed69 : 0x74b9ff,
        width: Math.max(3, r * 0.075),
        cap: "round",
        alpha: 0.65 + 0.3 * Math.abs(depth),
      });
    }
    // Draw intertwined sugar-phosphate backbone ribbons + glowing base nodes
    for (const [pts, col] of [
      [strandA, 0x00b8a9],
      [strandB, 0xe94560],
    ] as [[number, number][], number][]) {
      g.moveTo(pts[0]![0], pts[0]![1]);
      for (let i = 1; i < pts.length; i++) {
        const prev = pts[i - 1]!;
        const curr = pts[i]!;
        g.quadraticCurveTo(prev[0], (prev[1] + curr[1]) * 0.5, curr[0], curr[1]);
      }
      g.stroke({ color: col, width: Math.max(3.5, r * 0.085), cap: "round", alpha: 0.85 });
      for (const [nx, ny] of pts) {
        g.circle(nx, ny, r * 0.1).fill(col);
        g.circle(nx - r * 0.03, ny - r * 0.03, r * 0.035).fill(0xffffff);
      }
    }
    return;
  }

  if (key.includes("airplane") || key === "plane" || key.includes("jet") || key.includes("avion")) {
    // Canonical video-skill aerodynamic plane for 4-force (Lift/Gravity/Thrust/Drag) diagrams
    const bob = Math.sin(timeSec * 2.5) * r * 0.04;
    // Tail vertical stabilizer (#e94560 rose accent)
    g.poly([-r * 0.85, -r * 0.06 + bob, -r * 0.52, -r * 0.06 + bob, -r * 0.72, -r * 0.56 + bob, -r * 0.92, -r * 0.56 + bob]).fill(0xe94560);
    // Main fuselage (rounded capsule with 2-tone belly shading)
    g.roundRect(-r * 0.9, -r * 0.16 + bob, r * 1.72, r * 0.34, r * 0.17).fill(0xf0f4f8);
    g.roundRect(-r * 0.86, r * 0.02 + bob, r * 1.64, r * 0.16, r * 0.08).fill({ color: 0x94a3b8, alpha: 0.45 });
    // Cockpit glass & cabin windows
    g.poly([r * 0.48, -r * 0.13 + bob, r * 0.72, -r * 0.04 + bob, r * 0.48, -r * 0.02 + bob]).fill(0x0f3460);
    for (let i = 0; i < 6; i++) {
      g.circle(-r * 0.42 + i * r * 0.14, -r * 0.04 + bob, r * 0.036).fill(0x4facfe);
    }
    // Swept aerodynamic wing (#00b8a9 teal) + glowing engine pod
    g.poly([-r * 0.18, r * 0.04 + bob, r * 0.24, r * 0.04 + bob, -r * 0.12, r * 0.44 + bob, -r * 0.34, r * 0.44 + bob]).fill(0x00b8a9);
    g.roundRect(-r * 0.06, r * 0.2 + bob, r * 0.32, r * 0.14, r * 0.07).fill(0x16213e);
    g.circle(-r * 0.08, r * 0.27 + bob, r * 0.06).fill({ color: 0x38ef7d, alpha: 0.8 });
    return;
  }

  if (key.includes("gear") || key.includes("cog") || key.includes("engrane")) {
    // Precision-machined Kurzgesagt mechanical gear with spokes, rivets, metallic bevel & secondary mini-pinion
    const rot = timeSec * 0.85;
    const teeth = 10;
    const outerR = r * 0.84;
    const innerR = r * 0.66;
    const pts: number[] = [];
    for (let i = 0; i < teeth * 4; i++) {
      const a = rot + (i / (teeth * 4)) * Math.PI * 2;
      const isPeak = i % 4 === 1 || i % 4 === 2;
      const rad = isPeak ? outerR : innerR;
      pts.push(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    g.poly(pts).closePath().fill(0x4facfe);
    g.circle(0, 0, r * 0.58).fill(0x1e3a8a);
    g.circle(0, 0, r * 0.52).fill(0x74b9ff);
    // 4 structural spokes + dark cutout pockets
    for (let s = 0; s < 4; s++) {
      const sa = rot + (s * Math.PI) / 2 + Math.PI / 4;
      g.circle(Math.cos(sa) * r * 0.34, Math.sin(sa) * r * 0.34, r * 0.11).fill(0x16213e);
    }
    // Center axle hub + golden ring + 4 corner rivets
    g.circle(0, 0, r * 0.24).fill(0x0f3460);
    g.circle(0, 0, r * 0.14).fill(0x1a1a2e);
    g.circle(0, 0, r * 0.22).stroke({ color: 0xf9ed69, width: Math.max(2.5, r * 0.055) });
    for (let rv = 0; rv < 4; rv++) {
      const ra = rot + (rv * Math.PI) / 2;
      g.circle(Math.cos(ra) * r * 0.35, Math.sin(ra) * r * 0.35, r * 0.032).fill(0xffffff);
    }
    return;
  }

  if (key.includes("brain") || key.includes("cerebro") || key.includes("neural")) {
    const pulse = 0.75 + 0.25 * Math.sin(timeSec * 3.5);
    g.circle(0, 0, r * 1.06).fill({ color: 0xe94560, alpha: 0.13 * pulse });
    // Brainstem
    g.roundRect(-r * 0.13, r * 0.34, r * 0.26, r * 0.4, r * 0.11).fill(0xc92a49);
    // Scalloped left hemisphere (brighter warm coral-pink)
    g.circle(-r * 0.24, -r * 0.36, r * 0.29).fill(0xff758f);
    g.circle(-r * 0.46, -r * 0.1, r * 0.29).fill(0xff758f);
    g.circle(-r * 0.36, r * 0.22, r * 0.27).fill(0xff758f);
    g.ellipse(-r * 0.2, -r * 0.04, r * 0.28, r * 0.48).fill(0xff758f);
    // Scalloped right hemisphere (deep Kurzgesagt rose — 50/50 2-tone split)
    g.circle(r * 0.24, -r * 0.36, r * 0.29).fill(0xe94560);
    g.circle(r * 0.46, -r * 0.1, r * 0.29).fill(0xe94560);
    g.circle(r * 0.36, r * 0.22, r * 0.27).fill(0xe94560);
    g.ellipse(r * 0.2, -r * 0.04, r * 0.28, r * 0.48).fill(0xe94560);
    // Central fissure + crisp curved cortical folds (sulci)
    const foldW = Math.max(2.5, r * 0.055);
    g.moveTo(0, -r * 0.56).lineTo(0, r * 0.42).stroke({ color: 0x991b3b, width: foldW, cap: "round", alpha: 0.72 });
    g.moveTo(-r * 0.48, -r * 0.16)
      .quadraticCurveTo(-r * 0.26, -r * 0.26, -r * 0.14, -r * 0.08)
      .stroke({ color: 0xc92a49, width: foldW, cap: "round", alpha: 0.65 });
    g.moveTo(-r * 0.44, r * 0.16)
      .quadraticCurveTo(-r * 0.24, r * 0.04, -r * 0.12, r * 0.22)
      .stroke({ color: 0xc92a49, width: foldW, cap: "round", alpha: 0.65 });
    g.moveTo(r * 0.48, -r * 0.16)
      .quadraticCurveTo(r * 0.26, -r * 0.26, r * 0.14, -r * 0.08)
      .stroke({ color: 0x991b3b, width: foldW, cap: "round", alpha: 0.65 });
    g.moveTo(r * 0.44, r * 0.16)
      .quadraticCurveTo(r * 0.24, r * 0.04, r * 0.12, r * 0.22)
      .stroke({ color: 0x991b3b, width: foldW, cap: "round", alpha: 0.65 });
    // Glowing pulsing synaptic network sparks
    const nodes: [number, number][] = [
      [-r * 0.34, -r * 0.28],
      [-r * 0.24, r * 0.1],
      [r * 0.28, -r * 0.26],
      [r * 0.26, r * 0.14],
    ];
    for (let i = 0; i < nodes.length - 1; i++) {
      g.moveTo(nodes[i]![0], nodes[i]![1])
        .lineTo(nodes[i + 1]![0], nodes[i + 1]![1])
        .stroke({ color: 0xf9ed69, width: 2.2, alpha: 0.65 * pulse });
    }
    for (const [nx, ny] of nodes) {
      g.circle(nx, ny, r * 0.12 * pulse).fill({ color: 0xf9ed69, alpha: 0.28 });
      g.circle(nx, ny, r * 0.068 * pulse).fill(0xf9ed69);
    }
    return;
  }

  if (key.includes("earth") || key.includes("globe") || key.includes("tierra") || key.includes("world")) {
    const rad = r * 0.78;
    // Layered Kurzgesagt atmospheric Fresnel halo
    g.circle(0, 0, rad * 1.28).fill({ color: 0x38bdf8, alpha: 0.12 });
    g.circle(0, 0, rad * 1.12).fill({ color: 0x74b9ff, alpha: 0.22 });
    // Deep ocean sphere + sunlit top-left ocean gradient
    g.circle(0, 0, rad).fill(0x1d4ed8);
    g.circle(-rad * 0.18, -rad * 0.18, rad * 0.78).fill({ color: 0x38bdf8, alpha: 0.68 });
    // Polar ice caps
    g.ellipse(0, -rad * 0.84, rad * 0.36, rad * 0.12).fill({ color: 0xf8fafc, alpha: 0.9 });
    g.ellipse(0, rad * 0.86, rad * 0.3, rad * 0.09).fill({ color: 0xcbd5e1, alpha: 0.75 });
    // Organic multi-peninsula Kurzgesagt continents (#00b894 / #55efc4)
    g.moveTo(-rad * 0.72, -rad * 0.36)
      .bezierCurveTo(-rad * 0.52, -rad * 0.62, -rad * 0.18, -rad * 0.52, -rad * 0.16, -rad * 0.26)
      .bezierCurveTo(-rad * 0.14, -rad * 0.08, -rad * 0.34, -rad * 0.04, -rad * 0.38, rad * 0.08)
      .bezierCurveTo(-rad * 0.42, rad * 0.24, -rad * 0.16, rad * 0.34, -rad * 0.24, rad * 0.58)
      .bezierCurveTo(-rad * 0.32, rad * 0.72, -rad * 0.52, rad * 0.52, -rad * 0.54, rad * 0.24)
      .bezierCurveTo(-rad * 0.56, rad * 0.02, -rad * 0.82, -rad * 0.14, -rad * 0.72, -rad * 0.36)
      .closePath()
      .fill(0x00b894);
    g.moveTo(rad * 0.08, -rad * 0.54)
      .bezierCurveTo(rad * 0.36, -rad * 0.64, rad * 0.68, -rad * 0.44, rad * 0.66, -rad * 0.18)
      .bezierCurveTo(rad * 0.64, rad * 0.02, rad * 0.46, rad * 0.06, rad * 0.48, rad * 0.24)
      .bezierCurveTo(rad * 0.5, rad * 0.44, rad * 0.26, rad * 0.56, rad * 0.16, rad * 0.36)
      .bezierCurveTo(rad * 0.08, rad * 0.18, rad * 0.22, 0.02, rad * 0.12, -rad * 0.14)
      .bezierCurveTo(rad * 0.02, -rad * 0.28, -rad * 0.04, -rad * 0.46, rad * 0.08, -rad * 0.54)
      .closePath()
      .fill(0x00b8a9);
    // Sunlit emerald highlands highlight
    g.ellipse(-rad * 0.38, -rad * 0.32, rad * 0.16, rad * 0.09).fill({ color: 0x55efc4, alpha: 0.7 });
    g.ellipse(rad * 0.32, -rad * 0.3, rad * 0.18, rad * 0.1).fill({ color: 0x55efc4, alpha: 0.55 });
    // Crisp drifting white pill clouds with soft shadow
    const drift = Math.sin(timeSec * 0.8) * rad * 0.09;
    g.roundRect(-rad * 0.5 + drift, -rad * 0.04, rad * 0.54, rad * 0.12, rad * 0.06).fill({ color: 0x0f172a, alpha: 0.18 });
    g.roundRect(-rad * 0.52 + drift, -rad * 0.08, rad * 0.54, rad * 0.12, rad * 0.06).fill({ color: 0xffffff, alpha: 0.92 });
    g.roundRect(rad * 0.04 - drift, rad * 0.24, rad * 0.48, rad * 0.11, rad * 0.055).fill({ color: 0xffffff, alpha: 0.84 });
    // Clean closed-path 2-tone night shadow terminator + glowing city lights
    g.moveTo(rad * 0.16, -rad)
      .arc(0, 0, rad, -Math.PI * 0.44, Math.PI * 0.56)
      .quadraticCurveTo(rad * 0.24, rad * 0.1, rad * 0.16, -rad)
      .closePath()
      .fill({ color: 0x090f24, alpha: 0.46 });
    for (const [cx, cy] of [
      [0.44, -0.22],
      [0.52, -0.14],
      [0.38, 0.26],
      [0.48, 0.34],
    ] as [number, number][]) {
      g.circle(cx * rad, cy * rad, rad * 0.024).fill({ color: 0xf9ed69, alpha: 0.85 });
    }
    return;
  }

  if (key.includes("lantern") || key.includes("lamp") || key.includes("farol")) {
    const flick = 0.88 + 0.12 * Math.sin(timeSec * 6.5);
    // Layered warm volumetric radial glow
    g.circle(0, r * 0.04, r * 1.45 * flick).fill({ color: 0xfbbf24, alpha: 0.11 });
    g.circle(0, r * 0.04, r * 0.96 * flick).fill({ color: 0xfde047, alpha: 0.18 });
    // Wrought-iron top bail ring, finial knob & stepped pagoda hood
    g.circle(0, -r * 0.9, r * 0.14).stroke({ color: 0x334155, width: Math.max(2.5, r * 0.07) });
    g.circle(0, -r * 0.74, r * 0.1).fill(0x475569);
    g.poly([-r * 0.62, -r * 0.44, r * 0.62, -r * 0.44, r * 0.34, -r * 0.72, -r * 0.34, -r * 0.72]).fill(0x1e293b);
    g.poly([-r * 0.56, -r * 0.46, 0, -r * 0.46, -r * 0.05, -r * 0.7, -r * 0.32, -r * 0.7]).fill({ color: 0x475569, alpha: 0.7 });
    g.roundRect(-r * 0.66, -r * 0.48, r * 1.32, r * 0.1, 4).fill(0x334155);
    // Beveled amber-glass lantern chamber + animated 3-layer organic candle flame
    g.poly([-r * 0.46, -r * 0.38, r * 0.46, -r * 0.38, r * 0.38, r * 0.48, -r * 0.38, r * 0.48]).fill(0xf59e0b);
    g.poly([-r * 0.36, -r * 0.32, r * 0.36, -r * 0.32, r * 0.3, r * 0.42, -r * 0.3, r * 0.42]).fill({ color: 0xfef08a, alpha: 0.92 });
    const fSway = Math.sin(timeSec * 9.5) * r * 0.05;
    g.moveTo(0, r * 0.28).bezierCurveTo(-r * 0.22, r * 0.14, -r * 0.16, -r * 0.14, fSway, -r * 0.28 * flick)
      .bezierCurveTo(r * 0.16, -r * 0.14, r * 0.22, r * 0.14, 0, r * 0.28).closePath().fill(0xf97316);
    g.ellipse(fSway * 0.5, r * 0.05, r * 0.1, r * 0.18 * flick).fill(0xffffff);
    // Glass diagonal sheen + wrought-iron cage ribs & carved stepped base
    g.moveTo(-r * 0.28, -r * 0.28).lineTo(-r * 0.18, r * 0.32).stroke({ color: 0xffffff, width: Math.max(2, r * 0.05), alpha: 0.45, cap: "round" });
    g.moveTo(-r * 0.14, -r * 0.38).lineTo(-r * 0.12, r * 0.48).stroke({ color: 0x1e293b, width: Math.max(2, r * 0.055) });
    g.moveTo(r * 0.14, -r * 0.38).lineTo(r * 0.12, r * 0.48).stroke({ color: 0x1e293b, width: Math.max(2, r * 0.055) });
    g.roundRect(-r * 0.54, r * 0.46, r * 1.08, r * 0.14, 4).fill(0x334155);
    g.roundRect(-r * 0.44, r * 0.6, r * 0.88, r * 0.14, 4).fill(0x1e293b);
    return;
  }

  if (key.includes("rocket") || key.includes("cohete") || key.includes("ship")) {
    // Studio Multi-Stage Aerospace Illustration (beveled hull panels, rivets, cooling nozzle, layered plasma plume)
    const thrust = 0.84 + 0.16 * Math.sin(timeSec * 24);
    // Layered plasma exhaust plume + glowing sparks
    g.ellipse(0, r * 0.85, r * 0.42, r * 0.55 * thrust).fill({ color: 0xf97316, alpha: 0.2 });
    g.poly([-r * 0.24, r * 0.62, r * 0.24, r * 0.62, 0, r * (1.28 * thrust)]).fill(0xf97316);
    g.poly([-r * 0.16, r * 0.62, r * 0.16, r * 0.62, 0, r * (1.06 * thrust)]).fill(0xfacc15);
    g.poly([-r * 0.08, r * 0.62, r * 0.08, r * 0.62, 0, r * (0.86 * thrust)]).fill(0xffffff);
    // Swept aerodynamic side fins (with beveled light/shadow face!)
    g.poly([-r * 0.34, r * 0.05, -r * 0.78, r * 0.64, -r * 0.68, r * 0.74, -r * 0.26, r * 0.54]).fill(0xe11d48);
    g.poly([-r * 0.34, r * 0.05, -r * 0.78, r * 0.64, -r * 0.52, r * 0.58, -r * 0.3, r * 0.35]).fill({ color: 0xff6b8b, alpha: 0.55 });
    g.poly([r * 0.34, r * 0.05, r * 0.78, r * 0.64, r * 0.68, r * 0.74, r * 0.26, r * 0.54]).fill(0xbe123c);
    // Mechanical engine bell nozzle with cooling rings
    g.poly([-r * 0.22, r * 0.48, r * 0.22, r * 0.48, r * 0.3, r * 0.68, -r * 0.3, r * 0.68]).fill(0x334155);
    g.rect(-r * 0.26, r * 0.55, r * 0.52, r * 0.04).fill(0x64748b);
    // Aerodynamic sculpted fuselage (lit left panel, silver core, deep cool right shadow + specular stripe)
    g.moveTo(0, -r * 0.98)
      .bezierCurveTo(r * 0.48, -r * 0.58, r * 0.46, r * 0.24, r * 0.28, r * 0.54)
      .lineTo(-r * 0.28, r * 0.54)
      .bezierCurveTo(-r * 0.46, r * 0.24, -r * 0.48, -r * 0.58, 0, -r * 0.98)
      .closePath()
      .fill(0xe2e8f0);
    // Right curved shadow volume
    g.moveTo(0, -r * 0.98)
      .bezierCurveTo(r * 0.48, -r * 0.58, r * 0.46, r * 0.24, r * 0.28, r * 0.54)
      .lineTo(r * 0.04, r * 0.54)
      .bezierCurveTo(r * 0.16, r * 0.15, r * 0.18, -r * 0.52, 0, -r * 0.98)
      .closePath()
      .fill({ color: 0x64748b, alpha: 0.48 });
    // Crisp specular highlight ribbon on left flank
    g.moveTo(-r * 0.18, -r * 0.42).quadraticCurveTo(-r * 0.26, r * 0.04, -r * 0.18, r * 0.42).stroke({ color: 0xffffff, width: Math.max(3, r * 0.08), alpha: 0.68, cap: "round" });
    // Sculpted crimson nose cone + gold separator band + hull panel seams
    g.moveTo(0, -r * 0.98)
      .bezierCurveTo(r * 0.28, -r * 0.72, r * 0.34, -r * 0.54, r * 0.36, -r * 0.46)
      .quadraticCurveTo(0, -r * 0.38, -r * 0.36, -r * 0.46)
      .bezierCurveTo(-r * 0.34, -r * 0.54, -r * 0.28, -r * 0.72, 0, -r * 0.98)
      .closePath()
      .fill(0xe11d48);
    g.moveTo(-r * 0.36, -r * 0.46).quadraticCurveTo(0, -r * 0.38, r * 0.36, -r * 0.46).stroke({ color: 0xfbbf24, width: Math.max(2.5, r * 0.06) });
    g.moveTo(-r * 0.34, r * 0.28).quadraticCurveTo(0, r * 0.34, r * 0.34, r * 0.28).stroke({ color: 0x475569, width: 1.8, alpha: 0.65 });
    // Recessed metallic porthole window with rivets & multi-layer glass gleam
    g.circle(0, -r * 0.08, r * 0.25).fill(0x334155);
    g.circle(0, -r * 0.08, r * 0.2).fill(0x0ea5e9);
    g.circle(-r * 0.04, -r * 0.12, r * 0.14).fill(0x38bdf8);
    g.ellipse(-r * 0.07, -r * 0.16, r * 0.075, r * 0.045).fill({ color: 0xffffff, alpha: 0.92 });
    // Center dorsal stabilizer fin
    g.poly([-r * 0.05, r * 0.26, r * 0.05, r * 0.26, r * 0.04, r * 0.64, -r * 0.04, r * 0.64]).fill(0xbe123c);
    return;
  }

  if (key.includes("planet") || key.includes("saturn") || key.includes("orb")) {
    // Studio Gas-Giant Illustration (atmospheric Fresnel halo, curved cloud bands, storm spot, multi-band rings & orbiting moon)
    const rad = r * 0.66;
    // Outer atmospheric Fresnel bloom
    g.circle(0, 0, rad * 1.42).fill({ color: 0x38bdf8, alpha: 0.12 });
    // Multi-band back ring halves (gold + translucent ice dust)
    g.ellipse(0, 0, r * 1.28, r * 0.34).stroke({ color: 0xf59e0b, width: r * 0.11, alpha: 0.58 });
    g.ellipse(0, 0, r * 1.06, r * 0.27).stroke({ color: 0xfef08a, width: r * 0.07, alpha: 0.65 });
    // Planet base sphere + banded gas-giant clouds
    g.circle(0, 0, rad).fill(0x2563eb);
    g.circle(-rad * 0.18, -rad * 0.18, rad * 0.78).fill({ color: 0x3b82f6, alpha: 0.85 });
    g.ellipse(0, -rad * 0.34, rad * 0.82, rad * 0.14).fill({ color: 0x7dd3fc, alpha: 0.45 });
    g.ellipse(-rad * 0.06, -rad * 0.04, rad * 0.92, rad * 0.16).fill({ color: 0x38bdf8, alpha: 0.38 });
    g.ellipse(rad * 0.05, rad * 0.28, rad * 0.78, rad * 0.14).fill({ color: 0x1d4ed8, alpha: 0.55 });
    // Signature swirling cyclone storm oval
    g.ellipse(-rad * 0.22, rad * 0.16, rad * 0.22, rad * 0.12).fill({ color: 0xf97316, alpha: 0.72 });
    g.ellipse(-rad * 0.24, rad * 0.14, rad * 0.11, rad * 0.06).fill({ color: 0xffedd5, alpha: 0.65 });
    // Crisp closed-path night shadow terminator + specular rim crescent
    g.moveTo(rad * 0.15, -rad)
      .arc(0, 0, rad, -Math.PI * 0.44, Math.PI * 0.56)
      .quadraticCurveTo(rad * 0.26, rad * 0.08, rad * 0.15, -rad)
      .closePath()
      .fill({ color: 0x09132e, alpha: 0.56 });
    g.circle(-rad * 0.32, -rad * 0.34, rad * 0.18).fill({ color: 0xffffff, alpha: 0.36 });
    g.circle(0, 0, rad).stroke({ color: 0x7dd3fc, width: Math.max(1.5, r * 0.03), alpha: 0.48 });
    // Front luminous multi-band ring arcs sweeping cleanly across the planet
    g.moveTo(-r * 1.25, r * 0.05).quadraticCurveTo(0, r * 0.46, r * 1.25, r * 0.05).stroke({ color: 0xfbbf24, width: r * 0.11, cap: "round" });
    g.moveTo(-r * 1.04, r * 0.04).quadraticCurveTo(0, r * 0.35, r * 1.04, r * 0.04).stroke({ color: 0xfff7c2, width: r * 0.05, cap: "round", alpha: 0.9 });
    // Tiny orbiting satellite moon
    const ma = timeSec * 1.1;
    const mx = Math.cos(ma) * r * 1.05;
    const my = -r * 0.58 + Math.sin(ma) * r * 0.18;
    g.circle(mx, my, r * 0.12).fill(0xe2e8f0);
    g.circle(mx + r * 0.03, my + r * 0.02, r * 0.09).fill({ color: 0x64748b, alpha: 0.45 });
    return;
  }

  if (key.includes("laptop") || key.includes("computer") || key.includes("screen")) {
    // Screen housing
    g.roundRect(-r * 0.82, -r * 0.66, r * 1.64, r * 1.06, r * 0.12).fill(0x1e293b);
    g.roundRect(-r * 0.72, -r * 0.56, r * 1.44, r * 0.86, r * 0.06).fill(0x0b1120);
    // Live code / telemetry bars on screen
    const pulse = 0.65 + 0.35 * Math.sin(timeSec * 4);
    g.roundRect(-r * 0.58, -r * 0.42, r * 0.62, r * 0.11, 3).fill({ color: 0xccff00, alpha: 0.9 });
    g.roundRect(-r * 0.58, -r * 0.22, r * 0.98, r * 0.1, 3).fill({ color: 0x38bdf8, alpha: 0.78 * pulse });
    g.roundRect(-r * 0.58, -r * 0.04, r * 0.78, r * 0.1, 3).fill({ color: 0xff5c8a, alpha: 0.8 });
    g.roundRect(-r * 0.58, r * 0.12, r * 0.45, r * 0.09, 3).fill({ color: 0x94a3b8, alpha: 0.6 });
    // Base keyboard deck
    g.poly([-r * 0.96, r * 0.42, r * 0.96, r * 0.42, r * 1.08, r * 0.64, -r * 1.08, r * 0.64]).fill(0x475569);
    g.rect(-r * 0.24, r * 0.46, r * 0.48, r * 0.07).fill(0x94a3b8);
    if (inkW > 0) g.roundRect(-r * 0.82, -r * 0.66, r * 1.64, r * 1.06, r * 0.12).stroke(strokeIf()!);
    return;
  }

  if (key.includes("tree") || key.includes("pine") || key.includes("arbol")) {
    // Rich Painterly HD-2D / Ghibli Multi-Layer Tree (flared roots, gnarled bark, visible branches, 9 foliage tiers, golden rim-light & drifting leaves!)
    const sway = Math.sin(timeSec * 1.7) * r * 0.035;
    // Deep forest back-canopy shadow volume
    g.circle(-r * 0.42 + sway * 0.5, -r * 0.08, r * 0.42).fill(0x0d4229);
    g.circle(r * 0.44 + sway * 0.5, -r * 0.04, r * 0.4).fill(0x0d4229);
    g.circle(sway * 0.6, -r * 0.42, r * 0.56).fill(0x0f5132);
    // Sculpted flared root base & curved bark trunk + forked upper branches
    g.moveTo(-r * 0.34, r * 0.88)
      .quadraticCurveTo(-r * 0.18, r * 0.54, -r * 0.15, r * 0.04)
      .lineTo(-r * 0.34, -r * 0.18)
      .lineTo(-r * 0.22, -r * 0.22)
      .lineTo(-r * 0.05, -r * 0.02)
      .lineTo(r * 0.06, -r * 0.04)
      .lineTo(r * 0.26, -r * 0.2)
      .lineTo(r * 0.34, -r * 0.14)
      .lineTo(r * 0.16, r * 0.08)
      .quadraticCurveTo(r * 0.18, r * 0.54, r * 0.36, r * 0.88)
      .quadraticCurveTo(0, r * 0.94, -r * 0.34, r * 0.88)
      .closePath()
      .fill(0x6b4226);
    // Bark side shading + warm lit bark groove lines + mossy root tuft
    g.moveTo(0, r * 0.04).quadraticCurveTo(r * 0.12, r * 0.48, r * 0.34, r * 0.88).lineTo(r * 0.02, r * 0.92).closePath().fill({ color: 0x3b2213, alpha: 0.62 });
    g.moveTo(-r * 0.08, r * 0.16).quadraticCurveTo(-r * 0.12, r * 0.48, -r * 0.16, r * 0.78).stroke({ color: 0x9c6644, width: Math.max(2, r * 0.04), alpha: 0.65, cap: "round" });
    g.ellipse(-r * 0.22, r * 0.84, r * 0.18, r * 0.09).fill(0x16a34a);
    g.ellipse(r * 0.2, r * 0.86, r * 0.15, r * 0.08).fill(0x15803d);

    // Rich 3-value painterly foliage clusters (mid emerald -> sunlit mint -> golden key rim highlights)
    const midClusters: [number, number, number, number][] = [
      [-r * 0.48 + sway * 0.7, -r * 0.14, r * 0.36, 0x15803d],
      [r * 0.46 + sway * 0.7, -r * 0.1, r * 0.35, 0x166534],
      [-r * 0.24 + sway * 0.85, -r * 0.46, r * 0.42, 0x16a34a],
      [r * 0.26 + sway * 0.85, -r * 0.42, r * 0.4, 0x15803d],
      [sway, -r * 0.62, r * 0.38, 0x22c55e],
      [-r * 0.1 + sway * 0.75, -r * 0.22, r * 0.38, 0x16a34a],
    ];
    for (const [cx, cy, rad, col] of midClusters) {
      g.circle(cx, cy, rad).fill(col);
      // Warm dappled upper-left sunlight lobe on every leaf cluster
      g.ellipse(cx - rad * 0.26, cy - rad * 0.28, rad * 0.56, rad * 0.38).fill({ color: 0x4ade80, alpha: 0.52 });
      g.ellipse(cx - rad * 0.34, cy - rad * 0.36, rad * 0.28, rad * 0.18).fill({ color: 0xbef264, alpha: 0.58 });
    }
    // Delicate glowing blossom specks & floating leaf particles around canopy
    for (const [lx, ly, col] of [
      [-0.52, -0.35, 0xfef08a],
      [-0.18, -0.74, 0xd9f99d],
      [0.24, -0.58, 0xfef08a],
      [0.44, -0.22, 0x86efac],
    ] as [number, number, number][]) {
      const fY = Math.sin(timeSec * 2.4 + lx * 8) * r * 0.04;
      g.ellipse(lx * r + sway, ly * r + fY, r * 0.065, r * 0.036).fill({ color: col, alpha: 0.88 });
    }
    return;
  }

  if (key.includes("crystal") || key.includes("gem") || key.includes("jade")) {
    // AAA Multi-Shard Arcane Crystal Cluster (rocky mossy base + 3 beveled crystal shards + internal refraction + orbiting runes/sparks!)
    const pulse = 0.78 + 0.22 * Math.sin(timeSec * 3.4);
    const mainCol = key.includes("jade") ? 0x10b981 : 0x38bdf8;
    const brightCol = key.includes("jade") ? 0xa7f3d0 : 0xe0f2fe;
    const deepCol = key.includes("jade") ? 0x065f46 : 0x0369a1;
    // Layered arcane radial aura
    g.circle(0, -r * 0.08, r * 1.32 * pulse).fill({ color: mainCol, alpha: 0.13 });
    g.circle(0, -r * 0.08, r * 0.88 * pulse).fill({ color: brightCol, alpha: 0.16 });

    // Left angled satellite crystal shard
    g.poly([-r * 0.68, -r * 0.34, -r * 0.32, -r * 0.14, -r * 0.18, r * 0.62, -r * 0.5, r * 0.58, -r * 0.72, r * 0.02]).fill(deepCol);
    g.poly([-r * 0.68, -r * 0.34, -r * 0.48, -r * 0.05, -r * 0.5, r * 0.58, -r * 0.72, r * 0.02]).fill({ color: mainCol, alpha: 0.85 });
    // Right angled satellite crystal shard
    g.poly([r * 0.72, -r * 0.22, r * 0.76, r * 0.14, r * 0.48, r * 0.6, r * 0.2, r * 0.58, r * 0.36, -r * 0.06]).fill(deepCol);
    g.poly([r * 0.72, -r * 0.22, r * 0.46, r * 0.05, r * 0.2, r * 0.58, r * 0.36, -r * 0.06]).fill({ color: mainCol, alpha: 0.8 });

    // Hero center multi-faceted crystal prism (5 distinct light/refraction planes!)
    g.poly([0, -r * 0.98, r * 0.46, -r * 0.28, r * 0.34, r * 0.68, -r * 0.34, r * 0.68, -r * 0.46, -r * 0.28]).fill(mainCol);
    // Upper-left bright specular bevel
    g.poly([0, -r * 0.98, -r * 0.46, -r * 0.28, -r * 0.06, -r * 0.14]).fill({ color: brightCol, alpha: 0.92 });
    // Lower-left luminous core refraction plane
    g.poly([-r * 0.46, -r * 0.28, -r * 0.06, -r * 0.14, -r * 0.12, r * 0.68, -r * 0.34, r * 0.68]).fill({ color: shadeColor(mainCol, 1.25), alpha: 0.75 });
    // Right deep sapphire shadow plane
    g.poly([0, -r * 0.98, r * 0.46, -r * 0.28, r * 0.34, r * 0.68, -r * 0.06, -r * 0.14]).fill({ color: deepCol, alpha: 0.72 });
    // Crisp white internal prism ridge edges
    g.moveTo(0, -r * 0.98).lineTo(-r * 0.06, -r * 0.14).lineTo(-r * 0.12, r * 0.68).stroke({ color: 0xffffff, width: 2.2, alpha: 0.78 });
    g.moveTo(-r * 0.46, -r * 0.28).lineTo(-r * 0.06, -r * 0.14).lineTo(r * 0.46, -r * 0.28).stroke({ color: brightCol, width: 1.8, alpha: 0.72 });
    // Sculpted mossy stone base cradle
    g.poly([-r * 0.68, r * 0.78, -r * 0.56, r * 0.48, -r * 0.18, r * 0.56, r * 0.22, r * 0.5, r * 0.62, r * 0.52, r * 0.72, r * 0.8]).fill(0x334155);
    g.poly([-r * 0.64, r * 0.78, -r * 0.52, r * 0.52, 0, r * 0.62, -r * 0.1, r * 0.8]).fill({ color: 0x475569, alpha: 0.85 });
    // Crisp 4-point specular glint star + orbiting arcane motes
    g.poly([-r * 0.14, -r * 0.64, -r * 0.1, -r * 0.54, 0, -r * 0.5, -r * 0.1, -r * 0.46, -r * 0.14, -r * 0.36, -r * 0.18, -r * 0.46, -r * 0.28, -r * 0.5, -r * 0.18, -r * 0.54]).fill(0xffffff);
    for (let s = 0; s < 3; s++) {
      const sa = timeSec * 1.8 + s * 2.1;
      g.circle(Math.cos(sa) * r * 0.78, -r * 0.15 + Math.sin(sa * 1.3) * r * 0.48, r * 0.055).fill({ color: brightCol, alpha: 0.85 });
    }
    return;
  }

  if (key.includes("coin") || key.includes("gold") || key.includes("money")) {
    for (let i = 2; i >= 0; i--) {
      const y = r * 0.42 - i * r * 0.32;
      g.ellipse(0, y + r * 0.1, r * 0.68, r * 0.24).fill(0xb45309);
      g.ellipse(0, y, r * 0.68, r * 0.24).fill(0xfbbf24);
      g.ellipse(0, y, r * 0.5, r * 0.16).stroke({ color: 0xfef08a, width: 2 });
    }
    return;
  }

  if (key.includes("trophy") || key.includes("cup") || key.includes("award")) {
    g.roundRect(-r * 0.45, r * 0.56, r * 0.9, r * 0.26, 6).fill(0x27201a);
    g.rect(-r * 0.14, r * 0.18, r * 0.28, r * 0.42).fill(0xd97706);
    g.circle(-r * 0.56, -r * 0.24, r * 0.26).stroke({ color: 0xfbbf24, width: r * 0.12 });
    g.circle(r * 0.56, -r * 0.24, r * 0.26).stroke({ color: 0xfbbf24, width: r * 0.12 });
    g.poly([-r * 0.54, -r * 0.72, r * 0.54, -r * 0.72, r * 0.34, r * 0.22, -r * 0.34, r * 0.22]).fill(0xfbbf24);
    g.poly([-r * 0.32, -r * 0.66, -r * 0.08, -r * 0.66, -r * 0.16, r * 0.1, -r * 0.28, r * 0.1]).fill({ color: 0xfffbeb, alpha: 0.55 });
    return;
  }

  if (key.includes("lightning") || key.includes("bolt") || key.includes("rayo")) {
    // High-voltage Kurzgesagt energy bolt: radial plasma aura + 50/50 bevel split + white-hot core + sparks
    const pulse = 0.88 + 0.12 * Math.sin(timeSec * 12);
    g.circle(0, 0, r * 0.92 * pulse).fill({ color: 0xf9ed69, alpha: 0.14 });
    const pts = [r * 0.16, -r * 0.96, -r * 0.48, r * 0.04, -r * 0.02, r * 0.04, -r * 0.24, r * 0.96, r * 0.52, -r * 0.12, r * 0.04, -r * 0.12];
    g.poly(pts).closePath().fill(0xf9ed69);
    // Right bevel shadow half
    g.poly([r * 0.16, -r * 0.96, 0, 0, -r * 0.24, r * 0.96, r * 0.52, -r * 0.12, r * 0.04, -r * 0.12])
      .closePath()
      .fill({ color: 0xf59e0b, alpha: 0.65 });
    // White-hot inner lightning core
    g.poly([r * 0.08, -r * 0.64, -r * 0.26, r * 0.01, r * 0.02, r * 0.01, -r * 0.1, r * 0.62, r * 0.28, -r * 0.09, r * 0.02, -r * 0.09])
      .closePath()
      .fill({ color: 0xffffff, alpha: 0.88 });
    // Crackling plasma sparks
    for (const [sx, sy] of [
      [-0.56, -0.34],
      [0.58, 0.24],
      [-0.46, 0.52],
    ] as [number, number][]) {
      g.circle(sx * r, sy * r, r * 0.055 * pulse).fill(0xf9ed69);
    }
    return;
  }

  if (key.includes("robot") || key.includes("drone") || key.includes("ai")) {
    // Sleek Cyberpunk / Sci-Fi Companion Drone (beveled twin-shell chassis, twin plasma thrusters, curved glass visor, animated optics & telemetry!)
    const hover = Math.sin(timeSec * 3.6) * r * 0.07;
    const thrust = 0.8 + 0.2 * Math.sin(timeSec * 20);
    // Volumetric cyan anti-grav aura
    g.circle(0, hover, r * 1.15).fill({ color: 0x00e5ff, alpha: 0.13 });
    // Twin side stabilizer thrusters + glowing cyan plasma jets
    for (const side of [-1, 1]) {
      g.roundRect(side * r * 0.64 - r * 0.14, -r * 0.16 + hover, r * 0.28, r * 0.44, r * 0.1).fill(0x334155);
      g.roundRect(side * r * 0.64 - r * 0.1, -r * 0.12 + hover, r * 0.2, r * 0.14, 3).fill(0x64748b);
      g.poly([side * r * 0.56, r * 0.28 + hover, side * r * 0.72, r * 0.28 + hover, side * r * 0.64, r * (0.68 * thrust) + hover]).fill({ color: 0x00e5ff, alpha: 0.85 });
      g.poly([side * r * 0.6, r * 0.28 + hover, side * r * 0.68, r * 0.28 + hover, side * r * 0.64, r * (0.5 * thrust) + hover]).fill(0xffffff);
    }
    // Dual angled telemetry antennae + glowing beacon tips
    g.moveTo(-r * 0.24, -r * 0.54 + hover).lineTo(-r * 0.36, -r * 0.88 + hover).stroke({ color: 0x94a3b8, width: 2.8, cap: "round" });
    g.moveTo(r * 0.24, -r * 0.54 + hover).lineTo(r * 0.36, -r * 0.84 + hover).stroke({ color: 0x94a3b8, width: 2.4, cap: "round" });
    g.circle(-r * 0.36, -r * 0.9 + hover, r * 0.085).fill(0x00e5ff);
    g.circle(r * 0.36, -r * 0.86 + hover, r * 0.07).fill(0xff2a85);

    // Sculpted 2-tone armored metallic chassis (white-ceramic upper shell + titanium under-chin)
    g.roundRect(-r * 0.62, -r * 0.54 + hover, r * 1.24, r * 0.98, r * 0.34).fill(0xcbd5e1);
    g.roundRect(-r * 0.6, -r * 0.54 + hover, r * 1.12, r * 0.76, r * 0.32).fill(0xf8fafc);
    g.roundRect(-r * 0.54, r * 0.12 + hover, r * 1.08, r * 0.3, r * 0.14).fill(0x475569);
    // Crisp curved obsidian glass visor + subtle specular curve
    g.roundRect(-r * 0.48, -r * 0.36 + hover, r * 0.96, r * 0.52, r * 0.2).fill(0x090f1f).stroke({ color: 0x00e5ff, width: 2.2, alpha: 0.75 });
    g.moveTo(-r * 0.36, -r * 0.26 + hover).quadraticCurveTo(0, -r * 0.33 + hover, r * 0.36, -r * 0.26 + hover).stroke({ color: 0xffffff, width: 2.2, alpha: 0.35, cap: "round" });
    // Expressive holographic glowing LED eyes (with soft halo + happy arch)
    for (const side of [-1, 1]) {
      const ex = side * r * 0.2;
      const ey = -r * 0.08 + hover;
      g.circle(ex, ey, r * 0.17).fill({ color: 0x00e5ff, alpha: 0.24 });
      g.ellipse(ex, ey, r * 0.105, r * 0.12).fill(0x38bdf8);
      g.ellipse(ex, ey - r * 0.02, r * 0.055, r * 0.065).fill(0xffffff);
    }
    // Bottom cyan thruster ring
    g.ellipse(0, r * 0.46 + hover, r * 0.28, r * 0.07).fill({ color: 0x00e5ff, alpha: 0.8 });
    return;
  }

  if (key.includes("portal") || key.includes("vortex")) {
    // Rich Arcane / Sci-Fi Dimensional Rift (counter-rotating rune ring, swirling spiral arms, radial plasma sparks & hot core!)
    const pulse = 0.9 + 0.1 * Math.sin(timeSec * 5);
    g.ellipse(0, 0, r * 1.08 * pulse, r * 1.24 * pulse).fill({ color: 0x7c3aed, alpha: 0.16 });
    g.ellipse(0, 0, r * 0.82 * pulse, r * 0.96 * pulse).fill({ color: 0x00e5ff, alpha: 0.16 });
    // Outer segmented rune ring rotating smoothly
    for (let seg = 0; seg < 12; seg++) {
      const a0 = timeSec * 1.2 + (seg / 12) * Math.PI * 2;
      const a1 = a0 + 0.34;
      const x0 = Math.cos(a0) * r * 0.84;
      const y0 = Math.sin(a0) * r * 1.02;
      const x1 = Math.cos(a1) * r * 0.84;
      const y1 = Math.sin(a1) * r * 1.02;
      g.moveTo(x0, y0).lineTo(x1, y1).stroke({ color: seg % 2 === 0 ? 0x00e5ff : 0xff2a85, width: Math.max(3, r * 0.08), cap: "round", alpha: 0.9 });
    }
    // Swirling 3-arm luminous vortex spiral inside the portal
    for (let arm = 0; arm < 3; arm++) {
      const baseA = -timeSec * 2.6 + (arm * Math.PI * 2) / 3;
      const pts: number[] = [];
      for (let s = 0; s <= 18; s++) {
        const u = s / 18;
        const th = baseA + u * 3.4;
        const rad = r * (0.14 + u * 0.64);
        pts.push(Math.cos(th) * rad * 0.78, Math.sin(th) * rad * 0.96);
      }
      g.moveTo(pts[0]!, pts[1]!);
      for (let k = 2; k < pts.length; k += 2) g.lineTo(pts[k]!, pts[k + 1]!);
      g.stroke({ color: arm === 0 ? 0x38bdf8 : arm === 1 ? 0xc084fc : 0xff5c8a, width: Math.max(2.5, r * 0.075), cap: "round", alpha: 0.82 });
    }
    // Deep event horizon core + luminous inner ring + absorbed particles
    g.ellipse(0, 0, r * 0.36, r * 0.46).fill(0x1e1b4b);
    g.ellipse(0, 0, r * 0.24, r * 0.32).fill({ color: 0x38bdf8, alpha: 0.65 });
    g.ellipse(0, 0, r * 0.14, r * 0.2).fill({ color: 0xffffff, alpha: 0.94 });
    for (let pIdx = 0; pIdx < 6; pIdx++) {
      const a = timeSec * 1.9 + pIdx * 1.05;
      const dist = r * (0.55 + 0.42 * (((1 - (timeSec * 0.7 + pIdx * 0.17) % 1) + 1) % 1));
      g.circle(Math.cos(a) * dist * 0.8, Math.sin(a) * dist, r * 0.045).fill({ color: pIdx % 2 === 0 ? 0x7dd3fc : 0xff9ec4, alpha: 0.88 });
    }
    return;
  }

  if (key.includes("sword") || key.includes("espada")) {
    // Blade with metallic light/shadow ridge
    g.poly([0, -r * 0.98, r * 0.16, -r * 0.72, r * 0.14, r * 0.28, -r * 0.14, r * 0.28, -r * 0.16, -r * 0.72]).fill(0xe2e8f0);
    g.poly([0, -r * 0.98, r * 0.16, -r * 0.72, r * 0.14, r * 0.28, 0, r * 0.28]).fill({ color: 0x94a3b8, alpha: 0.75 });
    // Golden crossguard & grip
    g.roundRect(-r * 0.46, r * 0.24, r * 0.92, r * 0.16, 4).fill(0xfbbf24);
    g.roundRect(-r * 0.09, r * 0.38, r * 0.18, r * 0.44, 3).fill(0x5c3620);
    g.circle(0, r * 0.88, r * 0.13).fill(0xfbbf24);
    return;
  }

  if (key.includes("book") || key.includes("libro")) {
    g.roundRect(-r * 0.78, -r * 0.62, r * 1.56, r * 1.24, 8).fill(0x1e3a8a);
    g.roundRect(-r * 0.68, -r * 0.54, r * 0.64, r * 1.06, 4).fill(0xfdf8ec);
    g.roundRect(r * 0.04, -r * 0.54, r * 0.64, r * 1.06, 4).fill(0xf5ecd6);
    for (let i = 0; i < 4; i++) {
      const ly = -r * 0.34 + i * r * 0.22;
      g.rect(-r * 0.56, ly, r * 0.42, 3).fill({ color: 0x64748b, alpha: 0.55 });
      g.rect(r * 0.16, ly, r * 0.42, 3).fill({ color: 0x64748b, alpha: 0.55 });
    }
    return;
  }

  if (key.includes("watch") || key.includes("clock") || key.includes("reloj")) {
    g.circle(0, -r * 1.08, r * 0.2).stroke({ color: 0xd9a13b, width: r * 0.1 });
    g.circle(0, 0, r * 0.92).fill(0xd9a13b);
    if (inkW > 0) g.circle(0, 0, r * 0.92).stroke(strokeIf(0x2b1606)!);
    g.circle(0, 0, r * 0.78).fill(0xf5ead2);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.moveTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62)
        .lineTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72)
        .stroke({ color: 0x26180d, width: i % 3 === 0 ? 3.2 : 1.6 });
    }
    const minAng = timeSec * 0.8 - Math.PI / 2;
    const hrAng = timeSec * 0.12 - Math.PI / 2;
    g.moveTo(0, 0).lineTo(Math.cos(hrAng) * r * 0.42, Math.sin(hrAng) * r * 0.42).stroke({ color: 0x1b3254, width: 4.5, cap: "round" });
    g.moveTo(0, 0).lineTo(Math.cos(minAng) * r * 0.62, Math.sin(minAng) * r * 0.62).stroke({ color: 0x1b3254, width: 3, cap: "round" });
    g.circle(0, 0, r * 0.08).fill(0xd92b45);
    return;
  }

  if (key.includes("heart") || key.includes("corazon")) {
    g.moveTo(0, r * 0.82)
      .bezierCurveTo(-r * 1.12, r * 0.14, -r * 1.02, -r * 0.92, 0, -r * 0.3)
      .bezierCurveTo(r * 1.02, -r * 0.92, r * 1.12, r * 0.14, 0, r * 0.82)
      .fill(0xe11d48);
    g.circle(-r * 0.32, -r * 0.32, r * 0.14).fill({ color: 0xffffff, alpha: 0.35 });
    return;
  }

  if (key.includes("hourglass") || key.includes("arena")) {
    // Sculpted Kurzgesagt Cosmic Hourglass: brass end-caps, side pillars, curved glass bulbs, animated falling sand stream
    g.circle(0, 0, r * 1.05).fill({ color: 0xf9ed69, alpha: 0.1 });
    // Side support pillars
    g.roundRect(-r * 0.62, -r * 0.82, r * 0.11, r * 1.64, r * 0.05).fill(0xb45309);
    g.roundRect(r * 0.51, -r * 0.82, r * 0.11, r * 1.64, r * 0.05).fill(0x92400e);
    // Curved glass upper & lower bulbs
    g.moveTo(-r * 0.5, -r * 0.78)
      .bezierCurveTo(-r * 0.52, -r * 0.34, -r * 0.14, -r * 0.14, -r * 0.05, 0)
      .bezierCurveTo(-r * 0.14, r * 0.14, -r * 0.52, r * 0.34, -r * 0.5, r * 0.78)
      .lineTo(r * 0.5, r * 0.78)
      .bezierCurveTo(r * 0.52, r * 0.34, r * 0.14, r * 0.14, r * 0.05, 0)
      .bezierCurveTo(r * 0.14, -r * 0.14, r * 0.52, -r * 0.34, r * 0.5, -r * 0.78)
      .closePath()
      .fill({ color: 0x0f3460, alpha: 0.85 })
      .stroke({ color: 0x7dd3fc, width: Math.max(2, r * 0.045), alpha: 0.75 });
    // Upper sand reservoir + falling golden stream + lower sand cone
    g.poly([-r * 0.36, -r * 0.42, r * 0.36, -r * 0.42, r * 0.06, -r * 0.04, -r * 0.06, -r * 0.04]).fill(0xf9ed69);
    g.moveTo(0, -r * 0.04).lineTo(0, r * 0.46).stroke({ color: 0xf9ed69, width: Math.max(2.5, r * 0.055), cap: "round" });
    g.poly([-r * 0.44, r * 0.76, r * 0.44, r * 0.76, r * 0.12, r * 0.44, -r * 0.12, r * 0.44]).fill(0xf59e0b);
    g.poly([-r * 0.44, r * 0.76, 0, r * 0.76, 0, r * 0.44, -r * 0.12, r * 0.44]).fill(0xf9ed69);
    // Glass specular highlight
    g.moveTo(-r * 0.34, -r * 0.64).quadraticCurveTo(-r * 0.36, -r * 0.4, -r * 0.2, -r * 0.24).stroke({ color: 0xffffff, width: Math.max(2, r * 0.045), alpha: 0.55, cap: "round" });
    // Top & bottom beveled brass caps
    g.roundRect(-r * 0.72, -r * 0.94, r * 1.44, r * 0.17, r * 0.07).fill(0xf59e0b);
    g.roundRect(-r * 0.68, -r * 0.94, r * 1.36, r * 0.07, r * 0.04).fill(0xfbbf24);
    g.roundRect(-r * 0.72, r * 0.77, r * 1.44, r * 0.17, r * 0.07).fill(0xd97706);
    g.roundRect(-r * 0.68, r * 0.77, r * 1.36, r * 0.07, r * 0.04).fill(0xf59e0b);
    return;
  }

  // Default: luminous 3D-faceted emerald-cyan emblem
  const pulse = 0.8 + 0.2 * Math.sin(timeSec * 2.5);
  g.circle(0, 0, r * 1.05).fill({ color: 0x4ce6c8, alpha: 0.14 * pulse });
  g.poly([0, -r * 0.92, r * 0.72, 0, 0, r * 0.92, -r * 0.72, 0]).fill(0x4ce6c8);
  g.poly([0, -r * 0.92, -r * 0.72, 0, 0, 0]).fill({ color: 0xa7f3d0, alpha: 0.65 });
  g.poly([0, 0, r * 0.72, 0, 0, r * 0.92]).fill({ color: 0x0f766e, alpha: 0.6 });
  if (inkW > 0) g.poly([0, -r * 0.92, r * 0.72, 0, 0, r * 0.92, -r * 0.72, 0]).stroke(strokeIf(0xffffff)!);
}
