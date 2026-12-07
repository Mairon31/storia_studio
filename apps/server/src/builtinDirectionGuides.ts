/**
 * Built-in Style Direction Guides served via `/api/director/guides/:filename`
 * and MCP `get_style_direction_guide` even when external director assets are absent.
 */

const C2_KURZGESAGT_GUIDE = `# Kurzgesagt Science Vector — Direction & Production Guide (c2_kurzgesagt)

> Powered by full design-token & craft parity with \`promptmetrics/video-skill\` (Kurzgesagt – In a Nutshell motion-explainer philosophy), adapted 1:1 to Storia Studio's WebGL2 procedural renderer, MCP tools, and NLE timeline.

---

## 1. Visual Philosophy & Core Principles

Create engaging, authoritative, unforgettable educational videos inspired by **Kurzgesagt – In a Nutshell**:
- **Flat-Geometric Vector Craft — Zero Black Outlines**: Forms are defined by crisp geometric silhouettes, intentional 50/50 light-vs-shadow splits, and glowing rim accents — never sketchy black strokes or generic clipart.
- **Show, Don't Tell (Visual First)**: If you can illustrate a concept with a procedural vector sprite, an animated force diagram, a bar/line chart, or a zoom callout, NEVER write a bulleted PowerPoint slide. Maximum 3–5 words on screen per text card.
- **Anti-Thumbnail Syndrome**: Never let subjects float tiny in a huge empty frame. Primary subjects MUST fill **40–60%+** of the safe canvas area (icons 120–240px, focal illustrations \`widthNorm: 0.36–0.58\`).
- **One Idea Per Scene (Rule of 3)**: Keep at most **3–5 simultaneously animated elements** on screen. Use **progressive disclosure** (enter elements sequentially synced to narration beats rather than dumping everything on frame 0).
- **Zero Static Frames**: Even during narration pauses, maintain subtle life via ambient cosmic/ocean/bio particles, gentle sinusoidal floating (\`bobAmplitude: 0.012–0.02\`), rotating gears/orbits, or a smooth 1.0 → 1.06 slow camera drift.

---

## 2. Exact Color Tokens & Topic Palettes (\`video-skill\` Parity)

Always pick **1 topic world** per section and use **at most 2–3 vibrant accents** per scene for instant visual hierarchy.

### Primary Deep Space Palette (\`proceduralSet: "kurzgesagt_cosmos"\`)
- \`background\`: \`#1a1a2e\` (Deep Space Navy)
- \`backgroundSecondary\`: \`#16213e\` (Midnight Slate)
- \`backgroundAccent\`: \`#0f3460\` (Card / Glass Surface)
- \`primary\`: \`#e94560\` (Kurzgesagt Rose / Hero Focus)
- \`secondary\`: \`#f9ed69\` (Solar Yellow / Active Word & Highlights)
- \`accent\`: \`#00b8a9\` (Vibrant Teal / Positive & Tech)
- \`text\`: \`#ffffff\` (Pure White)
- \`textMuted\`: \`#a0a0b0\` (Soft Slate)

### Topic World Presets (Built into Storia Studio)
| Topic / Domain | \`proceduralSet\` | Background Gradient | Signature Accents |
|---|---|---|---|
| Space, Physics, Tech, General | \`kurzgesagt_cosmos\` | \`#1a1a2e\` → \`#16213e\` → \`#0f3460\` | \`#00b8a9\`, \`#e94560\`, \`#f9ed69\`, \`#4facfe\` |
| Marine, Fluid Dynamics, Climate | \`kurzgesagt_ocean\` | \`#0a1628\` → \`#132743\` → \`#1e3a5f\` | \`#4facfe\`, \`#00f2fe\`, \`#38ef7d\` |
| Biology, Health, Ecology, Evolution | \`kurzgesagt_biology\` | \`#1a2e1a\` → \`#264d26\` → \`#132a1b\` | \`#00b894\`, \`#f9ed69\`, \`#fdcb6e\` |
| Energy, Stars, Psychology, History | \`kurzgesagt_energy\` | \`#2d1b2e\` → \`#3d2a3e\` → \`#4d3a4e\` | \`#ff6b6b\`, \`#f9ed69\`, \`#ffd93d\` |

### Semantic & Force Diagram Colors
- **Semantic**: Success \`#00b894\` · Warning \`#fdcb6e\` · Danger \`#e17055\` · Info \`#74b9ff\`
- **Canonical 4-Force Physics Diagram**:
  - **Lift** (Up): \`#4facfe\`
  - **Gravity** (Down): \`#fa709a\`
  - **Thrust** (Forward): \`#38ef7d\`
  - **Drag** (Backward): \`#eb3349\`

---

## 3. Typography, Safe Zones & Layout Grid

- **Font Family**: \`Inter\` (clean, geometric sans-serif — never italic decorative scripts or heavy comic outlines).
- **Type Scale (1920×1080 reference; scales proportionally on 9:16)**:
  - Hero Title: \`72–96px\`, weight \`800–900\`, \`uppercase: false\`
  - Section Heading: \`56–64px\`, weight \`700–800\`
  - Card / Body: \`40–48px\`, weight \`500–600\`
  - Captions / Labels: \`32–36px\` minimum floor (never below \`28px\`!)
- **Safe Zones**:
  - Horizontal margins: **≥ 6–8%** (\`x\` within \`0.08..0.92\`, ~100px at 1080p)
  - Vertical margins: **≥ 6%** (\`y\` within \`0.08..0.92\`, ~60px at 1080p)
  - Subtitle Bottom Zone: \`y: 0.87\` with \`kurzgesagt_clean\` preset (clean dark rounded translucent capsule \`rgba(10,14,31,0.74)\`, white text, \`#f9ed69\` Solar Yellow active word, \`strokeWidth: 0\`, \`maxWordsPerWindow: 6\`).
- **8px Spacing Scale**: Keep consistent card padding and separation (\`16px / 24px / 32px / 48px / 64px\`) — never let cards or labels overlap focal illustrations or subtitles.

---

## 4. 5-Act Educational Narrative Structure & Pacing

Structure explainer videos into **5 distinct rhythmic acts**:

1. **Hook (10% of runtime — 3 to 6s)**:
   - Open with a surprising question, mind-bending number, or visual paradox.
   - Example: Big centered \`kurzgesagt_bird\` + glowing \`lightbulb\` or \`earth\`, with a 3-word \`kinetic_title\` and immediate spring pop.
2. **Intro / Framing (10% — 4 to 8s)**:
   - Establish the core question and stakes. Introduce the hero subject or topic world.
3. **Core Content (60% — 3 to 5 sub-beats of 4–8s each)**:
   - Break complexity into **3 digestible pillars** (Rule of 3).
   - Alternate visual mechanics every beat:
     - Beat A: Force / Mechanism Diagram (\`airplane\` + 4 \`force_arrow\` shapes + \`zoom_circle\`).
     - Beat B: Quantitative Evidence (\`bar_chart\` or \`line_chart\` + \`progress_bar\` + \`kurzgesagt_card\`).
     - Beat C: Microscopic / Macroscopic Scale Shift (\`dna\`, \`atom\`, \`brain\`, \`earth\` + \`leader_callout\`).
4. **Summary / Synthesis (15% — 5 to 10s)**:
   - Bring back the 2–3 key takeaways using clean \`kurzgesagt_card\` callouts or a unified diagram.
5. **Outro / Curated Wonder (5% — 3 to 5s)**:
   - Leave the viewer with an uplifting, memorable visual echo (e.g., \`kurzgesagt_bird\` waving beside \`earth\`) and clean fade out.

- **Narration Rate**: Aim for **120–160 words/minute** (~2.2–2.6 words/sec).
- **Scene Duration**: **3–8 seconds** per visual beat; shift framing, reveal a new callout, or transition smoothly (\`fade\`, \`wipe_right\`, \`parallax_wipe_25d\`) whenever the idea advances.

---

## 5. Storia Studio Native Kurzgesagt Asset Palette

Use these built-in, deterministic, GPU-rendered primitives directly in \`scenes[].layers\`:

### A. Procedural Vector Illustrations (\`type: "sprite"\`, \`proceduralProp\`)
- \`"kurzgesagt_bird"\` (aliases: \`"bird"\`, \`"duck"\`): Iconic round turquoise Kurzgesagt bird with 3-feather crest, animated flapping wing, golden diamond beak, expressive catchlight eyes, rose cheek blush, and walking orange feet.
- \`"lightbulb"\`: Exact glowing educational idea lightbulb with warm radial aura, internal filament glow, and metallic screw base.
- \`"atom"\`: Glowing nucleus with 3 animated orbital rings and orbiting teal/yellow/rose electrons.
- \`"dna"\`: Animated rotating double-helix strand with color-coded base-pair rungs.
- \`"airplane"\`: Clean flat-geometric commercial jet profile (ideal centerpiece for the canonical 4-Force Aerodynamics Diagram).
- \`"gear"\`: Precision 8-tooth rotating mechanical cogwheel with inner hub highlight.
- \`"brain"\`: Layered coral/rose cerebral hemispheres with pulsing neural synaptic sparks.
- \`"earth"\`: Flat-geometric planet Earth with turquoise oceans, lush continents, drifting cloud bands, and atmospheric rim halo.

### B. Animated Data-Viz & Diagram Shapes (\`type: "shape"\`, \`shape\`)
- \`"force_arrow"\`: Glowing directional vector arrow with chevron head and subtle pulse (set \`fill\` to \`#4facfe\` Lift, \`#fa709a\` Gravity, \`#38ef7d\` Thrust, \`#eb3349\` Drag; rotate via \`transform.rotation\`; add label via \`text\`).
- \`"bar_chart"\`: Staggered spring-animated multi-bar infographic chart with baseline and glowing top caps.
- \`"line_chart"\`: Animated smooth growth/trend curve drawing left-to-right with gradient area fill and glowing data nodes.
- \`"progress_bar"\`: Sleek rounded pill gauge filling smoothly with animated percentage glow.
- \`"zoom_circle"\`: Scientific magnifying-lens detail circle with crisp glowing border, cross-reticle ticks, and subtle glass highlight.
- \`"leader_callout"\`: Precision elbow pointer line from anchor dot to a rounded annotation badge (\`text\` prop).

### C. Text & Headline Layers (\`type: "text"\`)
- \`variant: "kinetic_title"\` / \`variant: "free"\`: Clean borderless geometric \`Inter\` typography floating directly over the scene (\`strokeWidth: 0\`, \`uppercase: false\`, zero dark card boxes).
- \`variant: "stat_pop"\` / \`"odometer_stat"\`: High-impact animated scientific metrics without heavy container boxes.

### D. Character Rig (\`renderStyle: "kurzgesagt"\`)
- Clean lineless flat-geometric human presenter with exact 50/50 light-shadow circular head split, crown highlight, and 2-tone pill limbs (auto-selected when \`animationStyle: "c2_kurzgesagt"\`).

### E. Motion & Spring Easings
- Use \`springSmooth\` for cards, backgrounds, and diagrams.
- Use \`springSnappy\` for \`force_arrow\`, \`leader_callout\`, and text reveals.
- Use \`springBouncy\` sparingly for the \`kurzgesagt_bird\`, \`lightbulb\` pop-ins, and delightful punctuation beats.
- Transitions: prefer smooth \`fade\` (0.35–0.45s) or gentle \`zoom_in\` / \`parallax_wipe_25d\` — avoid harsh glitch/VHS cuts.

---

## 6. Pre-Export Quality Checklist (\`video-skill\` Standard)

Before rendering or exporting any \`c2_kurzgesagt\` project, verify:
1. [ ] **Topic Palette Cohesion**: Background uses one of the 4 Kurzgesagt worlds (\`kurzgesagt_cosmos\`, \`kurzgesagt_ocean\`, \`kurzgesagt_biology\`, \`kurzgesagt_energy\`) with ≤ 3 saturated accent colors per scene.
2. [ ] **Zero Wall-of-Text Slides**: Every scene communicates visually via sprites, characters, or data-viz shapes; text cards contain ≤ 5–7 words.
3. [ ] **No Thumbnail Syndrome**: Focal illustration fills ≥ 40–60% of the safe area; icons and callouts are immediately legible on mobile screens.
4. [ ] **Clean Subtitles**: \`kurzgesagt_clean\` preset active at \`y: 0.87\` with zero overlap against bottom charts or feet.
5. [ ] **Zero Overlap & Safe Margins**: All cards, \`leader_callout\` badges, and \`force_arrow\` labels stay inside \`0.08..0.92\` safe bounds with generous breathing room.
6. [ ] **Continuous Living Motion**: Smooth progressive reveals + subtle ambient float/particles + gentle camera drift — zero frozen frames.
`;

export const BUILTIN_DIRECTION_GUIDES: Record<string, string> = {
  "c2-kurzgesagt.md": C2_KURZGESAGT_GUIDE,
};
