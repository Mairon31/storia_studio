/**
 * Built-in AI Art-Direction & Production SKILL.md for:
 *   - Cartoon & 3D World (`c10_hybrid_2d3d`, code `C3D`)
 *
 * Adapted for Storia Studio from `mromidev/claude-animated-shorts` (MIT / open skill:
 * "2D characters in a colourful 3D world" — measured lighting, dual-ink contract,
 * superellipse bean-head characters, gliding cameras, selective DOF, and viral true-story pacing).
 * All characters, scripts, and artwork authored under this skill must be 100% original.
 */

export const CARTOON_3D_WORLD_SKILL = `---
name: cartoon-3d-world
styleId: c10_hybrid_2d3d
code: C3D
version: 1.0.0
origin: mromidev/claude-animated-shorts (adapted for Storia Studio)
description: Direct viral 55–70 s animated story shorts pairing flat 2D bean-head cartoon characters (variable plum ink #241726, deadpan lidded eyes, thin single-stroke limbs, ink-dot hands) inside vivid painted 3D worlds with near-black #0b0a0c ink outlines, saturated skies, blue-violet shadows, selective optical DOF, gliding cameras, and zero film grain.
---

# Cartoon & 3D World (\`c10_hybrid_2d3d\` / \`C3D\`) — AI Art Direction SKILL

> **Core Philosophy:** Flat, crisp **2D bean-head cartoon cards** standing physically *inside* a **saturated, hand-painted 3D world with black ink outlines**. The magic comes from strict separation of the two ink systems, real directional sunlight tinting both world and 2D characters, smooth gliding camera choreography, and deadpan visual comedy grounded in real researched facts.

**Originality Rule:** Never copy existing channels' scripts, characters, or shots. Every story, cast member, voice, and SVG/3D set must be 100% original.

---

## 1. The Dual-Ink & Post-Processing Contract

The single fastest way to break this style is letting both world and characters share the same sloppy uniform black outline (or double-outlining 2D cards).

| Layer | Ink Color | Thickness & Weighting | Where Lines Appear |
|---|---|---|---|
| **3D Painted World** | Near-black \`#0b0a0c\` (or \`#030303\`) | ~3–5 px at 1080 wide (nearly constant with distance; ~5.1 px near → ~3.3 px far) | Silhouettes, depth jumps, and normal creases (≥35°). **NEVER** on wall-to-floor joins or the horizon line! |
| **2D Character Cards (\`NOINK\`)** | Dark plum \`#241726\` (range \`#201628\`–\`#2f1d28\`; warms under orange lamps to \`#5d2c19\`) | **Thick-thin variable ring**: median ~5% of head width, **2.9–3.5× thicker on the bottom/shadow side** (~64° bottom-right when lit from upper-left) | Around bean head, bean torso, hats, and bespoke 2D props. Inner brows/mouth ≈ 0.6–0.9×; clothing seams ≈ 0.4×. |

**Mandatory Post-Processing Rules:**
- **Composer order:** World ink → lens DOF blur → HDR bloom (only on emissives/sun/windows, threshold 1.0) → neutral tone-map → grade. (World ink runs *before* DOF so blurred backgrounds blur their ink cleanly!)
- **Film grain is OFF (\`filmGrain.enabled = false\`)!** Measured reference has zero grain; adding grain turns crisp painted surfaces into mush and quadruples MP4 file size.
- **No crushed blacks:** Day median luma ~0.57; non-ink darks stay around \`p5 ≈ 0.23\`.

---

## 2. Calibrated Lighting Presets (Change Light With Story Beats!)

Freeze the sun per shot, camera-relative, and shift lighting as the story progresses (e.g., noon establishing → golden-hour escalation/climax → deep night-blue for explanation or twist).

### Preset A — Vivid Day (Establishing / Comedy / Action)
- **Sun direction:** Side-back from screen right (\`az ≈ 55–75°\`, \`el ≈ 45–55°\`). Avoid flat front lighting behind the camera.
- **Sky gradient:** Deep cobalt top \`#3373cc\` → \`#4f8cdb\` → \`#6a9fe0\` → pale bright horizon \`#b8d0ec\` (~1.28× brighter at horizon).
- **Atmospheric fog:** Matches exact horizon color \`#b8d0ec\` (~15% blue haze on distant hills/buildings past 60 m).
- **Water palette:** Near turquoise \`#22a7b6\` → mid \`#167fb2\` → far cobalt \`#1a5596\`, wave crests \`#7ddfe8\`, crisp white specular glints.
- **Clouds:** Lit \`#fbf8f1\`, mid \`#e1e5f3\`, shade \`#c3cbe9\`.
- **Day shadows:** Same-surface shade ratio \`Y ≈ 0.49–0.52\` on wood (never 2× too dark or muddy grey!). Shadows stay **warm and slightly more saturated** (e.g., ochre wood \`#e3aa5c\` → \`#9f6f39\`, grass \`#6ca937\` → \`#518c27\`, metal \`#444a54\` → cool \`#32384c\`).
- **Character ground shadow:** Soft offset **contact blob** under the feet + subtle sun-direction tail.

### Preset B — Golden Hour / Sunset (Escalation / Tension / Climax)
- **Sun direction:** **Backlit low sun ahead in frame** (\`az ≈ 5–20°\`, \`el ≈ 7–15°\`), casting **long soft figure shadows toward the camera**.
- **Sky gradient:** Sunset (NOT muddy dusk) — horizon \`#ffd08a\` / \`#ffc47c\` → peach-orange \`#f7ae78\` → warm rose \`#c4848e\` → muted mauve top \`#8a6f8a\`. Sun disc \`#ffcf9e\` with subtle HDR bloom.
- **Golden shadows (CRITICAL!):** **Violet-blue shadows (\`#444380\` / \`#5b5173\` on warm orange ground \`#db9044\`) — NEVER muddy brown or dark olive!** In linear light, blue rises in shadow (\`B × 1.35–3.0\`).
- **Rim light:** Subtle **inner** warm rim on the sunlit edge of head/torso ONLY — never an offset outer halo copy (that turns hats into picture frames!).

### Preset C — Night & Interior Light Pools (Mystery / Pivot / Twist)
- Deep saturated navy-indigo sky/ambient with warm amber glowing window squares, street lamps, or hearth pools.
- **Light pools tint the 2D characters** when they step through them (e.g., pale window sash patch across the face or lavender moon tint \`#b1ace7\`). Characters are *lit by the scene*, never flat unlit pure emission.

---

## 3. Exact 2D "Bean-Head" Character Grammar (\`cartoon_bean_2d\`)

Use Storia Studio's built-in \`cartoon_bean_2d\` rig (or follow these exact measurements when authoring bespoke hero pose/expression SVGs via \`create_svg_asset\`):

### Proportions (NEVER Chibi!)
- **Adults:** **3.5 head-heights (HH)** tall — head \`1.0 HH\`, bean torso \`1.1 HH\`, legs \`1.4 HH\`. Torso width ≈ \`0.80 W\` (W = head width). *Avoid 2.7 HH thick-limb silhouettes — those read as cheap chibi stickers.*
- **Kids:** \`2.7–3.0 HH\` tall, legs \`1.0–1.15 HH\`.
- **Neck:** **None** — the bean head overlaps the top of the bean torso cleanly.

### Superellipse Bean Head
- **Aspect ratio:** Slightly wider than tall — **\`H/W ≈ 0.93–0.94\`** (NOT a tall oval!).
- **Contour shape:** Superellipse with slightly pointed crown (\`n_top ≈ 1.75\`), fuller jaw (\`n_bot ≈ 2.26\`), chin taper (\`egg ≈ -0.12\`), subtle \`+8–10%\` horizontal bulge on the facing side, and tiny per-character tilt (\`±2–4°\`).
- **Thick-thin plum ink ring:** \`w(θ) = w0 · (1 + 0.45 · cos(θ − θ_shadow))\`, thickest away from the key light (~64° bottom-right for upper-left light).
- **Face fill & crescent shading:** Bright face fill (off-white \`#fff9f5\` or warm cream skin \`#ffe2c2\`, median luma **~0.93** — never muddy grey/tan in shade!). Flat out to \`0.6 R\`, then a **soft painted radial shadow crescent** on the far side:
  - White heads tint gently lavender: \`×(0.92, 0.90, 0.96)\` (\`#fff8f2 → #ebe0ef\`).
  - Skin heads tint warm-peach: \`×(0.96, 0.86, 0.84)\` (\`#ffe2c2 → #f0c29e\`).

### Face Features (Measured Strict Rules!)
- **ZERO blush cheeks** (0/40 reference faces use pink cheek ovals!).
- **ZERO white catchlight dots** inside dark eyes!
- **Eye spacing:** Close and deadpan — **\`0.26 W\`** center-to-center (shifted \`+0.08 W\` toward the side the character faces).
- **Default eye (deadpan half-disc):** Crisp horizontal upper lid line (\`0.18 W\` wide) with a solid \`#241726\` half-disc resting underneath it.
- **Shock / alarm eyes:** Nearly touching white sclera circles (\`0.21–0.24 W\` diameter, tiny gap \`0.02 W\`) with tiny solid dark pupil dots (\`0.06 W\`).
- **Eyebrows:** Tapered dark plum strokes \`0.18 W\` long at \`y ≈ -0.20 W\`; lift one brow higher for skeptical deadpan charm.
- **Mouth:** At \`y ≈ +0.19 W\`, shifted toward facing side. Neutral = short tilted dash (\`0.10–0.14 W\`). Grin/grit = crisp **white teeth box with thin ink vertical dividers**; open shout interior = deep wine \`#5a1e28\`.
- **Nose / ears:** None in front view (at most a tiny tick on 3/4 turns; never a potato bump).
- **Blinks:** Every \`0.5–2.3 s\`, lasting ~4 frames at 30 fps.

### Thin Single-Stroke Limbs & Ink-Dot Hands
- **Legs:** **One single dark plum ink stroke ≈ \`0.055 W\` thick**, no bulky knees, slight curve, planted A-stance (\`feet ≈ 0.45 W\`, \`hips ≈ 0.30 W\`). Walk bob \`3–7%\`, lean \`1–7°\`.
- **Arms:** Single dark plum stroke ≈ \`0.05 W\`, emerging cleanly from torso sides.
- **Hands:** **Filled dark plum ink dots (\`0.10–0.12 W\` diameter)** — NO fingers, NO white gloves, NO oversized skin balls! Props are held directly by the ink dot.
- **Feet:** Short round-capped outward/forward strokes (\`0.18–0.24 W\` long, \`0.07 W\` thick) — avoid giant oval boots.

### Cast Policy (\`story_driven\`)
- Characters shine in dialogue, reactions, crowds, and absurd human dilemmas.
- **Drop characters (\`characters: []\`)** on wide 3D establishing town/harbor pans, physical mechanism analogies (bridges, gears, pendulum waves, pressure valves), close-up object inserts, and maps!

---

## 4. Painted 3D World & Bespoke SVG Crafting (\`create_svg_asset\`)

In Storia Studio, combine native 3D worlds (\`hybrid_3d_sanctuary\`, \`hybrid_2d3d_world\`, \`hybrid_3d_cyberstreet\`, \`diorama_25d_stage\`) with **custom full-bleed multi-plane painted SVG scenes & props** authored via \`create_svg_asset\`:

- **Muted authentic architectural albedos:** Dusty brick (\`#a84f48\`), warm cream (\`#efe2c8\`), ochre plaster (\`#e0a955\`), terracotta (\`#cf6f52\`), warm beige stone (\`#d8cbb2\`, saturation −35% below neon "storybook"), ochre wood planks with dark painted seams (\`#e3aa5c\` + \`#5a3b1a\`), dark desaturated iron (\`#353d4f\`). Never lemon-yellow walls or lavender-lit front faces!
- **Architectural detail:** Always give buildings **plinths, cornices, window sills, hoods, door steps, chimneys + terracotta pots**, and varied roof heights (\`7 / 8.4 / 9.8 m\` feel).
- **Trees & foliage:** Recolour warm olive/leaf greens (\`#5e9444\` / \`#73ad4e\`) — never raw teal placeholder greens.
- **Specular highlights:** Reserve crisp shiny specular pills **only for metal/glass** (brass pocket watches, cannons, copper pots, armor, iron bells, lanterns). Wood, stone, and coats stay matte-painted.
- **Unlit readable signs:** Any painted sign, map, or plaque hit by a side sun gets an **unlit pale face** so it never turns murky grey-blue.
- **Flat 2D comic effect cards** composited into 3D air: dust puffs, impact sparkles, water splashes, muzzle flashes, speed lines, music notes, sweat drops, light shafts — all drawn with crisp flat fills and plum ink.

---

## 5. Camera, Selective DOF & Motion Choreography

- **Hard cuts are rare!** Link beats with:
  - **Smootherstep glides** (18–40 frames) or **ease-out burst pans** (fast impulse decaying over 8–10 f).
  - **Continuous object-follow moves** (follow a letter, coin, cannonball, wave, or bird from A to B).
  - **6–8 frame crossfade dissolves (\`dof_blur_cross\`)** when changing time or location.
  - **Optional 4-frame white flash** right after the opening hook punchline.
- **ZERO static freezes!** Even during holds (~80% of screen time), keep a creeping push-in (**\`0.15–0.35 %/frame\`**, rising to \`0.6 %/frame\` on punch words).
- **Dutch tilts:** \`4–5°\` camera roll on shock, vertigo, falls, or ironic twists.
- **Impact shakes:** Flip sign every frame and decay sharply over ~7 frames. **NO mushy constant hand-held float.**
- **Selective Optical DOF (~1/3 of shots):**
  - Hook / close-ups / inserts: strong background blur (\`12–16 px\` equivalent at 1080), **focused on the front character's eyes**.
  - Medium shots: moderate blur (\`10–12 px\`).
  - Establishing wides & aerials: **0 blur (100% sharp!)**.
- **Foreground framing props (\`FOREGROUND\`):** Frame ~1/3 of shots with a soft-blurred, **clearly recognizable** near object (lantern bracket, stone archway, bridge post, rope rigging, door frame).
- **Reaction timing:** Every facial expression flip, prop snap, or impact kick lands **0–3 frames BEFORE** its trigger word in the voice-over!

---

## 6. Viral True-Story Script Formula (55–70 s, ~3.7 words/s)

Start voice on frames 1–4 — **zero intro, zero logo splash, zero "Hey guys", zero CTA outro**. Video ends deadpan on the last word.

1. **Paradox Hook (sentence 1, 10–16 words):** State an absurd real fact with stakes directly ("Seventy-four soldiers knocked down an iron bridge just by walking across it.").
2. **Setting (1–2 lines, present tense):** Year, concrete place, named everyman, civic pride.
3. **Escalation (3–6 beats):** Stakes climb; onlookers doubt/laugh (short punchy beats); weave 1–2 researched factual exaggeration jokes.
4. **Snap / Mystery Beat:** The exact moment it breaks, or a single crisp question ("Wait — how?").
5. **Pivot ("You see, …"):** Explain ONE physical/historical mechanism via an everyday analogy (a kid on a swing, dominoes, a boiling kettle).
6. **Consequence:** The real rule, law, or legacy it created.
7. **Deadpan Ironic Callback (1–2 short sentences):** Punchy twist ending on the final syllable.

- **Subtitles (optional):** Keep captionless when clean cinema is requested; when enabled, show **1–2 bold white sans words** at a time with thin crisp \`#0b0a0c\` outline (\`y ≈ 0.72\`), hard-swapping tightly to word timestamps.
- **Audio mix:** Steady, dry-wit single narrator tone; target \`-14 LUFS\` integrated; duck original rhythmic/march BGM under voice with crisp synthesized SFX synced to exact visual beats.

---

## 7. Verifier-Caught Readability Traps (Avoid Every Time!)

1. **Single-rope swing trap:** A swing drawn as one rope vanishing behind a child reads as a hanging! Always draw **two ropes to a wide plank** with the character between them and an A-frame clearing the arc.
2. **Lens-clipping props (<2 m):** Any floating hat, beam, or debris too close to a moving camera becomes an ugly cut-off blob. Re-check sight-lines along the entire glide path.
3. **"Green ball" bushes:** A foreground shrub clipped by the frame edge reads as a meaningless green blob — make foreground props cleanly recognizable silhouettes or remove them.
4. **Chest-height railings:** Raise the camera so bridge/balcony railings cross **legs**, never cutting horizontally through character torsos or faces.
5. **Picture-frame golden rims:** Never fake golden rim light by duplicating an offset orange silhouette behind a character — it turns hats into neon picture frames. Use a subtle **inner** edge highlight on head/torso only.
6. **Historical accuracy on flags & symbols:** Double-check period-correct colors/crosses so a generic red+yellow emblem doesn't read as an unrelated modern flag.
7. **Greyed-out signs:** Always paint sign faces unlit so side/back sunlight never kills contrast.

---

## 8. Pre-Export Look-Match QA Checklist

- [ ] **Dual ink clean:** \`#0b0a0c\` world lines on edges/creases only; \`#241726\` variable thick-thin plum ink on 2D bean-head characters (zero double outline).
- [ ] **Character proportions:** 3.5 HH adults, \`H/W ≈ 0.94\` bean head, \`0.26 W\` half-lidded eyes, **zero blush**, **zero eye catchlights**, thin \`0.055 W\` single-stroke limbs, solid ink-dot hands.
- [ ] **Lighting shifts & shadow color:** Day shadows stay warm/saturated; golden-hour shadows shift **violet-blue (\`#444380\`)**; characters carry contact blobs & scene light tint.
- [ ] **Camera & DOF:** Zero frozen holds (continuous slow push-in), reactions 0–3 f ahead of words, optical DOF on CU/MS (sharp wides), no handheld wobble.
- [ ] **Clean encode:** \`filmGrain\` OFF, no crushed blacks, 100% original story/cast/SVG art, readable unlit signs, railings below torso height.
`;
