# Architecture et moteur créatif

## 1. Structure du monorepo

| Paquet | Chemin | Responsabilité |
|---|---|---|
| **`@storia/schema`** | `packages/schema` | Source unique de vérité (`Zod` + TypeScript) pour `project.json`, coordonnées normalisées, images clés, courbes d'animation, 23 styles d'animation, 36 préréglages de sous-titres, opérations de patch atomiques, reçus d'édition et **schémas de domaine Auto Publisher / Ponts** (`publisher.ts`). |
| **`@storia/renderer`** | `packages/renderer` | Moteur déterministe **PixiJS v8 / WebGL2**, shaders GLSL de post-traitement et Chroma Key, `styleEngine`, rigs 2D articulés, décors procéduraux, VFX et sous-titres karaoké mot à mot. |
| **`@storia/studio`** | `apps/studio` | Espace de travail et éditeur web NLE en **React 19 + Vite** avec interface multilingue `i18next` à 100 % (`en`/`es`/`pt`/`fr`), coque d'espace de travail minimaliste, Éditeur plein écran sans distraction, aperçus automatiques de couverture WebGL2, suite **Auto Publisher / Calendrier / Campagnes / Analytique / Comptes**, éditeur SVG en direct et vue `/render` headless. |
| **`@storia/server`** | `apps/server` | Serveur local **Fastify v5** (REST + WebSockets), persistance atomique avec instantanés `.history/`, **Suite TTS à 12 fournisseurs et Hub de Modèles Hugging Face évalué par matériel** (`tts.ts`, `ttsHub.ts`, `scripts/tts_local.py`), **moteur Auto Publisher** (SQLite WAL `publisher.db`, coffre d'identifiants `AES-256-GCM`, ponts **Publer / Buffer / Metricool**, **7 adaptateurs OAuth 2.0 natifs**, staging média compatible `Range`), fournisseur OAuth 2.1 + CIMD, Brand Kits, Community Packs, paquets `.storia`, mise à jour Stable/Nightly et exportateur Playwright → FFmpeg. |
| **`@storia/mcp`** | `apps/mcp` | Serveur **Model Context Protocol** (`stdio` et Streamable HTTP `/mcp`) avec **90 outils** pour la réalisation en direct, l'audit visuel, `capture_frame`, **l'inspection du Hub TTS et Hugging Face**, les Brand Kits, les miniatures, l'export et **9 outils d'automatisation Auto Publisher**. |
| **`@storia/desktop`** | `apps/desktop` | Application native **Rust (Tauri v2)** avec barre d'état système traduite, supervision de processus via Win32 Job Object, boîtes de dialogue natives, installateurs multiplateformes et lanceur CLI `storia-launcher`. |

---

## 2. Moteur Multi-Styles (28 styles d'animation complets)

![Galerie du moteur multi-styles WebGL2](../assets/screenshots/styles-customization.png)
*Sélecteur multi-styles en temps réel (`3D Clay`, `Kurzgesagt`, `Anime Cel`, `Retro PSX 1998`, `Paper Cutout`, `Sci-Tech`, `HD-2D / 2.5D Diorama`).*

Changer le style d'animation du projet met à jour toute l'image en temps réel : personnages, décors procéduraux, sprites, formes vectorielles, typographie, sous-titres et shaders WebGL2.

### Famille `Studio Pro` (5 styles)
- **`c1_stylized_3d` (3D Clay & Toon Studio) :** ombrage volumétrique façon pâte à modeler, reflets spéculaires, formes biseautées et titres extrudés.
- **`c2_kurzgesagt` (Kurzgesagt Science Vector) :** géométrie plate épurée sans contours noirs, séparation lumière/ombre 50/50 et décors spatiaux.
- **`c3_anime_cel` (Anime Cel-Shaded) :** cel-shading à deux tons, yeux à double reflet, halo lumineux sur les cheveux et ciels rayonnants.
- **`c4_retro_psx` (Retro PSX 1998 3D) :** rendu low-poly facetté, échantillonnage `nearest` forcé et shader CRT/PSX en 240p (trame Bayer 4×4, débordement NTSC et scanlines).
- **`c5_paper_cutout` (Paper Cutout Craft) :** bordures blanches découpées façon autocollant sur les personnages, sprites, formes et textes avec ombres portées en couches et grain papier.

### Familles `Storia`, `Code Engine B1–B8` et `Model Engine A1–A8` (18 styles)
Inclut **Storia Editorial**, **Pixel Theater 16-bit** (`b7_pixel_theater`), **Rubber Hose 1930s** (`a7`), **Amber Noir**, **Ghibli Sky**, **Greek Mythology** (`b8`), **Hand-Drawn**, **Retro TV**, **Thriller**, **Modern Pop** et les grammaires Stickman A1–A8 / B1–B8.

---

## 3. Rigs, Sous-titres, Audio et Export 1:1

![Inspecteur de rigs 2D articulés](../assets/screenshots/editor-inspector-cast.png)
*Inspecteur de personnages 2D avec poses, expressions, images-clés, parallaxe et formes d'onde audio.*

![Paramètres du moteur WebGL2 et PixiJS](../assets/screenshots/settings-render.png)
*Réglages dans **Paramètres › Rendu** : qualité d'aperçu, flou de mouvement, obturateur, limite du cache GPU, anticrénelage et *Pixel Snap*.*

- **Personnages 2D articulés :** cinématique inverse (IK) jambes et bras, 24 tenues par rôle, 26+ coiffures, poses, expressions, clignement/respiration organiques et sprites modulaires.
- **Sous-titres, TTS et mouvement :** 39 préréglages CapCut/Reels et Explicatifs, karaoké mot à mot, import `.srt`/`.vtt`, transcription hors ligne Whisper, **12 fournisseurs TTS** (`Windows SAPI`, `macOS Say`, `Edge-TTS Neural`, `Hugging Face TTS Hub [BETA]`, `Google Gemini TTS`, `Google Cloud Chirp 3 HD`, `Piper ONNX`, `Kokoro-82M`, `ElevenLabs`, `VoiceStudio`, `OpenAI`, `API HTTP personnalisée`) avec score de compatibilité GPU/VRAM et gestion des runtimes Python en 1 clic, 48 transitions avec SFX synthétisés et 66 effets temporels.
- **Bibliothèques gratuites intégrées (sans clé API) :** `Openverse`, `Iconify`, `Wikimedia Commons`, `Internet Archive Audio`, `Game & Pixel Art Sprites`, `OpenMoji` et `Storia SVG Backgrounds`, avec attribution automatique dans `credits.txt`.
- **Export 1:1 Playwright → FFmpeg :** rendu parallèle multi-worker, *motion blur* sous-image, encodage GPU (`NVENC`, `VideoToolbox`, `VAAPI`/`QSV`) avec bascule automatique sur CPU (`libx264`) et masterisation en 2 passes à **`-16 LUFS` (EBU R128)**.

---

## 4. Sous-système Auto Publisher et distribution sociale

Situé dans `apps/server/src/publisher/`, le moteur Auto Publisher s'exécute localement au sein de `@storia/server` sans aucune dépendance à une base de données cloud :

- **Persistance SQLite WAL (`publisher.db`) :** stocke `accounts`, `bridge_integrations`, `oauth_app_configs`, `export_templates`, `metadata_templates`, `campaigns`, `scheduled_posts`, `queue_jobs`, `published_posts` et `analytics_snapshots` avec `PRAGMA busy_timeout = 5000` et `PRAGMA foreign_keys = ON`.
- **Double architecture de publication :**
  - **Ponts multiplateformes (`bridgeService.ts`) :** **Publer REST API v1** (téléversement binaire MP4 direct jusqu'à 200 Mo), **Buffer GraphQL API** et **Metricool REST API v2**.
  - **Adaptateurs natifs modulaires par plateforme (`adapters/*.ts`) :** **YouTube Shorts** (envoi avec reprise + miniatures personnalisées), **TikTok** (streaming multi-blocs de 10 Mo), **Instagram Reels** (échange de jeton Meta 60 jours + URL de staging `Range`), **Facebook Reels** (jetons multi-Pages + envoi direct), **X Video**, **LinkedIn Video** et **Pinterest Video**.
- **Planificateur, Campagnes et Analytique (`schedulerService.ts`, `metadataService.ts`, `analyticsService.ts`) :** moteur de créneaux optimaux Smart Scheduler, file de nouvelles tentatives persistante avec backoff exponentiel, variantes de métadonnées IA en 5 tons × 6 langues et KPI post-publication en direct.

---

[← Guide rapide de l'éditeur](./editor-guide.md) · [Suivant : Référence technique MCP →](./mcp-and-remote.md)
