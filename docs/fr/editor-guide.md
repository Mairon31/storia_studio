# Guide rapide de l'éditeur et flux de travail

Ce guide présente l'espace de travail unifié, les couvertures de projet et les outils essentiels de montage dans **Storia Studio** — que vous créiez manuellement ou que vous affiniez des vidéos assemblées en direct par votre assistant IA via MCP.

---

## 1. Espace de travail unifié et éditeur sans distraction

![Tableau de bord unifié des projets](../assets/screenshots/home-dashboard.png)
*Barre latérale unifiée offrant un accès en 1 clic à **Projets**, **Assets**, **IA & MCP**, **Publisher**, **Calendrier**, **Analytique** et **Comptes**.*

![Éditeur WebGL2 plein écran sans distraction](../assets/screenshots/editor-workspace.png)
*Éditeur sans distraction : barre d'outils à gauche, aperçu WebGL2 60 FPS, **Inspecteur** à droite et timeline multipiste avec formes d'onde.*

Storia Studio sépare la gestion de l'espace de travail du montage vidéo en plein écran :

- **Barre latérale de l'espace de travail** — rail minimaliste et épuré offrant un accès instantané en 1 clic à **Projets**, **Styles**, **Éditeur**, **Assets**, **IA et MCP**, **Publicateur (Publisher)**, **Calendrier**, **Analytique** et **Comptes**.
- **Vue dédiée des Styles (*Overview*)** — parcourez les **107 styles d'art visuel et de direction IA** depuis l'accueil (**Phares Storia (9)** avec couvertures SVG `1280×720` et **Opuscar Film Library (98)** avec recherche et filtre sur 15 catégories) sans encombrer la barre de l'Éditeur.
- **Éditeur plein écran sans distraction** — dès que vous ouvrez un projet dans l'**Éditeur**, la barre latérale de l'espace de travail **se masque automatiquement**, offrant 100 % de votre écran au viewport WebGL2 à 60 FPS, à l'inspecteur et à la timeline multipiste (cliquez sur **Projets** dans la barre supérieure à tout moment pour revenir).
- **Aperçus automatiques de couverture de projet** — chaque carte de projet affiche un véritable aperçu visuel capturé automatiquement depuis le viewport WebGL2 lorsque vous travaillez dans l'Éditeur (ou rendu à la demande via **Miniature / Couverture**).
- **Interface 100 % multilingue** — basculez en toute fluidité entre **English**, **Español**, **Português** et **Français** depuis la barre supérieure sans perdre votre travail non enregistré.

---

## 2. Panneaux latéraux gauche de l'éditeur

![Galerie dédiée des Styles avec Storia Phares et Lemo-Opuscar](../assets/screenshots/styles-customization.png)
*Explorez les **9 styles Phares Storia** et **98 styles cinéma Lemo-Opuscar** depuis la section dédiée **Styles** de l'accueil.*

![Panneau Cast et Inspecteur des rigs 2D](../assets/screenshots/editor-inspector-cast.png)
*Panneau **Cast** couplé à l'**Inspecteur** droit : poses, expressions, tenues, transformation (`X`/`Y`/`Échelle`/`Rotation`), parallaxe et images-clés.*

![Panneau sous-titres et 39 préréglages karaoké](../assets/screenshots/editor-subtitles.png)
*Le panneau **Subs** propose 39 préréglages CapCut/Reels, l'import `.srt`/`.vtt`, le rythme TikTok et la synthèse vocale TTS depuis les sous-titres.*

| Onglet latéral | Ce que vous pouvez faire |
|---|---|
| **Scènes** | Créer, réordonner, dupliquer et ajuster la durée, l'ambiance, les transitions et le cadrage caméra par scène. |
| **Assets** | Importer vos propres fichiers de projet (`SVG`, `PNG`, `JPG`, `WebP`, `GIF`, vidéo B-roll `MP4`/`WebM`, audio et polices `.ttf`/`.otf`/`.woff`/`.woff2`), activer le rendu Pixel-Art (`nearest`) et ouvrir l'**Éditeur de code SVG en direct**. Pour des polices globales réutilisables, utilisez **Paramètres › Polices**. |
| **Stock & Wiki** | Rechercher et insérer **photos réelles, vidéos stock B-roll HD MP4, portraits de figures historiques/publiques réelles, personnages de wikis Fandom et image boards SFW** : **Pexels** (clé API gratuite), **Pixabay** (clé API gratuite), **Wikipédia** (`ES`/`EN`/`PT`/`FR`), **Wikimedia Commons Photos**, **Fandom Wikis** (`*.fandom.com`), **Safebooru (SFW)** et **Wallhaven (SFW)** — insérez en **carte Polaroid/PiP**, **Sprite**, **Arrière-plan** ou **Vidéo B-roll** avec attribution automatique dans `credits.txt`. |
| **Vecteurs** | Rechercher et importer des millions de ressources gratuites (`Openverse`, `Iconify`, `Game & Pixel Art Sprites`, `OpenMoji`, `Wikimedia Commons` et arrière-plans SVG inclus). |
| **Audio** | Importer vos propres **Audios, SFX et Musiques** (via sélecteur natif ou glisser-déposer) et explorer les bibliothèques gratuites ou **Mes Audios / Local**. |
| **Voix TTS** | Synthétiser une narration depuis un texte ou directement depuis les sous-titres (groupé ou synchronisé par bloc) via **12 fournisseurs TTS** (**Windows SAPI**, **macOS Say**, **Edge-TTS Neural 0 €**, **Hugging Face TTS Hub `BETA`** — filtré aux modèles installés, **Google Gemini TTS** avec direction de style, **Google Cloud Chirp 3 HD**, **Piper ONNX**, **Kokoro-82M**, **ElevenLabs**, **VoiceStudio**, **OpenAI**, **API HTTP personnalisée**). Consultez **[Suite TTS & Hub de Modèles](./tts-and-model-hub.md)**. |
| **Transit.** | Appliquer **48** transitions style CapCut et 3D (`depth_zoom_3d`, `card_flip_3d`, `cube_rotate_3d`, `dof_blur_cross`, `anamorphic_flare_wipe`, `parallax_wipe_25d`, `ink_brush_wipe`, `portal_vortex`) avec effets sonores procéduraux synchronisés. |
| **Effets** | Ajouter **66** effets temporels dont la caméra 3D réelle (`camera_orbit_3d`, `crane_reveal`, `dolly_push_3d`, `rack_focus_dof`, `parallax_sway_25d`, `cinematic_tracking`), les shaders GPU (`tilt_shift_dof`, `anamorphic_bloom`, `spiderverse_halftone`, `filmic_teal_orange`) et les atmosphères 3D (`volumetric_fog`, `floating_embers_3d`). |
| **Casting** | Créer des personnages 2D articulés avec tenues par rôle, coiffures, chapeaux, lunettes, poses, clignement/respiration organiques, IK, ombres portées 3D en perspective et rim-light GPU. |
| **Sous-titres** | Éditer les sous-titres, importer `.srt`/`.vtt`, transcrire hors ligne avec **Whisper** et choisir parmi 39 préréglages CapCut/Reels et Explicatifs (dont **Kurzgesagt Explicatif**, **Editorial Selection Box** et **Sci-Tech Acid Lime**). |
| **Look** | Activer les shaders GPU WebGL2 (`PSX 1998`, `Pixel Art`, `Cinematic`, `Noir`, Tilt-Shift DoF, ACES Filmic, bloom anamorphique, halation, grain, vignettage) et restaurer des instantanés depuis les reçus d'édition. |

> **Où sont passés les Styles ?** La galerie **Styles** a quitté la barre latérale de l'éditeur pour rejoindre une section dédiée **Styles** dans l'espace principal (`StylesOverviewView`), avec **9 styles Phares Storia** et **98 styles cinéma Lemo-Opuscar** sur 15 catégories.

---

## 3. Gestionnaire global de polices hors ligne (**Paramètres › Polices**)

Ouvrez **Paramètres › Polices** (ou cliquez sur **`+ Polices`** dans le sélecteur typographique de l'**Inspecteur** / des **Sous-titres**, ou via `Ctrl + K`) :

- **Mes polices (import local) :** glissez-déposez ou sélectionnez un ou plusieurs fichiers multi-graisses (`.ttf`, `.otf`, `.woff2`, `.woff`, max `15 Mo` chacun ; Web et Tauri Desktop). Famille, graisse (`100`–`900`) et italique sont détectés automatiquement, avec renommage, édition de catégorie et suppression par graisse ou famille entière.
- **Explorer les bibliothèques gratuites (sans clé API) :** recherchez et prévisualisez en direct **2 290+ polices gratuites** avec texte d'essai et curseur de taille sur **Google Fonts** (~1 995, repli CSS2), **Fontshare** (100 polices ITF gratuites : *Satoshi*, *Clash Display*, *Cabinet Grotesk*, *General Sans*, *Switzer*) et **Fontsource Open Source** (~198 polices OFL/MIT : *0xProto*, *Cascadia Code*, *Monaspace Neon*, etc.).
- **Parité 100 % hors ligne :** les graisses choisies (Regular + Bold par défaut, jusqu'à 6) sont stockées localement dans `<modelsDir>/fonts/` (`manifest.json`, cache 12 h + repli hors ligne curaté), visibles aussitôt dans `VisualFontPicker` (onglet **Installées**, badges `LOCAL` / `OFFLINE`) et **Brand Kits**, et chargées à l'identique dans l'aperçu WebGL2 et l'export FFmpeg.

---

## 4. Importer vos propres Audios, SFX et Musiques

![Bibliothèque audio, SFX et import local](../assets/screenshots/editor-audio-library.png)
*Importez vos propres fichiers (`SFX`, `Musique`, `Voix`, `Ambiance`) ou recherchez des sons CC0/CC-BY sur **Openverse** et **Wikimedia Commons**.*

![Paramètres — Bibliothèques gratuites](../assets/screenshots/settings-libraries.png)
*Activez/désactivez les sources sans clé API (**Openverse**, **Iconify Vector Hub**, **Wallhaven**, **Safebooru**, **Wikimedia**) dans **Paramètres › Bibliothèques**.*

Ouvrez l'onglet **Audio** dans la barre latérale gauche :

1. Choisissez le rôle de la piste cible : **SFX**, **Musique**, **Voix** ou **Ambiance**.
2. Cliquez sur **Choisir des fichiers ou glisser ici** ou déposez un ou plusieurs fichiers audio directement sur la carte.
3. Formats pris en charge : `MP3`, `WAV`, `M4A`, `AAC`, `AIFF`, `CAF`, `OGG`, `OPUS`, `FLAC` et `WebM`.
4. Storia Studio mesure la **durée exacte**, crée automatiquement la piste correspondante si besoin et insère les clips à la position de la tête de lecture.
5. Gardez **Enregistrer dans Mes Audios** coché pour conserver une copie réutilisable dans `<modelsDir>/user-audio/` accessible dans tous vos projets.

> **Compatibilité macOS :** les formats que WebKit/Safari ne décode pas nativement (`.ogg`, `.opus`, `.aiff`, `.caf`) sont automatiquement transcodés en `WAV 48 kHz stéréo` lors de l'import.

---

## 5. Timeline, Vidéo B-Roll et Mixage audio

![Fenêtre Brand Kits réutilisables](../assets/screenshots/brand-kits-modal.png)
*Enregistrez et appliquez vos identités visuelles de chaîne (palette, polices, style, sous-titres, format et filigrane) dans **Brand Kits**.*

![Paramètres — Moteur de rendu WebGL2 et PixiJS](../assets/screenshots/settings-render.png)
*Ajustez qualité d'aperçu, flou de mouvement, angle d'obturation (`180°`), cache GPU, anticrénelage et *Pixel Snap* dans **Paramètres › Rendu**.*

![Paramètres — Interface et langue](../assets/screenshots/settings-interface.png)
*Personnalisez langue, thème, densité, raccourcis, formes d'onde et zones sûres dans **Paramètres › Interface & langue**.*

- **Titres centrés en espace écran et épinglage HUD :** les calques de texte utilisent `parallaxDepth = 0` par défaut afin que les titres restent centrés lors des mouvements de caméra (glisser/aimanter en espace écran + correctif HUD en 1 clic dans l'**Inspecteur**).
- **Aimantation (Snap) :** aligne clips, scènes, calques, marqueurs et sous-titres à l'image près.
- **Vidéo B-Roll MP4 / WebM et Chroma Key :** ajoutez des calques vidéo avec incrustation fond vert/bleu en temps réel sur WebGL2.
- **Auto Jump-Cut et Beat Grid :** supprimez automatiquement les silences morts avec FFmpeg `silencedetect` et détectez les repères BPM pour des coupes rythmées.
- **Éditeur de courbes (Graph Curve Editor) :** ajustez les courbes d'accélération et de ressort directement sur la timeline.
- **Auto-Ducking et DSP en 1 clic :** baisse automatiquement la musique sous la voix et applique débruitage, amélioration vocale ou normalisation `-16 LUFS`.
- **Brand Kits et Paquets Portables `.storia` :** sauvegardez des identités de chaîne (palette, polices, style, sous-titres) et exportez/importez des archives `.storia` autonomes.

---

## 6. Raccourcis clavier essentiels

| Raccourci | Action |
|---|---|
| `Espace` | Lire / Mettre en pause l'aperçu 60 FPS |
| `Ctrl + K` / `Cmd + K` | Ouvrir la Palette de commandes |
| `←` / `→` | Reculer ou avancer d'une image exacte |
| `Maj + ←` / `→` | Sauter 5 images |
| `Ctrl + Z` / `Ctrl + Maj + Z` | Annuler / Rétablir atomique |
| `Ctrl + S` | Enregistrer immédiatement le projet sur disque |
| `Ctrl + E` | Ouvrir la fenêtre d'export MP4 |
| `Ctrl + Molette` | Zoomer / dézoomer l'aperçu |

---

## 7. Export MP4 1:1, Couvertures et Publication automatique

![Fenêtre d'export FFmpeg 1:1 avec NVENC](../assets/screenshots/export-modal.png)
*Fenêtre **Export vidéo (`FFmpeg 1:1`)** : ratio, résolution, FPS, profil CRF, encodeur GPU (`h264_nvenc`), *workers* parallèles, flou de mouvement, `.srt` et mastering `-16 LUFS`.*

1. Appuyez sur `Ctrl + E` ou cliquez sur **Exporter MP4** dans la barre supérieure.
2. Choisissez la résolution (`720p`, `1080p`, `2K` ou `4K`), les FPS (`24`, `30`, `60`) et la qualité.
3. Laissez l'encodeur sur **Auto** pour utiliser automatiquement **NVIDIA NVENC**, **macOS VideoToolbox**, **Linux VAAPI/QSV** ou **CPU (`libx264`)**.
4. Activez optionnellement le *Motion Blur* sous-image et l'export `.srt`, ou générez des couvertures `16:9` / `9:16` / `1:1` depuis **Miniature / Couverture** dans la barre supérieure.
5. Les fichiers MP4 terminés sont enregistrés dans `<projectsDir>/<projet>/exports/` avec masterisation audio en 2 passes à **`-16 LUFS` (EBU R128)**.
6. Prêt à diffuser ? Passez dans **Publicateur (Publisher)** pour générer automatiquement les titres/légendes/hashtags par IA et publier directement sur **YouTube Shorts, TikTok, Instagram Reels, Facebook Reels, X, LinkedIn et Pinterest** — consultez le **[Guide Auto Publisher](./auto-publisher.md)**.

---

[← Démarrage et installation](./getting-started.md) · [Suivant : Suite TTS & Hub de Modèles →](./tts-and-model-hub.md)
