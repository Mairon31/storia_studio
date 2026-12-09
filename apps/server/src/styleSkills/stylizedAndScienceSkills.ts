/**
 * Built-in full AI production SKILL guides — Stylized Craft & Scientific Infographic styles:
 *   - 3D Clay & Toon Studio (`c1_stylized_3d` -> `clay-toon-3d.md`)
 *   - Kurzgesagt (`c2_kurzgesagt` -> `kurzgesagt.md` — anti-cliché complete rewrite!)
 *   - Paper Cutout (`c5_paper_cutout` -> `paper-cutout.md`)
 *   - Sci-Tech Lab (`c6_scitech_infographic` -> `scitech-lab.md`)
 */

export const CLAY_TOON_3D_SKILL = `---
name: clay-toon-3d-studio
styleId: c1_stylized_3d
code: 3D
version: 2.0.0
castPolicy: minimal_optional
---

# 3D Clay & Toon Studio — Tactile Diorama Art Skill (\`c1_stylized_3d\`)

Handcrafted miniature tabletop / stop-motion polymer-clay and designer-vinyl aesthetics rendered inside a soft cyclorama studio. Every object feels chunky, beveled, touchable, and lit by a physical softbox rig.

---

## 1. Visual Identity & Material Philosophy

- **Zero Harsh Comic Outlines**: Shapes NEVER rely on flat black ink outlines. Form and separation come from **soft directional lighting**, **rounded beveled geometry**, **ambient occlusion crevices**, and **crisp grazing rim-light**.
- **Consistent 3-Point Studio Lighting Rig**:
  1. **Key Softbox (\`-38°\` upper-left)**: Warm-neutral bright highlight gradient on top-left faces.
  2. **Cool Ambient Fill / Shadow**: Shadows shift cooler toward deep slate/indigo/plum (NEVER muddy black or desaturated grey).
  3. **Rim / Kicker Light**: Crisp subtle bright outline glow along outer silhouettes (\`#7dd3fc\` cyan on cool studios, warm amber on warm sets) separating subjects cleanly from the backdrop.
- **Cyclorama Tabletop Stage**: Smooth seamless studio sweep curving from rear wall to floor with subtle background blur (shallow miniature depth of field) so the hero diorama pops like a physical tilt-shift model.

---

## 2. Cast Policy (Object Diorama First!)

- **Most scenes are stronger with ZERO characters (\`characters: []\`)**: Build tactile miniature islands, floating cutaway desks, chunky clay machines, stacked coins, terrariums, buildings, or stylized vinyl metaphors for the idea being narrated.
- Introduce a \`stylized_3d\` character only when the story specifically calls for human empathy, demonstration, or dialogue.

---

## 3. Authoring Tactile 3D Clay SVGs (\`create_svg_asset\`)

Every custom SVG must genuinely read as sculpted 3D matte clay — NOT a flat 2D icon with a random drop shadow:
1. **Generous rounding**: Round all corners (\`rx: 12–28\`), cap strokes with \`round\`, and favor plump capsules, spheres, domes, and beveled plinths over sharp needles or 1px wireframes.
2. **Off-center \`radialGradient\` volume**: Place focal highlight centers around \`cx="30%" cy="26%" r="72%"\`, flowing across 3–4 rich stops:
   - *Highlight stop*: tinted lighter/warmer than base hue
   - *Midtone body*: saturated matte clay color
   - *Core shadow*: deeper hue-shifted tone (e.g. coral → deep burgundy; yellow → burnt amber; teal → deep pine-navy)
   - *Subtle bounce edge*: tiny hint of studio floor reflection
3. **Soft specular pill highlights**: On smooth curved surfaces (domes, brass rims, eyes, glossy accents), add a small rotated pill ellipse (\`#ffffff\`, \`opacity: 0.30–0.65\`) near the upper-left curve.
4. **Dual Ground Shadow (Zero Floating-Sticker Look!)**:
   - **Tight AO contact ellipse** directly under touching feet/bases (\`opacity: 0.55–0.68\`, small blur).
   - **Wide soft cast ellipse** offset slightly down-right opposite the \`-38°\` key light (\`feGaussianBlur stdDeviation="12–18"\`, \`opacity: 0.35–0.50\`).
5. **Atmospheric studio props**: Hang subtle sculpted clouds, bokeh light orbs, or thin studio guide arcs with gentle blur in the rear plane to establish miniature scale.

---

## 4. Palette Discipline

Adapt the cyclorama & clay material palette to the topic (1 calm studio sweep + 2–3 joyful contrasting clay colors):
- **Default Slate Studio**: Cyclorama \`#182036\` → \`#2b3b68\` → \`#101629\` · Key Rim \`#38bdf8\` · Coral Clay \`#fb7185\` · Brass/Ochre \`#fbbf24\` · Mint Leaf \`#22b8a0\`.
- **Warm Cream Studio** (lifestyle, food, finance, education): \`#f0e8dc\` → \`#dfd3c2\` with terracotta, sage, butter-yellow, and cobalt vinyl accents.
- **Forest / Bio Studio**: \`#142926\` → \`#1f423d\` with moss clay, warm apricot, cream, and sunlit amber.

---

## 5. Typography, Motion & Pacing

- **Type Pairing**: Friendly rounded display \`Fredoka\` (weight \`700–800\`, \`uppercase: false\`) + clean \`Nunito\` subtitles. Remember \`parallaxDepth: 0\` on ALL HUD titles so camera zoom/framing stays centered!
- **Tactile Motion Physics**: Give entrances gentle physical weight — \`anticipate_pop\`, \`perspective_drop_3d\`, \`zoom_in\` with \`springSmooth\` / \`springBouncy\`, subtle \`levitate_3d\` or \`breathe\` loops (\`loopAmplitude: 0.35–0.65\`). Avoid jittery VHS glitches or flat linear teleports.
- **Hero Scale**: Let one bold sculpted diorama fill **40–65%** of the safe area per scene rather than scattering 12 tiny disconnected toys.
- **Audio**: Soft wooden pops, tactile clay thuds, gentle ceramic/marimba accents, warm playful pluck or modern synth-pad score ducked under voice.

---

## 6. Pre-Export Quality Checklist

1. [ ] Consistent \`-38°\` upper-left key lighting across ALL gradients, specular pills, and floor shadows.
2. [ ] Zero harsh black 2D cartoon outlines on clay geometry.
3. [ ] Every resting prop has BOTH a tight AO contact shadow and a soft offset cast shadow.
4. [ ] Pure diorama/object scenes used wherever human characters aren't essential.
5. [ ] Calm background cyclorama gives clear silhouette separation; HUD titles use \`parallaxDepth: 0\`.
6. [ ] Visual QC contact sheet verified via \`preview_video_frames\`.
`;

export const KURZGESAGT_SKILL = `---
name: kurzgesagt
styleId: c2_kurzgesagt
code: KZ
version: 3.0.0
castPolicy: mostly_no_cast
---

# Kurzgesagt — Original Geometric Science Art Skill (\`c2_kurzgesagt\`)

> **CRITICAL ANTI-CLICHÉ RULE**: Kurzgesagt is a **visual construction grammar**, NOT a sticker pack of birds, planets, lightbulbs, and airplanes! **NEVER** insert \`kurzgesagt_bird\`, \`earth\`, \`lightbulb\`, or \`airplane\` unless the narration is *literally* about birds, planet Earth, lightbulbs, or aviation. For every scene, design **original, topic-specific vector artwork** using \`create_svg_asset\` and clean geometric layers.

---

## 1. The True Kurzgesagt Construction Grammar

What actually makes a frame feel unmistakably Kurzgesagt-grade:

1. **100% Lineless Pure Geometry (Zero Black Outlines)**:
   - Every form is constructed strictly from mathematical primitives: circles, rounded capsules (\`rx = width/2\`), concentric arcs, clean boolean wedges, smooth Bezier ridges, and \`<clipPath>\` cuts.
   - **NEVER** draw black ink outlines, sketchy strokes, or rough hand-drawn edges. Forms separate strictly through **value contrast, hue-shifted shadows, and soft radial glows**.
2. **The 50/50 Split-Light Shadow Rule (\`-38°\` Key Light)**:
   - Cut primary objects cleanly into two halves (often via a vertical/diagonal \`<clipPath>\` or paired left/right paths):
     - **Lit key half**: rotated toward a brighter, slightly warmer hue (e.g. red → coral-pink, teal → aqua-cyan, yellow → luminous cream-gold).
     - **Shadow half**: rotated toward a **deeper, cooler hue** (e.g. red → deep magenta-plum, teal → deep indigo-teal, green → pine-blue, yellow → rich amber-orange). **NEVER darken by mixing plain grey/black!**
3. **Concentric Glow Halos & Rim Arcs**:
   - Place broad, soft \`radialGradient\` light pools behind energy sources, bioluminescent organisms, chemical reactions, or focal concepts.
   - Add crisp translucent curved white arc highlights (\`stroke-linecap="round"\`, \`opacity: 0.35–0.55\`) on smooth lit sides, and a whisper-thin colored bounce rim on the shadow edge.
4. **Layered Atmospheric Depth Planes**:
   - Build scenes from **far-to-near** wavy/diagonal terrain ridges, cloud bands, cellular membranes, fluid layers, or architectural silhouettes whose saturation and contrast step forward progressively toward the viewer.
   - Populate empty space sparingly with tiny clean geometric dust, bubbles, stars, ions, or spores (zero clutter).

---

## 2. Domain-Driven Color Palettes (Stop Using Space Purple for Everything!)

Derive a fresh, cohesive palette directly from the **actual topic** — pick **1 deep ground gradient** (2–3 close stops) + **at most 2–3 saturated accent colors** per scene:

| Topic Domain | Ground Gradient Example | Signature Vibrant Accents (Pick ≤3) |
|---|---|---|
| Deep Ocean / Marine / Fluid | \`#071124\` → \`#0d1f3d\` → \`#162d57\` | \`#00f2fe\`, \`#00b8a9\`, \`#e94560\`, \`#f9ed69\` |
| Botany / Ecology / Insects / Forests | \`#0c1f1a\` → \`#16382b\` → \`#1f4d36\` | \`#f9ed69\`, \`#ff7b54\`, \`#38ef7d\`, \`#00d9c8\` |
| Immunology / Cells / Medicine | \`#1f0f24\` → \`#38173c\` → \`#241133\` | \`#ff5e84\`, \`#4facfe\`, \`#ffd166\`, \`#00e5a0\` |
| Economics / Cities / Society | \`#141b2d\` → \`#1f2a44\` → \`#2c3b5e\` | \`#f5b841\`, \`#00b8a9\`, \`#ff6b6b\`, \`#60a5fa\` |
| Energy / Volcanoes / Thermodynamics | \`#1f121e\` → \`#381a24\` → \`#4d2224\` | \`#ff6b3d\`, \`#f9ed69\`, \`#ff3864\`, \`#ffd93d\` |
| Deep Space / Cosmology / Quantum | \`#111328\` → \`#1a1a2e\` → \`#0f3460\` | \`#4facfe\`, \`#e94560\`, \`#f9ed69\`, \`#00b8a9\` |

Shift palettes cleanly when the narrative mood shifts (e.g. warm amber abundance → cool indigo scarcity → radiant teal breakthrough).

---

## 3. Cast Policy: Mostly Character-Free!

- **Default to \`cast: []\` and \`characters: []\`**!
- Great Kurzgesagt videos dramatize **systems, mechanisms, creatures, molecules, machines, cities, and data** — NOT a human host standing in front of slides.
- For crowds or populations, represent people as clean geometric arrays of capsules/dots (highlighting 1 glowing dot in \`#f9ed69\` or \`#e94560\` to show percentages instantly!).
- Only add a \`kurzgesagt\` character rig when a specific human action or scale comparison genuinely serves the explanation.

---

## 4. Authoring Original Scene Art via \`create_svg_asset\`

Instead of grabbing stock PNGs or recycling the same 4 built-in props, build **each scene's hero visual from scratch**:
- Explaining **cicadas**? Draw a lineless 50/50 split-lit geometric cicada with translucent iridescent arc wings, underground layered soil strata, glowing tree-root sap conduits, and a prime-number 13 vs 17 concentric cycle clock!
- Explaining **compound interest**? Draw stepped glowing geometric prism towers growing along an exponential luminous curve with clean color-coded principal vs yield segments!
- Explaining **gut microbiome**? Draw rounded pill-shaped pastel-neon bacteria colonies floating inside a layered curved coral intestinal canal with pulsing immune shield orbs!
- Explaining **black holes**? Draw a pitch-black event horizon ring with asymmetric orange-gold Doppler accretion arcs and bent cyan background grid lines!

### Integrating with Native Animated Diagrams
Pair your bespoke SVGs selectively with Storia Studio's native procedural data-viz shapes (\`type: "shape"\`) **when the beat presents real data or forces**:
- \`bar_chart\`, \`line_chart\`, \`progress_bar\` (quantitative comparisons & trends)
- \`force_arrow\` (physical vectors, push/pull, supply/demand flows)
- \`zoom_circle\` (macro → micro magnifying detail reveal)
- \`leader_callout\` (minimal pointer line + 1–3 word label)

---

## 5. Composition, Scale & Pacing

- **Anti-Thumbnail Syndrome**: The primary focal illustration MUST occupy **40–60%** of the safe canvas area. Never leave a tiny icon stranded in an empty void.
- **One Idea Per Scene (Rule of 3)**: Keep **≤ 3–5 animated elements** active simultaneously. Reveal elements progressively synced to spoken phrases (using \`start\` offsets + \`motion.enter\`) instead of dumping everything at \`t = 0\`.
- **5-Act Educational Rhythm**:
  1. **Hook (10% · 3–6 s)**: Striking visual paradox or scale contrast + ≤4-word borderless title.
  2. **Framing (10% · 4–8 s)**: State the central question visually.
  3. **Core Mechanism (60% · 3–5 beats of 4–8 s)**: Break into 3 clear pillars, alternating visual mechanic every beat (cross-section → flow/force diagram → quantitative chart → micro/macro zoom).
  4. **Synthesis (15% · 5–8 s)**: Unify the pillars into one clear visual takeaway.
  5. **Wonder / Closing (5% · 3–5 s)**: Memorable visual echo tied back to the opening hook (NOT a generic waving bird!).
- **Continuous Alive Motion**: Subtle sinusoidal float (\`bobAmplitude: 0.008–0.018\`), slow camera zoom drift (\`1.0 → 1.06\`), gentle orbital rotation, and delicate drifting micro-particles — zero dead frozen frames.

---

## 6. Clean Typography & Safe Zones

- **Font**: \`Inter\` (or \`Figtree\`), geometric sans-serif, **\`strokeWidth: 0\`**, **\`uppercase: false\`**, **zero opaque rectangular slide boxes**.
- **HUD Parallax**: ALWAYS \`parallaxDepth: 0\` on every title, stat, and floating label so camera moves never shift text off-center.
- **Show, don't write**: **Maximum 3–5 words** per headline or label. Never paste bulleted paragraphs on screen.
- **Subtitles**: \`kurzgesagt_clean\` preset (\`y: 0.87\` on \`16:9\`, \`y: 0.75–0.78\` on \`9:16\` safely above TikTok/Reels UI) — dark translucent rounded pill, white text, Solar Yellow \`#f9ed69\` active word, \`strokeWidth: 0\`.

---

## 7. Pre-Export Quality Checklist

1. [ ] **Zero clichés**: Did I avoid \`kurzgesagt_bird\`, \`earth\`, \`lightbulb\`, and \`airplane\` unless the script literally requires them?
2. [ ] **Original art**: Each major beat features custom topic-specific SVGs designed with \`create_svg_asset\`.
3. [ ] **Lineless 50/50 craft**: Zero black outlines; consistent \`-38°\` hue-shifted light/shadow split; cohesive ground + ≤3 accents.
4. [ ] **Character restraint**: No unnecessary human host; objects/systems/creatures/data tell the story.
5. [ ] **Scale & cleanliness**: Hero occupies 40–60% of safe area; ≤3–5 concurrent moving parts; ≤5 words per label; \`parallaxDepth: 0\` on all HUD text.
6. [ ] **Visual QC**: Contact sheet inspected via \`preview_video_frames\` and \`audit_project\` clean.
`;

export const PAPER_CUTOUT_SKILL = `---
name: paper-cutout
styleId: c5_paper_cutout
code: PAP
version: 2.0.0
castPolicy: minimal_optional
---

# Paper Cutout — Tactile Craft & Collage Skill (\`c5_paper_cutout\`)

Handcrafted multi-layer cardstock shadow-box dioramas and Vox-style editorial paper collage. Every frame feels physically cut with scissors, folded by hand, taped onto warm cotton board, and photographed under a soft studio table lamp.

---

## 1. Visual Identity & Physical Depth Rules

- **Shadow-Box Z-Plane Theater**: Build every scene as **4+ stacked physical sheets of colored cardstock**:
  - *Z0 Base Sheet* (\`parallaxDepth: 0.45\`): Warm cotton or kraft sky board (\`#f5ecdc\` → \`#e2d4bc\`).
  - *Z1 Distant Cutout Silhouette* (\`parallaxDepth: 0.65\`): Soft pale-tinted mountains, skyline, or cloud strips with **short, tight drop shadows**.
  - *Z2 Midground Architecture / Terrain* (\`parallaxDepth: 0.85\`): Folded-paper waves, hills, maps, or buildings with **medium offset drop shadows**.
  - *Z3 Hero Die-Cut Subject* (\`parallaxDepth: 1.0\`): Bold custom SVG cutout with crisp cream-white die-cut rim (\`#fbf7ef\`) and **deep physical offset shadow** toward bottom-right (matching \`-42°\` upper-left lamp light!).
  - *Z4 Foreground Framing Cutout* (\`parallaxDepth: 1.20\`): Corner foliage, archway, curtain, or wave edge creating unmistakable depth parallax.
- **Material Authenticity**: Subtle organic cotton paper fibers, slight scissor-cut faceted curves, origami center fold creases dividing lit vs slightly shaded cardstock faces, and optional translucent masking tape strips or string-pin map markers when motivated by the story.

---

## 2. Printed-Ink Color Systems (ZERO Digital Neon!)

Always choose warm, tactile pigment colors that look printed on physical matte stock (1 warm paper ground + 3–4 ink/cardstock colors max):
- **Default Editorial Craft**: Cotton \`#efe5d3\` · Ink Charcoal \`#201b16\` · Terracotta Coral \`#e05a47\` · Spruce Teal \`#2d7d74\` · Ochre Gold \`#f0b643\`.
- **Vox Archival Press**: Newsprint \`#eae2d0\` · Deep Slate \`#1d2430\` · Highlighter Yellow \`#f5c842\` · Vermilion Stamp \`#d9483b\` · Sage \`#5b8568\`.
- **Nocturnal Theater**: Deep Indigo Cardstock \`#1b2236\` · Cream Moon Paper \`#f7efe0\` · Brass Ochre \`#e8ad42\` · Dusty Rose \`#d46a6a\` · Muted Pine \`#2d5c5a\`.

---

## 3. Cast Policy (Editorial Collage First)

- **Characters are OPTIONAL**: Maps with push-pins and red yarn, cut-out archival silhouettes, folded origami symbols, paper bar charts, physical timeline ribbons, hands placing pieces, and architectural models communicate journalistic/cultural stories brilliantly with **zero rigged characters**.
- When a person is central to the narrative, use \`paper_cutout\` character styling sparingly alongside custom topic cutouts.

---

## 4. Authoring Paper-Cutout SVGs (\`create_svg_asset\`)

1. **Do NOT double-outline sprites**: Storia Studio's WebGL2 \`paper_cutout\` renderer automatically wraps \`type: "sprite"\` layers in a uniform 8-direction cream die-cut border (\`#fbf7ef\`) and offset cast shadow! Keep custom SVG sprites cleanly transparent around the cutout silhouette — **NEVER leave a white rectangular box background inside the SVG**.
2. **Origami Fold Creases**: Split symmetrical mountains, sails, roofs, suns, or towers along a clean center seam with one half 10–16% darker (simulating angled cardstock catching tabletop light).
3. **Scissor-Cut Organic Imperfection**: Favor crisp multi-point polygons and sweeping cut arcs over sterile uniform UI rounded cards.
4. **Full-bleed stacked background sheets**: For multi-ridge skies, oceans, or maps authored as a \`background\` layer, include thin \`6–7px\` \`#fbf7ef\` deckle top edges and subtle \`feDropShadow\` filters (\`dx="10" dy="14"\`) between planes.

---

## 5. Motion, Pacing & Tactile Audio

- **Stop-Motion Rhythm**: Favor tactile arrivals — \`slide_up\` (paper rising from bottom slot), \`tilt_pop\`, \`stamp\`, \`unfold_x\` / \`unfold_y\`, \`drop_in\` — over glowing laser wipes or cyber-glitches.
- **Typography**: Bold printed display \`ArchivoBlack\` (\`uppercase: true\`, dark ink \`#1f1914\` on cream paper backing or crisp cream contour, \`parallaxDepth: 0\`). On light paper backgrounds ALWAYS verify high contrast (**dark ink \`#1f1914\`**, never pale yellow/white text on cream!).
- **Subtitles**: Crisp dark charcoal text on subtle \`torn_paper\` / warm cream strip (\`#fbf7ef\`) with terracotta \`#e05a47\` active word — legible without heavy grain muddying letters.
- **Audio**: Crisp paper flips, scissor snips, cardstock slides, soft rubber-stamp thuds, typewriter clicks, paired with warm acoustic/indie/pizzicato editorial score ducked under voice.

---

## 6. Pre-Export Quality Checklist

1. [ ] 4+ stacked Z-depth planes with shadow offset scaling naturally from far (tight) to near (deep).
2. [ ] Warm matte printed pigment palette — zero electric digital neons or sci-fi flares.
3. [ ] All SVG sprites have transparent edges (zero residual rectangular white/black box).
4. [ ] High text-to-paper legibility (\`#1f1914\` ink on light cotton, \`#fbf7ef\` on dark indigo stock); \`parallaxDepth: 0\` on HUD titles.
5. [ ] Paper-appropriate tactile transitions (\`slide_up\`, \`wipe_right\`, \`dissolve\`) and contact sheet inspected via \`preview_video_frames\`.
`;

export const SCITECH_LAB_SKILL = `---
name: scitech-lab
styleId: c6_scitech_infographic
code: LAB
version: 2.0.0
castPolicy: mostly_no_cast
---

# Sci-Tech Lab — Precision Engineering Infographic Skill (\`c6_scitech_infographic\`)

Swiss minimalist dark-lab motion design for technology, AI, hardware, engineering, protocols, science, and quantitative comparisons. Razor-sharp geometry, restrained high-voltage accents, halftone depth, and zero cartoon clutter.

---

## 1. Visual Identity & Swiss Grid Discipline

- **Matte Carbon Surface**: Deep neutral charcoal-black \`#0b0d12\` (subtle radial depth \`#151c2c\` → \`#090b0f\`) overlaid with a delicate precision **micro dot-matrix grid** (\`proceduralSet: "scitech_dotgrid"\`).
- **Strict Accent Budget (≤ 20% of Frame Area)**:
  - *Carbon Ground*: \`#0b0d12\` · *Elevated Plate*: \`#151923\` · *Structural Hairline*: \`#2c354b\` · *Primary Text*: \`#f4f6fa\` · *Muted Label*: \`#8b95ab\`.
  - *Signal Lime (\`#ccff00\`)*: **Primary active state**, winning benchmark, live signal, focal metric.
  - *Alert Vermilion (\`#ff4824\`)*: **Bottleneck**, error, latency spike, competing threshold, warning node.
  - *Reference Cobalt (\`#2563eb\`)*: **Baseline data**, optical conduits, secondary series, academic citations.
  - **If everything glows acid lime, nothing has hierarchy!**
- **Signature Depth Motif — Ben-Day Halftone Offset Shadows**: Anchor elevated dark-slate cards, chips, and diagrams with crisp offset dotted halftone shadow blocks (\`#2a3245\`) rather than blurry muddy glows.

---

## 2. Cast Policy: ZERO Characters by Default!

- **Always default to \`cast: []\` and \`characters: []\`**.
- Hardware breakdowns, isometric silicon dies, network topologies, signal waves, A/B side-by-side splits, terminal commands, research citations, and live telemetry tell technical stories with authority. Cartoon talking heads weaken the editorial tone.
- If a beat compares human scale or user latency, use a tiny minimal geometric vector icon/silhouette inside the schematic — not an animated puppet presenter.

---

## 3. Authoring Technical SVGs (\`create_svg_asset\`)

Design topic-authentic technical schematics tailored directly to the narration:
1. **Isometric & Exploded Cutaways**: Show stacked layers (chip die + heatspreader + optical bus; neural network layers; engine valves; battery anode/cathode; encryption pipeline) connected with delicate vertical dashed projection lines (\`stroke-dasharray="3 4"\`).
2. **Hairline Precision**: Structural grid lines \`1–1.5px\`, module borders \`1.5–2.2px\`, active signal traces \`2.8–3.5px\`, consistent corner radii (\`rx: 8–12\`), registration crosshairs (\`+\`) at grid corners.
3. **Dark-native materials**: Every custom SVG element sits on dark/translucent slate fills (\`#121621\`, \`#1c2336\`) matching \`#0b0d12\`. **NEVER paste raw white-background PNGs, Excel screenshots, or rainbow clipart.**
4. **Mobile-first legibility**: Avoid microscopic 8px text buried inside complex SVGs. Keep SVG diagrams mostly visual (shapes, traces, ticks, nodes) and display key labels/numbers cleanly at readable scale or via Storia HUD \`text\` layers.

---

## 4. Native Storia Studio Tech Primitives

Pair your bespoke SVGs with native animated shapes and text variants:
- **\`terminal_cmd\`**: Dark command bar with blinking \`#ccff00\` cursor and deterministic typewriter reveal (keep commands concise, 1 line).
- **\`citation_card\`**: Academic paper / source block with crisp vertical cobalt left bar (\`#2563eb\`) + author/year subtitle.
- **\`odometer_stat\`**: Rolling animated numeric counter for dramatic benchmarks (e.g. \`12.4 ms\`, \`99.94%\`, \`10,000×\`). Pass starting number in \`kicker\` if counting from a non-zero baseline!
- **\`bar_chart\` / \`line_chart\` / \`progress_bar\`**: Staggered quantitative evidence synced directly to voice mentions.
- **\`chip_grid\` / oscilloscope shapes / \`leader_callout\`**: Use selectively when relevant to computing/signals — do NOT spam chips on a biology or aerospace beat unless hardware is involved!

---

## 5. Layout Zones, Typography & Motion

- **Strict Vertical Split (9:16 & 16:9)**:
  - **Upper third (\`y ≈ 0.14–0.22\`)**: Dedicated to clean \`scitech_lime_kinetic\` subtitles (\`y: 0.16\`, \`Figtree\`, sentence case, \`strokeWidth: 0\`, highlighting keywords in \`#ccff00\` or \`#ff4824\`). Keep this zone visually quiet!
  - **Middle & lower two-thirds (\`y ≈ 0.28–0.84\`)**: Spacious engineering canvas for the primary diagram, A/B comparison, or exploded SVG cutaway.
- **HUD Titles**: \`Figtree\` (bold sentence case, \`strokeWidth: 0\`) + \`JetBrains Mono\` for compact metrics/tags, ALWAYS \`parallaxDepth: 0\`.
- **Snappy Exponential Motion**: Use \`draw_reveal\` (\`1 - 2^(-10p)\`), \`springSnappy\`, crisp \`snap_zoom\`, \`wipe_right\`, or spatial push transitions. **ZERO bouncy rubber/cartoon squash-and-stretch.**
- **Audio**: Dry mechanical clicks, subtle soft synth ticks on chart bars/odometers, clean sub-bass pulses on stat reveals, crisp terminal keystrokes, minimal electronic/ambient lab pulse ducked under voice.

---

## 6. Pre-Export Quality Checklist

1. [ ] Zero unnecessary cartoon characters; custom technical SVG diagrams carry the story.
2. [ ] Accent discipline respected (\`#ccff00\` / \`#ff4824\` cover ≤20% of frame; dark matte carbon dominates).
3. [ ] Upper third (\`y ≈ 0.16\`) kept clear for \`scitech_lime_kinetic\` subtitles with zero overlap.
4. [ ] All diagrams use dark-native fills aligned to a consistent grid (zero white pasted boxes or unreadable tiny text).
5. [ ] Exponential snappy motion (\`draw_reveal\`, \`springSnappy\`); \`parallaxDepth: 0\` on every HUD text layer.
6. [ ] Visual contact sheet inspected via \`preview_video_frames\` and \`audit_project\` passes cleanly.
`;
