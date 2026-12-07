# Guide de connexion des comptes sociaux (Publer, Buffer, Metricool et OAuth 2.0 Natif)

Storia Studio propose **deux méthodes réelles et prêtes pour la production** afin de connecter vos comptes sociaux et publier des vidéos sur **YouTube Shorts**, **TikTok**, **Instagram Reels**, **Facebook Reels**, **X (Twitter) Video**, **LinkedIn Video** et **Pinterest Video** :

1. **Ponts multiplateformes (Publer, Buffer ou Metricool)** — connectez **les 7 réseaux sociaux en moins de 2 minutes** avec **1 seule clé API**, sans **aucune validation d'application développeur** requise.
2. **OAuth 2.0 Natif Direct** — connectez-vous directement à l'API officielle de chaque plateforme (Google/YouTube, TikTok, Meta/Instagram/Facebook, X, LinkedIn, Pinterest) sans **aucun intermédiaire tiers**.

Vous pouvez même **combiner les deux méthodes** (par exemple, publier YouTube Shorts nativement via Google OAuth tout en publiant TikTok, Instagram Reels et X via Publer).

---

## 1. Quelle méthode de connexion choisir ?

| Méthode | Temps de configuration | Validation d'app requise ? | Envoi MP4 direct ? | Cloudflare Tunnel requis ? | Idéal pour |
|---|---|---|---|---|---|
| **Publer API** ⭐ *Recommandé* | **~2 minutes** | **Non** | **Oui** (binaire direct jusqu'à 200 Mo) | **Non** | Publication multiplateforme *local-first* ultra-rapide sans configurer de tunnel |
| **Buffer GraphQL API** | **~3 minutes** | **Non** | URL temporaire | **Oui** | Créateurs et équipes gérant déjà leurs files dans Buffer |
| **Metricool API** | **~3 minutes** | **Non** | URL temporaire | **Oui** | Agences et créateurs multimarques utilisant l'analytique Metricool |
| **OAuth 2.0 Natif Direct** | **15–45 min / réseau** | Variable selon le réseau *(TikTok et Meta exigent un audit pour les apps publiques)* | Oui *(sauf Instagram Reels)* | Uniquement pour **Instagram Reels** | Contrôle direct maximal, miniatures personnalisées, analytique native, zéro frais tiers |

::: warning Poste local requis pour la sécurité
Parce que Storia Studio applique un **isolement strict d'administration locale Zero-Trust**, l'enregistrement des clés API, la configuration des applications OAuth, la synchronisation des chaînes des ponts et la déconnexion de comptes **doivent être effectués directement sur votre ordinateur local** (`http://localhost:5173`, `http://127.0.0.1:4310` ou l'application Desktop). Les requêtes transitant par un tunnel distant vers les points d'accès d'identifiants sont strictement rejetées (`401` / `403`).
:::

---

## 2. Option A — Ponts multiplateformes (1 clé API → Les 7 réseaux)

![Centre des comptes sociaux avec Publer, Buffer, Metricool et OAuth 2.0](../assets/screenshots/social-accounts.png)
*Le **Centre des comptes sociaux** regroupe les ponts **Publer · Buffer · Metricool**, l'onglet **OAuth 2.0 natif direct**, le coffre `AES-256-GCM` actif et les chaînes connectées *(comptes sandbox d'exemple)*.*

Ouvrez **Comptes** dans la barre latérale gauche de Storia Studio et sélectionnez l'onglet **Publer · Buffer · Metricool**.

---

### A1. Publer API (Recommandé — Aucun tunnel requis)

**Pourquoi Publer est l'option la plus simple pour Storia Studio :** l'API REST v1 officielle de Publer accepte le **téléversement binaire multipart direct de fichiers MP4 jusqu'à 200 Mo** (`POST /api/v1/media`). Votre machine locale envoie donc directement les vidéos finalisées vers Publer sans exposer le moindre tunnel public.

#### Configuration pas à pas
1. Connectez-vous à [Publer](https://app.publer.com) et associez vos comptes sociaux dans Publer (YouTube, TikTok, Instagram, Facebook, X, LinkedIn, Pinterest).
2. Ouvrez les **Paramètres API de Publer** : [https://app.publer.com/settings#api](https://app.publer.com/settings#api) *(nécessite une offre Publer Business / avec accès API)*.
3. Générez une nouvelle **API Key** et copiez-la.
4. *(Optionnel)* Copiez votre **Workspace ID** si vous gérez plusieurs espaces de travail Publer. Si vous laissez ce champ vide, Storia Studio sélectionne automatiquement votre espace principal via `GET /api/v1/workspaces`.
5. Dans Storia Studio, allez dans **Comptes → Publer · Buffer · Metricool → Publer API** :
   - Collez votre **API Key**.
   - *(Optionnel)* Collez votre **Workspace ID**.
   - Cliquez sur **Enregistrer et synchroniser**.
6. Storia Studio chiffre la clé en **AES-256-GCM**, se connecte à `https://app.publer.com/api/v1`, importe automatiquement chaque chaîne sociale prise en charge et l'affiche dans votre liste **Comptes connectés** avec un badge `Publer`.

#### Fonctionnement de la publication avec Publer
- Lorsque vous publiez ou planifiez une vidéo sur un compte synchronisé via Publer, Storia Studio téléverse directement le MP4 exporté sur `POST /api/v1/media`, soumet la publication à `POST /api/v1/posts/schedule/publish` (immédiat) ou `POST /api/v1/posts/schedule` (planifié), puis interroge `GET /api/v1/job_status/{job_id}` jusqu'à ce que Publer confirme la livraison.

---

### A2. Buffer GraphQL API

Storia Studio s'intègre à l'**API GraphQL officielle de Buffer** (`https://api.buffer.com`).

#### Prérequis
- Un compte **Buffer** avec vos chaînes sociales connectées.
- Un **tunnel HTTPS public actif** dans Storia Studio (**Paramètres → Distant (Tunnel) → Cloudflare Tunnel**), car Buffer télécharge les vidéos depuis l'URL temporaire de staging de Storia Studio (`/api/publisher/media-stage/:token.mp4`).

#### Configuration pas à pas
1. Ouvrez les **Préférences API de Buffer** : [https://publish.buffer.com/preferences/api](https://publish.buffer.com/preferences/api).
2. Générez une nouvelle **Personal API Key** et copiez-la.
3. Dans Storia Studio, ouvrez **Comptes → Publer · Buffer · Metricool → Buffer GraphQL API** :
   - Collez votre **API Key**.
   - *(Optionnel)* Saisissez votre **Organization ID** si vous appartenez à plusieurs organisations Buffer (sinon Storia découvre automatiquement votre première organisation via `GetOrganizations`).
   - Cliquez sur **Enregistrer et synchroniser**.
4. Storia Studio interroge `GetChannels` et importe toutes les chaînes YouTube, TikTok, Instagram, Facebook, X, LinkedIn et Pinterest connectées.
5. Avant de publier des vidéos sur vos comptes Buffer, vérifiez que **Cloudflare Tunnel** est actif dans **Paramètres → Distant (Tunnel)** afin que les serveurs de Buffer puissent télécharger le fichier MP4 temporaire en toute sécurité.

---

### A3. Metricool API

Storia Studio s'intègre à l'**API REST v2 de Metricool** (`https://app.metricool.com/api`), idéale pour les agences multimarques et les créateurs qui utilisent déjà Metricool.

#### Prérequis
- Un forfait **Metricool** avec accès API activé *(Advanced / Custom)*.
- Un **Cloudflare Tunnel actif** dans Storia Studio (**Paramètres → Distant (Tunnel)**) afin que Metricool puisse ingérer l'URL MP4 temporaire dans son CDN.

#### Configuration pas à pas
1. Ouvrez les **Paramètres API de Metricool** : [https://app.metricool.com/evolution/settings/api](https://app.metricool.com/evolution/settings/api).
2. Copiez votre **User Token** (`X-Mc-Auth`).
3. *(Optionnel)* Notez votre **User ID** et votre **Blog ID** (identifiant de marque) dans l'URL Metricool (`?userId=...&blogId=...`). Si ces champs sont laissés vides, Storia Studio découvre automatiquement toutes vos marques Metricool et les réseaux sociaux associés via `GET /admin/simpleProfiles`.
4. Dans Storia Studio, ouvrez **Comptes → Publer · Buffer · Metricool → Metricool API** :
   - Collez votre **API Token** (et éventuellement `User ID` / `Blog ID`).
   - Cliquez sur **Enregistrer et synchroniser**.
5. Lors de la publication, Storia Studio normalise l'URL MP4 temporaire via le CDN Metricool (`GET /actions/normalize/image/url`) puis planifie ou publie immédiatement via `POST /v2/scheduler/posts` avec les charges utiles propres à chaque réseau (`instagramData`, `youtubeData`, `tiktokData`, `facebookData`).

---

## 3. Option B — OAuth 2.0 Natif Direct (Pas à pas par plateforme)

Si vous souhaitez une **publication 100 % directe** sans aucun middleware tiers, passez à l'onglet **OAuth 2.0 Natif Direct** dans **Comptes**.

### Important : Redirect URI exacte

Chaque portail développeur OAuth 2.0 demande une **Authorized Redirect URI** (URI de redirection autorisée). Cliquez sur **Copier la Redirect URI** dans l'onglet **Comptes → OAuth 2.0 Natif Direct** de Storia Studio pour copier la valeur exacte correspondant à votre installation :

| Comment vous ouvrez Storia Studio | Redirect URI exacte à enregistrer |
|---|---|
| **Application Desktop / Serveur local (par défaut)** | `http://127.0.0.1:4310/api/publisher/oauth/callback` *(ou `http://localhost:4310/api/publisher/oauth/callback`)* |
| **Mode développement (`pnpm dev`)** | `http://localhost:5173/api/publisher/oauth/callback` |
| **Cloudflare Tunnel persistant** *(requis par les portails exigeant HTTPS comme TikTok/Meta si localhost n'est pas accepté)* | `https://<votre-domaine>/api/publisher/oauth/callback` *(ex. `https://sta.miraku.app/api/publisher/oauth/callback`)* |

::: tip Enregistrez plusieurs Redirect URIs
La plupart des portails développeurs (Google, Meta, X, LinkedIn, Pinterest) permettent d'enregistrer **plusieurs** Redirect URIs. Ajouter à la fois votre URL locale (`http://localhost:5173/api/publisher/oauth/callback` / `http://127.0.0.1:4310/api/publisher/oauth/callback`) **et** votre domaine Cloudflare persistant évite les erreurs `redirect_uri_mismatch`.
:::

---

### B1. YouTube Shorts (Google Cloud Console)

**Capacités :** découverte multi-chaînes, envoi MP4 direct avec reprise (sans tunnel requis), optimisation automatique `#Shorts`, téléversement de miniature personnalisée (`thumbnails/set`), planification native et YouTube Analytics en direct.

1. Rendez-vous sur [Google Cloud Console](https://console.cloud.google.com/) et créez (ou sélectionnez) un projet (ex. `Storia Studio Publisher`).
2. Ouvrez **APIs & Services → Library** et activez **les deux API suivantes** :
   - **YouTube Data API v3**
   - **YouTube Analytics API**
3. Ouvrez **Google Auth Platform → Audience / OAuth Consent Screen** :
   - Choisissez **External** (ou *Internal* pour Google Workspace).
   - Renseignez le nom de l'application (`Storia Studio`) et votre adresse e-mail d'assistance.
   - Sous **Test users**, cliquez sur **Add Users** et ajoutez **chaque adresse Gmail** propriétaire des chaînes YouTube que vous souhaitez connecter.
   - ::: warning N'oubliez pas les Test Users !
     Tant que votre application Google reste en mode *Testing*, seuls les comptes Gmail inscrits sous **Test users** peuvent autoriser la connexion. Si vous ne vous ajoutez pas, Google renverra `Error 403: access_denied`.
     :::
4. Ouvrez **APIs & Services → Credentials → Create Credentials → OAuth client ID** :
   - Type d'application : **Web application**.
   - Authorized redirect URIs : collez la Redirect URI copiée depuis Storia Studio.
   - Cliquez sur **Create** puis copiez le **Client ID** et le **Client Secret**.
5. Dans Storia Studio → **Comptes → OAuth 2.0 Natif Direct** :
   - Sélectionnez **YouTube Shorts**.
   - Collez le **Client ID** et le **Client Secret** → cliquez sur **Enregistrer l'app OAuth**.
   - Cliquez sur **Connecter avec OAuth**.
6. Approuvez les portées (scopes) demandées dans la fenêtre Google :
   - `youtube.upload`
   - `youtube.readonly`
   - `yt-analytics.readonly`
7. La fenêtre se ferme automatiquement et Storia Studio importe **toutes les chaînes YouTube** gérées par ce compte Google !

::: info Astuce quota YouTube
Les nouveaux projets Google Cloud reçoivent **10 000 unités API/jour** par défaut. L'envoi d'une vidéo coûte `1 600` unités (**~6 envois/jour**). Storia Studio fixe par défaut la limite quotidienne de YouTube à `6` publications/jour pour préserver votre quota. Vous pouvez demander gratuitement une augmentation de quota depuis Google Cloud si vous publiez plus fréquemment.
:::

---

### B2. TikTok (TikTok for Developers)

**Capacités :** envoi binaire direct avec **streaming multi-blocs automatique** (blocs de 10 Mo pour les vidéos > 64 Mo), vidéos jusqu'à 10 minutes, aucun tunnel public requis.

1. Rendez-vous sur [TikTok for Developers](https://developers.tiktok.com/) et créez une application.
2. Ajoutez les produits suivants à votre application :
   - **Login Kit**
   - **Content Posting API** *(activez Direct Post)*
3. Configurez les paramètres de plateforme **Web** :
   - Ajoutez votre **Redirect URI** (remarque : TikTok préfère souvent une Redirect URI en `https://` — utilisez votre URL de Cloudflare Tunnel persistant telle que `https://sta.miraku.app/api/publisher/oauth/callback` si `http://localhost` est refusé).
4. Activez les portées suivantes :
   - `user.info.basic`
   - `video.publish`
   - `video.upload`
   - `video.list`
5. Copiez votre **Client Key** (à coller dans *Client ID*) et votre **Client Secret**.
6. Dans Storia Studio → **Comptes → OAuth 2.0 Natif Direct → TikTok** :
   - Enregistrez **Client Key** + **Client Secret** puis cliquez sur **Connecter avec OAuth**.

::: warning Sandbox TikTok vs publication publique
Tant que TikTok n'a pas approuvé votre audit **Content Posting API**, les applications non auditées ne peuvent publier qu'en visibilité **Privée (`SELF_ONLY`)** sur des comptes de test. Pour publier en public immédiatement sans attendre la validation de TikTok, utilisez **Publer API** (Option A1).
:::

---

### B3. Instagram Reels et Facebook Reels (Meta for Developers)

**Capacités :** **échange automatique de jeton longue durée de 60 jours** (`fb_exchange_token`), découverte automatique de **plusieurs Pages Facebook** (avec Page Access Tokens dédiés) et de tous les **comptes Instagram Business/Créateur liés**.

#### Prérequis : Lier Instagram à une Page Facebook
Avant de connecter Instagram Reels nativement, Meta impose :
1. Votre compte Instagram doit être un **compte Professionnel** (**Entreprise** ou **Créateur** — basculez depuis l'application mobile Instagram dans *Paramètres → Type de compte et outils*).
2. Votre compte Instagram doit être **lié à une Page Facebook** sur laquelle votre profil Facebook dispose d'un contrôle total (*Page Facebook → Paramètres → Comptes liés → Instagram*).

#### Configuration pas à pas de l'app Meta
1. Rendez-vous sur [Meta for Developers](https://developers.facebook.com/apps/) → **Create App**.
2. Choisissez **Other → Business** (ou sélectionnez *Manage messaging & content on Instagram/Facebook*).
3. Ajoutez les produits **Facebook Login for Business** et **Instagram Graph API**.
4. Dans **Facebook Login for Business → Settings** :
   - Ajoutez votre Redirect URI dans **Valid OAuth Redirect URIs** (Meta impose `https://` pour les domaines hors localhost ; `http://localhost:5173/api/publisher/oauth/callback` fonctionne en mode Développement, ou utilisez votre URL HTTPS Cloudflare persistante).
5. Dans **App Settings → Basic**, copiez votre **App ID** (à coller dans *Client ID*) et votre **App Secret** (à coller dans *Client Secret*).
6. Autorisations demandées lors de la connexion :
   - **Instagram Reels :** `instagram_basic`, `instagram_content_publish`, `instagram_manage_insights`, `pages_show_list`
   - **Facebook Reels :** `pages_manage_posts`, `pages_read_engagement`, `pages_show_list`
7. Dans Storia Studio → **Comptes → OAuth 2.0 Natif Direct** :
   - Sélectionnez **Instagram Reels** (ou **Facebook Reels**).
   - Collez **App ID** et **App Secret** → **Enregistrer l'app OAuth** → **Connecter avec OAuth**.
   - Dans la fenêtre Meta, **cochez toutes les Pages Facebook et tous les comptes Instagram** que Storia Studio doit gérer.
8. Storia Studio échange le jeton de courte durée contre un **jeton de 60 jours** et crée automatiquement une entrée de compte connecté pour chaque Page / compte Instagram Professionnel découvert.

::: warning Instagram Reels nécessite un Cloudflare Tunnel
L'API Instagram Graph de Meta (`POST /{ig-user-id}/media`) télécharge le Reel MP4 depuis une URL HTTPS au lieu d'accepter un envoi binaire direct. Avant de publier un Instagram Reel nativement, démarrez **Cloudflare Tunnel** dans **Paramètres → Distant (Tunnel)**. Storia Studio génère automatiquement une URL signée avec expiration (`/api/publisher/media-stage/:token.mp4`) prenant en charge `HEAD` et `Range 206` pour le robot d'ingestion de Meta. *(Facebook Reels téléverse directement sans tunnel.)*
:::

---

### B4. X (Twitter) Video

1. Ouvrez le [X Developer Portal](https://developer.x.com/en/portal/dashboard) et sélectionnez votre Project & App.
2. Sous **User authentication settings → Set up** :
   - App permissions : **Read and write**.
   - Type of App : **Web App, Automated App or Bot (Confidential client)**.
   - Callback URI / Redirect URL : collez la Redirect URI copiée depuis Storia Studio.
   - Website URL : votre site web ou votre URL de tunnel persistant.
3. Copiez votre **OAuth 2.0 Client ID** et votre **Client Secret**.
4. Portées requises (demandées automatiquement par Storia) : `tweet.read`, `tweet.write`, `users.read`, `offline.access`.
5. Enregistrez dans **Comptes → OAuth 2.0 Natif Direct → X Video** puis cliquez sur **Connecter avec OAuth**.

---

### B5. LinkedIn Video

1. Rendez-vous sur [LinkedIn Developers](https://www.linkedin.com/developers/apps) → **Create app**.
2. Sous l'onglet **Products**, demandez l'accès à :
   - **Share on LinkedIn**
   - **Sign In with LinkedIn using OpenID Connect**
3. Sous l'onglet **Auth** :
   - Ajoutez votre Redirect URI dans **Authorized redirect URLs for your app**.
   - Copiez votre **Client ID** et votre **Primary Client Secret**.
4. Portées requises : `w_member_social`, `r_liteprofile`, `r_organization_social`.
5. Enregistrez dans **Comptes → OAuth 2.0 Natif Direct → LinkedIn Video** puis cliquez sur **Connecter avec OAuth**.

---

### B6. Pinterest Video

1. Ouvrez [Pinterest Developers](https://developers.pinterest.com/apps/) → **Connect app**.
2. Sous **Redirect URIs**, ajoutez la Redirect URI copiée depuis Storia Studio.
3. Copiez votre **App ID** (à coller dans *Client ID*) et votre **App secret key** (à coller dans *Client Secret*).
4. Portées requises : `boards:read`, `pins:read`, `pins:write`, `user_accounts:read`.
5. Enregistrez dans **Comptes → OAuth 2.0 Natif Direct → Pinterest Video** puis cliquez sur **Connecter avec OAuth**.

---

## 4. Variables d'environnement pour utilisateurs avancés (Optionnel)

Au lieu de saisir les Client IDs/Secrets OAuth via l'interface, vous pouvez les fournir par variables d'environnement au lancement de Storia Studio :

| Plateforme | Variable Client ID | Variable Client Secret |
|---|---|---|
| **YouTube Shorts** | `STORIA_YOUTUBE_CLIENT_ID` | `STORIA_YOUTUBE_CLIENT_SECRET` |
| **TikTok** | `STORIA_TIKTOK_CLIENT_ID` | `STORIA_TIKTOK_CLIENT_SECRET` |
| **Instagram et Facebook Reels** | `STORIA_META_CLIENT_ID` | `STORIA_META_CLIENT_SECRET` |
| **X (Twitter) Video** | `STORIA_X_CLIENT_ID` | `STORIA_X_CLIENT_SECRET` |
| **LinkedIn Video** | `STORIA_LINKEDIN_CLIENT_ID` | `STORIA_LINKEDIN_CLIENT_SECRET` |
| **Pinterest Video** | `STORIA_PINTEREST_CLIENT_ID` | `STORIA_PINTEREST_CLIENT_SECRET` |

---

## 5. Jeton manuel et mode test Sandbox

Tout en bas de **Comptes → OAuth 2.0 Natif Direct**, une section discrète et repliable **Jeton manuel / Compte Sandbox** vous propose :

- **Mode Sandbox :** crée un compte local simulé pour tester vos Modèles d'export, métadonnées IA, Calendrier de Contenu, Campagnes automatisées et prompts MCP **sans rien publier publiquement** auprès de vrais abonnés.
- **Jeton d'accès manuel :** permet aux utilisateurs avancés de coller un jeton d'accès pré-généré (par exemple depuis Meta Graph API Explorer) directement dans le coffre chiffré `AES-256-GCM`.

---

## 6. Gestion de l'état des comptes, rafraîchissement des jetons et chiffrement

- **Chiffrement AES-256-GCM :** chaque clé API, Client Secret OAuth, Access Token et Refresh Token est chiffré avant d'être écrit dans `publisher.db` à l'aide de votre clé locale 256 bits (`~/.storia-studio/.vault.key`). Aucun secret en clair n'apparaît jamais sur disque, dans les journaux ou dans les réponses REST.
- **Actualisation automatique des jetons :** avant chaque téléversement, Storia Studio vérifie les dates d'expiration et renouvelle automatiquement les jetons OAuth2 sous verrou de concurrence afin que les tâches parallèles ne s'invalident jamais mutuellement.
- **Indicateurs d'état :**
  - `Connected` — opérationnel et prêt à publier.
  - `Expiring soon` — le jeton expire dans moins de 48 heures ; cliquez sur **Valider / Actualiser** ou reconnectez le compte.
  - `Expired` / `Error` — consultez l'infobulle d'erreur en ligne, puis cliquez sur **Valider / Actualiser** ou réautorisez la connexion.
- **Déconnexion sécurisée :** la suppression d'un pont vous permet de choisir si vous souhaitez également retirer ses chaînes synchronisées, et la déconnexion d'un compte efface immédiatement ses identifiants chiffrés.

---

[← Guide Auto Publisher](./auto-publisher.md) · [Suivant : Centre d'aide et dépannage →](./troubleshooting.md)
