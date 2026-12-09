// Auto-generated from lemomo-ai/lemo-opuscar (98 styles, excluding living-screencast / Clawd)
// Docs & extracted summaries: CC BY-NC 4.0 — Copyright (c) 2026 SecondFirst Pty Ltd (LemoLab)
// Cover frames (./style-covers/opuscar/*.jpg): CC BY 4.0 — see apps/server/data/opuscar/CREDITS.md
// Calibrated palettes, typography pairings & GPU shader renderHints crafted for Storia Studio.

import type { AnimationStylePreset } from "./styles.js";

export const OPUSCAR_ANIMATION_STYLE_IDS = [
  "opuscar_caption_news",
  "opuscar_newsreel",
  "opuscar_countdown",
  "opuscar_city_symphony",
  "opuscar_visual_investigation",
  "opuscar_kino_montage",
  "opuscar_telestrator",
  "opuscar_news_package",
  "opuscar_crayon_book",
  "opuscar_watercolor",
  "opuscar_impasto",
  "opuscar_urban_sketch",
  "opuscar_colored_pencil",
  "opuscar_one_line",
  "opuscar_whiteboard",
  "opuscar_chalkboard",
  "opuscar_sketchnote",
  "opuscar_stick_explainer",
  "opuscar_ipad_sketch",
  "opuscar_marker_paper",
  "opuscar_ink_wash",
  "opuscar_shadow_puppet",
  "opuscar_ukiyoe",
  "opuscar_papercut_red",
  "opuscar_paper_lantern",
  "opuscar_stained_glass",
  "opuscar_gilded_illumination",
  "opuscar_risograph",
  "opuscar_halftone_dossier",
  "opuscar_woodcut",
  "opuscar_engraving",
  "opuscar_silkscreen_poster",
  "opuscar_printed_long_take",
  "opuscar_pop_art",
  "opuscar_vintage_collage",
  "opuscar_swiss_motion",
  "opuscar_spy_titles",
  "opuscar_art_deco",
  "opuscar_pictogram_motion",
  "opuscar_bauhaus_shapes",
  "opuscar_flat_space_explainer",
  "opuscar_text_flash_cuts",
  "opuscar_silhouette_rhythm",
  "opuscar_blueprint",
  "opuscar_iso_infographic",
  "opuscar_teardown",
  "opuscar_hardcore_info",
  "opuscar_precise_mechanism",
  "opuscar_instruction_manual",
  "opuscar_pen_plotter",
  "opuscar_assembly_line_diagram",
  "opuscar_rubber_hose",
  "opuscar_cel_anime_80s",
  "opuscar_scifi_toon",
  "opuscar_midcentury_toon",
  "opuscar_comic_history",
  "opuscar_manga_panels",
  "opuscar_pixel_rpg",
  "opuscar_hd_2d",
  "opuscar_microgame",
  "opuscar_game_show",
  "opuscar_ascii_crt",
  "opuscar_silent_film",
  "opuscar_backrooms",
  "opuscar_scratch_film",
  "opuscar_double_exposure",
  "opuscar_dark_keynote",
  "opuscar_hologram_hud",
  "opuscar_desktop_flythrough",
  "opuscar_spreadsheet",
  "opuscar_one_bit_dither",
  "opuscar_circuit_board",
  "opuscar_firefly_pointillism",
  "opuscar_flow_field",
  "opuscar_oscilloscope_math",
  "opuscar_neon_tubes",
  "opuscar_brick_toy",
  "opuscar_paper_popup",
  "opuscar_tilt_shift",
  "opuscar_lowpoly_island",
  "opuscar_glass_product",
  "opuscar_memphis_diorama",
  "opuscar_isometric_picture_book",
  "opuscar_crayon_world",
  "opuscar_satellite_briefing",
  "opuscar_briefing_board",
  "opuscar_lidar_survey",
  "opuscar_microscope",
  "opuscar_archive_lighttable",
  "opuscar_security_xray",
  "opuscar_dark_documentary",
  "opuscar_thermal_camera",
  "opuscar_dataviz",
  "opuscar_white_model",
  "opuscar_data_physical",
  "opuscar_transit_map",
  "opuscar_map_explainer",
  "opuscar_pip_simulation"
] as const;

export type OpuscarAnimationStyleId = (typeof OPUSCAR_ANIMATION_STYLE_IDS)[number];

export interface OpuscarCategoryInfo {
  id: string;
  labelEn: string;
  labelEs: string;
  broad: "editorial" | "storytelling" | "stylized" | "infographic";
  count: number;
}

export const OPUSCAR_CATEGORIES: readonly OpuscarCategoryInfo[] = [
  {
    "id": "Edit & Documentary",
    "labelEn": "Edit & Documentary",
    "labelEs": "Edición y Documental",
    "broad": "editorial",
    "count": 8
  },
  {
    "id": "Painting & Illustration",
    "labelEn": "Painting & Illustration",
    "labelEs": "Pintura e Ilustración",
    "broad": "storytelling",
    "count": 5
  },
  {
    "id": "Sketch & Board",
    "labelEn": "Sketch & Board",
    "labelEs": "Boceto y Pizarra",
    "broad": "storytelling",
    "count": 7
  },
  {
    "id": "Traditional Crafts",
    "labelEn": "Traditional Crafts",
    "labelEs": "Artesanía Tradicional",
    "broad": "stylized",
    "count": 7
  },
  {
    "id": "Print & Printmaking",
    "labelEn": "Print & Printmaking",
    "labelEs": "Impresión y Grabado",
    "broad": "editorial",
    "count": 8
  },
  {
    "id": "Graphic & Type",
    "labelEn": "Graphic & Type",
    "labelEs": "Gráfico y Tipografía",
    "broad": "editorial",
    "count": 8
  },
  {
    "id": "Line Diagrams",
    "labelEn": "Line Diagrams",
    "labelEs": "Diagramas de Línea",
    "broad": "infographic",
    "count": 8
  },
  {
    "id": "Cartoons",
    "labelEn": "Cartoons",
    "labelEs": "Caricatura y Anime",
    "broad": "storytelling",
    "count": 6
  },
  {
    "id": "Games",
    "labelEn": "Games",
    "labelEs": "Videojuegos",
    "broad": "stylized",
    "count": 4
  },
  {
    "id": "Film & Tape",
    "labelEn": "Film & Tape",
    "labelEs": "Cine y Cinta",
    "broad": "editorial",
    "count": 5
  },
  {
    "id": "Screens & Interfaces",
    "labelEn": "Screens & Interfaces",
    "labelEs": "Pantallas e Interfaces",
    "broad": "infographic",
    "count": 5
  },
  {
    "id": "Light & Lines",
    "labelEn": "Light & Lines",
    "labelEs": "Luz y Líneas",
    "broad": "stylized",
    "count": 5
  },
  {
    "id": "3D & Miniature",
    "labelEn": "3D & Miniature",
    "labelEs": "3D y Miniatura",
    "broad": "stylized",
    "count": 8
  },
  {
    "id": "Instruments & Evidence",
    "labelEn": "Instruments & Evidence",
    "labelEs": "Instrumentos y Evidencia",
    "broad": "infographic",
    "count": 8
  },
  {
    "id": "Data & Maps",
    "labelEn": "Data & Maps",
    "labelEs": "Datos y Mapas",
    "broad": "infographic",
    "count": 6
  }
];

export const OPUSCAR_SLUG_TO_ID: Record<string, OpuscarAnimationStyleId> = {
  "caption-news": "opuscar_caption_news",
  "newsreel": "opuscar_newsreel",
  "countdown": "opuscar_countdown",
  "city-symphony": "opuscar_city_symphony",
  "visual-investigation": "opuscar_visual_investigation",
  "kino-montage": "opuscar_kino_montage",
  "telestrator": "opuscar_telestrator",
  "news-package": "opuscar_news_package",
  "crayon-book": "opuscar_crayon_book",
  "watercolor": "opuscar_watercolor",
  "impasto": "opuscar_impasto",
  "urban-sketch": "opuscar_urban_sketch",
  "colored-pencil": "opuscar_colored_pencil",
  "one-line": "opuscar_one_line",
  "whiteboard": "opuscar_whiteboard",
  "chalkboard": "opuscar_chalkboard",
  "sketchnote": "opuscar_sketchnote",
  "stick-explainer": "opuscar_stick_explainer",
  "ipad-sketch": "opuscar_ipad_sketch",
  "marker-paper": "opuscar_marker_paper",
  "ink-wash": "opuscar_ink_wash",
  "shadow-puppet": "opuscar_shadow_puppet",
  "ukiyoe": "opuscar_ukiyoe",
  "papercut-red": "opuscar_papercut_red",
  "paper-lantern": "opuscar_paper_lantern",
  "stained-glass": "opuscar_stained_glass",
  "gilded-illumination": "opuscar_gilded_illumination",
  "risograph": "opuscar_risograph",
  "halftone-dossier": "opuscar_halftone_dossier",
  "woodcut": "opuscar_woodcut",
  "engraving": "opuscar_engraving",
  "silkscreen-poster": "opuscar_silkscreen_poster",
  "printed-long-take": "opuscar_printed_long_take",
  "pop-art": "opuscar_pop_art",
  "vintage-collage": "opuscar_vintage_collage",
  "swiss-motion": "opuscar_swiss_motion",
  "spy-titles": "opuscar_spy_titles",
  "art-deco": "opuscar_art_deco",
  "pictogram-motion": "opuscar_pictogram_motion",
  "bauhaus-shapes": "opuscar_bauhaus_shapes",
  "flat-space-explainer": "opuscar_flat_space_explainer",
  "text-flash-cuts": "opuscar_text_flash_cuts",
  "silhouette-rhythm": "opuscar_silhouette_rhythm",
  "blueprint": "opuscar_blueprint",
  "iso-infographic": "opuscar_iso_infographic",
  "teardown": "opuscar_teardown",
  "hardcore-info": "opuscar_hardcore_info",
  "precise-mechanism": "opuscar_precise_mechanism",
  "instruction-manual": "opuscar_instruction_manual",
  "pen-plotter": "opuscar_pen_plotter",
  "assembly-line-diagram": "opuscar_assembly_line_diagram",
  "rubber-hose": "opuscar_rubber_hose",
  "cel-anime-80s": "opuscar_cel_anime_80s",
  "scifi-toon": "opuscar_scifi_toon",
  "midcentury-toon": "opuscar_midcentury_toon",
  "comic-history": "opuscar_comic_history",
  "manga-panels": "opuscar_manga_panels",
  "pixel-rpg": "opuscar_pixel_rpg",
  "hd-2d": "opuscar_hd_2d",
  "microgame": "opuscar_microgame",
  "game-show": "opuscar_game_show",
  "ascii-crt": "opuscar_ascii_crt",
  "silent-film": "opuscar_silent_film",
  "backrooms": "opuscar_backrooms",
  "scratch-film": "opuscar_scratch_film",
  "double-exposure": "opuscar_double_exposure",
  "dark-keynote": "opuscar_dark_keynote",
  "hologram-hud": "opuscar_hologram_hud",
  "desktop-flythrough": "opuscar_desktop_flythrough",
  "spreadsheet": "opuscar_spreadsheet",
  "one-bit-dither": "opuscar_one_bit_dither",
  "circuit-board": "opuscar_circuit_board",
  "firefly-pointillism": "opuscar_firefly_pointillism",
  "flow-field": "opuscar_flow_field",
  "oscilloscope-math": "opuscar_oscilloscope_math",
  "neon-tubes": "opuscar_neon_tubes",
  "brick-toy": "opuscar_brick_toy",
  "paper-popup": "opuscar_paper_popup",
  "tilt-shift": "opuscar_tilt_shift",
  "lowpoly-island": "opuscar_lowpoly_island",
  "glass-product": "opuscar_glass_product",
  "memphis-diorama": "opuscar_memphis_diorama",
  "isometric-picture-book": "opuscar_isometric_picture_book",
  "crayon-world": "opuscar_crayon_world",
  "satellite-briefing": "opuscar_satellite_briefing",
  "briefing-board": "opuscar_briefing_board",
  "lidar-survey": "opuscar_lidar_survey",
  "microscope": "opuscar_microscope",
  "archive-lighttable": "opuscar_archive_lighttable",
  "security-xray": "opuscar_security_xray",
  "dark-documentary": "opuscar_dark_documentary",
  "thermal-camera": "opuscar_thermal_camera",
  "dataviz": "opuscar_dataviz",
  "white-model": "opuscar_white_model",
  "data-physical": "opuscar_data_physical",
  "transit-map": "opuscar_transit_map",
  "map-explainer": "opuscar_map_explainer",
  "pip-simulation": "opuscar_pip_simulation"
};

export const OPUSCAR_STYLE_PRESETS: Record<OpuscarAnimationStyleId, AnimationStylePreset> = {
  "opuscar_caption_news": {
    "id": "opuscar_caption_news",
    "code": "O01",
    "name": "Caption News",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "caption-news",
    "opuscarNum": "01",
    "opuscarCategory": "Edit & Documentary",
    "opuscarCategoryEs": "Edición y Documental",
    "nameAlt": "字幕新闻",
    "uses": [
      "Social news",
      "Report explainers",
      "Data shorts"
    ],
    "demoFilmTitle": "The Bee Ledger",
    "demoFilmLogline": "America lost 1.3 million bee colonies, yet the count rose 6 %: a news short that works with the sound off.",
    "attribution": "Lemo-Opuscar #01 — Lemomo (LemoLab) · Cover sources: Altena TV (A-TV), Phonon.b, Martin J. Calabrese, Midsummer Bees et al.",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND CC-BY-3.0 AND CC-BY-2.0 AND LicenseRef-PublicDomain",
    "coverImage": "./style-covers/opuscar/caption-news.jpg",
    "tagline": "Social-video news that reads with the sound off. Real footage, photos and the source document are the ground; huge captions are the lead actor, slammed in a chunk at a time with…",
    "bestFor": "Social news, Report explainers, Data shorts · Demo: \"The Bee Ledger\"",
    "artPhilosophy": "Sound-off first. Every beat must be understood from the picture and the captions alone; the voice adds pace, not information. Not Data Storytelling (charts are short inserts between footage, never the whole film, never a dashboard). Not a TV news package (no anchor, no lower-third ticker, no studio, no scrolling crawl). Not a keynote: no headers, no…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Caption News (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B6",
    "background": {
      "sourceType": "gradient",
      "color": "#0e0e0c",
      "gradientTop": "#151512",
      "gradientBottom": "#090908",
      "mood": "noir"
    },
    "palette": {
      "bg": "#0e0e0c",
      "ink": "#f7f5ef",
      "accent": "#ffc21a",
      "secondaryAccent": "#ff4a3d",
      "cardBg": "#1b1b17"
    },
    "typography": {
      "headingFont": "ArchivoBlack",
      "subtitleFont": "Inter",
      "subtitleColor": "#f8fafc",
      "activeWordColor": "#ffc21a",
      "accentWordColor": "#ff4a3d",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "cut",
    "directionGuideFile": "opuscar/caption-news.md",
    "creativeRules": [
      "Sound-off first. Every beat must be understood from the picture and the captions alone; the voice adds pace, not information.",
      "The caption is the shot. One Chinese line, set huge, slammed in two or three chunks, one keyword in a yellow block; one English line under it. The footage is chosen to sit under the line.",
      "Cuts on a 120 BPM half-beat grid (every cut at a multiple of 0.5 s). Footage shots 1.5–3 s; data cards and documents 3–4.5 s; a shot that holds a comparison stays until every item has been fully on screen ≥ 2.5 s.",
      "Frame-4 hook — kicker line, then a giant number in a yellow block rolling to its value in 0.45 s, then the unit and the subject word (hook())."
    ],
    "svgCraftingRules": [
      "Footage: full bleed — video, photo, document or data card; never a vertical frame pillar-boxed in the middle",
      "Caption card: left aligned at x 120; Chinese baseline y ≈ 948, English baseline y ≈ 1014 — one line per language, never wrapped",
      "Frame-4 hook — kicker line, then a giant number in a yellow block rolling to its value in 0.45 s, then the unit and the subject word (hook()).",
      "Chunk slam with one yellow keyword (capCard())."
    ],
    "antiPatterns": [
      "Text that can't be read in its shot. Chart titles ≤ 6 Chinese characters; ornamental stamps (datelines) must recur readably elsewhere; a label that changes text (a counter) is reported to TEXTS with its final…",
      "Two-line Chinese captions in 16:9 read as a slide. Split the sentence instead.",
      "The voice running to the cut: lines that end on the cut feel rushed; speed the TTS (≤ 1.17 — faster, Kokoro starts to mangle names: \"varroa\" became \"Veroa\") or shorten the line.",
      "Homophones in ASR: \"requeen the weak\" was heard as \"week\"; \"varroa mite\" as \"might\". Rewrite the line (\"give old ones a new queen\", \"varroa mites\")."
    ],
    "compositionChecklist": [
      "Chinese line: Noto Sans SC 900, 88 px (verdict lines 110 px), ivory #F7F5EF, 20 px dark soft shadow. Split into 2–3 chunks with | in the timeline; each chunk slams 0.12 s after the previous…",
      "Voice: one brisk narrator (Kokoro, speed 1.1–1.17), numbers spelled out in the TTS text — compressed, ≈ 8 dB over the music",
      "Three structures: the inverted pyramid with a mid-film turn (bad number → \"really?\" → the document says otherwise → why); a list of three that turns on the third; a countdown of numbers that…",
      "main.js — the page (window.render(t) draws synchronously with placeholders first, so TEXTS(t) is valid for readcheck.mjs, then loads the frames it needs and draws again). Shot functions per…"
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "shader": {
        "filmicStrength": 0.14,
        "celContrast": 0.14,
        "grainStrength": 0.03,
        "vignetteStrength": 0.22
      }
    }
  },
  "opuscar_newsreel": {
    "id": "opuscar_newsreel",
    "code": "O02",
    "name": "1920s Newsreel",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "newsreel",
    "opuscarNum": "02",
    "opuscarCategory": "Edit & Documentary",
    "opuscarCategoryEs": "Edición y Documental",
    "nameAlt": "1920s 新闻影片",
    "uses": [
      "History stories",
      "Fads & eras",
      "Anniversaries"
    ],
    "demoFilmTitle": "Knock-Knee Alert",
    "demoFilmLogline": "1926: the papers say the Charleston will ruin America's knees; at Ford's own picnic the kids dance it anyway.",
    "attribution": "Lemo-Opuscar #02 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND LicenseRef-PublicDomain",
    "coverImage": "./style-covers/opuscar/newsreel.jpg",
    "tagline": "A sound newsreel of the late 1920s, cut from real archive material: a searchlight-and-globe ident with a brass fanfare, a newspaper that spins into the lens, a fast and cheerful…",
    "bestFor": "History stories, Fads & eras, Anniversaries · Demo: \"Knock-Knee Alert\"",
    "artPhilosophy": "Archive in a projected gate: 1.37:1 picture, full height, rounded corners, black outside; everything inside it shares one silver grade, gate weave, flicker, scratches and dust. Not silent-film (1920s Silent Film, in this library): that style is a drawn, inked comedy projected between velvet curtains, with intertitles instead of voices, a cinema pianist and…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de 1920s Newsreel (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B4",
    "background": {
      "sourceType": "gradient",
      "color": "#17140f",
      "gradientTop": "#241f17",
      "gradientBottom": "#110e0a",
      "mood": "noir"
    },
    "palette": {
      "bg": "#17140f",
      "ink": "#efe7d6",
      "accent": "#d6cfc0",
      "secondaryAccent": "#9e978a",
      "cardBg": "#29241b"
    },
    "typography": {
      "headingFont": "Cinzel",
      "subtitleFont": "Merriweather",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#d6cfc0",
      "accentWordColor": "#9e978a",
      "strokeColor": "#0b0c10",
      "strokeWidth": 4,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "noir",
    "defaultTransition": "film_burn",
    "directionGuideFile": "opuscar/newsreel.md",
    "creativeRules": [
      "Archive in a projected gate: 1.37:1 picture, full height, rounded corners, black outside; everything inside it shares one silver grade, gate weave, flicker, scratches and dust.",
      "News objects do the explaining: newspapers, magazine pages, books, telegrams, maps, records. They are filmed (spun, slammed, panned, turned, underlined), never typeset as slides.",
      "The band is the clock: pick a hot-dance tempo (190–220 BPM); every cut, landing, slam and label entrance sits on a beat, most cuts on bar lines; quick inserts on beat 3 or on the Charleston accent (beat 1 and the…",
      "The ident ritual. Searchlights snap on with a flash in the first 0.2 s, the globe grows and turns, the name lands with overshoot, the iris closes on the globe. Code: sceneLogo() — sunburst(), beams(), globe()…"
    ],
    "svgCraftingRules": [
      "Gate: 1480 × 1080 inside 1920 × 1080 (1.37:1), corner radius 26 px, pure black outside. Nothing is ever drawn outside the gate.",
      "Two layers: the picture layer (footage, print, maps, cards) gets the film look; the type layer (place cards, labels, subtitles, the record inset) stays sharp and steady. Grease-pencil marks belong to the picture…",
      "Monochrome warm silver for the picture; values do the work (check every shot as a thumbnail).",
      "Type is cream on near-black (#f3eee4 / #d6cfc0 on rgba(12,11,10,.8)), framed by a 2 px cream rule; marks are a slightly warm white grease pencil; underlines on printed pages are dark soft lead."
    ],
    "antiPatterns": [
      "Catalogue descriptions matter: a picnic film can contain both old-time dances and the Charleston; use only the shots that match the claim.",
      "Archive transfers start and end with archive slates, \"End of Recording\" and white flashes; cut inside them. Remove watermarks and archive logos.",
      "Newspaper pages hold unrelated, sometimes offensive stories next to yours: crop to the fold you need.",
      "Per-frame auto-levels make footage pump; use one level set per clip."
    ],
    "compositionChecklist": [
      "Place card (the newsreel's segment title, instead of full-screen cards for every story): top left of the gate (gate x + 48, y 56), dark box with an inset 2 px cream frame, English \"PLACE ·…",
      "Announcer (Kokoro): a bright, energetic male voice; a blend of two voices (e.g. am_liam:0.6,bm_george:0.4) gives a mid-Atlantic tinge; speed ≈ 1.15–1.2; 6–12 words per line, exclamations and…",
      "Era: late silent newsreel (no voice, title cards only) ↔ early sound newsreel (this style) ↔ 1940s wartime newsreel (deeper voice, maps with arrows, march music).",
      "Not silent-film (1920s Silent Film, in this library): that style is a drawn, inked comedy projected between velvet curtains, with intertitles instead of voices, a cinema pianist and no foley.…"
    ],
    "renderHint": {
      "spriteTreatment": "vintage_1930s",
      "shapeTreatment": "handdrawn",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "noirStrength": 0.58,
        "sepiaStrength": 0.36,
        "grainStrength": 0.26,
        "boilStrength": 0.12,
        "vignetteStrength": 0.48
      }
    }
  },
  "opuscar_countdown": {
    "id": "opuscar_countdown",
    "code": "O03",
    "name": "Live Countdown Split-screen",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "countdown",
    "opuscarNum": "03",
    "opuscarCategory": "Edit & Documentary",
    "opuscarCategoryEs": "Edición y Documental",
    "nameAlt": "实时倒计时分屏",
    "uses": [
      "Launches",
      "Countdowns",
      "Live events"
    ],
    "demoFilmTitle": "Counting Itself Down",
    "demoFilmLogline": "The last minute of the Artemis II launch, uncut: one cell opens to nine, and they merge into one at ignition.",
    "attribution": "Lemo-Opuscar #03 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND LicenseRef-PublicDomain",
    "coverImage": "./style-covers/opuscar/countdown.jpg",
    "tagline": "An edit style, not a look. Real footage of one event with a known zero (a launch, a verdict, a final whistle, polls closing), shown in real time: screen time equals event time, a…",
    "bestFor": "Launches, Countdowns, Live events · Demo: \"Counting Itself Down\"",
    "artPhilosophy": "Real time. One continuous stretch of the event, never cut, never re-ordered, never sped up. Slow-motion sources are played back at real speed. The clock and the picture can be checked against each other at any frame. Not a montage (time jumps), not a security wall (the layout never moves), not a flashback structure (real time cannot go back), not a slide…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Live Countdown Split-screen): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B4",
    "background": {
      "sourceType": "gradient",
      "color": "#06080a",
      "gradientTop": "#0d1116",
      "gradientBottom": "#050709",
      "mood": "night"
    },
    "palette": {
      "bg": "#06080a",
      "ink": "#f2f5f7",
      "accent": "#ff5b1f",
      "secondaryAccent": "#ff3b30",
      "cardBg": "#11161c"
    },
    "typography": {
      "headingFont": "Bebas Neue",
      "subtitleFont": "JetBrains Mono",
      "subtitleColor": "#f8fafc",
      "activeWordColor": "#ff5b1f",
      "accentWordColor": "#ff3b30",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "split_h",
    "directionGuideFile": "opuscar/countdown.md",
    "creativeRules": [
      "Real time. One continuous stretch of the event, never cut, never re-ordered, never sped up. Slow-motion sources are played back at real speed. The clock and the picture can be checked against each other at any…",
      "The clock is the lead. It ticks every whole second (sound and a falling digit), it says who is in control, and it changes state at zero.",
      "Screen time = event time. One mapping, M = t − T0, for the whole film. Each camera has its own source offset (s = M + c) measured once and baked into the frame extraction (demo/tools/prep.sh): frames are named by…",
      "30 fps. Clock: on each whole second the new digits drop 14 px in 0.12 s (ease-out); the sub-second bar empties one segment per 0.1 s (fills after zero)."
    ],
    "svgCraftingRules": [
      "Three kinds of material at once: video cameras of the same moment (2–8), documents (a fact sheet, a filing, a schedule: shown as paper, never retyped as a slide), and photographs (the people of the day). Our own…",
      "Data drawn by us: checklists, bars, a flight or process profile, a second countdown to the next milestone. Every number comes from an official source (§10).",
      "Ground: #06080A; panels #0B0E11",
      "Main text: #F2F5F7; secondary #7C878D"
    ],
    "antiPatterns": [
      "Unsyncable footage (an edited \"rover\" reel with no clock or event to align on). Never fake it: label the cell \"same window · not frame-synced\", keep it out of the countdown's key seconds or use it only where…",
      "Measuring zero. Never trust metadata. Combine two independent marks: a visible event (ignition flash, a broadcast countdown bug's flip) and the spoken word timing (\"booster\" at zero). Re-measure on the file you…",
      "Audio and picture of one file can disagree (a switched feed whose audio lagged its video by ~1 s). Sync each camera on its picture.",
      "Slow-motion sources: measure the factor from two events with a known gap (e.g. engine start to booster ignition = 6.36 s) and re-time with setpts=PTS/k."
    ],
    "compositionChecklist": [
      "Clock digits: a condensed sans with fixed-width digit slots (ours: Barlow Condensed SemiBold, drawn digit by digit in equal slots so the clock never jitters); size up to 132 px, the T−/T+ sign…",
      "Native sound — the event's own audio (commentary, radio loops, crowd), high-pass 90 Hz, compressed, always on top; never ducked.",
      "Clocks: T−/T+; a match clock; a wall clock (HH:MM:SS) for a news day; a countdown to a deadline that then counts up as \"overtime\".",
      "Not a montage (time jumps), not a security wall (the layout never moves), not a flashback structure (real time cannot go back), not a slide deck (cells that don't follow events, text filling…"
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "shader": {
        "celContrast": 0.18,
        "filmicStrength": 0.2,
        "halationStrength": 0.18,
        "grainStrength": 0.04,
        "vignetteStrength": 0.28,
        "halationTint": [
          1,
          0.36,
          0.12
        ]
      }
    }
  },
  "opuscar_city_symphony": {
    "id": "opuscar_city_symphony",
    "code": "O04",
    "name": "City Symphony",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "city-symphony",
    "opuscarNum": "04",
    "opuscarCategory": "Edit & Documentary",
    "opuscarCategoryEs": "Edición y Documental",
    "nameAlt": "城市交响曲",
    "aka": [
      "Time-lapse Symphony",
      "延时交响"
    ],
    "uses": [
      "City films",
      "Music montages",
      "Openers"
    ],
    "demoFilmTitle": "One Day in New York",
    "demoFilmLogline": "One day in New York in time-lapse: rivers of light, a grid on the sixteenths, 1899 beside today.",
    "attribution": "Lemo-Opuscar #04 — Lemomo (LemoLab) · Cover sources: Scott Herder, David Schwab, Longfellow Films, Joe Cavallini et al.",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND CC-BY-3.0 AND CC-BY-2.0 AND LicenseRef-PublicDomain",
    "coverImage": "./style-covers/opuscar/city-symphony.jpg",
    "tagline": "A city film cut like a piece of minimalist music: time-lapse turns traffic, crowds and clouds into rivers of light, the cuts get denser with the score's subdivisions, one thing…",
    "bestFor": "City films, Music montages, Openers · Demo: \"One Day in New York\"",
    "artPhilosophy": "An edit style. The picture is real footage of a place (time-lapse, hyperlapse, aerials, slow motion, archive film, photographs). The style lives in how time is bent and where the cuts fall, not in a drawn look. The score is the script. It is written first, with a clear arc: minimal repetition → acceleration → climax → a sudden stop → acceleration again →…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (City Symphony): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B8",
    "background": {
      "sourceType": "gradient",
      "color": "#141311",
      "gradientTop": "#26211c",
      "gradientBottom": "#0f0e0d",
      "mood": "dusk"
    },
    "palette": {
      "bg": "#141311",
      "ink": "#ede8df",
      "accent": "#d9772f",
      "secondaryAccent": "#b0aaa0",
      "cardBg": "#25221e"
    },
    "typography": {
      "headingFont": "Oswald",
      "subtitleFont": "Inter",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#d9772f",
      "accentWordColor": "#b0aaa0",
      "strokeColor": "#0b0c10",
      "strokeWidth": 3,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "match_cut",
    "directionGuideFile": "opuscar/city-symphony.md",
    "creativeRules": [
      "An edit style. The picture is real footage of a place (time-lapse, hyperlapse, aerials, slow motion, archive film, photographs). The style lives in how time is bent and where the cuts fall, not in a drawn look.",
      "The score is the script. It is written first, with a clear arc: minimal repetition → acceleration → climax → a sudden stop → acceleration again → hard stop → a quiet coda. Every cut sits on a beat or a subdivision…",
      "Cuts land on beats. All cut times come from one function, bar(n, beat) in tools/timeline.py; shot lengths are never typed in seconds. The music is rendered from the same file.",
      "Speed is the main instrument. Shot speeds run from 0.3× to 75×; every speed above 1× uses frame blending (a 360° shutter): each output frame averages the source frames it covers, capped at N frames. Headlights…"
    ],
    "svgCraftingRules": [
      "Footage only (2D). Sources mixed freely: tripod time-lapse, long single-camera time-lapse (≥ 12 h, sunrise and sunset in the same frame), hyperlapse, drone aerials (top-down is gold), high-frame-rate slow motion…",
      "Everything is unified into one 35 mm release-print look: 1.85:1 matte (21 px bars on 1920×1080), warm highlights, lifted blacks, highlight bloom, clumped mid-tone grain, ±0.5 px gate weave, soft vignette.",
      "Type (warm white): #EDE8DF",
      "Secondary line (English, labels): #B0AAA0"
    ],
    "antiPatterns": [
      "Watermarks and slates hidden in CC footage: corner logos (scale from the centre until they leave frame, within 1.5×), opening thank-you cards, end-card music credits, title text over the first shots. Check a…",
      "Hidden cuts inside sources. Hyperlapse reels hide 2–3-frame jump cuts and whip transitions; frame blending across a cut makes ghosts. Scan with ffmpeg … select='gt(scene,0.25)',showinfo and keep every clip's…",
      "Too much blending turns noon clouds into grey mush: about 40 % shutter (24 of 60 frames) looks better than 100 %.",
      "Grey-world balance kills night: it washes sodium light to white. Strength 0 for night shots."
    ],
    "compositionChecklist": [
      "Latin: Michroma (OFL), capitals, tracking 0.06–0.32 em. Chinese: Noto Sans SC variable, weight 300–350, tracking 0.08–0.14 em. Credits: Noto Sans SC 17 px.",
      "Music only. No narrator, no source sound (the footage soundtracks are other people's music), no sound effects. A narrator would turn watching into listening and would fight the score for the…",
      "Place: any city, port, airport, market, campus, factory, a river over a year (the clock becomes a season).",
      "Light river: tools/prep.py: integrate the speed curve to source time; each output frame averages the source frames in its window (cap blend). Speed 40× / blend 30 at night, 37.5× / 24 for…"
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "shader": {
        "filmicStrength": 0.36,
        "anamorphicStrength": 0.22,
        "halationStrength": 0.26,
        "grainStrength": 0.09,
        "vignetteStrength": 0.3,
        "halationTint": [
          0.85,
          0.47,
          0.18
        ]
      }
    }
  },
  "opuscar_visual_investigation": {
    "id": "opuscar_visual_investigation",
    "code": "O05",
    "name": "Visual Investigation",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "visual-investigation",
    "opuscarNum": "05",
    "opuscarCategory": "Edit & Documentary",
    "opuscarCategoryEs": "Edición y Documental",
    "nameAlt": "视觉调查",
    "uses": [
      "Reconstructions",
      "Fact-checks",
      "Incident reports"
    ],
    "demoFilmTitle": "The Hindenburg: Four Minutes, 32 Seconds",
    "demoFilmLogline": "Newsreel, photos, testimony and the 1937 inquiry on one clock: five sources point to the same spot.",
    "attribution": "Lemo-Opuscar #05 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND LicenseRef-PublicDomain",
    "coverImage": "./style-covers/opuscar/visual-investigation.jpg",
    "tagline": "A cold investigation desk: footage, photographs, documents, sound and maps from one real event, laid out on one shared clock so they check each other. The clock lives inside the…",
    "bestFor": "Reconstructions, Fact-checks, Incident reports · Demo: \"The Hindenburg: Four Minutes, 32 Seconds\"",
    "artPhilosophy": "Sources meet at one moment. The payoff of every section is two or more independent sources (a frame, a photo, a testimony, a report line, a sound) pointing at the same place or the same second. Cut points are sync… Not Satellite Briefing (no orbital imagery, no zoom from space). Not Archive Light Table (no paper on glass, loupes or hands: documents are…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Visual Investigation): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B4",
    "background": {
      "sourceType": "gradient",
      "color": "#0b0c0e",
      "gradientTop": "#16191f",
      "gradientBottom": "#090a0c",
      "mood": "noir"
    },
    "palette": {
      "bg": "#0b0c0e",
      "ink": "#eceae4",
      "accent": "#f5c24b",
      "secondaryAccent": "#d94a38",
      "cardBg": "#191c22"
    },
    "typography": {
      "headingFont": "Space Grotesk",
      "subtitleFont": "JetBrains Mono",
      "subtitleColor": "#f8fafc",
      "activeWordColor": "#f5c24b",
      "accentWordColor": "#d94a38",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "shutter_blink",
    "directionGuideFile": "opuscar/visual-investigation.md",
    "creativeRules": [
      "Sources meet at one moment. The payoff of every section is two or more independent sources (a frame, a photo, a testimony, a report line, a sound) pointing at the same place or the same second. Cut points are sync…",
      "One clock, read in the picture. Time is carried by large readouts that belong to the layout: the timestamp on each telegram card, a playhead with its clock on the data chart, a T+xx.x stopwatch over the decisive…",
      "30 fps. Elements cut in (≤ 0.1 s opacity) with a 3–4-frame white flash, as if pulled from the evidence locker; nothing flies, bounces or scale-pops.",
      "Only things that are drawn are progressive: circles drawn clockwise in 0.5 s (ease-out cubic), leaders and links 0.4–0.8 s, plans stroke by stroke, highlights wiped, typewriter text for telegrams."
    ],
    "svgCraftingRules": [
      "Three kinds of source at least: moving image (newsreel, CCTV, phone video, launch camera), documents (testimony, memo, telegram/teletype, report page), photographs. Add sound (original commentary, radio…",
      "Documents: a scanned page is shown as a strip or a page, never re-drawn; only the decisive line is highlighted (red, multiply, α ≈ 0.6, wiped left to right). Text that exists only as a transcription (a report…",
      "Hairlines, frames: #2E3238",
      "Ticks, uncertain: #4A4F57"
    ],
    "antiPatterns": [
      "Inference passed off as fact. Camera positions, photo times and offsets need ≈ / inferred / unlocated on screen and in FACTS.md.",
      "Early reports as facts. The first-night memo and the period newsreel often disagree with the final report; use them as images or as claims to check, never as the source of a number.",
      "Faking a multi-camera event. With one licensable film, do not borrow clips of unclear origin; cross-check film + photos + documents + sound instead. The structure still holds.",
      "Seams in \"continuous\" shots. An exposure jump or splice breaks timing; time durations from the official record and state the alignment error."
    ],
    "compositionChecklist": [
      "Chinese headings and findings: Noto Sans SC 700 (30–124 px). Tags, timecodes and ticks: IBM Plex Mono 400/600. Quotes: Source Serif 4 Italic for the original wording, Noto Serif SC 500 for a…",
      "Bed: low D held by contrabass and cellos; a filtered room tone about 30 dB under the voice.",
      "Three structures: a cold open on the decisive frame, then rewind and rebuild; one question (\"where did it start?\") answered source by source; a strict clock (T−10 min → T+1 h) with findings…",
      "One Canvas-2D page (demo/index.html), window.render(t) deterministic, window.TEXTS(t) for readcheck.mjs (key texts only; counters exempt), window.SUBCHECK() for the one-line subtitle check; all…"
    ],
    "renderHint": {
      "spriteTreatment": "noir_thriller",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "shader": {
        "filmicStrength": 0.24,
        "celContrast": 0.16,
        "grainStrength": 0.08,
        "vignetteStrength": 0.34
      }
    }
  },
  "opuscar_kino_montage": {
    "id": "opuscar_kino_montage",
    "code": "O06",
    "name": "Constructivist Montage",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "kino-montage",
    "opuscarNum": "06",
    "opuscarCategory": "Edit & Documentary",
    "opuscarCategoryEs": "Edición y Documental",
    "nameAlt": "构成主义蒙太奇",
    "uses": [
      "Industry histories",
      "Milestones",
      "Collective effort"
    ],
    "demoFilmTitle": "410 Days",
    "demoFilmLogline": "The Empire State's 1931 brochure credits its builders; the site film and Hine's photos answer: 2,500 a day.",
    "attribution": "Lemo-Opuscar #06 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND LicenseRef-PublicDomain AND CC0-1.0",
    "coverImage": "./style-covers/opuscar/kino-montage.jpg",
    "tagline": "Real archive footage, photographs and documents, printed as one ink-and-paper poster with a single red, and cut on a machine beat. Diagonal bands carry the type; windows cut…",
    "bestFor": "Industry histories, Milestones, Collective effort · Demo: \"410 Days\"",
    "artPhilosophy": "Evidence, recut. Every picture is real material (archive film, photographs, documents) about the actual subject. The film's argument comes from how they are cut and set, not from illustration. Not Data Storytelling or a keynote: no centred headline with bullets, no slide transitions, no header bars; data appears as marked documents, counters and measured…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Constructivist Montage (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B4",
    "background": {
      "sourceType": "gradient",
      "color": "#141210",
      "gradientTop": "#1f1b18",
      "gradientBottom": "#0d0b0a",
      "mood": "noir"
    },
    "palette": {
      "bg": "#141210",
      "ink": "#ede4d0",
      "accent": "#d52b1e",
      "secondaryAccent": "#b89c68",
      "cardBg": "#24201c"
    },
    "typography": {
      "headingFont": "Anton",
      "subtitleFont": "Oswald",
      "subtitleColor": "#f8fafc",
      "activeWordColor": "#d52b1e",
      "accentWordColor": "#b89c68",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "noir",
    "defaultTransition": "cut",
    "directionGuideFile": "opuscar/kino-montage.md",
    "creativeRules": [
      "Evidence, recut. Every picture is real material (archive film, photographs, documents) about the actual subject. The film's argument comes from how they are cut and set, not from illustration.",
      "One printed sheet. All material is converted to the same two-tone print (warm ink → paper); red is the only colour and is laid on top as a printed element.",
      "Grid: one tempo for picture and score (120 BPM: beat 0.5 s, bar 2 s). Every cut, slam, wipe and count lands on a beat, half-beat or sixteenth. The page exports these times as window.EV; the mix reads the same list.",
      "The document is marked, not quoted: the actual sentence on the scan gets a red bar; the number then becomes a red block."
    ],
    "svgCraftingRules": [
      "Four kinds of element only: bands (red or ink, along the axis), windows (rectangles or parallelograms holding film or photographs), cut-outs (people scissored from photographs with a paper-white border), type…",
      "The print grade (one function for film, photos and documents): luminance → percentile stretch (film: one pair of percentiles per clip, so it never pumps; 0.7 / 99.5; photos 0.8 / 99.4) → S-curve x +…",
      "Everything photographic is ink-on-paper; nothing else has colour. Red is never laid on red: a red block on a red ground becomes ink.",
      "Alternate grounds to make cuts land: paper scene → ink scene → paper. In an acceleration the background itself alternates red / ink per cut."
    ],
    "antiPatterns": [
      "Upscaled archive film turns to mush on a 1080p full frame: window it; split strips into panels; keep zooms inside the 2.5× ceiling.",
      "Per-frame grading pumps: one percentile pair per clip.",
      "Type on a band running off frame: place it from the band's centre line (point + normal), not by eye.",
      "Red on red: a red answer block on a red exposure ground disappears; switch it to ink."
    ],
    "compositionChecklist": [
      "Bilingual pairs: Chinese block, then one English line in Oswald directly under it (or on the neighbouring band). Each language one line, measured.",
      "Score: an original machine ostinato (eighths, minor, e.g. D–D–F–D–A–D–E–F) in spiccato cellos + staccato bassoon, staccato tuba / trombone on the beat, snare sixteenth taps, xylophone for…",
      "Three structures: a calendar machine (one counter runs the whole film and stops at milestones); a document that asks and footage that answers (the turn at the middle); one object's journey…",
      "demo/index.html: one Canvas 2D page, stateless render(t); scene functions draw a full frame; wipes draw the old scene, clip, draw the new one, then the band. txt() draws and registers rotated…"
    ],
    "renderHint": {
      "spriteTreatment": "noir_thriller",
      "shapeTreatment": "comic_ink",
      "textTreatment": "comic_pop",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "celContrast": 0.34,
        "grainStrength": 0.2,
        "paperStrength": 0.16,
        "sepiaStrength": 0.14,
        "vignetteStrength": 0.38
      }
    }
  },
  "opuscar_telestrator": {
    "id": "opuscar_telestrator",
    "code": "O07",
    "name": "Sports Telestrator",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "telestrator",
    "opuscarNum": "07",
    "opuscarCategory": "Edit & Documentary",
    "opuscarCategoryEs": "Edición y Documental",
    "nameAlt": "体育战术板",
    "uses": [
      "Sports analysis",
      "Match recaps",
      "Coaching"
    ],
    "demoFilmTitle": "Freeze Frame",
    "demoFilmLogline": "Down 3–0 at half-time, Fenerbahçe scored three in 12 minutes: freeze, draw, split screen, shot map.",
    "attribution": "Lemo-Opuscar #07 — Lemomo (LemoLab) · Cover sources: beIN SPORTS Türkiye, Thomas Rodenbücher",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND CC-BY-3.0 AND CC-BY-2.0 AND CC0-1.0",
    "coverImage": "./style-covers/opuscar/telestrator.jpg",
    "tagline": "The TV football analysis segment: play the clip at full speed, rewind, freeze it, and draw on the broadcast picture — rings under players' feet, marker arrows for the ball, a red…",
    "bestFor": "Sports analysis, Match recaps, Coaching · Demo: \"Freeze Frame\"",
    "artPhilosophy": "Watch it, then take it apart. Every piece of action is seen moving before it is explained. A freeze always follows play; the explanation never comes first. Not Visual Investigation (that is restrained, synchronised multi-camera evidence where the timeline is the protagonist; this is a pundit's show with packaging and enthusiasm). Not a highlight reel (no…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Sports Telestrator (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B6",
    "background": {
      "sourceType": "gradient",
      "color": "#0c1411",
      "gradientTop": "#12211b",
      "gradientBottom": "#080e0b",
      "mood": "night"
    },
    "palette": {
      "bg": "#0c1411",
      "ink": "#f4f1e8",
      "accent": "#ffd400",
      "secondaryAccent": "#3fd8ff",
      "cardBg": "#16241f"
    },
    "typography": {
      "headingFont": "Oswald",
      "subtitleFont": "Figtree",
      "subtitleColor": "#f8fafc",
      "activeWordColor": "#ffd400",
      "accentWordColor": "#3fd8ff",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "snap_zoom",
    "directionGuideFile": "opuscar/telestrator.md",
    "creativeRules": [
      "Watch it, then take it apart. Every piece of action is seen moving before it is explained. A freeze always follows play; the explanation never comes first.",
      "One freeze, one finding. Each freeze says one thing (the ball wasn't cleared; nobody stepped out; he struck it from outside the box) with one label and at most two groups of lines. The same few seconds of footage…",
      "Order inside one piece of action: live at 1× (original sound) → rewind (0.6 s, reversed with tracking bars and ◀◀) → freeze ① → slow play (0.6–0.85×, frame-blended) → freeze ② → slow play with a stopwatch → freeze…",
      "Freeze entry: white flash 0.1 s (0.55) + punch 1.035 → 1.0 in 0.35 s (ease-out) + desaturate 42 % + a cool cast + heavier vignette; then a slow 1.2 % creep. Overlays use the same transform as the picture, or they…"
    ],
    "svgCraftingRules": [
      "Full-frame footage most of the time. The packaging lives in the corners:",
      "Corner bug, top right (x 1452–1880, y 38–110): show name on a yellow block + a mode line in the mode's colour — LIVE (red dot) / ANALYSIS (yellow) / REPLAY (cyan). It is in every footage frame from frame 1…",
      "The team/player we follow, the ball, main marker lines: #FFD400 fluorescent yellow",
      "Opponents (rings, block arrows, link lines): #3FD8FF cyan"
    ],
    "antiPatterns": [
      "Wrong tracking points are the biggest risk: reading coordinates off a scaled contact sheet is easily 20–50 px off. Read them on full-resolution crops with a pixel ruler, then check with ?dbg=1.",
      "Overlays not under the punch transform slide off the players during a freeze.",
      "Balls vanish: long shots are a few pixels with motion blur; colour tracking loses them; frames where the ball is invisible are interpolated and the number says \"≈\".",
      "Numbers the footage can't support (ball speed, distance run) are not written. Distances only from a homography fitted to visible markings, each shot in its own frame (the camera zooms and pans between shots)."
    ],
    "compositionChecklist": [
      "Labels: Noto Sans SC 900, 40 px (30 px for a name), English line Barlow Condensed 600, 21 px, letter-spacing 2 px, in the role colour.",
      "Layers: English voice-over (one line per freeze, ≈2.5–3 s) → match sound (commentary + crowd at full level in live play; under freezes only a low-passed crowd bed, looped; the goal roar on the…",
      "Three structures: chronological build-up to the deep breakdown (secondary moments get light treatments, the decisive one the full rewind-and-freeze); one moment taken apart from three angles; a…",
      "Canvas 2D, one page: window.render(t) is async and deterministic, frames load on demand from JPEG sequences (one folder per clip, 90-frame cache)."
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "neon_glow",
      "textTreatment": "clean",
      "shader": {
        "celContrast": 0.16,
        "halationStrength": 0.18,
        "vignetteStrength": 0.18,
        "halationTint": [
          1,
          0.83,
          0
        ]
      }
    }
  },
  "opuscar_news_package": {
    "id": "opuscar_news_package",
    "code": "O08",
    "name": "Broadcast News Package",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "news-package",
    "opuscarNum": "08",
    "opuscarCategory": "Edit & Documentary",
    "opuscarCategoryEs": "Edición y Documental",
    "nameAlt": "电视新闻包装",
    "uses": [
      "News round-ups",
      "Bulletins",
      "Market updates"
    ],
    "demoFilmTitle": "The Week in AI",
    "demoFilmLogline": "Four AI stories from one week in a full on-air package: rundown, headline strap, price board, spec card.",
    "attribution": "Lemo-Opuscar #08 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND LicenseRef-PublicDomain",
    "coverImage": "./style-covers/opuscar/news-package.jpg",
    "tagline": "A television newsroom's on-air package, built entirely in code: a sting that becomes the channel bug, a rundown of today's stories that opens and closes the bulletin, a…",
    "bestFor": "News round-ups, Bulletins, Market updates · Demo: \"The Week in AI\"",
    "artPhilosophy": "One package system, used consistently. Every graphic is built from the same few parts: a brand plate (parallelogram), a tab in the accent colour, a paper strap, ink cards with an accent top edge, mono datelines… Not Caption News (that is captions-first social video: huge slammed captions are the lead, no rundown, no strap; here type is small and orderly…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Broadcast News Package (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B6",
    "background": {
      "sourceType": "gradient",
      "color": "#121417",
      "gradientTop": "#1d2128",
      "gradientBottom": "#0e1013",
      "mood": "night"
    },
    "palette": {
      "bg": "#121417",
      "ink": "#f4f6f8",
      "accent": "#f2cf1d",
      "secondaryAccent": "#e04836",
      "cardBg": "#1e2229"
    },
    "typography": {
      "headingFont": "Montserrat",
      "subtitleFont": "Inter",
      "subtitleColor": "#f8fafc",
      "activeWordColor": "#f2cf1d",
      "accentWordColor": "#e04836",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "wipe_left",
    "directionGuideFile": "opuscar/news-package.md",
    "creativeRules": [
      "One package system, used consistently. Every graphic is built from the same few parts: a brand plate (parallelogram), a tab in the accent colour, a paper strap, ink cards with an accent top edge, mono datelines…",
      "The bulletin's order. Sting → rundown (\"today we have four stories\") → item → item → … → back to the rundown, ticked off → sign-off. Each item opens with its category on the strap's tab and its date on the first…",
      "120 BPM grid, beat 0 at the end of the sting (1.5 s). Every cut and wipe on a beat or half-beat.",
      "Sting becomes the bug — the brand plate slams in, then flies to the corner and stays there for the whole bulletin; opening and programme are one object."
    ],
    "svgCraftingRules": [
      "Content: x 96–1824, y 56–840 — the full-frame graphic; when a strap is up, nothing important below y 840",
      "Lower-third strap: tab x 96 y 856, 48 high; strap x 96 y 904, 1250×104, + 120 px ink end block — category tab (accent, ink text, Chinese + English), headline in Chinese 50 px + one English line 27 px",
      "ink: #121417 — backgrounds, panels, strap end block",
      "ink2 / ink3: #1B1E23 / #22262C — cards, land on maps"
    ],
    "antiPatterns": [
      "Package left behind. If the strap, source line or tags are drawn once on top of everything, a wipe changes the picture under yesterday's headline and the strap catches up 0.3–0.5 s later. Draw them per picture…",
      "Leftover layout. Removing subtitles or a crawl without moving the content down leaves a dead band above the strap.",
      "Masked type peeking in. A push-in title clipped by a mask shows its top edge before it moves if the travel distance doesn't clear the mask; start it fully below and don't draw at progress 0.",
      "Words stronger than the source. \"Request for information\" is not \"investigation\" or \"penalty\"; write \"no fine, no case opened\" or \"for the first time\" only if a source says so — and check the institution's own…"
    ],
    "compositionChecklist": [
      "Chinese: Noto Sans SC 900 (headlines, strap) / 700 (labels).",
      "Anchor voice: one narrator, one sentence per graphic, starting 0.1 s after the cut; HP 90 Hz, 3:1 compression. Default: the library's Kokoro (core/tts/tts.py, free, Apache 2.0) in English or…",
      "Three structures: rundown → items → rundown ticked (round-up); one lead package with a correspondent two-box and a short \"also today\" grid; a countdown of items (election-night, sports results).",
      "Not Caption News (that is captions-first social video: huge slammed captions are the lead, no rundown, no strap; here type is small and orderly and the graphics lead). Not Data Storytelling…"
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "shader": {
        "celContrast": 0.14,
        "filmicStrength": 0.14,
        "vignetteStrength": 0.16
      }
    }
  },
  "opuscar_crayon_book": {
    "id": "opuscar_crayon_book",
    "code": "O09",
    "name": "Crayon Picture Book",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "storytelling",
    "opuscarSlug": "crayon-book",
    "opuscarNum": "09",
    "opuscarCategory": "Painting & Illustration",
    "opuscarCategoryEs": "Pintura e Ilustración",
    "nameAlt": "蜡笔儿童绘本",
    "uses": [
      "Picture books",
      "Bedtime stories",
      "Kids' learning"
    ],
    "demoFilmTitle": "The Moon Can't Sleep",
    "demoFilmLogline": "The moon can't sleep, so a little girl climbs onto the roof to sing it a lullaby.",
    "attribution": "Lemo-Opuscar #09 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/crayon-book.jpg",
    "tagline": "A picture-book page drawn live in wax crayon on toothy paper, with a watercolour wash that reveals what the crayon was hiding.",
    "bestFor": "Picture books, Bedtime stories, Kids' learning · Demo: \"The Moon Can't Sleep\"",
    "artPhilosophy": "A children's picture book page being drawn while you watch: wax crayon on warm off-white paper, a limited box of crayons, child-logic perspective, colour that spills past the outline, and every line gently boiling… The tone is picture-book storytelling: tender, unhurried, music-led, a few lines of narration that are literally the words printed on the page.",
    "castPolicy": "story_driven",
    "castGuidance": "Elenco narrativo al servicio de la historia en clave Crayon Picture Book: alterna escenas con personajes integrados al medio (`characterRenderStyle: \"cozy_minimal\"`) y planos de escenario/objeto sin personaje.",
    "characterRenderStyle": "cozy_minimal",
    "audioProfileCode": "B2",
    "background": {
      "sourceType": "gradient",
      "color": "#f4efe3",
      "gradientTop": "#faf6ec",
      "gradientBottom": "#e8ddc8",
      "mood": "gold"
    },
    "palette": {
      "bg": "#f4efe3",
      "ink": "#2e2842",
      "accent": "#d96b43",
      "secondaryAccent": "#4e80a8",
      "cardBg": "#ebe2cf"
    },
    "typography": {
      "headingFont": "Nunito",
      "subtitleFont": "Nunito",
      "subtitleColor": "#2e2842",
      "activeWordColor": "#d96b43",
      "accentWordColor": "#4e80a8",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#2e2842"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "dissolve",
    "directionGuideFile": "opuscar/crayon-book.md",
    "creativeRules": [
      "A children's picture book page being drawn while you watch: wax crayon on warm off-white paper, a limited box of crayons, child-logic perspective, colour that spills past the outline, and every line gently boiling…",
      "The tone is picture-book storytelling: tender, unhurried, music-led, a few lines of narration that are literally the words printed on the page.",
      "Locked full page: Paper before drawing; the whole picture — a beginning from nothing; a tableau; a reveal that needs the page",
      "Everything drawn steps at 12 fps (lines, colouring, characters, boil seed); camera, the wash's leading edge and twinkles run at 24 fps."
    ],
    "svgCraftingRules": [
      "Paper: warm off-white (around #f4efe3). The tooth is anchored to the page (it pans with the camera; on zoom two octaves cross-fade so grains stay ~1 px on screen), never screen-fixed: three octaves of value noise…",
      "Wax adhesion (the core rule): every crayon layer is a canvas where RGB = colour and A = pressure; the shader deposits wax where tooth > 1 − k·pressure (soft edge). Light pressure = speckled peaks; heavy = almost…",
      "A box of about a dozen crayons, never more. Outlines in one dark colour (indigo, dark brown, plum), never black. One white crayon reserved for wax resist.",
      "At most one watercolour per film, chosen for what it reveals (ultramarine for night, rose for dawn, sap green for rain). It never paints the characters."
    ],
    "antiPatterns": [
      "Gaps between wash bands leave white stripes → overlap bands and cover all intended paper.",
      "Wavy band edges and wide light streaks read as hills → small high-frequency waviness, thin faint streaks (α ≤ 0.12).",
      "Light-pressure colouring goes muddy under a wash → pressure ≥ 0.8 or cross-hatch wherever the wash crosses.",
      "Text where the wash passes survives it (wax resists) → place it elsewhere or accept it."
    ],
    "compositionChecklist": [
      "Subtitles are the book's printed words: a handwriting face (Patrick Hand, OFL), 50–56 px, in the outline colour, bottom-centre, each glyph tilted and offset, boiling on twos, written left→right…",
      "Small wooden and metal-toothed instruments, no strings or grand piano: ukulele or nylon guitar, clarinet or bassoon (bass, humour), music box (can wind down with a pitch droop), glockenspiel or…",
      "Structures: a colouring-book page (all outlines there from frame one; each idea colours one area); a flip through several pages (one stage per page, joined by turns); two children, one page…",
      "In demo/: gl.js (WebGL2 compositor: paper, wax adhesion, knock-out, watercolour + resist, emboss/vignette/lamp), crayon.js (line ribbons with taper, streaks, boil; fill hatching with overshoot…"
    ],
    "renderHint": {
      "spriteTreatment": "handdrawn",
      "shapeTreatment": "handdrawn",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "paperStrength": 0.42,
        "boilStrength": 0.32,
        "grainStrength": 0.08,
        "halationStrength": 0.14,
        "vignetteStrength": 0.12,
        "halationTint": [
          0.85,
          0.42,
          0.26
        ]
      }
    }
  },
  "opuscar_watercolor": {
    "id": "opuscar_watercolor",
    "code": "O10",
    "name": "Watercolor Brush",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "storytelling",
    "opuscarSlug": "watercolor",
    "opuscarNum": "10",
    "opuscarCategory": "Painting & Illustration",
    "opuscarCategoryEs": "Pintura e Ilustración",
    "nameAlt": "水彩笔刷",
    "uses": [
      "Nature documentary",
      "Travel",
      "Science explainers"
    ],
    "demoFilmTitle": "Follow the Rain",
    "demoFilmLogline": "Follow the rain from Australia's red desert heart to its green coast in one unbroken painted walk.",
    "attribution": "Lemo-Opuscar #10 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND LicenseRef-PublicDomain",
    "coverImage": "./style-covers/opuscar/watercolor.jpg",
    "tagline": "A hand-painted journal page that paints itself: translucent brush strokes with dry-brush flying white on warm cotton paper, hand-written notes beside what is painted, nothing…",
    "bestFor": "Nature documentary, Travel, Science explainers · Demo: \"Follow the Rain\"",
    "artPhilosophy": "One sheet of warm, fibrous paper under everything; it is also the eraser (paper-coloured mist washes things away). Not ink wash (colour, not ink tones; no calligraphic brush-as-gesture), not impasto (no thick paint, no knife), not a children's picture book (no crayon, no cute outlines), not vector illustration with a watercolour texture laid on top.",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Watercolor Brush (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B2",
    "background": {
      "sourceType": "gradient",
      "color": "#f3e2c8",
      "gradientTop": "#f7ebd7",
      "gradientBottom": "#e4d0b2",
      "mood": "gold"
    },
    "palette": {
      "bg": "#f3e2c8",
      "ink": "#2e3b46",
      "accent": "#c8442a",
      "secondaryAccent": "#5f7486",
      "cardBg": "#e8d6ba"
    },
    "typography": {
      "headingFont": "Playfair Display",
      "subtitleFont": "Merriweather",
      "subtitleColor": "#2e3b46",
      "activeWordColor": "#c8442a",
      "accentWordColor": "#5f7486",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#2e3b46"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "liquid_wipe",
    "directionGuideFile": "opuscar/watercolor.md",
    "creativeRules": [
      "One sheet of warm, fibrous paper under everything; it is also the eraser (paper-coloured mist washes things away).",
      "Everything is individual brush strokes: a variable-width ribbon at partial opacity plus a few thin bristle tracks that break into dashes (flying white). Strokes overlap and darken where they cross, like…",
      "Long lateral dolly over a continuous world: a gradient; a journey; cause and consequence — a transect; a route; a timeline",
      "Painting-in is the main motion: an object's progress is a function of where it sits on screen or of a cue; strokes in a list each take a slice of that progress, so structure appears first."
    ],
    "svgCraftingRules": [
      "Paper: a pre-generated image (warm base, three octaves of smooth noise ±3.5 %, a few thousand short curved fibres, fine grain, light vignette), drawn first every frame.",
      "Stroke (engine.js mk/drawS): a ribbon whose width follows a profile (brush, leaf, even, tip, trunk) with ~±22 % value-noise roughness, filled as a thin wash (≈ 0.55–0.6 body opacity when bristles are present)…",
      "Paper is the white. Never paint pure white; light is unpainted paper.",
      "Transparent layering: darker = more passes, not a darker pigment on top. Keep 3–5 hues per scene plus ink."
    ],
    "antiPatterns": [
      "Offscreen wash strips too short flatten tall shapes into flat tops and expose seams on tilts → size strips well beyond the frame.",
      "A translucent wash that ends at its canvas edge shows a hard seam under other layers → extend below the frame and fade to paper with a gradient.",
      "Classic scripts share one global scope: touching a const before its declaration in async init leaves READY false and every screenshot times out → build everything inside the init; read [pageerror] lines.",
      "The stroke builder consumes the global RNG: any stroke created in render(t) must be wrapped in withSeed or parallel workers disagree."
    ],
    "compositionChecklist": [
      "An elegant serif (e.g. Cormorant Garamond) for titles and subtitles, a handwriting face (e.g. Caveat) for notes, a small mono (e.g. IBM Plex Mono, wide tracking) for measured labels, Noto Serif…",
      "Music: acoustic and gentle: felt piano, fingerpicked guitar, woodwinds, light strings, glockenspiel, kalimba, soft pads. A licensed track can be edited with beat-aligned jumps; the picture can…",
      "Structures: a journal kept over one year (locked page per month, each painted over the last); anatomy of one object (a single specimen dissected into labelled parts, each part a painted…",
      "In demo/: engine.js (RNG, easing, noise, monotone keyframe tracks; the stroke engine mk, drawS, drawList, sprite, clump, edgeOf, withSeed), plants.js (plant and prop generators, local…"
    ],
    "renderHint": {
      "spriteTreatment": "handdrawn",
      "shapeTreatment": "handdrawn",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "rimLightColor": "#fff3dc",
      "rimLightStrength": 0.2,
      "shader": {
        "paperStrength": 0.44,
        "boilStrength": 0.16,
        "halationStrength": 0.22,
        "grainStrength": 0.05,
        "vignetteStrength": 0.16,
        "halationTint": [
          0.78,
          0.27,
          0.16
        ]
      }
    }
  },
  "opuscar_impasto": {
    "id": "opuscar_impasto",
    "code": "O11",
    "name": "Impasto Oil Painting",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "storytelling",
    "opuscarSlug": "impasto",
    "opuscarNum": "11",
    "opuscarCategory": "Painting & Illustration",
    "opuscarCategoryEs": "Pintura e Ilustración",
    "nameAlt": "油画厚涂",
    "uses": [
      "Music videos",
      "Art & culture",
      "Emotional ads"
    ],
    "demoFilmTitle": "The Colour of Rain",
    "demoFilmLogline": "In a grey, rainy square one red umbrella opens, and a waltz paints the whole plaza in colour.",
    "attribution": "Lemo-Opuscar #11 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/impasto.jpg",
    "tagline": "Thick oil paint laid with a palette knife: big, flat, sharp-edged planes of colour, raked by light so every ridge of paint shows. Clarity first: value structure before texture…",
    "bestFor": "Music videos, Art & culture, Emotional ads · Demo: \"The Colour of Rain\"",
    "artPhilosophy": "A moving oil painting made of knife strokes. Not a Van Gogh swirl filter (strokes boiling everywhere), not a brush texture over flat vector art, not watercolour (paint is opaque), not a \"painterly\" photo filter (strokes are designed, not sampled from noise).",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Impasto Oil Painting (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B2",
    "background": {
      "sourceType": "gradient",
      "color": "#23222b",
      "gradientTop": "#353240",
      "gradientBottom": "#1b1a22",
      "mood": "dusk"
    },
    "palette": {
      "bg": "#23222b",
      "ink": "#f6ede0",
      "accent": "#d97757",
      "secondaryAccent": "#5b86a8",
      "cardBg": "#32303d"
    },
    "typography": {
      "headingFont": "Playfair Display",
      "subtitleFont": "Merriweather",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#d97757",
      "accentWordColor": "#5b86a8",
      "strokeColor": "#0b0c10",
      "strokeWidth": 3,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "ink_brush_wipe",
    "directionGuideFile": "opuscar/impasto.md",
    "creativeRules": [
      "A moving oil painting made of knife strokes.",
      "Each stroke is a real object: a slanted plane of paint with a ridge where the blade pressed, a lip where it lifted off, broken streaks where the paint ran out, two colours dragged into each other.",
      "Slow truck + push on a wide: a world observed; patience — a place; a routine; a crowd",
      "Static paint is static. Only the things the story moves move (weather, figures, props, ribbons, light). Smooth 24 fps, no stepping: clarity is the brief."
    ],
    "svgCraftingRules": [
      "Value first. Design each set as a flat, value-planned illustration (3 values minimum), then convert it to strokes. If the reference doesn't read at 480 px wide, no brushwork will save it.",
      "Stroke sizes by importance and depth. Coarse to fine: large planes in sky and walls, a few px only at edges and faces (per shape: maxR, detail, dir).",
      "Planes of mixed, slightly broken colour; each stroke may drag a second colour (c2) into the first. No gradients made by blending pixels: gradients are made by stroke-to-stroke steps.",
      "Warm light against cool shadow is the default temperature structure; the brightest, purest chroma is reserved for the story's subject (a prop, a crowd, a light source), not the background."
    ],
    "antiPatterns": [
      "Confined strokes shrink near edges and leave canvas-coloured outlines → add the underpainting texture.",
      "Draw order in the reference matters: painting the ground after the buildings covers their feet.",
      "Plain rectangles read as posts or blocks → give silhouettes taper, a lit edge, and one or two defining dabs (shoulder, hair, handle).",
      "Proportions carry the object's identity at this stroke size: a prop drawn too wide reads as a different thing. Check silhouettes at thumbnail size."
    ],
    "compositionChecklist": [
      "Titles are laid in with the knife (a stroke-by-stroke appear sweep of about a second) and can be taken off by the world (washed by rain, scraped, painted over). They move with the world.",
      "Foley follows the paint and the world: palette-knife scrapes on every repaint or paint-over, wet dabs, the materials of the scene (wet stone, nylon, wood, fabric, glass).",
      "Structures: one object, many hands (a bowl or a boat passes through the people who make and use it, one painted plate per hand); a still life comes alive (a locked table whose objects move in…",
      "Files: demo/engine/impasto.js (renderer), demo/engine/plate.js (reference → strokes)."
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "handdrawn",
      "textTreatment": "clean",
      "castFloorShadow": true,
      "rimLightColor": "#f6c0a0",
      "rimLightStrength": 0.3,
      "shader": {
        "paperStrength": 0.34,
        "filmicStrength": 0.26,
        "celContrast": 0.16,
        "halationStrength": 0.24,
        "grainStrength": 0.08,
        "vignetteStrength": 0.26,
        "halationTint": [
          0.85,
          0.47,
          0.34
        ]
      }
    }
  },
  "opuscar_urban_sketch": {
    "id": "opuscar_urban_sketch",
    "code": "O12",
    "name": "Urban Sketch · Pen & Wash",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "storytelling",
    "opuscarSlug": "urban-sketch",
    "opuscarNum": "12",
    "opuscarCategory": "Painting & Illustration",
    "opuscarCategoryEs": "Pintura e Ilustración",
    "nameAlt": "钢笔淡彩",
    "uses": [
      "City & travel",
      "Architecture",
      "Lifestyle brands"
    ],
    "demoFilmTitle": "Where the Wind Went",
    "demoFilmLogline": "A park that is only a pen sketch; wherever the wind carries her straw hat, colour follows.",
    "attribution": "Lemo-Opuscar #12 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/urban-sketch.jpg",
    "tagline": "A sketchbook page drawn on location: fine sepia fineliner lines that wobble, overshoot and never quite close, with loose transparent watercolour dropped on top. The colour sits…",
    "bestFor": "City & travel, Architecture, Lifestyle brands · Demo: \"Where the Wind Went\"",
    "artPhilosophy": "Ink. One thin, near-constant line (a 0.3–0.5 mm fineliner) in dark sepia. It wobbles slightly, overshoots corners by a few pixels, breaks mid-stroke, and suggests rather than describes: a few window marks instead of a… Not Watercolor Brush (no line-free wet-in-wet painting, no painterly edges without ink), not Whiteboard (no marker, no explainer diagrams)…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Urban Sketch · Pen & Wash (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "handdrawn",
    "audioProfileCode": "B2",
    "background": {
      "sourceType": "gradient",
      "color": "#f2ead8",
      "gradientTop": "#f8f2e4",
      "gradientBottom": "#e3d6bc",
      "mood": "day"
    },
    "palette": {
      "bg": "#f2ead8",
      "ink": "#26231e",
      "accent": "#c9573f",
      "secondaryAccent": "#6a95ad",
      "cardBg": "#e6dbc3"
    },
    "typography": {
      "headingFont": "Caveat",
      "subtitleFont": "Nunito",
      "subtitleColor": "#26231e",
      "activeWordColor": "#c9573f",
      "accentWordColor": "#6a95ad",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#26231e"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "dissolve",
    "directionGuideFile": "opuscar/urban-sketch.md",
    "creativeRules": [
      "Ink. One thin, near-constant line (a 0.3–0.5 mm fineliner) in dark sepia. It wobbles slightly, overshoots corners by a few pixels, breaks mid-stroke, and suggests rather than describes: a few window marks instead…",
      "Wash. Transparent watercolour glazed on top, misregistered by 1–3 px from the line, sometimes spilling past it, leaving paper white for highlights and figures (reserves). Dried edges are darker (pigment pools at…",
      "Push-in: attention; a detail observed — a face; a sign; a small event",
      "Figures boil at 12 fps (line wobble and wash seeds change every 1/12 s). The static page does not boil (it is a real page); the camera moves every frame, smoothly."
    ],
    "svgCraftingRules": [
      "Paper: two octaves of fbm mottling (a few %), a tooth tile multiplied over everything, figures included.",
      "Ink: ~96 % coverage; world line width thinner far, thicker near (e.g. 1.3–3.4 px); wobble ~1 px; overshoot 3–8 px; a third to half of long strokes get one small gap. Strokes are baked with their draw time per…",
      "Ink is one colour (dark sepia or warm black); it never changes.",
      "Wash is local colour, lightly: few pigments, mixed on the page; shadows are the local colour mixed toward one shared cool violet; distance mixes toward one haze."
    ],
    "antiPatterns": [
      "Straight edges in the colour field from clipping by a bounding box → clip by the actual noisy distance.",
      "Rectangular masks around complex silhouettes leave notches → mask with the real stepped silhouette.",
      "Characters losing colour when they move into unpainted areas → sample arrival once (or tie it to the event), never at the current position.",
      "Static ink can't be occluded by later washes → erase far ink inside nearer shapes before drawing; use carrot people for far crowds."
    ],
    "compositionChecklist": [
      "All text is handwriting on the page, written on left to right with pen sound, and moves with the camera: a corner note (e.g. Reenie Beanie: day, time, weather, place), titles and colophon in a…",
      "Ambience from the place: paper room tone first, then the location once it has colour (birds, traffic, harbour gulls, market chatter). J-cut a place's sound a bar before we see it.",
      "Structures: a travel diary of five pages, one per day, each page turned by the wind or a hand; a single street corner drawn at four times of day, the wash changing while the ink stays; a recipe…",
      "demo/engine.js (deterministic): penStroke + drawPen (fineliner with wobble, overshoot, gaps, draw-on), rasterPen (bakes stroke order into an ink + time layer), wash, reserve, dab / foliage…"
    ],
    "renderHint": {
      "spriteTreatment": "handdrawn",
      "shapeTreatment": "handdrawn",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "paperStrength": 0.38,
        "boilStrength": 0.22,
        "inkEdgeStrength": 0.16,
        "grainStrength": 0.05,
        "vignetteStrength": 0.14
      }
    }
  },
  "opuscar_colored_pencil": {
    "id": "opuscar_colored_pencil",
    "code": "O13",
    "name": "Colored-Pencil Science Illustration",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "storytelling",
    "opuscarSlug": "colored-pencil",
    "opuscarNum": "13",
    "opuscarCategory": "Painting & Illustration",
    "opuscarCategoryEs": "Pintura e Ilustración",
    "nameAlt": "彩铅科普插画",
    "uses": [
      "Natural-science cutaways",
      "Picture-book explainers",
      "Hidden structures and processes"
    ],
    "demoFilmTitle": "The Other Half",
    "demoFilmLogline": "Do trees feed each other? A pencil drawing sinks below the grass, follows one grain of sugar along a fungal thread to the next tree, and pulls back over a whole wood joined underground.",
    "attribution": "Lemo-Opuscar #13 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/colored-pencil.jpg",
    "tagline": "A real 3D cutaway world (ground, soil horizons, stones, buried structures, living things) redrawn every frame as a colored-pencil plate on toothed paper: four layers of pencil, a…",
    "bestFor": "Natural-science cutaways, Picture-book explainers, Hidden structures and processes · Demo: \"The Other Half\"",
    "artPhilosophy": "The whole frame is one pencil drawing. Sky, ground, soil, what lives in it and type are all pencil on the same paper; there is no \"3D scene with a drawing in it\". The sky is a loose blue wash with the clouds left as… Not Watercolor (no washes, blooms or wet edges: every tone is built from strokes), not Urban Sketch (no ink line plus wash; the line is…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Colored-Pencil Science Illustration): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B2",
    "background": {
      "sourceType": "gradient",
      "color": "#f8f4ea",
      "gradientTop": "#fcf9f2",
      "gradientBottom": "#ebe2cf",
      "mood": "day"
    },
    "palette": {
      "bg": "#f8f4ea",
      "ink": "#3d2a1b",
      "accent": "#5e8a3a",
      "secondaryAccent": "#6e9ec2",
      "cardBg": "#eee6d6"
    },
    "typography": {
      "headingFont": "Merriweather",
      "subtitleFont": "Nunito",
      "subtitleColor": "#3d2a1b",
      "activeWordColor": "#5e8a3a",
      "accentWordColor": "#6e9ec2",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#3d2a1b"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "fade",
    "directionGuideFile": "opuscar/colored-pencil.md",
    "creativeRules": [
      "The whole frame is one pencil drawing. Sky, ground, soil, what lives in it and type are all pencil on the same paper; there is no \"3D scene with a drawing in it\". The sky is a loose blue wash with the clouds left…",
      "The cutaway is the signature composition. Above the ground line, landscape; below it, the cut face of the soil, where the hidden things live (stones, burrows, seeds, pipes).",
      "Sink: a vertical crane from the landscape into the cut face; the soil rises over the far view.",
      "Strokes stick to what they draw. Hatching, the tooth inside the pigment and the contour wobble are computed in anchor coordinates: each surface point projected through a fixed reference camera. Inside a shot group…"
    ],
    "svgCraftingRules": [
      "Paper: warm off-white with a tooth (fine grain, laid fibres, soft cockling). Pencil only lands on the raised tooth, which is where the colored-pencil grain comes from. The base mottling of blank paper is fixed to…",
      "Four pencil layers, in this order, over every surface:",
      "Warm, restrained, paper-led. Bedrock is blue-grey, never large areas of black.",
      "Accents carry meaning, at most three in a film, each always meaning the same thing (say amber for warmth, cobalt for groundwater, red for one burrowing animal)."
    ],
    "antiPatterns": [
      "Hatching fixed to the screen while things slide under it (\"through glass\"), or re-randomised every frame (the whole screen flickers).",
      "Rotating the camera inside a shot group: the anchored strokes stretch. Turn by changing scale or cutting.",
      "Square noise cells as soil grit; grains must be round.",
      "Blank paper left \"waiting\" for more than about a second, with no drawing front moving: it reads as a bug."
    ],
    "compositionChecklist": [
      "One OFL handwriting face with a pencil feel (the demo uses LXGW WenKai, whose Latin comes from Klee One). English leads; one short Chinese line may follow.",
      "Pencil foley driven by what is being drawn: graphite writing (high, fine), waxy colour pencil hatching back and forth (lower, panned with the sweep), long soft strokes for long growing forms, a…",
      "Subjects: any cutaway or cross-section: soil horizons, burrows, caves and aquifers, riverbeds, seeds germinating, a stem or organ in section, pipes and foundations under a street.",
      "three.js (from the library's node_modules), one scene, a perspective camera with fixed orientation; four G-buffer passes at 2×, one pencil post pass per view, a composite pass (magnifier…"
    ],
    "renderHint": {
      "spriteTreatment": "handdrawn",
      "shapeTreatment": "handdrawn",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "paperStrength": 0.36,
        "boilStrength": 0.14,
        "grainStrength": 0.07,
        "vignetteStrength": 0.08
      }
    }
  },
  "opuscar_one_line": {
    "id": "opuscar_one_line",
    "code": "O14",
    "name": "One-line Drawing",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "storytelling",
    "opuscarSlug": "one-line",
    "opuscarNum": "14",
    "opuscarCategory": "Sketch & Board",
    "opuscarCategoryEs": "Boceto y Pizarra",
    "nameAlt": "一笔画",
    "uses": [
      "Brand stories",
      "Life milestones",
      "Minimal ads"
    ],
    "demoFilmTitle": "The Line That Never Lifted",
    "demoFilmLogline": "One unbroken line draws a whole life, then the pen passes to a child.",
    "attribution": "Lemo-Opuscar #14 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/one-line.jpg",
    "tagline": "A single ink line that never leaves the paper. Everything on screen is that one line being drawn; scenes don't cut, they morph.",
    "bestFor": "Brand stories, Life milestones, Minimal ads · Demo: \"The Line That Never Lifted\"",
    "artPhilosophy": "One continuous line on warm white paper. The pen never lifts: in code the whole film can literally be one point array, from the first touch of the nib to the last frame. Not a whiteboard explainer (no hand, no marker, no erasing, no text-heavy boards), not ink wash (no tones, no brush bloom as a look), not a line-art animation with cuts and many strokes.",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de One-line Drawing (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "classic_light",
    "audioProfileCode": "B1",
    "background": {
      "sourceType": "gradient",
      "color": "#f4efe4",
      "gradientTop": "#f7f3ea",
      "gradientBottom": "#ebe4d5",
      "mood": "day"
    },
    "palette": {
      "bg": "#f4efe4",
      "ink": "#1d1a17",
      "accent": "#c44536",
      "secondaryAccent": "#5e574e",
      "cardBg": "#eae3d3"
    },
    "typography": {
      "headingFont": "Playfair Display",
      "subtitleFont": "Inter",
      "subtitleColor": "#1d1a17",
      "activeWordColor": "#c44536",
      "accentWordColor": "#5e574e",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#1d1a17"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "morph",
    "directionGuideFile": "opuscar/one-line.md",
    "creativeRules": [
      "One continuous line on warm white paper. The pen never lifts: in code the whole film can literally be one point array, from the first touch of the nib to the last frame.",
      "Everything is a line: characters, places, objects, even time. No fills, no shading, no second line weight, no background art.",
      "Follow the nib (high follow weight): travel; momentum; a thread of time — a journey; a process; a timeline",
      "Everything on ones (24 fps): the appeal is the continuous act of drawing; stepping breaks it."
    ],
    "svgCraftingRules": [
      "Paper: warm white (around #F4EFE4), procedural mottling (soft-light, large tile), long fibres that fade out when zoomed out (or they shimmer), a sparse paper-tooth speckle over the ink at close zoom, light…",
      "Ink is a filled polygon around the path (not ctx.stroke), mixed with paper colour to an opaque tone per point.",
      "Ink on paper. A warm black (around #1D1A17) on warm white; nothing else fills the frame.",
      "One accent at most, used once, on a stretch of the line that means something; it returns to ink afterwards and stays visible in the final picture if the picture is revealed."
    ],
    "antiPatterns": [
      "Stray connectors ruin a reveal: every extra line reads as a wrinkle, beard or mask. Fix the topology (where each chapter enters and leaves), not the drawing. Plan it like an Euler path: a closed motif is a circuit…",
      "Each region of a final picture is drawn exactly once; connectors must fall on natural lines of that picture.",
      "Test the reveal early and often: render the whole path at once at final scale after every change.",
      "Lines drawn too close braid together once width is applied; keep a gap."
    ],
    "compositionChecklist": [
      "Text is written, like the line: a handwriting face (e.g. Caveat) for subtitles, ink at ~84 %, no box, centred near the bottom, written on left to right (~0.2 s + ~17 ms per character) behind a…",
      "Music: one solo instrument, one unbroken melodic line, the sound equivalent of the drawing: a bowed or plucked string (cello, violin, viola, harp), a solo woodwind (clarinet, flute, bassoon), a…",
      "Structures: a line that is a graph (a data series drawn as a horizon; each peak and trough becomes a scene); two lines that start in opposite corners and are drawn in alternation until they…",
      "In demo/: geom.js (samples SVG paths by arc length in the browser, adds tangent-continuous connectors, assigns time by curvature, marks and holds), ink.js (the line renderer: pressure, bleed…"
    ],
    "renderHint": {
      "spriteTreatment": "handdrawn",
      "shapeTreatment": "handdrawn",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "paperStrength": 0.28,
        "boilStrength": 0.18,
        "vignetteStrength": 0.06
      }
    }
  },
  "opuscar_whiteboard": {
    "id": "opuscar_whiteboard",
    "code": "O15",
    "name": "Whiteboard Explainer",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "storytelling",
    "opuscarSlug": "whiteboard",
    "opuscarNum": "15",
    "opuscarCategory": "Sketch & Board",
    "opuscarCategoryEs": "Boceto y Pizarra",
    "nameAlt": "白板讲解",
    "uses": [
      "Explainers",
      "Online courses",
      "Science"
    ],
    "demoFilmTitle": "Einstein in Your Pocket",
    "demoFilmLogline": "How your phone knows where you are: GPS, atomic clocks, and the 38 microseconds relativity adds every day.",
    "attribution": "Lemo-Opuscar #15 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/whiteboard.jpg",
    "tagline": "An explainer drawn live on one glossy dry-erase board: single-line handwriting that is actually written stroke by stroke, floating markers with no hand, magnets that can move, an…",
    "bestFor": "Explainers, Online courses, Science · Demo: \"Einstein in Your Pocket\"",
    "artPhilosophy": "One physical whiteboard. Everything the viewer learns is drawn in dry-erase marker in front of them, in real handwriting order. Not Blueprint (no blue sheet, no drafting conventions), not Crayon Picture Book (no wax texture, no children's story), not a kinetic-type explainer (text is handwritten stroke by stroke, never animated as blocks).",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Whiteboard Explainer (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "handdrawn",
    "audioProfileCode": "B1",
    "background": {
      "sourceType": "gradient",
      "color": "#f7f8fa",
      "gradientTop": "#ffffff",
      "gradientBottom": "#edf0f5",
      "mood": "day"
    },
    "palette": {
      "bg": "#f7f8fa",
      "ink": "#23262c",
      "accent": "#2a5cb3",
      "secondaryAccent": "#d97757",
      "cardBg": "#eaedf2"
    },
    "typography": {
      "headingFont": "Permanent Marker",
      "subtitleFont": "Nunito",
      "subtitleColor": "#23262c",
      "activeWordColor": "#2a5cb3",
      "accentWordColor": "#d97757",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#23262c"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "wipe_left",
    "directionGuideFile": "opuscar/whiteboard.md",
    "creativeRules": [
      "One physical whiteboard. Everything the viewer learns is drawn in dry-erase marker in front of them, in real handwriting order.",
      "The board is a map: each idea lives in its own region; the camera travels between regions, often led by the pen. Distance on the board = distance in the argument.",
      "Pull back from a tiny drawing: scale — a surprising size; context",
      "Hand speed: every stroke follows a slow-fast-slow curve (u − sin(2πu)/2π × 0.8). Strokes are scheduled into a time window and the engine solves the speed, so writing always finishes on time."
    ],
    "svgCraftingRules": [
      "Board: a warm white gradient, a faint scuff and micro-scratch tile, a few dozen ghost marks (old words, circles, arrows) at 5–10 % in grey or pale blue, and a soft diagonal window sheen (white, 10–16 %) moving at…",
      "Ink: alpha ~0.94, composited with multiply so overlaps darken like real marker. Width 6–11 px for drawing, ~13 % of cap height for lettering.",
      "Three marker colours at most, each with a meaning held for the whole film: one dark ink for things and structure, one for signals / measurement / process, one accent for the thing that matters (one accent per…",
      "Monochrome variant: everything in the dark ink, one element in the accent (the \"only colour\")."
    ],
    "antiPatterns": [
      "One pen, too many jobs drifts later and later → give each drawing a deadline window and let overlapping jobs go to another pen.",
      "Minimum stroke duration × many dashes makes a dashed line take seconds → dashes need their own floor.",
      "A pooled-ink dot bigger than the stroke start leaves halos on every letter → keep it inside.",
      "Punctuation vanishes (a font period is a 1 px stroke) → render sub-width strokes as dots."
    ],
    "compositionChecklist": [
      "Handwriting only: a single-line hand (e.g. EMS Tech, OFL) for all board text; titles large (~120–200 px cap height), labels 30–70 px.",
      "Every stroke sounds: band-passed felt-on-gloss noise (a hiss band ~2–7.5 kHz + body ~0.5–1.5 kHz) enveloped by the stroke's own speed curve, a tiny nib tick at the start, stick-slip grains, and…",
      "Structures: a proof (one claim at the top, the board fills downward step by step, each step boxed when proven); a debate (two pens, two halves of the board, each drawing its side until the…",
      "demo/engine/wb.js: hand-drawn shapes (line, curve, poly, arc, circle, rect, arrow, dashed, hatch), text() in writing order from a single-line font (loadFont), Stroke, floating Pens…"
    ],
    "renderHint": {
      "spriteTreatment": "handdrawn",
      "shapeTreatment": "handdrawn",
      "textTreatment": "clean",
      "shader": {
        "boilStrength": 0.14,
        "celContrast": 0.1,
        "vignetteStrength": 0.05
      }
    }
  },
  "opuscar_chalkboard": {
    "id": "opuscar_chalkboard",
    "code": "O16",
    "name": "Chalkboard",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "storytelling",
    "opuscarSlug": "chalkboard",
    "opuscarNum": "16",
    "opuscarCategory": "Sketch & Board",
    "opuscarCategoryEs": "Boceto y Pizarra",
    "nameAlt": "黑板粉笔",
    "uses": [
      "Word origins",
      "Myth-busting",
      "Lessons"
    ],
    "demoFilmTitle": "The Story of Chinese Characters",
    "demoFilmLogline": "Chalk writes a popular claim about two characters, wipes it, and traces 射 back three thousand years.",
    "attribution": "Lemo-Opuscar #16 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/chalkboard.jpg",
    "tagline": "A real classroom blackboard on which chalk writes itself, stroke by stroke in true stroke order, with no hand, no chalk stick and no eraser in sight. One idea is taught the way a…",
    "bestFor": "Word origins, Myth-busting, Lessons · Demo: \"The Story of Chinese Characters\"",
    "artPhilosophy": "A clean, freshly wiped board. One even deep ink green with its own fine grain and very slow mottling. No history on the slate: no old swirls, no ghost lessons, no floating dust, no bokeh. Not Whiteboard Explainer: that style is a bright glossy board, coloured markers, floating marker props and magnets, ghost marks of old lessons, and a camera travelling…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Chalkboard (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "classic_dark",
    "audioProfileCode": "B1",
    "background": {
      "sourceType": "gradient",
      "color": "#182c25",
      "gradientTop": "#1f382f",
      "gradientBottom": "#12221c",
      "mood": "night"
    },
    "palette": {
      "bg": "#182c25",
      "ink": "#f0efe8",
      "accent": "#f08a3c",
      "secondaryAccent": "#8bc4d9",
      "cardBg": "#203930"
    },
    "typography": {
      "headingFont": "Shadows Into Light",
      "subtitleFont": "Nunito",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#f08a3c",
      "accentWordColor": "#8bc4d9",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "dissolve",
    "directionGuideFile": "opuscar/chalkboard.md",
    "creativeRules": [
      "A clean, freshly wiped board. One even deep ink green with its own fine grain and very slow mottling. No history on the slate: no old swirls, no ghost lessons, no floating dust, no bokeh.",
      "Writing that grows like a hand writes. Strokes appear along their centre line in the correct stroke order, with pressure: pressed starts and corners, points that lift, 捺 feet that spread, hooks flicked off.",
      "Close shot on the writing: attention on how a character or line is built — a component; a step of a proof; a spelling",
      "30 fps, continuous (render with --fps 30: core/render/video.mjs defaults to 24)."
    ],
    "svgCraftingRules": [
      "Canvas 2D for everything visible; WebGL2 only for the post pass (camera motion blur, a light vignette, grade, dither).",
      "Each stroke is baked once into a board-space coverage sprite (coverage, arc length, lateral position). A partial stroke reveals pixels up to the current arc length with a round leading edge; the board's grain…",
      "Ground: deep ink green slate, wood frame, warm white wall and a coloured dado if the room is seen.",
      "White chalk carries every structure: characters, lines, labels, arrows."
    ],
    "antiPatterns": [
      "Dirty boards (old swirls, ghosts, floating dust) read as \"messy\", not \"real\". Keep the slate clean and let the grain carry the realism.",
      "Equal-width polylines look like a plotter and make characters misread. Use stroke-type width and pressure profiles.",
      "Character data that is structurally wrong is caught at once by native readers: check every character against a reference before shooting.",
      "Small writing at 1080p disappears with the same chalk width as large writing; give small text heavier chalk."
    ],
    "compositionChecklist": [
      "Chinese is hand-authored stroke data (centre lines + stroke type per stroke) drawn by the chalk engine, never a font's outline. Every character the topic needs is added to the data and checked…",
      "Voice first: it is the loudest element; music sits 15–18 dB under it and comes up only in the pauses.",
      "Structures: a proof built on one board line by line; three wrong answers wiped one after another before the right one; two boards in dialogue, question on one, answer on the other.",
      "Take the stroke order and count from a dictionary that shows the standard order, and write down the type sequence first."
    ],
    "renderHint": {
      "spriteTreatment": "handdrawn",
      "shapeTreatment": "handdrawn",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "paperStrength": 0.3,
        "boilStrength": 0.16,
        "grainStrength": 0.1,
        "vignetteStrength": 0.28
      }
    }
  },
  "opuscar_sketchnote": {
    "id": "opuscar_sketchnote",
    "code": "O17",
    "name": "Sketchnote",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "storytelling",
    "opuscarSlug": "sketchnote",
    "opuscarNum": "17",
    "opuscarCategory": "Sketch & Board",
    "opuscarCategoryEs": "Boceto y Pizarra",
    "nameAlt": "视觉笔记",
    "uses": [
      "Lecture notes",
      "Science explainers",
      "One-page summaries"
    ],
    "demoFilmTitle": "How Bees Make Honey",
    "demoFilmLogline": "One bee makes 1/12 of a teaspoon of honey in her life; the pen follows one yellow drop from flower to jar until the whole page is a poster.",
    "attribution": "Lemo-Opuscar #17 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/sketchnote.jpg",
    "tagline": "One page of visual notes on dot-grid paper, drawn while you watch: a black fineliner writes and draws, a grey marker gives volume and shadow, one yellow marker carries the single…",
    "bestFor": "Lecture notes, Science explainers, One-page summaries · Demo: \"How Bees Make Honey\"",
    "artPhilosophy": "The frame is the page. Warm white dot-grid paper fills the screen; there is no desk, no notebook edge, no hand and no pen prop. Not Whiteboard Explainer (no hand, no wipe, a page that is kept, not erased; tone and volume from marker, not a bare marker line), not Urban Sketch · Pen & Wash (no watercolour, no perspective scene), not Chalkboard, not Data…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Sketchnote (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "handdrawn",
    "audioProfileCode": "B1",
    "background": {
      "sourceType": "gradient",
      "color": "#fbfaf6",
      "gradientTop": "#fdfcf9",
      "gradientBottom": "#f2eee4",
      "mood": "day"
    },
    "palette": {
      "bg": "#fbfaf6",
      "ink": "#1e1e22",
      "accent": "#f5aa00",
      "secondaryAccent": "#3a6ea5",
      "cardBg": "#f1ede2"
    },
    "typography": {
      "headingFont": "Caveat",
      "subtitleFont": "Nunito",
      "subtitleColor": "#1e1e22",
      "activeWordColor": "#3a6ea5",
      "accentWordColor": "#3a6ea5",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#1e1e22"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "slide_left",
    "directionGuideFile": "opuscar/sketchnote.md",
    "creativeRules": [
      "The frame is the page. Warm white dot-grid paper fills the screen; there is no desk, no notebook edge, no hand and no pen prop.",
      "Everything is drawn in front of you, at the speed of a pen: outlines first, then the marker, then the words. Nothing fades in, nothing slides in.",
      "Pens may draw off-screen only when the shot shows other drawn work; a frame should always contain something readable.",
      "24 fps. The camera is smooth on every frame; only the line wobble boils on twos."
    ],
    "svgCraftingRules": [
      "Paper: a flat warm white with a faint grain texture anchored to the page, and a dot grid (26 px pitch, 1.3 px dots) drawn in world space so it scales with the camera.",
      "Fineliner: points resampled every 3 px and offset along the normal by three layered sines (a slow wobble, a medium one, a fine tremor); drawn twice, the second pass thinner (≈ 0.6×), lighter (≈ 0.5 alpha) and…",
      "Ground: warm white paper; dots in a light warm grey. No dark backgrounds, no large black areas.",
      "Ink: one near-black for lines and words; a warm dark grey for secondary notes."
    ],
    "antiPatterns": [
      "Flicker: random numbers drawn per frame make every line jump. Seed every element; let only the wobble phase boil, and only a little.",
      "Text that appears at once: a wipe or a fade reads as a slide. Write along glyph skeletons.",
      "Yellow everywhere: when the accent decorates, it stops meaning. Keep it on one thread plus banners and arrows.",
      "Overcrowded page: if the poster looks like a page of handwriting, the film will too. Leave dot-grid air between blocks."
    ],
    "compositionChecklist": [
      "Hand lettering only, licence-free and self-hosted: a bold casual hand for titles, banners and keywords (e.g. Kalam Bold, 34–84 px), a thin upright hand for notes (e.g. Patrick Hand, 26–32 px)…",
      "Foley from the strokes: fineliner scratch (band-passed noise 2.4–6.5 kHz with paper-tooth grain), lettering (same pen, choppier), marker (softer, 0.7–3.2 kHz, a \"fsh\" per streak); level follows…",
      "Structures: a question answered across a page; a before/after split down the middle of the page; a timeline written left to right, then a pull-back.",
      "inkDraw(pts, o, prog) fineliner (w, amp, passes, closed, dash, alpha); markerDraw(clips, o, prog) marker (col, w, ang, gap, edge, op; extra clips are subtracted, which gives shadows and…"
    ],
    "renderHint": {
      "spriteTreatment": "handdrawn",
      "shapeTreatment": "handdrawn",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "paperStrength": 0.22,
        "boilStrength": 0.18,
        "vignetteStrength": 0.04
      }
    }
  },
  "opuscar_stick_explainer": {
    "id": "opuscar_stick_explainer",
    "code": "O18",
    "name": "Stick-figure Explainer",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "storytelling",
    "opuscarSlug": "stick-explainer",
    "opuscarNum": "18",
    "opuscarCategory": "Sketch & Board",
    "opuscarCategoryEs": "Boceto y Pizarra",
    "nameAlt": "火柴人讲解",
    "uses": [
      "Science explainers",
      "Networks & social ideas",
      "Data comparisons"
    ],
    "demoFilmTitle": "Six Hands Away",
    "demoFilmLogline": "A chain of hands from you to a stranger: tested with letters in 1967, explained by rings that outgrow the Earth, closed around the globe.",
    "attribution": "Lemo-Opuscar #18 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/stick-explainer.jpg",
    "tagline": "Plain stick people on warm paper, one accent colour, and a logic you can watch: people stand on a \"system line\", react to each other, and hold hands. A held hand is not two arms…",
    "bestFor": "Science explainers, Networks & social ideas, Data comparisons · Demo: \"Six Hands Away\"",
    "artPhilosophy": "The people are the diagram. Each figure is a round head and single curved lines, all one weight (an \"even hose\" body). No faces, no hands, no props for heads. The figures act out the idea: who changed, who reacts, who… Not Whiteboard Explainer (no hand drawing the frame, no marker texture), not Pictogram Motion (figures are drawn lines, not filled…",
    "castPolicy": "story_driven",
    "castGuidance": "Elenco narrativo al servicio de la historia en clave Stick-figure Explainer: alterna escenas con personajes integrados al medio (`characterRenderStyle: \"handdrawn\"`) y planos de escenario/objeto sin personaje.",
    "characterRenderStyle": "handdrawn",
    "audioProfileCode": "B1",
    "background": {
      "sourceType": "gradient",
      "color": "#f3f0ea",
      "gradientTop": "#f7f4ef",
      "gradientBottom": "#e9e3d8",
      "mood": "day"
    },
    "palette": {
      "bg": "#f3f0ea",
      "ink": "#24242c",
      "accent": "#eb4a2a",
      "secondaryAccent": "#4e5d73",
      "cardBg": "#e6e0d4"
    },
    "typography": {
      "headingFont": "ArchivoBlack",
      "subtitleFont": "Nunito",
      "subtitleColor": "#24242c",
      "activeWordColor": "#eb4a2a",
      "accentWordColor": "#4e5d73",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#24242c"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "snap_zoom",
    "directionGuideFile": "opuscar/stick-explainer.md",
    "creativeRules": [
      "The people are the diagram. Each figure is a round head and single curved lines, all one weight (an \"even hose\" body). No faces, no hands, no props for heads. The figures act out the idea: who changed, who reacts…",
      "Bodies are continuous. The head sits on the neck with no gap; limbs grow from one point on the torso; every limb is one smooth curve, never a polyline with a corner at the elbow or knee.",
      "Locked frame: rules being set up; reading time — a question; a demonstration; a verdict",
      "60 fps. Figures never jump: every pose change goes through damped springs (hip fast, upper arm medium, forearm slower, head loosest) so forearms arrive late and overshoot slightly. Integrate at a fixed step from a…"
    ],
    "svgCraftingRules": [
      "Paper: one flat warm off-white with a very fine matte grain (± 3 levels of value), drawn once and reused. No vignette, no fibres, no shadows.",
      "Figures: Canvas 2D strokes with round caps and joins. A skeleton (hip, curved spine, two-bone arms, IK legs, a head that rotates about the neck) drives quadratic curves: each limb runs from its root to its tip…",
      "Neutral ground: warm paper. Ink is for lines and type only, never large filled areas.",
      "One accent (a warm red-orange). It marks: the source of a change, the connected path, the person reached, the number that exceeds a threshold. Never decoration, never a second meaning in the same film."
    ],
    "antiPatterns": [
      "Polyline limbs. Straight segments with a rounded corner still read as broken sticks. Use one curve per limb, joint as control point.",
      "Detached heads. A head spring that translates the head lets it float off the neck. Let the lag only rotate the head about the neck.",
      "Two arms touching. Clasped hands drawn as two separate curves meeting at an angle look like a kink. Align the control points through the clasp.",
      "Straight bars. When joined hands pass the shoulder line, the arms go straight for a moment; keep that pass fast and rare."
    ],
    "compositionChecklist": [
      "One geometric sans for everything Latin (e.g. Jost, OFL): titles 600 at 84–92 px with tight tracking (−2), big numbers 600 at 44–150 px, small caps labels 500 at 20–22 px with +3 tracking. A…",
      "Small, light, pitched sounds that follow the hands: kalimba or celesta for each handshake (a rising series when counting), glockenspiel for a pulse passing nodes, marimba for tallies, harp…",
      "Three structures: a single ripple told three times faster each time; a before/after where a chain breaks and is repaired; a countdown where rings shrink to one person.",
      "demo/index.html: paper, the skeleton (joints), the figure drawer (figure, FIGS A/B/C weights), springs (simulate, rowTarget), the ground line with a pulse (wire), the hook chain (S1, s1Target…"
    ],
    "renderHint": {
      "spriteTreatment": "handdrawn",
      "shapeTreatment": "handdrawn",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "paperStrength": 0.24,
        "boilStrength": 0.22,
        "vignetteStrength": 0.06
      }
    }
  },
  "opuscar_ipad_sketch": {
    "id": "opuscar_ipad_sketch",
    "code": "O19",
    "name": "Tablet Sketch Explainer",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "storytelling",
    "opuscarSlug": "ipad-sketch",
    "opuscarNum": "19",
    "opuscarCategory": "Sketch & Board",
    "opuscarCategoryEs": "Boceto y Pizarra",
    "nameAlt": "平板速写讲解",
    "uses": [
      "Food & drink explainers",
      "Craft and how-to",
      "Lifestyle science"
    ],
    "demoFilmTitle": "From Cherry to Cup",
    "demoFilmLogline": "The coffee in your cup turns into a red cherry, then walks back to the cup: ripening, drying, roasting and grinding, one colour change at a time on a single pencil page.",
    "attribution": "Lemo-Opuscar #19 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/ipad-sketch.jpg",
    "tagline": "The whole frame is a cream drawing canvas on a tablet, seen while someone draws and explains: grainy pencil lines go down first, flat colour blocks come after, shifted off the…",
    "bestFor": "Food & drink explainers, Craft and how-to, Lifestyle science · Demo: \"From Cherry to Cup\"",
    "artPhilosophy": "One canvas. Every frame is a region of one page. The page fills up as the film goes and is seen whole at least once; nothing exists off the page (no device bezel, no app toolbar, no hand). Not the sketchnote (dotted paper, ink fineliner that boils, grey marker + one yellow, a pen you never see). Not a whiteboard explainer (white board, black marker, hand).…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Tablet Sketch Explainer (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "handdrawn",
    "audioProfileCode": "B2",
    "background": {
      "sourceType": "gradient",
      "color": "#f3eadb",
      "gradientTop": "#f7f0e3",
      "gradientBottom": "#e9dcc7",
      "mood": "gold"
    },
    "palette": {
      "bg": "#f3eadb",
      "ink": "#43362e",
      "accent": "#dc6a4c",
      "secondaryAccent": "#e0a938",
      "cardBg": "#e9dcc6"
    },
    "typography": {
      "headingFont": "Nunito",
      "subtitleFont": "Nunito",
      "subtitleColor": "#43362e",
      "activeWordColor": "#dc6a4c",
      "accentWordColor": "#e0a938",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#43362e"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "slide_up",
    "directionGuideFile": "opuscar/ipad-sketch.md",
    "creativeRules": [
      "One canvas. Every frame is a region of one page. The page fills up as the film goes and is seen whole at least once; nothing exists off the page (no device bezel, no app toolbar, no hand).",
      "Line first, colour second. Objects are drawn in graphite (white inside), then coloured as a separate pass. Colour sits under the pencil and is visibly shifted off it (offset 5–12 canvas units, down-right), with a…",
      "Extreme push on a line (2.5×): the material: grain, pressure, a line being made — a hook; a detail that needs attention; the first stroke",
      "Marks appear at the speed of a sped-up drawing: a long line 0.3–1.4 s (slow only when the camera is close), small strokes 0.03–0.1 s, a block 0.05–0.4 s. One stylus: marks are mostly sequential; the stylus lifts…"
    ],
    "svgCraftingRules": [
      "Paper: cream canvas with a fixed paper grain (fine value noise plus a slow mottle), anchored to the canvas so it pans, zooms and turns with it. A light screen-space corner falloff only.",
      "Pencil: a stamped-dot brush along a Catmull-Rom spline, one stamp every ~0.5 canvas units; pressure = taper in and out × slow noise, driving both width and density; a small low-frequency wobble along the normal.…",
      "Neutral ground: a warm cream paper; graphite (warm dark brown-grey, never pure black) for every line and word.",
      "System colours (every film): a light graphite for construction lines, one coral for the \"explaining\" marks (arrows, underlines, burst ticks, the one number that matters), one mustard for the highlight block under…"
    ],
    "antiPatterns": [
      "Boiling lines turn it into a sketchnote: keep finished marks still.",
      "Colour on top of the line looks like a sticker: composite colour under the pencil, always multiply.",
      "Perfect fills look vector: keep the offset, the ragged edge and an occasional unfinished block.",
      "Grain in screen space crawls during camera moves: generate it in canvas space, at the buffer resolution, and let the camera scale it."
    ],
    "compositionChecklist": [
      "Lettering on the page is handwriting written stroke by stroke along each glyph's skeleton, then put through the pencil threshold. A casual marker-hand Latin (e.g. Caveat Bold for titles, Medium…",
      "Foley is the pencil: graphite on paper (band noise 0.7–4.2 kHz with paper-tooth bumps and the slow rhythm of a hand), lighter and higher for construction lines, choppier for lettering, broad…",
      "Structures: a loop that ends where it began; a single object taken apart layer by layer; a comparison of three recipes side by side on one page.",
      "PEN(points, {w, p, ta, tb, wob, layer}, t0, d) — a pencil stroke; stamps precomputed so progress never changes geometry. layer: 'light' | 'graph' | 'coral'."
    ],
    "renderHint": {
      "spriteTreatment": "handdrawn",
      "shapeTreatment": "handdrawn",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "paperStrength": 0.24,
        "boilStrength": 0.14,
        "vignetteStrength": 0.06
      }
    }
  },
  "opuscar_marker_paper": {
    "id": "opuscar_marker_paper",
    "code": "O20",
    "name": "Marker on Paper",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "storytelling",
    "opuscarSlug": "marker-paper",
    "opuscarNum": "20",
    "opuscarCategory": "Sketch & Board",
    "opuscarCategoryEs": "Boceto y Pizarra",
    "nameAlt": "马克笔白纸速写",
    "uses": [
      "Worked problems",
      "Science explainers",
      "Lessons"
    ],
    "demoFilmTitle": "How Far Can You See?",
    "demoFilmLogline": "A felt-tip marker works out how far the horizon is from a beach, then shows that climbing a hundred times higher only lets you see ten times farther.",
    "attribution": "Lemo-Opuscar #20 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/marker-paper.jpg",
    "tagline": "A pad of matte white paper and one bullet-tip permanent marker in black, with a red and a blue marker for meaning only: blue is what we know, red is what we want. A problem is…",
    "bestFor": "Worked problems, Science explainers, Lessons · Demo: \"How Far Can You See?\"",
    "artPhilosophy": "The frame is the sheet. A warm matte white paper fills the screen; no desk, no pad edge, no props, no hand, no pen. Not Whiteboard Explainer: that is a glossy board with ghost marks, floating markers and magnets, and a camera travelling over one big knowledge map. Not Chalkboard: dark slate, chalk grain, wipe-and-rewrite. Not a sketchnote: no dot grid, no…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Marker on Paper (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "handdrawn",
    "audioProfileCode": "B1",
    "background": {
      "sourceType": "gradient",
      "color": "#faf9f5",
      "gradientTop": "#fcfbf8",
      "gradientBottom": "#f0ede4",
      "mood": "day"
    },
    "palette": {
      "bg": "#faf9f5",
      "ink": "#1b1c20",
      "accent": "#e23b2e",
      "secondaryAccent": "#2456d6",
      "cardBg": "#efece4"
    },
    "typography": {
      "headingFont": "Permanent Marker",
      "subtitleFont": "Inter",
      "subtitleColor": "#1b1c20",
      "activeWordColor": "#e23b2e",
      "accentWordColor": "#2456d6",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#1b1c20"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "whip_left",
    "directionGuideFile": "opuscar/marker-paper.md",
    "creativeRules": [
      "The frame is the sheet. A warm matte white paper fills the screen; no desk, no pad edge, no props, no hand, no pen.",
      "One bullet-tip marker line. Thick (6–10 px at full frame), near-constant width, a slightly denser touch-down, a slight lift at the end, corners overshot because each side is a separate stroke.",
      "Framing rules: a text is either wholly in frame or wholly out, never cut; when leaning in, choose a zoom that pushes the title out completely or keeps it whole. Comparisons are fully in frame and held ≥ 2.5 s.",
      "Drawings change on twos: 12 drawings a second at 24 fps. The camera moves smoothly at 24 fps."
    ],
    "svgCraftingRules": [
      "Canvas 2D. Each stroke is a filled ribbon (bullet nib, width ≈ constant, ±3 % noise, a 0.86→1 ramp over the first 3 widths, a 10 % lift over the last 2) built from a resampled, Chaikin-smoothed polyline with a…",
      "Drawn up to a length: a stroke in progress is cut at its head with a round cap; a letter in progress is revealed by a fat mask along its glyph's centre line (stroke order from a thinned skeleton), so letters keep…",
      "Ground: warm white paper. Ink: black for structure (≈ 90 % of the ink on any sheet).",
      "Blue = given, red = wanted. The meaning is fixed for the whole film: the same quantity keeps its colour in the drawing and in the algebra. Where the topic has a hot/cold axis, red/blue may also carry it, in the…"
    ],
    "antiPatterns": [
      "Flicker in letters. Never re-randomise letters per frame; lay them out once, fixed seeds, no boil.",
      "Dirty paper. Shadows under text, vignettes and scan grime read as \"unclean\". Only the peel casts a shadow.",
      "Red everywhere. Two red foci on one sheet kill the semantics; demote one to black.",
      "Text cut by the frame edge when leaning in: pick the zoom from the text boxes (wholly in or wholly out)."
    ],
    "compositionChecklist": [
      "Latin: Kalam (OFL) — Bold for questions, labels, answers; Regular for small notes. Chinese: LXGW Marker Gothic 霞鹜漫黑 (OFL), one short line under an English question.",
      "Foley follows every pen-down: a felt tip on matte paper — band-limited noise lower and softer than a fineliner, brightening with nib speed, with the paper's tooth in it; a faint squeak on long…",
      "Structures: a single problem solved and generalised; a myth tested on three sheets and refuted on the fourth; two quantities compared until the surprise number is circled.",
      "demo/pen.js: Stroke (resample, smooth, wobble, boil, corners), shapes (line, poly, curve, arc, circle, rect, arrow, arrow2, wavy, dashed, hatch), Ink (stroke(s, upTo), layout() / write(T, upTo)…"
    ],
    "renderHint": {
      "spriteTreatment": "handdrawn",
      "shapeTreatment": "handdrawn",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "paperStrength": 0.24,
        "boilStrength": 0.24,
        "celContrast": 0.12,
        "vignetteStrength": 0.04
      }
    }
  },
  "opuscar_ink_wash": {
    "id": "opuscar_ink_wash",
    "code": "O21",
    "name": "Chinese Ink Wash",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "stylized",
    "opuscarSlug": "ink-wash",
    "opuscarNum": "21",
    "opuscarCategory": "Traditional Crafts",
    "opuscarCategoryEs": "Artesanía Tradicional",
    "nameAlt": "中国水墨",
    "uses": [
      "Wuxia",
      "Cultural brands",
      "Poetry"
    ],
    "demoFilmTitle": "The Swordsman and the River",
    "demoFilmLogline": "A swordsman crosses the river on the water and splits the current with a single stroke.",
    "attribution": "Lemo-Opuscar #21 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/ink-wash.jpg",
    "tagline": "Xieyi ink painting on rice paper, animated: blank paper is space, one brushstroke is a mountain, a wave, a gesture or a cut.",
    "bestFor": "Wuxia, Cultural brands, Poetry · Demo: \"The Swordsman and the River\"",
    "artPhilosophy": "An ink painting (水墨) painted and unrolled before you: black ink on warm rice paper in five tones, plus one red, the vermilion seal. Not watercolour (no colour washes), not vector art with a brush texture (no flat fills or closed outlines), not a calligraphy title sequence.",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Chinese Ink Wash (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B2",
    "background": {
      "sourceType": "gradient",
      "color": "#f2ecde",
      "gradientTop": "#f6f1e6",
      "gradientBottom": "#e4dac3",
      "mood": "day"
    },
    "palette": {
      "bg": "#f2ecde",
      "ink": "#1f1d1a",
      "accent": "#b02e22",
      "secondaryAccent": "#6e7378",
      "cardBg": "#e7dec9"
    },
    "typography": {
      "headingFont": "Cinzel",
      "subtitleFont": "Merriweather",
      "subtitleColor": "#1f1d1a",
      "activeWordColor": "#b02e22",
      "accentWordColor": "#6e7378",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#1f1d1a"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "ink_brush_wipe",
    "directionGuideFile": "opuscar/ink-wash.md",
    "creativeRules": [
      "An ink painting (水墨) painted and unrolled before you: black ink on warm rice paper in five tones, plus one red, the vermilion seal.",
      "No Western outlines: forms are made by loaded brushstrokes whose dark edge is the contour (没骨, \"boneless\" painting), by wet washes that bleed into the paper, and by dry, fast strokes where the paper shows through…",
      "Locked frame on the paper: The page is the stage; things are painted in — a thing forming; a line being read; a still decision",
      "Figures step at 12 fps (on twos); their position, the camera, blooms, ripples and splatter move on ones at 24 fps."
    ],
    "svgCraftingRules": [
      "Paper is procedural, in the compositor, never a texture file: warm rice paper (around #F2ECDE), cloud mottling, long fibres, pulp flecks, grain that fades when zoomed out (or it shimmers), a light vignette…",
      "Ink is stroke opacity multiplied onto paper (never an overlay), in five tones (墨分五色):",
      "Ink only, from cool grey at low density to warm black at full density. No other hue in the world.",
      "One vermilion (around #B02E22), for the seal and at most one tiny accent in the story (an object the protagonist carries). The accent finds the protagonist in wide shots and can rhyme with the seal. Never a red…"
    ],
    "antiPatterns": [
      "Dry brush looks like dashed lines → breaks from long-scale noise and an ink load that drops along the stroke.",
      "Parallel semi-transparent strokes make bodies look like organ pipes → one base mass + two loaded strokes.",
      "Big side-brush strokes look like a hairbrush → a gradient mass + a few low-dryness strokes. Gradients in vertical bands leave seams → a cached per-pixel layer.",
      "A stroke body split between wet and dry layers loses density → full body in the dry layer plus a wet halo."
    ],
    "compositionChecklist": [
      "Subtitles are inscriptions (题跋): a classical italic serif (Cormorant Garamond italic), ink-coloured, no box, ≤ 2 lines, placed in each shot's empty paper. A small vermilion square marks the…",
      "Guqin-led, not piano and strings: guqin (core/audio/pluck.py guqin: open and stopped strings, slides, vibrato, glassy harmonics, sweeps), a low breathy xiao, big drum and timpani for mass…",
      "Structures: one character, stroke by stroke (no figure; each stroke of one large character opens into a vignette of the topic); a hanging scroll (a tilt from sky to ground through four stages…",
      "In demo/: ink.js (brush engine: strokes, bristles, loaded strokes, masses, blots), comp.js (WebGL rice-paper compositor: bleed, edge pigment, paper, bloom), land.js (mountains, cun, cliffs…"
    ],
    "renderHint": {
      "spriteTreatment": "handdrawn",
      "shapeTreatment": "handdrawn",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "paperStrength": 0.42,
        "sepiaStrength": 0.08,
        "grainStrength": 0.06,
        "vignetteStrength": 0.2
      }
    }
  },
  "opuscar_shadow_puppet": {
    "id": "opuscar_shadow_puppet",
    "code": "O22",
    "name": "Shadow Puppetry",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "stylized",
    "opuscarSlug": "shadow-puppet",
    "opuscarNum": "22",
    "opuscarCategory": "Traditional Crafts",
    "opuscarCategoryEs": "Artesanía Tradicional",
    "nameAlt": "皮影戏",
    "uses": [
      "Myths & folklore",
      "Heritage",
      "Festivals"
    ],
    "demoFilmTitle": "Hou Yi Shoots the Suns",
    "demoFilmLogline": "Ten suns scorch the earth until the archer Hou Yi draws his bow, told with leather puppets on a lit screen.",
    "attribution": "Lemo-Opuscar #22 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/shadow-puppet.jpg",
    "tagline": "Chinese shadow theatre: translucent dyed-hide puppets, carved like lace, pressed against a cotton screen and lit from behind by oil lamps.",
    "bestFor": "Myths & folklore, Heritage, Festivals · Demo: \"Hou Yi Shoots the Suns\"",
    "artPhilosophy": "A white cloth screen; behind it, flat puppets cut from translucent dyed hide, lit by an oil lamp. Not a black silhouette film (colour is the second protagonist), not paper-cut (the light comes through), not stained glass (no lead lines; pieces move and overlap), not flat vector cut-out animation.",
    "castPolicy": "story_driven",
    "castGuidance": "Elenco narrativo al servicio de la historia en clave Shadow Puppetry: alterna escenas con personajes integrados al medio (`characterRenderStyle: \"paper_cutout\"`) y planos de escenario/objeto sin personaje.",
    "characterRenderStyle": "paper_cutout",
    "audioProfileCode": "B8",
    "background": {
      "sourceType": "gradient",
      "color": "#2b1a0e",
      "gradientTop": "#5c3718",
      "gradientBottom": "#1d1108",
      "mood": "gold"
    },
    "palette": {
      "bg": "#2b1a0e",
      "ink": "#fff0cf",
      "accent": "#d93b2b",
      "secondaryAccent": "#f5a638",
      "cardBg": "#422714"
    },
    "typography": {
      "headingFont": "Cinzel",
      "subtitleFont": "Merriweather",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#d93b2b",
      "accentWordColor": "#f5a638",
      "strokeColor": "#0b0c10",
      "strokeWidth": 4,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "curtain_open",
    "directionGuideFile": "opuscar/shadow-puppet.md",
    "creativeRules": [
      "A white cloth screen; behind it, flat puppets cut from translucent dyed hide, lit by an oil lamp.",
      "Colour arrives by transmitted light: dyes glow like stained glass, carved holes shine brightest, overlaps go darker.",
      "Audience seat (whole stage, heads below): \"This is a show\" — a legend; a lesson; a framed memory",
      "24 fps continuous for puppets and camera; only swapped effect pieces (fire, water) step at 12 fps."
    ],
    "svgCraftingRules": [
      "hideTransmission: a 2D canvas that starts white; every piece is drawn with multiply. Holes stay white, overlaps darken by themselves.",
      "lampLight: per lamp a broad lobe plus a tight hotspot (~6 : 1), each flickering independently (a few % of ~7 Hz value noise plus a faster sine). Warm light, never white.",
      "All colour is transmitted: a dye filters warm lamplight, so nothing is brighter than the lamp and every hue leans warm.",
      "3–5 saturated dyes + raw hide (the neutral) + ink (outlines, hair, boots). Holes are the brightest value."
    ],
    "antiPatterns": [
      "Flat clip-art look → hide texture, denser openwork, deeper dyes, carved outlines everywhere.",
      "Figures unreadable in profile → bigger head, fuller lower body, collar piece, contrasting sleeves.",
      "Radiating shapes read as saw blades or petals → flame tongues with a fat base, belly and hooked tip, alternating curl.",
      "Grey corners when overexposed → warm vignette."
    ],
    "compositionChecklist": [
      "Subtitles belong to the theatre: a storyteller's placard (narrow dark-lacquer board, thin gold line, small carved seal), a label on a rod, or letters carved into hide. Classical OFL serif (e.g.…",
      "Percussion first, not piano and strings (gong-and-drum pattern thinking, 锣鼓经): low barrel drum, hard high clapper drum (woodblock), cymbals, small gong with rising pitch (\"tai\"), big gong with…",
      "Structures: a procession (one long pan; each figure adds a dye until the cloth is a full street); two puppeteers (rival hands argue through their puppets; backstage shows who is winning); a…",
      "In demo/: carve.js (piece sprites, cut / cutLine / cutTaper, pattern library, hide texture, rivets), gl.js (WebGL2 compositor: lamp field × transmission × cloth, mirror, bloom, haze, warm…"
    ],
    "renderHint": {
      "spriteTreatment": "paper_cutout",
      "shapeTreatment": "comic_ink",
      "textTreatment": "clean",
      "castFloorShadow": true,
      "rimLightColor": "#ffd27a",
      "rimLightStrength": 0.36,
      "ambientTint": "#4a250d",
      "ambientMix": 0.14,
      "shader": {
        "paperStrength": 0.34,
        "halationStrength": 0.4,
        "filmicStrength": 0.22,
        "vignetteStrength": 0.42,
        "halationTint": [
          0.85,
          0.23,
          0.17
        ]
      }
    }
  },
  "opuscar_ukiyoe": {
    "id": "opuscar_ukiyoe",
    "code": "O23",
    "name": "Ukiyo-e",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "stylized",
    "opuscarSlug": "ukiyoe",
    "opuscarNum": "23",
    "opuscarCategory": "Traditional Crafts",
    "opuscarCategoryEs": "Artesanía Tradicional",
    "nameAlt": "浮世绘",
    "uses": [
      "Travel",
      "Japanese culture",
      "Poetry"
    ],
    "demoFilmTitle": "Toward the Mountain",
    "demoFilmLogline": "A traveller walks toward a distant mountain; every shot is a woodblock print, a great wave at the climax, the mountain and the whole scroll at the end.",
    "attribution": "Lemo-Opuscar #23 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/ukiyoe.jpg",
    "tagline": "Edo-period woodblock prints brought to life: flat colour blocks, carved ink lines, bokashi skies, paper you can feel, and a camera that moves over the print like an unrolling…",
    "bestFor": "Travel, Japanese culture, Poetry · Demo: \"Toward the Mountain\"",
    "artPhilosophy": "Paper is always visible: warm washi, long fibres, slight edge ageing. Not a flat vector illustration with a paper overlay (no woodgrain, no misregistration), not Chinese ink wash (no bleeding washes, colour is printed, not painted), not anime cel shading (no light and shadow on forms).",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Ukiyo-e (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "historical_cartoon",
    "audioProfileCode": "B8",
    "background": {
      "sourceType": "gradient",
      "color": "#efe5cf",
      "gradientTop": "#f2e9d5",
      "gradientBottom": "#decda9",
      "mood": "day"
    },
    "palette": {
      "bg": "#efe5cf",
      "ink": "#1c1b18",
      "accent": "#274c77",
      "secondaryAccent": "#c44536",
      "cardBg": "#e2d4b5"
    },
    "typography": {
      "headingFont": "Cinzel",
      "subtitleFont": "Merriweather",
      "subtitleColor": "#1c1b18",
      "activeWordColor": "#274c77",
      "accentWordColor": "#c44536",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#1c1b18"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "wipe_left",
    "directionGuideFile": "opuscar/ukiyoe.md",
    "creativeRules": [
      "Paper is always visible: warm washi, long fibres, slight edge ageing.",
      "Each colour is its own block, slightly out of register (1.5–2.5 px) with the key line.",
      "Locked frame on one sheet: Reading a print on a wall — a place; a portrait; a still moment",
      "Prints are still. Most of the frame does not move; each view has one or two small actions (steam, rain, a lantern, a falling leaf)."
    ],
    "svgCraftingRules": [
      "The sheet is the frame: the print fills the screen at zoom 1, inside a thick + thin ink border, with a paper margin beyond. Sheets can sit on a long mounting scroll (darker tan paper, a roller at one end), so the…",
      "Blocks: draw each colour group into its own offscreen canvas, cached once (key lines; blues; greens / secondary; reds / figures). Composite each with a small fixed registration offset (1.5–2.5 px, a different…",
      "A pigment set, not a colour wheel: 6–9 flat hues, each printed from its own block, over the paper ground. No gradients except bokashi, no shading on forms.",
      "Sumi key line over everything; paper is the white (no white pigment for foam, snow, mist, blank sky)."
    ],
    "antiPatterns": [
      "Bokashi from fillRect strips leaves vertical seams → build it per pixel.",
      "Too much speckle or fibre makes dark areas look like sandpaper or scratched film → specks α ≈ 0.3, fibres α ≈ 0.09.",
      "A perspective grid for fields looks digital → parallel, slanted, flat layering.",
      "Pine clusters drawn as half-discs look like parasols → flat pads with needle fans."
    ],
    "compositionChecklist": [
      "Subtitle = a horizontal cartouche: a cream slip with a thick + thin ink border and a small red seal at the left; Shippori Mincho (500) in sumi, centred near the bottom. It \"prints\" in with the…",
      "Japanese instruments, not piano and pads: shamisen (core/audio/pluck.py shamisen, with sawari buzz), shakuhachi, koto, taiko and shime-daiko, kotsuzumi / ōtsuzumi calls, hyōshigi (wooden…",
      "Structures: alternate impressions (one key block of a single street, reprinted for dawn, rain, festival night and snow); a triptych unfolding (three sheets revealed one at a time, the story…",
      "In demo/: print.js (paper, woodgrain, baren, specks, blocks, bokashi, carved lines, reveal masks, cartouche, seals: the reusable core), nature.js (mountains, pines, rocks, rain, birds), wave.js…"
    ],
    "renderHint": {
      "spriteTreatment": "handdrawn",
      "shapeTreatment": "comic_ink",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "paperStrength": 0.38,
        "inkEdgeStrength": 0.2,
        "sepiaStrength": 0.08,
        "celContrast": 0.14,
        "vignetteStrength": 0.16
      }
    }
  },
  "opuscar_papercut_red": {
    "id": "opuscar_papercut_red",
    "code": "O24",
    "name": "Red Paper-cut",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "stylized",
    "opuscarSlug": "papercut-red",
    "opuscarNum": "24",
    "opuscarCategory": "Traditional Crafts",
    "opuscarCategoryEs": "Artesanía Tradicional",
    "nameAlt": "红色窗花剪纸",
    "uses": [
      "Lunar New Year",
      "Festive greetings",
      "Folk tales"
    ],
    "demoFilmTitle": "Nian Comes to Town",
    "demoFilmLogline": "On New Year's Eve the beast Nian comes to town, and one girl's giant paper-cut lights up the village to scare it off.",
    "attribution": "Lemo-Opuscar #24 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/papercut-red.jpg",
    "tagline": "Chinese window-flower paper-cuts brought to life: jointed red cut-outs on paper grounds, where the cut is the drawing and the holes are where the light gets in.",
    "bestFor": "Lunar New Year, Festive greetings, Folk tales · Demo: \"Nian Comes to Town\"",
    "artPhilosophy": "Every visible thing is a piece of paper that was cut with scissors and laid flat on another sheet. Not shadow puppetry: no light behind a screen, no translucent dyed hide, no rods. Here the paper is front-lit and opaque; backlight is a special event you save for the moment that needs it. Not flat vector art (no strokes, no gradients), not a silhouette film…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Red Paper-cut (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "paper_cutout",
    "audioProfileCode": "B2",
    "background": {
      "sourceType": "gradient",
      "color": "#f7eedb",
      "gradientTop": "#fbf4e6",
      "gradientBottom": "#eadac0",
      "mood": "gold"
    },
    "palette": {
      "bg": "#f7eedb",
      "ink": "#241212",
      "accent": "#c8102e",
      "secondaryAccent": "#e5a93c",
      "cardBg": "#ebdcb9"
    },
    "typography": {
      "headingFont": "Cinzel",
      "subtitleFont": "NotoSans",
      "subtitleColor": "#241212",
      "activeWordColor": "#c8102e",
      "accentWordColor": "#e5a93c",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#241212"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "diamond_iris",
    "directionGuideFile": "opuscar/papercut-red.md",
    "creativeRules": [
      "Every visible thing is a piece of paper that was cut with scissors and laid flat on another sheet.",
      "There is no painting, no gradient shading, no outline stroke: detail, volume and expression come only from what was cut away.",
      "Extreme close-up tracking the scissor tip: making; attention to craft — a beginning of work; a precise act; a signature",
      "Characters step at 12 fps (pose sampled at floor(t·12)/12); camera, light, weather, flames and flying pieces move on ones at 24 fps."
    ],
    "svgCraftingRules": [
      "Paper grain: a neutral-grey texture in soft-light inside each piece (dye mottling, fibres, specks), then the piece's alpha restored with destination-in, so holes stay holes.",
      "Cut edge: every silhouette is a polyline with a slight low-frequency wobble (hand-cut), a 1 px light rim upper-left and a dark rim lower-right (the cut face). Architecture and machines use straight segments +…",
      "China red (around #d2201f, range #c8102e–#d7261e) is the hero material. Depth and role are shown by paper tones one step apart, not by shading: near pieces one step brighter, far pieces one step darker, an…",
      "Ground and hero must be different paper families. If background and hero are both red, the silhouettes stop popping. At night, all background layers are one dark dyed family and only the pieces that matter to the…"
    ],
    "antiPatterns": [
      "Red on red reads as one blob → different ground family, near/far paper tones, inset contours for overlaps.",
      "Darkening a layer through the light map also darkens what covers it → tint the layer itself (multiply + restore alpha).",
      "A flat cos-squashed flap reads as a sliding card, not a fold → strips with fake perspective, darken as it stands up, show the back colour.",
      "Cut reveal shows the uncut stack through the holes → stack thickness inside the \"uncut\" mask only; the cut part gets its own offset copies."
    ],
    "compositionChecklist": [
      "Subtitles are a paper strip in the world, e.g. a red banner (横批) darker than the picture's reds so cream text holds, serrated edges, swallow-tail ends; a sturdy OFL serif (e.g. Fraunces…",
      "Foley follows the material: scissors = metallic shear sweep (2.5–9 kHz) + a short ring + a fibre crack; folds = swish + crease tap; unfold = sharp snap; heavy steps = cardboard thud, not flesh…",
      "Structures: a year of twelve cuts (a zodiac or calendar wheel, one wedge per month, rotating); an assembly line (a product built piece by piece from cut parts, each part a pattern); a letter (a…",
      "In demo/: paper.js (paper textures, piece builder: fill, cut, inset, edge, grain, shadows, transmission), motifs.js (folk pattern library), rig.js (2D affine rig helpers), tuanhua.js (8-fold…"
    ],
    "renderHint": {
      "spriteTreatment": "paper_cutout",
      "shapeTreatment": "paper_cutout",
      "textTreatment": "paper_sticker",
      "castFloorShadow": true,
      "paperBorderColor": "#f7eedb",
      "shader": {
        "paperStrength": 0.34,
        "celContrast": 0.16,
        "vignetteStrength": 0.18
      }
    }
  },
  "opuscar_paper_lantern": {
    "id": "opuscar_paper_lantern",
    "code": "O25",
    "name": "Paper-cut Lightbox",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "stylized",
    "opuscarSlug": "paper-lantern",
    "opuscarNum": "25",
    "opuscarCategory": "Traditional Crafts",
    "opuscarCategoryEs": "Artesanía Tradicional",
    "nameAlt": "纸雕灯影",
    "uses": [
      "Journeys and travel",
      "Farewells and anniversaries",
      "Places and their stories"
    ],
    "demoFilmTitle": "The Last Night Train",
    "demoFilmLogline": "An old night train makes its last run, from a snowy mountain halt through a long tunnel to the sea, its lit windows going out one by one at the end of the line.",
    "attribution": "Lemo-Opuscar #25 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/paper-lantern.jpg",
    "tagline": "A layered paper-cut shadow box (纸雕灯) lit from behind: 6–9 sheets of cut card stacked in a shallow box, a warm light glowing through the paper, windows and moons burning through…",
    "bestFor": "Journeys and travel, Farewells and anniversaries, Places and their stories · Demo: \"The Last Night Train\"",
    "artPhilosophy": "A paper layer: a flat cut sheet, one flat colour, fibre grain, a thin warm rim of light on its top edge and a dark band on its bottom edge. Back layers lighter and cooler, the front almost black: that value ladder is… Not flat paper-cut animation (here: depth, backlight, cast shadows), not shadow puppetry (no single screen, no rods), not a 3D diorama…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Paper-cut Lightbox (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "paper_cutout",
    "audioProfileCode": "B2",
    "background": {
      "sourceType": "gradient",
      "color": "#0a1330",
      "gradientTop": "#162757",
      "gradientBottom": "#080f26",
      "mood": "night"
    },
    "palette": {
      "bg": "#0a1330",
      "ink": "#f6e7cc",
      "accent": "#ffb862",
      "secondaryAccent": "#6a86c2",
      "cardBg": "#16244f"
    },
    "typography": {
      "headingFont": "Playfair Display",
      "subtitleFont": "Nunito",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#ffb862",
      "accentWordColor": "#6a86c2",
      "strokeColor": "#0b0c10",
      "strokeWidth": 3,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "parallax_wipe_25d",
    "directionGuideFile": "opuscar/paper-lantern.md",
    "creativeRules": [
      "A paper layer: a flat cut sheet, one flat colour, fibre grain, a thin warm rim of light on its top edge and a dark band on its bottom edge. Back layers lighter and cooler, the front almost black: that value ladder…",
      "Light through paper: a warm, cloudy translucency (pulp mottling), strongest near the light source. Windows, lanterns, trails of light are holes / emissive windows that burn and bloom.",
      "Slow dolly in, nearly frontal: intimacy; being drawn into a place — a memory; a detail that matters; a lit window",
      "Everything moves like paper on a stick: layers slide (x/y), rotate about a pivot, scale in from 0 along one axis (\"written out\"), or light up. No squash and stretch, no morphing, no bending."
    ],
    "svgCraftingRules": [
      "Units in metres, y up. Layers from z ≈ −0.14 (sky) to 0 (front); camera at z ≈ 0.2–0.56, fov ~26°. In box framing, sheets are never larger than the cavity. In full-bleed shots that travel, a layer may be a long…",
      "A layer is a Canvas2D drawing in metre space mapped to a plane; cut-outs are destination-out holes. Finish on every sheet: fibre grain (source-atop), a warm top rim and a dark bottom shade, each shifted a few px.",
      "Back layers bright and translucent, front layers dark and opaque. Each layer is one flat colour; the ladder of values from back to front is the depth. Never break it (a pale front layer flattens the box).",
      "One temperature per stack, chosen by the scene (cool night, warm interior, violet or green elsewhere). Changing ladder is how the film says \"another place\"."
    ],
    "antiPatterns": [
      "destination-out cut-outs need an opaque fillStyle before punching, or the hole is half-cut (world.js cut(x, fn) does it).",
      "Soft shadows bleed and halo: layers that must not take part need both shadow: false and recv: false.",
      "A transparent radial-gradient texture shows a square edge as an additive glow → use an analytic shader falloff (burst()).",
      "A near-plane curtain whose halves don't meet at their front edges leaves a slit of the old shot."
    ],
    "compositionChecklist": [
      "Text in the picture is paper: titles, letters, poems and captions are cut strips inside the box, revealed by growing from an anchor edge (scale the texture repeat with the mesh so glyphs aren't…",
      "Instruments that sit like light behind paper: felt piano, music box, celesta, harp or plucked zithers, bamboo flutes, soft strings; a solo instrument of the topic's culture. No drum kit…",
      "Structures: one window, one year (a locked lamp; the scene inside changes season by season, light the only transition); a vertical stack (the film tilts down through sky, city, street…",
      "In demo/src/: paper.js (sheet() = one lit paper layer with an optional glow map and reveal uniforms; skyPanel, moon, text, burst), stage.js (scene, top spot, backlight uniforms, aim() camera)…"
    ],
    "renderHint": {
      "spriteTreatment": "paper_cutout",
      "shapeTreatment": "paper_cutout",
      "textTreatment": "clean",
      "castFloorShadow": true,
      "paperBorderColor": "#f0c890",
      "rimLightColor": "#ffb862",
      "rimLightStrength": 0.44,
      "ambientTint": "#1b2e66",
      "ambientMix": 0.12,
      "backgroundDofPx": 1.4,
      "parallaxStrength": 1.45,
      "shader": {
        "paperStrength": 0.26,
        "halationStrength": 0.42,
        "dofStrength": 0.2,
        "filmicStrength": 0.22,
        "vignetteStrength": 0.34,
        "halationTint": [
          1,
          0.72,
          0.38
        ]
      }
    }
  },
  "opuscar_stained_glass": {
    "id": "opuscar_stained_glass",
    "code": "O26",
    "name": "Stained Glass",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "stylized",
    "opuscarSlug": "stained-glass",
    "opuscarNum": "26",
    "opuscarCategory": "Traditional Crafts",
    "opuscarCategoryEs": "Artesanía Tradicional",
    "nameAlt": "彩色玻璃窗",
    "uses": [
      "Legends",
      "Heritage",
      "Holiday stories"
    ],
    "demoFilmTitle": "The Dragon of the East Window",
    "demoFilmLogline": "Sunlight crosses a cathedral window from dawn to dusk, waking each pane of a knight-and-dragon tale.",
    "attribution": "Lemo-Opuscar #26 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/stained-glass.jpg",
    "tagline": "A medieval stained-glass window seen from inside a dark stone hall, alive only where the sun touches it: light is the clock, the camera and the story.",
    "bestFor": "Legends, Heritage, Holiday stories · Demo: \"The Dragon of the East Window\"",
    "artPhilosophy": "Cut pieces of coloured glass in dark lead cames, faces and folds painted in brown grisaille. Not vector art with black outlines, not a kaleidoscope or Voronoi filter, not Tiffany Art Nouveau, not mosaic (mosaic reflects; glass transmits).",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Stained Glass (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B8",
    "background": {
      "sourceType": "gradient",
      "color": "#0e1326",
      "gradientTop": "#1c2d66",
      "gradientBottom": "#0b0f1f",
      "mood": "night"
    },
    "palette": {
      "bg": "#0e1326",
      "ink": "#f8eed9",
      "accent": "#c82333",
      "secondaryAccent": "#e6b43c",
      "cardBg": "#1a2447"
    },
    "typography": {
      "headingFont": "Cinzel",
      "subtitleFont": "Merriweather",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#c82333",
      "accentWordColor": "#e6b43c",
      "strokeColor": "#0b0c10",
      "strokeWidth": 4,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "light_leak",
    "directionGuideFile": "opuscar/stained-glass.md",
    "creativeRules": [
      "Cut pieces of coloured glass in dark lead cames, faces and folds painted in brown grisaille.",
      "Glass has no light of its own: it glows only when the sun is behind it and throws a soft coloured copy onto the stone floor; unlit, it is dark and milky.",
      "Truck sideways with the band of light: Time passing, the story moving on — a sequence of steps; a day; chapters",
      "Figures step at 8 fps; light, camera, shafts and dust move on ones (24 fps): stepped light reads as flicker."
    ],
    "svgCraftingRules": [
      "additive light shafts with dust · bloom (bright glass eats into the lead: the \"irradiation\" effect)",
      "Hue-preserving tone mapping: per-channel 1-exp(-x) turns cobalt pastel; blend to per-channel only at the very top so a sun disc burns white while blue stays jewel blue.",
      "Two hues carry the picture (one deep, one hot); three or four more only as small touches. Example (Chartres logic): cobalt ground, ruby, touches of gold, green, murrey.",
      "Greenish white glass sparingly (faces, fillets, sky). Flesh darker than you think, or backlit faces burn white."
    ],
    "antiPatterns": [
      "Hidden leads show through front pieces → erase the surface under each piece before stroking its lead.",
      "Pastel glass → hue-preserving tone mapping; darker flesh. Red dusk × blue glass = mud → keep blue alive, raise intensity.",
      "Voronoi reads as a filter; flat fills read as clip-art → hand-cut lozenges, texture on every piece, heavy grisaille.",
      "A sharp floor patch looks like a decal → blur, desaturate, stone-modulate, halo. Shafts at full strength at the window wash out the pane."
    ],
    "compositionChecklist": [
      "Subtitles: a parchment banderole near the bottom (curled ends, gentle sag, thin rule), IM Fell English ~44 px in dark ink. It unfurls from the centre; text fades in only once it is ≥ 75 % open…",
      "Instruments: organ (pedal drone, soft stops, full), harp, hand chimes, tubular bells, recorder or a chant-like voice, water-glass notes, timpani; also hurdy-gurdy drone, psaltery, portative…",
      "Structures: a rose window as a dial (petals lit in turn like hours, the centre the answer); one tall lancet read bottom to top (a tilt up a life or a process, medallion by medallion); two…",
      "In demo/: glass.js (pieces, textures, lead, grisaille, lozenges), comp.js (WebGL2 compositor), window.js (lancets, rose, borders, wall, carving), scene.js (camera, floor projection, shafts…"
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "comic_ink",
      "textTreatment": "clean",
      "rimLightColor": "#ffd27a",
      "rimLightStrength": 0.38,
      "shader": {
        "inkEdgeStrength": 0.32,
        "halationStrength": 0.44,
        "celContrast": 0.28,
        "filmicStrength": 0.2,
        "vignetteStrength": 0.36,
        "halationTint": [
          0.78,
          0.14,
          0.2
        ]
      }
    }
  },
  "opuscar_gilded_illumination": {
    "id": "opuscar_gilded_illumination",
    "code": "O27",
    "name": "Gilded Illumination",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "stylized",
    "opuscarSlug": "gilded-illumination",
    "opuscarNum": "27",
    "opuscarCategory": "Traditional Crafts",
    "opuscarCategoryEs": "Artesanía Tradicional",
    "nameAlt": "金箔彩绘",
    "uses": [
      "Fables and picture-book stories",
      "Holiday and festival shorts",
      "Brand and origin stories"
    ],
    "demoFilmTitle": "Borrowed Light",
    "demoFilmLogline": "In a painted world where only gold shines, the sun goes out; a girl carries the last lamp up the mountain and gives it its light back.",
    "attribution": "Lemo-Opuscar #27 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/gilded-illumination.jpg",
    "tagline": "The whole frame is one gilded miniature painting, and the story happens inside it: flat mineral pigments inside firm ink outlines, white-lead highlights and dots, and real gold…",
    "bestFor": "Fables and picture-book stories, Holiday and festival shorts, Brand and origin stories · Demo: \"Borrowed Light\"",
    "artPhilosophy": "Flat pigment, firm line. Every shape is one flat colour, a darker band just inside the outline, a firm ink outline (never hairline: at least ~2.5 px on screen in a wide shot, thicker in close-ups) and white-lead… Not Stained Glass (no lead cames, no transmitted light), not Art Deco (no streamlined geometry, no metallic gradients as decoration), not Ukiyo-e…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Gilded Illumination (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "historical_cartoon",
    "audioProfileCode": "B8",
    "background": {
      "sourceType": "gradient",
      "color": "#efe3c6",
      "gradientTop": "#f4ead2",
      "gradientBottom": "#dcc99e",
      "mood": "gold"
    },
    "palette": {
      "bg": "#efe3c6",
      "ink": "#2a1a10",
      "accent": "#c99a3e",
      "secondaryAccent": "#22379a",
      "cardBg": "#e0cfa8"
    },
    "typography": {
      "headingFont": "Cinzel",
      "subtitleFont": "Merriweather",
      "subtitleColor": "#2a1a10",
      "activeWordColor": "#22379a",
      "accentWordColor": "#22379a",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#2a1a10"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "dissolve",
    "directionGuideFile": "opuscar/gilded-illumination.md",
    "creativeRules": [
      "Flat pigment, firm line. Every shape is one flat colour, a darker band just inside the outline, a firm ink outline (never hairline: at least ~2.5 px on screen in a wide shot, thicker in close-ups) and white-lead…",
      "Gold is a material, not a colour. Gold leaf is laid in squares: you can see the leaf blocks, their seams and overlaps, a little red bole where the leaf broke, punched dots. It lies dark and warm until a light…",
      "exponential pull out of the leaf: from the material to the picture — an opening; a reveal of scale",
      "30 fps, smooth (on ones). Things appear the way they are made: shapes pop up with a small spring, strokes are laid along their path, writing is wiped on, gold is laid then shines, a figure is painted in layers…"
    ],
    "svgCraftingRules": [
      "Pigment shapes: fill + rimShade (the same path stroked inside its own clip in a darker tone) + ink stroke + white-lead hiLine + white-lead dots. This recipe is the whole look; keep line widths tied to the camera…",
      "Gold leaf: a tileable texture laid in leaf squares (each square its own tone, a thin dark seam with a bright overlap ridge, a few cracks, specks of red bole), filled through a pattern into any path, then a…",
      "The ground is ultramarine (sky) or gold (gold-ground panels and frames). Everything else is a short list of medieval pigments: lapis/ultramarine blue, vermilion, verdigris green, rose, azure, lilac-grey, white…",
      "Each pigment comes in three values only: body, darker rim, white-lead highlight."
    ],
    "antiPatterns": [
      "Shading creeps in. Soft gradients make objects look plastic; model with the rim band and white-lead strokes only.",
      "Flat-illustration drift. Thin lines, no white dots, gold as plain yellow discs: the picture turns into a modern vector illustration. Keep the ink firm, add white-lead dots, show the leaf squares.",
      "Gold everywhere, lit all the time. If gold shines all the time, the light has nothing to reveal. Keep gold dark until its moment.",
      "The white-out climax. Pushing the lit leaf's brightness up (or adding a big glow) turns the brightest moment into a yellow-white blur and erases the leaf squares. Light the climax with more gold, not with more…"
    ],
    "compositionChecklist": [
      "Reference: titles and inscriptions in Uncial Antiqua (display capitals) or Grenze Gotisch (lowercase Gothic); explanatory words and subtitles in IM Fell English (roman and italic) for English…",
      "Reference band: bowed fiddle (a solo violin played plainly stands in), harp, portative organ (a soft organ register), frame drum, recorder; bells (tubular, glockenspiel, hand chimes) for gold.",
      "Reference structures: one journey told as continuous narration in one picture; a bestiary of framed holy cards lit one by one; a single object followed from its material to its place in the…",
      "lib.js: math and easing, monotone/track, the pigment palette, the leaf-square gold texture (makeGold, leafAt), gold() / goldStroke() with the glint mask (MK), shape, rimShade, hiLine…"
    ],
    "renderHint": {
      "spriteTreatment": "handdrawn",
      "shapeTreatment": "comic_ink",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "rimLightColor": "#f5d06e",
      "rimLightStrength": 0.26,
      "shader": {
        "paperStrength": 0.38,
        "sepiaStrength": 0.12,
        "halationStrength": 0.18,
        "vignetteStrength": 0.24,
        "halationTint": [
          0.79,
          0.6,
          0.24
        ]
      }
    }
  },
  "opuscar_risograph": {
    "id": "opuscar_risograph",
    "code": "O28",
    "name": "Risograph Print",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "risograph",
    "opuscarNum": "28",
    "opuscarCategory": "Print & Printmaking",
    "opuscarCategoryEs": "Impresión y Grabado",
    "nameAlt": "孔版印刷",
    "aka": [
      "Risograph 孔版印刷"
    ],
    "uses": [
      "Indie brands",
      "Zines",
      "Lifestyle"
    ],
    "demoFilmTitle": "Sunday Ride",
    "demoFilmLogline": "A Sunday-morning bike ride through the city — bakery, park, riverside — each stop adding an ink until three misregistered plates overprint.",
    "attribution": "Lemo-Opuscar #28 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/risograph.jpg",
    "tagline": "Animation that looks printed, frame by frame, on a stencil duplicator: two or three translucent spot inks overprinted on warm paper, halftone dots, ink grain, and plates that…",
    "bestFor": "Indie brands, Zines, Lifestyle · Demo: \"Sunday Ride\"",
    "artPhilosophy": "A tiny palette: 2–3 spot inks on warm off-white paper. Not flat vector art with a noise overlay (every colour comes from the plates), not CMYK pop-art halftone (no process colours, no keyline), not screen-print posters (riso ink is translucent and grainy, not opaque). Never show the RISO brand, logo or machine trade dress; ink names are colour references…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Risograph Print (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "handdrawn",
    "audioProfileCode": "B2",
    "background": {
      "sourceType": "gradient",
      "color": "#f4eee2",
      "gradientTop": "#f7f2e8",
      "gradientBottom": "#eae2d1",
      "mood": "day"
    },
    "palette": {
      "bg": "#f4eee2",
      "ink": "#182848",
      "accent": "#ff48b0",
      "secondaryAccent": "#0078bf",
      "cardBg": "#e8e0cf"
    },
    "typography": {
      "headingFont": "Syne",
      "subtitleFont": "Space Grotesk",
      "subtitleColor": "#182848",
      "activeWordColor": "#0078bf",
      "accentWordColor": "#0078bf",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#182848"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "slide_left",
    "directionGuideFile": "opuscar/risograph.md",
    "creativeRules": [
      "A tiny palette: 2–3 spot inks on warm off-white paper.",
      "Overprint mixing: inks multiply, so two inks make a third colour and all three approach black; a tint of one ink over a solid of another gives the brightest mixes.",
      "Wide lateral tracking, small figure, empty sky: Travel, routine, room — a commute; a process line; a title",
      "Characters act on twos (12 fps); camera moves on ones (24 fps): a stepped camera reads as judder."
    ],
    "svgCraftingRules": [
      "per plate: offset in px + tiny rotation → misregistration;",
      "halftone: cosine spot function on a rotated grid, period ~6–8 px at 1080p, anti-aliased threshold; densities ≥ ~0.9 print solid; screen angles ≥ 15° apart;",
      "2–3 spot inks, never more, plus paper; every other colour is an overprint or a tint. No gradients except stepped halftone.",
      "Pick inks whose pairs mix into useful colours; at least one must carry a silhouette alone."
    ],
    "antiPatterns": [
      "Three halftoned plates in one area = mud → two plates, one tint.",
      "fract(pvec2(233.34,851.73)) draws vertical stripes across solids at 1080p → a well-mixed hash (fract(vec3(p.xyx).1031) family).",
      "Per-frame registration jitter and sheet streaks flicker and blow up file size → fixed offsets per shot, kicks on accents, sheet noise at cuts, partial boil.",
      "JPEG screenshots (4:2:0) smear saturated dots → PNG frames into a lossless yuv444 intermediate, encoded once with -tune grain; check at 100 % and 50 % for moiré."
    ],
    "compositionChecklist": [
      "Type is printed: titles and subtitles live on one plate, so they misregister and grain with it. A title can be printed on two plates with a visible offset: the riso double-hit.",
      "Instruments, as options: warm, dry, handmade, slightly lo-fi: upright or electric bass, vibraphone or marimba, nylon guitar, whistled or hummed melody, Rhodes, toy piano, brushed kit, shaker…",
      "Structures: two inks in dialogue (two subjects alternate shots and only overlap at the end, making the third colour); subtraction (start at full overprint, lose a plate at each loss, end in one…",
      "In demo/: riso.js (print shader: plates, halftone, grain, registration, kicks and drift, gates, roller sweeps, reflection wobble), draw.js (ink(b,y,p) densities, over() overprint, layer() paper…"
    ],
    "renderHint": {
      "spriteTreatment": "handdrawn",
      "shapeTreatment": "handdrawn",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "paperStrength": 0.36,
        "halftoneStrength": 0.26,
        "grainStrength": 0.14,
        "chromaPx": 1.1,
        "boilStrength": 0.12,
        "vignetteStrength": 0.08
      }
    }
  },
  "opuscar_halftone_dossier": {
    "id": "opuscar_halftone_dossier",
    "code": "O29",
    "name": "Halftone Dossier",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "halftone-dossier",
    "opuscarNum": "29",
    "opuscarCategory": "Print & Printmaking",
    "opuscarCategoryEs": "Impresión y Grabado",
    "nameAlt": "网点档案",
    "aka": [
      "复古半调案卷"
    ],
    "uses": [
      "Humour",
      "Pet content",
      "Social shorts"
    ],
    "demoFilmTitle": "Case File: Chubby",
    "demoFilmLogline": "A chubby orange cat stands trial for testing gravity and 4 a.m. parkour, and walks free.",
    "attribution": "Lemo-Opuscar #29 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/halftone-dossier.jpg",
    "tagline": "A retro print case file: cream archive paper, overprinted halftone dots in a few flat inks, huge heavy headlines with misregistered shadows, rubber stamps that slam, and…",
    "bestFor": "Humour, Pet content, Social shorts · Demo: \"Case File: Chubby\"",
    "artPhilosophy": "The whole film is paper. A warm cream sheet with low-frequency mottling, fine grain, a vignette and a fold; dark scenes are printed on it too, never glowing. Not Risograph (no grainy two-ink riso texture as the whole look, no zine collage), not Swiss motion (no grid-driven kinetic type on white), not Rhythm Game Show (no candy sets, no rhythm-game rounds).…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Halftone Dossier (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B4",
    "background": {
      "sourceType": "gradient",
      "color": "#ece3ce",
      "gradientTop": "#f2ead9",
      "gradientBottom": "#ddd0b4",
      "mood": "day"
    },
    "palette": {
      "bg": "#ece3ce",
      "ink": "#1a2233",
      "accent": "#c84332",
      "secondaryAccent": "#3a6b7c",
      "cardBg": "#dfd3b8"
    },
    "typography": {
      "headingFont": "Oswald",
      "subtitleFont": "JetBrains Mono",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#c84332",
      "accentWordColor": "#3a6b7c",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#1a2233"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "wipe_down",
    "directionGuideFile": "opuscar/halftone-dossier.md",
    "creativeRules": [
      "The whole film is paper. A warm cream sheet with low-frequency mottling, fine grain, a vignette and a fold; dark scenes are printed on it too, never glowing.",
      "Shading is never a gradient: it is halftone dots whose size follows a density field. Two or three dot layers at different screen angles overprint (multiply); that is the \"printed\" feel.",
      "Locked frontal with a small beat pulse (~0.6 %): the page as a poster, grooving — a title; a list; an accusation",
      "30 fps transforms; line boil at ~10 fps on characters, so the drawing breathes while positions stay smooth."
    ],
    "svgCraftingRules": [
      "Paper layer (canvas, multiply over everything, built once): an upscaled random tile for mottling, per-pixel noise with a slight warm bias, a radial vignette, a faint centre fold.",
      "Grain layer (per frame): a few hundred paper-coloured specks and fewer ink specks, reseeded every 2 frames: dust on the print, not film grain.",
      "A paper ground, one dark ink, and four or five flat spot inks. The dark ink (navy, black-brown or deep green) carries every outline, body text and the caption bar, and is the fade-out colour.",
      "One ink is the overprint shadow colour (misregistration offsets, caption shadows); one is the highlight for keywords and numerals; one warm red is reserved for stamps and alarms."
    ],
    "antiPatterns": [
      "Fonts not loaded before layout → per-character positions computed with a fallback font, glyphs overlap. Preload every family against the whole page source and the built text; runtime strings must use only…",
      "Boil on text or dots turns them to mush → filter only characters and props.",
      "Clip-path ids are global → every clipped numeral needs a unique id.",
      "Time-windowed scenes → an element invisible before its cue needs explicit opacity 0 for t < t0."
    ],
    "compositionChecklist": [
      "Headlines: a black-weight serif (e.g. Noto Serif SC 900 for CJK; a black slab for Latin), 100–230 px, left-aligned near the margin, with a misregistration shadow (+8/+8 px in the overprint ink…",
      "Synth pop-print toolkit: synth kick, snare, clap, hat; a square-ish 8th-note bass; triangle pad; a marimba-like pluck (fundamental + ~4× partial) for melody; pizzicato and finger snaps for…",
      "Structures: a declassified report whose pages are unredacted one by one until the real story shows; a missing-person file that works backwards from the last sighting; an insurance claim where…",
      "Everything lives in demo/index.html: helpers (el, txt, tf, seg, easings, measure), per-character text (chars + charsPop), halftone (halftone() with radial/edge density fields), caption() bar…"
    ],
    "renderHint": {
      "spriteTreatment": "handdrawn",
      "shapeTreatment": "comic_ink",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "paperStrength": 0.34,
        "halftoneStrength": 0.34,
        "grainStrength": 0.1,
        "sepiaStrength": 0.1,
        "vignetteStrength": 0.22
      }
    }
  },
  "opuscar_woodcut": {
    "id": "opuscar_woodcut",
    "code": "O30",
    "name": "Woodcut Print",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "woodcut",
    "opuscarNum": "30",
    "opuscarCategory": "Print & Printmaking",
    "opuscarCategoryEs": "Impresión y Grabado",
    "nameAlt": "木刻版画",
    "uses": [
      "Folk tales",
      "Craft brands",
      "Book trailers"
    ],
    "demoFilmTitle": "The Bell Founder",
    "demoFilmLogline": "A village spends a whole winter casting one bell; the first time it rings, the snow stops.",
    "attribution": "Lemo-Opuscar #30 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND CC0-1.0",
    "coverImage": "./style-covers/opuscar/woodcut.jpg",
    "tagline": "A relief print that carves itself: every frame is a black wood block, and light only exists where a knife has cut it away. One colour at most, and only for the thing that burns.",
    "bestFor": "Folk tales, Craft brands, Book trailers · Demo: \"The Bell Founder\"",
    "artPhilosophy": "Black is the wood, white is what the knife removed. Light is carved: a bright area is many wide cuts, a dark area untouched wood. Not copperplate engraving (no swelling burin lines on white, no crosshatch built up from white ground), not linocut poster art (no flat colour areas), not a black-and-white photo run through a threshold filter (the cuts must…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Woodcut Print (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B8",
    "background": {
      "sourceType": "gradient",
      "color": "#efe7d4",
      "gradientTop": "#f4ede0",
      "gradientBottom": "#e0d3b8",
      "mood": "day"
    },
    "palette": {
      "bg": "#efe7d4",
      "ink": "#161412",
      "accent": "#a83324",
      "secondaryAccent": "#5c5346",
      "cardBg": "#e3d8be"
    },
    "typography": {
      "headingFont": "Cinzel",
      "subtitleFont": "Merriweather",
      "subtitleColor": "#161412",
      "activeWordColor": "#a83324",
      "accentWordColor": "#5c5346",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#161412"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "ink_brush_wipe",
    "directionGuideFile": "opuscar/woodcut.md",
    "creativeRules": [
      "Black is the wood, white is what the knife removed. Light is carved: a bright area is many wide cuts, a dark area untouched wood.",
      "Pictures appear by being carved. Nothing fades in: cuts grow stroke by stroke along the form, coarse gouges first, fine lines after.",
      "Track with the knife tip: Making; the line is the story — a first mark; a route drawn on a map; a signature",
      "Characters on twos (12 fps); camera, particles, fire and light on ones (24 fps). Hatching lives in each body part's local space, so cuts move with the limb and don't boil; only fire and liquids re-cut every 2…"
    ],
    "svgCraftingRules": [
      "Print frame: the printed image area sits inside a paper margin; the wider bottom margin holds captions. The image edge is the block edge: ragged ink, never a clean rectangle.",
      "Knife classes (widths in 1080p pixels at 1× camera):",
      "Two values carry everything: near-black ink and warm laid-paper white. The raw wood colour appears only in shots that show the block itself.",
      "At most one colour plate, printed only where white has been carved, so it glows out of the cuts and never sits on the black. A colour plate over ink is nearly invisible, so plan it on carved white."
    ],
    "antiPatterns": [
      "White marks on white areas are invisible → stab cuts need dark masses behind them.",
      "Hatching every surface looks like fur or rain → grazing light; 3–6 cuts on the lit edge only.",
      "Black faces with white cuts don't read small → skin white, features black, a black keep-line around white parts.",
      "Hand-drawn close-up props look like mittens and blobs → height field + woodcutFilter."
    ],
    "compositionChecklist": [
      "Captions are letterpress in the paper margin, below the plate, like a plate caption in a woodcut novel. They never cover the image. A letterpress old-style face (IM Fell English, OFL) around…",
      "Instruments: low strings (contrabass, cellos; spiccato, pizzicato), wood and skin (log drum, woodblock, frame drum), gran cassa, timpani, one tam-tam, synthesised struck metal (modal: 3–5…",
      "Structures: a book of hours (seven locked plates, one per hour, no moves inside a plate); the same block recut (carved deeper each scene, the image changing as wood goes); two blocks printed in…",
      "demo/engine/index.js (imports only /core/lib.js) carves and prints any path or shape, on two canvases: a mask (black = uncut, white = cut) and an optional colour plate."
    ],
    "renderHint": {
      "spriteTreatment": "handdrawn",
      "shapeTreatment": "comic_ink",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "paperStrength": 0.4,
        "inkEdgeStrength": 0.36,
        "celContrast": 0.32,
        "grainStrength": 0.1,
        "vignetteStrength": 0.22
      }
    }
  },
  "opuscar_engraving": {
    "id": "opuscar_engraving",
    "code": "O31",
    "name": "Copperplate Engraving",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "engraving",
    "opuscarNum": "31",
    "opuscarCategory": "Print & Printmaking",
    "opuscarCategoryEs": "Impresión y Grabado",
    "nameAlt": "铜版画",
    "uses": [
      "Museum labels",
      "Science explainers",
      "Brand heritage"
    ],
    "demoFilmTitle": "The Honeybee, Plate VII",
    "demoFilmLogline": "A natural-history plate engraves itself: the burin cuts the copper, the bee builds up line by line, and a watercolour wash brings it to life.",
    "attribution": "Lemo-Opuscar #31 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/engraving.jpg",
    "tagline": "An intaglio plate that engraves itself: a burin cuts swelling lines into copper, a proof is pulled, and the figure builds up — outline, hatching, cross-hatching — until engraved…",
    "bestFor": "Museum labels, Science explainers, Brand heritage · Demo: \"The Honeybee, Plate VII\"",
    "artPhilosophy": "Tone is made of lines, never of fills. Light is bare paper; half-tone is one family of parallel lines; shadow a second family crossing it; the deepest dark a third, lozenge-making family. No grey fill anywhere in the… Not a woodcut (black block, white gouges — woodcut), not a pen sketch (loose broken lines — urban-sketch), not an engineering drawing…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Copperplate Engraving): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B8",
    "background": {
      "sourceType": "gradient",
      "color": "#f1e8d2",
      "gradientTop": "#f5eedc",
      "gradientBottom": "#e2d4b5",
      "mood": "day"
    },
    "palette": {
      "bg": "#f1e8d2",
      "ink": "#1c1510",
      "accent": "#6e4e2e",
      "secondaryAccent": "#3d6b66",
      "cardBg": "#e5d9bc"
    },
    "typography": {
      "headingFont": "Playfair Display",
      "subtitleFont": "Merriweather",
      "subtitleColor": "#1c1510",
      "activeWordColor": "#6e4e2e",
      "accentWordColor": "#3d6b66",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#1c1510"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "dissolve",
    "directionGuideFile": "opuscar/engraving.md",
    "creativeRules": [
      "Tone is made of lines, never of fills. Light is bare paper; half-tone is one family of parallel lines; shadow a second family crossing it; the deepest dark a third, lozenge-making family. No grey fill anywhere in…",
      "Every line swells and tapers. The burin enters fine, bites deeper mid-run and lifts out to a point. Lines thicken where the form turns from the light and vanish where it faces it; contours are cut in several runs…",
      "Loupe following the burin tip: One point of attention; making — a first mark; a signature",
      "Cutting order is the animation: outline → first hatching sweeping across each form → crossing → darks, hair, stipple. Strokes run at constant burin speed, many at once (a few for outlines, dozens for hatching)."
    ],
    "svgCraftingRules": [
      "The sheet is the world: 1920×1080 world units of laid paper (cream, ~#f1e8d2) with world-space texture (fibres, laid lines, sparse foxing) that zooms with the camera; a pressed, bevelled plate mark and a ruled…",
      "Ink is one warm near-black (~#1c1510). Width ratios: outlines heaviest (swelling ×0.45–1.35), first hatching from a hair (~0.18 px) to ~2 px, crossing ~0.8×, third family ~0.6×, hair and stipple finest. Spacing is…",
      "The print is two values, paper and ink; all tone is line density.",
      "Colour is transparent wash only, in muted earth and mineral pigments, one stronger pigment at most. Never opaque, never on lettering, rules or paper outside the figure."
    ],
    "antiPatterns": [
      "Uniform width reads as pen → swell hatches, pinch contours between runs (hatch({swell}), outline({run, pinch})), keep wMin hair-fine.",
      "Overlaps without occlusion → pass occluders as excl (subtracted ring by ring; even-odd would cancel overlaps).",
      "Outline-only parts beside a hatched body → hatch along each part's axis, a dark at every joint.",
      "Burin along the cut hides the groove; big skew looks like poking → ≤ 15°. Regular swarf helix reads as a spring → vary winding, twist, light one edge."
    ],
    "compositionChecklist": [
      "Lettering belongs to the plate: roman capitals (Bodoni Moda; title ~44–56 px, wide tracking; labels ~15–19 px), italics for scientific names (~20–24 px), script (Pinyon Script) for notes, fixed…",
      "Foley by material: paper (peel crackle, slip tapped down, tissue rustle, sheet whoosh); press (roller rumble, thump); copper and steel (high band-passed burin hiss with chatter and faint plate…",
      "Structures: states of one plate (one view re-cut three times as a place changes); a book of plates (four small plates turned like pages, one fact each, no roundels); a dissection (parts…",
      "demo/engine/: burin.js (B.Ink ordered stroke store + schedule, B.hatch, B.engraveTone, B.contourHatch, B.outline/B.stroke, B.stipple, B.fur, tone fields), plate.js (drawSheet, engraveText…"
    ],
    "renderHint": {
      "spriteTreatment": "handdrawn",
      "shapeTreatment": "comic_ink",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "paperStrength": 0.42,
        "inkEdgeStrength": 0.28,
        "sepiaStrength": 0.14,
        "grainStrength": 0.07,
        "vignetteStrength": 0.2
      }
    }
  },
  "opuscar_silkscreen_poster": {
    "id": "opuscar_silkscreen_poster",
    "code": "O32",
    "name": "Silkscreen Travel Poster",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "silkscreen-poster",
    "opuscarNum": "32",
    "opuscarCategory": "Print & Printmaking",
    "opuscarCategoryEs": "Impresión y Grabado",
    "nameAlt": "丝印旅行海报",
    "uses": [
      "Destination guides",
      "Tourism",
      "Event posters"
    ],
    "demoFilmTitle": "The Long Way Home",
    "demoFilmLogline": "A traveller crosses the world one full-bleed screen print at a time, a ticket stub counting the distance from home, until the far side turns into the way back.",
    "attribution": "Lemo-Opuscar #32 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/silkscreen-poster.jpg",
    "tagline": "Opaque, hard-edged flat inks pulled one colour at a time through a screen: 4–6 inks per poster, stepped colour bands instead of gradients, thin paper-white gaps where the…",
    "bestFor": "Destination guides, Tourism, Event posters · Demo: \"The Long Way Home\"",
    "artPhilosophy": "Registration: every layer offset 1–3 px at 1080p; a knocked-out shape leaves a crescent of bare paper. Not risograph (translucent fluorescent overprint with halftone grain), not ukiyo-e (key-block line work with bokashi), not woodcut (carved line), not low-poly (3D facets). This style is opaque, line-free, flat and banded.",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Silkscreen Travel Poster (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "kurzgesagt",
    "audioProfileCode": "B2",
    "background": {
      "sourceType": "gradient",
      "color": "#1e3b3f",
      "gradientTop": "#3e7079",
      "gradientBottom": "#1a3136",
      "mood": "gold"
    },
    "palette": {
      "bg": "#1e3b3f",
      "ink": "#fbe6b4",
      "accent": "#ee9a73",
      "secondaryAccent": "#f6cd98",
      "cardBg": "#2e545b"
    },
    "typography": {
      "headingFont": "Bebas Neue",
      "subtitleFont": "Montserrat",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#ee9a73",
      "accentWordColor": "#f6cd98",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "wipe_up",
    "directionGuideFile": "opuscar/silkscreen-poster.md",
    "creativeRules": [
      "Registration: every layer offset 1–3 px at 1080p; a knocked-out shape leaves a crescent of bare paper.",
      "Overprint edge: a faint multiply ghost ~2 u off under each ink, leaving a darker sliver where ink laps over ink.",
      "Truck with the squeegee, slight roll, frame edge in view: the act of printing; colour arriving — a hook; a split-fountain sky",
      "Pulls are linear and steady (a squeegee does not ease). Accent inks start half a beat after the main ink of their layer."
    ],
    "svgCraftingRules": [
      "One Path2D per ink layer, filled in the current transform's units; knock-outs are holes in the path. Any shape can be printed.",
      "Pull reveal: a ragged squeegee front as a clip (a ~30 u drag tail); blade, bead and a sliver of handle ride on it.",
      "One palette per poster, ≤ 6 inks, assigned by role: light sky, deep sky / bands, far, mid, near (darkest; also the info band), and one bright accent (sun, route, highlights, key number). An optional lit-face ink.",
      "Values step from far (light) to near (dark); depth is value, never blur."
    ],
    "antiPatterns": [
      "Stroke edge effects draw internal lines on unioned paths → fills only (fill, then fill shifted inside a clip).",
      "A full-rectangle screen shadow muddies the print → ring shadow.",
      "Cool shadow facets next to water read as water → shadows in the near ink.",
      "Jagged ink beads read as paper edges → a round bead."
    ],
    "compositionChecklist": [
      "Condensed display for names and values (e.g. Big Shoulders Display, League Gothic), auto-fit; a geometric sans for letter-spaced labels (e.g. Outfit 600).",
      "Acoustic, hand-played instruments: strummed guitar, slide guitar, harmonica, upright bass, cajon or brushes, banjo, fiddle, accordion, harmonium, ukulele. Choose the family from the place…",
      "Structures: one poster, many runs (re-inked for each of four nights, the line-up changing in the band); a street walk (one multi-plane truck down a street, each shop sign printed as we pass); a…",
      "demo/engine/silk.js prints any shape in this style from a Path2D: makeTextures, paperSheet, ink(ctx, {path, knock, paint}, {color, reg, clip, sheen, trap}), wipeRegion/wipeFront (ragged pull)…"
    ],
    "renderHint": {
      "spriteTreatment": "kurzgesagt",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "paperStrength": 0.28,
        "grainStrength": 0.1,
        "celContrast": 0.2,
        "vignetteStrength": 0.14
      }
    }
  },
  "opuscar_printed_long_take": {
    "id": "opuscar_printed_long_take",
    "code": "O33",
    "name": "Scratchboard Long Take",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "printed-long-take",
    "opuscarNum": "33",
    "opuscarCategory": "Print & Printmaking",
    "opuscarCategoryEs": "Impresión y Grabado",
    "nameAlt": "刮版画长镜头",
    "aka": [
      "Printed Long Take",
      "印刷长镜头"
    ],
    "uses": [
      "Journeys",
      "Wildlife",
      "Landscapes"
    ],
    "demoFilmTitle": "Thirty-Three Cranes",
    "demoFilmLogline": "Red-crowned cranes in a Hokkaido valley, one scratchboard take, counted back from 33 to 1,927.",
    "attribution": "Lemo-Opuscar #33 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/printed-long-take.jpg",
    "tagline": "A three-dimensional world rendered as a scratchboard print, ink and paper with one red, crossed by one unbroken camera move. Depth, weather and light are all cut lines; the…",
    "bestFor": "Journeys, Wildlife, Landscapes · Demo: \"Thirty-Three Cranes\"",
    "artPhilosophy": "Only ink, paper and one red. Every value is either ink or paper; grey exists only as a density of lines. One red is reserved for one small subject. A warm yellow may appear for the sun, a lamp or one material, never as… Not woodcut (flat printed blocks, a mostly static camera, one block per image). Not ukiyo-e (flat colour fields, no depth travel). Not a…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Scratchboard Long Take (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B8",
    "background": {
      "sourceType": "gradient",
      "color": "#16171b",
      "gradientTop": "#1d1f26",
      "gradientBottom": "#111216",
      "mood": "noir"
    },
    "palette": {
      "bg": "#16171b",
      "ink": "#ede5cd",
      "accent": "#c4332b",
      "secondaryAccent": "#dfa443",
      "cardBg": "#22242b"
    },
    "typography": {
      "headingFont": "Abril Fatface",
      "subtitleFont": "Merriweather",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#c4332b",
      "accentWordColor": "#dfa443",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "slide_left",
    "directionGuideFile": "opuscar/printed-long-take.md",
    "creativeRules": [
      "Only ink, paper and one red. Every value is either ink or paper; grey exists only as a density of lines. One red is reserved for one small subject. A warm yellow may appear for the sun, a lamp or one material…",
      "Tone is cut, not shaded. Shadow sides of hills carry knife lines that run down the fall line; skies are parallel horizontal cuts whose width makes the light; snow is paper with a few drift strokes; water is ink…",
      "High wide establishing frame, sinking and pushing: the whole place at once; the layers separate as it moves — a valley; a coastline; a city seen from its hills",
      "Output 30 fps (--fps 30 for video.mjs and mux.sh). The camera and the world move on every output frame. Separately, the print pass steps its paper flicker and blotches at 12 Hz inside the shader (floor(t*12)/12)…"
    ],
    "svgCraftingRules": [
      "Render model: three.js scene at 2× supersampling, box-filtered down in a final print pass. Every material is a small shader that decides \"ink or paper\" per pixel; there is no lighting except one direction used to…",
      "Two kinds of field. Every surface is either a paper field carrying ink cuts (lit faces, snow, sand, cloud, foam, steam) or an ink field carrying paper cuts (shadow faces, sky, water, forest, night). A cloud is…",
      "Two values carry everything: ink (a warm black) and paper (a warm off-white). Never pure black or pure white, never a third grey fill.",
      "One red, reserved for one subject, kept small (a crown, a lamp, a flag) and never smaller than about 3 px at 1080p; enlarge it a little rather than lose it. It may carry into the subject's own trace (its ripple…"
    ],
    "antiPatterns": [
      "Close-ups expose the flat shading. 3D props pushed close to the lens look like toys. Keep living subjects to mid shot as flat silhouettes; give close props real materials (carved wood, concrete formwork, cast iron).",
      "Empty paper. A field of snow without layers goes blank. Keep three layers in frame; add drift strokes, reed ticks, thickets, belts.",
      "Grey sludge. Fine cuts at distance average to grey; fade them to solid ink or paper with distance and use negative mip bias for thin sprites.",
      "Sliding lines. Any cut spaced in screen space swims as the camera moves; anchor cuts to world space (or direction space for the sky)."
    ],
    "compositionChecklist": [
      "One serif typeface, bold (e.g. Noto Serif SC, OFL), subset to the characters used. Chinese and English each on their own line.",
      "Three layers. The world: the matter of the place (water under ice, frost cracking, wind in three weights, wings, steps on snow, small animal sounds). The print: knife through paper or wood, a…",
      "Three structures: a river followed from source to sea in one take, with the dates carved on bridges; a street at night, one window lit per year, ending on the full street; a mountain hut's…",
      "demo/scene.js, the render set-up and the print pass: 2× render targets rtA/rtB and printMat (fibre, ink mottling, top blotches, the 12 Hz flicker, vignette; uWhite the steam whiteout, uPeel…"
    ],
    "renderHint": {
      "spriteTreatment": "noir_thriller",
      "shapeTreatment": "comic_ink",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "paperStrength": 0.26,
        "inkEdgeStrength": 0.28,
        "celContrast": 0.26,
        "grainStrength": 0.12,
        "vignetteStrength": 0.3
      }
    }
  },
  "opuscar_pop_art": {
    "id": "opuscar_pop_art",
    "code": "O34",
    "name": "Pop Art",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "pop-art",
    "opuscarNum": "34",
    "opuscarCategory": "Print & Printmaking",
    "opuscarCategoryEs": "Impresión y Grabado",
    "nameAlt": "波普艺术",
    "uses": [
      "Everyday-object explainers",
      "Brand and product posters",
      "Small data stories"
    ],
    "demoFilmTitle": "The Same Banana",
    "demoFilmLogline": "Almost every banana in the shops is one plant, copied: a wall of identical prints, an old banana eaten black by dots, and a wave of colour that turns into many bananas.",
    "attribution": "Lemo-Opuscar #34 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/pop-art.jpg",
    "tagline": "Sixties screen-print and pop-art poster language used to tell something: Ben-Day dots fixed to the paper, heavy black key lines, flat red, yellow and blue, plates that never…",
    "bestFor": "Everyday-object explainers, Brand and product posters, Small data stories · Demo: \"The Same Banana\"",
    "artPhilosophy": "A printed object, not an illustration. Four plates (red, yellow, blue, black key) on paper. Every middle tone is a dot screen; there are no gradients, no soft shadows, no transparency. Not Halftone Dossier (cream archive paper, soft colours, characters), not Risograph Print (pink/blue/yellow soy inks overprinting into new colours), not Silkscreen Travel…",
    "castPolicy": "story_driven",
    "castGuidance": "Elenco narrativo al servicio de la historia en clave Pop Art: alterna escenas con personajes integrados al medio (`characterRenderStyle: \"historical_cartoon\"`) y planos de escenario/objeto sin personaje.",
    "characterRenderStyle": "historical_cartoon",
    "audioProfileCode": "B6",
    "background": {
      "sourceType": "gradient",
      "color": "#f8f2e2",
      "gradientTop": "#ffd21f",
      "gradientBottom": "#f8f2e2",
      "mood": "day"
    },
    "palette": {
      "bg": "#f8f2e2",
      "ink": "#141414",
      "accent": "#e4232b",
      "secondaryAccent": "#1e62b0",
      "cardBg": "#ffe57a"
    },
    "typography": {
      "headingFont": "Bangers",
      "subtitleFont": "ArchivoBlack",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#e4232b",
      "accentWordColor": "#1e62b0",
      "strokeColor": "#0b0c10",
      "strokeWidth": 5,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#141414"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "flash",
    "directionGuideFile": "opuscar/pop-art.md",
    "creativeRules": [
      "A printed object, not an illustration. Four plates (red, yellow, blue, black key) on paper. Every middle tone is a dot screen; there are no gradients, no soft shadows, no transparency.",
      "Dots live on the paper. The screen is fixed in page space at 45°: the closer the camera, the bigger the dots, until one dot is the size of a coin. Distance and emphasis are told by dot size.",
      "Pull from coin-sized dots to the whole print: \"this is a print\"; scale; the hook — a first image; a reveal of what a detail belongs to",
      "Prints arrive in one of two ways: stamped (a short scale from 1.1 to 1 with the colour plates sliding into register, on the beat) or printed plate by plate (yellow, red, blue, black, each landing with a thunk)."
    ],
    "svgCraftingRules": [
      "Three layers, one print pass (demo/engine/pop.js): a plates canvas whose R, G, B channels hold the density of the red, yellow and blue plates (1 = solid, 0.05–0.95 = dots, 0 = paper), a black key canvas (alpha)…",
      "Opaque fills knock out what is beneath (plates, key and spot), so painter's order holds; over adds ink to what is already printed (red dots over yellow = orange shading, red and blue dots growing over anything =…",
      "Three process colours plus black and paper. Every other colour is an overprint in dots: orange = yellow + red dots, green = yellow + blue, purple = red + blue, dark = red and blue growing over everything.",
      "Primaries are used flat and big: one ground colour per poster, one subject colour, black for drawing, paper for breathing."
    ],
    "antiPatterns": [
      "It turns into a comic. Panels, balloons and sound words make it a comic strip; keep labels as printed slips and give the story to the voice.",
      "Dots in screen space. A screen-fixed dot pattern looks like a filter and swims under camera moves; always compute dots in page space.",
      "Moiré in wide shots. Fade dots to flat tint below a few pixels per cell.",
      "Dirty paper. Too much age, roughness or blotchy ink reads as a bad scan; keep it clean and use age only to date a print."
    ],
    "compositionChecklist": [
      "Headlines: a tall condensed grotesque (e.g. Anton, OFL), 100–260 px; colour fill, black outline, an offset shadow in another plate. They are printed in: colour lands from an offset, the key…",
      "The print shop is the foley: squeegee drags (band-passed noise), stamps (low thump plus a paper slap), paper whooshes for camera moves, a card flick for every flip, a single thunk per plate, a…",
      "Structures: one print becomes a wall becomes one bigger image; a countdown of five posters, each printed plate by plate; before/after, the same wall in two colourways.",
      "demo/engine/pop.js: createPop(canvas) returns the printer. Drawing in page units: begin(cam), fill(shape, densities), over(shape, densities), black(shape), line(shape, width, opts), outline…"
    ],
    "renderHint": {
      "spriteTreatment": "anime_cel",
      "shapeTreatment": "comic_ink",
      "textTreatment": "comic_pop",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "halftoneStrength": 0.38,
        "celContrast": 0.36,
        "inkEdgeStrength": 0.24,
        "paperStrength": 0.14,
        "vignetteStrength": 0.08
      }
    }
  },
  "opuscar_vintage_collage": {
    "id": "opuscar_vintage_collage",
    "code": "O35",
    "name": "Vintage Engraving Collage",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "vintage-collage",
    "opuscarNum": "35",
    "opuscarCategory": "Print & Printmaking",
    "opuscarCategoryEs": "Impresión y Grabado",
    "nameAlt": "复古版画拼贴",
    "uses": [
      "The history of an object",
      "Magazine-style explainers on ideas and society",
      "Archive and collecting stories"
    ],
    "demoFilmTitle": "The Inverted Jenny",
    "demoFilmLogline": "A 1918 airmail sheet printed with its plane upside down: bought for $24, cut up and scattered, and number 66 is still missing.",
    "attribution": "Lemo-Opuscar #35 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND LicenseRef-PublicDomain",
    "coverImage": "./style-covers/opuscar/vintage-collage.jpg",
    "tagline": "A magazine collage made on a paper table: public-domain engravings, stamps, old photographs and printed ephemera are cut out with a white paper margin and laid over torn sheets…",
    "bestFor": "The history of an object, Magazine-style explainers on ideas and society, Archive and collecting stories · Demo: \"The Inverted Jenny\"",
    "artPhilosophy": "Real printed matter, cut by hand. Every figure is a cut-out of a real public-domain print (an engraving, a stamp, a news photo, a line drawing), with a slightly rough white paper margin around it. Nothing is drawn in a… Not Halftone Dossier (that one is a case file of documents; here the printed matter is cut free and performs), not Woodcut Print or…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Vintage Engraving Collage (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "paper_cutout",
    "audioProfileCode": "B2",
    "background": {
      "sourceType": "gradient",
      "color": "#ecdfc2",
      "gradientTop": "#f4ead3",
      "gradientBottom": "#dbc9a6",
      "mood": "gold"
    },
    "palette": {
      "bg": "#ecdfc2",
      "ink": "#221c17",
      "accent": "#c65f3a",
      "secondaryAccent": "#2f7f7a",
      "cardBg": "#e0cfb0"
    },
    "typography": {
      "headingFont": "Playfair Display",
      "subtitleFont": "Merriweather",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#c65f3a",
      "accentWordColor": "#2f7f7a",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#221c17"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "card_flip_3d",
    "directionGuideFile": "opuscar/vintage-collage.md",
    "creativeRules": [
      "Real printed matter, cut by hand. Every figure is a cut-out of a real public-domain print (an engraving, a stamp, a news photo, a line drawing), with a slightly rough white paper margin around it. Nothing is drawn…",
      "Flat torn colour behind it. Large torn sheets of a few flat colours (teal sky, ochre disc, mustard sun, cream strips, paper clouds) make the space; their edges show a white fibre fringe.",
      "Wide establishing on the assembled collage; follow a moving piece; push to read a detail; pull back for scale.",
      "On twos (12 drawings a second) for every paper piece; the camera moves smoothly every frame."
    ],
    "svgCraftingRules": [
      "Cut-outs: a scan, a hand-traced or computed mask, the scan's grey turned into ink amount on a cream card, a white margin dilated around the mask with a slightly torn edge. Line art with a transparent ground gets…",
      "Separated plates: a two-colour print (a poster, a label) is split into its ink plates by hue and re-inked in the palette; each plate can then be printed, shifted or turned on its own. Upscale before tightening the…",
      "A restrained palette of six: old paper, cream card, warm black ink, ochre red, teal, mustard. Large areas are paper and flat colour; heavy black is limited to engraved lines, small slips and silhouettes.",
      "A printed subject keeps its own inks, re-inked once into two tones close to the palette (for a two-colour poster: its red and its black), and only the subject uses them."
    ],
    "antiPatterns": [
      "A cut-out without a margin or shadow reads as a digital sticker; one with a fat, even margin reads as a sticker too. Keep the margin thin and slightly torn.",
      "Shadows from different light directions, or shadows that do not change with height, flatten the table.",
      "Smooth scaling, fades and easing curves that never overshoot read as software, not paper.",
      "Too many pieces: one subject per frame, about twenty flying pieces at most, leave the bottom-left free for subtitles."
    ],
    "compositionChecklist": [
      "All type is printed on its own slip of paper and placed like any other piece: no type floats on the frame, no outlines or drop shadows on letters, only the slip's shadow.",
      "Paper foley for every piece: slides (band-passed noise with fibre grain), pats when a piece lands, slaps for type, flutter for flips and wings, scissors snips, typewriter keys and the carriage…",
      "Three structures: an object's history told by the objects themselves (a ticket, a map, a letter); a portrait assembled from the clippings of one life; a social or psychological idea taken apart…",
      "Python (numpy, scipy, Pillow) bakes the parts into parts/*.png and parts/manifest.json: paper and torn papers (demo/src/bake.py), cut-outs, separations, halftone, slips, subtitles, data…"
    ],
    "renderHint": {
      "spriteTreatment": "paper_cutout",
      "shapeTreatment": "paper_cutout",
      "textTreatment": "paper_sticker",
      "applyPostFxToHudAndSubtitles": true,
      "castFloorShadow": true,
      "paperBorderColor": "#f6eedb",
      "shader": {
        "paperStrength": 0.38,
        "sepiaStrength": 0.14,
        "grainStrength": 0.1,
        "boilStrength": 0.14,
        "vignetteStrength": 0.22
      }
    }
  },
  "opuscar_swiss_motion": {
    "id": "opuscar_swiss_motion",
    "code": "O36",
    "name": "Swiss Motion Graphics",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "swiss-motion",
    "opuscarNum": "36",
    "opuscarCategory": "Graphic & Type",
    "opuscarCategoryEs": "Gráfico y Tipografía",
    "nameAlt": "瑞士动态排版",
    "uses": [
      "Brand identity",
      "Events",
      "Design education"
    ],
    "demoFilmTitle": "Five Rules for a Poster",
    "demoFilmLogline": "A concert poster lays itself out by five Swiss design rules; the fifth is to break just one.",
    "attribution": "Lemo-Opuscar #36 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/swiss-motion.jpg",
    "tagline": "International Typographic Style in motion: a modular grid, one typeface, one signal colour, and movement as exact as a printing press.",
    "bestFor": "Brand identity, Events, Design education · Demo: \"Five Rules for a Poster\"",
    "artPhilosophy": "Pure 2D graphic design animated on a grid: flat paper, black type and bars, a very light grey and one saturated signal colour. Not a keynote (no gradients, no glow, no device renders), not kinetic typography for a lyric video (words don't fly, spin or bounce), not data visualisation (bars have mass as graphic form, not as charted quantities, unless the…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Swiss Motion Graphics): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "kurzgesagt",
    "audioProfileCode": "B6",
    "background": {
      "sourceType": "gradient",
      "color": "#eae9e5",
      "gradientTop": "#f2f0ea",
      "gradientBottom": "#e2e0da",
      "mood": "day"
    },
    "palette": {
      "bg": "#eae9e5",
      "ink": "#111111",
      "accent": "#e30613",
      "secondaryAccent": "#52524f",
      "cardBg": "#ffffff"
    },
    "typography": {
      "headingFont": "Inter",
      "subtitleFont": "Inter",
      "subtitleColor": "#111111",
      "activeWordColor": "#e30613",
      "accentWordColor": "#52524f",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#111111"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "split_v",
    "directionGuideFile": "opuscar/swiss-motion.md",
    "creativeRules": [
      "Pure 2D graphic design animated on a grid: flat paper, black type and bars, a very light grey and one saturated signal colour.",
      "Every element snaps to the grid, every move lands on a beat, nothing bounces.",
      "Locked spread: cause (left) → effect (right) — a rule applied; a before/after; a comparison",
      "Two curves only: a precise ease cubic-bezier(.7,0,.2,1) for snaps; linear for lines being drawn, playheads and the exception. No overshoot, no spring, no bounce."
    ],
    "svgCraftingRules": [
      "Frame grid: 1920×1080, 12 columns, ~96 px side margins, 24 px gutters, 24 px baseline. The frame can act as a spread: a left page (the programme: numeral, rule text, notes) and a right page (the artifact).",
      "Artifact grid derived from the content (Gerstner): what the columns and rows mean is a design decision. Choose module sizes that give the elements mass; too many thin columns make a layout look like a chart.",
      "Paper, ink, greys, and one signal colour. Only one thing carries the signal colour; that makes it the protagonist. It is the only thing allowed to be inexact.",
      "Overprint is allowed: black type on the signal colour."
    ],
    "antiPatterns": [
      "Too many thin columns look like a chart → fewer, wider modules.",
      "A \"better\" composition that isn't obviously better → one strong diagonal with long/short rhythm, a larger signal element, bleeds, type over colour. Merely tilting is not enough.",
      "Rotating and labelling at once reads as noise → rotate, hold, then add labels.",
      "Merged bars show seams after rotation → overdraw 1 px."
    ],
    "compositionChecklist": [
      "One family for the whole film, an OFL neo-grotesque (Archivo, Inter, Schibsted Grotesk, Instrument Sans…), several weights. Letter-spacing ~−2 % at ≥ 90 px. Headlines can be lowercase. Load…",
      "Music with a grid of its own: a steady pulse whose subdivisions give snap durations. Options: motorik / krautrock kit and bass, minimal techno, marimba or vibraphone patterns, a mechanical…",
      "Structures: a timetable (a 24-row grid of hours fills with the topic's day, one row per beat); an alphabet (A to Z, each letter a module of the topic, the grid completing as a specimen sheet)…",
      "In demo/: ease.js (cubic-bezier(.7,0,.2,1), snap(t, t_arrive, dur), steps(), track()), film.js (layout system, clip-reveal text, knife cuts, bars from a score, rotation reveal, wall of…"
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "shader": {
        "celContrast": 0.14,
        "grainStrength": 0.02,
        "vignetteStrength": 0
      }
    }
  },
  "opuscar_spy_titles": {
    "id": "opuscar_spy_titles",
    "code": "O37",
    "name": "60s Spy Title Sequence",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "spy-titles",
    "opuscarNum": "37",
    "opuscarCategory": "Graphic & Type",
    "opuscarCategoryEs": "Gráfico y Tipografía",
    "nameAlt": "60s 间谍片头",
    "uses": [
      "Title sequences",
      "Event openers",
      "Trailers"
    ],
    "demoFilmTitle": "The Velvet Cipher",
    "demoFilmLogline": "Opening titles for an imaginary 1964 spy film: a chase for a stolen key until the shapes lock into the title.",
    "attribution": "Lemo-Opuscar #37 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/spy-titles.jpg",
    "tagline": "A cut-paper, four-ink opening title sequence for a film that never existed: silhouettes move through sets built out of the credits themselves, every brass stab is a cut, and a…",
    "bestFor": "Title sequences, Event openers, Trailers · Demo: \"The Velvet Cipher\"",
    "artPhilosophy": "Flat, opaque inks on paper: four colours, no gradients. Not flat vector motion graphics (the edges are cut, the paper is physical), not a halftone print style (no dots), not a Swiss grid (diagonals, jaunty type, playful), not a spy parody with gadgets and gun barrels.",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de 60s Spy Title Sequence (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "kurzgesagt",
    "audioProfileCode": "B4",
    "background": {
      "sourceType": "gradient",
      "color": "#1b1714",
      "gradientTop": "#261f1a",
      "gradientBottom": "#14110f",
      "mood": "noir"
    },
    "palette": {
      "bg": "#1b1714",
      "ink": "#efe4c9",
      "accent": "#d23a22",
      "secondaryAccent": "#e2a52a",
      "cardBg": "#2b241f"
    },
    "typography": {
      "headingFont": "Bebas Neue",
      "subtitleFont": "Montserrat",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#d23a22",
      "accentWordColor": "#e2a52a",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "blinds_h",
    "directionGuideFile": "opuscar/spy-titles.md",
    "creativeRules": [
      "Flat, opaque inks on paper: four colours, no gradients.",
      "Hand-cut edges on every shape; pieces layered with cut gaps and small paper shadows.",
      "Wide on a full credit line, then truck in: reading, then action — any location built from type",
      "Puppets on twos (12 fps): poses and positions of figures, hands, letters landing, vehicles. Camera, credit slides and grid growth on ones (24 fps): a stepped camera judders."
    ],
    "svgCraftingRules": [
      "Scissor-cut edges: every polygon resampled every ~9–10 px and displaced along its normal by low-frequency noise (amp ~1.2–2.2 px, larger for bigger shapes) plus a rare 1–2 px notch. Cut the edge once in the…",
      "Paper layering: separate pieces are separated by a ~2.4 px cut gap in the ground colour and cast a small paper shadow (offset a few px, blur ~5, alpha ~0.3). Whole figures get the gap as an outline, so a black…",
      "Four inks: ink black, paper cream, one hot colour, one warm secondary. Darker \"shadow paper\" variants of those inks only for depth.",
      "One dominant ground colour per scene, changing with the location; figures and type in the other inks."
    ],
    "antiPatterns": [
      "Every internal piece outlined with a gap looks like a mannequin diagram → merge pieces in an offscreen layer, cut only joint slits (destination-out), outline the whole figure.",
      "A clear() that resets the transform silently kills the camera.",
      "A figure fully hidden behind a letter reads as \"nobody there\" → let hat, nose and accent stick out. A stiff streamer reads as a tongue → multi-segment ribbon with a travelling sine.",
      "A credit only ever seen partially is uncomfortable → always open wide on the full line."
    ],
    "compositionChecklist": [
      "Credits live in the set, never in the subtitle band: one line per location, fully readable at some moment. Credits are fictional roles only, never real people's names.",
      "1960s spy big band: stacked staccato trumpets and trombones in octaves with crash (the stab), surf guitar low-string twang through a spring reverb, walking upright bass, brushes or sticks…",
      "Structures: no chase: a countdown (ten credits, ten locations, a bomb-clock number built from type in each); a heist in reverse (the object is returned, location by location, to where it…",
      "In demo/: paper.js (four inks, cached scissor edges, cut gaps, paper shadow, texture, silhouette layer with joint slits), glyph.js (League Gothic → opentype.js outlines → re-cut letters)…"
    ],
    "renderHint": {
      "spriteTreatment": "kurzgesagt",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "grainStrength": 0.12,
        "paperStrength": 0.14,
        "celContrast": 0.26,
        "filmicStrength": 0.22,
        "vignetteStrength": 0.28
      }
    }
  },
  "opuscar_art_deco": {
    "id": "opuscar_art_deco",
    "code": "O38",
    "name": "Art Deco",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "art-deco",
    "opuscarNum": "38",
    "opuscarCategory": "Graphic & Type",
    "opuscarCategoryEs": "Gráfico y Tipografía",
    "nameAlt": "装饰艺术",
    "uses": [
      "Luxury & hospitality",
      "Galas",
      "Invitations"
    ],
    "demoFilmTitle": "Midnight at the Starlight Hotel",
    "demoFilmLogline": "A grand hotel, 1930: a bellboy races lifts and revolving doors to deliver one letter before midnight.",
    "attribution": "Lemo-Opuscar #38 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/art-deco.jpg",
    "tagline": "Black lacquer, engraved gold line and airbrushed geometry: a 1930s poster that moves. Every composition has a centre axis, transitions open or close along it, and light arrives…",
    "bestFor": "Luxury & hospitality, Galas, Invitations · Demo: \"Midnight at the Starlight Hotel\"",
    "artPhilosophy": "A world built from gold keylines on warm black, filled with airbrushed hard-edged volumes (Cassandre, Lempicka), organised around one vertical axis. Not a gold-foil slideshow (things move and have volume), not Art Nouveau (no whiplash curves, no flowers), not a flat vector poster (volumes are airbrushed and rimmed), not a 60s spy title (no silhouettes on…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Art Deco (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B8",
    "background": {
      "sourceType": "gradient",
      "color": "#12100d",
      "gradientTop": "#1c1813",
      "gradientBottom": "#0b0a08",
      "mood": "gold"
    },
    "palette": {
      "bg": "#12100d",
      "ink": "#f3ebd9",
      "accent": "#d4a843",
      "secondaryAccent": "#b8322a",
      "cardBg": "#1f1b15"
    },
    "typography": {
      "headingFont": "Cinzel",
      "subtitleFont": "Montserrat",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#d4a843",
      "accentWordColor": "#b8322a",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "diamond_iris",
    "directionGuideFile": "opuscar/art-deco.md",
    "creativeRules": [
      "A world built from gold keylines on warm black, filled with airbrushed hard-edged volumes (Cassandre, Lempicka), organised around one vertical axis.",
      "Ornament is the picture: sunbursts are backgrounds, stepped arches are frames, a dial is a progress bar, a bulb marquee is a reveal.",
      "Symmetric split (two door leaves hinged at the edges; or a revolving-door wipe): a threshold crossed — a new place; a new chapter; a reveal behind a façade",
      "Characters step on twos (12 fps); camera, light, bulbs, gold draw-on and sheen run on ones (24 fps). A stepped camera reads as stutter."
    ],
    "svgCraftingRules": [
      "Ground: warm lacquer black, never neutral grey-black; a night sky may drift toward a deep emerald near the horizon.",
      "Gold is a banded metal gradient (dark – light – hot – light – dark); animate its sheen offset for a light sweep.",
      "Three constants: warm black ground, gold line and metal, ivory for paper, gloves, light and type.",
      "One saturated accent reserved for the protagonist (or the one object the story follows). It is the only large saturated area, so the eye finds it in any wide shot. A cooler jewel tone may carry secondary surfaces…"
    ],
    "antiPatterns": [
      "Bulb signs from glyph skeletons break on curves (G, S, R): Zhang–Suen staircase pixels fool a neighbour-count junction test → use the crossing number and weld chain ends within ~14 px.",
      "A generic cartoon character looks pasted in → characters are deco (§2).",
      "Fish-scale reads as brickwork → lower half-circles row by row, each overlapping the previous row, plus an inner arc.",
      "Door leaves over a flat \"interior\" read as a blank frame → draw only the leaves, closing over the live shot."
    ],
    "compositionChecklist": [
      "Type (OFL): Limelight (titles), Poiret One (numbers, sign skeletons, plaques), Josefin Sans (subtitles, labels), Italiana (numerals).",
      "Symphonic jazz of the 1920s–30s, not a 60s big band. Options: stride or concert piano, clarinet (trill; a glissando by time-varying resampling of a long note), strings (tremolo, rushes…",
      "Structures: the exhibition (five pavilions of a world's fair, one idea of the topic behind each door); the ocean liner (three decks from engine room to ballroom, a horn per stage); the trophy…",
      "Canvas2D, deterministic in t, in demo/engine/: deco.js (gold gradient, gline, airbrush, motifs, drawShape for any path in the deco manner, color for the one-colour exception), type.js (title…"
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "clean",
      "textTreatment": "extrude_3d",
      "rimLightColor": "#e8c468",
      "rimLightStrength": 0.34,
      "shader": {
        "filmicStrength": 0.3,
        "halationStrength": 0.28,
        "celContrast": 0.22,
        "grainStrength": 0.06,
        "vignetteStrength": 0.32,
        "halationTint": [
          0.83,
          0.66,
          0.26
        ]
      }
    }
  },
  "opuscar_pictogram_motion": {
    "id": "opuscar_pictogram_motion",
    "code": "O39",
    "name": "Pictogram Motion",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "pictogram-motion",
    "opuscarNum": "39",
    "opuscarCategory": "Graphic & Type",
    "opuscarCategoryEs": "Gráfico y Tipografía",
    "nameAlt": "象形运动图形",
    "uses": [
      "Public services and city stories",
      "Brand and event identity films",
      "Explainers told through signs and objects"
    ],
    "demoFilmTitle": "Left Behind",
    "demoFilmLogline": "A yellow umbrella left on a bus waits out a sunny day on the lost-property shelf, then opens with 312 others when the storm comes back: objects, vehicles, weather and signs as beat-locked geometric pictograms.",
    "attribution": "Lemo-Opuscar #39 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/pictogram-motion.jpg",
    "tagline": "A beat-locked film built from three things only: a square-grid \"core graphic\" of circles, half-discs and tiny patterned cells whose rows slide past each other; geometric…",
    "bestFor": "Public services and city stories, Brand and event identity films, Explainers told through signs and objects · Demo: \"Left Behind\"",
    "artPhilosophy": "The grid pattern: big discs and half-discs spanning square cells, about half the cells carrying a small motif, all in five tones of one hue, with whole rows cut and shifted sideways: the signature that drives… Not an isometric infographic (no depth, no 3D), not Swiss motion graphics (the pictograms and the pattern carry as much as the type), not a cartoon…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Pictogram Motion): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "kurzgesagt",
    "audioProfileCode": "B6",
    "background": {
      "sourceType": "gradient",
      "color": "#1e325c",
      "gradientTop": "#253d6e",
      "gradientBottom": "#18294c",
      "mood": "day"
    },
    "palette": {
      "bg": "#1e325c",
      "ink": "#f7f5ee",
      "accent": "#f2b830",
      "secondaryAccent": "#e65345",
      "cardBg": "#2a4478"
    },
    "typography": {
      "headingFont": "Space Grotesk",
      "subtitleFont": "Figtree",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#f2b830",
      "accentWordColor": "#e65345",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "slide_left",
    "directionGuideFile": "opuscar/pictogram-motion.md",
    "creativeRules": [
      "The grid pattern: big discs and half-discs spanning square cells, about half the cells carrying a small motif, all in five tones of one hue, with whole rows cut and shifted sideways: the signature that drives…",
      "The pictogram set: objects, vehicles, weather and signs, and a human figure only when the film needs one, all flat and built from the same geometry: round-capped bars, discs, half-discs, rings, capsules.…",
      "Locked flat frame: clarity, the card as a poster — any item; a spec that must be read",
      "A grid of time: pick one tempo for the film; every shot starts on a beat and every key action in a pose (release, contact, landing) lands on an integer beat."
    ],
    "svgCraftingRules": [
      "Flat Canvas2D, rendered clean; grain only at mux time. One square grid (cell ≈ 1/6 of the frame height) rules bands, transitions and walls.",
      "Pattern model: fill with a mid-dark tone; on grid nodes randomly place cell-radius discs in random tones and discs-with-inner-discs; then a fraction of cells get one motif from a library of generic geometry…",
      "A set of five hues + one dark neutral, each hue in five tones (darkest → lightest, the middle one is the base). A chapter = one hue; a multi-hue chapter rotates through the set per card.",
      "Under type the pattern runs at low contrast; on chapter cards at full contrast."
    ],
    "antiPatterns": [
      "Figure environments spread into the text column → render the figure layer into its own buffer and fade it out with a gradient mask before the text.",
      "Cream on light hues fails contrast → dark type and dark figures on light hues; their disc is the lighter tone.",
      "The sun disc vanishes on the dark neutral → use a lighter tone for it.",
      "Pattern canvases are large and seeded per card → cache with a bounded LRU; an unbounded cache runs out of memory with parallel renderers."
    ],
    "compositionChecklist": [
      "Title: a 900-weight grotesk (e.g. Inter Tight), 150–330 px at 1080p, tight tracking, auto-fitted. Second language: a heavy face under it. Meta: a mono (e.g. DM Mono) ~22 px, wide tracking; tags…",
      "Type and music can carry the film alone; a voice is optional, calm, one or two lines per chapter.",
      "Structures: a countdown (items ranked from N to 1, the camera scrolling down rows, the pace speeding up as the list shortens); a day in pictograms (one figure, one card per hour, the palette…",
      "In demo/: engine.js (palette, G.pattern / G.drawPattern with whole-row offsets, G.motif, pictograms such as G.umbrella, G.drop, G.cloud, G.sunIcon, G.moon, G.bolt, G.foot, G.item, G.maskText…"
    ],
    "renderHint": {
      "spriteTreatment": "kurzgesagt",
      "shapeTreatment": "kurzgesagt",
      "textTreatment": "kurzgesagt",
      "shader": {
        "celContrast": 0.16,
        "grainStrength": 0.02,
        "vignetteStrength": 0.08
      }
    }
  },
  "opuscar_bauhaus_shapes": {
    "id": "opuscar_bauhaus_shapes",
    "code": "O40",
    "name": "Bauhaus Shapes",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "bauhaus-shapes",
    "opuscarNum": "40",
    "opuscarCategory": "Graphic & Type",
    "opuscarCategoryEs": "Gráfico y Tipografía",
    "nameAlt": "包豪斯几何",
    "uses": [
      "Finance and economics explainers",
      "Mechanisms and principles",
      "Titles and chapter cards"
    ],
    "demoFilmTitle": "COMPOUND",
    "demoFilmLogline": "One dot doubles every ten years: 128 after seventy, 6.02 without compounding, and the last ten years are worth all the rest.",
    "attribution": "Lemo-Opuscar #40 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/bauhaus-shapes.jpg",
    "tagline": "An explainer told only with circles, squares, triangles, arcs and straight lines, set in opaque colour on a light, matte paper. Every shape is a quantity drawn to scale (area is…",
    "bestFor": "Finance and economics explainers, Mechanisms and principles, Titles and chapter cards · Demo: \"COMPOUND\"",
    "artPhilosophy": "Shapes are amounts. A disc that doubles doubles its area (radius × √2); a weight three times heavier is a square of three times the area; a share of a whole is a ring of that share of the area. If the numbers would… Not Swiss Motion Graphics (there type is the material; here type is a label and the shapes carry the meaning), not Mid-century Cartoon (no…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Bauhaus Shapes): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "kurzgesagt",
    "audioProfileCode": "B6",
    "background": {
      "sourceType": "gradient",
      "color": "#f8f7f3",
      "gradientTop": "#faf9f5",
      "gradientBottom": "#ece9e0",
      "mood": "day"
    },
    "palette": {
      "bg": "#f8f7f3",
      "ink": "#161c3a",
      "accent": "#2138c8",
      "secondaryAccent": "#0e9f7a",
      "cardBg": "#eceae2"
    },
    "typography": {
      "headingFont": "Outfit",
      "subtitleFont": "Inter",
      "subtitleColor": "#161c3a",
      "activeWordColor": "#2138c8",
      "accentWordColor": "#0e9f7a",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#161c3a"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "clock_wipe",
    "directionGuideFile": "opuscar/bauhaus-shapes.md",
    "creativeRules": [
      "Shapes are amounts. A disc that doubles doubles its area (radius × √2); a weight three times heavier is a square of three times the area; a share of a whole is a ring of that share of the area. If the numbers…",
      "Shapes have roles. Circle = what grows or moves; square = what stays or weighs; triangle = slope, time, pivot. One shape keeps one meaning through a film.",
      "Build on a locked frame; push in slowly once a composition is complete.",
      "Roll: pure rolling, angular speed = distance ÷ radius, so the path is a true cycloid. A growing ball's phase is integrated along the path."
    ],
    "svgCraftingRules": [
      "Canvas 2D, flat fills, hard edges. No gradients, shadows, glows, transparency between shapes, outlines on filled shapes or rounded rectangles.",
      "Opaque ink on matte card. One full-frame finish pass: fine paper tooth and fibre (about ±7 levels, a touch more in dark inks) and a very slow, barely visible ink-density drift inside colour fields. Edges stay…",
      "No pure black, no dark ground. Ink is a deep blue-black used only for line and type.",
      "Reversed type on a field uses the paper colour, so protagonist and field must be dark enough to carry it."
    ],
    "antiPatterns": [
      "A dark ground or large dark areas: the style turns heavy; ink is for line and type only.",
      "More than one field per frame, more than six colours, any gradient or drop shadow.",
      "Proportions bent for looks: the areas must match the numbers, or the film says something false.",
      "Text crossing construction lines or tangents: move the label, or end the line where the label begins."
    ],
    "compositionChecklist": [
      "Latin and numbers: a geometric sans (e.g. Jost, OFL, variable). Key word or number 800 with tight tracking (−2 to −6); the light companion line 300 with wide tracking (+12 to +18); reading…",
      "Score: light tuned percussion and plucked strings (marimba, vibraphone, kalimba, harp, pizzicato) on a steady grid; chords land with each completed shape.",
      "Topics: mechanisms that reduce to geometry (levers, gears, pulleys, supply and demand, orbits), shares and growth, titles and chapter cards.",
      "Not Swiss Motion Graphics (there type is the material; here type is a label and the shapes carry the meaning), not Mid-century Cartoon (no characters, no faces), not Data Storytelling (no axes…"
    ],
    "renderHint": {
      "spriteTreatment": "kurzgesagt",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "shader": {
        "paperStrength": 0.14,
        "celContrast": 0.16,
        "vignetteStrength": 0.04
      }
    }
  },
  "opuscar_flat_space_explainer": {
    "id": "opuscar_flat_space_explainer",
    "code": "O41",
    "name": "Scale Zoom Explainer",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "flat-space-explainer",
    "opuscarNum": "41",
    "opuscarCategory": "Graphic & Type",
    "opuscarCategoryEs": "Gráfico y Tipografía",
    "nameAlt": "扁平尺度漫游",
    "uses": [
      "Science explainers",
      "Scale and size",
      "Classroom"
    ],
    "demoFilmTitle": "The Long Way Down",
    "demoFilmLogline": "A little probe whose eye is a zoom lens fires a dotted sight line at each next stop and takes us from the Milky Way down to a virus.",
    "attribution": "Lemo-Opuscar #41 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/flat-space-explainer.jpg",
    "tagline": "Solid flat shapes on a deep night-blue ground, each with one shade step and hard-edged ring \"glows\", drawn to true scale inside each frame, guided by a small character who is the…",
    "bestFor": "Science explainers, Scale and size, Classroom · Demo: \"The Long Way Down\"",
    "artPhilosophy": "Flat and opaque: every object is a solid colour plus at most one shade step. No gradients, blur, transparency, outlines or drop shadows. Not Isometric Infographic (no isometric projection, no dioramas), not Data Storytelling (no charts on paper), not a 3D soft-body render (no rim light, bloom or depth of field), not Sci-fi Hologram HUD (no glowing…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Scale Zoom Explainer): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "kurzgesagt",
    "audioProfileCode": "B3",
    "background": {
      "sourceType": "gradient",
      "color": "#1d2052",
      "gradientTop": "#30367c",
      "gradientBottom": "#14163b",
      "mood": "night"
    },
    "palette": {
      "bg": "#1d2052",
      "ink": "#f2f5ff",
      "accent": "#3fd8ae",
      "secondaryAccent": "#4d7cfe",
      "cardBg": "#282e6e"
    },
    "typography": {
      "headingFont": "Space Grotesk",
      "subtitleFont": "Inter",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#3fd8ae",
      "accentWordColor": "#4d7cfe",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "zoom_through",
    "directionGuideFile": "opuscar/flat-space-explainer.md",
    "creativeRules": [
      "Flat and opaque: every object is a solid colour plus at most one shade step. No gradients, blur, transparency, outlines or drop shadows.",
      "Glow is two hard rings: anything bright sits on two concentric solid discs one and two steps lighter than the night ground, like a screen print.",
      "Log-space dolly through a shape (ring, lens, iris): going down a level of scale — every change of scale; a chapter turn",
      "24 fps, every frame on ones; the camera and the guide move smoothly every frame."
    ],
    "svgCraftingRules": [
      "SVG, rebuilt every frame from a pure function of time; every random draw from a fixed seed. Nothing is carried from the previous frame.",
      "One shade step: draw the whole shape in the shade colour, then the base colour on a copy shifted toward the light (upper left) and clipped to the shape; what is left is a crescent at the lower right. Land, clouds…",
      "Ground: a deep night blue; its two lighter steps are reserved for glow rings and dim shapes.",
      "Five hues, each with one shade step: a blue (oceans, arms, nuclei, glass), a mint (land, living cells, one orbit), a coral (bacteria, blood, the guide's cheeks, one orbit), a sun yellow (the guide's body, every…"
    ],
    "antiPatterns": [
      "Readable scale: things too small to see at true scale become markers (a dot with a ring); say so with a label. Never enlarge a true-scale thing to fit the composition: change the level instead.",
      "The guide's size: viewers read it as information. State once that it is drawn larger than life, show its true size once, and say when it shrinks along.",
      "A flat face: covering the lower half of a lens eye with a colour block reads as sleepy or hurt; bend the iris instead.",
      "Light grounds: cream text and cream skin collide; put subtitles and the corner instrument on an opaque night plate there."
    ],
    "compositionChecklist": [
      "Roles: a geometric sans (e.g. Jost, OFL): titles 96–132 px weight 700 with tight tracking; labels 26–34 px weight 600; small caps tags 16–18 px weight 600 with letter-spacing 3 in mist or sun.…",
      "Tuned percussion and plucks: vibraphone (soft and bowed), glockenspiel, marimba, xylophone, harp, hand chimes; pizzicato strings and double bass; nylon guitar for warm human-scale moments…",
      "Structures: zooming out instead of in, ending on the largest thing; two journeys side by side (a whale and a krill) meeting at one scale; a single level explored in depth with insets.",
      "demo/flat.js: palette C, shaded() (one shade step), twoTone() (terminator for land and clouds), halo() (two hard rings), stars(), sparkle(), blobPath(), text() (records labels for window.TEXTS)."
    ],
    "renderHint": {
      "spriteTreatment": "kurzgesagt",
      "shapeTreatment": "kurzgesagt",
      "textTreatment": "kurzgesagt",
      "rimLightColor": "#4d7cfe",
      "rimLightStrength": 0.3,
      "parallaxStrength": 1.35,
      "shader": {
        "celContrast": 0.18,
        "halationStrength": 0.24,
        "grainStrength": 0.02,
        "vignetteStrength": 0.2,
        "halationTint": [
          0.25,
          0.85,
          0.68
        ]
      }
    }
  },
  "opuscar_text_flash_cuts": {
    "id": "opuscar_text_flash_cuts",
    "code": "O42",
    "name": "Text Flash Cuts",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "text-flash-cuts",
    "opuscarNum": "42",
    "opuscarCategory": "Graphic & Type",
    "opuscarCategoryEs": "Gráfico y Tipografía",
    "nameAlt": "文字闪切",
    "uses": [
      "Suspense & drama trailers",
      "Title sequences",
      "Manifesto films"
    ],
    "demoFilmTitle": "Behind You",
    "demoFilmLogline": "A letter, a phone call, a wall of windows, thirteen steps: the girl who told him not to look back is always one step closer, until she turns her head.",
    "requiresImageGen": true,
    "attribution": "Lemo-Opuscar #42 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/text-flash-cuts.jpg",
    "tagline": "Avant-garde TV anime in the manner of the early-2000s \"text frame\" school: full-screen heavy Mincho title cards cut in for two to nine frames, architecture reduced to symbolic…",
    "bestFor": "Suspense & drama trailers, Title sequences, Manifesto films · Demo: \"Behind You\"",
    "artPhilosophy": "Type as picture. A word fills the frame, bleeds off an edge, or stands in a vertical column. Cards are dialogue, chapter titles and punctuation of the cut. Symbolic architecture. Stairs that never end, window grids, lockers, a one-point street: flat polygons, no props, no sky, no texture.",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Text Flash Cuts): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B6",
    "background": {
      "sourceType": "gradient",
      "color": "#0a0a0c",
      "gradientTop": "#141418",
      "gradientBottom": "#070709",
      "mood": "noir"
    },
    "palette": {
      "bg": "#0a0a0c",
      "ink": "#f2efe8",
      "accent": "#d4162b",
      "secondaryAccent": "#8d8a84",
      "cardBg": "#1a1a1f"
    },
    "typography": {
      "headingFont": "Anton",
      "subtitleFont": "ArchivoBlack",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#d4162b",
      "accentWordColor": "#8d8a84",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "cut",
    "directionGuideFile": "opuscar/text-flash-cuts.md",
    "creativeRules": [
      "Type as picture. A word fills the frame, bleeds off an edge, or stands in a vertical column. Cards are dialogue, chapter titles and punctuation of the cut.",
      "Symbolic architecture. Stairs that never end, window grids, lockers, a one-point street: flat polygons, no props, no sky, no texture.",
      "Fast push into a one-point corridor, stairs or street, perfectly symmetric: inevitability, being drawn in — a summons; a chase; a countdown",
      "Editing is the animation: flash cards 2–9 frames at 30 fps; architecture shots 0.3–1.6 s; nothing static for more than a second. Lock cuts to a beat grid (150 BPM = 12 frames a beat works well at 30 fps; 8th = 6…"
    ],
    "svgCraftingRules": [
      "Characters: generated cel art, clean thin uniform black lines, completely flat fills with a single hard shadow tone, no gradients, no paper grain. Keyed from a chroma-green background into RGBA; any pure generated…",
      "Everything code-drawn is hard-edged polygons on Canvas 2D. No blur, no glow, no grain (mux grain 0). The only smear is the head-tilt ghosting (three 28 % copies of the head layer).",
      "Inversion is red-black swapping, never RGB inversion (RGB inversion makes cyan): grayscale → contrast(5) → invert → multiply red. White becomes black, black becomes red. Used as 1–6-frame accents on impacts, never…",
      "Each speaker owns a field colour (for example: protagonist = red rail, black type; second character = black rail, white type). Keep it fixed through the film so the audience reads who speaks without voices."
    ],
    "antiPatterns": [
      "RGB inversion turns red cyan → red-black swap (§3).",
      "A large head rotation shows a gap at the neck → only rotate far while the figure is a silhouette; in colour stay within 0.1 rad.",
      "A black silhouette in a black doorway disappears → doorways are white.",
      "A half-body image standing in a long shot \"breaks at the waist\" → generate a full-body back view for long shots."
    ],
    "compositionChecklist": [
      "Cards and titles: Noto Serif SC 900 (heavy Mincho feel, OFL). Single glyphs 700–1100 px, allowed to bleed off the frame on flash cards; dialogue columns 120–170 px, never bleeding.",
      "Instruments: harpsichord ostinato in 16ths, contrabass and cello pizzicato, a woodblock as a clock, glockenspiel for a lullaby motif, violins tremolo at a whisper, bowed vibraphone, timpani…",
      "Structures: a manifesto in five words (each word a chapter card, each chapter one building); an interrogation (two rails facing each other across a table drawn as a single red line, shots of…",
      "Flash card (shotCard): a solid field, one giant glyph (bleed allowed), slam + jitter, 2–9 frames; cards alternate with 3–6-frame picture cuts in a \"type–image–type\" saw-tooth. Fits content…"
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "shader": {
        "celContrast": 0.3,
        "grainStrength": 0.08,
        "chromaPx": 0.6,
        "vignetteStrength": 0.24
      }
    }
  },
  "opuscar_silhouette_rhythm": {
    "id": "opuscar_silhouette_rhythm",
    "code": "O43",
    "name": "Silhouette Rhythm",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "silhouette-rhythm",
    "opuscarNum": "43",
    "opuscarCategory": "Graphic & Type",
    "opuscarCategoryEs": "Gráfico y Tipografía",
    "nameAlt": "剪影律动",
    "uses": [
      "Music videos",
      "Sports and team films",
      "Nature and festival openers"
    ],
    "demoFilmTitle": "Half a Beat",
    "demoFilmLogline": "A flock of flamingos moves on every beat, and one young bird is always half a beat late; the ripples the others left on the water teach it the beat.",
    "attribution": "Lemo-Opuscar #43 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/silhouette-rhythm.jpg",
    "tagline": "Pure black silhouettes against a saturated sunset, changing pose on every beat; on the key beat everything freezes and only the sky keeps moving. The water is the second canvas…",
    "bestFor": "Music videos, Sports and team films, Nature and festival openers · Demo: \"Half a Beat\"",
    "artPhilosophy": "The figure is one black shape. No detail inside it, no gradient, no outline, no shadow. Everything the viewer reads is in the contour. Not Shadow Puppetry (no visible rods, no paper texture, no lamp behind a screen), not Paper-cut Lightbox (no layered paper, no inner light), not Red Paper-cut (no ornament inside the shape), not a sunset stock photo (the…",
    "castPolicy": "story_driven",
    "castGuidance": "Elenco narrativo al servicio de la historia en clave Silhouette Rhythm: alterna escenas con personajes integrados al medio (`characterRenderStyle: \"kurzgesagt\"`) y planos de escenario/objeto sin personaje.",
    "characterRenderStyle": "kurzgesagt",
    "audioProfileCode": "B6",
    "background": {
      "sourceType": "gradient",
      "color": "#090307",
      "gradientTop": "#380a52",
      "gradientBottom": "#090307",
      "mood": "dusk"
    },
    "palette": {
      "bg": "#090307",
      "ink": "#fff6dc",
      "accent": "#fc4d2b",
      "secondaryAccent": "#ffb347",
      "cardBg": "#240836"
    },
    "typography": {
      "headingFont": "Syne",
      "subtitleFont": "Montserrat",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#fc4d2b",
      "accentWordColor": "#ffb347",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "flash",
    "directionGuideFile": "opuscar/silhouette-rhythm.md",
    "creativeRules": [
      "The figure is one black shape. No detail inside it, no gradient, no outline, no shadow. Everything the viewer reads is in the contour.",
      "There is always light behind it: the sun disc, the bright band of the horizon, the glitter on the water. A silhouette sits on light, never on dark.",
      "Telephoto, sun filling half the frame: intimacy, a single gesture at its clearest — an introduction; a decision; a held breath",
      "30 fps, everything on ones. Poses snap into place in ~0.13 s with a small overshoot (ease-out-back) and hold until the next beat."
    ],
    "svgCraftingRules": [
      "Three 2D layers composited in one fragment shader: silhouettes, their reflections, water light (ripples and droplets). The shader paints the sky, the sun and the water, then lays the layers over it.",
      "Sky: two vertical colour ramps (gold-to-crimson and magenta-to-violet) blended by one story-phase value; perspective cloud streaks lit on their sun-facing edge; a sun disc with a warm glow and a horizontal flare…",
      "Two values carry the frame: black figure and bright ground. Everything else is the sky's gradient.",
      "The figure colour is fixed: near-black with a trace of violet. It never takes a hue."
    ],
    "antiPatterns": [
      "Black on dark. A silhouette over dark water or a violet zenith disappears. Put it in the glitter column, against the horizon band or in front of the sun.",
      "Merged shapes. Overlapping figures become one blob; at key moments leave air between contours and keep limbs in profile.",
      "Unreadable spread shapes. Open wings or limbs seen face-on lose the species or the person. Prefer profile; for birds, show flight from the side (neck forward, legs back), not a V above the body.",
      "Puppet humans. A naive forward-kinematics human reads as a marionette. Hand-key a small set of anatomically correct poses and blend them, or use animals."
    ],
    "compositionChecklist": [
      "Roles: a heavy condensed sans for the title (120–150 px, e.g. Anton), a condensed sans for small lines (30–40 px, e.g. Barlow Condensed), a bold CJK sans for Chinese (≥ 34 px, e.g. Noto Sans…",
      "Instruments: tuned wood and metal percussion (marimba, kalimba, vibraphone, glockenspiel), plucked bass, a dry kit, claps and shakers; strings only for held chords under a freeze.",
      "Structures: a countdown to sundown where each section is one beat faster; a call and response between two groups on opposite banks; four places at four moments of one evening, one gesture each.",
      "demo/sky.js — SKY.make(canvas) returns draw(P, [silhouettes, reflections, waterLight]): the sky, sun, water, rays, rim and halo shader. Parameters: hor, fpx, yaw, cx, ch (camera), sun, sunR, ph…"
    ],
    "renderHint": {
      "spriteTreatment": "kurzgesagt",
      "shapeTreatment": "neon_glow",
      "textTreatment": "clean",
      "rimLightColor": "#ffb347",
      "rimLightStrength": 0.45,
      "shader": {
        "celContrast": 0.32,
        "halationStrength": 0.36,
        "filmicStrength": 0.22,
        "vignetteStrength": 0.26,
        "halationTint": [
          0.99,
          0.3,
          0.17
        ]
      }
    }
  },
  "opuscar_blueprint": {
    "id": "opuscar_blueprint",
    "code": "O44",
    "name": "Blueprint",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "blueprint",
    "opuscarNum": "44",
    "opuscarCategory": "Line Diagrams",
    "opuscarCategoryEs": "Diagramas de Línea",
    "nameAlt": "工程蓝图",
    "aka": [
      "蓝图 / 工程制图"
    ],
    "uses": [
      "Engineering",
      "Hardware launches",
      "Tech explainers"
    ],
    "demoFilmTitle": "Patent Pending: The Cloud Catcher",
    "demoFilmLogline": "An inventor's blueprint draws, explodes and assembles a cloud-catching machine, and its revision cloud starts to rain.",
    "attribution": "Lemo-Opuscar #44 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/blueprint.jpg",
    "tagline": "Engineering drawings that come alive on a sheet of cyanotype paper: white technical line work on Prussian blue, drawn in drafting order, with annotations that move.",
    "bestFor": "Engineering, Hardware launches, Tech explainers · Demo: \"Patent Pending: The Cloud Catcher\"",
    "artPhilosophy": "The whole film happens on one sheet of blueprint paper lying on a dark drafting table. The camera moves over it like an eye reading a drawing. Not Hologram HUD (no glowing wireframe, no 3D orbit), not Whiteboard (no marker on white), not Copperplate Engraving (no burin tonal hatching as the whole look).",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Blueprint): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "classic_dark",
    "audioProfileCode": "B3",
    "background": {
      "sourceType": "gradient",
      "color": "#18336b",
      "gradientTop": "#234991",
      "gradientBottom": "#132957",
      "mood": "ice"
    },
    "palette": {
      "bg": "#18336b",
      "ink": "#e7f0f9",
      "accent": "#5b8cc4",
      "secondaryAccent": "#a8d0f5",
      "cardBg": "#20438a"
    },
    "typography": {
      "headingFont": "JetBrains Mono",
      "subtitleFont": "Space Grotesk",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#5b8cc4",
      "accentWordColor": "#a8d0f5",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "wipe_right",
    "directionGuideFile": "opuscar/blueprint.md",
    "creativeRules": [
      "The whole film happens on one sheet of blueprint paper lying on a dark drafting table. The camera moves over it like an eye reading a drawing.",
      "White line work on uneven Prussian blue: centre lines, outlines, hatching, dimension lines, leader lines with numbered balloons, a title block, a notes column.",
      "Whole sheet on the table: scale, the document as an object — establishing; a verdict; a series of sheets",
      "Camera and draw-on on ones (24 fps). Continuous moves within a section, hard cuts on downbeats between sections; tiny camera bumps only for physical impacts (paper slap, stamp)."
    ],
    "svgCraftingRules": [
      "Sheet: procedural cyanotype in a shader in sheet coordinates, crisp at any zoom: fbm between two Prussian blues, coating streaks, fibres, fold creases (bright edge, dark edge, whitening), bleached edges, specks.…",
      "Lines: pale blue-white, slightly soft (mipmap bleed), a faint ink breakup driven by paper grain. Four weights (outline, detail, thin, hair; e.g. 3.2 / 2.0 / 1.25 / 0.9 sheet units). Screen width = sheet width ×…",
      "Blue and white only. The blue varies in value (coating, stains, folds); the white varies in weight and softness, never in hue.",
      "One non-blue colour, used exactly once: a rubber-stamp ink (red is classic; a green APPROVED or black VOID work too). It carries the verdict."
    ],
    "antiPatterns": [
      "Main figure near the sheet edge → wides show the desk. Keep margins or enlarge the sheet.",
      "Upward explosions hit the header → explode sideways and flatten long parts during the explode.",
      "Subtitles on the ink buffer vanish off-sheet and can't occlude lines → separate overlay, premultiplied alpha.",
      "An object darkened by its own shadow → zero the shadow channel only in its area."
    ],
    "compositionChecklist": [
      "Hand lettering for header, labels, notes and subtitles (e.g. Architects Daughter); a technical sans for title-block fields (e.g. B612); a script only for the signature (e.g. Allura). All OFL.",
      "Contrapuntal, mechanical music: harpsichord, bassoon, strings spiccato, harp, celesta, music box, clavichord, a small wind ensemble. Imitative lines (an invention, a canon, a fugato) feel like…",
      "Structures: a city through revisions (one site plan, REV. 1 to REV. 6, each revision a decade, the title block filling with dates); two sheets, one table (two designs drawn in parallel that…",
      "demo/paper.js (WebGL2 compositor: procedural cyanotype, ink bleed, wet stains, shadows, stamp, roll), demo/draw.js (drafting engine: camera, oblique projection, draw-on polylines, solids with…"
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "paperStrength": 0.26,
        "halationStrength": 0.14,
        "grainStrength": 0.05,
        "vignetteStrength": 0.22,
        "halationTint": [
          0.36,
          0.55,
          0.77
        ]
      }
    }
  },
  "opuscar_iso_infographic": {
    "id": "opuscar_iso_infographic",
    "code": "O45",
    "name": "Isometric Infographic",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "iso-infographic",
    "opuscarNum": "45",
    "opuscarCategory": "Line Diagrams",
    "opuscarCategoryEs": "Diagramas de Línea",
    "nameAlt": "等距信息图",
    "uses": [
      "Process explainers",
      "Supply chains",
      "Annual reports"
    ],
    "demoFilmTitle": "From Bean to Cup",
    "demoFilmLogline": "A coffee's journey from the plantation to your hands, across one isometric world.",
    "attribution": "Lemo-Opuscar #45 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/iso-infographic.jpg",
    "tagline": "A system diagram comes alive: an isometric diorama of flat three-tone blocks, thin ink labels and Isotype numbers, where things open up to show their insides and the numbers are…",
    "bestFor": "Process explainers, Supply chains, Annual reports · Demo: \"From Bean to Cup\"",
    "artPhilosophy": "Flat, true isometric. No perspective, no outlines on solids; shapes are separated only by the three tones of each face. The projection never rotates or tilts. Not low-poly 3D (no perspective, no lighting beyond three face tones), not a flat 2D explainer (everything has isometric depth), not a blueprint (colour blocks, not line drawings on blue).",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Isometric Infographic): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "kurzgesagt",
    "audioProfileCode": "B2",
    "background": {
      "sourceType": "gradient",
      "color": "#f3efe6",
      "gradientTop": "#f7f4ed",
      "gradientBottom": "#e7e1d4",
      "mood": "day"
    },
    "palette": {
      "bg": "#f3efe6",
      "ink": "#231a2c",
      "accent": "#2d8a8a",
      "secondaryAccent": "#e06d44",
      "cardBg": "#e6e0d3"
    },
    "typography": {
      "headingFont": "Space Grotesk",
      "subtitleFont": "Figtree",
      "subtitleColor": "#231a2c",
      "activeWordColor": "#2d8a8a",
      "accentWordColor": "#e06d44",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#231a2c"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "slide_up",
    "directionGuideFile": "opuscar/iso-infographic.md",
    "creativeRules": [
      "Flat, true isometric. No perspective, no outlines on solids; shapes are separated only by the three tones of each face. The projection never rotates or tilts.",
      "Infographic furniture is part of the picture: leader lines, label pins, dashed cut lines, hatched section faces, tracking rings, a legend, a route line all live in the world.",
      "Follow along a route: process; cause → effect — a supply chain; a journey; a signal",
      "Nothing moves without a line leading it: a route line is drawn slightly ahead, a leader grows before an inset opens, a cut line draws before a skin slides away."
    ],
    "svgCraftingRules": [
      "Projection: axes at 30°. sx = (x − y)·cos30°·k, sy = ((x + y)·½ − z)·k; x runs down-right, y down-left, z up; painter depth = x + y + z. Everything is queued and depth-sorted, then flushed.",
      "Three tones per face chosen from its normal: top light, left (+y) mid, right (+x) dark. Derive tones from one base colour: mix toward warm white ~20 % for the top and toward a cool dark (e.g. #231A2C) ~22 % for…",
      "A pale neutral ground (cream, paper grey or pale blue) and 5–7 flat hues, each with its three tones; one ink colour.",
      "Colour codes meaning, the way a legend does: one hue per material or role (water is always the same blue, the subject always its hue). Never reuse a hue for two meanings."
    ],
    "antiPatterns": [
      "Newell normals depend on vertex order: faces get culled as back faces → give every face an outward hint and flip the normal to match before culling.",
      "Painter sorting breaks on composites → draw them as one ordered item; add depth bias for overhangs.",
      "Semi-transparent moving solids look like ghosts → motion only, no alpha.",
      "A hull or wheel touching the wrong surface reads as an accident → leave visible clearance."
    ],
    "compositionChecklist": [
      "One geometric sans (e.g. Jost): titles 600 all caps with ~0.12 em tracking, numbers 400 large (~44 px), units at half size. All text has a ~7 px halo in the ground colour so it reads over any…",
      "Music: acoustic and light: kalimba, marimba, nylon guitar, pizzicato, woodblock and hand percussion (shaker, bongo, cajon), upright or synth bass, glockenspiel, toy piano, or a clean electronic…",
      "Structures: one building, floor by floor (a tilt down through a cutaway tower, each floor a step); two boards compared (the same system in two places or eras, alternating, then side by side); a…",
      "demo/engine.js is dependency-free Canvas 2D: Iso (projection, camera, depth-sorted queue: box, prism, cyl, cone, roof, sphere, flat, line3, bill, text3, push/pop local frames, desat + keep…"
    ],
    "renderHint": {
      "spriteTreatment": "kurzgesagt",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "castFloorShadow": true,
      "shader": {
        "celContrast": 0.12,
        "paperStrength": 0.1,
        "vignetteStrength": 0.06
      }
    }
  },
  "opuscar_teardown": {
    "id": "opuscar_teardown",
    "code": "O46",
    "name": "Exploded Teardown",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "teardown",
    "opuscarNum": "46",
    "opuscarCategory": "Line Diagrams",
    "opuscarCategoryEs": "Diagramas de Línea",
    "nameAlt": "产品拆解",
    "uses": [
      "Hardware launches",
      "Product pages",
      "Spec explainers"
    ],
    "demoFilmTitle": "21 Keys, Opened",
    "demoFilmLogline": "Half an open-source keyboard comes apart in one orbit, down to the chip, then closes with its real dimensions.",
    "attribution": "Lemo-Opuscar #46 — Lemomo (LemoLab) · Cover sources: foostan (Corne keyboard, github.com/foostan/crkbd)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/teardown.jpg",
    "tagline": "A real product, built from its own engineering files (CAD, PCB layout, bill of materials), lit like a studio packshot and taken apart in front of the camera: the layers lift on…",
    "bestFor": "Hardware launches, Product pages, Spec explainers · Demo: \"21 Keys, Opened\"",
    "artPhilosophy": "the object is real and exact: geometry, positions and counts come from the product's own files (STEP, KiCad, BOM, assembly guide). Nothing is eyeballed that a file can give; it is shown apart: layers float on one axis with even, readable gaps, each still oriented as it sits in the product;",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Exploded Teardown): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B3",
    "background": {
      "sourceType": "gradient",
      "color": "#15171a",
      "gradientTop": "#2b2d31",
      "gradientBottom": "#0d0e10",
      "mood": "night"
    },
    "palette": {
      "bg": "#15171a",
      "ink": "#f1efe9",
      "accent": "#ff6b3d",
      "secondaryAccent": "#8d96a0",
      "cardBg": "#26292e"
    },
    "typography": {
      "headingFont": "Space Grotesk",
      "subtitleFont": "JetBrains Mono",
      "subtitleColor": "#f8fafc",
      "activeWordColor": "#ff6b3d",
      "accentWordColor": "#8d96a0",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "depth_zoom_3d",
    "directionGuideFile": "opuscar/teardown.md",
    "creativeRules": [
      "the object is real and exact: geometry, positions and counts come from the product's own files (STEP, KiCad, BOM, assembly guide). Nothing is eyeballed that a file can give;",
      "it is shown apart: layers float on one axis with even, readable gaps, each still oriented as it sits in the product;",
      "At key moments the subject fills at least a third of the frame height. Labels live in a column on the free side (shift the projection with a view offset rather than moving the object), subtitles in the bottom 12 %.",
      "24 fps on ones; everything is smooth and deterministic."
    ],
    "svgCraftingRules": [
      "Real-time PBR (three.js MeshPhysicalMaterial) at 2× and downsampled, ambient occlusion, a depth of field with one aperture for wide and macro (blur follows 1/focus − 1/z, so it grows as the camera comes close), a…",
      "Each material keeps its character: plastics with soft sheen (roughness 0.55–0.7), boards with a thin clearcoat and traces as a raised, lighter relief under the mask, metallic pads, tight highlights on machined…",
      "The product brings its own colours; the frame around it is neutral and dark, so the product is always the brightest, most saturated thing.",
      "Interface ink is one warm white at two strengths (names at full, specs at about 60 %), plus one accent reserved for measured things: dimension lines, label indices and one matching detail on the product itself."
    ],
    "antiPatterns": [
      "Invented numbers. A size that no file gives. Fix: measure it from the CAD and say \"measured\" in the facts file, or leave it out.",
      "Mixed-up revisions. Plates, cases and boards from different versions of a project. Fix: check hole positions and stack heights across the files (they must coincide), and pin the commit.",
      "Panelised boards. Layout files may hold a panel with breakaway tabs. Fix: take the outline from a plate or case of the same revision, or flood-fill from an interior point.",
      "Zero-length edges. Duplicate outline points give zero normals → NaN → black squares after bloom. Fix: clean outlines, repair zero normals, scan frames for one-frame black tiles."
    ],
    "compositionChecklist": [
      "Names: a clean sans at medium weight in the film's script (28–32 px; Noto Sans SC 500 in our demo). Specs and numbers: a monospaced face (15–22 px; JetBrains Mono) so digits line up and read as…",
      "Instruments: tuned mallets (marimba, vibraphone, glockenspiel, glass), a round bass, a short synthetic kick and small dry percussion. Precise and dry outside the object; sustained and airy…",
      "Three structures: one orbit with two stops; a \"how it works\" path following a signal or flow through the layers; two revisions taken apart side by side, each held still before a difference is…",
      "parts.js: keycapGeometry(w, d, h) (lofted shell with a spherical dish and a stem), switchGeometries(), loft(rings), shapeFrom(outline, holes, circles) (KiCad outline to extrusion), inset…"
    ],
    "renderHint": {
      "spriteTreatment": "stylized_3d",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "castFloorShadow": true,
      "rimLightColor": "#e6ecf5",
      "rimLightStrength": 0.34,
      "parallaxStrength": 1.3,
      "shader": {
        "filmicStrength": 0.24,
        "celContrast": 0.18,
        "grainStrength": 0.02,
        "vignetteStrength": 0.26
      }
    }
  },
  "opuscar_hardcore_info": {
    "id": "opuscar_hardcore_info",
    "code": "O47",
    "name": "Line-Art Cutaway",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "hardcore-info",
    "opuscarNum": "47",
    "opuscarCategory": "Line Diagrams",
    "opuscarCategoryEs": "Diagramas de Línea",
    "nameAlt": "线稿剖面图解",
    "uses": [
      "Hardware explainers",
      "Product engineering",
      "Science education"
    ],
    "demoFilmTitle": "Where Is Your Phone's Antenna?",
    "demoFilmLogline": "A phone loses signal when held by the corner; taken apart, its metal frame turns out to be the antenna, cut into pieces your hand can bridge.",
    "attribution": "Lemo-Opuscar #47 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/hardcore-info.jpg",
    "tagline": "A real-sized object, modelled in 3D and traced live into a black-line technical drawing on warm white paper: it turns, comes apart, is cut open and is flown into, while numbered…",
    "bestFor": "Hardware explainers, Product engineering, Science education · Demo: \"Where Is Your Phone's Antenna?\"",
    "artPhilosophy": "everything is line on paper: warm white paper with a faint grid, black ink outlines, light grey value only to give volume. No lighting drama, no shadows, no reflections, no depth of field; the lines have a hierarchy: the silhouette is thickest, edges where one part hides another are medium, creases and small parts are thinnest and greyer;",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Line-Art Cutaway): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "classic_light",
    "audioProfileCode": "B1",
    "background": {
      "sourceType": "gradient",
      "color": "#fbfbf9",
      "gradientTop": "#fbfbf9",
      "gradientBottom": "#f2f1ec",
      "mood": "day"
    },
    "palette": {
      "bg": "#fbfbf9",
      "ink": "#141414",
      "accent": "#d94a2b",
      "secondaryAccent": "#5a5955",
      "cardBg": "#ededea"
    },
    "typography": {
      "headingFont": "Inter",
      "subtitleFont": "JetBrains Mono",
      "subtitleColor": "#141414",
      "activeWordColor": "#d94a2b",
      "accentWordColor": "#5a5955",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#141414"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "snap_zoom",
    "directionGuideFile": "opuscar/hardcore-info.md",
    "creativeRules": [
      "everything is line on paper: warm white paper with a faint grid, black ink outlines, light grey value only to give volume. No lighting drama, no shadows, no reflections, no depth of field;",
      "the lines have a hierarchy: the silhouette is thickest, edges where one part hides another are medium, creases and small parts are thinnest and greyer;",
      "Long takes are the default: push, orbit, tip-over and tracking are one continuous move. When a cut is needed, it happens through a shape: push into a part until its material fills the frame, then open a circle at…",
      "24 fps on ones, everything deterministic. The camera and parts move smoothly; nothing boils."
    ],
    "svgCraftingRules": [
      "Live line drawing from 3D. Each frame renders the scene twice into float targets: a grey value pass and a normal + linear depth pass. A full-screen shader traces edges, at 2× resolution, downsampled:",
      "silhouette (foreground against paper): the distance to the nearest pixel of the other class, a centred line about 2.7 px wide, ink #141414;",
      "Ground: warm white paper with a 40 px grid at about 4 % ink and small crosses every 200 px.",
      "Ink: one near-black for outlines and titles, one graphite for secondary text and inner lines."
    ],
    "antiPatterns": [
      "Uniform line width makes the drawing look like a mesh preview. Keep the three tiers, and the lighter fourth tier for hands and tools.",
      "Crawling and flickering small parts. Without sub-pixel accumulation, passives and holes shimmer. Use the jitter accumulation; with a long shutter it turns into ghost lines.",
      "Coplanar touching parts draw no line (a plastic insert flush with metal). Recess one by a fraction of a millimetre or give it its own hatch.",
      "A 2D anchor on a hidden part. A dot drawn on an occluded component floats on top of the part in front. Place the anchor on a visible face, or move the part."
    ],
    "compositionChecklist": [
      "Two families, both licence-free: a technical grotesque for names and titles (IBM Plex Sans SemiBold in our demo, uppercase names with +1.4 px tracking) and its monospaced sibling for specs…",
      "Score: tuned mallets and plucks — vibraphone (hard mallets for pulses, bowed for pads), glockenspiel, harp sweeps, pizzicato or jazz bass — plus a very quiet sixteenth-note \"plotter tick\".…",
      "Three structures: a mystery solved backwards from a symptom; a journey along the path from source to end; a before / after where the same object is cut twice to compare.",
      "demo/main.js: model building helpers (slab, rr, box, cyl, setS writes the path parameter aS, withR the ring parameter aR), the line shader (edgeMat: tiers rS, rO, rC; thresholds thD, thO, thN…"
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "shader": {
        "inkEdgeStrength": 0.2,
        "paperStrength": 0.1,
        "celContrast": 0.16,
        "vignetteStrength": 0
      }
    }
  },
  "opuscar_precise_mechanism": {
    "id": "opuscar_precise_mechanism",
    "code": "O48",
    "name": "Color-Coded Mechanism",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "precise-mechanism",
    "opuscarNum": "48",
    "opuscarCategory": "Line Diagrams",
    "opuscarCategoryEs": "Diagramas de Línea",
    "nameAlt": "分色机械图解",
    "uses": [
      "How machines work",
      "Product and engineering explainers",
      "Science teaching"
    ],
    "demoFilmTitle": "Three Systems Keep the Time",
    "demoFilmLogline": "A watch with no battery is cut open: its three systems are dyed one by one, the train races when the escapement is pulled out, and one slowed tick lets it all out again.",
    "attribution": "Lemo-Opuscar #48 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/precise-mechanism.jpg",
    "tagline": "A real mechanism built in 3D and coloured like an anatomy plate: a pale ground, one flat colour per subsystem, the part being explained in a single accent. The machine runs…",
    "bestFor": "How machines work, Product and engineering explainers, Science teaching · Demo: \"Three Systems Keep the Time\"",
    "artPhilosophy": "Colour is the structure. Every part takes the colour of the system it belongs to (energy source, transmission, control), everything else is one light neutral. A viewer reads the machine's organisation from the colours… Not Exploded Teardown (no product photography, no materials, no real-brand object), not Blueprint (light ground, filled solids, not…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Color-Coded Mechanism): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "kurzgesagt",
    "audioProfileCode": "B1",
    "background": {
      "sourceType": "gradient",
      "color": "#f3f0ea",
      "gradientTop": "#f6f3ee",
      "gradientBottom": "#e6e1d7",
      "mood": "day"
    },
    "palette": {
      "bg": "#f3f0ea",
      "ink": "#25282d",
      "accent": "#e6b94f",
      "secondaryAccent": "#79b09f",
      "cardBg": "#e4dfd6"
    },
    "typography": {
      "headingFont": "Space Grotesk",
      "subtitleFont": "Inter",
      "subtitleColor": "#25282d",
      "activeWordColor": "#79b09f",
      "accentWordColor": "#79b09f",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#25282d"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "morph",
    "directionGuideFile": "opuscar/precise-mechanism.md",
    "creativeRules": [
      "Colour is the structure. Every part takes the colour of the system it belongs to (energy source, transmission, control), everything else is one light neutral. A viewer reads the machine's organisation from the…",
      "Soft cel, own-colour outlines. Two-tone flat shading with no reflections; every part is ringed in a darker shade of its own colour, never in black.",
      "fast pull-back from a detail to the whole object: scale, a question — an opening hook; a reveal of context",
      "24 fps on ones, smooth camera; no stepping."
    ],
    "svgCraftingRules": [
      "Geometry is engineered, not sculpted: involute gears with real module and tooth counts, extruded profiles (wheels, bridges, levers), cylinders for arbors. No bevels (a bevel doubles the outline). Choose module and…",
      "Soft cel shading (cel() in demo/film.js): lit faces are the flat colour, shade faces × 0.80 and slightly cool, a third tone for faces turned away. No environment map, no cast shadows between parts.",
      "A warm off-white ground, flat, no gradient or vignette.",
      "One light neutral for the frame, plates, bridges, housings and every part not being discussed."
    ],
    "antiPatterns": [
      "Outline flicker on fine teeth → keep tooth pitch ≥ 12 px, render at 2×, no bevels, do not spin fine teeth fast (≤ 45° per frame for a part with 4-fold symmetry; slow the time instead).",
      "Wagon-wheel aliasing of fast oscillators → show them slowed and say so.",
      "Rainbow parts → colour by system, never by part.",
      "Plastic or metal look → no reflections, no transparency, no specular."
    ],
    "compositionChecklist": [
      "Roles: a neutral grotesk for titles and labels (e.g. Inter, 600–650 weight, tight tracking); a monospace in caps with wide tracking for figure lines, readings and units (e.g. IBM Plex Mono); a…",
      "Foley from the mechanism: metal ticks built from three micro-clicks (unlock, impulse, drop) panned to the part; a thin metallic swish for a section cut; brass clacks for parts landing; a…",
      "Three structures: a fault hunt (a machine misbehaves; remove systems one by one until the culprit shows); a comparison of two mechanisms side by side with the same colour roles; a single…",
      "demo/gears.js: involute(z, m), clubWheel(z, rTip, rRoot), windows(n, …) spoke cut-outs, hull() rounded bridges, slab() extrusion, spiralStrip() springs."
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "shader": {
        "paperStrength": 0.14,
        "celContrast": 0.12,
        "vignetteStrength": 0.04
      }
    }
  },
  "opuscar_instruction_manual": {
    "id": "opuscar_instruction_manual",
    "code": "O49",
    "name": "Instruction Manual Art",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "instruction-manual",
    "opuscarNum": "49",
    "opuscarCategory": "Line Diagrams",
    "opuscarCategoryEs": "Diagramas de Línea",
    "nameAlt": "说明书插画",
    "uses": [
      "Assembly and set-up guides",
      "Safety instructions",
      "Product onboarding"
    ],
    "demoFilmTitle": "Step Ten",
    "demoFilmLogline": "Two first-timers build a crib from a flat-pack manual, ten steps on one 45° page; step ten was never in the manual.",
    "attribution": "Lemo-Opuscar #49 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/instruction-manual.jpg",
    "tagline": "The film is a printed assembly manual: one sheet of off-white paper, black line art in true isometric (45°), flat white parts, faceless people at real proportions, and the…",
    "bestFor": "Assembly and set-up guides, Safety instructions, Product onboarding · Demo: \"Step Ten\"",
    "artPhilosophy": "One angle: true isometric, orthographic. Azimuth 45° (every object is seen across one vertical edge), elevation 35.264° (arctan 1/√2): the three axes meet at 120° on screen, horizontal edges run at 30°, vertical edges… Not Isometric Infographic (no coloured diorama, no data panels), not Isometric People Scene (no painted scene, no faces), not Blueprint…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Instruction Manual Art (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "classic_light",
    "audioProfileCode": "B1",
    "background": {
      "sourceType": "gradient",
      "color": "#f4f1ea",
      "gradientTop": "#f7f4ee",
      "gradientBottom": "#e8e3d9",
      "mood": "day"
    },
    "palette": {
      "bg": "#f4f1ea",
      "ink": "#1e1d1b",
      "accent": "#d14836",
      "secondaryAccent": "#6b6860",
      "cardBg": "#e6e1d7"
    },
    "typography": {
      "headingFont": "Inter",
      "subtitleFont": "Inter",
      "subtitleColor": "#1e1d1b",
      "activeWordColor": "#d14836",
      "accentWordColor": "#6b6860",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#1e1d1b"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "slide_left",
    "directionGuideFile": "opuscar/instruction-manual.md",
    "creativeRules": [
      "One angle: true isometric, orthographic. Azimuth 45° (every object is seen across one vertical edge), elevation 35.264° (arctan 1/√2): the three axes meet at 120° on screen, horizontal edges run at 30°, vertical…",
      "The frame is the paper. The page is seen square-on; there is no desk, no folded card in 3D, no perspective on the sheet. Every shot is a part of one printed page.",
      "Push into a parts box / object: \"this one\" — an opening; a detail",
      "Parts fly along dotted guide lines in straight paths, ease in, and stop with a small settle; a beat of stillness after each one lands."
    ],
    "svgCraftingRules": [
      "Projection: world units in centimetres, y up; makeView({cx, cy, s, az: 45, el: 35.264}) maps world → screen. A sphere always projects to a circle, so limbs, hands and cylinders are hulls of circles and stay right…",
      "Painter's order by view depth. Long parts (rails, posts) are sorted by their nearest point; an assembly that interlocks is drawn in groups from back to front (far end and back rail → the board and what lies on it…",
      "Ink: #1E1D1B — every line, arrow, number",
      "Fitted part (top / left / right): #FFFFFF / #ECE8DF / #DCD7CC — three flat shades"
    ],
    "antiPatterns": [
      "The assembly must be one model with a state table. Every picture of the object (every step, the parts list, the final page) is drawn from the same function with a state; write the table first (step → what is added…",
      "Footprints and guide lines come from the same geometry. A dotted footprint must be the finished object's real corners; a guide line runs from where the part lies to where it lands. Parts in a box lie flat, stacked…",
      "Knees bend with the body, not the world. Set the knee hint from the body's heading, or a pose that is right facing one way breaks when the figure turns.",
      "Kneeling hip height comes from leg length: knee on the floor + one thigh length. A half-kneel: the kneeling knee under the hip, thigh vertical, shin and instep flat behind; the other foot flat, knee about 90°…"
    ],
    "compositionChecklist": [
      "On the page only step numbers (a geometric sans, e.g. Inter 700, about 150 px at 1:1, top left of each step's area, printed on the paper and moving with it) and counts in parts boxes (\"4×\"…",
      "A small tidy ensemble that counts steps: pizzicato strings, marimba, glockenspiel, felt piano; one bright note per part landing, rising through the chord.",
      "Structures: a straight procedure with one mistake and its fix; a do/don't sequence of safety rules; one product's first five minutes; a manual whose last step is something no manual can show.",
      "demo/iso.js: makeView (orthographic 45°, depth sort, flush(g)), box and cyl (both take o.xf, a rigid transform such as rotAbout, to tip a lid or swing a part), prism, blob (hull of spheres)…"
    ],
    "renderHint": {
      "spriteTreatment": "handdrawn",
      "shapeTreatment": "comic_ink",
      "textTreatment": "clean",
      "shader": {
        "paperStrength": 0.18,
        "inkEdgeStrength": 0.18,
        "vignetteStrength": 0.04
      }
    }
  },
  "opuscar_pen_plotter": {
    "id": "opuscar_pen_plotter",
    "code": "O50",
    "name": "Pen Plotter",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "pen-plotter",
    "opuscarNum": "50",
    "opuscarCategory": "Line Diagrams",
    "opuscarCategoryEs": "Diagramas de Línea",
    "nameAlt": "笔式绘图仪",
    "uses": [
      "Maps and terrain",
      "Measurements and records",
      "Generative and data drawings"
    ],
    "demoFilmTitle": "8848.86",
    "demoFilmLogline": "At night under a desk lamp, a pen plotter draws Mount Qomolangma from real elevation data with four pens, and writes its height last.",
    "attribution": "Lemo-Opuscar #50 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND CC0-1.0",
    "coverImage": "./style-covers/opuscar/pen-plotter.jpg",
    "tagline": "A pen plotter on a desk draws the subject one stroke at a time: real pens, real ink on paper, real machine motion. Maps, charts and lettering appear as polylines a gantry lays…",
    "bestFor": "Maps and terrain, Measurements and records, Generative and data drawings · Demo: \"8848.86\"",
    "artPhilosophy": "Every mark is a stroke. Nothing appears that a pen could not have drawn: no fills, no gradients, no type set as a font. Tone is hatching; weight is a wider nib or the same stroke traced twice; letters are single-line… Not Blueprint (no white-on-blue, no CAD chrome), not Data Storytelling (no screen-space charts that grow by tweening), not Whiteboard…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Pen Plotter): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "classic_light",
    "audioProfileCode": "B1",
    "background": {
      "sourceType": "gradient",
      "color": "#f1ecdf",
      "gradientTop": "#f5f1e6",
      "gradientBottom": "#e5decb",
      "mood": "day"
    },
    "palette": {
      "bg": "#f1ecdf",
      "ink": "#16161c",
      "accent": "#cc221a",
      "secondaryAccent": "#763c1a",
      "cardBg": "#e6dfc9"
    },
    "typography": {
      "headingFont": "JetBrains Mono",
      "subtitleFont": "JetBrains Mono",
      "subtitleColor": "#16161c",
      "activeWordColor": "#cc221a",
      "accentWordColor": "#763c1a",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#16161c"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "wipe_left",
    "directionGuideFile": "opuscar/pen-plotter.md",
    "creativeRules": [
      "Every mark is a stroke. Nothing appears that a pen could not have drawn: no fills, no gradients, no type set as a font. Tone is hatching; weight is a wider nib or the same stroke traced twice; letters are…",
      "The machine is in the shot. Gantry, carriage, pen holder and pen rack are physical objects with weight; the pen is where the line ends.",
      "Macro on the nib, paper fibre in focus: the act of drawing; precision — a first line; a last stroke; a value being written",
      "30 fps, no stepping; the pen eases into and out of every move; the carriage never teleports inside a shot."
    ],
    "svgCraftingRules": [
      "Strokes are data. Every mark is a polyline in sheet millimetres, in plotting order, tagged with its pen. A program turns the list into machine time: pen-up travel, drop, ink, lift, pen changes. One function gives…",
      "Kinematics: trapezoidal velocity per move. Reference values: pen-down ≈ 60–125 mm/s, pen-up ≈ 200–300 mm/s, acceleration ≈ 1000–2500 mm/s²; drop and lift ≈ 0.07–0.1 s; a pen change ≈ 2–4 s (travel to the rack…",
      "Neutral ground: cream paper (≈ #F1ECDF) under a warm lamp; the room falls to near-black with one cool counter-light (a window).",
      "One ink per job, three to four inks at most: a dark ink for the frame and text, a terrain or data ink, a light ink for tone and grids, and one accent reserved for the finding (the path, the answer, the circle…"
    ],
    "antiPatterns": [
      "Flying pens. Speeding the plot to fit the film reads as animation. Keep real speed and jump between stretches; a full sheet can take an hour of machine time.",
      "The carriage hides the work. It sits above the line being drawn; frame from the open side, hold until it leaves, or show the result from a different shot.",
      "Beam shadows. One lamp casts the beam's shadow as a hard bar; place the lamp on the camera's side of the beam for reading shots.",
      "Thin lines vanish in wide shots (mipmapping). Use darker inks, retrace key lines, keep wide shots for shapes, close shots for text."
    ],
    "compositionChecklist": [
      "Roles: single-line sans for figures and Latin labels (2.5–10 mm on the sheet; 40–50 mm for a hero number); hairline CJK labels 3–5 mm; a hatched serif for the sheet title. All OFL, subset to…",
      "The machine is the rhythm: stepper whine whose pitch follows pen speed, pen-on-paper scratch while the pen is down, the tick of a drop, a servo buzz on lifts, the solenoid clack of the gripper…",
      "Structures: one sheet drawn layer by layer, each layer a pen; two sheets drawn side by side and compared; a single long line followed end to end, then revealed whole.",
      "demo/plot.js: buildProgram(data) (stroke list → machine ops with kinematics, pen changes, marks), plotState(G, P) (pen position, holder height, gripper, strokes done at machine time P)…"
    ],
    "renderHint": {
      "spriteTreatment": "handdrawn",
      "shapeTreatment": "handdrawn",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "paperStrength": 0.34,
        "grainStrength": 0.05,
        "vignetteStrength": 0.08
      }
    }
  },
  "opuscar_assembly_line_diagram": {
    "id": "opuscar_assembly_line_diagram",
    "code": "O51",
    "name": "Assembly-Line Diagram",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "assembly-line-diagram",
    "opuscarNum": "51",
    "opuscarCategory": "Line Diagrams",
    "opuscarCategoryEs": "Diagramas de Línea",
    "nameAlt": "流水线图解",
    "uses": [
      "How a process works",
      "Biology and medicine",
      "Supply chains and pipelines"
    ],
    "demoFilmTitle": "The Disassembly Line",
    "demoFilmLogline": "A body cut open as a factory that runs backwards: a 12:30 sandwich is taken apart station by station, and six hours later it runs for the bus.",
    "attribution": "Lemo-Opuscar #51 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/assembly-line-diagram.jpg",
    "tagline": "A process explained as a factory cut open in elevation: a silhouette (a body, a machine, a building, a city) is sliced like a doll's house into rooms on floors, each room a work…",
    "bestFor": "How a process works, Biology and medicine, Supply chains and pipelines · Demo: \"The Disassembly Line\"",
    "artPhilosophy": "One line, one direction. The subject is a process that turns one thing into another in steps. The film is a single continuous production line the cargo travels; every shot is a station on it, in order. Not Isometric Infographic (no isometric or perspective view: everything is a flat front elevation), not Whiteboard Explainer (no hand, no drawing-on), not…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Assembly-Line Diagram (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "kurzgesagt",
    "audioProfileCode": "B6",
    "background": {
      "sourceType": "gradient",
      "color": "#f2ece0",
      "gradientTop": "#f7f2e8",
      "gradientBottom": "#e6ddcb",
      "mood": "day"
    },
    "palette": {
      "bg": "#f2ece0",
      "ink": "#1d2030",
      "accent": "#e04a2f",
      "secondaryAccent": "#24345a",
      "cardBg": "#e6decb"
    },
    "typography": {
      "headingFont": "Oswald",
      "subtitleFont": "Figtree",
      "subtitleColor": "#1d2030",
      "activeWordColor": "#e04a2f",
      "accentWordColor": "#24345a",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#1d2030"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "slide_left",
    "directionGuideFile": "opuscar/assembly-line-diagram.md",
    "creativeRules": [
      "One line, one direction. The subject is a process that turns one thing into another in steps. The film is a single continuous production line the cargo travels; every shot is a station on it, in order.",
      "Metaphor per station, said straight. Each step is one machine everyone can read (a press, a sieve, a weighing scale, a crane, a loading dock, a paint booth). The plaque gives both names: the machine's in English…",
      "Truck with the cargo: the flow, one piece followed — an opening; moving between stations on one floor",
      "The belt never stops moving; cargo travels at constant speed and eases into stations."
    ],
    "svgCraftingRules": [
      "All vector, drawn in code: SVG built per frame from shapes and paths. Clean ink outlines with round caps and joins, flat fills, no gradients.",
      "Print, lightly. Every colour plate is shifted by its own 1–1.6 px misregistration, the same direction across the frame (ink, paper and walls stay put), and a faint paper grain and fibre sit on top (multiply).…",
      "Paper + ink + one ground + four spot colours. Paper outside the silhouette; one dark ground inside the cut; pale walls for rooms; a body colour for walls and slabs; then three or four spot colours that are the…",
      "Spot colours have one meaning each for the whole film (in a recycling plant, say: ochre = paper, vermilion = plastic, teal = glass). Room frames may rotate through the spot colours by station; the cargo's own…"
    ],
    "antiPatterns": [
      "Process diagram, not a story. A station-by-station walk is a flowchart. Give it a hook (a reversal, a deadline, a question) and a payoff picture; let each station say one thing.",
      "Text creep. Plaques, tags, leaders and subtitles add up fast; keep to about seven pieces per frame and let colours carry meaning.",
      "Hairlines and blobs at distance. Without camera-dependent line weight and level of detail, the pull-back turns into a grey mesh of strokes and unreadable labels.",
      "The silhouette disappears when rooms fill the cut edge to edge: keep at least 30 px of dark ground between rooms and the outer wall."
    ],
    "compositionChecklist": [
      "Three faces, three jobs (all OFL): a condensed industrial display face for plaques, legend tags and the title (Big Shoulders Display 800–900, like letters painted on a factory wall); a…",
      "Score as a production line: a march on a fixed figure (around 120 BPM) that the stations add to; each line or machine brings in its own voice (bassoon, clarinet, flute…); woodblock and bass…",
      "Structures: a reversal hook, then the line in order, then the payoff; one cargo followed from intake to output; two cargoes racing through the same factory; the same factory at two times of day.",
      "demo/lib.js: palettes (PALS, C), misregistration per plate, shape, txt (with the far-camera cut-off), pipe (ink, colour, masked highlight, rounded polyline), flange, num (station circle)…"
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "comic_ink",
      "textTreatment": "clean",
      "shader": {
        "paperStrength": 0.2,
        "celContrast": 0.14,
        "vignetteStrength": 0.06
      }
    }
  },
  "opuscar_rubber_hose": {
    "id": "opuscar_rubber_hose",
    "code": "O52",
    "name": "1930s Rubber Hose Cartoon",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "storytelling",
    "opuscarSlug": "rubber-hose",
    "opuscarNum": "52",
    "opuscarCategory": "Cartoons",
    "opuscarCategoryEs": "Caricatura y Anime",
    "nameAlt": "1930s 橡皮管卡通",
    "uses": [
      "Food & drink",
      "Retro ads",
      "Kids"
    ],
    "demoFilmTitle": "Coffee Cup Chase",
    "demoFilmLogline": "A coffee cup chases a runaway sugar cube around the kitchen, 1930s-cartoon style.",
    "attribution": "Lemo-Opuscar #52 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/rubber-hose.jpg",
    "tagline": "Black-and-white hand-inked cartoons where every object is alive and swings to a hot jazz band.",
    "bestFor": "Food & drink, Retro ads, Kids · Demo: \"Coffee Cup Chase\"",
    "artPhilosophy": "Hand-inked black-and-white animation from the early sound era: characters with rubber-hose limbs (equal-width tubes, no elbows, no knees), white four-finger gloves, pie eyes (black oval pupils with a wedge cut out)… Not a 1950s flat cartoon (no limited animation, no colour, no graphic backgrounds), not a silent film (the synchronised music is the engine)…",
    "castPolicy": "story_driven",
    "castGuidance": "Elenco narrativo al servicio de la historia en clave 1930s Rubber Hose Cartoon: alterna escenas con personajes integrados al medio (`characterRenderStyle: \"rubber_hose\"`) y planos de escenario/objeto sin personaje.",
    "characterRenderStyle": "rubber_hose",
    "audioProfileCode": "B7",
    "background": {
      "sourceType": "gradient",
      "color": "#dfd9cb",
      "gradientTop": "#e6e0d2",
      "gradientBottom": "#c8c1b1",
      "mood": "noir"
    },
    "palette": {
      "bg": "#dfd9cb",
      "ink": "#181715",
      "accent": "#5a564f",
      "secondaryAccent": "#9e988c",
      "cardBg": "#ccc5b5"
    },
    "typography": {
      "headingFont": "Abril Fatface",
      "subtitleFont": "Nunito",
      "subtitleColor": "#181715",
      "activeWordColor": "#5a564f",
      "accentWordColor": "#9e988c",
      "strokeColor": "#ffffff",
      "strokeWidth": 4,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#181715"
    },
    "postProcessingPreset": "noir",
    "defaultTransition": "iris",
    "directionGuideFile": "opuscar/rubber-hose.md",
    "creativeRules": [
      "Hand-inked black-and-white animation from the early sound era: characters with rubber-hose limbs (equal-width tubes, no elbows, no knees), white four-finger gloves, pie eyes (black oval pupils with a wedge cut…",
      "The backgrounds are soft grey watercolour paintings; the characters are flat white, grey and ink.",
      "Stage-wide, locked, eye level: A proscenium: the set is a stage and everyone on it performs — introducing a place; a group number; a routine",
      "Characters on twos (12 fps); camera moves on ones (24 fps). A stepped camera reads as judder."
    ],
    "svgCraftingRules": [
      "Frame: 1920×1080 output with a 4:3 gate (1440×1080 centred, black pillarbox), gate corners rounded (r ≈ 28 px), soft inner shadow on the gate edge.",
      "Characters: flat fills, one hard-edged form-shadow band (light grey) on the side away from an upper-left light, ink outline constant in screen space at any zoom (transform points first, then stroke; ~6 px at…",
      "Strictly greyscale: about 6 grey steps plus a separate character white. No hue anywhere, not even in the film damage.",
      "Characters own the extremes: character whites and ink blacks are brighter and darker than anything in the background. Backgrounds live in the middle greys (walls around mid grey, furniture one or two steps…"
    ],
    "antiPatterns": [
      "Flat grey frames. Push backgrounds to mid grey, keep pure white and ink for characters, add a contrast boost.",
      "Wide shots kill gags: a far shot makes characters tiny and Mickey-mousing unreadable. Use medium shots, and a packed medium-full for crowds.",
      "\"Sad\" brows drawn as \"angry\": define brows by inner / outer end (inner = near the nose), not by left / right.",
      "A limb drawn behind a body gets hidden by the silhouette (a handle, a tail): kick and reach outward past it."
    ],
    "compositionChecklist": [
      "Subtitles are a period title card: a small near-black plate with a white double-rule border and dot-and-ring corner ornaments; text in IM Fell English SC (~36 px), paper white. Drawn in the…",
      "1930s hot dance band / ragtime: stride piano, clarinet, trumpet (open + plunger-mute \"wah-wah\"), trombone (smears), tuba oom-pah, banjo on 2 & 4, snare with brushes and rolls, xylophone…",
      "Structures: a singalong (verse and chorus, the bouncing ball carrying the message while the set acts out each line); a talent show (objects take turns on a stage, the smallest wins); a relay (a…",
      "In demo/: toon.js (constant-width ink, line boil, affine stack), film.js (gate and film damage, reusable as is), chars.js (rigs, pie eyes, gloves, shoes), cast.js (breathing props), bg.js…"
    ],
    "renderHint": {
      "spriteTreatment": "vintage_1930s",
      "shapeTreatment": "handdrawn",
      "textTreatment": "comic_pop",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "noirStrength": 0.92,
        "grainStrength": 0.22,
        "paperStrength": 0.26,
        "boilStrength": 0.34,
        "vignetteStrength": 0.42
      }
    }
  },
  "opuscar_cel_anime_80s": {
    "id": "opuscar_cel_anime_80s",
    "code": "O53",
    "name": "80s Cel Anime",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "storytelling",
    "opuscarSlug": "cel-anime-80s",
    "opuscarNum": "53",
    "opuscarCategory": "Cartoons",
    "opuscarCategoryEs": "Caricatura y Anime",
    "nameAlt": "80 年代赛璐璐动画",
    "uses": [
      "Music videos",
      "Game trailers",
      "Nostalgia"
    ],
    "demoFilmTitle": "City Lights, 1987",
    "demoFilmLogline": "A courier girl rides through a rain-soaked neon city to deliver a tape before the dawn launch.",
    "attribution": "Lemo-Opuscar #53 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/cel-anime-80s.jpg",
    "tagline": "Hand-painted cel animation from the golden age of Japanese OVAs, re-created in code: flat two-tone cels over airbrushed backgrounds, backlit neon, limited-animation timing…",
    "bestFor": "Music videos, Game trailers, Nostalgia · Demo: \"City Lights, 1987\"",
    "artPhilosophy": "Background painting: soft airbrushed gradients, glowing windows, wet reflections; painted once at load (colour + emissive pair), then only slid. Cel (characters, vehicles, props): flat fills, hard-edged shadow and highlight shapes, coloured outlines, never pure black; stepped at 12 or 8 fps.",
    "castPolicy": "story_driven",
    "castGuidance": "Elenco narrativo al servicio de la historia en clave 80s Cel Anime: alterna escenas con personajes integrados al medio (`characterRenderStyle: \"anime_cel\"`) y planos de escenario/objeto sin personaje.",
    "characterRenderStyle": "anime_cel",
    "audioProfileCode": "B8",
    "background": {
      "sourceType": "gradient",
      "color": "#182038",
      "gradientTop": "#2b4880",
      "gradientBottom": "#161b30",
      "mood": "dusk"
    },
    "palette": {
      "bg": "#182038",
      "ink": "#fff2e0",
      "accent": "#ff5c7c",
      "secondaryAccent": "#5eb8ff",
      "cardBg": "#28355c"
    },
    "typography": {
      "headingFont": "Righteous",
      "subtitleFont": "Nunito",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#ff5c7c",
      "accentWordColor": "#5eb8ff",
      "strokeColor": "#0b0c10",
      "strokeWidth": 5,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "anamorphic_flare_wipe",
    "directionGuideFile": "opuscar/cel-anime-80s.md",
    "creativeRules": [
      "Background painting: soft airbrushed gradients, glowing windows, wet reflections; painted once at load (colour + emissive pair), then only slid.",
      "Cel (characters, vehicles, props): flat fills, hard-edged shadow and highlight shapes, coloured outlines, never pure black; stepped at 12 or 8 fps.",
      "Multiplane crane over a tall plate: a world revealed layer by layer — arriving; descending into a place; rising above it",
      "Characters on twos (12 fps); performance beats (blinks, eye openings, lip flaps, gestures) on threes (8 fps). Camera, light sweeps, flares and rain on ones (24 fps); a stepped camera judders."
    ],
    "svgCraftingRules": [
      "Fill, then a hard shadow crescent, then a hard highlight crescent, then the coloured outline.",
      "No gradients inside a cel shape (exception: one \"harmony\" painted still at a peak).",
      "Painted plates carry gradients and atmosphere; cels are flat, few-colour, saturated. Each time of day gets its own colour model, never a filter over the frame.",
      "The protagonist has one accent colour that pops in every lighting set. Line colours are dark versions of their fill."
    ],
    "antiPatterns": [
      "White cels bloom pink → bloom from the emissive canvas; weak, high-threshold bloom on colour.",
      "Neon bleeds through characters → silhouettes stamped into the emissive canvas.",
      "Black holes in highlights → clamp before S-curves.",
      "Thick rim light swallows thin shapes → 2–4 px offsets."
    ],
    "compositionChecklist": [
      "Subtitles live on the tape, composited inside the CRT pass: a semi-condensed sans (e.g. Barlow Semi Condensed 600, ~50–56 px), cream-yellow with a thick dark outline and soft shadow, ~96 px…",
      "Instruments (city pop, synth funk, anime-opening pop): saxophone or synth-brass lead, FM electric piano with a bell transient, slap bass, chorus-y 16th guitar chanks, gated-reverb snare and big…",
      "Structures: slice of life in four seasons (one place, four colour models, a small change each time); two-hander dialogue (a locked two-shot comedy that breaks into one fantasy sequence); the…",
      "In demo/: cel.js (path, cel, ribbon, flutter), pal.js (colour models), head80.js (80s head, 3 views × expressions), hands.js, bg.js (painted plates, crane plates, wet reflections), fx.js (rain…"
    ],
    "renderHint": {
      "spriteTreatment": "anime_cel",
      "shapeTreatment": "anime_cel",
      "textTreatment": "anime_cel",
      "castFloorShadow": true,
      "rimLightColor": "#ffd4a8",
      "rimLightStrength": 0.48,
      "ambientTint": "#2d1f44",
      "ambientMix": 0.1,
      "backgroundDofPx": 1.2,
      "shader": {
        "celContrast": 0.28,
        "halationStrength": 0.4,
        "anamorphicStrength": 0.24,
        "chromaPx": 0.9,
        "grainStrength": 0.09,
        "filmicStrength": 0.24,
        "vignetteStrength": 0.22,
        "halationTint": [
          1,
          0.36,
          0.49
        ]
      }
    }
  },
  "opuscar_scifi_toon": {
    "id": "opuscar_scifi_toon",
    "code": "O54",
    "name": "Sci-Fi Sitcom Toon",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "storytelling",
    "opuscarSlug": "scifi-toon",
    "opuscarNum": "54",
    "opuscarCategory": "Cartoons",
    "opuscarCategoryEs": "Caricatura y Anime",
    "nameAlt": "科幻情景喜剧卡通",
    "uses": [
      "Comedy",
      "Tech brands",
      "Social shorts"
    ],
    "demoFilmTitle": "Coffee Run",
    "demoFilmLogline": "A jaded genius opens a portal just to buy coffee and tumbles through ever-stranger universes.",
    "attribution": "Lemo-Opuscar #54 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/scifi-toon.jpg",
    "tagline": "Adult-animation sci-fi sitcom: thick boiling outlines, flat colour, a duo whose reactions don't match, a glowing portal, and one palette per world.",
    "bestFor": "Comedy, Tech brands, Social shorts · Demo: \"Coffee Run\"",
    "artPhilosophy": "Never reproduce any existing show's characters, silhouettes or colour combos (e.g. a spiky-blue-haired old man in a lab coat + a kid in a yellow shirt), names, catchphrases, burp gags, logos, or the look of any… Not a kids' cartoon (dry humour, long pauses), not anime (no sparkly eyes), not a vector explainer (lines boil).",
    "castPolicy": "story_driven",
    "castGuidance": "Elenco narrativo al servicio de la historia en clave Sci-Fi Sitcom Toon: alterna escenas con personajes integrados al medio (`characterRenderStyle: \"cartoon_bean_2d\"`) y planos de escenario/objeto sin personaje.",
    "characterRenderStyle": "cartoon_bean_2d",
    "audioProfileCode": "B6",
    "background": {
      "sourceType": "gradient",
      "color": "#1c243d",
      "gradientTop": "#273357",
      "gradientBottom": "#151c30",
      "mood": "night"
    },
    "palette": {
      "bg": "#1c243d",
      "ink": "#f4f7ff",
      "accent": "#38e8b0",
      "secondaryAccent": "#ff6b4a",
      "cardBg": "#2c385c"
    },
    "typography": {
      "headingFont": "Outfit",
      "subtitleFont": "Nunito",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#38e8b0",
      "accentWordColor": "#ff6b4a",
      "strokeColor": "#0b0c10",
      "strokeWidth": 5,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "portal_vortex",
    "directionGuideFile": "opuscar/scifi-toon.md",
    "creativeRules": [
      "Never reproduce any existing show's characters, silhouettes or colour combos (e.g. a spiky-blue-haired old man in a lab coat + a kid in a yellow shirt), names, catchphrases, burp gags, logos, or the look of any…",
      "Invent your own cast, props and portal device. Never write the source show's name in the film or docs; one line \"inspired by adult-swim-era sci-fi sitcom cartoons\" is enough.",
      "Medium two-shot: the relationship; who reacts how — dialogue; a standoff; a deal",
      "Characters on twos (12 fps): poses, mouths, blinks, walk cycles and boil step at 12 fps. Camera moves, portal swirl, flying props and wipes on ones (24 fps)."
    ],
    "svgCraftingRules": [
      "Line: near-black (a slightly purple black reads best), ~7 px for characters and props, 4–6 px for background detail, round joins. Line width is constant in screen space: close-ups are \"redrawn\" at the same weight…",
      "Line boil: resample every outline in screen space (~7 px steps) and displace along the normal with low-frequency noise, amplitude ~1.7 px; cycle 3 boil drawings at 12 fps. Everything boils, including held poses…",
      "One palette per world, 3–5 colours, maximally different from the previous world in hue and value, so the audience reads \"we jumped\" from colour alone.",
      "Line colour and eye white never change between worlds; everything else may."
    ],
    "antiPatterns": [
      "TTS reads hyphen stutters as words: write syllables (\"buh, buh-broken\"); respell words it mangles; pick names that survive a low voice.",
      "Whisper mis-hears very short clips unless padded with ~0.6 s of silence.",
      "A real interruption: generate the interrupted line longer than needed and truncate the audio where the other voice cuts in.",
      "A springy overshoot swallows the actors: gentle back-ease."
    ],
    "compositionChecklist": [
      "Subtitles: bottom centre, a rounded heavy sans (Baloo 2 ExtraBold ~50 px), white with a ~11 px black outline, so they look like the cartoon's own captions, with a small speaker pill in the…",
      "Synthesized score, no samples needed. A theremin-like lead (sine + a little 2nd/3rd harmonic, legato portamento ~70 ms, vibrato fading in ~150 ms after each onset, spring reverb) over analog…",
      "Structures: one world, many clocks (the duo stays home and a device skips them through times of day, each time worse); the job interview (a panel interviews candidates from other worlds, each a…",
      "In demo/: toon.js (vector engine: matrix stack, screen-space boil, constant line width, flat shading), chars.js (parametric eyes, mouths, hands, noodle limbs), worlds.js (one function per…"
    ],
    "renderHint": {
      "spriteTreatment": "anime_cel",
      "shapeTreatment": "comic_ink",
      "textTreatment": "comic_pop",
      "castFloorShadow": true,
      "rimLightColor": "#38e8b0",
      "rimLightStrength": 0.3,
      "shader": {
        "celContrast": 0.22,
        "halationStrength": 0.22,
        "vignetteStrength": 0.12,
        "halationTint": [
          0.22,
          0.91,
          0.69
        ]
      }
    }
  },
  "opuscar_midcentury_toon": {
    "id": "opuscar_midcentury_toon",
    "code": "O55",
    "name": "Mid-century Cartoon",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "storytelling",
    "opuscarSlug": "midcentury-toon",
    "opuscarNum": "55",
    "opuscarCategory": "Cartoons",
    "opuscarCategoryEs": "Caricatura y Anime",
    "nameAlt": "50s 扁平卡通",
    "uses": [
      "Set-up guides",
      "Help centres",
      "How-to"
    ],
    "demoFilmTitle": "Meet Pip",
    "demoFilmLogline": "A robot vacuum set up in three steps, told like a 1950s classroom film.",
    "attribution": "Lemo-Opuscar #55 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/midcentury-toon.jpg",
    "tagline": "1950s flat colour and limited animation for \"follow along\" films: colour printed a few pixels off its broken ink line, bodies that hold still while hands do the work, abstract…",
    "bestFor": "Set-up guides, Help centres, How-to · Demo: \"Meet Pip\"",
    "artPhilosophy": "Flat, printed-looking colour with a thin, breathing ink line that never quite closes. Not the 1930s rubber-hose cartoon (no black-and-white, no bouncing world, no hot jazz). Not a whiteboard explainer: it shows how to do, not why. The pictures are printed, not written on.",
    "castPolicy": "story_driven",
    "castGuidance": "Elenco narrativo al servicio de la historia en clave Mid-century Cartoon: alterna escenas con personajes integrados al medio (`characterRenderStyle: \"kurzgesagt\"`) y planos de escenario/objeto sin personaje.",
    "characterRenderStyle": "kurzgesagt",
    "audioProfileCode": "B2",
    "background": {
      "sourceType": "gradient",
      "color": "#f3e9d4",
      "gradientTop": "#f7efe0",
      "gradientBottom": "#e2d2b2",
      "mood": "gold"
    },
    "palette": {
      "bg": "#f3e9d4",
      "ink": "#231e1b",
      "accent": "#d95d39",
      "secondaryAccent": "#3c8d89",
      "cardBg": "#e5d7b8"
    },
    "typography": {
      "headingFont": "Righteous",
      "subtitleFont": "Nunito",
      "subtitleColor": "#231e1b",
      "activeWordColor": "#d95d39",
      "accentWordColor": "#3c8d89",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#231e1b"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "slide_left",
    "directionGuideFile": "opuscar/midcentury-toon.md",
    "creativeRules": [
      "Flat, printed-looking colour with a thin, breathing ink line that never quite closes.",
      "Every fill is a separate \"cel\" printed a few px off its line, re-rolled on twos, so the picture shimmers like hand-registered paint while the camera glides.",
      "Slow push (a few %): Collecting the eye — a product on its stage; a result settling",
      "On twos: poses, hand shapes and the cel jitter change at 12 fps. The camera, iris wipes, arrows, plan routes and rays move at 24 fps."
    ],
    "svgCraftingRules": [
      "Off-register cels: fill drawn with a small offset (a few px, down-right) from its line; the offset jitters ±1–2 px on twos. Keep it on everything, text included; switch it off only for a crisp diagram.",
      "Line: 3–5 px ink ribbons with ±40 % width breathing and 12–25 % breaks. Characters ~4 px, props 3–4.5 px, walls in plans thicker and broken. Hands: one outline around the union of palm and fingers, thin finger…",
      "A warm paper ground, a warm near-black ink, soft atomic-age complements. Nothing pure or neon.",
      "One ground colour per scene: a lighter tint for walls, a darker shade for floors. Never place the product on its own colour, never the presenter on their own accent."
    ],
    "antiPatterns": [
      "A route that ignores obstacles → follow the product's real rules; flow streamlines bend around obstacles and never cross. Lay it one region per beat, not all at once.",
      "A separate nose wedge looks glued on → one open spline from the bridge round the skull, closed at the nose tip.",
      "Thin arms read as sticks from the neck → shoulders at the torso corners, sleeves as a thick ink ribbon with a colour ribbon on top.",
      "Fat-blob fingers turn the hand into a cloud → stroke every part first, fill second (one union outline), slender fingers with separation lines."
    ],
    "compositionChecklist": [
      "Roles: a 1950s script for a kicker (Oleo Script Bold); a slab serif (Alfa Slab One) for titles, numerals and headers, in ink over an offset colour plate; a geometric sans (Jost 500/600) for…",
      "Music: an original West-Coast cool-jazz combo: flute or muted trumpet, vibraphone (chords, arpeggios, glissandi, tremolo), pizzicato walking bass, brushes (sticks on the ride for energy)…",
      "Structures: a rules card with no product, one held figure and a medallion per rule; a recipe on a tabletop, seen from the side, ending in a top view; a do / don't split, each rule shown twice…",
      "demo/engine/toon.js (the style: setClock, shape for any shape in the style, ink ribbons, plane, two-plate text, fit, the manual arrow, ornaments, the global register REG), demo/engine/chars.js…"
    ],
    "renderHint": {
      "spriteTreatment": "handdrawn",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "paperStrength": 0.28,
        "grainStrength": 0.06,
        "boilStrength": 0.14,
        "celContrast": 0.14,
        "vignetteStrength": 0.12
      }
    }
  },
  "opuscar_comic_history": {
    "id": "opuscar_comic_history",
    "code": "O56",
    "name": "Comic History Cartoon",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "storytelling",
    "opuscarSlug": "comic-history",
    "opuscarNum": "56",
    "opuscarCategory": "Cartoons",
    "opuscarCategoryEs": "Caricatura y Anime",
    "nameAlt": "搞笑历史卡通",
    "uses": [
      "Territorial changes in history",
      "Light explainers on geopolitics",
      "Market share and turf-war stories"
    ],
    "demoFilmTitle": "One Piece of Paper",
    "demoFilmLogline": "Alsace-Lorraine changed hands four times between 1871 and 1945: each time someone tore off the paper and pasted a new piece, and the woman living on it never moved.",
    "requiresImageGen": true,
    "attribution": "Lemo-Opuscar #56 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND LicenseRef-PublicDomain",
    "coverImage": "./style-covers/opuscar/comic-history.jpg",
    "tagline": "Countries are paper puppets joined with brass split pins, standing on a map printed on paper; whoever takes a piece of land cuts a scrap of paper and slaps it onto the map. The…",
    "bestFor": "Territorial changes in history, Light explainers on geopolitics, Market share and turf-war stories · Demo: \"One Piece of Paper\"",
    "artPhilosophy": "Every change of territory is a paper action. Land changes hands by being cut, slapped down, torn off, pressed flat, peeled at a corner, or covered with another layer. A country is never simply recoloured. Not Paper Pop-up Book (no folds that stand up from a spread), not Isometric Infographic or Data Storytelling (no charts, no clean vector map), not Shadow…",
    "castPolicy": "story_driven",
    "castGuidance": "Elenco narrativo al servicio de la historia en clave Comic History Cartoon: alterna escenas con personajes integrados al medio (`characterRenderStyle: \"historical_cartoon\"`) y planos de escenario/objeto sin personaje.",
    "characterRenderStyle": "historical_cartoon",
    "audioProfileCode": "B8",
    "background": {
      "sourceType": "gradient",
      "color": "#f1e8d2",
      "gradientTop": "#f5eee0",
      "gradientBottom": "#dfd1b0",
      "mood": "gold"
    },
    "palette": {
      "bg": "#f1e8d2",
      "ink": "#2b2219",
      "accent": "#c8463a",
      "secondaryAccent": "#6e93d6",
      "cardBg": "#e3d6b8"
    },
    "typography": {
      "headingFont": "Bangers",
      "subtitleFont": "Nunito",
      "subtitleColor": "#2b2219",
      "activeWordColor": "#c8463a",
      "accentWordColor": "#6e93d6",
      "strokeColor": "#ffffff",
      "strokeWidth": 5,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#2b2219"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "whip_left",
    "directionGuideFile": "opuscar/comic-history.md",
    "creativeRules": [
      "Every change of territory is a paper action. Land changes hands by being cut, slapped down, torn off, pressed flat, peeled at a corner, or covered with another layer. A country is never simply recoloured.",
      "The map is printed matter. An old engraved map on paper (coast ripples, graticule, ink borders, flat printed fills, small-caps names), not a map standing in a room and not a vector infographic.",
      "Inside a panel the camera stays on the paper; when a panel is pushed up it fills the frame exactly (1:1). A narrow panel parks at one side of frame with the panel just played still visible beside it, never centred…",
      "Puppets on twos (12 poses a second); camera and shadows move every frame."
    ],
    "svgCraftingRules": [
      "Printed map (rule): equirectangular projection with longitude compressed by cos(centre latitude); about six engraved ripple lines outside each coast; dashed graticule; thin ink borders; flat fills with a lighter…",
      "Borders: Natural Earth for modern lines, except where China is in frame (DIRECTOR.md §13); historical borders are pieced from modern ones and hand-traced where the difference shows in frame. Name the error margin…",
      "Two protagonists, two colours, kept for the whole film (for example a printed blue and a printed grey). Neighbours are low-saturation print colours (sand, sage, brick, ochre) and never compete.",
      "A new patch is one step away from the printed colour of its owner (lighter or deeper), so it reads as another piece of paper laid on the print."
    ],
    "antiPatterns": [
      "Recolouring a country without a paper action: the style disappears.",
      "A new patch in exactly the printed colour of its owner: once it moves it reads as a white outline only.",
      "Outlines, glows or drop shadows on type; old-style figures in years; system fonts.",
      "Two speech bubbles on screen at once, bubbles over place names, tails pointing at hats instead of mouths."
    ],
    "compositionChecklist": [
      "Place names: an engraved small-caps serif (e.g. IM FELL English SC), tracked out, pure ink. No outline, glow or shadow.",
      "Accents per side: each country gets one instrument family (e.g. tuba and trombone oom-pah, accordion), so the audience hears who is winning. Xylophone steps for hops and snips, a music-box…",
      "Three structures: one piece of land changing hands several times, each change a different paper action; two sides trading blows across one map, panel by panel, until a third party arrives; one…",
      "The part sheets come from an image generator, one set per film, and the user provides it: their Codex CLI through core/image/gen_image.py (--check first), or another image API or app, where…"
    ],
    "renderHint": {
      "spriteTreatment": "handdrawn",
      "shapeTreatment": "comic_ink",
      "textTreatment": "comic_pop",
      "applyPostFxToHudAndSubtitles": true,
      "castFloorShadow": true,
      "shader": {
        "paperStrength": 0.26,
        "halftoneStrength": 0.18,
        "celContrast": 0.2,
        "vignetteStrength": 0.14
      }
    }
  },
  "opuscar_manga_panels": {
    "id": "opuscar_manga_panels",
    "code": "O57",
    "name": "Manga Panels",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "storytelling",
    "opuscarSlug": "manga-panels",
    "opuscarNum": "57",
    "opuscarCategory": "Cartoons",
    "opuscarCategoryEs": "Caricatura y Anime",
    "nameAlt": "黑白漫画分格",
    "uses": [
      "Music videos",
      "Product launches",
      "Anime openings"
    ],
    "demoFilmTitle": "KOMA ONE: Thirty Frames a Second",
    "demoFilmLogline": "A street photographer chases a running light to the moment the pigeons rise; her pocket camera splits that second into thirty panels.",
    "requiresImageGen": true,
    "attribution": "Lemo-Opuscar #57 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/manga-panels.jpg",
    "tagline": "A black-and-white Japanese manga page that moves: G-pen ink, screentone dots, one spot colour, panels that open on the beat, sound effects slammed in letter by letter, and a…",
    "bestFor": "Music videos, Product launches, Anime openings · Demo: \"KOMA ONE: Thirty Frames a Second\"",
    "artPhilosophy": "Only ink and paper. Every grey is a pattern of black dots or lines (screentone), never a continuous grey or a gradient. The panel is the unit of time. A new panel inking in is the cut; panels open in reading order (right → left, top → bottom) on the beat.",
    "castPolicy": "story_driven",
    "castGuidance": "Elenco narrativo al servicio de la historia en clave Manga Panels: alterna escenas con personajes integrados al medio (`characterRenderStyle: \"anime_cel\"`) y planos de escenario/objeto sin personaje.",
    "characterRenderStyle": "anime_cel",
    "audioProfileCode": "B6",
    "background": {
      "sourceType": "gradient",
      "color": "#f3f0e8",
      "gradientTop": "#f7f5ef",
      "gradientBottom": "#e5e0d5",
      "mood": "day"
    },
    "palette": {
      "bg": "#f3f0e8",
      "ink": "#121212",
      "accent": "#f03c1e",
      "secondaryAccent": "#525252",
      "cardBg": "#e5e0d5"
    },
    "typography": {
      "headingFont": "Anton",
      "subtitleFont": "Oswald",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#f03c1e",
      "accentWordColor": "#525252",
      "strokeColor": "#0b0c10",
      "strokeWidth": 4,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#121212"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "cut",
    "directionGuideFile": "opuscar/manga-panels.md",
    "creativeRules": [
      "Only ink and paper. Every grey is a pattern of black dots or lines (screentone), never a continuous grey or a gradient.",
      "The panel is the unit of time. A new panel inking in is the cut; panels open in reading order (right → left, top → bottom) on the beat.",
      "Pan along the reading direction across a page wider than the frame: following, chasing — a run; a queue; a process",
      "Panel ink-in: 0.1 s wipe in the reading direction, content slammed 40–110 px from that direction and settled in 0.22 s."
    ],
    "svgCraftingRules": [
      "Paper #F3F0E8 (warm, never pure white), ink #121212. A 512 px grey-noise grain multiplied at 10 % over every frame.",
      "Ink line: G-pen look — crisp lines that taper at both ends, thick contours, thin interior detail, solid spot blacks in hair and deep shadow, fine parallel hatching for form. Generated art is drawn this way (see…",
      "The spot colour belongs to one subject and the graphics that speak for it (for example: a product's shell and the tags that point at it, a character's scarf, the key object of the story, a brand underline).…",
      "Light is drawn by removing tone (white-out wedges, white stars with an ink edge), never by adding grey."
    ],
    "antiPatterns": [
      "Grey creeping in (alpha over tone, smooth gradients, a toned image drawn semi-transparent) → every grey must be dots or lines; fade by wiping, not by alpha.",
      "Dots turning into mush when an image is shown small → screen at display size; keep a coarse small copy.",
      "Spot colour spreading to clothes, lettering or effects → one subject only.",
      "Lettering inner counters filling with ink → paper stroke ≥ 0.27 × size, ink stroke only slightly wider (0.34)."
    ],
    "compositionChecklist": [
      "Sound effects (katakana, Dela Gothic One): per letter — 1.6–1.9× → 1× slam with overshoot, 0.03–0.09 s stagger, ±10° random rotation, small offsets, three layers (wide ink stroke ×0.34, paper…",
      "Score (default for a music-led film; a story with narration can use a quieter cue under the voice): anime-opening rock (distorted power chords, melodic bass, tight drums, a bright lead or…",
      "Structures: a four-panel gag strip (起承転結, four panels, the punchline breaks the frame); a battle page (speed lines and impact frames only, one spread at the climax); a how-to manual in panels…",
      "In demo/: kit.js (panel, tone, lineTone, focus, speed, rings, star, sfx, narration, shout, balloon, afBox, halo, put, cover, cam, flash, text registry for readcheck), film.js (sections)…"
    ],
    "renderHint": {
      "spriteTreatment": "anime_cel",
      "shapeTreatment": "comic_ink",
      "textTreatment": "comic_pop",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "halftoneStrength": 0.36,
        "inkEdgeStrength": 0.34,
        "celContrast": 0.38,
        "paperStrength": 0.18,
        "vignetteStrength": 0.1
      }
    }
  },
  "opuscar_pixel_rpg": {
    "id": "opuscar_pixel_rpg",
    "code": "O58",
    "name": "16-bit Pixel RPG",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "stylized",
    "opuscarSlug": "pixel-rpg",
    "opuscarNum": "58",
    "opuscarCategory": "Games",
    "opuscarCategoryEs": "Videojuegos",
    "nameAlt": "16-bit 像素 RPG",
    "uses": [
      "Game trailers",
      "Recaps",
      "Nostalgia"
    ],
    "demoFilmTitle": "The Last Save Point",
    "demoFilmLogline": "At the final boss door a hero saves the game, and the save screen replays the whole journey.",
    "attribution": "Lemo-Opuscar #58 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/pixel-rpg.jpg",
    "tagline": "A short film that looks, sounds and behaves like a mid-90s console role-playing game: 320×180 pixels, a limited indexed palette, text boxes that type, menus, save files, chip…",
    "bestFor": "Game trailers, Recaps, Nostalgia · Demo: \"The Last Save Point\"",
    "artPhilosophy": "320×180 native pixels, scaled ×6 nearest-neighbour to 1080p; everything, text included, lives in the framebuffer. Not 2.5D Pixel Art (no depth of field, bloom or real-time light), not CRT nostalgia (no scanlines, no grain), not a parody.",
    "castPolicy": "story_driven",
    "castGuidance": "Elenco narrativo al servicio de la historia en clave 16-bit Pixel RPG: alterna escenas con personajes integrados al medio (`characterRenderStyle: \"pixel_theater\"`) y planos de escenario/objeto sin personaje.",
    "characterRenderStyle": "pixel_theater",
    "audioProfileCode": "B7",
    "background": {
      "sourceType": "gradient",
      "color": "#161b33",
      "gradientTop": "#222b52",
      "gradientBottom": "#111529",
      "mood": "night"
    },
    "palette": {
      "bg": "#161b33",
      "ink": "#f4f1e6",
      "accent": "#ffd447",
      "secondaryAccent": "#42c6a6",
      "cardBg": "#242c52"
    },
    "typography": {
      "headingFont": "Press Start 2P",
      "subtitleFont": "Silkscreen",
      "subtitleColor": "#f8fafc",
      "activeWordColor": "#ffd447",
      "accentWordColor": "#42c6a6",
      "strokeColor": "#0b0c10",
      "strokeWidth": 3,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "pixel_art",
    "defaultTransition": "pixelate",
    "directionGuideFile": "opuscar/pixel-rpg.md",
    "creativeRules": [
      "320×180 native pixels, scaled ×6 nearest-neighbour to 1080p; everything, text included, lives in the framebuffer.",
      "A limited, indexed palette; gradients are ordered dither, never blends.",
      "Side-scroll with parallax layers: journey; loneliness; progress — a commute; a quest; a timeline",
      "Output 24 fps. Sprites step at 8 fps (walk) to 12 fps (flames, blinks); camera and parallax move on ones at integer pixels."
    ],
    "svgCraftingRules": [
      "Indexed framebuffer (Uint8Array of palette indices) presented through a lookup table (index → RGB), so a whole palette can change in one frame. Camera moves are integer pixels; each parallax layer rounds its own…",
      "Master palette of ~32 colours (a free palette such as ENDESGA-32), plus protected duplicates of a few indices that no palette effect touches.",
      "Palette = feeling. Colour depth, fades and swaps are story tools; change the whole palette by table, never by alpha.",
      "Colour depth can stand for time: older = fewer colours, lower resolution."
    ],
    "antiPatterns": [
      "Rank-based palette mapping crushes a scene to black → map by luminance with a gamma.",
      "Reduced subsets without warm hues turn a sunset solid red → keep warm hues.",
      "An 8-bit set without dark green or brown turns night grass blue; generic brightening near fire turns grass neon → warm remap.",
      "Post-quantising a full-colour scene to 4 shades is mud → draw low eras natively with known indices at half resolution."
    ],
    "compositionChecklist": [
      "The dialog box is the subtitle, drawn in the framebuffer at the bottom quarter: a layered rounded border (ink / white / silver), a dithered dark-blue fill, a 32×32 portrait on the left, an…",
      "Chiptune voices: pulse waves at 12.5/25/50 % duty, 4-bit triangle bass, LFSR noise drums, wavetable leads, SNES-style echo (a few taps ~180–370 ms, feedback ~0.4, low-pass in the loop).…",
      "Structures: an overworld tour (a top-down map; each town a chapter entered by a door transition); a shop and an inventory (the story told entirely through items bought, used and sold); a…",
      "In demo/: px.js (indexed framebuffer, palettes and LUTs for every colour depth, Bayer dither, mosaic), font.js (variable-width pixel font), ui.js (windows, dialog, menus, file list, status…"
    ],
    "renderHint": {
      "spriteTreatment": "pixel",
      "shapeTreatment": "pixel",
      "textTreatment": "pixel_crisp",
      "forceNearestSampling": true,
      "applyPostFxToHudAndSubtitles": true,
      "pixelSnapVirtualHeight": 270,
      "shader": {
        "pixelateOn": 1,
        "virtualHeight": 270,
        "colorLevels": 24,
        "ditherStrength": 0.22,
        "vignetteStrength": 0.18
      }
    }
  },
  "opuscar_hd_2d": {
    "id": "opuscar_hd_2d",
    "code": "O59",
    "name": "2.5D Pixel Art",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "stylized",
    "opuscarSlug": "hd-2d",
    "opuscarNum": "59",
    "opuscarCategory": "Games",
    "opuscarCategoryEs": "Videojuegos",
    "nameAlt": "2.5D 像素",
    "aka": [
      "HD-2D"
    ],
    "uses": [
      "Game trailers",
      "Fantasy",
      "Story films"
    ],
    "demoFilmTitle": "The Lampbearer",
    "demoFilmLogline": "The lighthouse goes dark; a girl carries the last flame through a night forest and up the storm cliffs.",
    "attribution": "Lemo-Opuscar #59 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/hd-2d.jpg",
    "tagline": "Hand-made pixel sprites standing like paper cut-outs inside a lit, fogged, fully 3D diorama, shot from a high three-quarter angle through a tilt-shift lens: a toy world where…",
    "bestFor": "Game trailers, Fantasy, Story films · Demo: \"The Lampbearer\"",
    "artPhilosophy": "A 3D miniature set of boxes and cylinders wrapped in pixel-art textures, populated by flat 2D pixel sprites that receive light and cast shadows, seen from a high, far camera through a tilt-shift band so the world reads… Not a voxel game (no cubic characters), not a flat 2D pixel RPG (the set is real 3D with real light), not a tilt-shift photo of a real…",
    "castPolicy": "story_driven",
    "castGuidance": "Elenco narrativo al servicio de la historia en clave 2.5D Pixel Art: alterna escenas con personajes integrados al medio (`characterRenderStyle: \"pixel_theater\"`) y planos de escenario/objeto sin personaje.",
    "characterRenderStyle": "pixel_theater",
    "audioProfileCode": "B7",
    "background": {
      "sourceType": "gradient",
      "color": "#182136",
      "gradientTop": "#2a3f66",
      "gradientBottom": "#131929",
      "mood": "dusk"
    },
    "palette": {
      "bg": "#182136",
      "ink": "#f6ebd4",
      "accent": "#ffaa44",
      "secondaryAccent": "#5ea2d6",
      "cardBg": "#273452"
    },
    "typography": {
      "headingFont": "Cinzel",
      "subtitleFont": "Silkscreen",
      "subtitleColor": "#f8fafc",
      "activeWordColor": "#ffaa44",
      "accentWordColor": "#5ea2d6",
      "strokeColor": "#0b0c10",
      "strokeWidth": 3,
      "uppercase": false,
      "pillBackground": true,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "parallax_wipe_25d",
    "directionGuideFile": "opuscar/hd-2d.md",
    "creativeRules": [
      "A 3D miniature set of boxes and cylinders wrapped in pixel-art textures, populated by flat 2D pixel sprites that receive light and cast shadows, seen from a high, far camera through a tilt-shift band so the world…",
      "Light is the subject: practicals throw sprite shadows across the floor; shafts, fog, dust or rain hang in the air; strong bloom, heavy vignette.",
      "Very high, very far, slow push; band on one tiny subject: Preciousness, a whole place as a map — where we are; scale; a landmark",
      "Sprites step, everything else glides. Walk cycles 4 frames at 6–10 fps, idles alternate two frames at ~1–2 Hz, blinks every few seconds, pose changes are instant cuts between drawings. Camera, lights, particles…"
    ],
    "svgCraftingRules": [
      "Constant texel density: surfaces drawn per pixel on small canvases, NearestFilter, world-space UVs at one density (e.g. 24 px/m); sprites on a similar scale (a character ~30–60 px tall).",
      "Colour from ramps: 3–6 swatches picked by brightness through a narrow 4×4 Bayer dither. Sprites get a 1 px selout outline (neighbour colour darkened toward the ink).",
      "Two temperatures: one large ambient key (cold, or pale, or dusty) against small warm or saturated practicals. The practicals carry the story; the ambient carries the mood.",
      "The darkest value is a warm ink, never pure black; the brightest is the light source itself, bloomed."
    ],
    "antiPatterns": [
      "Checkerboard everywhere → the dither band is too wide (≈ .22 on sprites, ≈ .45 on textures).",
      "A light burns out the sprite that holds it → move the light ~0.45 m toward the camera; cap sprite lighting in the shader (min(outgoingLight, diffuse * 1.35 + emissive)).",
      "Lights behind a billboard don't light it (front normal only) → always the front fill.",
      "Cylinder beams facing the camera give NaN that bloom spreads into black blocks → billboard beam cards that fade toward the lens, glow sprite takes over."
    ],
    "compositionChecklist": [
      "An inscriptional capital serif (Cinzel, wide tracking) for chapter labels and titles; an old-style serif (Cormorant, Cormorant Garamond italic) for subtitles, dialogue, taglines. All OFL.",
      "Music: chamber-fantasy or cinematic colours (harp, celesta, strings, horns, low choir, timpani) or small folk instruments (lute, recorder, hand drum). Either one piece whose own arc matches the…",
      "Structures: a day-cycle map (one set, dawn to night, each hour lit by different practicals as the town's routine unfolds); a party of three (three short chapters, each character's biome and…",
      "In demo/: px.js (pixel canvas, Bayer ramps, surfaces, lit billboards, glow), kit.js (world UVs, materials, houses, props, pixel fire), fx.js (sky, pixel sea, particles, rain, beam cards…"
    ],
    "renderHint": {
      "spriteTreatment": "pixel",
      "shapeTreatment": "stylized_3d",
      "textTreatment": "pixel_crisp",
      "forceNearestSampling": true,
      "castFloorShadow": true,
      "rimLightColor": "#ffbe6b",
      "rimLightStrength": 0.56,
      "ambientTint": "#1e2e4f",
      "ambientMix": 0.1,
      "backgroundDofPx": 2,
      "parallaxStrength": 1.55,
      "shader": {
        "dofStrength": 0.34,
        "dofFocusY": 0.6,
        "halationStrength": 0.38,
        "filmicStrength": 0.36,
        "celContrast": 0.18,
        "vignetteStrength": 0.3,
        "halationTint": [
          1,
          0.67,
          0.27
        ]
      }
    }
  },
  "opuscar_microgame": {
    "id": "opuscar_microgame",
    "code": "O60",
    "name": "Microgame Frenzy",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "stylized",
    "opuscarSlug": "microgame",
    "opuscarNum": "60",
    "opuscarCategory": "Games",
    "opuscarCategoryEs": "Videojuegos",
    "nameAlt": "微游戏快闪",
    "uses": [
      "Game trailers",
      "Onboarding",
      "Social shorts"
    ],
    "demoFilmTitle": "Five-Second Astronaut",
    "demoFilmLogline": "A clumsy cadet survives a five-second boot camp, faster and faster, until the boss: landing home.",
    "attribution": "Lemo-Opuscar #60 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/microgame.jpg",
    "tagline": "A rapid-fire party-game film: one command word, a few seconds, one action. Every microgame is drawn in a completely different art style, and the film keeps getting faster. Genre…",
    "bestFor": "Game trailers, Onboarding, Social shorts · Demo: \"Five-Second Astronaut\"",
    "artPhilosophy": "A microgame = a shouted command word + 2.5–4 s + one action + one result (success, or a funny failure). Not Rhythm Game Show (one art style, rounds of bars, call-and-response), not a style sampler reel (every game has stakes; lives connect them), not a montage (each game has a rule grasped in under a second).",
    "castPolicy": "story_driven",
    "castGuidance": "Elenco narrativo al servicio de la historia en clave Microgame Frenzy: alterna escenas con personajes integrados al medio (`characterRenderStyle: \"cartoon_bean_2d\"`) y planos de escenario/objeto sin personaje.",
    "characterRenderStyle": "cartoon_bean_2d",
    "audioProfileCode": "B6",
    "background": {
      "sourceType": "gradient",
      "color": "#2a0f5c",
      "gradientTop": "#3d1682",
      "gradientBottom": "#1e0a42",
      "mood": "night"
    },
    "palette": {
      "bg": "#2a0f5c",
      "ink": "#fff8ec",
      "accent": "#ff2e88",
      "secondaryAccent": "#ffc928",
      "cardBg": "#3e1982"
    },
    "typography": {
      "headingFont": "Rubik Mono One",
      "subtitleFont": "ArchivoBlack",
      "subtitleColor": "#f8fafc",
      "activeWordColor": "#ff2e88",
      "accentWordColor": "#ffc928",
      "strokeColor": "#0b0c10",
      "strokeWidth": 5,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "snap_zoom",
    "directionGuideFile": "opuscar/microgame.md",
    "creativeRules": [
      "A microgame = a shouted command word + 2.5–4 s + one action + one result (success, or a funny failure).",
      "Each microgame uses a different visual medium (crayon, ink wash, terminal, risograph, pixel, blueprint, Swiss type, clay, cut paper, woodcut…). The jolt of each switch is both the joke and the beat.",
      "Start inside a game, command already slamming: the rules explain themselves — throwing the viewer in",
      "The frame rate is part of the ladder: characters step on twos or at 8 fps early, faster later, on ones at the climax. Camera moves, transitions and the timer spark always run on ones."
    ],
    "svgCraftingRules": [
      "Home stage: flat toon, thick near-black outline (~7 px), flat fills, one hard-edged shadow (fill in the shade colour, clip to the shape, refill shifted up-left). Fixed furniture: a frame-within-the-frame where…",
      "Each medium is a simplified re-drawing, 100–200 lines of code, built around one channel trick that makes it read at a glance:",
      "The home stage owns a saturated party palette: a deep ground behind a rotating sunburst, two or three loud accents, plus a fixed success colour and a fixed fail colour used by stamps and the lives board only.",
      "Each medium brings its own palette from its tradition (wax colours, one-ink-plus-vermilion, amber phosphor, three riso plates, a limited pixel palette, white-on-blue, black-white-red). Never tint a medium with the…"
    ],
    "antiPatterns": [
      "A luminance-ramp ASCII figure is mush → hand-authored glyph art with structural glyphs, an inverse glyph for the accent.",
      "Ink shapes read as smoke unless their silhouette is designed (a short round blot phase, then a clear structure with seams and light edges).",
      "A failure at high tempo goes unread → make the action overshoot and hit something, or give it an instant replay.",
      "Alpha-coverage media show the background through gaps → a full-pressure base where it must be solid."
    ],
    "compositionChecklist": [
      "The command word is the subtitle: a heavy display face (e.g. Titan One), white with a thick ink outline, a coloured drop and a burst behind it, skewed a few degrees. It slams in over ~3 frames…",
      "Music first: a tempo grid and a cue table before any animation; every picture hit lands on a listed cue.",
      "Structures: two players, alternating (each game is played by one of two rivals; the lives board is a tug-of-war); one day, hour by hour (each game is an hour, the speed-ups are the morning rush…",
      "demo/timeline.js (tempo grid and segments, the single source of truth), demo/toon.js + demo/stage.js + demo/hud.js (home look, stage, timer, command word, stamps, lives, subtitle cards; call…"
    ],
    "renderHint": {
      "spriteTreatment": "anime_cel",
      "shapeTreatment": "comic_ink",
      "textTreatment": "comic_pop",
      "shader": {
        "celContrast": 0.3,
        "boilStrength": 0.22,
        "halationStrength": 0.18,
        "vignetteStrength": 0.1,
        "halationTint": [
          1,
          0.18,
          0.53
        ]
      }
    }
  },
  "opuscar_game_show": {
    "id": "opuscar_game_show",
    "code": "O61",
    "name": "Rhythm Game Show",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "stylized",
    "opuscarSlug": "game-show",
    "opuscarNum": "61",
    "opuscarCategory": "Games",
    "opuscarCategoryEs": "Videojuegos",
    "nameAlt": "节奏综艺",
    "aka": [
      "Game Show Flat",
      "综艺节奏扁平"
    ],
    "uses": [
      "Tech timelines",
      "Year in review",
      "Variety shows"
    ],
    "demoFilmTitle": "Rhythm of AI, 1997 → 2026",
    "demoFilmLogline": "The history of AI as a rhythm game: models take the stage on the beat, and a report card closes the show.",
    "attribution": "Lemo-Opuscar #61 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/game-show.jpg",
    "tagline": "A rhythm-game variety show in flat vector: toy-like mascots with thick ink outlines on candy-coloured stripes and sunbursts, every hit landing on a fixed tempo grid…",
    "bestFor": "Tech timelines, Year in review, Variety shows · Demo: \"Rhythm of AI, 1997 → 2026\"",
    "artPhilosophy": "Everything is on the grid. One fixed, fast tempo. Every pop, drop, stamp, typed character and camera punch sits at a (bar, beat) and is also a sound event; the score is generated from the picture's own timeline, so… Not a microgame frenzy (no timer or one-verb command per 3 s game, no change of art style per round), not a mid-century cartoon (no textured…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Rhythm Game Show (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "kurzgesagt",
    "audioProfileCode": "B6",
    "background": {
      "sourceType": "gradient",
      "color": "#faf2e1",
      "gradientTop": "#fff6e4",
      "gradientBottom": "#f2dfc0",
      "mood": "gold"
    },
    "palette": {
      "bg": "#faf2e1",
      "ink": "#1a171c",
      "accent": "#ff5e3a",
      "secondaryAccent": "#2684ff",
      "cardBg": "#f0e3c6"
    },
    "typography": {
      "headingFont": "Rubik Mono One",
      "subtitleFont": "Montserrat",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#ff5e3a",
      "accentWordColor": "#2684ff",
      "strokeColor": "#0b0c10",
      "strokeWidth": 4,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#1a171c"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "card_flip_3d",
    "directionGuideFile": "opuscar/game-show.md",
    "creativeRules": [
      "Everything is on the grid. One fixed, fast tempo. Every pop, drop, stamp, typed character and camera punch sits at a (bar, beat) and is also a sound event; the score is generated from the picture's own timeline…",
      "One drawing kit, many sets. Flat fills, one heavy ink outline, round caps, hard offset shadows; each round gets a new saturated background colour and pattern.",
      "Beat punch (zoom 0.8–5 % around centre, decays in ~0.16 s): the hit, felt in the frame — any accent; a slam; a count-in",
      "Idle = hop on the beat: a parabola per beat (8–30 px); neighbours hop on the off-beat so a crowd ripples."
    ],
    "svgCraftingRules": [
      "Vector only, SVG or canvas paths at 1920×1080: flat fills, one outline colour (near-black), 8 px outlines on characters and props, 5–7 px on small parts, round joins and caps.",
      "No gradients, no blur, no texture, no soft shadow. Depth is a hard offset shadow: the same shape in outline colour shifted ~10 px (stickers, banners) to ~14 px (cards), then the coloured shape on top.",
      "Ink + paper + candy. Near-black ink, white, and a warm cream for cards and paper props; around eight saturated candy hues (yellow, orange, red, pink, green, lime, sky, blue) plus two or three deep hues with darker…",
      "One set = one hue. The background, its pattern and the round card share a hue; the card changes colour to match the set it introduces. Neighbouring rounds never share a hue."
    ],
    "antiPatterns": [
      "Stateful updates break parallel renders: a worker starting cold shows the initial state. Recompute every pose from t; compare single stills with a sequential render.",
      "Cue lists drift when cut flashes, jingles and arrangement are separate hand lists: derive them from one table.",
      "Fixed-length audio buffers cut the tail: size them from the duration.",
      "Text measured before fonts load overflows plates: load fonts, then build."
    ],
    "compositionChecklist": [
      "Display: a heavy rounded sans for Latin and numbers (e.g. Fredoka 700); a black-weight sans for CJK (e.g. Noto Sans SC 900); a hand-lettered face only for handwritten props (e.g. ZCOOL KuaiLe).",
      "All synthesized from the picture's events: a sine kick with soft saturation, band-passed noise snare and clap, hats, slap bass, detuned-saw brass stabs with a closing filter, square lead with…",
      "Structures: a tournament bracket (two contestants per round, the winner advances, the final is a split stage); one long round that keeps escalating its single pattern from quarters to…",
      "demo/frame_head.html (SVG helpers: el, txt, tf, op, easing E, per-glyph chars/charsPop, measure), demo/main_v1.js (tempo grid at(bar, beat), ev() sound events, punch(), hopY/hitSq, gtext…"
    ],
    "renderHint": {
      "spriteTreatment": "kurzgesagt",
      "shapeTreatment": "comic_ink",
      "textTreatment": "comic_pop",
      "castFloorShadow": true,
      "shader": {
        "celContrast": 0.22,
        "halationStrength": 0.16,
        "vignetteStrength": 0.08,
        "halationTint": [
          1,
          0.37,
          0.23
        ]
      }
    }
  },
  "opuscar_ascii_crt": {
    "id": "opuscar_ascii_crt",
    "code": "O62",
    "name": "CRT ASCII Terminal",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "ascii-crt",
    "opuscarNum": "62",
    "opuscarCategory": "Film & Tape",
    "opuscarCategoryEs": "Cine y Cinta",
    "nameAlt": "CRT 字符终端",
    "aka": [
      "ASCII / CRT Terminal",
      "ASCII / CRT 终端"
    ],
    "uses": [
      "Developer tools",
      "Sci-fi",
      "Tech brands"
    ],
    "demoFilmTitle": "Tranquility.log",
    "demoFilmLogline": "A moon-base AI wakes after forty years to a signal from Earth, and replies by drawing “home” in characters.",
    "attribution": "Lemo-Opuscar #62 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/ascii-crt.jpg",
    "tagline": "Everything on screen is a real character on a monospace grid, lit by the phosphor of an old monochrome CRT.",
    "bestFor": "Developer tools, Sci-fi, Tech brands · Demo: \"Tranquility.log\"",
    "artPhilosophy": "A single monochrome terminal screen: P3 amber (or P1 green) phosphor glowing on dark glass, curved at the edges, with scanlines. Every image, including title, landscape, face, room and subtitles, is made of real glyphs placed on a character grid and chosen by ink density.",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (CRT ASCII Terminal): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "classic_dark",
    "audioProfileCode": "B3",
    "background": {
      "sourceType": "gradient",
      "color": "#070b08",
      "gradientTop": "#0d1710",
      "gradientBottom": "#040705",
      "mood": "night"
    },
    "palette": {
      "bg": "#070b08",
      "ink": "#d8ffe0",
      "accent": "#4dff88",
      "secondaryAccent": "#ffb347",
      "cardBg": "#101b12"
    },
    "typography": {
      "headingFont": "VT323",
      "subtitleFont": "JetBrains Mono",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#4dff88",
      "accentWordColor": "#ffb347",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "psx",
    "defaultTransition": "glitch",
    "directionGuideFile": "opuscar/ascii-crt.md",
    "creativeRules": [
      "A single monochrome terminal screen: P3 amber (or P1 green) phosphor glowing on dark glass, curved at the edges, with scanlines.",
      "Every image, including title, landscape, face, room and subtitles, is made of real glyphs placed on a character grid and chosen by ink density.",
      "Static 80-column terminal: Waiting, procedure, machine time — a countdown; a queue; a log being read",
      "Characters never move off-grid, except in a declared transformation moment. Typing, scrolling and counters jump from cell to cell. A roller flips digits discretely, fast then slowing."
    ],
    "svgCraftingRules": [
      "Font: one monospace bitmap-style font (VT323, OFL); cell 0.4 em × 0.8 em (1:2). A large prerendered glyph atlas with a stroke for beam spread, scaled with drawImage, keeps zooms continuous and sharp.",
      "Grids: column count per shot (title ~20, terminal 80, picture 200+); a push-in can go until one cell holds a sub-grid of its own.",
      "One phosphor carries everything: amber, green or white, in its own brightness ramp. No second hue for decoration.",
      "At most one soft second colour, used for one thing only (the emotional object), switched on at a single moment, on a downbeat, and never taken back casually."
    ],
    "antiPatterns": [
      "Inverse video: destination-out only changes alpha, which the upload ignores → opaque black canvas, cut letters with a black atlas.",
      "Negative not aligned to the grid drifts across hundreds of columns → map with cell width / samples exactly.",
      "Wrong cell centre: cells are 2·cw tall, so the centre is (j + .5)·2cw, not (j + 1)·cw.",
      "Every dark pixel becomes a character (-+-+ walls) → threshold, gamma ≈ 1.25, local contrast."
    ],
    "compositionChecklist": [
      "Subtitles are terminal output. A reserved LOG strip at the bottom: a dim separator, an inverse-video tag, then a prompt and the line in uppercase at ~45 px. It is typed word by word in sync…",
      "Music: an original analog-synth score, rendered in code (numpy / numba): PolyBLEP saw and square oscillators, a resonant 4-pole ladder filter with moving cutoff, filter envelopes, square-wave…",
      "Structures: a chat log (two users typing to each other across one night, timestamps as scene headers); a system manual (chapter headers, diagrams in ASCII, one page going wrong); a…",
      "In demo/: term.js (glyph atlas, grid drawing, density ramps, image → cells), art.js (procedural grayscale scenes for the negative), crt.js (monochrome phosphor CRT post, WebGL2), main.js…"
    ],
    "renderHint": {
      "spriteTreatment": "retro_tv",
      "shapeTreatment": "neon_glow",
      "textTreatment": "retro_glow",
      "forceNearestSampling": true,
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "scanlines": 0.42,
        "ntscBleed": 0.26,
        "chromaPx": 1.5,
        "halationStrength": 0.38,
        "grainStrength": 0.08,
        "vignetteStrength": 0.42,
        "halationTint": [
          0.3,
          1,
          0.53
        ]
      }
    }
  },
  "opuscar_silent_film": {
    "id": "opuscar_silent_film",
    "code": "O63",
    "name": "1920s Silent Film",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "silent-film",
    "opuscarNum": "63",
    "opuscarCategory": "Film & Tape",
    "opuscarCategoryEs": "Cine y Cinta",
    "nameAlt": "1920s 默片",
    "uses": [
      "Comedy",
      "Retro brands",
      "Silent storytelling"
    ],
    "demoFilmTitle": "The Runaway Loaf",
    "demoFilmLogline": "A baker's boy chases a runaway loaf downhill, then breaks it in half for a hungry girl.",
    "attribution": "Lemo-Opuscar #63 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/silent-film.jpg",
    "tagline": "An engraved-illustration silent film projected in a picture house: ink line and silver wash, a 4:3 print that flickers and weaves between velvet curtains, intertitles instead of…",
    "bestFor": "Comedy, Retro brands, Silent storytelling · Demo: \"The Runaway Loaf\"",
    "artPhilosophy": "A 4:3 print in a gate between theatre curtains; the sides of the 16:9 frame are the picture house. Not a noir (no hard shadows as mood, no voice-over), not a sepia photo filter on modern animation (the drawing itself is engraved and inked), not a Chaplin pastiche.",
    "castPolicy": "story_driven",
    "castGuidance": "Elenco narrativo al servicio de la historia en clave 1920s Silent Film: alterna escenas con personajes integrados al medio (`characterRenderStyle: \"editorial\"`) y planos de escenario/objeto sin personaje.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B4",
    "background": {
      "sourceType": "gradient",
      "color": "#12100d",
      "gradientTop": "#1f1b15",
      "gradientBottom": "#0b0a08",
      "mood": "noir"
    },
    "palette": {
      "bg": "#12100d",
      "ink": "#ebe3d2",
      "accent": "#c8b89a",
      "secondaryAccent": "#7c7262",
      "cardBg": "#231f19"
    },
    "typography": {
      "headingFont": "Cinzel",
      "subtitleFont": "Playfair Display",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#c8b89a",
      "accentWordColor": "#7c7262",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "noir",
    "defaultTransition": "iris",
    "directionGuideFile": "opuscar/silent-film.md",
    "creativeRules": [
      "A 4:3 print in a gate between theatre curtains; the sides of the 16:9 frame are the picture house.",
      "An ink drawing with washed greys and hatching, printed on silver stock that flickers, weaves, scratches and burns at the edges.",
      "Locked-off extreme wide: cause and effect seen whole; the wait is the joke — a mechanical gag; a crowd; an elaborate process",
      "Hand-cranked sampling: character and camera motion sampled at 16 fps (18 or more to undercrank a fast scene); flicker, weave, grain and scratches change every output frame (24 fps). That mix makes it look…"
    ],
    "svgCraftingRules": [
      "Tonal painting + Redraw. Scenes are painted in grey values only (print densities roughly: ink 0.07, dark cloth 0.15–0.3, mid wood 0.45–0.6, skin 0.8, white linen 0.9–0.95), with soft light gradients and a thin…",
      "Print pass: silver tone with a sepia amount between ~0.1 and ~0.36, print black ~0.055 and white ~0.93, S-curve, halation on highlights, uneven density, flicker, gate weave with occasional perforation jumps…",
      "Monochrome silver, tinted only by the print: colder and harsher (more damage, less sepia) when things go wrong, warmer and cleaner when the film turns tender. Tint and damage are mood controls, set per section.",
      "Values carry everything: dark clothes against pale walls, pale faces against dark interiors; check every shot as a thumbnail."
    ],
    "antiPatterns": [
      "Too much content kills a silent film: a many-step chain at small figure scale is noise in a thumbnail. One legible chain with a pause in the middle beats three busy ones.",
      "Puppet arms: apply abduction before flexion, let the shoulder rise and swing forward as the arm goes up, slim the torso's shoulder corner on the raised side, hide the arm's contour where it lies over the torso.…",
      "Pose pops: drive every figure by eased keyframe lists, never by if branches.",
      "Floating props: hold a prop between the palms at the depth between the arms; tie a rolling object's rotation to distance (angle = distance / radius)."
    ],
    "compositionChecklist": [
      "The intertitles are the subtitles; the .srt lists their text. A card holds 2.5–3.75 s (≥ max(1.8 s, reading time + 0.6 s)).",
      "The instrument is the sound design, as in a picture house: an upright piano (optionally a reed organ, theatre organ, violin or small ensemble) plays every event. Mickey-mousing vocabulary…",
      "Structures: a newsreel (a sequence of \"reports\" with headline cards and a narrator card between them); a melodrama in three reels (each reel a tint: amber, blue, rose; a villain card, a…",
      "In demo/engine/: ink.js (tonal forms, ink line, wash, hatch; drawShape() draws any path in this style), redraw.js (Redraw: tonal painting or real footage → ink drawing, WebGL2), film.js…"
    ],
    "renderHint": {
      "spriteTreatment": "vintage_1930s",
      "shapeTreatment": "handdrawn",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "noirStrength": 0.78,
        "sepiaStrength": 0.34,
        "grainStrength": 0.28,
        "boilStrength": 0.14,
        "vignetteStrength": 0.54
      }
    }
  },
  "opuscar_backrooms": {
    "id": "opuscar_backrooms",
    "code": "O64",
    "name": "Liminal Found Footage",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "backrooms",
    "opuscarNum": "64",
    "opuscarCategory": "Film & Tape",
    "opuscarCategoryEs": "Cine y Cinta",
    "nameAlt": "后室录像带",
    "aka": [
      "后室 / 新怪谈"
    ],
    "uses": [
      "Horror",
      "Mystery & ARG",
      "Game teasers"
    ],
    "demoFilmTitle": "Night Shift Orientation",
    "demoFilmLogline": "A new night-shift hire films their first night in an endless yellow office, following the rules on the wall.",
    "attribution": "Lemo-Opuscar #64 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/backrooms.jpg",
    "tagline": "Camcorder tapes recovered from empty, endless, fluorescent-lit spaces. Rules instead of monsters. Genre reference (grammar only): \"the Backrooms\" internet folklore and new-weird…",
    "bestFor": "Horror, Mystery & ARG, Game teasers · Demo: \"Night Shift Orientation\"",
    "artPhilosophy": "One first-person camcorder recording (1990s VHS, 4:3), handheld, continuous. Not a horror film (no monster close-ups, no gore, no jump scares, no score stings), not an ASCII/CRT terminal piece (the artefacts are tape and lens, not phosphor and scanlines), not a ruin (clean is part of the style).",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Liminal Found Footage): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "thriller",
    "audioProfileCode": "B4",
    "background": {
      "sourceType": "gradient",
      "color": "#3b331d",
      "gradientTop": "#6e5e32",
      "gradientBottom": "#262011",
      "mood": "noir"
    },
    "palette": {
      "bg": "#3b331d",
      "ink": "#ece5c8",
      "accent": "#d5bd66",
      "secondaryAccent": "#8ea8a2",
      "cardBg": "#544726"
    },
    "typography": {
      "headingFont": "VT323",
      "subtitleFont": "JetBrains Mono",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#d5bd66",
      "accentWordColor": "#8ea8a2",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "noir",
    "defaultTransition": "rgb_split",
    "directionGuideFile": "opuscar/backrooms.md",
    "creativeRules": [
      "One first-person camcorder recording (1990s VHS, 4:3), handheld, continuous.",
      "An empty, familiar-but-wrong interior that repeats: an office, a hotel floor, a school, a mall, a parking level, a hospital wing. Humming fluorescent light, no people.",
      "Walking POV down a corridor: routine, the endless — establishing the space; time passing",
      "One continuous handheld take. Cuts happen only where the tape breaks: power-on roll-in, tracking tear, REC off."
    ],
    "svgCraftingRules": [
      "Frame: 4:3 pillarboxed in 1920×1080. Render 3D at low resolution (e.g. 720×540) and let the VHS pass upscale; low resolution hides CG cleanliness.",
      "Space: axis-aligned partitions on a grid with random gaps and stubs, pillars, a drop ceiling of tiles with recessed light panels at regular intervals. A hand-authored route through procedurally filled space, so…",
      "One dominant sickly hue from the location's materials (mustard wallpaper, institutional green, hospital blue, beige laminate), with a darker trim and a mottled floor of the same family; ceiling and light panels…",
      "Exactly one saturated colour: a signal such as a red alarm lamp, a green emergency sign, an amber warning light. It is the only thing that blooms (drive its emissive high enough to cross the bloom threshold)."
    ],
    "antiPatterns": [
      "A fully bright scene reads as a hospital corridor → partitions with gaps; far areas fall dark.",
      "Lights leak through walls (no occlusion) → a dead zone needs every light within ~±5 m dead, and the space behind it dim.",
      "Background shows as a bright rectangle at a corridor's end → background = fog × ~0.15.",
      "Uniform fog lifts silhouettes to grey → fog follows local light."
    ],
    "compositionChecklist": [
      "Closed captions (CEA-608 style): a monospace (e.g. IBM Plex Mono 600) ~42 px, white on a solid black box per row, ≤ 32 characters, centred inside the 4:3 frame above the OSD. Untouched by tape…",
      "No score. Only what the tape would have recorded. Music exists only inside the world (hold music, a radio through walls, a tinny PA jingle), filtered and reverberant, possibly slowing with tape…",
      "Structures: two tapes (the same route filmed twice, a year apart; the second tape finds what changed); a real-estate walkthrough where every room is described cheerfully by the operator while…",
      "demo/world.js (layout, light DataTexture, custom lighting and fog shaders, props), demo/tex.js (procedural wallpaper, carpet, ceiling, panels, notices, signs), demo/vhs.js (VHS camcorder…"
    ],
    "renderHint": {
      "spriteTreatment": "retro_tv",
      "shapeTreatment": "clean",
      "textTreatment": "retro_glow",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "scanlines": 0.28,
        "ntscBleed": 0.34,
        "chromaPx": 2.1,
        "grainStrength": 0.24,
        "sepiaStrength": 0.18,
        "halationStrength": 0.24,
        "vignetteStrength": 0.48,
        "halationTint": [
          0.84,
          0.74,
          0.4
        ]
      }
    }
  },
  "opuscar_scratch_film": {
    "id": "opuscar_scratch_film",
    "code": "O65",
    "name": "Scratch Film",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "scratch-film",
    "opuscarNum": "65",
    "opuscarCategory": "Film & Tape",
    "opuscarCategoryEs": "Cine y Cinta",
    "nameAlt": "胶片直刻",
    "uses": [
      "Things that happen in the dark",
      "One mark to a whole system",
      "Small adventures told in light and shadow"
    ],
    "demoFilmTitle": "The Night Climb",
    "demoFilmLogline": "A finger-long lanternfish climbs half a kilometre in the dark, hides its shadow with its own lights, and turns out to be one of countless animals rising every night.",
    "attribution": "Lemo-Opuscar #65 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/scratch-film.jpg",
    "tagline": "Direct animation: every picture looks scratched through black emulsion with a needle and tinted with transparent dye, redrawn by hand fifteen times a second and projected. Black…",
    "bestFor": "Things that happen in the dark, One mark to a whole system, Small adventures told in light and shadow · Demo: \"The Night Climb\"",
    "artPhilosophy": "Black is the ground, light is a cut. The frame is warm black emulsion. Everything bright is a scratch (one cream colour); everything coloured is transparent dye laid in or beside the cuts. A bright area is dense… Not a chalkboard or whiteboard explainer (no flat board, no clean vector strokes), not Ink Wash (no wet tonal washes, no paper), not ASCII / CRT…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Scratch Film (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "classic_dark",
    "audioProfileCode": "B4",
    "background": {
      "sourceType": "gradient",
      "color": "#050403",
      "gradientTop": "#110e0b",
      "gradientBottom": "#040302",
      "mood": "noir"
    },
    "palette": {
      "bg": "#050403",
      "ink": "#fff4dc",
      "accent": "#ff3220",
      "secondaryAccent": "#1fb39a",
      "cardBg": "#14110e"
    },
    "typography": {
      "headingFont": "Permanent Marker",
      "subtitleFont": "Space Grotesk",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#ff3220",
      "accentWordColor": "#1fb39a",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "noir",
    "defaultTransition": "flash",
    "directionGuideFile": "opuscar/scratch-film.md",
    "creativeRules": [
      "Black is the ground, light is a cut. The frame is warm black emulsion. Everything bright is a scratch (one cream colour); everything coloured is transparent dye laid in or beside the cuts. A bright area is dense…",
      "The line boils. Each drawing is redrawn with a new hand tremble at 15 drawings a second: several near-parallel passes per line, uneven width, skips, chipped edges, an overshoot tail. Even a held frame moves.",
      "Keep the subject ≥ 1/3 of the frame; never hold a frame that is mostly empty black for more than a second without a mark being made.",
      "Everything steps on twos: 15 drawings a second at 30 fps. Each drawing reseeds the tremble."
    ],
    "svgCraftingRules": [
      "Layers. One 2D canvas per frame: a mottled emulsion plate (warm and cool blotches, a rotating set of four), the scene's marks in painter's order, then the light pass: two blurred additive copies for halation…",
      "The needle line (scratch): a Catmull-Rom path resampled in screen space, 2–3 passes offset by the tremble, width varying along the stroke, about 1 % skips, small triangular chips on heavy lines, a thin overshoot…",
      "Ground: warm black #050403 with brown and blue mottles; never grey.",
      "Light: one cream #FFF4DC for every cut. Strong light (a sun, a glow from above, the hot point) is the same cream, denser."
    ],
    "antiPatterns": [
      "Flat bright areas look digital: always hatch; stack sparse layers for gradients.",
      "Large light drawn as segments or bands reads as film frames: fade it with a mask instead.",
      "Tremble scaled with zoom shakes macros and blurs wide shots: tremble in screen pixels, width from the picture.",
      "Boiling text becomes unreadable: tremble ≤ 1 px on text, never re-letter a word per drawing."
    ],
    "compositionChecklist": [
      "Words belong to the drawing: a depth figure beside a scratched ruler, a title cut into the dark. No boxes, no outlines, no drop shadows.",
      "Hand-made instruments: struck and bowed vibraphone, glockenspiel for each new light, pizzicato double bass, log drum for a threat, brushes. Avoid generic piano and strings.",
      "Structures: one journey ending in a scale reveal; a countdown of lights; a call and response between two drawn voices; a map growing line by line.",
      "demo/js/base.js: maths, scratch, dye, hatch, glow, emulsion / dust / grain plates."
    ],
    "renderHint": {
      "spriteTreatment": "handdrawn",
      "shapeTreatment": "handdrawn",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "boilStrength": 0.42,
        "grainStrength": 0.26,
        "halationStrength": 0.28,
        "celContrast": 0.34,
        "vignetteStrength": 0.36,
        "halationTint": [
          1,
          0.2,
          0.13
        ]
      }
    }
  },
  "opuscar_double_exposure": {
    "id": "opuscar_double_exposure",
    "code": "O66",
    "name": "Double Exposure",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "editorial",
    "opuscarSlug": "double-exposure",
    "opuscarNum": "66",
    "opuscarCategory": "Film & Tape",
    "opuscarCategoryEs": "Cine y Cinta",
    "nameAlt": "双重曝光",
    "uses": [
      "Brand and city films",
      "Documentary and series openings",
      "Music video intros"
    ],
    "demoFilmTitle": "Mountains and Seas",
    "demoFilmLogline": "From the mountains to the sea as night falls: a stag, a wolf, an eagle, a salmon and a whale, each carrying its own place inside its silhouette, until the whale's harbour lands on the real shore.",
    "attribution": "Lemo-Opuscar #66 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND LicenseRef-PublicDomain AND CC0-1.0",
    "coverImage": "./style-covers/opuscar/double-exposure.jpg",
    "tagline": "A silhouette is a window. A dark animal shape from the first exposure holds a second photograph, the place that animal carries with it, while the world outside the shape is where…",
    "bestFor": "Brand and city films, Documentary and series openings, Music video intros · Demo: \"Mountains and Seas\"",
    "artPhilosophy": "Animal silhouette × landscape. The subject is a clean, recognisable animal profile (a horse, a fox, an owl in flight, a hare, a turtle); its fill is a real landscape or townscape photograph that belongs to it (its… Not Vintage Collage (no paper cut-outs, no mixed print processes), not Ukiyo-e or Paper-cut (no flat graphic fills: the fill is always a…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Double Exposure (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B4",
    "background": {
      "sourceType": "gradient",
      "color": "#141517",
      "gradientTop": "#26282e",
      "gradientBottom": "#0e0f11",
      "mood": "noir"
    },
    "palette": {
      "bg": "#141517",
      "ink": "#f2f1ee",
      "accent": "#b5b8be",
      "secondaryAccent": "#d49b6a",
      "cardBg": "#23252a"
    },
    "typography": {
      "headingFont": "Playfair Display",
      "subtitleFont": "Inter",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#b5b8be",
      "accentWordColor": "#d49b6a",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "noir",
    "defaultTransition": "dissolve",
    "directionGuideFile": "opuscar/double-exposure.md",
    "creativeRules": [
      "Animal silhouette × landscape. The subject is a clean, recognisable animal profile (a horse, a fox, an owl in flight, a hare, a turtle); its fill is a real landscape or townscape photograph that belongs to it (its…",
      "Two speeds. Whenever the camera or the animal moves, the photograph inside the silhouette moves more slowly than the outline (or follows the body, never the frame). That parallax is what makes the medium move on…",
      "Tracking with the animal, the fill slower than the outline: the window and the place sliding apart — a journey; a migration; memory against the present",
      "On ones, smooth, everything a pure function of time."
    ],
    "svgCraftingRules": [
      "Silhouette masks come from public-domain or CC0 vector silhouettes (PhyloPic is a good source for animals, but many of its images are CC BY or non-commercial: keep only those marked CC0 or Public Domain Mark)…",
      "Fills are photographs sampled in a layer that moves with the camera at a lower depth factor than the outline (e.g. 0.6–0.85 of the outline's motion), so the inside drifts more slowly. Place the most legible band…",
      "Neutral ground: black-and-white photographs and code-drawn greys, from near-black forest to paper-white sky. Sky and water are the lightest areas outside; the fill sits darker than the outside so the silhouette…",
      "One warm hue, reserved for light inside a window: lamps, lit windows, a city at night, its reflection on the water. No orange skies, no golden-hour grading, no coloured animals."
    ],
    "antiPatterns": [
      "Mush. Two busy photographs overlaid read as grey noise. Fix: one side simple (sky, water, mist), the other detailed; outside lighter than inside; rim darkening and halo.",
      "Sticker silhouettes. A hard-edged shape sliding at constant speed reads as a cut-out on a background. Fix: rim and halo, a slower fill, and a body that deforms with its locomotion.",
      "Shear instead of swimming. Offsetting the mask's sampling with a sine makes the whole body shear left and right while the photograph stays fixed. Fix: a displacement field along the body axis, sections…",
      "The averaged loaf. Interpolating two outlines gives an in-between shape that is neither animal. Fix: superimpose the two whole silhouettes (§2)."
    ],
    "compositionChecklist": [
      "Very little type. Subtitles are quiet: a serif (e.g. Noto Serif SC 600 for Chinese, Newsreader italic for English; both OFL), Chinese about 36 px over English about 28 px, one line each, on a…",
      "The shutter is the medium's sound: a click when an image develops into a shape, another when two images become one.",
      "Structures: one animal followed across four seasons, its inside changing while the outside stays; a relay of different subjects handing over through their windows; two silhouettes approaching…",
      "COMMON: camera with depth factors (Wc, W, Sc: the same world sampled at different depths gives the parallax), silUV() and sampleMask() (silhouette transform (x, y, height, angle) and the R/G/B…"
    ],
    "renderHint": {
      "spriteTreatment": "noir_thriller",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "noirStrength": 0.72,
        "filmicStrength": 0.34,
        "grainStrength": 0.16,
        "halationStrength": 0.24,
        "vignetteStrength": 0.34,
        "halationTint": [
          0.71,
          0.72,
          0.75
        ]
      }
    }
  },
  "opuscar_dark_keynote": {
    "id": "opuscar_dark_keynote",
    "code": "O67",
    "name": "Dark Tech Keynote",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "dark-keynote",
    "opuscarNum": "67",
    "opuscarCategory": "Screens & Interfaces",
    "opuscarCategoryEs": "Pantallas e Interfaces",
    "nameAlt": "暗色科技发布",
    "uses": [
      "Product launches",
      "SaaS",
      "Keynotes"
    ],
    "demoFilmTitle": "Room to Think",
    "demoFilmLogline": "Launch film for Tidy, a fictional app: one buried cursor snaps hundreds of windows back into place.",
    "attribution": "Lemo-Opuscar #67 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/dark-keynote.jpg",
    "tagline": "A software launch film where the interface itself is the star: near-black gradient, hairline grid, soft light, one brand accent, and UI that moves with snap-grid precision. Light…",
    "bestFor": "Product launches, SaaS, Keynotes · Demo: \"Room to Think\"",
    "artPhilosophy": "A keynote-grade product film for software. Not a glass product render (no physical object), not a screencast (no real OS or apps), not a hologram HUD (no scanlines), not a chart film (one number, not a chart).",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Dark Tech Keynote): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B3",
    "background": {
      "sourceType": "gradient",
      "color": "#0a0b0f",
      "gradientTop": "#141724",
      "gradientBottom": "#08090c",
      "mood": "night"
    },
    "palette": {
      "bg": "#0a0b0f",
      "ink": "#f4f6fa",
      "accent": "#b7f34a",
      "secondaryAccent": "#8b7cff",
      "cardBg": "#14161e"
    },
    "typography": {
      "headingFont": "Inter",
      "subtitleFont": "Inter",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#b7f34a",
      "accentWordColor": "#8b7cff",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "fade",
    "directionGuideFile": "opuscar/dark-keynote.md",
    "creativeRules": [
      "A keynote-grade product film for software.",
      "There is no physical product and no glass render: the protagonist is the interface (a cursor, windows, notifications, tiles, a number).",
      "Locked extreme close-up on a tiny UI element: Intimacy, one thing alive on a screen — a single action; a thought forming; a quiet status",
      "24 fps on ones, no stepping, no boil: this is precision, not craft."
    ],
    "svgCraftingRules": [
      "Stage: a near-black base with a radial lift at the upper centre, one large cool glow at single-digit opacity off-centre, a 50–55 % corner vignette. A hairline grid (white at ~3 %, every 4th line ~6 %) on a 48 px…",
      "UI kit, all original and drawn in code: rounded windows (title bar with only a small glyph and title; never traffic-light buttons, menu bars or docks), notification cards, file icons with mono filenames…",
      "A cool neutral ladder only: near-black stage, three surface steps, text in three greys (primary, secondary, label). Neutrals are slightly blue, never warm brown.",
      "One accent, saturated and luminous, with its own glow. It is reserved for what the product is or does: the protagonist element, the call to action, confirmations, the key number. If two things are accent-coloured…"
    ],
    "antiPatterns": [
      "Strip perspective of a semi-transparent canvas shows vertical seams (overlapping slices double alpha) → project the opaque surface, then light it in screen space.",
      "A hard white glint reads as a sticker reflection → soft front, glint ≤ 20 %.",
      "Nearest-slot snapping looks like a flicker, not a collapse → typed destinations, curved paths, trails.",
      "Too few elements leave holes in a grid that read as a mistake → generate by rule, then trim or pad to exactly the slot count per group."
    ],
    "compositionChecklist": [
      "OFL faces: Inter (UI, captions, headlines; variable weight), Inter Tight 600 for giant numbers (tracking around −4.5 %), JetBrains Mono for labels, filenames and status text (wide tracking in…",
      "Tuned percussion and pads: marimba, vibraphone (mallet or bowed), glockenspiel, celesta, a synth pad or drone, a low sine pulse, a shaker, plucked synth, felt piano. Clean, dry, minimal…",
      "Structures: a countdown (a release checklist ticking through its items, each a UI moment, ending on \"shipped\"); side by side (two versions of a workflow run in split screen, the old one…",
      "demo/engine.js (Canvas 2D ES module): setAccent, bg, grid, panel, litShape (any shape in this style), trail, caret, the UI kit, flyPose, lightReveal, perspective, scramble, toast, camera (2.5D)."
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "neon_glow",
      "textTreatment": "clean",
      "shader": {
        "filmicStrength": 0.18,
        "halationStrength": 0.24,
        "celContrast": 0.16,
        "vignetteStrength": 0.22,
        "halationTint": [
          0.72,
          0.95,
          0.29
        ]
      }
    }
  },
  "opuscar_hologram_hud": {
    "id": "opuscar_hologram_hud",
    "code": "O69",
    "name": "Sci-fi Hologram HUD",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "hologram-hud",
    "opuscarNum": "69",
    "opuscarCategory": "Screens & Interfaces",
    "opuscarCategoryEs": "Pantallas e Interfaces",
    "nameAlt": "科幻全息界面",
    "uses": [
      "Spec walkthroughs",
      "Launch videos",
      "Trade shows"
    ],
    "demoFilmTitle": "Volt · Spec Scan",
    "demoFilmLogline": "An e-bike is scanned into a hologram; target boxes lock onto the battery, motor and brakes.",
    "attribution": "Lemo-Opuscar #69 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/hologram-hud.jpg",
    "tagline": "An object is scanned into a glowing wireframe. Target boxes lock onto its parts; each opens in a local exploded view, a leader pulls out, and its number rolls from garbage glyphs…",
    "bestFor": "Spec walkthroughs, Launch videos, Trade shows · Demo: \"Volt · Spec Scan\"",
    "artPhilosophy": "The subject is always a line wireframe made of light above a round projector pad on a near-black stage, never a rendered object. Not a type-driven keynote (dark-keynote), not a drafting sheet (blueprint), not a product render (glass-product). The subject stays a wireframe; it may gain translucent faces once, and even then the lines stay on top.",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Sci-fi Hologram HUD): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "retro_tv",
    "audioProfileCode": "B3",
    "background": {
      "sourceType": "gradient",
      "color": "#040b14",
      "gradientTop": "#0b2238",
      "gradientBottom": "#03080f",
      "mood": "ice"
    },
    "palette": {
      "bg": "#040b14",
      "ink": "#dcf8ff",
      "accent": "#28f0e8",
      "secondaryAccent": "#ff8c38",
      "cardBg": "#0a1c2e"
    },
    "typography": {
      "headingFont": "Space Grotesk",
      "subtitleFont": "JetBrains Mono",
      "subtitleColor": "#f8fafc",
      "activeWordColor": "#28f0e8",
      "accentWordColor": "#ff8c38",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "glitch",
    "directionGuideFile": "opuscar/hologram-hud.md",
    "creativeRules": [
      "The subject is always a line wireframe made of light above a round projector pad on a near-black stage, never a rendered object.",
      "Everything reads as scanned data: a scan plane grows the model, parts pull apart along their assembly axes, numbers are computed on screen.",
      "High 3/4, slow orbit craning down: Examination; a scan plane reads as an ellipse — a scan-in; a survey",
      "Everything on ones at 24 fps. Only glyph scrambling steps, every frame."
    ],
    "svgCraftingRules": [
      "Stage: near-black tinted by the hue, a radial lift behind the subject, a fading dot grid, a strong vignette.",
      "Projector pad in true perspective: concentric rings (one bright, one dashed), ticks, faint rays; it rotates slowly and spins with any turntable move.",
      "One cold hue plus one warm accent, both parameters (e.g. mint/orange, violet/lime, ice-blue/red; choose from the subject).",
      "The hue carries lines, HUD and fills. The accent is spent on locked values only: a number turns accent-coloured at the frame it becomes true. Nothing else ever uses it."
    ],
    "antiPatterns": [
      "Target boxes balloon → rest pose, skip internal pieces, long attachments box:false.",
      "Long diagonal leaders point at the wrong part → ring on the part body, flash the part.",
      "Two parallel boxes moving don't read as an explode → shell slides on its axis, contents stay and glow.",
      "A part built from generic boxes doesn't read as that part → give it its characteristic silhouette."
    ],
    "compositionChecklist": [
      "Rajdhani, all caps: Light for big numbers and the product name (wide tracking), Medium/SemiBold for labels. Share Tech Mono for micro data (coordinates, counters, zoom).",
      "Music first, on a grid (a bar = one information beat); locks land on downbeats, checked against the score.",
      "Structures: a loop screen that never names a product and cycles five sensors; a teardown one layer deeper per shot until the core is a single hot piece; an upgrade where two versions share the…",
      "demo/engine/holo.js (wireframe engine: projection, scan, explode, Fresnel faces, glow, pad, scan plane, normalizeModel, modelFromPath to extrude any 2D path), demo/engine/hud.js (theme, plate…"
    ],
    "renderHint": {
      "spriteTreatment": "retro_tv",
      "shapeTreatment": "neon_glow",
      "textTreatment": "retro_glow",
      "rimLightColor": "#28f0e8",
      "rimLightStrength": 0.42,
      "shader": {
        "neonStrength": 0.3,
        "scanlines": 0.18,
        "chromaPx": 1.1,
        "halationStrength": 0.34,
        "vignetteStrength": 0.3,
        "halationTint": [
          0.16,
          0.94,
          0.91
        ]
      }
    }
  },
  "opuscar_desktop_flythrough": {
    "id": "opuscar_desktop_flythrough",
    "code": "O70",
    "name": "Tabletop App Flythrough",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "desktop-flythrough",
    "opuscarNum": "70",
    "opuscarCategory": "Screens & Interfaces",
    "opuscarCategoryEs": "Pantallas e Interfaces",
    "nameAlt": "桌面卡片穿梭",
    "aka": [
      "Desktop Flythrough",
      "桌面穿梭"
    ],
    "uses": [
      "App explainers",
      "Workflows",
      "Products"
    ],
    "demoFilmTitle": "Before the Ding",
    "demoFilmLogline": "A cat photo hops across app cards on a sunlit desk, from one phone to a friend's.",
    "attribution": "Lemo-Opuscar #70 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/desktop-flythrough.jpg",
    "tagline": "App screens and tools lie on a sunlit desk as printed paper cards; small pixel characters, popped up into voxel toys, carry the work from card to card, while one unbroken camera…",
    "bestFor": "App explainers, Workflows, Products · Demo: \"Before the Ding\"",
    "artPhilosophy": "The desk is the world. A matte paper mat with a regular dot grid lies on a light wooden desk, lit by one low warm sun through a window. Everything sits on it and casts a long, soft shadow. A few everyday desk things (a… Not a screen recording (no cursor, no glowing monitor, no real app chrome or logos); not a brick or clay toy film (pixel voxels on printed…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Tabletop App Flythrough): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B3",
    "background": {
      "sourceType": "gradient",
      "color": "#e7e4f3",
      "gradientTop": "#efecf8",
      "gradientBottom": "#d7d1ec",
      "mood": "day"
    },
    "palette": {
      "bg": "#e7e4f3",
      "ink": "#1d1a2e",
      "accent": "#6e5ce6",
      "secondaryAccent": "#2ea89c",
      "cardBg": "#fcfbff"
    },
    "typography": {
      "headingFont": "Figtree",
      "subtitleFont": "Inter",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#6e5ce6",
      "accentWordColor": "#2ea89c",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": true,
      "pillColor": "#1d1a2e"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "depth_zoom_3d",
    "directionGuideFile": "opuscar/desktop-flythrough.md",
    "creativeRules": [
      "The desk is the world. A matte paper mat with a regular dot grid lies on a light wooden desk, lit by one low warm sun through a window. Everything sits on it and casts a long, soft shadow. A few everyday desk…",
      "Interfaces are paper cards. Phones, tools and dashboards are rounded slabs a few millimetres thick with the interface printed on top. They are places: characters stand and hop on them, and parts of the interface…",
      "One take, no cuts, no dissolves. Targets are live subjects; between keys the target follows a Hermite path with live end points; drift is a breath, not a handheld wobble.",
      "30 fps. One steady tempo (110–130 BPM); every action on the 16th grid, big moments on downbeats."
    ],
    "svgCraftingRules": [
      "three.js, physically based, neutral tone mapping. Scale: a card is 0.3–0.7 units wide (1000 canvas px per unit); dots 0.03 apart. A character must be big enough to show its eyes: in the demo about 1/5–1/3 of the…",
      "Light: one directional sun low from the back-left (about 20° up, so a toy's shadow is two or three times its height), a 4096 soft shadow map that follows the camera target and resizes with distance; a cool-sky /…",
      "One light ground (the mat) with a slightly darker dot, cool-tinted so the warm sun leaves it fresh; a warm wooden desk around it; cards in a near-white of the same temperature; one dark ink for print; one accent…",
      "Two or three support hues for the cast and props, mid-saturated, never neon; one warm cast colour against the cool ground. Red only for failure or trouble (an error, a weak signal), green only for success; data in…"
    ],
    "antiPatterns": [
      "Softness: depth of field and motion blur easily turn a subject or its words to mush. Blur only what lies behind a focus plane set a little beyond the subject, lightly (≤ 5 px), never anything in front; let the…",
      "Flat print read at a low angle: text on a card seen from 20° is unreadable. Rise to 55–70° to read a card; put text the low camera must read on a standing object.",
      "A standing toy hides the row behind it: place characters beside or behind the text being read, or off the card, and check every reading frame for overlap.",
      "Text under the subtitle bar or cut at the frame edge: keep the fixed vertical offset; show name plates and labels only in the shots that frame them whole; take camera-facing pills away before the camera moves on."
    ],
    "compositionChecklist": [
      "In the world, only keywords and numbers: step badges (a camera-facing accent pill with a digit and one word), sizes, a name on a screen, a banner, a title card. Text meant to be read is framed…",
      "Score: bright and warm, acoustic in feel: marimba (with vibraphone under long notes), plucked bass, a soft synthetic kick (a short sine sweep), claps, shaker, a quiet string pad. One key…",
      "Structures: one item travels card to card and changes at each stop; the same job on two halves of the desk, slow against fast; one tiny detail that grows out to a desk of many cards.",
      "Use as is: world.js, cards.js (change only COL), voxel.js, anim.js, camera.js, post.js, main.js, captions.js, tools/."
    ],
    "renderHint": {
      "spriteTreatment": "stylized_3d",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "castFloorShadow": true,
      "backgroundDofPx": 1.2,
      "parallaxStrength": 1.4,
      "shader": {
        "dofStrength": 0.18,
        "celContrast": 0.08,
        "vignetteStrength": 0.08
      }
    }
  },
  "opuscar_spreadsheet": {
    "id": "opuscar_spreadsheet",
    "code": "O71",
    "name": "Spreadsheet Film",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "spreadsheet",
    "opuscarNum": "71",
    "opuscarCategory": "Screens & Interfaces",
    "opuscarCategoryEs": "Pantallas e Interfaces",
    "nameAlt": "表格动画",
    "uses": [
      "Data literacy",
      "Finance & costs",
      "Analytics explainers"
    ],
    "demoFilmTitle": "The Hidden Column",
    "demoFilmLogline": "The total says treatment B; unhide the stone-size columns and A wins every group. Simpson's paradox told in one sheet, 1 cell = 1 patient.",
    "attribution": "Lemo-Opuscar #71 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/spreadsheet.jpg",
    "tagline": "A whole film inside one spreadsheet window. Cells are the pixels, conditional formatting paints the pictures, the formula bar speaks the lines, and the camera is the sheet's own…",
    "bestFor": "Data literacy, Finance & costs, Analytics explainers · Demo: \"The Hidden Column\"",
    "artPhilosophy": "Cells are the pixels, and they are wide. A cell at 100 % is about 2.9 : 1 (the demo uses 64 × 22 px). Every diagonal and curve becomes horizontal stair-steps. Not a data-storytelling chart on paper (there is no paper, no pencil: the sheet is the medium), not a dashboard (one idea per beat, no widgets), not a screencast of real software (the shell is…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Spreadsheet Film): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "classic_light",
    "audioProfileCode": "B6",
    "background": {
      "sourceType": "gradient",
      "color": "#f4f3ef",
      "gradientTop": "#f8f7f3",
      "gradientBottom": "#e2e1da",
      "mood": "day"
    },
    "palette": {
      "bg": "#f4f3ef",
      "ink": "#17120a",
      "accent": "#2a2f6c",
      "secondaryAccent": "#e8382d",
      "cardBg": "#e5e4de"
    },
    "typography": {
      "headingFont": "JetBrains Mono",
      "subtitleFont": "Inter",
      "subtitleColor": "#17120a",
      "activeWordColor": "#2a2f6c",
      "accentWordColor": "#e8382d",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#17120a"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "cut",
    "directionGuideFile": "opuscar/spreadsheet.md",
    "creativeRules": [
      "Cells are the pixels, and they are wide. A cell at 100 % is about 2.9 : 1 (the demo uses 64 × 22 px). Every diagonal and curve becomes horizontal stair-steps.",
      "The picture is computed. Every painted cell holds a small, faint value (1/0, a code letter, a colour-scale step) and the value chooses its fill. Close up it is a data table; far away it is an image.",
      "Pull out from one cell: the part becomes the whole; data becomes a picture — a reveal of scale; \"each cell is one…\"; a summary",
      "24 fps; the camera (zoom, scroll) is smooth every frame. Cells themselves move on the grid: positions snap to whole cells, so a moving cell hops."
    ],
    "svgCraftingRules": [
      "Canvas 2D, one world → screen function. The sheet is a grid in world units (column widths × row height); the camera is a centre and a zoom. Everything that belongs to the sheet (fills, values, merged cells…",
      "Variable column widths are part of the model: a hidden column has width 0 and every x position is a prefix sum of widths, so opening or closing columns reflows the whole sheet and the camera rides along.",
      "The sheet is white; colour means a rule fired. Every fill on a cell is a conditional format with a meaning the viewer can learn in one look (success / failure, a category, a scale step).",
      "At most five working hues plus the shell's warm greys: two for the main binary or categories, one for a second variable, one for the hero (the selected cell, a winning result), and ink. Office-style…"
    ],
    "antiPatterns": [
      "Grey mush when zoomed out: values drawn at 3–5 px turn the picture to noise. Stop drawing values below ~6.5 px.",
      "Text unreadable at the zoom it is shown: size merged-cell text for the zoom of its shot; a number the voice uses must be ≥ 26 px on screen.",
      "Wide-and-short compositions: a sheet that is wider than tall forces a low zoom; add a meaningful row of cells (a count, a total) below, or crop to the part being discussed.",
      "Selection box drawn over the value: a thick border on a small cell hides its content; select merged ranges for results, single cells only when zoomed in."
    ],
    "compositionChecklist": [
      "One grotesque for the whole interface (Inter, OFL) and a matching CJK sans (Noto Sans SC, OFL), self-hosted as subsets.",
      "The sheet's foley: key clicks for every typed character, a clack + low thump on Enter, a short tick per hop of the selected cell, one tiny sine blip per painted cell (pitch rising with…",
      "Three structures: a running total that builds a picture cell by cell (a household budget across a year); a sort that turns noise into a pattern (a hundred cities ordered by rainfall); two…",
      "layout(t) builds column widths (hidden columns ease from 0) and prefix sums; colX(i), colXf(c) map columns to world x."
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "shader": {
        "celContrast": 0.1,
        "vignetteStrength": 0
      }
    }
  },
  "opuscar_one_bit_dither": {
    "id": "opuscar_one_bit_dither",
    "code": "O72",
    "name": "1-bit Dither",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "one-bit-dither",
    "opuscarNum": "72",
    "opuscarCategory": "Screens & Interfaces",
    "opuscarCategoryEs": "Pantallas e Interfaces",
    "nameAlt": "1-bit 点阵",
    "uses": [
      "History told through a chain of media",
      "Printing, scanning and signals",
      "Night scenes and space"
    ],
    "demoFilmTitle": "The Moon's Fax",
    "demoFilmLogline": "February 1966: the first close-up of the Moon arrives at an English radio telescope as a newspaper fax, printed one line at a time in two inks, a day early and stretched too tall.",
    "attribution": "Lemo-Opuscar #72 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/one-bit-dither.jpg",
    "tagline": "A real 3D world shown with exactly two inks: every grey becomes a pattern of dots that is fixed to the surfaces, outlines come from depth and normal breaks, and printed things…",
    "bestFor": "History told through a chain of media, Printing, scanning and signals, Night scenes and space · Demo: \"The Moon's Fax\"",
    "artPhilosophy": "Two inks, no grey. Every pixel is ink or paper. Tone is density of dots; there is no anti-aliasing, no grey text, no soft gradient on screen. Not Halftone Dossier (that is printed paper and flat collage, not a navigable 3D world), not Woodcut or Copperplate (carved line, not dot density), not CRT ASCII Terminal (no glyph cells, no phosphor), not a…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de 1-bit Dither (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "pixel_theater",
    "audioProfileCode": "B7",
    "background": {
      "sourceType": "gradient",
      "color": "#16161a",
      "gradientTop": "#16161a",
      "gradientBottom": "#16161a",
      "mood": "noir"
    },
    "palette": {
      "bg": "#16161a",
      "ink": "#e9e6d6",
      "accent": "#e9e6d6",
      "secondaryAccent": "#9c9a8f",
      "cardBg": "#222228"
    },
    "typography": {
      "headingFont": "Silkscreen",
      "subtitleFont": "VT323",
      "subtitleColor": "#f8fafc",
      "activeWordColor": "#e9e6d6",
      "accentWordColor": "#9c9a8f",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "pixel_art",
    "defaultTransition": "pixelate",
    "directionGuideFile": "opuscar/one-bit-dither.md",
    "creativeRules": [
      "Two inks, no grey. Every pixel is ink or paper. Tone is density of dots; there is no anti-aliasing, no grey text, no soft gradient on screen.",
      "The dots belong to the surface. The dither threshold is attached to each object (object-space, octave chosen from the screen footprint), so when the camera dollies or an object turns, the pattern rides with it…",
      "Macro locked to a surface: the object is the world; texture becomes landscape — a print forming; a dial; frost; a fingerprint",
      "30 fps, on ones. Because every pixel flips between two states, motion is visible as pattern change: keep camera moves smooth (spline keys, ease in and out) and avoid fast lateral pans across fine repeating…"
    ],
    "svgCraftingRules": [
      "Three passes. (1) Shading: the scene with ordinary lights and shadows into a half-float target at 960×540. (2) G-buffer: an override material writes octahedral normal, the surface-anchored Bayer threshold and view…",
      "Anchoring the threshold. Project the object-space position (times the object's scale) on its dominant object-space axis; pick the Bayer octave per axis so a cell is 1–2 screen pixels along each surface direction…",
      "Exactly two colours on screen, chosen once per film: a near-black ink and a paper white with a slight tint (warm, cool or green-grey). No third colour, not even for text or the end card.",
      "Value is the only variable. Order the frame by value: the subject either the lightest or the darkest mass, the background in the middle density."
    ],
    "antiPatterns": [
      "Swimming pattern when the threshold is screen-locked: anchor it to objects and choose octaves per axis.",
      "Octave rings on large grazing planes (fields, floors, roofs seen far off): the octave switch draws concentric bands. Put those planes on a screen-locked threshold layer; they carry no texture, so nothing swims.",
      "Stencil bridges on CJK: cutting bridges through hanzi changes the character (图 reads as 圖). Stencil Latin only, or not at all.",
      "Moiré on thin repeating structure: thicken, reduce the count, or keep it in silhouette; check adjacent frames, not single stills."
    ],
    "compositionChecklist": [
      "All text lives in the world: written, typed, stencilled, printed or stamped on an object, then dithered like everything else. No overlay captions.",
      "The medium has a mechanical, printed character: clocks, relays, scanning tones, stylus scratch, paper, rubber stamps on cork, switches, motors.",
      "Three structures: a relay of media (thing → signal → print → page); one frozen instant explored by camera; a single room revisited at three times of day.",
      "pipe.js — Pipe(renderer, w, h).render(scene, camera, target, opts): shading, anchored G-buffer, 1-bit pass. opts: exp, lo, hi, gam, cell (coarse resolve), edge, edgeK, lineLum, farEdge, focus…"
    ],
    "renderHint": {
      "spriteTreatment": "pixel",
      "shapeTreatment": "pixel",
      "textTreatment": "pixel_crisp",
      "forceNearestSampling": true,
      "applyPostFxToHudAndSubtitles": true,
      "pixelSnapVirtualHeight": 360,
      "shader": {
        "pixelateOn": 1,
        "virtualHeight": 360,
        "colorLevels": 2,
        "ditherStrength": 0.92,
        "noirStrength": 0.95,
        "vignetteStrength": 0.08
      }
    }
  },
  "opuscar_circuit_board": {
    "id": "opuscar_circuit_board",
    "code": "O73",
    "name": "Circuit Board",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "stylized",
    "opuscarSlug": "circuit-board",
    "opuscarNum": "73",
    "opuscarCategory": "Light & Lines",
    "opuscarCategoryEs": "Luz y Líneas",
    "nameAlt": "电路板",
    "uses": [
      "Energy",
      "Supply chains",
      "Devices"
    ],
    "demoFilmTitle": "Seven Milliseconds",
    "demoFilmLogline": "Rivers become copper traces as current runs 2,080 km from a dam to a phone charger.",
    "attribution": "Lemo-Opuscar #73 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/circuit-board.jpg",
    "tagline": "The subject is drawn as a printed circuit board seen from straight above: the world is copper under green solder mask, routes are traces, places are pads, words are white…",
    "bestFor": "Energy, Supply chains, Devices · Demo: \"Seven Milliseconds\"",
    "artPhilosophy": "A top-down board in every frame: copper pour with clearances cut around everything, traces with 0/45/90° runs and mitred corners, gold pads and vias, white monoline silkscreen. Nothing is drawn in perspective. Information moves as light on copper. The way the light moves is the explanation: a pulse, a stream, a rocking dash, a pad that flashes.",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Circuit Board): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "classic_dark",
    "audioProfileCode": "B3",
    "background": {
      "sourceType": "gradient",
      "color": "#05190f",
      "gradientTop": "#0b2b1a",
      "gradientBottom": "#04120b",
      "mood": "night"
    },
    "palette": {
      "bg": "#05190f",
      "ink": "#f2eee1",
      "accent": "#d9b25b",
      "secondaryAccent": "#4aa977",
      "cardBg": "#0d301e"
    },
    "typography": {
      "headingFont": "JetBrains Mono",
      "subtitleFont": "Space Grotesk",
      "subtitleColor": "#f8fafc",
      "activeWordColor": "#d9b25b",
      "accentWordColor": "#4aa977",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "wipe_right",
    "directionGuideFile": "opuscar/circuit-board.md",
    "creativeRules": [
      "A top-down board in every frame: copper pour with clearances cut around everything, traces with 0/45/90° runs and mitred corners, gold pads and vias, white monoline silkscreen. Nothing is drawn in perspective.",
      "Information moves as light on copper. The way the light moves is the explanation: a pulse, a stream, a rocking dash, a pad that flashes.",
      "Ride the pulse (camera locked to a moving head, head on a third): following one thing through a system — a delivery route; a signal path; a single order through a process",
      "30 fps, everything on ones. render(t) depends on t only; motion blur from measured screen motion (180° shutter, sub-frames from 1 to ~20), never across a cut."
    ],
    "svgCraftingRules": [
      "Laminate (FR-4): dark green, a glass-weave basket texture in two crossfaded octaves so its on-screen size stays bounded at every zoom. Bottom-layer copper may show through faintly.",
      "Copper pour: fills the board; everything is a clearance punched out of it (channels, lakes, sea, keep-outs around parts and traces). Rendered twice: a lighter rim pass with the plain clearance, then the fill pass…",
      "Ground: green solder mask in three values (dark laminate, mid pour, light rim/trace). The film is green; never recolour the mask per scene.",
      "Metal: gold for pads and vias, one bare-copper accent at most."
    ],
    "antiPatterns": [
      "Flat pour. A board that is all mid-green reads as an empty slide. Fill with real board texture: stitching vias that stay visible at map scale, fences along every clearance, mottling, micro silk, other unlit routes…",
      "Decorative routing. Traces that mean nothing make viewers ask what they are. Draw only real routes; texture comes from vias and mask, not invented traces.",
      "Lines crossing on one layer. Two traces can't cross on the same copper: use a via to the bottom layer, or route around. A trace may cross a bare channel (a river, a street).",
      "Overexposed light. Wide traces with additive bloom turn into white bars. Cap glow widths and flash radii in pixels, keep the amber body and a thin core."
    ],
    "compositionChecklist": [
      "All type is silkscreen in one monoline stroke font routed like traces (0/45/90° strokes, chamfered corners, round caps), drawn in code. Chinese uses the same rules: every hanzi hand-routed on a…",
      "All synthesised: sine/saw tones, pulse waves, FM bells and glockenspiel, relay clicks (two-click transients), soft kicks and 16th ticks, filtered noise.",
      "Structures: a single packet's round trip and the time it took; three routes raced side by side on parallel buses; one board revealed component by component like an exploded view, ending on the…",
      "render.js — Board(canvas, world, {unit, noDesig}); board.frame(cam, sc) draws one board for a camera {x, y, z, r} (world centre, pixels per unit, rotation); board.texts(cam, sc) returns the…"
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "neon_glow",
      "textTreatment": "clean",
      "shader": {
        "halationStrength": 0.28,
        "neonStrength": 0.22,
        "celContrast": 0.18,
        "vignetteStrength": 0.26,
        "halationTint": [
          0.85,
          0.7,
          0.36
        ]
      }
    }
  },
  "opuscar_firefly_pointillism": {
    "id": "opuscar_firefly_pointillism",
    "code": "O74",
    "name": "Firefly Pointillism",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "stylized",
    "opuscarSlug": "firefly-pointillism",
    "opuscarNum": "74",
    "opuscarCategory": "Light & Lines",
    "opuscarCategoryEs": "Luz y Líneas",
    "nameAlt": "萤火光点",
    "uses": [
      "Picture-book stories",
      "Many becoming one",
      "Night and nature lyric"
    ],
    "demoFilmTitle": "Shine Back",
    "demoFilmLogline": "A firefly's blink is a question: a girl gets her answer as a deer, loses every light in a storm, and asks the whole dark with the last one.",
    "attribution": "Lemo-Opuscar #74 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/firefly-pointillism.jpg",
    "tagline": "Thousands of soft, breathing points of light on black make up the people, animals, grass, moon, rain and words. The points are never created or destroyed: they scatter, fly off…",
    "bestFor": "Picture-book stories, Many becoming one, Night and nature lyric · Demo: \"Shine Back\"",
    "artPhilosophy": "Black is more than half the frame. All light comes from the points themselves: no ambient light, no gradient sky, no solid surfaces. Not a digital-rain, hologram or dark-keynote look (no cold blue, no wireframes, no tech); not a particle-logo reel (there are characters and a story); not a fluid gradient; not iron filings or hard pixels. The points are…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Firefly Pointillism (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "classic_dark",
    "audioProfileCode": "B2",
    "background": {
      "sourceType": "gradient",
      "color": "#050708",
      "gradientTop": "#0c110f",
      "gradientBottom": "#040607",
      "mood": "night"
    },
    "palette": {
      "bg": "#050708",
      "ink": "#f5ecc6",
      "accent": "#f5ecc6",
      "secondaryAccent": "#a3b286",
      "cardBg": "#0e1312"
    },
    "typography": {
      "headingFont": "Playfair Display",
      "subtitleFont": "Nunito",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#f5ecc6",
      "accentWordColor": "#a3b286",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "dissolve",
    "directionGuideFile": "opuscar/firefly-pointillism.md",
    "creativeRules": [
      "Black is more than half the frame. All light comes from the points themselves: no ambient light, no gradient sky, no solid surfaces.",
      "Everything is the same kind of point. Characters, grass, moon, stars, rain and titles come out of one renderer and differ only in colour, density and focus.",
      "Slow push: closeness, attention — an encounter, a held light",
      "60 fps, every frame (no stepping). Particle paths are always curves: straight flight gets a rotation or scatter added."
    ],
    "svgCraftingRules": [
      "Splatting into five blur levels: σ ≈ 1.0 / 2.1 / 4.8 / 10.5 / 23 px, rendered at 1 / 1 / ½ / ¼ / ⅛ resolution; each particle carries a fractional blur level and is split between the two neighbouring levels, so…",
      "Halo: each point puts ~16 % of its energy two levels up, so bright points glow.",
      "One warm yellow-green family. Each character owns one colour and keeps it through every transformation: after a scatter and re-gathering, the audience recognises who is who by colour alone. Colours are never…",
      "Cold colour only for stars and rain, under 5 % of the frame. No pure white, no saturated red or blue."
    ],
    "antiPatterns": [
      "Green fog: background bokeh, out-of-focus grass and fireflies add up to a haze and the black is lost. Keep fireflies mostly dark, background bokeh at 0.1–0.38, near blurred grass around 0.2.",
      "Walls of light: distant points on one horizontal line read as a lit wall; give them height above ground and random depth, and soften ripple fronts.",
      "Hard distribution edges: a uniform random band draws a visible line; use power-law vertical distributions.",
      "Unreadable characters: fill points alone are a cloud; outlines need about 0.7 points per pixel and occlusion culling. A standing animal seen from the side hides its far legs behind the near ones: stagger the feet…"
    ],
    "compositionChecklist": [
      "Titles and credits are made of points: the text is rendered to a mask and sampled on a jittered grid (not randomly), one particle per sample. A 140–170 px CJK title needs about 3,400 points, a…",
      "Real sampled instruments (core/audio/sampler.py): harp (glissandi for flows, arpeggios for gathering, chords for landing), glockenspiel, hand chimes, glass harp and vibraphone for single…",
      "Palette: any warm family on black, as long as each character owns one hue and cold stays rare.",
      "A numpy/scipy renderer, no browser: engine.py (rig, occlusion, text sampling, pyramid splatting) and a film module with one state function per group per scene, a blend() for transitions, a…"
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "neon_glow",
      "textTreatment": "retro_glow",
      "shader": {
        "halationStrength": 0.48,
        "filmicStrength": 0.24,
        "grainStrength": 0.04,
        "vignetteStrength": 0.36,
        "halationTint": [
          0.96,
          0.93,
          0.78
        ]
      }
    }
  },
  "opuscar_flow_field": {
    "id": "opuscar_flow_field",
    "code": "O75",
    "name": "Flow-field Wind Lines",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "stylized",
    "opuscarSlug": "flow-field",
    "opuscarNum": "75",
    "opuscarCategory": "Light & Lines",
    "opuscarCategoryEs": "Luz y Líneas",
    "nameAlt": "流场风线",
    "uses": [
      "Storms, monsoons and other weather",
      "Ocean currents and river floods",
      "Any flow measured against a threshold"
    ],
    "demoFilmTitle": "Typhoon Yagi over Qiongzhou",
    "demoFilmLogline": "Thousands of ink wind lines, computed from the best track, draw Super Typhoon Yagi: the eye opening over the South China Sea, the landfall on Hainan, the spiral coming apart in Vietnam, and a whole week folded into one last line.",
    "attribution": "Lemo-Opuscar #75 — Lemomo (LemoLab) · Cover sources: China Meteorological Administration (best track), distributed by NOAA NCEI in IBTrACS v04r01",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND LicenseRef-IBTrACS AND LicenseRef-PublicDomain AND CC0-1.0",
    "coverImage": "./style-covers/opuscar/flow-field.jpg",
    "tagline": "An invisible field — wind, current, traffic, any flow — made visible as thousands of thin ink streamlines engraved on warm paper, with darker strokes running along them at the…",
    "bestFor": "Storms, monsoons and other weather, Ocean currents and river floods, Any flow measured against a threshold · Demo: \"Typhoon Yagi over Qiongzhou\"",
    "artPhilosophy": "Every line is a streamline of a real field. Thousands of long, thin, continuous lines that never cross; their pattern is the information (a vortex, a jet, a sink, a wake). Not a particle effect (no glowing dots, no additive light, no bloom), not Data Storytelling (no axes floating on blank paper as the main picture), not Satellite Briefing (no…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Flow-field Wind Lines): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "classic_dark",
    "audioProfileCode": "B3",
    "background": {
      "sourceType": "gradient",
      "color": "#18222e",
      "gradientTop": "#2c3a4a",
      "gradientBottom": "#131b24",
      "mood": "ice"
    },
    "palette": {
      "bg": "#18222e",
      "ink": "#ece0c4",
      "accent": "#e9d3a6",
      "secondaryAccent": "#64a8b8",
      "cardBg": "#263442"
    },
    "typography": {
      "headingFont": "Space Grotesk",
      "subtitleFont": "JetBrains Mono",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#e9d3a6",
      "accentWordColor": "#64a8b8",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "liquid_wipe",
    "directionGuideFile": "opuscar/flow-field.md",
    "creativeRules": [
      "Every line is a streamline of a real field. Thousands of long, thin, continuous lines that never cross; their pattern is the information (a vortex, a jet, a sink, a wake).",
      "Two layers of ink: a fine engraved base line, and short tapered strokes that run along it, faster where the field is stronger. Motion comes from the strokes and the field changing, not from the lines jittering.",
      "High oblique push over a calm field: scale, the quiet before — an opening; a season; a baseline",
      "30 fps on ones. Lines never pop, flicker or reorder: every change is continuous in time (field, level weights, fades, the camera)."
    ],
    "svgCraftingRules": [
      "Field first. Write the field as a function field(x, y, t) from data or a published model (wind from a best track and a parametric vortex, currents from a grid, flow round an obstacle from a potential). Never place…",
      "Streamline engine (time-varying fields): seeds are fixed points of a jittered grid in world units, one grid per level of detail (spacing halves each level); every line is integrated for a fixed number of RK2 steps…",
      "Neutral ground: warm paper (around #ECE0C4 to #E9D3A6), land a slightly darker umber wash, water a faint cool grey.",
      "Ink: blue-black (around #262C38) for calm, for coastlines and for text."
    ],
    "antiPatterns": [
      "Flicker comes from anything discrete that changes with t: collision-terminated streamlines recomputed per frame, seeds in screen space, a level switched on or off, a step count that changes, a seed culled when it…",
      "Piling at sinks: convergent fields bunch lines into black knots. Shrink the step with the speed, fade lines in calm cores, keep line length moderate.",
      "Shimmer: 1-px lines under a fast rotating camera alias. Keep rotations slow (under ~20°/s), widths ≥ 1 px, and strokes shorter than they move.",
      "Fake fields: vortices placed by hand read as decoration. Derive the field; document the model, its parameters and what is approximated (terrain, friction) next to the film."
    ],
    "compositionChecklist": [
      "Roles: a CJK serif for names and headings (e.g. Noto Serif SC, 600–700); a book serif with a true italic for English and water names (e.g. Newsreader); a monospace for readings, dates and units…",
      "The field is the lead instrument: filtered noise in three bands (body 90–420 Hz, mid 0.4–1.6 kHz, air 1.8–6.5 kHz) whose levels follow the mean magnitude on screen, and a narrow-band whistle…",
      "Structures: one year of a monsoon in four seasonal holds over one locked chart; a single object (a tower, a ship) with the field re-forming round it under three conditions; two cities compared…",
      "demo/field.js: Mercator kilometres (toXY, toLL), makeStorm(track) (spline track, monotone intensity, Holland B, Rmax, translation), wind(X, Y, S) (vortex, inflow, background, land and terrain)…"
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "shader": {
        "halationStrength": 0.18,
        "filmicStrength": 0.18,
        "grainStrength": 0.04,
        "vignetteStrength": 0.22,
        "halationTint": [
          0.91,
          0.83,
          0.65
        ]
      }
    }
  },
  "opuscar_oscilloscope_math": {
    "id": "opuscar_oscilloscope_math",
    "code": "O76",
    "name": "Oscilloscope Math",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "stylized",
    "opuscarSlug": "oscilloscope-math",
    "opuscarNum": "76",
    "opuscarCategory": "Light & Lines",
    "opuscarCategoryEs": "Luz y Líneas",
    "nameAlt": "示波器数学",
    "uses": [
      "Maths and physics lessons",
      "Signals and electronics",
      "Science explainers"
    ],
    "demoFilmTitle": "The Gibbs Phenomenon",
    "demoFilmLogline": "How do you roll a square out of circles? Spinning circles stack into a square wave, until a dive into one corner finds the 9% spike that never goes away.",
    "attribution": "Lemo-Opuscar #76 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/oscilloscope-math.jpg",
    "tagline": "Mathematics drawn by an electron beam on a phosphor screen: thin glowing green lines on near-black, a dotted graticule, monospace readouts and TeX formulas, every number on…",
    "bestFor": "Maths and physics lessons, Signals and electronics, Science explainers · Demo: \"The Gibbs Phenomenon\"",
    "artPhilosophy": "The maths is real. Circles, curves, readouts, cursors and the formula come from one set of numbers: an epicycle chain is the actual Fourier series, a readout is the value at the drawn point, a measured distance is… Not Sci-fi Hologram HUD (no fantasy chrome, no cyan-magenta palette), not Data Storytelling (no bars and pies on white), not Blueprint (no…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Oscilloscope Math): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "classic_dark",
    "audioProfileCode": "B3",
    "background": {
      "sourceType": "gradient",
      "color": "#010402",
      "gradientTop": "#0b2412",
      "gradientBottom": "#010402",
      "mood": "night"
    },
    "palette": {
      "bg": "#010402",
      "ink": "#e6ffec",
      "accent": "#4dff88",
      "secondaryAccent": "#ffb547",
      "cardBg": "#091c0e"
    },
    "typography": {
      "headingFont": "JetBrains Mono",
      "subtitleFont": "JetBrains Mono",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#4dff88",
      "accentWordColor": "#ffb547",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "fade",
    "directionGuideFile": "opuscar/oscilloscope-math.md",
    "creativeRules": [
      "The maths is real. Circles, curves, readouts, cursors and the formula come from one set of numbers: an epicycle chain is the actual Fourier series, a readout is the value at the drawn point, a measured distance is…",
      "Light, not ink. Everything is emitted light: a sharp core, a soft bloom, a white-hot centre where the beam is fast or new. Nothing is filled with flat colour.",
      "Follow the beam's writing point: something being made — an opening; drawing a curve",
      "Rotation is uniform and real (the frequencies are the maths). Growth eases in: a new element grows from nothing at the point it attaches to in about 0.45 s, flashing white (in our demo, a new circle at its…"
    ],
    "svgCraftingRules": [
      "Vector beam on a phosphor screen. Draw with constant-width lines in screen pixels (1.2–3.2 px), so a line stays a beam at any zoom. No scanlines (an analogue scope is a vector display).",
      "Light channels. Draw three layers of light (beam trace, graticule and text, white-hot cores) plus an optional second channel for measurements; a post pass gives each its phosphor colour and glow. Beam layers bloom…",
      "One phosphor family; colour means role, not decoration.",
      "Beam green for anything the signal draws; paler green for graticule and text; white-hot for the beam's newest point, joints and arms, and the flash of anything just created."
    ],
    "antiPatterns": [
      "Numbers that don't match the picture. Compute every readout from the drawn values; never type them.",
      "Strobing afterglow. Frame-accumulated decay at 24 fps leaves doubled curves; draw ghosts sub-frame.",
      "Thin features vanish when sampled. Sample curves at screen resolution and add dense samples around edges and spikes, or a 0.1 px spike disappears.",
      "Crowded chains. Small circles pile up at the tip; push in, or draw only the circles larger than about a pixel and limit ghosts to the first few."
    ],
    "compositionChecklist": [
      "Instrument voice: a monospace (e.g. JetBrains Mono, OFL) for readouts, cursors, knob values, labels on objects, 19–30 px. Values are live (computed every frame); align the = signs in a column.",
      "The signal is audible: a quiet tone computed from the same numbers as the trace on screen (in our demo, the same partial sum as the picture: each new circle adds its harmonic).",
      "Structures: a question, a construction, a twist found by looking closer; a sequence of approximations converging (or not); two signals compared on two channels.",
      "demo/film.py: frame(t) returns the Manim mobjects for second t (world, camera cam(t), chain(t), trace(s, t), peak(N), titles via WorldGlyphs, HUD, amber layer, subtitles, end card); render…"
    ],
    "renderHint": {
      "spriteTreatment": "retro_tv",
      "shapeTreatment": "neon_glow",
      "textTreatment": "retro_glow",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "neonStrength": 0.38,
        "halationStrength": 0.48,
        "scanlines": 0.2,
        "vignetteStrength": 0.38,
        "halationTint": [
          0.3,
          1,
          0.53
        ]
      }
    }
  },
  "opuscar_neon_tubes": {
    "id": "opuscar_neon_tubes",
    "code": "O77",
    "name": "Neon Tubes",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "stylized",
    "opuscarSlug": "neon-tubes",
    "opuscarNum": "77",
    "opuscarCategory": "Light & Lines",
    "opuscarCategoryEs": "Luz y Líneas",
    "nameAlt": "霓虹灯管",
    "uses": [
      "Shop openings and mascot stories",
      "Nightlife and city-pop music videos",
      "City and festival night idents"
    ],
    "demoFilmTitle": "Midnight Snack",
    "demoFilmLogline": "A neon cat goes out for the goldfish on the sign at the end of the street, cracks its bowl, and runs the fading fish home through the rain to the goblet on its own sign.",
    "attribution": "Lemo-Opuscar #77 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/neon-tubes.jpg",
    "tagline": "Real neon signs on a rainy night street: bent glass tubes filled with gas on painted boards, striking with a flicker, lighting the wet walls and doubling in every puddle. The…",
    "bestFor": "Shop openings and mascot stories, Nightlife and city-pop music videos, City and festival night idents · Demo: \"Midnight Snack\"",
    "artPhilosophy": "Glass, not lines. A lit tube reads as a cylinder: a saturated gas column in the bore, a thin glass wall, a highlight along the top, a halo that spills onto whatever is behind. An unlit tube is still visible as clear… Not a vector glow line on black (no bore, no board, no wet street); not LED \"neon flex\" (uniform, no electrodes); not Sci-fi Hologram HUD…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Neon Tubes (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "retro_tv",
    "audioProfileCode": "B3",
    "background": {
      "sourceType": "gradient",
      "color": "#0a101c",
      "gradientTop": "#14192e",
      "gradientBottom": "#070a12",
      "mood": "night"
    },
    "palette": {
      "bg": "#0a101c",
      "ink": "#f4f8ff",
      "accent": "#ff3d9e",
      "secondaryAccent": "#1ff2d9",
      "cardBg": "#141d30"
    },
    "typography": {
      "headingFont": "Righteous",
      "subtitleFont": "Space Grotesk",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#ff3d9e",
      "accentWordColor": "#1ff2d9",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "light_leak",
    "directionGuideFile": "opuscar/neon-tubes.md",
    "creativeRules": [
      "Glass, not lines. A lit tube reads as a cylinder: a saturated gas column in the bore, a thin glass wall, a highlight along the top, a halo that spills onto whatever is behind. An unlit tube is still visible as…",
      "Real gas colours. Clear glass + neon = red-orange; clear glass + argon and a drop of mercury = blue. Every other colour is a phosphor coating (milky when off).",
      "Signs face the camera straight on (lens shift: verticals stay vertical). For a macro, set the eye height to the subject's height so the tubes' stand-off adds no parallax.",
      "30 fps; every switch lands on the music grid (beats, 8ths, 16ths)."
    ],
    "svgCraftingRules": [
      "Tube = centreline polyline in metres (lib.js tubeFromStrokes): corners filleted with a radius of about one tube diameter, strokes joined by painted double-backs, painted sleeves and an electrode cap at each end (a…",
      "Cross-section profile layer: each tube is stroked into a canvas as concentric bands of the cylinder height h = sqrt(1 - r²) with a material code (clear, coated, black paint, metal). The shader takes the normal…",
      "The ground is dark and neutral (night facade, wet asphalt); hue comes only from tubes and the light they cast.",
      "Gas colours follow the physics above. Give each sign its own hue so the street reads as a sequence."
    ],
    "antiPatterns": [
      "Flat glowing strokes look like vector art: always render the cross-section and the board behind.",
      "Wrong gas colours (a green clear tube, a blue neon): only neon and argon-mercury may be clear.",
      "Hand-guessed hanzi: strokes in the wrong place, double-backs crossing the character, one tube per stroke with caps everywhere. Lay them over the font.",
      "Tweened or morphing figures break the medium; so do bright, long afterglows that multiply a character."
    ],
    "compositionChecklist": [
      "Words are tubes. Every word the viewer reads is bent glass on a sign: hanzi as above (5–14 strokes in 1–7 tubes), Latin capitals monoline at 15–20 % of the hanzi height, Chinese on one line…",
      "The medium's own sounds: transformer hum at 100/120 Hz with buzzy harmonics, the click of each flash, relay clacks for chasers and switched frames, crackle for a failing tube, a glass ting and…",
      "Structures: a character's errand along a street and back; two signs that answer each other's flashes across a road; a sign's life from first strike to closing; a countdown where each number is…",
      "demo/lib.js: fillet, tubeFromStrokes(strokes, {D, z, coat, col, circ, caps}), hanzi, latin, track."
    ],
    "renderHint": {
      "spriteTreatment": "retro_tv",
      "shapeTreatment": "neon_glow",
      "textTreatment": "retro_glow",
      "rimLightColor": "#1ff2d9",
      "rimLightStrength": 0.48,
      "shader": {
        "neonStrength": 0.46,
        "halationStrength": 0.52,
        "anamorphicStrength": 0.26,
        "chromaPx": 1,
        "vignetteStrength": 0.34,
        "halationTint": [
          1,
          0.24,
          0.62
        ]
      }
    }
  },
  "opuscar_brick_toy": {
    "id": "opuscar_brick_toy",
    "code": "O78",
    "name": "Brick Toy",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "stylized",
    "opuscarSlug": "brick-toy",
    "opuscarNum": "78",
    "opuscarCategory": "3D & Miniature",
    "opuscarCategoryEs": "3D y Miniatura",
    "nameAlt": "积木玩具",
    "uses": [
      "Toys & kids",
      "Product builds",
      "Space"
    ],
    "demoFilmTitle": "Rocket from Spare Parts",
    "demoFilmLogline": "A brick astronaut builds a rocket from spare parts and flies to a brick moon.",
    "attribution": "Lemo-Opuscar #78 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND CC0-1.0",
    "coverImage": "./style-covers/opuscar/brick-toy.jpg",
    "tagline": "Stop-motion toy-brick films shot like macro photography on a real desk: a world built from interlocking plastic bricks with round studs, animated a pose at a time.",
    "bestFor": "Toys & kids, Product builds, Space · Demo: \"Rocket from Spare Parts\"",
    "artPhilosophy": "A brick world on a real surface (a wooden desk, a kitchen table, a windowsill), shot with a macro lens and animated in stop-motion. Not a low-poly isometric island (no flat-shaded facets, no floating diorama), not a clay or felt stop-motion (no deformation: bricks are rigid), not a clean product render of a toy (this world is played with, handled, knocked…",
    "castPolicy": "story_driven",
    "castGuidance": "Elenco narrativo al servicio de la historia en clave Brick Toy: alterna escenas con personajes integrados al medio (`characterRenderStyle: \"stylized_3d\"`) y planos de escenario/objeto sin personaje.",
    "characterRenderStyle": "stylized_3d",
    "audioProfileCode": "B6",
    "background": {
      "sourceType": "gradient",
      "color": "#223447",
      "gradientTop": "#3f6d9e",
      "gradientBottom": "#1b2a34",
      "mood": "day"
    },
    "palette": {
      "bg": "#223447",
      "ink": "#f4f4ef",
      "accent": "#f2cd37",
      "secondaryAccent": "#c91a09",
      "cardBg": "#324961"
    },
    "typography": {
      "headingFont": "Rubik Mono One",
      "subtitleFont": "Nunito",
      "subtitleColor": "#f8fafc",
      "activeWordColor": "#f2cd37",
      "accentWordColor": "#c91a09",
      "strokeColor": "#0b0c10",
      "strokeWidth": 4,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "cube_rotate_3d",
    "directionGuideFile": "opuscar/brick-toy.md",
    "creativeRules": [
      "A brick world on a real surface (a wooden desk, a kitchen table, a windowsill), shot with a macro lens and animated in stop-motion.",
      "The charm is the tension between the toy world and the real room.",
      "Extreme macro on one brick or stud, real room blurred behind: The toy scale is the world — a beginning; a detail that matters; a single part",
      "Characters and bricks step at 12 fps (on twos); camera, focus, fire and flying vehicles move on ones at 24 fps. Stepping the camera too reads as judder, not charm."
    ],
    "svgCraftingRules": [
      "Plastic: ABS with strong clearcoat (~0.85, clearcoat roughness ~0.07); a roughness map with faint fingerprints and scratches (base ~0.17, scratches up to ~0.65); a bevel so edges catch a highlight.",
      "Geometry: rounded box bodies (bevel ~0.045 stud), studs with a thin lip. Unit = 1 stud pitch (8 mm); brick height 1.2, plate 0.4. Large baseplates are matte (lower clearcoat than bricks), or they reflect softboxes…",
      "A toy palette: a handful of saturated brick primaries plus white, black, greys, tan. Each built object has one dominant colour and at most one or two trim colours; characters and hero objects take the most…",
      "The real world stays natural and muted: wood, paper, ceramic, daylight. The saturated colour belongs to the toys, which makes them pop against the room."
    ],
    "antiPatterns": [
      "Tungsten HDRI → orange whites. Use a neutral studio HDRI and a slightly cool grade.",
      "Clearcoat on a large flat baseplate reflects softboxes as a coloured wash. Make it matte.",
      "Flat, slightly jagged first renders: even light, no AO, single-sample rendering, stepped camera. Fix: softboxes + low environment, GTAO, 2× supersampling, cool grade, camera on ones.",
      "Too much aperture blurs the hero at mid distance. Scale aperture with shot size."
    ],
    "compositionChecklist": [
      "A rounded, friendly OFL face (e.g. Fredoka, in core/fonts) for titles and subtitles.",
      "Instruments: small, acoustic, playful (glockenspiel, toy piano, pizzicato, ukulele, whistling, claps, melodica); a brass or orchestral swell for scale; a heartbeat drum for suspense. Licensed…",
      "Structures: a catalogue (one build per beat, each a different object answering the same question, lined up at the end); two builders on opposite sides of the table whose builds grow toward each…",
      "In demo/: bricks.js (rounded brick/plate/round-brick geometry, studs, plastic materials with clearcoat and fingerprint roughness), actors.js (a brick-built character rig with pose objects and…"
    ],
    "renderHint": {
      "spriteTreatment": "stylized_3d",
      "shapeTreatment": "stylized_3d",
      "textTreatment": "extrude_3d",
      "castFloorShadow": true,
      "rimLightColor": "#fff3c4",
      "rimLightStrength": 0.4,
      "backgroundDofPx": 1.5,
      "parallaxStrength": 1.35,
      "shader": {
        "dofStrength": 0.26,
        "filmicStrength": 0.28,
        "celContrast": 0.2,
        "halationStrength": 0.18,
        "vignetteStrength": 0.18,
        "halationTint": [
          0.95,
          0.8,
          0.22
        ]
      }
    }
  },
  "opuscar_paper_popup": {
    "id": "opuscar_paper_popup",
    "code": "O79",
    "name": "Paper Pop-up Book",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "stylized",
    "opuscarSlug": "paper-popup",
    "opuscarNum": "79",
    "opuscarCategory": "3D & Miniature",
    "opuscarCategoryEs": "3D y Miniatura",
    "nameAlt": "纸片立体书",
    "uses": [
      "Children's books",
      "Game trailers",
      "Story films"
    ],
    "demoFilmTitle": "Pip's Paper Adventure",
    "demoFilmLogline": "A pop-up book opens on a desk; a sprite named Pip adventures through paper worlds and jumps out into ours.",
    "attribution": "Lemo-Opuscar #79 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND CC0-1.0",
    "coverImage": "./style-covers/opuscar/paper-popup.jpg",
    "tagline": "A pop-up book on a real desk becomes a stage: flat cut-paper actors with white borders perform in front of paper sets that spring up from the page, under real lamp light and a…",
    "bestFor": "Children's books, Game trailers, Story films · Demo: \"Pip's Paper Adventure\"",
    "artPhilosophy": "Two worlds in one frame. Not a papercut silhouette film (no one-colour lace, no backlight), not a 3D cartoon (nothing modelled round), not claymation (paper hinges, folds, curls and slides; it never squishes).",
    "castPolicy": "story_driven",
    "castGuidance": "Elenco narrativo al servicio de la historia en clave Paper Pop-up Book: alterna escenas con personajes integrados al medio (`characterRenderStyle: \"paper_cutout\"`) y planos de escenario/objeto sin personaje.",
    "characterRenderStyle": "paper_cutout",
    "audioProfileCode": "B2",
    "background": {
      "sourceType": "gradient",
      "color": "#f2e6cf",
      "gradientTop": "#f7eedc",
      "gradientBottom": "#dfd0b4",
      "mood": "gold"
    },
    "palette": {
      "bg": "#f2e6cf",
      "ink": "#261f18",
      "accent": "#d95641",
      "secondaryAccent": "#3b8278",
      "cardBg": "#e5d4b3"
    },
    "typography": {
      "headingFont": "Playfair Display",
      "subtitleFont": "Nunito",
      "subtitleColor": "#261f18",
      "activeWordColor": "#d95641",
      "accentWordColor": "#3b8278",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#261f18"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "card_flip_3d",
    "directionGuideFile": "opuscar/paper-popup.md",
    "creativeRules": [
      "Two worlds in one frame.",
      "The real world at human scale: a photoreal surface lit by an HDRI room, a few real objects, a macro lens (shallow focus, warm practical light, soft contact shadows).",
      "Eye-level macro track, shallow focus: being inside the story at the actors' size — a walk; a conversation; a chase",
      "On ones (60 fps suits the smooth macro camera), all a pure function of t. Paper moves stiffly; life comes from easing: back() overshoot for pop-ups, springs for things on strings, squash and stretch on characters."
    ],
    "svgCraftingRules": [
      "Real units (metres): page 0.3–0.5 m wide, actors 3–5 cm, near plane a few mm, so HDRI, shadows and depth of field behave like a real macro shot.",
      "Cut-paper finish: Canvas2D art with a dark ink outline; its silhouette dilated (drawn at many angles on several rings, recoloured source-in) into a grey cardboard edge offset slightly down (thickness) and a wide…",
      "Saturated children's-book colour, never neon; the real world stays natural and slightly warm so paper pops against it.",
      "One dominant hue family per spread, so a page turn is also a colour change; a few accents (a red, a yellow, a gold) recur across spreads to stitch the book together."
    ],
    "antiPatterns": [
      "rotation.y shows a card edge-on, then its blank back → scale.x flip. Negative scale also swaps front/back materials → draw mirrored props instead.",
      "A one-plane container hides its contents → back card + front card, contents between.",
      "Near-lens foreground pop-ups fill the frame with blur → move them or close the aperture.",
      "Rectangle shadows kill the illusion → alpha-mapped depth material on every card; tight shadow bias and a big shadow map against acne on thin cards."
    ],
    "compositionChecklist": [
      "Rounded OFL faces: a rounded sans for subtitles, bubbles, signs (e.g. Fredoka); a chunky display face for cover, banners, action words (e.g. Lilita One); a storybook serif for taglines (e.g. IM…",
      "Paper foley is the signature: page swish, cardboard thump, pop-up snap (short sine sweep + crinkle), fold and crease, pull-tab slide, footsteps as tiny taps with crinkle, slat flaps…",
      "Structures: the almanac (one spread per month or stage, each pull-tab left running so the book fills with motion); two books facing each other, characters trading objects across the gap; one…",
      "In demo/ (three.js r170 + Canvas2D): paper.js (cut finish, grain, crescent, blobs), cutmesh.js (cut mesh with paper back and cut-out shadow, strings, particles), book.js (setOpen(θ), setLeaf(u)…"
    ],
    "renderHint": {
      "spriteTreatment": "paper_cutout",
      "shapeTreatment": "paper_cutout",
      "textTreatment": "paper_sticker",
      "castFloorShadow": true,
      "paperBorderColor": "#fbf6eb",
      "backgroundDofPx": 1.4,
      "parallaxStrength": 1.45,
      "shader": {
        "paperStrength": 0.32,
        "dofStrength": 0.22,
        "halationStrength": 0.18,
        "grainStrength": 0.04,
        "vignetteStrength": 0.18,
        "halationTint": [
          0.85,
          0.34,
          0.25
        ]
      }
    }
  },
  "opuscar_tilt_shift": {
    "id": "opuscar_tilt_shift",
    "code": "O80",
    "name": "Tilt-Shift Miniature",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "stylized",
    "opuscarSlug": "tilt-shift",
    "opuscarNum": "80",
    "opuscarCategory": "3D & Miniature",
    "opuscarCategoryEs": "3D y Miniatura",
    "nameAlt": "移轴微缩",
    "uses": [
      "City promos",
      "Real estate",
      "Transport"
    ],
    "demoFilmTitle": "Toy Town Rush Hour",
    "demoFilmLogline": "Morning rush hour in a town that looks like a model: traffic, trains and tiny people.",
    "attribution": "Lemo-Opuscar #80 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/tilt-shift.jpg",
    "tagline": "A real-looking place photographed from high above with a tilted lens and a time-lapse camera, so the whole world reads as a tabletop model.",
    "bestFor": "City promos, Real estate, Transport · Demo: \"Toy Town Rush Hour\"",
    "artPhilosophy": "A place seen from high up through a tilt-shift lens: only a thin horizontal strip of the frame is sharp, everything above and below melts into blur. Not a toy or clay render (the world is photoreal, only the lens and the clock make it small), not a game's top-down view (no UI, no clean flat shading), not drone footage (the band, the saturation and the…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Tilt-Shift Miniature): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "stylized_3d",
    "audioProfileCode": "B2",
    "background": {
      "sourceType": "gradient",
      "color": "#2d4f6e",
      "gradientTop": "#6fa8dc",
      "gradientBottom": "#2b4761",
      "mood": "day"
    },
    "palette": {
      "bg": "#2d4f6e",
      "ink": "#fcf8ef",
      "accent": "#f5a623",
      "secondaryAccent": "#4ca65c",
      "cardBg": "#3d668a"
    },
    "typography": {
      "headingFont": "Outfit",
      "subtitleFont": "Figtree",
      "subtitleColor": "#f8fafc",
      "activeWordColor": "#f5a623",
      "accentWordColor": "#4ca65c",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": true,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "dof_blur_cross",
    "directionGuideFile": "opuscar/tilt-shift.md",
    "creativeRules": [
      "A place seen from high up through a tilt-shift lens: only a thin horizontal strip of the frame is sharp, everything above and below melts into blur.",
      "The eye reads that as a macro shot of something small, so the world becomes a model.",
      "High oblique wide, very slow slide: a whole system at a glance — setting a place; routine; many small actors",
      "Time-lapse stutter is the soul of the style. In fast-forward the whole world (vehicles, people, lights, sun) updates at a low rate and holds each position for several frames (8 Hz = 3 frames at 24 fps); choose the…"
    ],
    "svgCraftingRules": [
      "Vantage: always high. Oblique views at roughly 45–55° pitch from 100–200 m with a moderately long lens (~27–30° vertical FOV); straight top-down for the most \"board game\" look. Real tilt-shift is never shot from…",
      "Blur band (demo/post.js): physical depth of field mixed with a screen-space band. CoC in pixels = mix(aper·(1/focus − 1/z), sign(dy)·amp·(max(0,|dy|−w)/0.5)^1.2, mix), clamped (~30 px). Put the band on the…",
      "Saturated, sunny, \"freshly painted model\": a pale warm ground of buildings with a few candy accents, very saturated greens, dark ground surfaces so white markings and vehicles pop.",
      "Shadows stay blue and clean, never grey. Night and dawn are the only low-saturation states; dawn must read as early morning (a warm low fill from the sunrise side, few lit windows), not midnight."
    ],
    "antiPatterns": [
      "Tall buildings plus shallow pitch hide the ground → low to mid-rise buildings, pitch 45°+.",
      "The subject hides in a canyon or behind a facade → route it on the camera side and let the band follow it.",
      "Instance caps silently drop actors → cull by distance from the camera (≈ 4× camera height) and raise the cap.",
      "Simulated vehicles stop short of lines (the jam gap) → subtract it where the story needs contact."
    ],
    "compositionChecklist": [
      "Subtitles belong to the world's own signage: a panel in the graphic language of the place's signs (road sign, platform board, harbour notice…), an open sign-revival font (Overpass, OFL, is a…",
      "Ensemble: tuned percussion carries the style (marimba, glockenspiel, vibraphone, woodblocks, kalimba, celesta), pulse-based and minimalist (Reich grammar: phasing, voices added one at a time…",
      "Structures: one day, dawn to night (a single locked vantage, the sun and the shadows sweep, one shop's light the last to go out); the relay (the band hands attention from actor to actor across…",
      "In demo/: post.js (tilt-shift DOF: band + physical, grade; band.follow), city.js (procedural town, facade shader, sign), geo.js (merged geometry), sky.js (clock → sun, sky, fog, env map)…"
    ],
    "renderHint": {
      "spriteTreatment": "diorama_25d",
      "shapeTreatment": "stylized_3d",
      "textTreatment": "clean",
      "castFloorShadow": true,
      "backgroundDofPx": 2.6,
      "parallaxStrength": 1.4,
      "shader": {
        "dofStrength": 0.56,
        "dofFocusY": 0.54,
        "filmicStrength": 0.3,
        "celContrast": 0.2,
        "halationStrength": 0.2,
        "vignetteStrength": 0.2,
        "halationTint": [
          0.96,
          0.65,
          0.14
        ]
      }
    }
  },
  "opuscar_lowpoly_island": {
    "id": "opuscar_lowpoly_island",
    "code": "O81",
    "name": "Low-poly Isometric Island",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "stylized",
    "opuscarSlug": "lowpoly-island",
    "opuscarNum": "81",
    "opuscarCategory": "3D & Miniature",
    "opuscarCategoryEs": "3D y Miniatura",
    "nameAlt": "低多边形等距",
    "uses": [
      "Game trailers",
      "World building",
      "Calm content"
    ],
    "demoFilmTitle": "The Island That Grew",
    "demoFilmLogline": "An island and its village grow tile by tile from an empty sea, each tile a note, into a starry night.",
    "attribution": "Lemo-Opuscar #81 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/lowpoly-island.jpg",
    "tagline": "A tiny faceted world seen through an orthographic isometric lens: everything is a geometric block, and everything that appears arrives with a bounce and a note.",
    "bestFor": "Game trailers, World building, Calm content · Demo: \"The Island That Grew\"",
    "artPhilosophy": "A miniature world built from flat-shaded low-poly geometry (hexagonal tile columns, box buildings with prism roofs, cone and icosahedron trees) floating in a faceted sea or void, watched by an orthographic camera at an… Not a voxel game (no cubes-of-cubes, no pixel texture), not a tilt-shift photograph of a real place (no perspective, no photo detail), not…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Low-poly Isometric Island): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "stylized_3d",
    "audioProfileCode": "B2",
    "background": {
      "sourceType": "gradient",
      "color": "#2d5e88",
      "gradientTop": "#7ebce6",
      "gradientBottom": "#2c5d85",
      "mood": "day"
    },
    "palette": {
      "bg": "#2d5e88",
      "ink": "#fbf8f2",
      "accent": "#f2b866",
      "secondaryAccent": "#5fb89c",
      "cardBg": "#3e76a3"
    },
    "typography": {
      "headingFont": "Outfit",
      "subtitleFont": "Nunito",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#f2b866",
      "accentWordColor": "#5fb89c",
      "strokeColor": "#0b0c10",
      "strokeWidth": 2,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "depth_zoom_3d",
    "directionGuideFile": "opuscar/lowpoly-island.md",
    "creativeRules": [
      "A miniature world built from flat-shaded low-poly geometry (hexagonal tile columns, box buildings with prism roofs, cone and icosahedron trees) floating in a faceted sea or void, watched by an orthographic camera…",
      "No perspective and no horizon: distance dissolves into a screen-space sky gradient, so the world looks like a model suspended in colour.",
      "Turntable (azimuth sweep): the thing seen from every side — building; inspecting; a product assembled",
      "On ones (24 fps), smooth. The charm is in the arrival curves, not stepping."
    ],
    "svgCraftingRules": [
      "Geometry (world unit = one hex tile's circumradius): pointy-top hexagonal columns (CylinderGeometry(r, r, h, 6)), axial → world x = √3(q + r/2), z = 1.5 r. Terrain height encodes material (sand low, grass, hills…",
      "Props are primitive assemblies: boxes, prisms, low-segment cylinders and cones, icosahedra at detail 0, pinched boxes. Emissive parts (windows, lamps) get their own material per object so they can light…",
      "Pastel, low contrast, a handful of hues: one ground family (sand/grass/earth or its equivalent), one neutral rock, and a small set of wall and roof colours repeated across buildings.",
      "Time of day is a keyframed set of colours (zenith, horizon, deep, shallow, sun colour, intensity, elevation, azimuth), interpolated. Day is airy and cool; dusk warms the horizon; night desaturates everything…"
    ],
    "antiPatterns": [
      "perspectiveDepthToViewZ in shared post code is wrong for an orthographic camera → orthographicDepthToViewZ.",
      "GTAO renders sprites and transparent objects as solid quads → hide them during the AO pass; set visible = false at zero opacity.",
      "Side column and top cap sharing one plane → z-fighting → sink the column.",
      "A double-sided additive cone reads as two white lines → a camera-facing Gaussian ribbon + halo."
    ],
    "compositionChecklist": [
      "Geometric OFL sans faces: a rounded one for subtitles (e.g. Quicksand 600), a geometric caps face with wide tracking for titles (e.g. Josefin Sans).",
      "Music can be event-driven: growth events carry a note, and the score synthesizes each one at its exact time, so the picture writes the tune. Pitched percussion suits the facets: marimba…",
      "Structures: erosion (a finished world loses pieces one by one, each removal a falling note, until only the essential piece remains); two worlds side by side trading pieces across a gap until…",
      "In demo/ (three.js): world.js (hex layout, primitive props, growth schedule → events with notes, arrival curves), sea.js (faceted wave shader, shallow map, beam-lit water), post.js (ortho post…"
    ],
    "renderHint": {
      "spriteTreatment": "stylized_3d",
      "shapeTreatment": "stylized_3d",
      "textTreatment": "extrude_3d",
      "castFloorShadow": true,
      "rimLightColor": "#ffe7b8",
      "rimLightStrength": 0.36,
      "backgroundDofPx": 1.2,
      "parallaxStrength": 1.4,
      "shader": {
        "dofStrength": 0.2,
        "filmicStrength": 0.26,
        "celContrast": 0.14,
        "halationStrength": 0.24,
        "vignetteStrength": 0.16,
        "halationTint": [
          0.95,
          0.72,
          0.4
        ]
      }
    }
  },
  "opuscar_glass_product": {
    "id": "opuscar_glass_product",
    "code": "O82",
    "name": "Glass Product Render",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "stylized",
    "opuscarSlug": "glass-product",
    "opuscarNum": "82",
    "opuscarCategory": "3D & Miniature",
    "opuscarCategoryEs": "3D y Miniatura",
    "nameAlt": "玻璃质感产品",
    "uses": [
      "Product launches",
      "Consumer tech",
      "Beauty"
    ],
    "demoFilmTitle": "Aura — Hear the Light",
    "demoFilmLogline": "Unboxing and close-ups of Aura, fictional glass earbuds, in strip-light sweeps and caustics.",
    "attribution": "Lemo-Opuscar #82 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/glass-product.jpg",
    "tagline": "Launch-film product rendering in transparent and frosted glass: a dark-field studio, strip-light sweeps, dispersion, caustics, light travelling inside the object, slow exploded…",
    "bestFor": "Product launches, Consumer tech, Beauty · Demo: \"Aura — Hear the Light\"",
    "artPhilosophy": "A single hero object of glass, metal and light floating in an infinite black studio. Not a white-cyclorama catalogue shot, not a wireframe HUD, not a keynote slide: material and light are the subject.",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Glass Product Render): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "stylized_3d",
    "audioProfileCode": "B3",
    "background": {
      "sourceType": "gradient",
      "color": "#0d0f14",
      "gradientTop": "#1f2430",
      "gradientBottom": "#090b0f",
      "mood": "ice"
    },
    "palette": {
      "bg": "#0d0f14",
      "ink": "#f4f7fb",
      "accent": "#64d2ff",
      "secondaryAccent": "#c0a6ff",
      "cardBg": "#1b1f29"
    },
    "typography": {
      "headingFont": "Outfit",
      "subtitleFont": "Inter",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#64d2ff",
      "accentWordColor": "#c0a6ff",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "dof_blur_cross",
    "directionGuideFile": "opuscar/glass-product.md",
    "creativeRules": [
      "A single hero object of glass, metal and light floating in an infinite black studio.",
      "Long strips behind and beside it turn clear glass into a thin white outline with rainbow edges; the internals show through as in a display case.",
      "Sweep over a dark object, slow push: Contour before content — an unknown thing; a before-state",
      "Everything moves on ones (24 fps), eased: ease-in-out for camera orbits, ease-out for parts decelerating into a float, ease-in for a snap back."
    ],
    "svgCraftingRules": [
      "Studio = a strip-light scene, not an HDRI. Photo-studio HDRIs contain windows and clutter that print as messy streaks on glass. Build a tiny black scene of emissive planes and bake it to PMREM every frame…",
      "Clear glass: MeshPhysicalMaterial, transmission 1, roughness ≈ 0.015, IOR ≈ 1.5, thickness sets lensing (thicker = stronger), dispersion on (three r163+), near-neutral attenuation, side: DoubleSide so other glass…",
      "The world is neutral: black, greys, the white of strip reflections, the metals' own tints.",
      "One accent colour family, reserved for light (emission, caustic rings, the dispersion line on UI), optionally drifting between two neighbouring hues with age or energy. Examples: ice blue → soft violet; amber →…"
    ],
    "antiPatterns": [
      "A manually updated mirror uses last frame's camera → call scene.updateMatrixWorld(); camera.updateMatrixWorld() first; the transmission pre-pass re-renders it → no-op its onBeforeRender, update once per frame.",
      "A coloured emitter inside frosted glass tints the whole object; idle glow under a lens dome becomes a pale blob; AgX turns accents white; frosted glass on black is black; mirror chrome becomes a white disc → the…",
      "An exploded view seen perpendicular to its axis is edge-on lines → axis ~40° to camera.",
      "Pure profiles read as simple shapes (mushrooms, pot lids) → 3/4 views, lids upright behind."
    ],
    "compositionChecklist": [
      "Subtitles are a slab of frosted glass: a centred rounded bar filled with the live frame blurred (filter: blur() brightness() on the WebGL canvas, preserveDrawingBuffer: true), a little cool…",
      "Minimal electronic, never piano-and-strings. Timbres, as options: bowed-glass or wet-finger tones, granular crystal clouds, glass bells and FM glass plucks, a filtered tick grid for precision…",
      "Structures: a line-up (three variants compared by what glows inside); a day in light (one object through morning, noon and night, the strip kit rotating around it); material stack (one layer…",
      "In demo/: studio.js (strip env baked per frame, sweep, background, floor mirror + caustics + rings), product.js (glass / frosted / metal / guide materials, comet-pulse shader, explode())…"
    ],
    "renderHint": {
      "spriteTreatment": "true_3d",
      "shapeTreatment": "stylized_3d",
      "textTreatment": "clean",
      "rimLightColor": "#a8e4ff",
      "rimLightStrength": 0.52,
      "backgroundDofPx": 1.4,
      "parallaxStrength": 1.3,
      "shader": {
        "filmicStrength": 0.46,
        "anamorphicStrength": 0.3,
        "halationStrength": 0.34,
        "chromaPx": 0.65,
        "vignetteStrength": 0.24,
        "halationTint": [
          0.39,
          0.82,
          1
        ]
      }
    }
  },
  "opuscar_memphis_diorama": {
    "id": "opuscar_memphis_diorama",
    "code": "O83",
    "name": "Memphis Diorama",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "stylized",
    "opuscarSlug": "memphis-diorama",
    "opuscarNum": "83",
    "opuscarCategory": "3D & Miniature",
    "opuscarCategoryEs": "3D y Miniatura",
    "nameAlt": "孟菲斯微缩景观",
    "uses": [
      "Web heroes",
      "Ambient loops",
      "Seasons"
    ],
    "demoFilmTitle": "Four Seasons in Pomelo Town",
    "demoFilmLogline": "One river bend, four seasons, one take; each turns when the big tree squats and springs back.",
    "attribution": "Lemo-Opuscar #83 — EianLu & Lemomo (LemoLab) · Cover sources: 2026 EianLu",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/memphis-diorama.jpg",
    "tagline": "A place built as a tabletop model: on warm white paper an organic, grainy frame grows open, and inside it a small world in flat Memphis colours, ink outlines, hard purple shadows…",
    "bestFor": "Web heroes, Ambient loops, Seasons · Demo: \"Four Seasons in Pomelo Town\"",
    "artPhilosophy": "Paper and a grainy frame. A warm white ground; the picture lives in a rounded, organic frame whose edge dissolves into grain. It grows open from the centre at the start and draws back in at the end. Not character animation: nobody acts. Code-made faces, gestures, getting in and out of cars always look stiff, so this style never shows them. Not an isometric…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Memphis Diorama (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "stylized_3d",
    "audioProfileCode": "B6",
    "background": {
      "sourceType": "gradient",
      "color": "#25214a",
      "gradientTop": "#342e66",
      "gradientBottom": "#1d193b",
      "mood": "day"
    },
    "palette": {
      "bg": "#25214a",
      "ink": "#fffcf6",
      "accent": "#ffd36e",
      "secondaryAccent": "#ff7eb3",
      "cardBg": "#363069"
    },
    "typography": {
      "headingFont": "Poppins",
      "subtitleFont": "Nunito",
      "subtitleColor": "#f8fafc",
      "activeWordColor": "#ffd36e",
      "accentWordColor": "#ff7eb3",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": true,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "parallax_wipe_25d",
    "directionGuideFile": "opuscar/memphis-diorama.md",
    "creativeRules": [
      "Paper and a grainy frame. A warm white ground; the picture lives in a rounded, organic frame whose edge dissolves into grain. It grows open from the centre at the start and draws back in at the end.",
      "Memphis flat colour. Saturated primaries plus pastels, flat fills, no gradients; a deep-indigo ink outline; small patterns tiled on surfaces (dots, stripes, zigzags, terrazzo flecks, halftone).",
      "Prefer one continuous take, slow enough that the viewer can stop and look at any corner. When a long take must hold a composition, ease the camera speed down instead of letting the place drift out of frame.",
      "60 fps, every frame moves; no stepping, no jitter. The frame's grain boils at 12 fps, which is the only thing on twos."
    ],
    "svgCraftingRules": [
      "Three tones only: the top face is the brightest, sun-facing sides keep the base colour, the faces turned away drop to about ×0.5–0.95. Hard edges between faces, never smooth shading.",
      "Hard shadows, never blurred, tinted cool purple (shadow ≈ base × (0.70, 0.58, 0.90)); the sun direction never changes within a film.",
      "The ground outside the frame is always warm white #FFFCF6; nothing else is drawn there.",
      "5–7 saturated hues + 2–3 pastels carry the picture. Ink #25214A is only for outlines, type, tyres and window frames."
    ],
    "antiPatterns": [
      "Code-made people look stiff close up: keep them small and far; no acting",
      "Day looks grey, not healing: raise saturation, warm it; shadows go purple, not grey",
      "Yellows turn olive at night: shift by luminance toward violet; give warm objects their own night colour",
      "Colours sprinkled at random look dirty: cluster by area, control each hue's share"
    ],
    "compositionChecklist": [
      "Three centred lines under the frame: line 1, the title, Chinese and English, weight 600, about 25 px, dark; line 2, one sentence, weight 400, about 18 px, grey; line 3, small data (time, solar…",
      "Warm, gentle and continuous: piano, Rhodes-like electric piano, marimba, celesta, music box, soft synth bass, a warm pad, brushes and shaker. A quiet stretch can be piano and pad alone.",
      "Structures: one take that loops (a square at the same hour every day, ten seconds that join end to start); the same place in four states (a market at dawn, noon, dusk, night); whole view →…",
      "Engine, not story. memphis.js and people.js hold no place, season or timeline: copy them into your project folder whenever you like, before your treatment too. main.js is the demo's film (its…"
    ],
    "renderHint": {
      "spriteTreatment": "stylized_3d",
      "shapeTreatment": "stylized_3d",
      "textTreatment": "extrude_3d",
      "castFloorShadow": true,
      "rimLightColor": "#ffd36e",
      "rimLightStrength": 0.36,
      "backgroundDofPx": 1.1,
      "parallaxStrength": 1.4,
      "shader": {
        "dofStrength": 0.18,
        "celContrast": 0.16,
        "halationStrength": 0.18,
        "vignetteStrength": 0.14,
        "halationTint": [
          1,
          0.83,
          0.43
        ]
      }
    }
  },
  "opuscar_isometric_picture_book": {
    "id": "opuscar_isometric_picture_book",
    "code": "O84",
    "name": "Isometric People Scene",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "stylized",
    "opuscarSlug": "isometric-picture-book",
    "opuscarNum": "84",
    "opuscarCategory": "3D & Miniature",
    "opuscarCategoryEs": "3D y Miniatura",
    "nameAlt": "等距小人场景",
    "aka": [
      "Isometric Picture Book",
      "等距绘本"
    ],
    "uses": [
      "Everyday rules",
      "Queues",
      "Comparisons"
    ],
    "demoFilmTitle": "Seventy-Two Seats",
    "demoFilmLogline": "Travellers board an isometric plane, and the order shows why one way is nearly twice as fast.",
    "attribution": "Lemo-Opuscar #84 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/isometric-picture-book.jpg",
    "tagline": "A calm explainer of an everyday rule, set in one real place drawn in true isometric with flat colour: small faceless people seen from behind do the thing in order, while serif…",
    "bestFor": "Everyday rules, Queues, Comparisons · Demo: \"Seventy-Two Seats\"",
    "artPhilosophy": "One real place, full bleed. A platform, a gate, a cabin, a crossing, a counter: the ground runs off every edge of the frame. No floating board, no frame line, no vignette. A topic that travels (a parcel, a route, a… Not Isometric Infographic: that style builds a model on a floating board over a dot lattice and labels it with sans-serif pins, icon…",
    "castPolicy": "story_driven",
    "castGuidance": "Elenco narrativo al servicio de la historia en clave Isometric People Scene: alterna escenas con personajes integrados al medio (`characterRenderStyle: \"cozy_minimal\"`) y planos de escenario/objeto sin personaje.",
    "characterRenderStyle": "cozy_minimal",
    "audioProfileCode": "B2",
    "background": {
      "sourceType": "gradient",
      "color": "#f1e8d8",
      "gradientTop": "#f6efe1",
      "gradientBottom": "#e4d6bf",
      "mood": "gold"
    },
    "palette": {
      "bg": "#f1e8d8",
      "ink": "#2a2e29",
      "accent": "#d0573a",
      "secondaryAccent": "#3d6b59",
      "cardBg": "#e5d8c2"
    },
    "typography": {
      "headingFont": "Nunito",
      "subtitleFont": "Nunito",
      "subtitleColor": "#2a2e29",
      "activeWordColor": "#d0573a",
      "accentWordColor": "#3d6b59",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#2a2e29"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "dissolve",
    "directionGuideFile": "opuscar/isometric-picture-book.md",
    "creativeRules": [
      "One real place, full bleed. A platform, a gate, a cabin, a crossing, a counter: the ground runs off every edge of the frame. No floating board, no frame line, no vignette. A topic that travels (a parcel, a route…",
      "People are the diagram. Slim figures seen from behind, no faces and no hands, move only when the rule says so. Who moves first, who waits, who sits is the information.",
      "slow drift and push (≈ 6–8 % zoom): calm attention on one rule — a call, a waiting room, a hold to read",
      "30 fps, on ones (pass --fps 30 to the render and to mux.sh): crowds and walks are judged frame by frame (§9), and the check assumes this rate."
    ],
    "svgCraftingRules": [
      "True isometric (axes at 30°), Canvas 2D, painter's sort. Every solid and every person is sorted by its floor footprint (x + y at floor level), never by the centre of its box: a seat back sorted by its centre…",
      "Solids are flat-shaded in three tones per colour: top lifted toward warm paper, +y face the base colour, +x face dropped toward a warm umber. Curved bodies (a fuselage, a column) are faceted and quantised to the…",
      "A warm paper neutral for every ground (outdoor concrete a touch cooler, indoor carpet a touch warmer), one dark ink, one accent reserved for the rule (the key character, the \"stand here\" outline, arrows, a lit…",
      "The accent never decorates; it appears only where the rule is. It stays small because its rarity is what makes the eye go to it: many frames carry none at all. A path in the accent marks the stretch being…"
    ],
    "antiPatterns": [
      "Anything raised by H metres hides what lies behind it (toward −x behind a face that looks +x, toward −y behind a face that looks +y): floor up to H metres back from a long edge, and a person standing there loses…",
      "A path that zigzags (turning at every vehicle or doorway) reads as noise; routes run along the world axes with few right-angle turns, and the walker or vehicle on them heads away from the camera (see the back-view…",
      "A crowd folded into a serpentine reads as a solid block; one straight line reads as order. Numbers on the floor beside each person need spacing wide enough for the label (about 1 m).",
      "People walking toward the camera show a back view that looks wrong; route walks up-left, up-right or across."
    ],
    "compositionChecklist": [
      "Chinese: a serif (Noto Serif SC, 700 for keywords, 500 for particles); Latin and numerals: a book serif (Newsreader). Open-licence fonts only, subset to the characters used.",
      "Soft upright piano and vibraphone; a vibraphone note per landing character (keywords louder, the accent doubled on glockenspiel); pizzicato and shaker when people walk.",
      "Structures: one rule shown right once; the same group doing it two ways and compared (rewind between); a day in one place as five small rules; one thing travelling through several stops, one…",
      "World: metres; x runs down-right on screen, y down-left, z up; depth toward the viewer is x + y + z. kit.js exports one shared iso: set iso.g = g and iso.cam = { x, y, z, k } each frame (k =…"
    ],
    "renderHint": {
      "spriteTreatment": "diorama_25d",
      "shapeTreatment": "handdrawn",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "castFloorShadow": true,
      "parallaxStrength": 1.3,
      "shader": {
        "paperStrength": 0.28,
        "dofStrength": 0.14,
        "halationStrength": 0.16,
        "grainStrength": 0.04,
        "vignetteStrength": 0.12,
        "halationTint": [
          0.82,
          0.34,
          0.23
        ]
      }
    }
  },
  "opuscar_crayon_world": {
    "id": "opuscar_crayon_world",
    "code": "O85",
    "name": "Crayon World 3D",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "stylized",
    "opuscarSlug": "crayon-world",
    "opuscarNum": "85",
    "opuscarCategory": "3D & Miniature",
    "opuscarCategoryEs": "3D y Miniatura",
    "nameAlt": "蜡笔立体世界",
    "uses": [
      "Short stories",
      "Tributes",
      "Journeys"
    ],
    "demoFilmTitle": "The Butterfly",
    "demoFilmLogline": "A first-person flight over a crayon village to one flower in an old man's garden; then his eyes, and what he says.",
    "attribution": "Lemo-Opuscar #85 — 2nd1st & Lemomo (LemoLab) · Cover sources: 2026 2nd1st",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/crayon-world.jpg",
    "tagline": "A whole world built in 3D and redrawn in wax crayon, by a child's hand, twelve times a second, while a camera moves through it: real depth and parallax, a flight or a walk in…",
    "bestFor": "Short stories, Tributes, Journeys · Demo: \"The Butterfly\"",
    "artPhilosophy": "A real 3D place, drawn. The world is modelled in simple primitives and seen through a perspective camera; the 3D render never reaches the screen. Each frame its shapes are traced and drawn again in crayon: outlines… Not Crayon Picture Book: that style is a flat page drawn while you watch, the camera moving over the paper, a watercolour wash, narration…",
    "castPolicy": "story_driven",
    "castGuidance": "Elenco narrativo al servicio de la historia en clave Crayon World 3D: alterna escenas con personajes integrados al medio (`characterRenderStyle: \"cozy_minimal\"`) y planos de escenario/objeto sin personaje.",
    "characterRenderStyle": "cozy_minimal",
    "audioProfileCode": "B2",
    "background": {
      "sourceType": "gradient",
      "color": "#f3ecde",
      "gradientTop": "#c4dcf2",
      "gradientBottom": "#f3ecde",
      "mood": "day"
    },
    "palette": {
      "bg": "#f3ecde",
      "ink": "#2a243d",
      "accent": "#c8452f",
      "secondaryAccent": "#6cb24a",
      "cardBg": "#e6dcc6"
    },
    "typography": {
      "headingFont": "Nunito",
      "subtitleFont": "Nunito",
      "subtitleColor": "#2a243d",
      "activeWordColor": "#c8452f",
      "accentWordColor": "#6cb24a",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#2a243d"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "dof_blur_cross",
    "directionGuideFile": "opuscar/crayon-world.md",
    "creativeRules": [
      "A real 3D place, drawn. The world is modelled in simple primitives and seen through a perspective camera; the 3D render never reaches the screen. Each frame its shapes are traced and drawn again in crayon…",
      "The paper never moves. The sheet is the screen: tooth, emboss and vignette stay put while the world turns behind them. Depth comes from overlap, size and parallax, never from shading gradients or fog.",
      "First person, gaze leads: We are someone; what they look at is what matters — a memory; a visit; a stranger arriving",
      "Drawings step at 12 per second; the film is rendered at 24 fps (each drawing held for two frames)."
    ],
    "svgCraftingRules": [
      "Two passes per frame. (1) An invisible half-resolution render: region id (R), light (G), depth. (2) Marching squares trace each region into smoothed rings; crayon strokes are drawn from them into Canvas2D pressure…",
      "A region is a drawing recipe, not a material: crayon colour, pressure, hatching angle, row gap and width, overshoot, outline width (0 = none), layer group, and whether its dark side gets a second, denser pass.",
      "A box of about a dozen crayons. One dark outline colour (indigo, plum or dark brown), never black. Value comes from pressure and a dark-side pass, not from more hues.",
      "The sky is a light-pressure cross-hatch so the paper shows through; the ground is lighter than the things standing on it."
    ],
    "antiPatterns": [
      "The camera passes inside a solid (a hill, a roof) → clamp its height above the terrain and check flight paths against every big shape.",
      "A pop where two camera phases meet (waking, take-off, landing) → derive each phase's position from the same rest pose; ease clearances in instead of clamping them on.",
      "Smoothing a look-at point near the camera whips the view → smooth the direction.",
      "State carried between frames breaks parallel rendering → recompute smoothed values from the shot's start each frame."
    ],
    "compositionChecklist": [
      "Words are printed on the page: a handwriting face in the outline colour, written in a character at a time, sitting on blank paper. Never a speech bubble, a box or a plate.",
      "Small wooden and metal-toothed instruments, no strings or grand piano: music box, nylon guitar picking, clarinet or bassoon long notes, recorder or flute as the singing voice, glockenspiel for…",
      "Structures: a walk to school, every morning of one year (the same route, the seasons changing the crayon box); two first-person halves that meet (one person walks in, the other walks out, the…",
      "In demo/engine/: npr.js (region(o) a drawing recipe, mesh(geo, reg) a 3D mesh drawn with it, makeNPR(), snap(N, scene, cam) the analysis render, shapes(S) the traced rings and dark-side rings…"
    ],
    "renderHint": {
      "spriteTreatment": "handdrawn",
      "shapeTreatment": "handdrawn",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "castFloorShadow": true,
      "backgroundDofPx": 1.2,
      "parallaxStrength": 1.4,
      "shader": {
        "paperStrength": 0.38,
        "boilStrength": 0.24,
        "dofStrength": 0.18,
        "grainStrength": 0.06,
        "vignetteStrength": 0.12
      }
    }
  },
  "opuscar_satellite_briefing": {
    "id": "opuscar_satellite_briefing",
    "code": "O86",
    "name": "Satellite Briefing",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "satellite-briefing",
    "opuscarNum": "86",
    "opuscarCategory": "Instruments & Evidence",
    "opuscarCategoryEs": "Instrumentos y Evidencia",
    "nameAlt": "卫星简报",
    "uses": [
      "Climate",
      "News explainers",
      "Geography"
    ],
    "demoFilmTitle": "The Map Still Says Sea",
    "demoFilmLogline": "A satellite follows the map to the Aral Sea and finds a desert; only the part someone dammed came back.",
    "attribution": "Lemo-Opuscar #86 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND LicenseRef-PublicDomain",
    "coverImage": "./style-covers/opuscar/satellite-briefing.jpg",
    "tagline": "Real satellite imagery of a real place, graded down to an analyst's grey, with thin white measurement lines drawn on the ground: a lock-on reticle, outlines, a range line, one…",
    "bestFor": "Climate, News explainers, Geography · Demo: \"The Map Still Says Sea\"",
    "artPhilosophy": "The ground is a photograph: real, licence-clean, georeferenced satellite or aerial imagery of the actual place. Nothing on the ground is drawn, stylised or generated. Not Data Storytelling (a chart on paper), not Sci-fi Hologram HUD (no glowing wireframes or invented chrome), not Blueprint, not Isometric Infographic (real nadir or oblique views, no…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Satellite Briefing): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B4",
    "background": {
      "sourceType": "gradient",
      "color": "#070b0e",
      "gradientTop": "#10181f",
      "gradientBottom": "#05080a",
      "mood": "night"
    },
    "palette": {
      "bg": "#070b0e",
      "ink": "#f2f5f6",
      "accent": "#ffbe55",
      "secondaryAccent": "#5ec4d4",
      "cardBg": "#11191f"
    },
    "typography": {
      "headingFont": "Space Grotesk",
      "subtitleFont": "JetBrains Mono",
      "subtitleColor": "#f8fafc",
      "activeWordColor": "#ffbe55",
      "accentWordColor": "#5ec4d4",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "zoom_through",
    "directionGuideFile": "opuscar/satellite-briefing.md",
    "creativeRules": [
      "The ground is a photograph: real, licence-clean, georeferenced satellite or aerial imagery of the actual place. Nothing on the ground is drawn, stylised or generated.",
      "Two layers, two truths: the imagery is what the satellite saw; the hairlines are what the analyst measured. Marks are thin, white, sparse, and sit on real coordinates.",
      "Oblique orbit, limb in frame: scale, context, distance — an opening; a return; a title card",
      "The camera never stops: distance interpolates in log space, segments ease, holds keep a 2–5 % creep or a slow rotation. No frozen frame longer than a second."
    ],
    "svgCraftingRules": [
      "Plates: georeferenced rasters with a lon/lat box, sampled in a shader where the camera ray hits the ground, nested by resolution (world → region → detail) with feathered edges so finer plates dissolve in as the…",
      "Globe: ray–sphere from a perspective camera, a thin atmosphere rim, limb shading at orbit only; compute |C|² − R² in double precision (float32 fails below a few tens of km).",
      "Neutral ground: grey, roughly 3–65 % in value. White means measured.",
      "One accent (warm, e.g. amber) for the single reading on screen, never decoration."
    ],
    "antiPatterns": [
      "Licences: not usable: Google Earth/Maps, Bing, Esri World Imagery, Mapbox Satellite, Planet, Maxar, news photos, AI-generated imagery. EOX Sentinel-2 cloudless is CC BY 4.0 only for 2016 (2018 onward is NC). Raw…",
      "Finding imagery for a new place: search by bounding box and date in the Planetary Computer STAC (Landsat C2, Sentinel-2 L2A; no account) or USGS EarthExplorer; MODIS/VIIRS and Blue Marble from NASA GIBS…",
      "Seams: paths imaged on other days disagree. One date per path, each scene gain-matched on stable land, feathered overlaps, holes filled from the same year only.",
      "Old sensors: Landsat MSS (to 1992) has no blue or SWIR and drops scan lines: nearest-neighbour resampling, near-zero rows as nodata filled from same-year scenes, scan-angle streaks cleaned on land only. Inspect…"
    ],
    "compositionChecklist": [
      "Roles: a light condensed grotesk for the reading (96–130 px, e.g. Barlow Condensed); a monospace for instruments and dates (20–34 px, e.g. IBM Plex Mono); a sans for labels in the film's…",
      "Telemetry: FM pings (a lock-on ping worth bringing back), dry ticks on the grid that divide to accelerate, noise scans (rising for a rewind, falling forward), servo whines, a ratchet for a…",
      "Structures: a locked time-lapse of one place ending in a push-in; a river followed from source to mouth with a reading at each stop; two places compared at one scale with whip pans.",
      "demo/engine.js: makeCamera({lat, lon, d, tilt, heading, sx, sy}), project() / unproject(), the WebGL2 plate shader (nested plates, time scans, growth map, analyst grade, printed-map layer, whip…"
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "shader": {
        "filmicStrength": 0.22,
        "celContrast": 0.18,
        "grainStrength": 0.04,
        "vignetteStrength": 0.26
      }
    }
  },
  "opuscar_briefing_board": {
    "id": "opuscar_briefing_board",
    "code": "O87",
    "name": "Engineering Briefing Board",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "briefing-board",
    "opuscarNum": "87",
    "opuscarCategory": "Instruments & Evidence",
    "opuscarCategoryEs": "Instrumentos y Evidencia",
    "nameAlt": "工程简报板",
    "uses": [
      "Engineering",
      "Option comparisons",
      "Briefings"
    ],
    "demoFilmTitle": "The Ship Decides",
    "demoFilmLogline": "Four bridge types are tested on one briefing wall, and the ship that must pass under picks the winner.",
    "attribution": "Lemo-Opuscar #87 — Lemomo (LemoLab) · Cover sources: BAW – Bundesanstalt für Wasserbau, Russ (\"Bear mountain bridge west II\")",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND CC-BY-2.0 AND CC0-1.0 AND LicenseRef-PublicDomain",
    "coverImage": "./style-covers/opuscar/briefing-board.jpg",
    "tagline": "One real whiteboard wall, filmed: window light on enamel, ghosts of erased marker, frame and tray. Cut-out photographs of real things land on it with weight; tags, magnets, a…",
    "bestFor": "Engineering, Option comparisons, Briefings · Demo: \"The Ship Decides\"",
    "artPhilosophy": "A physical board in a room: enamel, window falloff, a sliding reflection, ghosts of earlier work, frame and tray. Not Whiteboard Explainer (a hand drawing line art on a flat page): the board is a filmed object, subjects are photographs. Not Data Storytelling: comparisons are dimension lines in real units beside real objects. Not a keynote: no headers…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Engineering Briefing Board): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B1",
    "background": {
      "sourceType": "gradient",
      "color": "#ecebe6",
      "gradientTop": "#f4f3ef",
      "gradientBottom": "#e0ded7",
      "mood": "day"
    },
    "palette": {
      "bg": "#ecebe6",
      "ink": "#24262b",
      "accent": "#c83b2e",
      "secondaryAccent": "#2b6cb0",
      "cardBg": "#dedcd5"
    },
    "typography": {
      "headingFont": "Oswald",
      "subtitleFont": "JetBrains Mono",
      "subtitleColor": "#24262b",
      "activeWordColor": "#c83b2e",
      "accentWordColor": "#2b6cb0",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": false,
      "pillColor": "#24262b"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "slide_left",
    "directionGuideFile": "opuscar/briefing-board.md",
    "creativeRules": [
      "A physical board in a room: enamel, window falloff, a sliding reflection, ghosts of earlier work, frame and tray.",
      "Real things on it: cut-out photographs of the real objects, a few millimetres off the board, shadowed by one window, parallaxing. They are evidence: never a generated image presented as a real object.",
      "Ride a line (with the pen or a dimension): measuring; \"how far does it go?\" — lengths compared; a route; a timeline",
      "24 fps on ones; nothing is stepped."
    ],
    "svgCraftingRules": [
      "Board (z 0): procedural enamel, wiped ghost strokes, smudges, a window falloff, a sliding diagonal reflection; the frame shadows a warm grey wall.",
      "Ink (multiply): flat colour at about 90 %, lighter core, round caps, a wet-tip glint on the stroke being drawn. Lettering: a marker font revealed glyph by glyph with seeded tilt and baseline jitter. Erasing leaves…",
      "Ground: the enamel and its light falloff; the wall around is neutral warm grey.",
      "Ink: graphite = names, rules, facts; blue = water and measurement (dimensions, projection lines, measured numbers); red = the decision (a rejection, the key word of a verdict, the one mark to notice); grey for…"
    ],
    "antiPatterns": [
      "Text glimpsed in passing fails the reading time. Fix: words where the camera rests; frame each new item with the last result.",
      "Only close-ups. The viewer never sees the whole object against the limit. Fix: detail → judgement frame → hold → verdict → move on.",
      "Photos that don't belong together. Fix: one grade, one light vector, one viewpoint family.",
      "Thin parts lost or stair-stepped by the matte. Fix: key them against the clean background, redraw clean lines at the measured positions."
    ],
    "compositionChecklist": [
      "Marker lettering: a single-weight marker face covering every script the film uses (ours: LXGW Marker Gothic, OFL, subset — re-run when words change). Content 100–160 board px; a verdict 230–400.",
      "Room: an air-conditioning bed and traffic through the window, about 20 dB under the voice — audible, not a hiss; silences keep only this.",
      "Three structures: one measurement that keeps growing until it breaks a limit; a before/after where the erased first plan stays as a ghost under the second; a checklist stamped item by item as…",
      "Photos: Wikimedia Commons (read each file page's licence and author), national libraries and archives (e.g. the Library of Congress: check each item's rights statement), agency media pages…"
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "shader": {
        "paperStrength": 0.12,
        "celContrast": 0.12,
        "vignetteStrength": 0.1
      }
    }
  },
  "opuscar_lidar_survey": {
    "id": "opuscar_lidar_survey",
    "code": "O88",
    "name": "LiDAR Survey",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "lidar-survey",
    "opuscarNum": "88",
    "opuscarCategory": "Instruments & Evidence",
    "opuscarCategoryEs": "Instrumentos y Evidencia",
    "nameAlt": "点云测绘",
    "uses": [
      "Heritage",
      "Environment",
      "Site surveys"
    ],
    "demoFilmTitle": "The Fields Under the Forest",
    "demoFilmLogline": "A laser survey strips the canopy off a Connecticut forest and finds 3.4 km of old farm walls.",
    "attribution": "Lemo-Opuscar #88 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND LicenseRef-PublicDomain",
    "coverImage": "./style-covers/opuscar/lidar-survey.jpg",
    "tagline": "Real airborne laser points of a real place, floating in the dark as a measured cloud; a scan line or a cutting plane passes through them and the points condense into a solid…",
    "bestFor": "Heritage, Environment, Site surveys · Demo: \"The Fields Under the Forest\"",
    "artPhilosophy": "The cloud is the data: every point is a real return at its measured position; points appear, glow, lift away or give way to a surface, but are never moved into a shape. Not Sci-fi Hologram HUD (no invented interface: the points are real, sparse where the survey was), not Satellite Briefing (photographs from above; here a 3D cloud flown through), not…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (LiDAR Survey): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "classic_dark",
    "audioProfileCode": "B3",
    "background": {
      "sourceType": "gradient",
      "color": "#05080a",
      "gradientTop": "#0e211b",
      "gradientBottom": "#040708",
      "mood": "night"
    },
    "palette": {
      "bg": "#05080a",
      "ink": "#e2f3dc",
      "accent": "#5c9a7a",
      "secondaryAccent": "#c8b38c",
      "cardBg": "#0d1a16"
    },
    "typography": {
      "headingFont": "JetBrains Mono",
      "subtitleFont": "Space Grotesk",
      "subtitleColor": "#f8fafc",
      "activeWordColor": "#5c9a7a",
      "accentWordColor": "#c8b38c",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "depth_zoom_3d",
    "directionGuideFile": "opuscar/lidar-survey.md",
    "creativeRules": [
      "The cloud is the data: every point is a real return at its measured position; points appear, glow, lift away or give way to a surface, but are never moved into a shape.",
      "Points become a surface: a front (scan line, cutting plane) behind which the cloud condenses into a solid model of the same place.",
      "Locked nadir with slow push: \"this is what a photo shows\" — a claim to test; a before; an ending that returns to the map",
      "On ones, 24 fps; the camera never stops; keys as a C1 spline in target / distance / heading / pitch (no lookAt from nadir)."
    ],
    "svgCraftingRules": [
      "Points: GL points sized in world units (0.12–0.3 m), floor of one output pixel, soft discs, opaque and depth-tested (additive only for a ghost layer); colour from height or class, value from intensity; distance fog.",
      "Quantise for the browser: uint16 positions (2 cm / 1 cm) plus a byte each for height above ground, class, intensity, seed.",
      "Background near-black with a cold tint; never pure black, never a gradient sky.",
      "Points: one ramp by height or class, desaturated (deep green-teal → pale; or grey → white); intensity modulates value, not hue. No rainbow elevation ramps."
    ],
    "antiPatterns": [
      "Finding data for a new place: USGS 3DEP (US) as Entwine Point Tiles per project at https://s3-us-west-2.amazonaws.com/usgs-lidar-public/<project>/ept.json, projects and footprints in boundaries/resources.geojson…",
      "Licences: public domain, CC0, CC BY and attribution-only government licences are fine, with credit in CREDITS. ODbL, CC BY-SA, \"no known restrictions\" (not CC0) or non-commercial terms: name them to the user and…",
      "Facts: keep a FACTS.md in the project folder (claim, source URL, quoted wording, or the measurement method) and deliver it with the film.",
      "Coordinates: EPT copies are often Web Mercator: convert to a local east/north/up frame first; check the vertical datum against known ground."
    ],
    "compositionChecklist": [
      "Roles: light condensed numerals for readings (110–130 px, e.g. Barlow Condensed 300); a monospace for instruments, coordinates, counts and source lines (19–22 px, e.g. IBM Plex Mono); a sans…",
      "Instrument sounds: FM pings, fine crackle as points arrive, noise sweeps tied to a front, ticks that divide (8ths → 16ths → 32nds) to accelerate, a descending pitched blip per peeled layer, a…",
      "Structures: a corridor flown end to end with three readings; two surveys of one place (erosion, construction) swapped by a front; one object scanned, cut and dimensioned.",
      "demo/film.js: point shader (front, cutting plane, lift, ghost, window), surface shader (light, AO, contours, feature field, section), photo shader, camera spline (camAt), overlay (reading…"
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "neon_glow",
      "textTreatment": "clean",
      "parallaxStrength": 1.4,
      "shader": {
        "halationStrength": 0.28,
        "neonStrength": 0.22,
        "celContrast": 0.2,
        "vignetteStrength": 0.3,
        "halationTint": [
          0.36,
          0.6,
          0.48
        ]
      }
    }
  },
  "opuscar_microscope": {
    "id": "opuscar_microscope",
    "code": "O89",
    "name": "Under the Microscope",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "microscope",
    "opuscarNum": "89",
    "opuscarCategory": "Instruments & Evidence",
    "opuscarCategoryEs": "Instrumentos y Evidencia",
    "nameAlt": "显微镜下",
    "aka": [
      "Microscope Story",
      "显微叙事"
    ],
    "uses": [
      "Biomedicine",
      "Materials science",
      "Skincare science"
    ],
    "demoFilmTitle": "Measured Blue",
    "demoFilmLogline": "One continuous move from a liver slide to a single nucleus; two circles, counted pixel by pixel, differ 2.4 times in blue.",
    "attribution": "Lemo-Opuscar #89 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND CC0-1.0",
    "coverImage": "./style-covers/opuscar/microscope.jpg",
    "tagline": "Real, licence-clean microscopy of a real specimen, seen as it is, and one continuous change of scale that carries the viewer from the glass slide in the hand to a single cell.…",
    "bestFor": "Biomedicine, Materials science, Skincare science · Demo: \"Measured Blue\"",
    "artPhilosophy": "The specimen is a photograph: a real micrograph or whole-slide scan of the actual sample, CC0, public domain or CC BY. Nothing on the specimen is drawn, retouched or generated. A whole-slide image (WSI) is the ideal… Not Satellite Briefing (no grey grade; the stain keeps its colour), not Sci-fi HUD (no glowing wireframes or crosshairs), not Data…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Under the Microscope): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B3",
    "background": {
      "sourceType": "gradient",
      "color": "#f4f1ec",
      "gradientTop": "#f8f5f0",
      "gradientBottom": "#e6dfd4",
      "mood": "day"
    },
    "palette": {
      "bg": "#f4f1ec",
      "ink": "#181b1f",
      "accent": "#3a6ea5",
      "secondaryAccent": "#b8457a",
      "cardBg": "#e8e2d8"
    },
    "typography": {
      "headingFont": "Inter",
      "subtitleFont": "JetBrains Mono",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#3a6ea5",
      "accentWordColor": "#b8457a",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": true,
      "pillColor": "#181b1f"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "iris",
    "directionGuideFile": "opuscar/microscope.md",
    "creativeRules": [
      "The specimen is a photograph: a real micrograph or whole-slide scan of the actual sample, CC0, public domain or CC BY. Nothing on the specimen is drawn, retouched or generated. A whole-slide image (WSI) is the…",
      "Scale is the camera: one log-space dive (and, when the story wants it, the climb back) through nested plates of the same sample. The scale bar shortens and jumps in a 1-2-5 sequence, the field-of-view readout…",
      "The dive (log zoom with roll): going to look for yourself — an opening; from the slide to the cell",
      "The camera is a similarity transform (zoom, roll, position) interpolated as a log spiral between keys (M^u about the fixed point of the two frames), so every push is a true dive towards one point and the roll is…"
    ],
    "svgCraftingRules": [
      "Plates: the WSI pyramid levels as plates in one world frame (level-0 pixels), the coarse levels whole and alpha-feathered at the scan edge, the fine levels as crops around where the camera lands. Each frame draws…",
      "The naked-eye plate: the scanner's own photo of the whole slide (many WSI files carry one), registered through the scan's area-of-interest metadata and checked against the tissue's centroid. Cut the glass out of…",
      "Glass: warm paper white. Bench: graphite. The stain is evidence and keeps its true colour (e.g. trichrome red and blue, H&E pink and purple).",
      "One accent, cool and away from the stain's hues (mint against red and blue; amber against a green or purple stain), only for the measured reading and the counted pixels."
    ],
    "antiPatterns": [
      "Licences: most microscopy on the web is CC BY-NC or all rights reserved. Usable: CC0 whole-slide scans (e.g. the OpenSlide test data: check each file's licence line), public-domain government micrographs (NIH, CDC…",
      "Finding material for a new topic: search by organ, stain or material plus \"whole slide\" in the OpenSlide test data, NCI Imaging Data Commons (TCGA/CPTAC slides, licence per collection), the Cell Image Library…",
      "Different samples never zoom into each other: two micrographs of \"the same thing\" at two scales are two specimens. Use one pyramid; if you must join sources, cut on a focus breath and say so.",
      "Pixel size: read it from the file (XMP ScanRes, TIFF resolution, OME PhysicalSizeX); a slide-photo's resolution tag can be trusted only after checking against the scan."
    ],
    "compositionChecklist": [
      "Roles: a light condensed grotesk for readings and the scale bar (40–72 px, e.g. Barlow Condensed); a monospace for instruments and pixel counts (20 px, e.g. IBM Plex Mono); a sans in the film's…",
      "Instrument foley: the objective turret (a click, a detent, a small metal ring), a focus servo, pen on glass for each line drawn, a band-passed scan travelling left to right with counter ticks…",
      "Structures: a single dive ending in one measurement; a comparison of two regions or two samples at one scale; a climb that starts on a cell and reveals the object.",
      "demo/film.js: log-spiral camera (camAt), plate selection by downsampling ratio and coverage, objective events from real level changes, focus, frosted panel(), marks, readings, TEXTS / SUBCHECK…"
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "backgroundDofPx": 1.5,
      "shader": {
        "dofStrength": 0.28,
        "chromaPx": 0.7,
        "grainStrength": 0.04,
        "vignetteStrength": 0.38
      }
    }
  },
  "opuscar_archive_lighttable": {
    "id": "opuscar_archive_lighttable",
    "code": "O90",
    "name": "Archive Light Table",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "archive-lighttable",
    "opuscarNum": "90",
    "opuscarCategory": "Instruments & Evidence",
    "opuscarCategoryEs": "Instrumentos y Evidencia",
    "nameAlt": "档案看片台",
    "aka": [
      "档案灯台"
    ],
    "uses": [
      "Brand history",
      "Archive stories",
      "Museums"
    ],
    "demoFilmTitle": "Two Seconds Short",
    "demoFilmLogline": "The telegram said 57 seconds; under a loupe, the Wrights' glass negatives and the archive say 59.",
    "attribution": "Lemo-Opuscar #90 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND LicenseRef-PublicDomain",
    "coverImage": "./style-covers/opuscar/archive-lighttable.jpg",
    "tagline": "Real archive objects (glass negatives, slides, letters, telegrams, clippings, drawings) lie on a cool, backlit light table. A loupe comes down on one of them, and inside the…",
    "bestFor": "Brand history, Archive stories, Museums · Demo: \"Two Seconds Short\"",
    "artPhilosophy": "The objects are real: scans of public-domain or licensed archive items, at their true proportions, with their real damage (broken corners, emulsion edges, folds, pencil marks). Nothing in them is drawn or generated. Not Halftone Dossier (no newsprint dots, no aged-paper grade), not Satellite Briefing (objects on a table, not the ground from orbit), not…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Archive Light Table): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B4",
    "background": {
      "sourceType": "gradient",
      "color": "#f4f6f9",
      "gradientTop": "#f9fbfd",
      "gradientBottom": "#e5e9f0",
      "mood": "day"
    },
    "palette": {
      "bg": "#f4f6f9",
      "ink": "#15171a",
      "accent": "#ff5a1f",
      "secondaryAccent": "#4b5563",
      "cardBg": "#e4e8ee"
    },
    "typography": {
      "headingFont": "JetBrains Mono",
      "subtitleFont": "Inter",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#ff5a1f",
      "accentWordColor": "#4b5563",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#15171a"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "slide_left",
    "directionGuideFile": "opuscar/archive-lighttable.md",
    "creativeRules": [
      "The objects are real: scans of public-domain or licensed archive items, at their true proportions, with their real damage (broken corners, emulsion edges, folds, pencil marks). Nothing in them is drawn or generated.",
      "Light comes from below: the table glows a near-white cool grey; film and glass transmit it, paper glows warm at its edges, opaque things read darker than the table.",
      "table glide (pan and roll): surveying; moving to the next piece of evidence — a timeline of documents; a product family; an album",
      "24 fps on ones; every camera parameter on smooth monotone curves through keys (no overshoot, no stepping)."
    ],
    "svgCraftingRules": [
      "One world, one camera: every object is a textured quad on the table with a centre, rotation and scale (texture px → world units at true size). The camera is a 2D centre, zoom and roll; the table and every mark go…",
      "The light table: an emissive surface (≈ 0.97 white, slightly cool), soft falloff, diffuser noise, an aluminium frame and a dark desk beyond. It can be switched off (ambient ≈ 0.04) and flicker on.",
      "Neutral ground: the light table (near-white, cool) and the archive's own tones (silver greys, paper tans). Do not regrade the archive into a colour scheme.",
      "One signal colour (e.g. a signal orange) for marks, readings, anchors and the verdict; never as a fill behind pictures, never for decoration."
    ],
    "antiPatterns": [
      "Over-magnifying a weak scan: keep the lens interior under about 1.5 screen px per scan px; choose items by scan size.",
      "The loupe sweeping over empty table: lay objects close together, land the loupe straight onto the object (drop in, don't slide in), and glide the camera over objects, not gaps.",
      "Shear in the photograph space: one depth map for a photo with people or machines in it tears them apart. Cut upright subjects into layers, fill behind them, and keep 2.5D moves small enough that the fill is barely…",
      "Labels that scroll away: a label on a moving table leaves the frame before it is read; hold the camera, or fix the caption on screen."
    ],
    "compositionChecklist": [
      "Roles: a monospace for identifiers, dates and readings (e.g. IBM Plex Mono, 17–34 px; readings 74–120 px); a sans for labels in the film's language (e.g. Noto Sans SC or Inter, 21–36 px); a…",
      "Ambience: the light table's ballast hum (100 Hz and harmonics), starter clicks, room tone. Inside a photograph the hum gives way to that place's air.",
      "Three structures: a company's founding told as five objects in date order, each dive revealing one person; a single photograph explored in three dives (the place, the people, the date on the…",
      "demo/film.js: IT (objects: centre, rotation, scale), toW() / toT() (texture ↔ world), CAM keys and w2s(), dive() (loupe point, land/lift times, lens interior as tracks), shot(t), int2s()…"
    ],
    "renderHint": {
      "spriteTreatment": "paper_cutout",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "castFloorShadow": true,
      "paperBorderColor": "#ffffff",
      "shader": {
        "halationStrength": 0.14,
        "grainStrength": 0.05,
        "vignetteStrength": 0.16,
        "halationTint": [
          1,
          0.35,
          0.12
        ]
      }
    }
  },
  "opuscar_security_xray": {
    "id": "opuscar_security_xray",
    "code": "O91",
    "name": "Security X-ray",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "security-xray",
    "opuscarNum": "91",
    "opuscarCategory": "Instruments & Evidence",
    "opuscarCategoryEs": "Instrumentos y Evidencia",
    "nameAlt": "安检 X 光",
    "uses": [
      "Airport and customs screening",
      "Parcel and cargo inspection",
      "Product internals"
    ],
    "demoFilmTitle": "Night Shift at Lane 3",
    "demoFilmLogline": "One night at an airport screening console: a power bank, a bottle of water, and six live crabs that move in the CT.",
    "attribution": "Lemo-Opuscar #91 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/security-xray.jpg",
    "tagline": "The film is seen through a baggage-screening console: objects are never shown, only their dual-energy X-ray image, where every material has its colour (organic orange, mixed…",
    "bestFor": "Airport and customs screening, Parcel and cargo inspection, Product internals · Demo: \"Night Shift at Lane 3\"",
    "artPhilosophy": "Transmission, not rendering. Every pixel is the path length of the X-ray through matter, split by material class. Overlaps change the colour (a cable over clothes turns green), walls glow at their edges, solid metal… Not Sci-fi Hologram HUD (no invented glowing chrome: the console is plain, functional, dark), not Exploded Teardown (objects are never taken…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Security X-ray): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "classic_dark",
    "audioProfileCode": "B3",
    "background": {
      "sourceType": "gradient",
      "color": "#080f1a",
      "gradientTop": "#0e1b2e",
      "gradientBottom": "#060c14",
      "mood": "ice"
    },
    "palette": {
      "bg": "#080f1a",
      "ink": "#e6f2ff",
      "accent": "#ff8c2b",
      "secondaryAccent": "#3298ff",
      "cardBg": "#101e33"
    },
    "typography": {
      "headingFont": "JetBrains Mono",
      "subtitleFont": "JetBrains Mono",
      "subtitleColor": "#f8fafc",
      "activeWordColor": "#ff8c2b",
      "accentWordColor": "#3298ff",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "slide_left",
    "directionGuideFile": "opuscar/security-xray.md",
    "creativeRules": [
      "Transmission, not rendering. Every pixel is the path length of the X-ray through matter, split by material class. Overlaps change the colour (a cable over clothes turns green), walls glow at their edges, solid…",
      "The colour code is the language. Orange = organic (Zeff < 10), green = mixed or light inorganic (Zeff 10–18), blue = metal (Zeff > 18), black = nothing got through. The legend sits on screen; the audience learns…",
      "Between bags: the scan sweep. The next picture comes in behind a thin X-ray scan line moving the belt's way (right to left), the old picture held on the other side; short (about 0.2 s) on the beat in a montage…",
      "The belt moves at constant speed with short decelerations to a stop (a real belt has inertia), and a small settle."
    ],
    "svgCraftingRules": [
      "Thickness pass (three.js): every mesh double-sided, depth test off, additive blending into a float target. A fragment writes ±distance × density × class, minus for front faces, plus for back faces, so each pixel…",
      "Every solid must be closed. An open tube or a missing cap leaves a hole that reads as a dark or bright fleck; cap tube ends, keep winding outward, never mirror with a negative scale (it flips the sign).",
      "The four material colours are reserved for X-ray matter. UI and annotations never use pure organic orange or metal blue as decoration.",
      "Neutral ground: near-black navy for the console, a slightly lighter navy for the empty belt."
    ],
    "antiPatterns": [
      "Wrong colours for the material. Aluminium is green-blue, steel blue, lithium cells blue-green, glass and bone green, water and food orange. Check every prop's class; a black area must be a genuinely thick, dense…",
      "Clutter. Too many overlapping objects turn into mud. Keep 4–8 readable objects per bag, iconic shapes (keyboard grid, coil spring, J-hook) and vary the classes.",
      "Thin things vanish (a strap seen flat, a 1 mm plate): raise density or thickness until it reads at the shot's scale.",
      "Open meshes and mirrored meshes produce flecks and negative thickness (see §2)."
    ],
    "compositionChecklist": [
      "Machine voice: a monospace (e.g. IBM Plex Mono, OFL), 15–22 px for chrome, 56–64 px for the clock and counter, about 32 px for the status word. English only, upper case for states and keys, as…",
      "One family of console tones (sine with a little second harmonic, soft edges): scan chirp, two-tone alarm, single clear tone, low buzzing refusal, rising beeps for list rows. Keep the same…",
      "Structures: one bag, three filters, one discovery; a conveyor of 20 items cut on the beat ending on one stop; a before/after rescan story.",
      "demo/xr.js: X(geometry, class, density, parent, opts) (weave, lump), boxShell, cylShell, tube (capped), lathe, flat, instanced, spring; makeEngine(W, H) returns renderView(view, deviceRect…"
    ],
    "renderHint": {
      "spriteTreatment": "retro_tv",
      "shapeTreatment": "neon_glow",
      "textTreatment": "clean",
      "shader": {
        "scanlines": 0.16,
        "halationStrength": 0.26,
        "celContrast": 0.24,
        "vignetteStrength": 0.24,
        "halationTint": [
          1,
          0.55,
          0.17
        ]
      }
    }
  },
  "opuscar_dark_documentary": {
    "id": "opuscar_dark_documentary",
    "code": "O92",
    "name": "Radar Sweep Documentary",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "dark-documentary",
    "opuscarNum": "92",
    "opuscarCategory": "Instruments & Evidence",
    "opuscarCategoryEs": "Instrumentos y Evidencia",
    "nameAlt": "雷达扫描纪录片",
    "uses": [
      "History of science and engineering",
      "Archaeology, sites and reconstructions",
      "Astronomy, deep space and survey"
    ],
    "demoFilmTitle": "Catching the Moon",
    "demoFilmLogline": "A storm at Parkes, 21 July 1969: a 64-metre dish tipped to its limit holds on and catches the moonwalk for the world.",
    "attribution": "Lemo-Opuscar #92 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/dark-documentary.jpg",
    "tagline": "The world is black until a scan passes. A plane of light sweeps across terrain, machines and rooms; what it has touched lights up, then settles into echoes (contour lines, range…",
    "bestFor": "History of science and engineering, Archaeology, sites and reconstructions, Astronomy, deep space and survey · Demo: \"Catching the Moon\"",
    "artPhilosophy": "Existence is scanned. Nothing is lit by ambient light. A subject appears only when a scan reaches it: a bright front line, a short glow, then echoes that persist and decay. Black means \"not yet seen\", not \"shadow\". Not LiDAR Survey (no point clouds, no measured scan data; the scan is a light, the echoes are line geometry), not Sci-fi Hologram HUD (no…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Radar Sweep Documentary): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B4",
    "background": {
      "sourceType": "gradient",
      "color": "#090e14",
      "gradientTop": "#131d29",
      "gradientBottom": "#070b10",
      "mood": "night"
    },
    "palette": {
      "bg": "#090e14",
      "ink": "#eef2f6",
      "accent": "#b3dbff",
      "secondaryAccent": "#f2c48d",
      "cardBg": "#121b26"
    },
    "typography": {
      "headingFont": "Space Grotesk",
      "subtitleFont": "JetBrains Mono",
      "subtitleColor": "#f8fafc",
      "activeWordColor": "#b3dbff",
      "accentWordColor": "#f2c48d",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "clock_wipe",
    "directionGuideFile": "opuscar/dark-documentary.md",
    "creativeRules": [
      "Existence is scanned. Nothing is lit by ambient light. A subject appears only when a scan reaches it: a bright front line, a short glow, then echoes that persist and decay. Black means \"not yet seen\", not \"shadow\".",
      "Echoes are the material. Surfaces resolve into contour lines, range rings around the subject, a survey grid and ghost copies of the scan front, each fading at its own rate. A moving subject leaves wireframe…",
      "Slow dolly with fixed orientation: patience, scale, the world being surveyed — a wide establishing shot; a night sky",
      "The scan advances in surges on the beat (an ease-out push per beat, mixed with a steady drift so it never stops dead). Its speed is the film's pulse."
    ],
    "svgCraftingRules": [
      "One scan function shared by every material in a space: d = S − dot(p, D) for a plane moving along D; d < 0 is unseen (black), the front exp(−d²/w²) is the bright line, behind it a glow exp(−d/L₁) and a slow trail…",
      "Two scans can overlap: behind the new front the new scan applies, ahead of it the previous one keeps ageing. This is how a scan rewrites a scene into another time.",
      "Black is the ground. Brightness belongs to what the scan has just touched.",
      "Echo colour: a cold blue-white (example #B3DBFF); the scan front is white."
    ],
    "antiPatterns": [
      "Night everywhere: a day scene left as black as night tells the wrong time. Lift the sky and the ground into a grey day.",
      "Too dark to read: subject and labels sinking into black. Give the subject a rim and lift the exposure of reading shots.",
      "A scan front passing right in front of the lens blows out the frame; fade the front near the camera.",
      "Star flicker: sub-pixel stars and a rotating camera. Keep stars ≥ ~1.5 output px, below the bloom threshold, and the camera unrotated."
    ],
    "compositionChecklist": [
      "Title: a thin humanist sans (IBM Plex Sans 200 in the demo), 50–70 px, sentence case, never centred, no shadow or outline.",
      "Ambience first: wind (low, slow gusts), rain hiss, room tone; it drops away in space.",
      "Subjects: any instrument, structure or vehicle (a bridge, a radar, a dam, a rig, a lander, a reactor hall, a ruin).",
      "three.js (WebGL2), one render(t); per space a scene with its own scan uniforms; EffectComposer with bloom and a grade pass; a 2D canvas overlay for all type, gauges, tags and subtitles…"
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "neon_glow",
      "textTreatment": "clean",
      "shader": {
        "halationStrength": 0.26,
        "filmicStrength": 0.26,
        "grainStrength": 0.07,
        "vignetteStrength": 0.36,
        "halationTint": [
          0.7,
          0.86,
          1
        ]
      }
    }
  },
  "opuscar_thermal_camera": {
    "id": "opuscar_thermal_camera",
    "code": "O93",
    "name": "Thermal Camera",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "thermal-camera",
    "opuscarNum": "93",
    "opuscarCategory": "Instruments & Evidence",
    "opuscarCategoryEs": "Instrumentos y Evidencia",
    "nameAlt": "热成像",
    "uses": [
      "Building and energy inspection",
      "Wildlife at night",
      "Machines and electrics"
    ],
    "demoFilmTitle": "A Building on a Winter Night",
    "demoFilmLogline": "A thermal camera circles an old apartment block on a snowy night: a leaking window, pipes inside the walls, a cat asleep on a warm bonnet, and the same block a year after its retrofit.",
    "attribution": "Lemo-Opuscar #93 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/thermal-camera.jpg",
    "tagline": "The film is seen through a radiometric thermal camera: a low-resolution, slightly noisy picture in an iron palette where brightness means temperature, with the camera's own…",
    "bestFor": "Building and energy inspection, Wildlife at night, Machines and electrics · Demo: \"A Building on a Winter Night\"",
    "artPhilosophy": "Temperature is the picture. Every pixel is an apparent temperature mapped through one palette and one scale; brighter means warmer, always. Nothing is coloured for drama. Not Sci-fi Hologram HUD (no glowing wireframes, no invented sci-fi chrome), not Data Storytelling (no charts on paper), not a neon colour grade (no false colour without a scale), not…",
    "castPolicy": "minimal_optional",
    "castGuidance": "Elenco opcional: prioriza composiciones propias de Thermal Camera (`characters: []` en planos de atmósfera, detalle o datos) e incorpora figuras solo cuando la narrativa humana lo exija.",
    "characterRenderStyle": "classic_dark",
    "audioProfileCode": "B4",
    "background": {
      "sourceType": "gradient",
      "color": "#0b0424",
      "gradientTop": "#120554",
      "gradientBottom": "#000008",
      "mood": "night"
    },
    "palette": {
      "bg": "#0b0424",
      "ink": "#fff6d6",
      "accent": "#fa7812",
      "secondaryAccent": "#db3352",
      "cardBg": "#24085c"
    },
    "typography": {
      "headingFont": "JetBrains Mono",
      "subtitleFont": "JetBrains Mono",
      "subtitleColor": "#f8fafc",
      "activeWordColor": "#fa7812",
      "accentWordColor": "#db3352",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "fade",
    "directionGuideFile": "opuscar/thermal-camera.md",
    "creativeRules": [
      "Temperature is the picture. Every pixel is an apparent temperature mapped through one palette and one scale; brighter means warmer, always. Nothing is coloured for drama.",
      "It looks like a sensor. A coarse grid (320×240 or 640×480 class, cropped to 16:9) blown up to the frame, optical softness, temporal noise, column stripes, lens shading. Never a clean gradient.",
      "Scan line across a locked or slowly pushing frame: the invisible becomes visible — an opening; a reveal; a return to the ordinary picture",
      "30 fps; sensor noise is new every frame, meter readouts refresh at ~6 Hz, overlays snap in with a short ease (crosshairs collapse onto their point, numbers roll up from the ambient value and land)."
    ],
    "svgCraftingRules": [
      "Two passes, one camera. A picture pass (PBR, real lights, night or day) and a thermal pass in which every material writes °C into a float target. The composite chooses per pixel: picture, thermal, or a split.",
      "Thermal materials: a surface temperature model (steady-state wall: T_out + ΔT·U·R_se; bridges as bands; local sources as Gaussians; plumes as animated noise), then apparent = ε(θ)·T + (1−ε(θ))·T_reflected, with…",
      "One palette per film (iron: black → indigo → purple → magenta → orange → yellow → white).",
      "The scale (level and span) is part of the story: wide span for overview, narrow span to reveal faint structure, the same scale when two images are compared. Out-of-range values clip to the palette ends."
    ],
    "antiPatterns": [
      "Glass is not transparent. Infrared does not see through windows; lit rooms look no warmer. Never show interiors through glass in the thermal pass.",
      "Reflections lie. Shiny metal and glass show the sky's cold or a lamp's heat, not their own temperature. Measure on matte, high-emissivity surfaces, or say what is reflected.",
      "Too clean reads as CG. Without noise, optics blur and a coarse grid, the image looks like a gradient render. Simulate the sensor, then upsample.",
      "Moiré from fine geometry (railings, grilles, branches): supersample the thermal pass and blur before decimating to the sensor grid."
    ],
    "compositionChecklist": [
      "Roles: a monospace for readings, scale ends, time stamp and measurement names (IBM Plex Mono, 22–40 px); a sans for labels (Noto Sans SC for Chinese 24–40 px, Inter for English 20–32 px). OFL…",
      "The instrument: a faint fan hum whenever the camera is on; scan = electric hum + filtered noise sweep; lock-on beep with a quick roll of ticks; a two-tone alarm for the isotherm; a soft…",
      "Structures: a single locked frame where something slowly warms or cools; a walk-through inspection that ends in a locked verdict; a hunt for the one warm thing in a cold landscape.",
      "demo/src/thermal.js: TM() (generic thermal material: base, gradient, hot spots, noise, emissivity) and TMC(body) (custom GLSL body writing T, eps); apparent() and envT() in glsl.js; setPass()…"
    ],
    "renderHint": {
      "spriteTreatment": "retro_tv",
      "shapeTreatment": "neon_glow",
      "textTreatment": "clean",
      "applyPostFxToHudAndSubtitles": true,
      "shader": {
        "scanlines": 0.18,
        "halationStrength": 0.36,
        "neonStrength": 0.26,
        "grainStrength": 0.09,
        "vignetteStrength": 0.32,
        "halationTint": [
          0.98,
          0.47,
          0.07
        ]
      }
    }
  },
  "opuscar_dataviz": {
    "id": "opuscar_dataviz",
    "code": "O94",
    "name": "Data Storytelling",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "dataviz",
    "opuscarNum": "94",
    "opuscarCategory": "Data & Maps",
    "opuscarCategoryEs": "Datos y Mapas",
    "nameAlt": "数据叙事",
    "uses": [
      "Data journalism",
      "Reports",
      "Climate & science"
    ],
    "demoFilmTitle": "A Hundred Summers",
    "demoFilmLogline": "A hundred years of summer temperatures, where the chart itself tells the story.",
    "attribution": "Lemo-Opuscar #94 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND LicenseRef-PublicDomain",
    "coverImage": "./style-covers/opuscar/dataviz.jpg",
    "tagline": "A chart that tells a story: real data, drawn mark by mark on cream paper by a red–blue pencil, with handwritten notes pinned to the numbers. The chart itself is the camera, the…",
    "bestFor": "Data journalism, Reports, Climate & science · Demo: \"A Hundred Summers\"",
    "artPhilosophy": "comparing categories, rankings: bars, a ranked bar race Not a dashboard (one idea at a time), not a keynote with charts (no slides), never decoration.",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Data Storytelling): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "kurzgesagt",
    "audioProfileCode": "B1",
    "background": {
      "sourceType": "gradient",
      "color": "#f7f5f0",
      "gradientTop": "#faf8f4",
      "gradientBottom": "#ece8df",
      "mood": "day"
    },
    "palette": {
      "bg": "#f7f5f0",
      "ink": "#1c1f24",
      "accent": "#2166ac",
      "secondaryAccent": "#b2182b",
      "cardBg": "#ebe7de"
    },
    "typography": {
      "headingFont": "Merriweather",
      "subtitleFont": "Inter",
      "subtitleColor": "#1c1f24",
      "activeWordColor": "#2166ac",
      "accentWordColor": "#b2182b",
      "strokeColor": "#ffffff",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#1c1f24"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "morph",
    "directionGuideFile": "opuscar/dataviz.md",
    "creativeRules": [
      "comparing categories, rankings: bars, a ranked bar race",
      "a relationship between two measures: scatter or bubble chart (one dot can be a character)",
      "Extreme close-up on one mark, following its leader: One fact, one life — a single case; a named person",
      "The rhythm of the data is the rhythm of the film. Map the marks to a musical grid; to accelerate, one option is to divide the beat instead of changing tempo. Pick a tempo whose finest subdivision lands on whole…"
    ],
    "svgCraftingRules": [
      "Paper: warm cream, fixed-seed fibre noise and a faint dot grid in world space. Ink: dark warm ink for axes and series, pale warm grey for grid and zero line, IBM Plex Mono ticks.",
      "Marks: data dots carry a thin ink ring so pale values stay visible on cream. A mark lands with a short pop and a thin ripple; suppress ripples when marks arrive closer than ~0.1 s.",
      "Colour encodes one thing: the value. Diverging data uses a ramp (ColorBrewer RdBu family) centred on the mean of a meaningful reference period, with a symmetric span; data with no natural centre uses one…",
      "Honesty beats drama: pale values stay pale; never stretch a ramp to make a change look bigger."
    ],
    "antiPatterns": [
      "Select data columns by header name, never by index; print every fact the narration claims.",
      "Notes collide with later data → data-space pins, a memory zone.",
      "A frame break rescaled too fast is invisible → hold the pierced state ≥ half a beat.",
      "Right-aligned notes are still written left to right → the pencil hops to the first letter."
    ],
    "compositionChecklist": [
      "The subtitle is the figure caption: a text serif (Newsreader), ink colour, left-aligned with the chart, ≤ 2 lines, with a hairline rule above it and a small mono kicker for the range drawn so…",
      "Ambience follows the places the notes evoke (J-cuts in, L-cuts out). Foley is graphite, paper and wood: tick-and-paper taps, scratches for handwriting, a ruler hiss for axes, a paper puncture…",
      "Structures: a ranked race (bars climb and overtake; one bar is the character; a newcomer breaks the frame from below); a map that becomes a count (dots gather on a map as events happen, then…",
      "demo/engine.js (Canvas 2D, world units = chart pixels at zoom 1) is the style: paper, camera, value ramps, pencilStroke (any polyline in pencil), inkShape (any closed shape: bars, areas, map…"
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "shader": {
        "paperStrength": 0.08,
        "celContrast": 0.08,
        "vignetteStrength": 0.03
      }
    }
  },
  "opuscar_white_model": {
    "id": "opuscar_white_model",
    "code": "O95",
    "name": "Projection-Mapped Model",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "white-model",
    "opuscarNum": "95",
    "opuscarCategory": "Data & Maps",
    "opuscarCategoryEs": "Datos y Mapas",
    "nameAlt": "白模投影",
    "aka": [
      "Projection on White Model"
    ],
    "uses": [
      "Urban planning",
      "Exhibitions",
      "City data"
    ],
    "demoFilmTitle": "How a Flattened City Grew Back",
    "demoFilmLogline": "A projector paints Rotterdam's white model layer by layer, from the 1940 gap to today's towers.",
    "attribution": "Lemo-Opuscar #95 — Lemomo (LemoLab) · Cover sources: 3DGI and the 3D geoinformation research group, TU Delft (3DBAG)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND CC0-1.0",
    "coverImage": "./style-covers/opuscar/white-model.jpg",
    "tagline": "A pure white massing model of a real place stands on a plinth in a dark room, and a projector paints data onto it as light: one layer at a time, falling on the surfaces that face…",
    "bestFor": "Urban planning, Exhibitions, City data · Demo: \"How a Flattened City Grew Back\"",
    "artPhilosophy": "The model is real geometry of a real place: building footprints and heights from open data (§2), extruded at a stated scale (1:1000, 1:2000…). Nothing on the model is invented or \"representative\", and no generated… Not Isometric Infographic (no diorama or icons), not Low-poly Island (no invented terrain), not Sci-fi Hologram HUD (no wireframes; light lands…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Projection-Mapped Model): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "stylized_3d",
    "audioProfileCode": "B3",
    "background": {
      "sourceType": "gradient",
      "color": "#12141a",
      "gradientTop": "#1d212b",
      "gradientBottom": "#0d0f14",
      "mood": "night"
    },
    "palette": {
      "bg": "#12141a",
      "ink": "#f3f3f1",
      "accent": "#38bdf8",
      "secondaryAccent": "#f59e0b",
      "cardBg": "#20242e"
    },
    "typography": {
      "headingFont": "Space Grotesk",
      "subtitleFont": "Inter",
      "subtitleColor": "#f8fafc",
      "activeWordColor": "#38bdf8",
      "accentWordColor": "#f59e0b",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "depth_zoom_3d",
    "directionGuideFile": "opuscar/white-model.md",
    "creativeRules": [
      "The model is real geometry of a real place: building footprints and heights from open data (§2), extruded at a stated scale (1:1000, 1:2000…). Nothing on the model is invented or \"representative\", and no generated…",
      "The model is white; data is light. Colour is never painted into the material: it is projected, so it brightens surfaces that face the projector, fades on walls turned away, stops at the edge of the throw and…",
      "Macro glide at rooftop height, shallow focus: the model is a real object — an opening; a detail that matters",
      "The camera moves continuously and slowly; it changes speed with the layers, never stops dead."
    ],
    "svgCraftingRules": [
      "Model: matte white (≈ #F3F3F1, roughness ≈ 0.9), crisp edges; water a darker satin inlay in the base plate; bridges low white slabs; a thin base plate on a dark satin plinth.",
      "Light model: house light = one soft key + a neutral studio environment + AO on close shots. Projection = a term added to the lit surface in the shader: colour × (0.42 + 0.58 · max(N·toProjector, 0)) × throw mask…",
      "Neutral ground: white model, dark room (near black), dark plinth. Projector black level is a cool near-black on the plate.",
      "One hue family per layer, chosen for the data: a single categorical accent for \"the old/the exception\" (e.g. warm amber), a sequential ramp for continuous data (blue → cyan → white for time, violet → magenta →…"
    ],
    "antiPatterns": [
      "Wall normals wound the wrong way show inside faces (walls look hollow): derive the outward normal from ring orientation. Shared walls between parts z-fight: skip the overlap below the lower neighbour.",
      "Warm HDRIs turn the white model beige: use a neutral studio environment.",
      "GTAO on wide grazing views produces wedge-shaped dark bands; keep it on close shots only.",
      "A low sun lights facades, not roofs: shoot from the sunlit side or side-on. Narrow shadows vanish among all the others: trace the one that matters (fill + edge) and measure it."
    ],
    "compositionChecklist": [
      "Roles: a light grotesk for the figure (Inter Tight 200, 120–140 px), a sans for labels in the film's language (Noto Sans SC 300/500, 20–36 px), a monospace for instruments, years and…",
      "The room: room tone, the projector fan (hum + filtered air) rising when the lamp strikes, relays for the house lights, a lamp strike (zap + thump), the air of a light wash (sliding band-passed…",
      "Structures: a question answered layer by layer; a plan versus today (the plan's buildings switching on in a second colour); one building's story told by its neighbours.",
      "demo/studio.js — makeStudio(W, H, model): renderer, post, room, the projection material (projMaterial(kind) injects projLight() / roofGlow() into MeshStandardMaterial), the city mesh…"
    ],
    "renderHint": {
      "spriteTreatment": "stylized_3d",
      "shapeTreatment": "neon_glow",
      "textTreatment": "clean",
      "castFloorShadow": true,
      "rimLightColor": "#e8eef5",
      "rimLightStrength": 0.4,
      "backgroundDofPx": 1.4,
      "parallaxStrength": 1.45,
      "shader": {
        "dofStrength": 0.24,
        "filmicStrength": 0.3,
        "halationStrength": 0.3,
        "vignetteStrength": 0.3,
        "halationTint": [
          0.22,
          0.74,
          0.97
        ]
      }
    }
  },
  "opuscar_data_physical": {
    "id": "opuscar_data_physical",
    "code": "O96",
    "name": "Data Physicalization",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "data-physical",
    "opuscarNum": "96",
    "opuscarCategory": "Data & Maps",
    "opuscarCategoryEs": "Datos y Mapas",
    "nameAlt": "数据实物化",
    "uses": [
      "Annual reports",
      "Investor decks",
      "Energy data"
    ],
    "demoFilmTitle": "Two Spirals",
    "demoFilmLogline": "Twelve years of wind and solar stacked as real plates, spiralling round a walnut dial until solar overtakes.",
    "attribution": "Lemo-Opuscar #96 — Lemomo (LemoLab) · Cover sources: IRENA (2026), processed by Our World in Data",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND CC0-1.0",
    "coverImage": "./style-covers/opuscar/data-physical.jpg",
    "tagline": "Real statistics built as real objects: every unit is a countable piece of material (a plate, a block, a coin, a bar) stacked to exact scale on a crafted base, shot like a product…",
    "bestFor": "Annual reports, Investor decks, Energy data · Demo: \"Two Spirals\"",
    "artPhilosophy": "The unit is an object. One plate, block or coin equals one stated quantity, and the rule is said on screen once (\"1 plate = 10 GW\"). A heavier material marks every tenth unit, so the stack is its own ruler. Not Isometric Infographic (no icons, no flat colour coding), not Glass Product Render (the object is data), not Data Storytelling (no paper chart or…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Data Physicalization): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "stylized_3d",
    "audioProfileCode": "B2",
    "background": {
      "sourceType": "gradient",
      "color": "#1c1d20",
      "gradientTop": "#2c2e33",
      "gradientBottom": "#151618",
      "mood": "gold"
    },
    "palette": {
      "bg": "#1c1d20",
      "ink": "#f0ece4",
      "accent": "#d4521c",
      "secondaryAccent": "#9fd3d6",
      "cardBg": "#2c2e33"
    },
    "typography": {
      "headingFont": "Outfit",
      "subtitleFont": "Inter",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#d4521c",
      "accentWordColor": "#9fd3d6",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": false,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "dof_blur_cross",
    "directionGuideFile": "opuscar/data-physical.md",
    "creativeRules": [
      "The unit is an object. One plate, block or coin equals one stated quantity, and the rule is said on screen once (\"1 plate = 10 GW\"). A heavier material marks every tenth unit, so the stack is its own ruler.",
      "Scale is exact. Heights, counts and areas are computed from the data; rounding is one unit at most and written in the facts. Two series compared on the same base use the same unit.",
      "Macro dolly along a stack's edge, rack focus: the unit is real and countable — the rule \"1 piece = X\"; a single record",
      "On ones, 24 fps; the camera never stops (2–5 % creep on holds)."
    ],
    "svgCraftingRules": [
      "Pieces: thin boxes or cylinders instanced in the thousands, each with a few-millimetre random offset and yaw, a ±7 % value change and a hairline gap: that is what makes a stack read as stacked, not as a bar.",
      "Material per series, chosen so two series separate in one glance at thumbnail size: brushed metal against tinted acrylic, pale wood against dark stone, copper coins against paper. A third material (e.g. brass)…",
      "The set is warm and neutral: a seamless greige sweep, the base in a natural material, the series in material colours (silver, pale teal, brass, oak). Material, not paint, separates series.",
      "One accent (e.g. signal orange) for the reading or verdict that matters on this screen; nothing else is accent-coloured."
    ],
    "antiPatterns": [
      "Two materials too alike (bright aluminium vs clear acrylic) read as one series: give one a tint or a finish change, and check at thumbnail size.",
      "Long shadows and warm reflections turn metal brown at distance: add a cool rim light and keep the base darker than the pieces.",
      "Thin pieces moiré at 2–3 px per layer: random per-piece value and offset, 2× supersampling.",
      "A reading pinned to a moving object can leave the frame: clamp it to a safe box."
    ],
    "compositionChecklist": [
      "Roles: a light grotesk for numbers (e.g. Inter 200–300; the hero reading 130–170 px, a stack reading 46–56 px); a sans for labels and verdicts in the film's language (e.g. Noto Sans SC 500…",
      "The material's own sound is the foley: metal plates tick bright and short (inharmonic partials 3–8 kHz), acrylic toks duller (1–3 kHz), wood knocks, coins ring. A cascade is a burst of these at…",
      "Structures: a single series rising to a record; two series and their crossover; a ranking of regions laid out as a map-shaped base.",
      "demo/set.js — buildSet(scene) (HDRI, warm key + cool rims, base with inlay canvas, instanced pieces per material, the last object) and the landing schedule (SHEETS, EVENTS, landed(stack, t))…"
    ],
    "renderHint": {
      "spriteTreatment": "stylized_3d",
      "shapeTreatment": "stylized_3d",
      "textTreatment": "clean",
      "castFloorShadow": true,
      "rimLightColor": "#f5dcb8",
      "rimLightStrength": 0.36,
      "backgroundDofPx": 1.5,
      "parallaxStrength": 1.35,
      "shader": {
        "dofStrength": 0.26,
        "filmicStrength": 0.32,
        "grainStrength": 0.03,
        "vignetteStrength": 0.24
      }
    }
  },
  "opuscar_transit_map": {
    "id": "opuscar_transit_map",
    "code": "O97",
    "name": "Transit Map",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "transit-map",
    "opuscarNum": "97",
    "opuscarCategory": "Data & Maps",
    "opuscarCategoryEs": "Datos y Mapas",
    "nameAlt": "地铁线路图",
    "uses": [
      "Transport",
      "Growth over time",
      "Networks"
    ],
    "demoFilmTitle": "6 Kilometres",
    "demoFilmLogline": "A printed metro map grows from one 6 km line in 1993 to 21 lines and 906 km.",
    "attribution": "Lemo-Opuscar #97 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/transit-map.jpg",
    "tagline": "A metro schematic printed on a physical sheet: lines held to eight directions, white stops, black-outlined interchange capsules, water as a flat blue band. The network is drawn…",
    "bestFor": "Transport, Growth over time, Networks · Demo: \"6 Kilometres\"",
    "artPhilosophy": "Eight directions only. Every line segment, river edge and coastline is horizontal, vertical or at 45°; every corner is one fillet radius. A line never wiggles. Not Data Storytelling (even a time chart is drawn as two lines with stops), not Blueprint (no white-on-blue linework), not Isometric Infographic (the map is flat; depth comes from the camera), not a…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Transit Map): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "kurzgesagt",
    "audioProfileCode": "B6",
    "background": {
      "sourceType": "gradient",
      "color": "#f2eee5",
      "gradientTop": "#f6f3ec",
      "gradientBottom": "#e7e1d5",
      "mood": "day"
    },
    "palette": {
      "bg": "#f2eee5",
      "ink": "#1b1c1e",
      "accent": "#d42b2b",
      "secondaryAccent": "#1e66b8",
      "cardBg": "#e5dfd2"
    },
    "typography": {
      "headingFont": "Figtree",
      "subtitleFont": "Inter",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#d42b2b",
      "accentWordColor": "#1e66b8",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#1b1c1e"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "slide_left",
    "directionGuideFile": "opuscar/transit-map.md",
    "creativeRules": [
      "Eight directions only. Every line segment, river edge and coastline is horizontal, vertical or at 45°; every corner is one fillet radius. A line never wiggles.",
      "Growth is drawing. A line exists as far as its pen tip has travelled; stops light when the tip passes; an interchange appears only when the second line actually arrives, and it lands with weight.",
      "ride the pen tip, aim about 1.5 G ahead of it: tilt 15–30°, heading within ±15°, 130–260 px/G for a tip at 1–3 G/s, aperture 16 — building, one step at a time — the first section; a single new line; a route…",
      "30 fps. Pen tips move on monotone keyframes; a tip may slow on a station and accelerate between them, never stop dead mid-segment."
    ],
    "svgCraftingRules": [
      "Interchange shape follows the station. Points side by side make a horizontal stadium, stacked points a vertical one; lines that cross at one point make a circle r 0.13 with the ink outline, which reads as an…",
      "Two passes. A 2D canvas inks only the region the camera sees into a texture (about 1.35× the screen density at the focus, capped at 4096², mipmapped, anisotropic filtering), limited in depth to a few camera…",
      "Neutral ground: warm off-white paper; ink near-black for text and interchange outlines; secondary text in warm grey; water one pale blue with a darker edge, its labels in a mid blue.",
      "Line colours carry identity and nothing else. A real network uses its published colours; an invented one picks hues spaced around the wheel at similar weight, never two neighbours alike."
    ],
    "antiPatterns": [
      "Off-grid geometry: any segment not at 0/45/90° breaks the style. Route between points with an automatic bend (straight then diagonal, or the reverse) and validate every segment.",
      "Labels over lines, or labels that jump: give labels a paper halo and place them once against the finished network, before the first frame. Placing against what is drawn so far makes labels hop as lines arrive.",
      "Parallel lines sharing a corridor collide: offset each line by ±0.10 G and let one capsule enclose all points of the station.",
      "Too much text in wide shots: hide minor names by zoom, not by time."
    ],
    "compositionChecklist": [
      "Faces: a neutral grotesk for Latin and figures (Inter in the demo) and a CJK sans of matching weight (Noto Sans SC, subset to the characters used). OFL, self-hosted. Native language above…",
      "Tuned percussion for drawing and stops: glockenspiel, marimba, vibraphone; a stop is a pluck, an interchange a pop with a low thump.",
      "The network is real data, checked. Use the user's own data first (lines, stations, opening dates, lengths, ridership). Without it, find it for the topic and cross-check every figure in at least…",
      "gl.js: makePlane(canvas, paper): plane, paper, raking light, sheen, sheet edge, depth of field, vignette."
    ],
    "renderHint": {
      "spriteTreatment": "none",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "shader": {
        "paperStrength": 0.1,
        "celContrast": 0.12,
        "vignetteStrength": 0.04
      }
    }
  },
  "opuscar_map_explainer": {
    "id": "opuscar_map_explainer",
    "code": "O98",
    "name": "3D Map Explainer",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "map-explainer",
    "opuscarNum": "98",
    "opuscarCategory": "Data & Maps",
    "opuscarCategoryEs": "Datos y Mapas",
    "nameAlt": "立体地图解说",
    "uses": [
      "News and geopolitics",
      "Energy, trade and shipping",
      "Rivers, borders and terrain"
    ],
    "demoFilmTitle": "Strait of Hormuz",
    "demoFilmLogline": "From the globe down into the strait a fifth of the world's oil squeezes through: two lanes, a cut through the sea floor, and pipelines that can carry only a fraction of it around.",
    "attribution": "Lemo-Opuscar #98 — Lemomo (LemoLab) · Cover sources: EOX IT Services GmbH (Sentinel-2 cloudless 2016, https://s2maps.eu), Contains modified Copernicus Sentinel data (2016, 2017), OpenStreetMap contributors (shipping lanes), Mapzen / Tilezen terrain tiles (AWS Open Data)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0 AND LicenseRef-PublicDomain",
    "coverImage": "./style-covers/opuscar/map-explainer.jpg",
    "tagline": "Real elevation and real imagery built into a three-dimensional map with the vertical exaggerated, lit by one warm, low sun; a sea coloured by its real depth; and over it a layer…",
    "bestFor": "News and geopolitics, Energy, trade and shipping, Rivers, borders and terrain · Demo: \"Strait of Hormuz\"",
    "artPhilosophy": "The ground is real data. Elevation and bathymetry from public tiles, imagery from licence-clean satellite mosaics, coastlines and place names where they really are. Nothing on the ground is invented or traced; whatever… Not Satellite Briefing (grey analyst imagery seen straight down, hairline measurements), not Transit Map (an abstract diagram), not…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (3D Map Explainer): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "editorial",
    "audioProfileCode": "B4",
    "background": {
      "sourceType": "gradient",
      "color": "#0e2230",
      "gradientTop": "#194252",
      "gradientBottom": "#0b1b26",
      "mood": "dusk"
    },
    "palette": {
      "bg": "#0e2230",
      "ink": "#f0e8d8",
      "accent": "#ffa63d",
      "secondaryAccent": "#3fa8a8",
      "cardBg": "#17374a"
    },
    "typography": {
      "headingFont": "Montserrat",
      "subtitleFont": "Figtree",
      "subtitleColor": "#f8fafc",
      "activeWordColor": "#ffa63d",
      "accentWordColor": "#3fa8a8",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": true,
      "pillBackground": true,
      "pillColor": "#0c0e14"
    },
    "postProcessingPreset": "cinematic",
    "defaultTransition": "parallax_wipe_25d",
    "directionGuideFile": "opuscar/map-explainer.md",
    "creativeRules": [
      "The ground is real data. Elevation and bathymetry from public tiles, imagery from licence-clean satellite mosaics, coastlines and place names where they really are. Nothing on the ground is invented or traced…",
      "Two layers. The terrain says what this place is like; the glowing layer says what happens here. The data layer is the only thing that glows.",
      "Push in from space: finding the place — an opening",
      "The camera never stops dead: distance interpolates in log space, keys are monotone cubic, holds keep a slow drift."
    ],
    "svgCraftingRules": [
      "Terrain: one mesh per level of detail (a detailed grid for the place, a coarser one for the region; the coarse one discards itself under the fine one with a small overlap and is lowered a few tens of metres so the…",
      "The sea: not the imagery's colour. Shade it by real depth: coastal shallows keep a little of the imagery's texture toned teal, deep water goes to navy. Distances along the coast are measured in kilometres, so…",
      "Neutral ground: the place's own colours, warmed. No colour ramps over the terrain.",
      "Amber is data (routes, lanes, the main quantity). Cool white is boundaries (lane edges, limits). Warm white is what moves and what measures (traffic, rulers, the measured line). A second data hue (a teal) appears…"
    ],
    "antiPatterns": [
      "Licences: Sentinel-2 cloudless by EOX is CC BY 4.0 only for the 2016 release (later releases are CC BY-NC-SA); AWS Terrain Tiles (SRTM, GMTED, ETOPO1, GEBCO) are free with attribution; OSM data is ODbL (credit and…",
      "Facts: every number on screen and in the narration needs a named source and a stated basis (whose estimate, which year, what is counted); when sources disagree, show both and say whose is whose. Keep them in…",
      "Resolution: z10 terrain is ~150 m per cell; very close flights look soft, small islands are missing (mark them with a dot, do not invent them). Fetch finer data only for the area the camera will really approach.",
      "Mercator vs sphere: the flat map is Web Mercator, the globe is a sphere; matching a dissolve needs the camera converted, not hand-placed, and the dissolve kept short (≈ 0.8 s)."
    ],
    "compositionChecklist": [
      "A condensed grotesk for everything Latin (e.g. Barlow Condensed, OFL): country names 600 at ~30 px with wide tracking (≈ 0.3 em); sea names 500 at ~21 px, pale blue; island and port names 15…",
      "Score: low plucked strings for a pulse, cello spiccato when things move, bowed vibraphone and harp for light and air, hand chimes or glockenspiel for each thing that lights up, frame drum on…",
      "Structures: a funnel (world → region → point → back out); a journey along one line (a river from source to sea); two places compared on one scale; a before/after on the same terrain.",
      "demo/index.html: the demo's whole film on one timeline (its strait, ships and pipelines are the demo's subject; your film maps its own): terrain meshes with baked shadows, the ribbon shader…"
    ],
    "renderHint": {
      "spriteTreatment": "stylized_3d",
      "shapeTreatment": "clean",
      "textTreatment": "clean",
      "castFloorShadow": true,
      "parallaxStrength": 1.4,
      "shader": {
        "filmicStrength": 0.26,
        "halationStrength": 0.22,
        "celContrast": 0.16,
        "vignetteStrength": 0.24,
        "halationTint": [
          1,
          0.65,
          0.24
        ]
      }
    }
  },
  "opuscar_pip_simulation": {
    "id": "opuscar_pip_simulation",
    "code": "O99",
    "name": "Blob Simulation",
    "family": "opuscar",
    "collection": "opuscar",
    "category": "infographic",
    "opuscarSlug": "pip-simulation",
    "opuscarNum": "99",
    "opuscarCategory": "Data & Maps",
    "opuscarCategoryEs": "Datos y Mapas",
    "nameAlt": "小人模拟实验",
    "uses": [
      "Evolution and natural selection",
      "Game theory and agent-based models",
      "Epidemics, queues and markets"
    ],
    "demoFilmTitle": "Is Faster Better?",
    "demoFilmLogline": "160 flocked Pips race for beans: the fast ones eat first and run dry first, and after 20 generations the board turns blue.",
    "attribution": "Lemo-Opuscar #99 — Lemomo (LemoLab)",
    "docsLicense": "CC-BY-NC-4.0",
    "coverLicense": "CC-BY-4.0",
    "coverImage": "./style-covers/opuscar/pip-simulation.jpg",
    "tagline": "A crowd of small flocked characters, the Pips, runs a real simulation on a warm paper lab board: evolution, games, epidemics, queues, markets. The rules are written in code, the…",
    "bestFor": "Evolution and natural selection, Game theory and agent-based models, Epidemics, queues and markets · Demo: \"Is Faster Better?\"",
    "artPhilosophy": "The simulation is real. Positions, headings, what each Pip eats, its energy, whether it survives and whether it has children all come from a deterministic run with a fixed seed; the picture interpolates the record.… Not Isometric Infographic (no icon people, no isometric diagram, real perspective and depth of field), not Data Storytelling (charts are never…",
    "castPolicy": "mostly_no_cast",
    "castGuidance": "Estilo centrado en el tema/medio (Blob Simulation): usa `cast: []` y `characters: []` por defecto. El diseño, los diagramas, la tipografía o el entorno cuentan la historia sin presentador.",
    "characterRenderStyle": "kurzgesagt",
    "audioProfileCode": "B6",
    "background": {
      "sourceType": "gradient",
      "color": "#f3f6ff",
      "gradientTop": "#f7f9ff",
      "gradientBottom": "#e6ecfa",
      "mood": "day"
    },
    "palette": {
      "bg": "#f3f6ff",
      "ink": "#1c2238",
      "accent": "#4a6fe3",
      "secondaryAccent": "#e0607e",
      "cardBg": "#e5ebfa"
    },
    "typography": {
      "headingFont": "Nunito",
      "subtitleFont": "Figtree",
      "subtitleColor": "#ffffff",
      "activeWordColor": "#4a6fe3",
      "accentWordColor": "#e0607e",
      "strokeColor": "#0b0c10",
      "strokeWidth": 0,
      "uppercase": false,
      "pillBackground": true,
      "pillColor": "#1c2238"
    },
    "postProcessingPreset": "clean",
    "defaultTransition": "morph",
    "directionGuideFile": "opuscar/pip-simulation.md",
    "creativeRules": [
      "The simulation is real. Positions, headings, what each Pip eats, its energy, whether it survives and whether it has children all come from a deterministic run with a fixed seed; the picture interpolates the…",
      "One Pip = one individual. Counts are Pips, distributions are Pips standing in printed bars, a population is a board full of Pips.",
      "From one to all: low close-up on one Pip (camera 1–1.3 units high, 3–3.5 away) → rise to overhead or crane to a board-wide view. Between set-ups the camera moves along a spherical interpolation around a sliding…",
      "Hop by distance: the hop phase is distance travelled ÷ stride (stride grows with speed); when a Pip stops, the hop amplitude fades with a smoothed \"moving\" factor, so feet never slide and no Pip freezes in…"
    ],
    "svgCraftingRules": [
      "Pip (three.js, instanced: one InstancedMesh per part, hundreds per frame):",
      "Body: a lathe profile, a wide-based, round-bellied, domed \"mochi\" about 0.9 tall and 1.07 wide, flat bottom sitting firmly on the board. A soft curled tuft on top (thick root, thin tip, round end). Two flat oval…",
      "Up to five team colours in a frame, taken in the order of the table.",
      "For a continuous trait the five team colours are the stops of a ramp (OKLab interpolation, lightness rising along it), so the colour of the whole board reads as the state of the population."
    ],
    "antiPatterns": [
      "Translucent, jelly, glass or clear-coated Pips look cheap and refract each other; keep them opaque flock.",
      "Fibre normals shimmer in motion without mipmaps and anisotropy; supersample.",
      "Shadow cameras that follow the camera make shadows swim; fix the sun.",
      "Screen-space AO on hundreds of small bodies flickers and halos; use contact blobs."
    ],
    "compositionChecklist": [
      "Fredoka 600 for titles and the one big number per frame (120–168 px); its rounded shapes share the Pips' character.",
      "Warm mallets and plucks: marimba, kalimba, hang, glockenspiel, xylophone, vibraphone (struck and bowed), harp, pizzicato and sustained cellos, woodblock; a synthesized shaker. No…",
      "The trait and its ramp (speed, size, sense, strategy, infection state); teams instead of a ramp for games.",
      "three.js r170 with instanced parts; a deterministic simulation module that records every step; post from core/three/post.js; the 2D canvas layer for type; sound events exported from the page…"
    ],
    "renderHint": {
      "spriteTreatment": "kurzgesagt",
      "shapeTreatment": "kurzgesagt",
      "textTreatment": "clean",
      "shader": {
        "celContrast": 0.1,
        "vignetteStrength": 0.04
      }
    }
  }
} as Record<OpuscarAnimationStyleId, AnimationStylePreset>;
