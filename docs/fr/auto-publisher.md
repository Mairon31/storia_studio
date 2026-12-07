# Auto Publisher, Calendrier de Contenu, Campagnes et Analytique

**Storia Studio Auto Publisher** est une suite complète de publication sur les réseaux sociaux *local-first*, intégrée nativement dans Storia Studio. Elle connecte directement vos projets d'animation terminés à **YouTube Shorts**, **TikTok**, **Instagram Reels**, **Facebook Reels**, **X (Twitter) Video**, **LinkedIn Video** et **Pinterest Video** — avec des exports FFmpeg optimisés par plateforme, la génération de métadonnées par IA, un Calendrier de Contenu par glisser-déposer, des Campagnes multi-jours, une Analytique post-publication et une automatisation IA complète via **9 outils MCP**.

::: tip Vous configurez vos comptes sociaux pour la première fois ?
Si vous n'avez pas encore connecté vos chaînes sociales, commencez par suivre notre **[Guide de connexion des comptes sociaux](./social-accounts-guide.md)** pas à pas. Vous pouvez connecter les 7 plateformes en moins de 2 minutes avec **Publer**, **Buffer** ou **Metricool**, ou configurer des applications **OAuth 2.0 Natif Direct** sans aucun intermédiaire tiers.
:::

---

## 1. Navigation unifiée de l'espace de travail

![Tableau de bord des projets avec couvertures WebGL2](../assets/screenshots/home-dashboard.png)
*Vue **Projets** avec couvertures WebGL2 automatiques, badges de statut, filtres de ratio et barre de navigation de distribution.*

Storia Studio sépare la gestion de l'espace de travail du montage sans distraction :

- **Barre latérale minimaliste de l'espace de travail** — visible dans toutes les vues de gestion :
  - **Projets** — parcourez vos projets avec des **aperçus de couverture WebGL2 automatiques**, des filtres par format (`9:16`, `16:9`, `1:1`), des modèles rapides et l'import/export `.storia`.
  - **Éditeur** — ouvre l'éditeur non linéaire en plein écran (**la barre latérale se masque automatiquement** afin que 100 % de votre écran soit dédié au viewport, à l'inspecteur et à la timeline).
  - **Assets** — bibliothèque centralisée pour vos médias de projet, vos audios personnels et vos Brand Kits.
  - **IA et MCP** — configuration en un clic pour Claude Code, ChatGPT, Gemini, Codex, OpenCode et Google Antigravity.
  - **Publicateur (Publisher)** — composeur de publication rapide, file d'attente persistante, modèles d'export et historique des publications.
  - **Calendrier** — planificateur quotidien, hebdomadaire et mensuel avec replanification par glisser-déposer et **Smart Scheduler IA**.
  - **Analytique** — métriques de croissance multiplateformes, graphiques de rétention/CTR/engagement, meilleures vidéos et exports CSV/JSON.
  - **Comptes** — centre de comptes sécurisé en `AES-256-GCM` pour les ponts **Publer / Buffer / Metricool** et **OAuth 2.0 Natif Direct**.

### Aperçus automatiques de couverture de projet

Chaque carte de projet dans **Projets** affiche automatiquement une couverture visuelle nette :

1. **Capture automatique depuis WebGL2 :** pendant que vous travaillez dans l'Éditeur, Storia Studio capture une image haute résolution nette depuis le viewport WebGL2 (`POST /api/projects/:id/cover`) et l'enregistre à côté du projet.
2. **Rendu serveur à la demande :** si un projet a été créé via MCP ou n'a pas encore été ouvert, vous pouvez générer une image de couverture directement (`POST /api/projects/:id/cover/render`) ou utiliser le générateur **Miniature / Couverture** dans la barre supérieure de l'Éditeur.

---

## 2. Flux de publication de bout en bout

![Auto Publisher, campagnes actives et file d'attente](../assets/screenshots/publisher-overview.png)
*Vue **Publisher** : sélection du projet, comptes cibles, modèles FFmpeg, métadonnées IA, **Campagnes automatisées** et **File de publication**.*

Lorsqu'un projet est prêt (ou que son statut passe à **Terminé**), Auto Publisher exécute un pipeline local fiable en 7 étapes :

1. **Détection d'achèvement :** Storia Studio détecte automatiquement les projets terminés et les rend immédiatement disponibles dans le Publicateur, le Calendrier et le Créateur de campagnes.
2. **Export FFmpeg optimisé par plateforme :** génère le format exact, la résolution, le débit binaire et le mastering sonore `-16 LUFS` requis par chaque réseau cible à l'aide de vos **Modèles d'export** réutilisables.
3. **Génération de métadonnées par IA :** rédige des **Titres**, **Légendes**, **Descriptions**, **Hashtags**, **Mots-clés** et **CTA** adaptés à chaque plateforme (par exemple, accroches percutantes pour TikTok, titres optimisés SEO pour YouTube Shorts, légendes narratives pour Instagram Reels).
4. **File de publication (SQLite WAL) :** place chaque compte cible dans une file de tâches durable (`pending` → `scheduled` → `publishing` → `published`), empêchant les doublons et respectant les quotas quotidiens par compte.
5. **Diffusion immédiate ou planifiée :** publie immédiatement, à une date/heure précise, ou sur le meilleur créneau d'engagement choisi par le **Smart Scheduler IA**.
6. **Livraison fiable et nouvelles tentatives :** téléverse via votre pont **Publer / Buffer / Metricool** ou votre **adaptateur OAuth 2.0 natif**, avec nouvelles tentatives automatiques par backoff exponentiel et journaux d'erreur détaillés en cas de coupure réseau.
7. **Analytique post-publication :** collecte les métriques de performance après la publication et les réinjecte dans le Smart Scheduler et le tableau de bord Analytique.

---

## 3. Plateformes prises en charge et limites techniques

Auto Publisher valide automatiquement la durée, la taille du fichier, le nombre de caractères et la limite de hashtags avant l'envoi :

| Plateforme | Format par défaut | Durée max. | Taille max. | Titre / Légende max. | Hashtags max. | Limite quotidienne par défaut | Tunnel public requis ? |
|---|---|---:|---:|---:|---:|---:|---|
| **YouTube Shorts** | `9:16` | `180 s` (3 min) | `2 048 Mo` | `100` / `5 000` | `15` | `6` | Non (Direct avec reprise) |
| **TikTok** | `9:16` | `600 s` (10 min) | `4 096 Mo` | `150` / `2 200` | `10` | `10` | Non (Direct multi-blocs) |
| **Instagram Reels** | `9:16` | `90 s` | `1 024 Mo` | `120` / `2 200` | `20` | `25` | **Oui** (Natif) / **Non** (via Publer) |
| **Facebook Reels** | `9:16` | `90 s` | `1 024 Mo` | `120` / `2 200` | `12` | `25` | Non (Binaire direct) |
| **X (Twitter) Video** | `9:16` / `16:9` | `140 s` | `512 Mo` | `280` / `280` | `4` | `20` | Non (Direct par blocs) |
| **LinkedIn Video** | `9:16` / `16:9` | `600 s` | `2 048 Mo` | `200` / `3 000` | `5` | `10` | Non (Binaire direct) |
| **Pinterest Video** | `9:16` | `300 s` | `2 048 Mo` | `100` / `500` | `8` | `20` | Non (Envoi direct) |

::: info Quand un Cloudflare Tunnel est-il requis ?
- **Jamais requis** pour **Publer API** (Publer reçoit le MP4 directement par téléversement multipart jusqu'à 200 Mo), **YouTube Shorts natif**, **TikTok natif**, **Facebook Reels natif**, **X natif**, **LinkedIn natif** ou **Pinterest natif**.
- **Requis** lors de la publication vidéo via **Instagram Reels natif**, **Buffer GraphQL API** ou **Metricool API**, car ces API récupèrent la vidéo depuis une URL HTTPS temporaire avec expiration hébergée par Storia Studio (`/api/publisher/media-stage/:token.mp4`, avec prise en charge complète de `HEAD` et HTTP `Range 206`).
:::

---

## 4. Pipelines d'export auto et modèles réutilisables

Chaque plateforme sociale peut utiliser un **Modèle d'export** dédié enregistré dans SQLite (`export_templates`), afin de ne jamais avoir à reconfigurer FFmpeg deux fois.

### Spécifications intégrées formats courts et paysage

| Format (ratio) | Résolutions prises en charge | Préréglages de débit | Mastering audio |
|---|---|---|---|
| **Vertical `9:16`** *(Shorts, Reels, TikTok, Pinterest)* | `1080×1920` (Full HD), `1440×2560` (2K QHD), `2160×3840` (4K UHD) | **Bas** (envoi rapide), **Standard** (équilibré), **Élevé** (netteté maximale) | 2 passes `-16 LUFS` EBU R128 |
| **Horizontal `16:9`** *(YouTube, X, LinkedIn)* | `1920×1080`, `2560×1440`, `3840×2160` | **Bas**, **Standard**, **Élevé** | 2 passes `-16 LUFS` EBU R128 |
| **Carré `1:1` / Portrait `4:5`** *(Instagram, LinkedIn)* | `1080×1080`, `1080×1350` | **Bas**, **Standard**, **Élevé** | 2 passes `-16 LUFS` EBU R128 |

### Créer des modèles d'export personnalisés
1. Ouvrez **Publicateur (Publisher)** et faites défiler jusqu'à **Modèles d'export**.
2. Choisissez la plateforme cible, la résolution, les FPS (`24`, `30`, `60`), le préréglage de débit, la cible de volume sonore (`-16 LUFS` recommandé) et si vous souhaitez incruster les sous-titres.
3. Activez **Définir par défaut** pour cette plateforme afin de l'appliquer automatiquement à chaque publication ou campagne.

---

## 5. Générateur de métadonnées IA

Plutôt que de copier-coller un texte identique sur chaque réseau social, Storia Studio génère des **variantes propres à chaque plateforme** à partir du titre, de la description, du script et des sous-titres de votre projet.

### Exemple de résultat — Projet : *« La Chute de Rome »*

| Plateforme | Style généré |
|---|---|
| **YouTube Shorts** | **Titre :** *« L'effondrement de Rome expliqué en 60 secondes »* · Description SEO + `#Shorts #Histoire #RomeAntique` |
| **TikTok** | **Légende :** *« Rome n'est pas tombée pour la raison que vous croyez — attendez le dernier tournant... »* + hashtags tendance + CTA de rétention |
| **Instagram Reels** | **Légende :** *« L'empire qui a changé l'histoire à jamais. Enregistrez ce reel pour revoir les 3 points de bascule... »* + CTA d'enregistrement/partage |

### Tons et langues pris en charge

- **5 tons :** `Educational`, `Viral`, `Professional`, `Storytelling`, `News`
- **6 langues :** `English (en)`, `Spanish (es)`, `Portuguese (pt)`, `Japanese (ja)`, `French (fr)`, `German (de)`
- **Modèles de métadonnées réutilisables :** enregistrez les hashtags signature de votre chaîne, vos mentions légales, liens sponsors ou CTA par défaut et appliquez-les en un clic.

---

## 6. Calendrier de Contenu et Smart Scheduler IA

![Calendrier de contenu et Smart Scheduler IA](../assets/screenshots/publisher-calendar.png)
*Vue mensuelle du **Calendrier** avec créneaux planifiés, bac glisser-déposer en bas et recommandations du **Smart Scheduler IA**.*

Ouvrez **Calendrier** dans la barre latérale gauche pour planifier visuellement des semaines ou des mois de contenu.

### Vues et actions
- **Vues Jour / Semaine / Mois :** changez d'échelle à tout moment avec filtrage instantané par statut.
- **Badges de statut :**
  - **À venir (`scheduled` / `pending`)** — mis en file pour une diffusion ultérieure.
  - **Publié (`published`)** — en ligne sur la plateforme cible (cliquez pour ouvrir l'URL externe de la publication).
  - **Échec (`failed` / `retrying`)** — affiche le journal d'erreur exact ainsi qu'un bouton **Réessayer** en 1 clic.
  - **Brouillon (`draft`)** — enregistré avec ses métadonnées et son préréglage d'export, pas encore mis en file.
- **Replanification par glisser-déposer :** faites glisser n'importe quelle carte planifiée vers un autre jour ou créneau horaire ; Storia Studio met immédiatement à jour la planification dans SQLite.
- **Replanification en lot :** décalez un lot entier de publications à venir vers l'avant ou l'arrière de plusieurs heures ou jours tout en conservant les règles d'espacement.
- **Traitement par lots et priorité de file :** attribuez une priorité plus élevée aux sorties d'actualité afin qu'elles soient publiées avant les contenus intemporels.

### Comment le Smart Scheduler IA sélectionne les meilleurs créneaux
Lorsque vous cliquez sur **Smart Schedule** (ou omettez un horodatage explicite dans `schedule_video`), Storia Studio analyse :
1. **Votre historique analytique** (vues, rétention et taux d'engagement par heure et par jour de la semaine sur vos comptes connectés).
2. **Les repères de démarrage à froid par plateforme** (par ex. pics YouTube Shorts à `12:00 / 15:00 / 18:00 / 20:00` ; TikTok à `11:00 / 14:00 / 19:00 / 21:00` ; matinées en semaine sur LinkedIn `08:00–12:00`).
3. **L'espacement actuel de votre file et vos limites quotidiennes** afin que deux vidéos n'entrent jamais en collision sur un même compte.

---

## 7. Campagnes automatisées multi-jours

Vous disposez d'une réserve de vidéos courtes prêtes (par exemple, **20 vidéos terminées** à publier régulièrement sur **30 jours**) ? Utilisez **Campagnes** pour les transformer en calendrier de diffusion autonome.

### Préréglages de campagnes intégrés

| Préréglage | Cadence | Durée par défaut | Idéal pour |
|---|---|---:|---|
| **Daily Growth** (`daily_growth`) | `1–2 publications/jour` | `30 jours` | Croissance quotidienne régulière sur Shorts/Reels/TikTok |
| **Aggressive Growth** (`aggressive_growth`) | `3 publications/jour` | `14–30 jours` | Tests multiplateformes rapides et dynamique virale |
| **Educational Channel** (`educational_channel`) | `1 publication/jour` | `30 jours` | Séries explicatives, histoire, sciences et tutoriels |
| **Story Channel** (`story_channel`) | `1–2 publications/jour` | `30 jours` | Récits animés épisodiques et cliffhangers |
| **Brand Promotion** (`brand_promotion`) | `1 publication/jour` | `14 jours` | Lancements de produits, annonces et diffusion croisée |

### Règles de sécurité intégrées
- **Zéro doublon ni spam :** applique une période de temporisation par projet et par plateforme et déduplique les planifications `(projet, compte)` identiques.
- **Écart minimal entre publications :** espace automatiquement les publications de plusieurs heures afin que les algorithmes évaluent chaque vidéo indépendamment.
- **Pause / Reprise / Annulation à tout moment :** mettre une campagne en pause stoppe les créneaux futurs en attente sans affecter les vidéos déjà publiées.

---

## 8. File de publication et états des tâches

Chaque publication est suivie dans la **File de publication** persistante en SQLite (`queue_jobs` + `scheduled_posts`), qui survit proprement aux redémarrages de l'application.

| État | Signification |
|---|---|
| `pending` | Créée et en attente du démarrage de la boucle de traitement ou du pipeline d'export. |
| `scheduled` | En attente jusqu'à ce que son horodatage exact `scheduledAt` arrive. |
| `publishing` | Exportation en cours (si nécessaire) et téléversement vers l'API sociale ou le pont. |
| `published` | Publiée avec succès ; identifiant externe et URL de la publication enregistrés. |
| `retrying` | Erreur temporaire (délai réseau dépassé / limite de débit HTTP `429`) ; replanifiée automatiquement avec backoff exponentiel. |
| `failed` | Nombre maximal de tentatives atteint ou erreur permanente (ex. jeton expiré ou tunnel absent) ; consultez le journal d'erreur puis cliquez sur **Réessayer** après correction. |
| `canceled` | Annulée manuellement par l'utilisateur ou un agent IA avant mise en ligne. |

---

## 9. Tableau de bord Analytique et export de rapports

![Tableau de bord Analytique multiplateforme](../assets/screenshots/publisher-analytics.png)
*KPIs globaux, courbe de tendance quotidienne, comparaison par plateforme, top vidéos et export **CSV** / **JSON** *(jeu de données sandbox de démonstration)*.*

Ouvrez **Analytique** pour mesurer les performances réelles post-publication sur tous vos comptes connectés :

- **Cartes KPI de synthèse :** Vues totales, Temps de visionnage, Taux de rétention moyen, Taux de clics (**CTR**), Taux d'engagement, J'aime, Commentaires, Partages et Abonnés gagnés.
- **Graphiques de tendance de croissance :** évolution quotidienne des performances sur `7`, `30`, `90` ou `365` jours.
- **Tableau comparatif par plateforme :** comparez côte à côte les vues moyennes, la rétention et l'engagement entre YouTube Shorts, TikTok, Instagram Reels, Facebook Reels, X, LinkedIn et Pinterest.
- **Vidéos les plus performantes :** classement relié directement à votre projet Storia Studio d'origine afin de capitaliser sur les formats gagnants.
- **Exporter les rapports :** téléchargez en un clic des rapports analytiques propres en **CSV** ou **JSON** pour vos tableurs, clients ou sponsors.

::: tip Note sur les comptes ponts (bridges) et l'analytique
Les publications diffusées via **OAuth 2.0 Natif Direct** actualisent automatiquement les statistiques en direct depuis l'API analytique de chaque plateforme (comme YouTube Analytics et Instagram Insights). Les publications diffusées via des ponts tiers (**Publer**, **Buffer**, **Metricool**) sont suivies dans votre historique de publication et peuvent être consultées en détail depuis la suite analytique de votre fournisseur de pont.
:::

---

## 10. Automatiser les publications avec des agents IA (9 outils MCP)

![Centre de contrôle IA et MCP](../assets/screenshots/ai-mcp-workspace.png)
*Vue **IA & MCP** avec générateur de configuration prêt à copier et les 9 outils MCP d'**Auto Publisher**.*

Chaque fonctionnalité d'Auto Publisher est exposée via le serveur **Model Context Protocol (MCP)** de Storia Studio (`stdio` et Streamable HTTP `/mcp`), permettant à Claude Code, ChatGPT, Gemini, Codex, OpenCode ou Google Antigravity de planifier, générer les métadonnées, programmer et auditer toute votre distribution sociale !

| Outil MCP | Ce qu'il fait |
|---|---|
| `publish_video` | Publie un projet terminé immédiatement (ou le met en file) sur un ou plusieurs comptes connectés, en générant automatiquement les exports optimisés et métadonnées IA s'ils sont omis. |
| `schedule_video` | Planifie un projet dans le Calendrier de Contenu à un horodatage ISO-8601 précis ou automatiquement au meilleur créneau du Smart Scheduler IA. |
| `cancel_publication` | Annule une tâche `pending`, `scheduled` ou `retrying` ou un créneau du calendrier avant sa mise en ligne. |
| `connect_platform` | Lance un flux de connexion OAuth 2.0 sécurisé (l'approbation a toujours lieu en toute sécurité dans le navigateur local selon les règles Zero-Trust). |
| `disconnect_platform` | Déconnecte un compte social et supprime ses identifiants chiffrés *(hôte desktop local uniquement)*. |
| `generate_metadata` | Génère des titres, légendes, descriptions, hashtags, mots-clés et CTA adaptés à chaque plateforme en 5 tons et 6 langues. |
| `get_analytics` | Récupère les KPI post-publication (vues, temps de visionnage, rétention, CTR, engagement, abonnés, comparaisons par plateforme, meilleures vidéos). |
| `get_queue` | Inspecte toutes les tâches de la file de publication filtrées par état (`pending`, `scheduled`, `publishing`, `published`, `failed`, `retrying`, `canceled`) ainsi que les comptes connectés. |
| `create_campaign` | Lance une campagne automatisée multi-jours (par ex. 20 vidéos sur 30 jours, 2 publications/jour) avec n'importe quel préréglage (`daily_growth`, `aggressive_growth`, `educational_channel`, `story_channel`, `brand_promotion`). |

### Prompts IA prêts à l'emploi pour Auto Publisher

::: details Exemple 1 — Générer les métadonnées et planifier intelligemment une vidéo
> *« Utilise `generate_metadata` pour le projet `proj_fall_of_rome` en français avec un ton `storytelling` pour YouTube Shorts, TikTok et Instagram Reels. Montre-moi les titres et légendes générés, puis appelle `schedule_video` avec le Smart Scheduler pour que chaque plateforme publie à son meilleur créneau d'engagement. »*
:::

::: details Exemple 2 — Lancer une campagne automatisée de 30 jours
> *« Vérifie mes comptes connectés avec `get_queue`, puis utilise `create_campaign` pour créer une campagne `educational_channel` de 30 jours intitulée "Mois de l'Histoire Antique" publiant 2 vidéos par jour sur mes comptes YouTube Shorts et TikTok sans dupliquer les projets. »*
:::

::: details Exemple 3 — Audit analytique hebdomadaire
> *« Appelle `get_analytics` sur les 30 derniers jours. Indique-moi quelle plateforme obtient le meilleur taux de rétention et le meilleur taux d'engagement, liste mes 3 meilleures vidéos et propose 3 sujets de suite inspirés de ce qui a le mieux fonctionné. »*
:::

---

[← Guide rapide de l'éditeur](./editor-guide.md) · [Suivant : Guide de connexion des comptes sociaux →](./social-accounts-guide.md)
