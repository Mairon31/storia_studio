# Architecture et moteur créatif

## 1. Structure du monorepo

| Paquet | Chemin | Responsabilité |
|---|---|---|
| **`@storia/schema`** | `packages/schema` | Source unique de vérité (`Zod` + TypeScript) pour `project.json`, coordonnées normalisées, helpers partagés de projection caméra/écran (`TextLayerSchema.parallaxDepth` par défaut `0`), images clés, courbes d'animation, **107 styles d'art visuel** (`styles.ts` + `opuscarStyles.ts`), 39 préréglages de sous-titres, opérations de patch atomiques, reçus d'édition et **schémas de domaine Auto Publisher / Ponts** (`publisher.ts`). |
| **`@storia/renderer`** | `packages/renderer` | Moteur déterministe **PixiJS v8 / WebGL2**, shaders GLSL de post-traitement et Chroma Key, `styleEngine` (dont contour 8 directions pour `c5_paper_cutout` et profil sans grain + DOF pour `c10_hybrid_2d3d`), rigs 2D articulés (`cozy_minimal`, `historical_cartoon`, `cartoon_bean_2d`), décors procéduraux, VFX et sous-titres karaoké mot à mot. |
| **`@storia/studio`** | `apps/studio` | Espace de travail et éditeur web NLE en **React 19 + Vite** avec interface multilingue `i18next` à 100 % (`en`/`es`/`pt`/`fr`), coque d'espace de travail minimaliste avec vue dédiée **Styles** (`StylesOverviewView.tsx`) et **Paramètres › Polices** (`FontsSettingsPanel.tsx` + registre réactif `FontFace` dans `lib/fonts.ts`), Éditeur plein écran sans distraction, aperçus automatiques de couverture WebGL2, suite **Auto Publisher / Calendrier / Campagnes / Analytique / Comptes**, éditeur SVG en direct et vue `/render` headless. |
| **`@storia/server`** | `apps/server` | Serveur local **Fastify v5** (REST + WebSockets), persistance atomique avec instantanés `.history/`, guides `SKILL.md` natifs (`styleSkills/`) + 98 guides `STYLE.md` intégraux Lemo-Opuscar (`data/opuscar/`), **Gestionnaire global de polices hors ligne** (`fontManager.ts` + routes `/api/fonts*`), **Suite TTS à 12 fournisseurs et Hub de Modèles Hugging Face évalué par matériel** (`tts.ts`, `ttsHub.ts`, `scripts/tts_local.py`), **moteur Auto Publisher** (SQLite WAL `publisher.db`, coffre d'identifiants `AES-256-GCM`, ponts **Publer / Buffer / Metricool**, **7 adaptateurs OAuth 2.0 natifs**, staging média compatible `Range`), fournisseur OAuth 2.1 + CIMD, Brand Kits, Community Packs, paquets `.storia`, mise à jour Stable/Nightly et exportateur Playwright → FFmpeg. |
| **`@storia/mcp`** | `apps/mcp` | Serveur **Model Context Protocol** (`stdio` et Streamable HTTP `/mcp`) avec **90 outils** pour la réalisation en direct, l'audit visuel, `capture_frame`, **l'inspection du Hub TTS et Hugging Face**, les Brand Kits, les miniatures, l'export et **9 outils d'automatisation Auto Publisher**. |
| **`@storia/desktop`** | `apps/desktop` | Application native **Rust (Tauri v2)** avec barre d'état système traduite, supervision de processus via Win32 Job Object, boîtes de dialogue natives, installateurs multiplateformes et lanceur CLI `storia-launcher`. |

---

## 2. Moteur de direction artistique multi-styles (107 skills visuels)

Les styles sont présentés dans la vue dédiée **Styles** de l'accueil (`StylesOverviewView.tsx`, déplacée hors de la barre latérale de l'Éditeur) et conçus comme de véritables **skills de direction artistique IA**, servis via `GET /api/director/styles` et `GET /api/director/guides/*`.

![Galerie des Styles Phares Storia et Lemo-Opuscar](../assets/screenshots/styles-customization.png)
*Vue dédiée **Styles** séparant les **9 styles Phares Storia** et les **98 styles cinéma Lemo-Opuscar**, avec recherche et filtre sur 15 catégories.*

### Collection Phare Storia (9 styles natifs, `collection: "storia"`)
Chaque style dispose d'une couverture SVG `1280×720` (`apps/studio/public/style-covers/*.svg`) et de son guide `SKILL.md` (`apps/server/src/styleSkills/`) :

| ID | Code | Style | Notes visuelles et moteur |
|---|---|---|---|
| `storia_editorial` | `ST` | **Storia Editorial 2D** | Direction narrative éditoriale phare (`storia-editorial.md`). |
| `a4_cozy` | `A4` | **Cozy Storytelling** | Esthétique chaleureuse illustrée + rig `cozy_minimal` (`cozy-storytelling.md`). |
| `a5_historical` | `A5` | **Historical Cartoon** | Trait de dessin historique + rig `historical_cartoon` (`historical-cartoon.md`). |
| `c1_stylized_3d` | `3D` | **3D Clay & Toon Studio** | Ombrage volumétrique pâte à modeler, reflets spéculaires et biseaux (`clay-toon-3d.md`). |
| `c2_kurzgesagt` | `KZ` | **Kurzgesagt** | Vecteur plat sans contour à division lumière/ombre 50/50 — privilégie un art original propre au sujet (`kurzgesagt.md`). |
| `c5_paper_cutout` | `PAP` | **Paper Cutout** | Papier découpé en couches avec contour de silhouette amélioré en 8 directions dans `StoriaRenderer.ts` (`paper-cutout.md`). |
| `c6_scitech_infographic` | `LAB` | **Sci-Tech Lab** | Infographie scientifique à fort contraste et schémas précis (`scitech-lab.md`). |
| `c7_editorial_cutaway` | `DOC` | **Editorial Cutaway** | Vues en coupe documentaires et légendes superposées (`editorial-cutaway.md`). |
| `c10_hybrid_2d3d` | `C3D` | **Cartoon & 3D World** | Personnages 2D dans un univers à profondeur 3D adapté de `mromidev/claude-animated-shorts`, rig `cartoon_bean_2d` (encre prune `#241726` variable) et profil sans grain + DOF (`cartoon-3d-world.md`). |

### Opuscar Film Library (98 styles, `collection: "opuscar"`)
Intégration intégrale de [`lemomo-ai/lemo-opuscar`](https://github.com/lemomo-ai/lemo-opuscar) sur **15 catégories** (`opuscar_<slug>`, hors `living-screencast`), dans `apps/server/data/opuscar/` (`STYLE.md`, `DIRECTOR.md`, `TECHNIQUE.md`, `CREDITS.md`, `LICENSE.txt`, `REUSE.toml`) avec adaptateur natif Storia Studio. Guides sous **CC BY-NC 4.0** (usage non commercial, SecondFirst Pty Ltd / LemoLab) et couvertures sous **CC BY 4.0**.

---

## 3. Gestionnaire global de polices hors ligne (`/api/fonts`)

Implémenté dans `apps/server/src/fontManager.ts` (`UserFontManager`) avec registre réactif `FontFace` dans `apps/studio/src/lib/fonts.ts` (`useInstalledFonts()`) :

- **Stockage :** `<modelsDir>/fonts/` avec écriture atomique dans `manifest.json` et cache `.catalog-cache.json` (TTL 12 h + repli hors ligne curaté).
- **Parité 1:1 hors ligne :** `GET /api/fonts` réunit les polices importées/téléchargées et les polices OFL incluses (`source: "bundled"`). `App.tsx` et `RenderHarness.tsx` (Chromium headless) appellent `ensureBundledFontsLoaded()` ; `ensureGoogleFontLoaded()` ignore le CSS distant lorsque la famille est déjà locale.
- **Routes REST :** `GET /api/fonts`, `GET /api/fonts/:filename` (`X-Content-Type-Options: nosniff`), `GET /api/fonts/library/search` (Google Fonts, Fontsource Open Source, Fontshare), `POST /api/fonts/import` (jusqu'à 24 fichiers, max `15 Mo`, validation d'extension et *magic bytes*), `POST /api/fonts/library/install` (jusqu'à 6 graisses via liste blanche HTTPS avec contrôle manuel des redirections + repli CSS2), `PATCH /api/fonts/:id` et `DELETE /api/fonts/:id` (graisse unique ou `?byFamily=true`).

---

## 4. Rigs, Sous-titres, Audio et Export 1:1

![Inspecteur de rigs 2D articulés](../assets/screenshots/editor-inspector-cast.png)
*Inspecteur de personnages 2D avec poses, expressions, images-clés, parallaxe et formes d'onde audio.*

![Paramètres du moteur WebGL2 et PixiJS](../assets/screenshots/settings-render.png)
*Réglages dans **Paramètres › Rendu** : qualité d'aperçu, flou de mouvement, obturateur, limite du cache GPU, anticrénelage et *Pixel Snap*.*

- **Personnages 2D articulés (casting optionnel) :** cinématique inverse (IK) jambes et bras, rigs dédiés (`cozy_minimal`, `historical_cartoon`, `cartoon_bean_2d`), 24 tenues par rôle, 26+ coiffures, poses, expressions, clignement/respiration organiques et sprites modulaires. Le casting est strictement optionnel (`cast: []`).
- **Projection des titres en espace écran :** `TextLayerSchema.parallaxDepth` vaut `0` par défaut via des helpers partagés dans `@storia/schema` afin d'éviter tout décalage ou rognage des titres centrés lors des mouvements de caméra.
- **Sous-titres, TTS et mouvement :** 39 préréglages CapCut/Reels et Explicatifs, karaoké mot à mot, import `.srt`/`.vtt`, transcription hors ligne Whisper, **12 fournisseurs TTS** (`Windows SAPI`, `macOS Say`, `Edge-TTS Neural`, `Hugging Face TTS Hub [BETA]`, `Google Gemini TTS`, `Google Cloud Chirp 3 HD`, `Piper ONNX`, `Kokoro-82M`, `ElevenLabs`, `VoiceStudio`, `OpenAI`, `API HTTP personnalisée`) avec score de compatibilité GPU/VRAM et gestion des runtimes Python en 1 clic, 48 transitions avec SFX synthétisés et 66 effets temporels.
- **Bibliothèques gratuites intégrées (sans clé API) :** `Openverse`, `Iconify`, `Wikimedia Commons`, `Internet Archive Audio`, `Game & Pixel Art Sprites`, `OpenMoji` et `Storia SVG Backgrounds`, avec attribution automatique dans `credits.txt`.
- **Export 1:1 Playwright → FFmpeg :** rendu parallèle multi-worker, *motion blur* sous-image, encodage GPU (`NVENC`, `VideoToolbox`, `VAAPI`/`QSV`) avec bascule automatique sur CPU (`libx264`) et masterisation en 2 passes à **`-16 LUFS` (EBU R128)**.

---

## 5. Sous-système Auto Publisher et distribution sociale

Situé dans `apps/server/src/publisher/`, le moteur Auto Publisher s'exécute localement au sein de `@storia/server` sans aucune dépendance à une base de données cloud :

- **Persistance SQLite WAL (`publisher.db`) :** stocke `accounts`, `bridge_integrations`, `oauth_app_configs`, `export_templates`, `metadata_templates`, `campaigns`, `scheduled_posts`, `queue_jobs`, `published_posts` et `analytics_snapshots` avec `PRAGMA busy_timeout = 5000` et `PRAGMA foreign_keys = ON`.
- **Double architecture de publication :**
  - **Ponts multiplateformes (`bridgeService.ts`) :** **Publer REST API v1** (téléversement binaire MP4 direct jusqu'à 200 Mo), **Buffer GraphQL API** et **Metricool REST API v2**.
  - **Adaptateurs natifs modulaires par plateforme (`adapters/*.ts`) :** **YouTube Shorts** (envoi avec reprise + miniatures personnalisées), **TikTok** (streaming multi-blocs de 10 Mo), **Instagram Reels** (échange de jeton Meta 60 jours + URL de staging `Range`), **Facebook Reels** (jetons multi-Pages + envoi direct), **X Video**, **LinkedIn Video** et **Pinterest Video**.
- **Planificateur, Campagnes et Analytique (`schedulerService.ts`, `metadataService.ts`, `analyticsService.ts`) :** moteur de créneaux optimaux Smart Scheduler, file de nouvelles tentatives persistante avec backoff exponentiel, variantes de métadonnées IA en 5 tons × 6 langues et KPI post-publication en direct.

---

[← Guide rapide de l'éditeur](./editor-guide.md) · [Suivant : Référence technique MCP →](./mcp-and-remote.md)
