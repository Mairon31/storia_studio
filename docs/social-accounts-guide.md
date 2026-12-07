# Social Accounts Connection Guide (Publer, Buffer, Metricool & Native OAuth 2.0)

Storia Studio supports **two real, production-ready ways** to connect your social accounts and publish videos to **YouTube Shorts**, **TikTok**, **Instagram Reels**, **Facebook Reels**, **X (Twitter) Video**, **LinkedIn Video**, and **Pinterest Video**:

1. **Multi-Platform Bridges (Publer, Buffer, or Metricool)** — connect **all 7 social networks in under 2 minutes** using **1 single API Key**, with **zero developer app reviews** required.
2. **Native Direct OAuth 2.0** — connect directly to each platform's official API (Google/YouTube, TikTok, Meta/Instagram/Facebook, X, LinkedIn, Pinterest) with **zero third-party intermediaries**.

You can even **mix both methods** (for example, publish YouTube Shorts natively via Google OAuth while publishing TikTok, Instagram Reels, and X through Publer).

---

## 1. Which Connection Method Should You Choose?

| Method | Setup Time | App Review Needed? | Direct MP4 Upload? | Cloudflare Tunnel Required? | Best For |
|---|---|---|---|---|---|
| **Publer API** ⭐ *Recommended* | **~2 minutes** | **No** | **Yes** (direct binary up to 200 MB) | **No** | Fastest local-first multi-platform publishing with zero tunnel setup |
| **Buffer GraphQL API** | **~3 minutes** | **No** | Staged URL | **Yes** | Creators & teams already managing queues in Buffer |
| **Metricool API** | **~3 minutes** | **No** | Staged URL | **Yes** | Agencies & multi-brand creators using Metricool analytics |
| **Native Direct OAuth 2.0** | **15–45 min / network** | Varies by network *(TikTok & Meta require review for public apps)* | Yes *(except Instagram Reels)* | Only for **Instagram Reels** | Maximum direct control, custom thumbnails, native analytics, zero 3rd-party fees |

::: warning Local Desktop Required for Security
Because Storia Studio follows **Zero-Trust Local-Admin Isolation**, saving API keys, configuring OAuth apps, syncing bridge channels, and disconnecting accounts **must be performed directly on your local computer** (`http://localhost:5173`, `http://127.0.0.1:4310`, or the Desktop app). Remote tunnel requests to credential endpoints are strictly rejected (`401` / `403`).
:::

---

## 2. Option A — Multi-Platform Bridges (1 API Key → All 7 Networks)

Open **Accounts** in Storia Studio's left sidebar and select the **Publer · Buffer · Metricool** tab.

![Social Account Center with Publer, Buffer, Metricool bridges and connected sandbox accounts](./assets/screenshots/social-accounts.png)
*The **Social Account Center** displaying the **Publer · Buffer · Metricool** bridge selector, the **Native Direct OAuth 2.0** tab, active `AES-256-GCM` vault indicator, daily quotas, and connected channel cards *(sandbox demo accounts shown)*.*

---

### A1. Publer API (Recommended — No Tunnel Required)

**Why Publer is the easiest option for Storia Studio:** Publer's official REST API v1 accepts **direct multipart binary MP4 uploads up to 200 MB** (`POST /api/v1/media`), so your local machine uploads finished videos directly to Publer without exposing any public tunnel.

#### Step-by-Step Setup
1. Sign in to [Publer](https://app.publer.com) and connect your social accounts inside Publer (YouTube, TikTok, Instagram, Facebook, X, LinkedIn, Pinterest).
2. Open **Publer API Settings**: [https://app.publer.com/settings#api](https://app.publer.com/settings#api) *(requires a Publer Business / API-enabled plan)*.
3. Generate a new **API Key** and copy it.
4. *(Optional)* Copy your **Workspace ID** if you manage multiple Publer workspaces. If you leave it blank, Storia Studio automatically selects your primary workspace via `GET /api/v1/workspaces`.
5. In Storia Studio, go to **Accounts → Publer · Buffer · Metricool → Publer API**:
   - Paste your **API Key**.
   - *(Optional)* Paste your **Workspace ID**.
   - Click **Save & Sync Channels**.
6. Storia Studio encrypts the key with **AES-256-GCM**, connects to `https://app.publer.com/api/v1`, imports every supported social channel automatically, and displays them in your **Connected Accounts** list with a `Publer` badge.

#### How Publishing Works with Publer
- When you publish or schedule a video on a Publer-synced account, Storia Studio uploads the exported MP4 directly to `POST /api/v1/media`, posts to `POST /api/v1/posts/schedule/publish` (immediate) or `POST /api/v1/posts/schedule` (scheduled), and polls `GET /api/v1/job_status/{job_id}` until Publer confirms delivery.

---

### A2. Buffer GraphQL API

Storia Studio integrates with Buffer's official **GraphQL API** (`https://api.buffer.com`).

#### Prerequisites
- A **Buffer** account with your social channels connected.
- An **active public HTTPS tunnel** in Storia Studio (**Settings → Remote (Tunnel) → Cloudflare Tunnel**), because Buffer downloads videos from Storia Studio's temporary staged URL (`/api/publisher/media-stage/:token.mp4`).

#### Step-by-Step Setup
1. Open **Buffer API Preferences**: [https://publish.buffer.com/preferences/api](https://publish.buffer.com/preferences/api).
2. Generate a new **Personal API Key** and copy it.
3. In Storia Studio, open **Accounts → Publer · Buffer · Metricool → Buffer GraphQL API**:
   - Paste your **API Key**.
   - *(Optional)* Enter your **Organization ID** if you belong to multiple Buffer organizations (otherwise Storia auto-discovers your first organization via `GetOrganizations`).
   - Click **Save & Sync Channels**.
4. Storia Studio queries `GetChannels` and imports all connected YouTube, TikTok, Instagram, Facebook, X, LinkedIn, and Pinterest channels.
5. Before publishing videos to Buffer accounts, make sure **Cloudflare Tunnel** is running in **Settings → Remote (Tunnel)** so Buffer's servers can download the temporary MP4 file securely.

---

### A3. Metricool API

Storia Studio integrates with **Metricool's REST API v2** (`https://app.metricool.com/api`), ideal for multi-brand agencies and creators already using Metricool.

#### Prerequisites
- A **Metricool** plan with API access enabled *(Advanced / Custom)*.
- An **active Cloudflare Tunnel** in Storia Studio (**Settings → Remote (Tunnel)**) so Metricool can ingest your temporary staged MP4 URL into its CDN.

#### Step-by-Step Setup
1. Open **Metricool API Settings**: [https://app.metricool.com/evolution/settings/api](https://app.metricool.com/evolution/settings/api).
2. Copy your **User Token** (`X-Mc-Auth`).
3. *(Optional)* Note your **User ID** and **Blog ID** (brand ID) from the Metricool URL (`?userId=...&blogId=...`). If left blank, Storia Studio automatically discovers all your Metricool brands and linked social networks via `GET /admin/simpleProfiles`.
4. In Storia Studio, open **Accounts → Publer · Buffer · Metricool → Metricool API**:
   - Paste your **API Token** (and optional `User ID` / `Blog ID`).
   - Click **Save & Sync Channels**.
5. When publishing, Storia Studio normalizes the staged MP4 URL via Metricool's CDN (`GET /actions/normalize/image/url`) and schedules or publishes immediately via `POST /v2/scheduler/posts` with network-specific payloads (`instagramData`, `youtubeData`, `tiktokData`, `facebookData`).

---

## 3. Option B — Native Direct OAuth 2.0 (Step-by-Step by Platform)

If you want **100% direct publishing** with zero third-party middleware, switch to the **Native Direct OAuth 2.0** tab inside **Accounts**.

### Important: Exact Redirect URI

Every OAuth 2.0 developer portal asks for an **Authorized Redirect URI**. Click **Copy Redirect URI** inside Storia Studio's **Accounts → Native Direct OAuth 2.0** tab to copy the exact value for your setup:

| How You Open Storia Studio | Exact Redirect URI to Register |
|---|---|
| **Desktop App / Local Server (default)** | `http://127.0.0.1:4310/api/publisher/oauth/callback` *(or `http://localhost:4310/api/publisher/oauth/callback`)* |
| **Development Mode (`pnpm dev`)** | `http://localhost:5173/api/publisher/oauth/callback` |
| **Persistent Cloudflare Tunnel** *(required by HTTPS-only portals like TikTok/Meta if localhost isn't accepted)* | `https://<your-domain>/api/publisher/oauth/callback` *(e.g. `https://sta.miraku.app/api/publisher/oauth/callback`)* |

::: tip Register Multiple Redirect URIs
Most developer portals (Google, Meta, X, LinkedIn, Pinterest) allow registering **more than one** Redirect URI. Adding both your local URL (`http://localhost:5173/api/publisher/oauth/callback` / `http://127.0.0.1:4310/api/publisher/oauth/callback`) **and** your persistent Cloudflare domain prevents `redirect_uri_mismatch` errors.
:::

---

### B1. YouTube Shorts (Google Cloud Console)

**Capabilities:** Multi-channel discovery, direct resumable MP4 upload (no tunnel needed), automatic `#Shorts` optimization, custom thumbnail upload (`thumbnails/set`), native scheduling, and live YouTube Analytics.

1. Go to [Google Cloud Console](https://console.cloud.google.com/) and create (or select) a project (e.g., `Storia Studio Publisher`).
2. Open **APIs & Services → Library** and enable **both**:
   - **YouTube Data API v3**
   - **YouTube Analytics API**
3. Open **Google Auth Platform → Audience / OAuth Consent Screen**:
   - Choose **External** (or *Internal* for Google Workspace).
   - Fill in App Name (`Storia Studio`) and your support email.
   - Under **Test users**, click **Add Users** and add **every Gmail address** that owns the YouTube channels you want to connect.
   - ::: warning Don't skip Test Users!
     While your Google app is in *Testing* mode, only Gmail accounts listed under **Test users** can authorize. Without adding yourself, Google returns `Error 403: access_denied`.
     :::
4. Open **APIs & Services → Credentials → Create Credentials → OAuth client ID**:
   - Application type: **Web application**.
   - Authorized redirect URIs: paste the Redirect URI copied from Storia Studio.
   - Click **Create** and copy the **Client ID** and **Client Secret**.
5. In Storia Studio → **Accounts → Native Direct OAuth 2.0**:
   - Select **YouTube Shorts**.
   - Paste **Client ID** and **Client Secret** → click **Save OAuth App**.
   - Click **Connect with OAuth**.
6. Approve the requested scopes in the Google popup:
   - `youtube.upload`
   - `youtube.readonly`
   - `yt-analytics.readonly`
7. The popup closes automatically and Storia Studio imports **all YouTube channels** managed by that Google account!

::: info YouTube Quota Tip
New Google Cloud projects receive **10,000 API units/day** by default. One video upload costs `1,600` units (**~6 uploads/day**). Storia Studio defaults YouTube's daily limit to `6` posts/day to protect your quota. You can request a free quota increase from Google Cloud if you publish more frequently.
:::

---

### B2. TikTok (TikTok for Developers)

**Capabilities:** Direct binary upload with **automatic multi-chunk streaming** (10 MB chunks for videos > 64 MB), up to 10-minute videos, no public tunnel needed.

1. Go to [TikTok for Developers](https://developers.tiktok.com/) and create an app.
2. Add these products to your app:
   - **Login Kit**
   - **Content Posting API** *(enable Direct Post)*
3. Configure **Web** platform settings:
   - Add your **Redirect URI** (note: TikTok often prefers an `https://` Redirect URI — use your persistent Cloudflare Tunnel URL such as `https://sta.miraku.app/api/publisher/oauth/callback` if `http://localhost` is rejected).
4. Enable these scopes:
   - `user.info.basic`
   - `video.publish`
   - `video.upload`
   - `video.list`
5. Copy your **Client Key** (paste into *Client ID*) and **Client Secret**.
6. In Storia Studio → **Accounts → Native Direct OAuth 2.0 → TikTok**:
   - Save **Client Key** + **Client Secret** and click **Connect with OAuth**.

::: warning TikTok Sandbox vs. Public Posting
Until TikTok approves your **Content Posting API** audit, TikTok only allows unaudited apps to post with **Private (`SELF_ONLY`)** visibility to test accounts. To post publicly immediately without waiting for TikTok's review, use **Publer API** (Option A1).
:::

---

### B3. Instagram Reels & Facebook Reels (Meta for Developers)

**Capabilities:** Automatic **60-day long-lived token exchange** (`fb_exchange_token`), automatic discovery of **multiple Facebook Pages** (with dedicated Page Access Tokens) and all **linked Instagram Business/Creator accounts**.

#### Prerequisite: Link Instagram to a Facebook Page
Before connecting Instagram Reels natively, Meta requires:
1. Your Instagram account must be a **Professional account** (**Business** or **Creator** — switch in Instagram mobile app under *Settings → Account type and tools*).
2. Your Instagram account must be **linked to a Facebook Page** where your Facebook profile has full control (*Facebook Page → Settings → Linked Accounts → Instagram*).

#### Step-by-Step Meta App Setup
1. Go to [Meta for Developers](https://developers.facebook.com/apps/) → **Create App**.
2. Choose **Other → Business** (or select *Manage messaging & content on Instagram/Facebook*).
3. Add the **Facebook Login for Business** product and **Instagram Graph API**.
4. In **Facebook Login for Business → Settings**:
   - Add your Redirect URI under **Valid OAuth Redirect URIs** (Meta requires `https://` for non-localhost domains; `http://localhost:5173/api/publisher/oauth/callback` works in Development Mode, or use your persistent Cloudflare HTTPS URL).
5. In **App Settings → Basic**, copy your **App ID** (paste into *Client ID*) and **App Secret** (paste into *Client Secret*).
6. Required permissions requested during login:
   - **Instagram Reels:** `instagram_basic`, `instagram_content_publish`, `instagram_manage_insights`, `pages_show_list`
   - **Facebook Reels:** `pages_manage_posts`, `pages_read_engagement`, `pages_show_list`
7. In Storia Studio → **Accounts → Native Direct OAuth 2.0**:
   - Select **Instagram Reels** (or **Facebook Reels**).
   - Paste **App ID** and **App Secret** → **Save OAuth App** → **Connect with OAuth**.
   - In the Meta popup, **check all Facebook Pages and Instagram accounts** you want Storia Studio to manage.
8. Storia Studio exchanges the short-lived token for a **60-day token** and automatically creates one connected account entry per discovered Page / Instagram Business account.

::: warning Instagram Reels Requires Cloudflare Tunnel
Meta's Instagram Graph API (`POST /{ig-user-id}/media`) fetches the Reel MP4 from an HTTPS URL instead of accepting direct binary uploads. Before publishing an Instagram Reel natively, start **Cloudflare Tunnel** in **Settings → Remote (Tunnel)**. Storia Studio automatically generates a signed expiring URL (`/api/publisher/media-stage/:token.mp4`) with `HEAD` and `Range 206` support for Meta's crawler. *(Facebook Reels uploads directly without needing a tunnel.)*
:::

---

### B4. X (Twitter) Video

1. Open the [X Developer Portal](https://developer.x.com/en/portal/dashboard) and select your Project & App.
2. Under **User authentication settings → Set up**:
   - App permissions: **Read and write**.
   - Type of App: **Web App, Automated App or Bot (Confidential client)**.
   - Callback URI / Redirect URL: paste the Redirect URI copied from Storia Studio.
   - Website URL: your website or persistent tunnel URL.
3. Copy your **OAuth 2.0 Client ID** and **Client Secret**.
4. Required scopes (requested automatically by Storia): `tweet.read`, `tweet.write`, `users.read`, `offline.access`.
5. Save in **Accounts → Native Direct OAuth 2.0 → X Video** and click **Connect with OAuth**.

---

### B5. LinkedIn Video

1. Go to [LinkedIn Developers](https://www.linkedin.com/developers/apps) → **Create app**.
2. Under the **Products** tab, request access to:
   - **Share on LinkedIn**
   - **Sign In with LinkedIn using OpenID Connect**
3. Under the **Auth** tab:
   - Add your Redirect URI under **Authorized redirect URLs for your app**.
   - Copy your **Client ID** and **Primary Client Secret**.
4. Required scopes: `w_member_social`, `r_liteprofile`, `r_organization_social`.
5. Save in **Accounts → Native Direct OAuth 2.0 → LinkedIn Video** and click **Connect with OAuth**.

---

### B6. Pinterest Video

1. Open [Pinterest Developers](https://developers.pinterest.com/apps/) → **Connect app**.
2. Under **Redirect URIs**, add the Redirect URI copied from Storia Studio.
3. Copy your **App ID** (paste into *Client ID*) and **App secret key** (paste into *Client Secret*).
4. Required scopes: `boards:read`, `pins:read`, `pins:write`, `user_accounts:read`.
5. Save in **Accounts → Native Direct OAuth 2.0 → Pinterest Video** and click **Connect with OAuth**.

---

## 4. Power-User Environment Variables (Optional)

Instead of entering OAuth Client IDs/Secrets through the UI, you can provide them via environment variables when launching Storia Studio:

| Platform | Client ID Variable | Client Secret Variable |
|---|---|---|
| **YouTube Shorts** | `STORIA_YOUTUBE_CLIENT_ID` | `STORIA_YOUTUBE_CLIENT_SECRET` |
| **TikTok** | `STORIA_TIKTOK_CLIENT_ID` | `STORIA_TIKTOK_CLIENT_SECRET` |
| **Instagram & Facebook Reels** | `STORIA_META_CLIENT_ID` | `STORIA_META_CLIENT_SECRET` |
| **X (Twitter) Video** | `STORIA_X_CLIENT_ID` | `STORIA_X_CLIENT_SECRET` |
| **LinkedIn Video** | `STORIA_LINKEDIN_CLIENT_ID` | `STORIA_LINKEDIN_CLIENT_SECRET` |
| **Pinterest Video** | `STORIA_PINTEREST_CLIENT_ID` | `STORIA_PINTEREST_CLIENT_SECRET` |

---

## 5. Manual Token & Sandbox Testing Mode

At the bottom of **Accounts → Native Direct OAuth 2.0**, you will find a discreet collapsible section **Manual Token / Sandbox Account**:

- **Sandbox Mode:** creates a local simulated account so you can test Export Templates, AI Metadata, the Content Calendar, Automated Campaigns, and MCP prompts **without publishing anything publicly** to real followers.
- **Manual Access Token:** lets advanced users paste a pre-generated access token (e.g., from Meta Graph API Explorer) directly into the encrypted `AES-256-GCM` vault.

---

## 6. Managing Account Health, Token Refresh & Encryption

- **AES-256-GCM Encryption:** every API key, OAuth Client Secret, Access Token, and Refresh Token is encrypted before touching `publisher.db` using your machine-local 256-bit key (`~/.storia-studio/.vault.key`). Plaintext secrets never appear on disk, in logs, or in REST responses.
- **Automatic Token Refresh:** before every upload, Storia Studio checks expiration timestamps and automatically refreshes OAuth2 tokens with a concurrency lock so parallel jobs never invalidate each other.
- **Status Indicators:**
  - `Connected` — healthy and ready to publish.
  - `Expiring soon` — token expires within 48 hours; click **Validate / Refresh** or reconnect.
  - `Expired` / `Error` — check the inline error tooltip, then click **Validate / Refresh** or re-authorize.
- **Disconnecting Safely:** deleting a bridge lets you choose whether to also remove its synced channels, and disconnecting any account wipes its encrypted credentials immediately.

---

[← Auto Publisher Guide](./auto-publisher.md) · [Next: Help Center & Troubleshooting →](./troubleshooting.md)
