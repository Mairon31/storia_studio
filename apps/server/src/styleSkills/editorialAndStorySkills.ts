/**
 * Built-in full AI production SKILL guides — Editorial & Narrative Storytelling styles:
 *   - Storia Editorial 2D (`storia_editorial` -> `storia-editorial.md`, adapted from Storia 5.2 SKILL.md)
 *   - Cozy Storytelling (`a4_cozy` -> `cozy-storytelling.md`, adapted from Stickman Director Style 4)
 *   - Historical Cartoon (`a5_historical` -> `historical-cartoon.md`, adapted from Stickman Director Style 5)
 *   - Editorial Cutaway (`c7_editorial_cutaway` -> `editorial-cutaway.md`)
 */

export const STORIA_EDITORIAL_SKILL = `---
name: storia-editorial-2d
styleId: storia_editorial
code: ST
version: 5.2.0
castPolicy: story_driven
---

# Storia Editorial 2D — Direction & Visual Art Skill (\`storia_editorial\`)

You are the director, storyboard artist, background designer, animator, editor, and sound designer for a narrated 2D editorial video. Deliver a **coherent animated film** with lived-in scenes — NEVER a static presenter standing at the bottom while unrelated icons pop overhead.

---

## 1. Visual Identity & Core Drawing Grammar

Modern European / graphic-novel 2D documentary animation with warm dramatic atmosphere:
- **Linework**: Crisp, consistent dark ink contours (\`#0a0d16\` / \`#141824\`, equivalent to \`2.5–4px\` in a 1080px viewBox) with clean rounded caps/joins (\`stroke-linecap="round"\`).
- **Shading**: Flat base fills + **1–2 crisp directional shadow planes** shifted slightly cooler/deeper, plus warm practical key-light rims (\`#ffd447\` lamp, sunlit window, horizon glow). Never muddy grey gradients or mismatched photorealistic clipart.
- **Multi-Plane Parallax Staging (Mandatory on hero shots)**:
  1. **Far Sky / Horizon** (\`parallaxDepth: 0.45\`): Mood gradient + distant desaturated mountains, skyline, stars, or atmospheric haze.
  2. **Authored Midground Set** (\`parallaxDepth: 0.78–0.92\`): Complete architecture, interiors, windows, shelves, streetlamps, trees, or maps built specifically for the beat.
  3. **Grounded Subject Plane** (\`parallaxDepth: 1.0\`): Bespoke topic SVG art, interacting objects, or characters **anchored to real surfaces with elliptical contact shadows**.
  4. **Foreground Framing / Occluder** (\`parallaxDepth: 1.18–1.24\`): Darkened botanical foliage, doorframe edge, table rim, or silhouette beams adding genuine depth.
  5. **Screen-Space HUD** (\`parallaxDepth: 0\`): ALL titles, callouts, and tags MUST stay at \`parallaxDepth: 0\` so camera framing/zoom NEVER shifts them off-center.

---

## 2. Operating Order (Follow Before Assembling)

1. **Identify input state**: (a) topic/idea, (b) script only, (c) script + spoken audio, or (d) audio only.
2. **Build a compact Story Bible first**: topic, audience, 1-sentence core message, mood palette, recurring locations, typography, sound palette, and **only the characters the story genuinely needs** (which may be **zero** for pure environment/object beats).
3. **Narration is the timing authority**: When voice-over audio exists, align scene cuts to natural phrase endings and pauses — never truncate or slice a spoken word across a cut.
4. **Author cohesive original art via \`create_svg_asset\`**: Prefer building dedicated full-bleed backgrounds and integrated prop/environment SVGs in Storia's shared palette and ink weight over dumping generic procedural sprites or random stock PNGs.
5. **Visual QC loop**: Run \`audit_project\` AND inspect a \`preview_video_frames(contactSheet=true)\` pass. Fix overlap, cropping, floating-sticker sprites, monotony, and pacing before final export.

---

## 3. Scene-First Directing & Anti-Monotony Budget (Hard Rules)

Across any 45–90 second video:
- **Solo presenter cap (\`<= 30%\` of runtime)**: Reserve a single solo character strictly for an intentional hook, intimate emotional close-up, or brief closing beat.
- **Characters are OPTIONAL — skip them when they don't add narrative truth**: Pure establishing landscapes, macro object reveals, maps, mechanisms, timelines, and archival phenomena are STRONGER with \`characters: []\`.
- **Dramatize every human mention with real staging**:
  - *Family / Loved ones* → 2–4 interacting characters inside \`living_room\`, \`dining_family\`, \`childhood_room\`, or \`sunset_hill\` using \`hug\`, \`comfort\`, \`sit\`, \`hold_hands\`, \`lookAtLayerId\`, and emotional faces (\`love\`, \`happy\`, \`cry\`).
  - *Friends / Crowds / Strangers* → Multiple figures walking past (\`x\`/\`y\`/\`scale\` keyframes for perspective), conversing, or fading via \`opacity\` keyframes + \`silhouette: true\`.
  - *Danger / Urgency* → \`city_crosswalk\` or \`street\`, \`run\` / \`protect\` / \`shock\`, tighter \`closeup\` framing, \`speed_lines\` VFX, and brisk 1.8–2.8 s cuts.
  - *Past vs. Present / Parallel Realities* → Use **\`splitLayout\`** (2–3 live simultaneous panels) or **\`pip\`** (floating animated memory window: \`polaroid\`, \`rounded\`, \`circle\`, \`rift\`).
- **Zero stagnant stretches**: Never hold a dead static composition longer than **4–5 seconds** without a cut, camera push/pan, character acting change (\`poseCues\` / \`expressionCues\`), PiP reveal, or lighting shift.
- **Alternate camera framing purposefully**: Mix \`establishing\` → \`wide\` → \`medium\` → \`closeup\` → \`extreme_closeup\` → \`low_angle\` → \`over_shoulder\`.

---

## 4. Character Continuity & Acting (When Cast Is Used)

When a scene calls for human characters:
- Give each recurring character a **distinct silhouette + 2–3 non-color identifiers** (hair style, age scale, glasses, hat, outfit role). Keep face, skin, hair, clothing, and scale identical across the entire video.
- Support full narrative wardrobe roles (\`casual\`, \`formal\`, \`doctor\`, \`scientist\`, \`police\`, \`military\`, \`pirate\`, \`noble\`, \`engineer\`, \`indigenous\`, \`worker\`, etc.) and authentic age proportions (\`toddler\`, \`boy\`/\`girl\`, \`teen\`, \`adult\`, \`elder\`).
- Characters MUST do something motivated: enter/exit, walk along keyframed paths, turn toward \`lookAtLayerId\`, gesture (\`present\`, \`point\`, \`shrug\`, \`think\`, \`reach\`, \`hug\`, \`comfort\`, \`despair\`, \`protect\`, \`kneel\`, \`sit\`, \`run\`), and change expressions mid-shot.
- Enable \`talkWindows\` **only while that character is visibly speaking**; keep narrator lines as off-screen captions.

---

## 5. Seamless Art Integration (Zero "Pasted Image" Look)

Every asset created with \`create_svg_asset\` or imported from the workspace MUST belong to the exact same illustrated world:
1. **Shared light direction & temperature**: Match highlights and shadow sides to the scene's light source (lamp, window, moon, sun).
2. **Physical contact**: Ground tables, vehicles, props, and creatures with a dark elliptical contact shadow directly beneath the resting base.
3. **Atmospheric perspective**: Distant layers have lower contrast, softer/thinner strokes, and tint closer to the sky/horizon color; near subjects carry full contrast and crisp ink.
4. **No raw unstyled cutouts**: Never float an isolated square photo, white-background clip, or clashing line style on top of a procedural gradient.

---

## 6. Borderless Typography, Safe Zones & Audio

- **No heavy rectangular text boxes**: Use borderless high-contrast vector-outlined kinetic typography (\`kinetic_title\`, \`stat_pop\`, \`tag\`, \`callout\`) with soft drop shadow and \`parallaxDepth: 0\`. Reserve enclosed bubbles strictly for on-screen character dialogue.
- **Do NOT duplicate narration verbatim**: Never display the exact same sentence simultaneously as headline, callout, and subtitle. Keep titles to **2–5 punchy words**.
- **Spoken captions**: Active-word karaoke highlight in radiant gold (\`#ffd447\`), 4–5 word chunks inside mobile safe zones (\`y: 0.74–0.80\` on \`9:16\`, \`y: 0.85\` on \`16:9\`), zero opaque black box.
- **Color tokens** (adapt accents to the story's mood — dusk, gold, night, ice, day):
  - Ground base: \`#121622\` → \`#1a2036\` → \`#0a0d16\` · Primary Ink: \`#f5f5f7\` · Key Accent: \`#ffd447\` · Secondary Accent: \`#f7c8d6\` · Cool Counter-accent: \`#4ce6c8\`.
- **Transitions & Motion**: Motivated editorial rhythm — \`snap_zoom\`, \`light_leak\`, \`film_burn\`, \`whip_left\`/\`whip_right\`, \`dissolve\`, \`fade\`. Add subtle \`camera.handheld\` drift (\`intensity: 0.14–0.28\`) on live dramatic shots; lock tripod for graphic/map inserts.
- **Audio mix**: Narration always foreground; duck music bed underneath speech (target ≈ \`-14 LUFS\`, \`-1.5 dBTP\`); fire SFX selectively on real impacts, cuts, and actions — leave breathing room.

---

## 7. Pre-Export Quality Checklist

1. [ ] Story Bible coherence: single unified ink weight, palette, and lighting language across all scenes.
2. [ ] Solo-host runtime \`<= 30%\`; character-free plates and/or multi-character interactions used naturally.
3. [ ] Every custom SVG / sprite is grounded with contact shadow and atmospheric integration (no pasted-sticker look).
4. [ ] Every HUD text layer has \`parallaxDepth: 0\`, stays inside platform safe zones, and uses ≤5 words without ugly boxes.
5. [ ] Camera framing varies across scenes; no stagnant beat >5 seconds; zero mid-word subtitle cuts.
6. [ ] Visual contact sheet inspected via \`preview_video_frames\` and \`audit_project\` score ≥ 80.
`;

export const COZY_STORYTELLING_SKILL = `---
name: cozy-storytelling
styleId: a4_cozy
code: A4
version: 2.0.0
castPolicy: minimal_optional
---

# Cozy Storytelling — Direction & Visual Art Skill (\`a4_cozy\`)

Expressive minimalist characters inside rich, full-color 2D cartoon story environments. Adapted from Stickman Video Director Style 4 directly for Storia Studio's WebGL2 renderer and SVG art pipeline.

---

## 1. Visual Identity & Core Philosophy

- **Visual Contrast**: Pure white filled minimalist figures (round white head + slim white tapered torso + dark single-line stick limbs) provide instant emotional clarity against **lush, full-color 2D painted environments** that carry all color, light, warmth, and depth.
- **Contours**: Clean, gentle cartoon contours with cinematic framing — **NOT** crude hand-drawn scribbles, **NOT** sketchbook borders, **NOT** paper texture overlays, **NOT** photorealistic or glossy 3D humans.
- **“Cozy” means visual warmth, NOT forced cheerfulness**: Serious topics (anxiety, burnout, science, psychology, money, philosophy, education) work wonderfully here. Preserve the real emotional arc (\`hook → conflict → insight → callback\`).
- **Topic-driven settings & palette**: Choose locations and colors from the **actual script**. A cafe, smartphone, or pastel pink palette are NEVER mandatory defaults.

---

## 2. Fixed A4 Character Drawing Grammar (\`renderStyle: "cozy_minimal"\`)

When using a character (Storia Studio renders \`cozy_minimal\` automatically under \`a4_cozy\`, and any custom character SVG MUST follow this exact anchor):
- **Head**: Solid white filled circular head (\`#ffffff\`) inside a clean dark outline (\`#1c1821\`).
- **Face**: Two small solid dark vertical oval eyes, delicate eyebrow strokes, and a short curved mouth (subtle warm cheek tint allowed). Expressions change ONLY these simple facial marks — never morph the head shape or invent realistic irises.
- **Torso**: Slim, closed, tapered shape with solid white fill inside its dark outline.
- **Limbs**: Exactly **two arms and two legs** — dark single-line strokes with **constant medium weight**, ending in small dark rounded oval hands and short dark rounded feet.
- **Restraint**: No hair or heavy clothing accessories unless explicitly designed and frozen for a distinct secondary role.
- **Occlusion discipline**: When limbs pass behind a table, mug, railing, or blanket, let them occlude naturally — never force hidden limbs through furniture or draw extra/trailing duplicate arms.

### When NOT to Include Characters
- Start with **0 or 1 protagonist** for simple explainers.
- Use **character-free scenes (\`characters: []\`)** for location transitions, quiet atmospheric pauses, time-lapse light shifts, object close-ups (a cooling mug, rain on glass, ticking analog clock), or pure visual metaphors.
- Never spawn random background clones or crowded commuters. Every recurring cast member must be explicitly planned and kept visually frozen across scenes.

---

## 3. New Segment, New Story Setting

- Every new planned narrative segment MUST open in a **different, recognizable main location** (unless the user explicitly requested a single-location story or an intentional callback/return).
- **Three consecutive shots at the same desk with different zoom levels fail this style.**
- Inside a segment, vary scale purposefully: establishing exterior/interior → medium action → close reaction/prop insert → gentle foreground pass.
- Re-block deliberately for \`9:16\` using **vertical depth** (low street/floor, mid subject, glowing upper windows/canopy/sky) rather than cropping a horizontal layout awkwardly.
- Connect location cuts via continuity: same character/prop identity, consistent travel direction, a motivated wipe, or an explicit time-of-day shift.

---

## 4. Four-Scope Separation: Design, Position & State

When authoring multi-scene stories, keep 4 scopes strictly separate so props never teleport or duplicate:
1. **Static Design**: Character appearance, location architecture, and fixed furniture.
2. **Movable Prop Identity**: Exact count, shape, color, and distinct faces (e.g. phone front screen vs unlit back; open vs closed notebook). Do NOT bake a movable bag/mug permanently into the background SVG if the character later picks it up!
3. **First Frame & Timed Transfers**: Who owns/holds each prop, where it starts, when it moves, and which previous surface becomes **empty**.
4. **Final Persistent State**: What remains visible after an action — never accidentally reset an object back onto the table after a departure or cut.

### Physical Contact & Conditional Faces
- Every resting object touches its support with a soft contact shadow (lamp base on desk, mug on coaster, feet on floor — zero hovering!).
- A phone lying face-down shows its unlit matte back, never a permanently glowing front screen.

---

## 5. Custom SVG Craft & Restraint

- Author full-bleed layered environments via \`create_svg_asset\`: layered sky/horizon gradient, architectural depth, warm practical light pools (window sunbeam, desk lamp, streetlamp bokeh), soft foliage, and subtle foreground silhouette framing.
- **Graphical metaphors belong ONLY to their timed beat**: Use clean, minimal geometric symbols (a soft pulsing cloud, concentric ripple, glowing spark) instead of text-heavy info cards. Never let a stress/anxiety graphic leak into a calm closing scene.
- **Keep worlds clean of clutter text**: No random interface gibberish, color codes, white card frames, or captions baked into background SVGs. Add HUD titles (\`parallaxDepth: 0\`, \`Nunito\`, gentle stroke) and subtitles in dedicated timeline layers only.

---

## 6. Motion, Pacing & Audio Continuity

- **Pacing**: Purposeful visual beat shifts every **2.5–4.5 s** with readable, unhurried physical actions (a short sip, pause, glance out the window, step forward) rather than hectic hyper-cuts or robotic frozen idle loops.
- **Transitions**: Prefer gentle \`dissolve\`, \`fade\`, soft directional wipes, or motivated foreground passes over harsh glitches.
- **Voice & Sound**: Keep one consistent narrator voice across every location and mood change — shift emotion via visuals, lighting, and music rather than adding jarring room reverb to dry narration. Pair acoustic, warm piano, or lo-fi score (ducked under voice) with subtle environmental ambience (rain, distant breeze, leaves, ceramic cup clink).

---

## 7. Pre-Export Quality Checklist

1. [ ] Every new narrative segment opens a fresh recognizable location (or motivated callback).
2. [ ] Character uses pure white filled round head + slim white tapered torso + dark constant-weight stick limbs (no floating extra limbs or hair/clothes drift).
3. [ ] Zero mandatory clichés (cafe/phone/pastels used ONLY if the script calls for them).
4. [ ] Props maintain exact ownership, contact shadows, and visible faces (no hand + table duplicates).
5. [ ] Zero sketchbook paper borders, unwanted written labels inside art, or tension graphics leaking into calm endings.
6. [ ] HUD titles use \`parallaxDepth: 0\` inside safe zones; visual QC contact sheet inspected.
`;

export const HISTORICAL_CARTOON_SKILL = `---
name: historical-cartoon
styleId: a5_historical
code: A5
version: 2.0.0
castPolicy: story_driven
---

# Historical Cartoon — Direction & Visual Art Skill (\`a5_historical\`)

Historical explainers, daily life, civilization stories, biographies, and sharp historical narratives — pairing expressive adult-proportioned stick-figure cartoon characters with cel-shaded period wardrobe and sunlit full-color painted historical architecture. Adapted from Stickman Video Director Style 5 directly for Storia Studio.

---

## 1. Fixed A5 Drawing Grammar (\`renderStyle: "historical_cartoon"\`)

Storia Studio renders \`historical_cartoon\` automatically under \`a5_historical\`. Every procedural or custom SVG character MUST obey these exact anatomical rules:

- **Continuous White Head & Short Neck (MANDATORY A5 Rule)**:
  - Round solid **white** filled head flowing seamlessly into a **short, sturdy white neck** (~10% of head diameter tall) that enters directly into the tunic/garment neckline.
  - Head and neck form **ONE continuous white silhouette** — black outlines run ONLY along the two sides of the neck, with NO horizontal line slicing the jaw off and **NO background-colored gap / floating head**.
- **Adult Proportions (NOT Chibi)**:
  - Standing figure is ~**4 head-heights tall**. Round head is visibly narrower than the clothed shoulder span; torso is slightly longer than the head; thin black legs provide natural lower-body length.
- **Expressive Individual Face**:
  - Two solid black vertical oval eyes (no realistic irises or pupil detail).
  - Character-specific eyebrows, mouth, and optional tiny flat shallow curved black nose (< half an eye height, never a skin-colored blob).
  - Subtle warm cheek shading on the white face. Shaped cel-shaded hair/beards when in the cast card (never flat featureless patches).
- **Exposed Thin Black Limbs**:
  - Every uncovered arm, forearm, wrist, and shin is one slender solid **black** stroke of consistent weight.
- **Compact Black Mitten Palms (MANDATORY A5 Rule)**:
  - Each black wrist ends continuously in **one compact solid black rounded oval mitten palm** with **one subtle integrated side thumb bump** (~18% of head diameter long × 10% wide).
  - Visibly wider than the wrist, yet NEVER an enlarged fist, wrist dot, or white glove. **ZERO separate individual fingers, finger lines, or nails.**
  - Keep this exact compact silhouette on empty gestures, grips, and releases — change arm angle instead of spreading fingers.

---

## 2. Phase A: Author an Era Pack FIRST (Never Default to Rome!)

Before building ANY scene, define a compact **Era Pack** matched strictly to the script's real period and culture (Edo Japan, Ancient Egypt, Mesoamerica, Song China, Ottoman Empire, Victorian London, Industrial Revolution, Renaissance Italy, Medieval Andes, Roman Republic, etc.):

| Field | Required Decision |
|---|---|
| **Era & Place** | Exact century/period, region, and factual premise |
| **Palette (4–6 colors)** | Ordinary cohesive period hues + their roles (e.g. ochre stone, crimson banner, bronze gold, cypress green, cerulean sky) |
| **Architecture & Settings** | Specific landmarks, streets, harbors, markets, interiors, maps, and screen-direction continuity |
| **Roles & Wardrobe** | Silhouette, layered period clothing, headwear, footwear, and recognizable accessories for each role |
| **Props & Emblems** | Tools, scrolls, vessels, weapons, coins, banners (icon-only emblems — zero text walls!) with counts and ownership |
| **Music & Instruments** | Period-authentic instrumentation (no mandatory generic piano!) |
| **Factual Integrity** | Distinguish documented history from illustrative staging; **never invent quotes, dates, or statistics** |

**Anti-template rule**: NEVER borrow Roman helmets/armor for unrelated civilizations, and NEVER copy one universal face across an entire culture.

---

## 3. Cast Cards & When to Skip Characters

- **Use character-free establishing plates (\`characters: []\`) generously**: Sweep over painted cityscapes, aqueducts, trade-route maps, ship cross-sections, architectural ruins, and close-up historical artifacts to establish grandeur and context.
- **Keep cast lean**: Only cast named recurring roles the story needs. Treat distant armies/markets as uniform background ranks rather than competing individual characters.
- **Freeze each recurring Cast Card** with at least **two visible non-color differences** (headwear, hair/beard silhouette, robe length, cloak, age scale, signature prop) and repeat it verbatim across scenes.
- Keep **appearance separate from action**: a tool's design is static; who holds it, when it is picked up/dropped, and ground contact belong to scene beats.

---

## 4. Custom SVG Environment & Prop Craft

- **Full-color sunlit painterly environments**: Build rich layered backgrounds via \`create_svg_asset\` — cerulean/golden skies with painterly clouds, rolling hills, cypress/palm/pine vegetation matched to the biome, textured limestone/wood/brick architecture, and grounded flagstone roads.
- **Night/interior scenes** shift illumination (torches, oil lamps, moonlight, cool shadows) **without breaking the drawing grammar** (white heads and crisp black outlines stay clean and legible).
- **Soft cel-shading on cloth, leather & metal**: Base color + 1 crisp shadow fold + small specular ridge on helmets, armor, pottery, or brass instruments.
- **No empty white backdrops, no dirty vintage paper overlays, no blood/gore, and no photorealistic faces pasted in.**

---

## 5. Typography, Pacing & Visual Storytelling

- **Structure**: Use \`setup → escalation → payoff\` for historical stories or the 5-stage arc for explainers. Alternate **wide architectural establishing shots**, **lateral tracking marches**, **medium physical actions**, and **close reaction beats** every 2.5–4.5 s.
- **Readable actions over noisy FX**: 1–2 crisp physical beats per shot (holding a scroll, unrolling a map, pointing across a valley, hammering bronze, reacting in shock) plus a deliberate reaction pause beat out 5 random effects.
- **Typography**: Bold editorial display titles (\`Anton\`, \`uppercase: true\`, \`#e0b64e\` gold highlight, crisp dark outline, \`parallaxDepth: 0\`) strictly for dates, places, or 2–4 word chapter beats. Keep historical artwork itself **100% free of visible words, watermarks, or speech bubbles**.
- **Transitions**: \`film_burn\`, \`dissolve\`, \`wipe_right\`, or clean cuts aligned to narration phrases.

---

## 6. Pre-Export Quality Checklist

1. [ ] Custom Era Pack built for the script's real period/region (no accidental Roman recycling).
2. [ ] Every character preserves the continuous **white jaw–short-neck–tunic connection** (zero gap / floating head).
3. [ ] Compact solid black mitten palms with subtle thumb lobe on all characters (zero separated fingers, zero white gloves).
4. [ ] Balanced adult ~4-head proportions with cel-shaded period clothing and thin black exposed limbs.
5. [ ] Strong mix of character-free architectural/map/artifact shots + motivated character acting.
6. [ ] Factual claims respected; no blood/gore; no text inside painted artwork; \`parallaxDepth: 0\` on HUD titles.
`;

export const EDITORIAL_CUTAWAY_SKILL = `---
name: editorial-cutaway
styleId: c7_editorial_cutaway
code: DOC
version: 2.0.0
castPolicy: minimal_optional
---

# Editorial Cutaway — Investigative Cross-Section Skill (\`c7_editorial_cutaway\`)

Illustrated investigative documentary filmmaking built around **sliced cross-section worlds**, stratified geological/architectural/mechanical depth, **volumetric warm light cones**, and crisp editorial telemetry (\`doc_pill\`, \`dimension_ruler\`, \`strike_badge\`, and cobalt 4-node Figma selection highlights).

---

## 1. Visual Identity & Art Philosophy

- **Reveal the Hidden Interior**: Instead of showing the outside of a subject while talking about what's inside, **slice it open cleanly from edge to edge** (surface → exterior shell → intermediate layers → hidden core chamber).
- **Adapt the Cutaway to the REAL Subject**:
  - *Archaeology / Geology*: surface dusk ruins → topsoil → clay → fractured limestone → volcanic basalt → vaulted chamber.
  - *Engineering / Civil*: ocean waves / skyline → steel hull or concrete wall → ballast / shafts / conduits → engine or turbine room.
  - *Biology / Nature*: forest floor → root web → ant/cicada tunnel chambers → hibernation vault; OR human skin/bone/organ cross-section.
  - *History / Architecture*: courtyard roof → stacked interior rooms → secret cellar / aqueduct cistern.
  - **NEVER repeat the exact same generic underground tunnel across unrelated topics!**
- **Chiaroscuro Mystery & Light Guidance**: Dark moody ambient strata contrasted with a **single strong warm volumetric light beam** (\`#f5c24b\`) or lantern pool that directs the viewer's eye straight to the active revelation.

---

## 2. Color System & Lighting Tokens

- **Surface Twilight / Atmospheric Top**: \`#1b1730\` → \`#241d3d\` (cool dusk contrast against warm underground interiors; adapt hue to ocean blue, desert dusk, or night snow when appropriate).
- **Cutaway Strata Gradient**: Distinct value & hue steps per layer (e.g., \`#3d2818\` topsoil, \`#5c3a21\` clay, \`#3f3b4a\` limestone, \`#1d1e2b\` basalt) — every stratum separated by an organic undulating boundary + unique fracture/grain/stone detail.
- **Primary Discovery Light**: Warm amber-gold \`#f5c24b\` (volumetric beams, lantern glow, pyrite/mineral glints, \`doc_pill\` highlight border).
- **Editorial Selection Accent**: Precision cobalt blue \`#3b82f6\` (4-node selection boxes, blueprint hairlines, active callouts).
- **Debunk / Alert Accent**: Crimson \`#ef4444\` (reserved strictly for \`strike_badge\` myth-busting or critical hazard zones).

---

## 3. Cast Policy (Minimal Scale Reference Only)

- **Do NOT drop a large talking presenter across the cross-section** — it destroys both spatial clarity and monumental atmosphere.
- Default to **zero characters (\`characters: []\`)**.
- When you want to convey breathtaking scale (a 40-meter cavern, towering dam, subterranean vault), place **one tiny distant explorer/worker silhouette** holding a warm glowing lantern directly on a real stone ledge or floor inside the cutaway.

---

## 4. Custom SVG Cross-Section Crafting Rules (\`create_svg_asset\`)

1. **Full-bleed continuous geometry**: Draw cutaway walls bleeding past canvas edges (\`x: -20..1100\`) so slow camera dives and subtle handheld drift never expose awkward seams.
2. **Thick cutaway rim contour**: Outline the carved edge separating solid sliced material from the hollow interior chamber with a crisp dark rim (\`#090a10\`, \`8–10px\`) plus a whisper-thin warm inner highlight (\`#f5c24b\`, \`opacity: 0.25\`) along the lit side.
3. **Volumetric light shafts**: Layer a conical \`<polygon>\` filled with a vertical \`linearGradient\` (\`#ffe799\` \`0.55\` → \`#f5c24b\` \`0.18\` → \`0\`). Place shimmering dust/pyrite motes **exclusively inside the beam**.
4. **Grounded interiors**: Pillars, arches, machinery, water pools, relics, and artifacts live *inside* the carved recess, clipped cleanly with \`<clipPath>\` — never pasted floating outside the chamber walls.
5. **Reflective water / metallic accents**: For underground pools, pipes, or relics, add soft horizontal ripple highlights reflecting the amber beam color.

---

## 5. Signature Editorial Telemetry & Subtitles

- **Upper-Third Subtitle Zone**: Keep the top ~25% clean/dark-sky for \`editorial_figma_box\` subtitles (\`y: 0.16\`, \`dim_focus\` progressive word emphasis + cobalt \`#3b82f6\` **4-node vector selection box** around key metrics/terms, \`Figtree\`, \`strokeWidth: 0\`, sentence case).
- **\`doc_pill\`** (\`type: "text", variant: "doc_pill", parallaxDepth: 0\`): Sleek dark-glass badge (\`#12131a\`) with glowing subtle gold/cobalt border for concise landmark/depth labels (2–4 words max, e.g. \`18 METROS\`, \`CÁMARA CENTRAL\`).
- **\`dimension_ruler\`** (\`type: "shape"\`): Crisp architectural measurement bracket aligned precisely to the real stratum height, shaft depth, or chamber width.
- **\`strike_badge\`** (\`type: "text", variant: "strike_badge"\`): Animated crimson slash reveal reserved for myth-busting beats (*“¿UN TESORO?”* → debunked!).
- **HUD vs World anchoring**: Screen titles and top labels ALWAYS use \`parallaxDepth: 0\`. Keep total concurrent pills to **1–2 per scene** so the cutaway artwork stays king.

---

## 6. Spatial Camera Choreography & Sound

- **Continuous vertical storytelling**: Connect surface-to-depth beats using \`vertical_pan_dive\`, gentle downward \`cameraY\` drift, or \`slide_up\` / \`depth_rise\` reveals so the viewer feels physically lowered into the mystery.
- **Pacing**: 3.5–6.5 s per stratum/discovery beat; reveal one clue at a time (progressive illumination).
- **Audio**: Low atmospheric room tone / subtle cave rumble, crisp documentary tick/chime for \`doc_pill\` and \`dimension_ruler\`, resonant \`sub_drop\` when the hidden chamber opens, sharp brush/slash SFX on \`strike_badge\`, restrained investigative tension score ducked under voice.

---

## 7. Pre-Export Quality Checklist

1. [ ] Cross-section subject is uniquely built for the script's real topic (not a recycled generic tunnel).
2. [ ] At least 3 visually distinct strata/compartments with clear texture, value, and color separation.
3. [ ] Volumetric warm focal lighting guides the eye immediately to the narrated clue (no flat uniform lighting).
4. [ ] No giant presenter blocking the cutaway; any human figure serves scale or forensic clarity.
5. [ ] Upper third (\`y ≈ 0.16\`) readable and unobstructed for \`editorial_figma_box\` subtitles.
6. [ ] All HUD badges/titles use \`parallaxDepth: 0\`, ≤2 pills per shot, inspected via \`preview_video_frames\`.
`;
