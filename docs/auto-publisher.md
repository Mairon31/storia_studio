# Auto Publisher, Content Calendar, Campaigns & Analytics

**Storia Studio Auto Publisher** is a complete local-first social media publishing suite built natively into Storia Studio. It connects your finished animation projects directly to **YouTube Shorts**, **TikTok**, **Instagram Reels**, **Facebook Reels**, **X (Twitter) Video**, **LinkedIn Video**, and **Pinterest Video** — with platform-optimized FFmpeg exports, AI metadata generation, a drag-and-drop Content Calendar, multi-day Campaigns, post-publication Analytics, and full AI automation via **9 MCP tools**.

::: tip New to social account setup?
If you have not connected your social channels yet, follow our step-by-step **[Social Accounts Connection Guide](./social-accounts-guide.md)** first. You can connect all 7 platforms in under 2 minutes with **Publer**, **Buffer**, or **Metricool**, or configure **Native Direct OAuth 2.0** apps with zero third-party intermediaries.
:::

---

## 1. Unified Workspace Navigation

Storia Studio separates project management from distraction-free editing:

- **Minimalist Workspace Sidebar** — visible across all management views:
  - **Projects** — browse projects with automatic **WebGL2 Cover Previews**, aspect-ratio filters (`9:16`, `16:9`, `1:1`), quick templates, and `.storia` import/export.
  - **Editor** — opens the full-screen non-linear editor (**the sidebar automatically hides** so 100% of your screen belongs to the viewport, inspector, and timeline).
  - **Assets** — centralized library for your project media, user audio, and Brand Kits.
  - **AI & MCP** — one-click configuration for Claude Code, ChatGPT, Gemini, Codex, OpenCode, and Google Antigravity.
  - **Publisher** — quick publishing composer, persistent job queue, export templates, and publication history.
  - **Calendar** — Daily, Weekly, and Monthly planner with drag-and-drop rescheduling and AI Smart Scheduler.
  - **Analytics** — cross-platform growth metrics, retention/CTR/engagement charts, top videos, and CSV/JSON exports.
  - **Accounts** — secure `AES-256-GCM` account center for **Publer / Buffer / Metricool** bridges and **Native OAuth 2.0**.

### Automatic Project Cover Previews

Every project card in **Projects** displays a crisp visual cover automatically:

1. **Auto-capture from WebGL2:** while working in the Editor, Storia Studio captures a clean high-resolution frame from the WebGL2 viewport (`POST /api/projects/:id/cover`) and stores it alongside the project.
2. **On-demand server render:** if a project was created via MCP or has not been opened yet, you can render a cover frame directly (`POST /api/projects/:id/cover/render`) or use the **Thumbnail / Cover** generator in the Editor top bar.

![Unified Projects Dashboard with automatic WebGL2 cover previews](./assets/screenshots/home-dashboard.png)
*Unified **Projects** view showing automatic WebGL2 cover previews, completion badges, aspect-ratio filters (`9:16`, `16:9`, `1:1`), and the left distribution navigation rail.*

---

## 2. End-to-End Publishing Workflow

When a project is ready (or its status changes to **Completed**), Auto Publisher executes a reliable 7-stage local pipeline:

1. **Completion Detection:** Storia Studio detects completed projects automatically and makes them immediately available in the Publisher, Calendar, and Campaign Builder.
2. **Platform-Optimized FFmpeg Export:** generates the exact aspect ratio, resolution, bitrate, and `-16 LUFS` loudness mastering required by each target network using your reusable **Export Templates**.
3. **AI Metadata Generation:** drafts tailored **Titles**, **Captions**, **Descriptions**, **Hashtags**, **Keywords**, and **CTAs** per platform (e.g., punchy hooks for TikTok, SEO-focused titles for YouTube Shorts, story captions for Instagram Reels).
4. **Publishing Queue (SQLite WAL):** enqueues each target account as a durable job (`pending` → `scheduled` → `publishing` → `published`), preventing duplicate uploads and respecting per-account daily quotas.
5. **Immediate or Scheduled Delivery:** publishes immediately, at an exact date/time, or at the best engagement slot selected by the **AI Smart Scheduler**.
6. **Reliable Delivery & Retries:** uploads via your configured **Publer / Buffer / Metricool bridge** or **Native OAuth 2.0 adapter**, with automatic exponential backoff retries and detailed error logs if a network hiccup occurs.
7. **Post-Publication Analytics:** collects performance metrics after publication and feeds them back into the Smart Scheduler and Analytics Dashboard.

![Auto Publisher composer, active campaigns, and publishing queue](./assets/screenshots/publisher-overview.png)
*The **Publisher** view brings together project selection, target social accounts, FFmpeg export template picker, AI metadata tone/language generator, **Automated Campaigns**, and the persistent **Publishing Queue & History**.*

---

## 3. Supported Platforms & Technical Limits

Auto Publisher validates duration, file size, character counts, and hashtag limits automatically before uploading:

| Platform | Default Aspect | Max Duration | Max File Size | Max Title / Caption | Max Hashtags | Default Daily Limit | Public Tunnel Needed? |
|---|---|---:|---:|---:|---:|---:|---|
| **YouTube Shorts** | `9:16` | `180 s` (3 min) | `2,048 MB` | `100` / `5,000` | `15` | `6` | No (Direct Resumable) |
| **TikTok** | `9:16` | `600 s` (10 min) | `4,096 MB` | `150` / `2,200` | `10` | `10` | No (Direct Multi-Chunk) |
| **Instagram Reels** | `9:16` | `90 s` | `1,024 MB` | `120` / `2,200` | `20` | `25` | **Yes** (Native) / **No** (via Publer) |
| **Facebook Reels** | `9:16` | `90 s` | `1,024 MB` | `120` / `2,200` | `12` | `25` | No (Direct Binary) |
| **X (Twitter) Video** | `9:16` / `16:9` | `140 s` | `512 MB` | `280` / `280` | `4` | `20` | No (Direct Chunked) |
| **LinkedIn Video** | `9:16` / `16:9` | `600 s` | `2,048 MB` | `200` / `3,000` | `5` | `10` | No (Direct Binary) |
| **Pinterest Video** | `9:16` | `300 s` | `2,048 MB` | `100` / `500` | `8` | `20` | No (Direct Upload) |

::: info When is a Cloudflare Tunnel required?
- **Never required** for **Publer API** (Publer receives the MP4 directly via multipart upload up to 200 MB), **Native YouTube Shorts**, **Native TikTok**, **Native Facebook Reels**, **Native X**, **Native LinkedIn**, or **Native Pinterest**.
- **Required** when publishing video through **Native Instagram Reels**, **Buffer GraphQL API**, or **Metricool API**, because those APIs pull the video from a temporary expiring HTTPS URL hosted by Storia Studio (`/api/publisher/media-stage/:token.mp4`, with full `HEAD` and HTTP `Range 206` support).
:::

---

## 4. Auto Export Pipelines & Reusable Templates

Every social platform can use a dedicated **Export Template** stored in SQLite (`export_templates`), so you never have to reconfigure FFmpeg settings twice.

### Built-In Short-Form & Landscape Specifications

| Aspect Ratio | Supported Resolutions | Bitrate Presets | Audio Mastering |
|---|---|---|---|
| **Vertical `9:16`** *(Shorts, Reels, TikTok, Pinterest)* | `1080×1920` (Full HD), `1440×2560` (2K QHD), `2160×3840` (4K UHD) | **Low** (fast upload), **Standard** (balanced), **High** (maximum clarity) | 2-pass `-16 LUFS` EBU R128 |
| **Horizontal `16:9`** *(YouTube, X, LinkedIn)* | `1920×1080`, `2560×1440`, `3840×2160` | **Low**, **Standard**, **High** | 2-pass `-16 LUFS` EBU R128 |
| **Square `1:1` / Portrait `4:5`** *(Instagram, LinkedIn)* | `1080×1080`, `1080×1350` | **Low**, **Standard**, **High** | 2-pass `-16 LUFS` EBU R128 |

### Creating Custom Export Templates
1. Open **Publisher** and scroll to **Export Templates**.
2. Choose target platform, resolution, FPS (`24`, `30`, `60`), bitrate preset, loudness target (`-16 LUFS` recommended), and whether to burn subtitles.
3. Mark **Set as Default** for that platform to apply it automatically whenever you publish or run a campaign.

---

## 5. AI Metadata Generator

Instead of pasting identical text across every social network, Storia Studio generates **platform-specific variations** from your project title, description, script, and subtitles.

### Example Output — Project: *"The Fall of Rome"*

| Platform | Generated Style |
|---|---|
| **YouTube Shorts** | **Title:** *"The Collapse of Rome Explained in 60 Seconds"* · SEO description + `#Shorts #History #AncientRome` |
| **TikTok** | **Caption:** *"Rome Didn't Fall Because of What You Think — wait for the final turning point..."* + trending hashtags + retention CTA |
| **Instagram Reels** | **Caption:** *"The empire that changed history forever. Save this reel to revisit the 3 tipping points..."* + save/share CTA |

### Supported Tones & Languages

- **5 Tones:** `Educational`, `Viral`, `Professional`, `Storytelling`, `News`
- **6 Languages:** `English (en)`, `Spanish (es)`, `Portuguese (pt)`, `Japanese (ja)`, `French (fr)`, `German (de)`
- **Reusable Metadata Templates:** save channel-specific signature hashtags, disclaimers, sponsor links, or default CTAs and apply them in one click.

---

## 6. Content Calendar & AI Smart Scheduler

Open **Calendar** from the left navigation rail to plan weeks or months of content visually.

![Content Calendar and AI Smart Scheduler panel](./assets/screenshots/publisher-calendar.png)
*Monthly **Content Calendar** showing multi-platform scheduled slots, the drag-and-drop **Content Batching Tray** at the bottom, and **Smart Scheduler AI** peak engagement recommendations on the right.*

### Views & Actions
- **Daily / Weekly / Monthly views:** switch granularity anytime with instant status filtering.
- **Status Badges:**
  - **Upcoming (`scheduled` / `pending`)** — queued for future release.
  - **Published (`published`)** — live on the target platform (click to open the external post URL).
  - **Failed (`failed` / `retrying`)** — shows the exact error log and a 1-click **Retry** button.
  - **Draft (`draft`)** — saved with metadata and export preset, not yet queued.
- **Drag & Drop Rescheduling:** drag any scheduled card to a different day or time slot; Storia Studio updates the SQLite schedule immediately.
- **Bulk Rescheduling:** shift an entire batch of upcoming posts forward or backward by hours/days without losing spacing rules.
- **Content Batching & Queue Priority:** assign higher priority to timely releases so they publish ahead of evergreen queue items.

### How the AI Smart Scheduler Picks Peak Times
When you click **Smart Schedule** (or omit an explicit timestamp in `schedule_video`), Storia Studio analyzes:
1. **Your historical analytics** (views, retention, and engagement rate by hour and weekday across your connected accounts).
2. **Platform cold-start benchmarks** (e.g., YouTube Shorts peak windows `12:00 / 15:00 / 18:00 / 20:00`; TikTok `11:00 / 14:00 / 19:00 / 21:00`; LinkedIn weekday mornings `08:00–12:00`).
3. **Your current queue spacing & daily limits** so two videos never collide on the same account.

---

## 7. Automated Multi-Day Campaigns

Have a backlog of finished shorts (for example, **20 completed videos** to publish steadily over **30 days**)? Use **Campaigns** to turn them into a hands-free publishing schedule.

### Built-In Campaign Presets

| Preset | Cadence | Default Duration | Best For |
|---|---|---:|---|
| **Daily Growth** (`daily_growth`) | `1–2 posts/day` | `30 days` | Steady daily Shorts/Reels/TikTok audience growth |
| **Aggressive Growth** (`aggressive_growth`) | `3 posts/day` | `14–30 days` | Rapid multi-platform testing and viral momentum |
| **Educational Channel** (`educational_channel`) | `1 post/day` | `30 days` | Explainer series, history, science, and tutorials |
| **Story Channel** (`story_channel`) | `1–2 posts/day` | `30 days` | Episodic animated narratives and cliffhangers |
| **Brand Promotion** (`brand_promotion`) | `1 post/day` | `14 days` | Product launches, announcements, and cross-posting |

### Built-In Safety Rules
- **No Duplicate Spam:** enforces a per-project cooldown window per platform and deduplicates identical `(project, account)` schedules.
- **Minimum Gap Between Posts:** automatically spaces posts by hours so algorithms evaluate each video independently.
- **Pause / Resume / Cancel Anytime:** pausing a campaign stops future pending slots without affecting already published videos.

---

## 8. Publishing Queue & Job States

Every publication is tracked in the persistent SQLite **Publishing Queue** (`queue_jobs` + `scheduled_posts`), which survives app restarts cleanly.

| State | Meaning |
|---|---|
| `pending` | Created and waiting for the worker loop or export pipeline to start. |
| `scheduled` | Waiting until its exact `scheduledAt` timestamp arrives. |
| `publishing` | Currently exporting (if needed) and uploading to the social API or bridge. |
| `published` | Successfully posted; external post ID and URL recorded. |
| `retrying` | Temporary error (network timeout / HTTP `429` rate limit); scheduled for automatic exponential backoff retry. |
| `failed` | Exhausted max retries or hit a permanent error (e.g., expired token or missing tunnel); inspect error log and click **Retry** after fixing. |
| `canceled` | Manually canceled by the user or an AI agent before going live. |

---

## 9. Analytics Dashboard & Report Exports

Open **Analytics** to measure real post-publication performance across all connected accounts:

![Performance Analytics Dashboard with KPIs, trend graph, and platform comparison](./assets/screenshots/publisher-analytics.png)
*The **Performance Analytics Dashboard** displays summary KPIs, daily growth trend chart, side-by-side platform comparison bars, top-performing video leaderboard, and 1-click **CSV** / **JSON** exports *(sample sandbox dataset shown)*.*

- **Summary KPI Cards:** Total Views, Watch Time, Average Retention Rate, Click-Through Rate (**CTR**), Engagement Rate, Likes, Comments, Shares, and Followers Gained.
- **Growth Trend Charts:** daily performance progression across `7`, `30`, `90`, or `365` days.
- **Platform Comparison Table:** compare average views, retention, and engagement side-by-side between YouTube Shorts, TikTok, Instagram Reels, Facebook Reels, X, LinkedIn, and Pinterest.
- **Top-Performing Videos:** ranked leaderboard linking back to your original Storia Studio project so you can double down on winning formats.
- **Export Reports:** download clean **CSV** or **JSON** analytics reports with one click for spreadsheets, clients, or sponsors.

::: tip Note on Bridge Accounts & Analytics
Posts published through **Native OAuth 2.0** automatically refresh live statistics from each platform's analytics API (such as YouTube Analytics and Instagram Insights). Posts published through third-party bridges (**Publer**, **Buffer**, **Metricool**) are tracked in your publication history and can be viewed in full detail inside your bridge provider's analytics suite.
:::

---

## 10. Automating Publications with AI Agents (9 MCP Tools)

Every Auto Publisher capability is exposed through Storia Studio's **Model Context Protocol (MCP)** server (`stdio` and Streamable HTTP `/mcp`), allowing Claude Code, ChatGPT, Gemini, Codex, OpenCode, or Google Antigravity to plan, generate metadata, schedule, and review your entire social distribution!

![AI Automation and MCP Control Center listing Auto Publisher MCP tools](./assets/screenshots/ai-mcp-workspace.png)
*The **AI & MCP** view exposes ready-to-paste client configs alongside the 9 **Auto Publisher MCP Tools** (`publish_video`, `schedule_video`, `create_campaign`, `get_analytics`, etc.).*

| MCP Tool | What It Does |
|---|---|
| `publish_video` | Publish a completed project immediately (or queue it) to one or more connected accounts, auto-generating optimized exports and AI metadata if omitted. |
| `schedule_video` | Schedule a project on the Content Calendar at a specific ISO-8601 timestamp or automatically at the AI Smart Scheduler's best engagement slot. |
| `cancel_publication` | Cancel a `pending`, `scheduled`, or `retrying` job or calendar slot before it goes live. |
| `connect_platform` | Initiate a secure OAuth 2.0 connection flow (approval always occurs safely in the local desktop browser under Zero-Trust rules). |
| `disconnect_platform` | Disconnect a connected social account and delete its encrypted credentials *(local desktop host only)*. |
| `generate_metadata` | Generate platform-specific titles, captions, descriptions, hashtags, keywords, and CTAs in 5 tones and 6 languages. |
| `get_analytics` | Retrieve post-publication KPIs (views, watch time, retention, CTR, engagement, followers, platform comparisons, top videos). |
| `get_queue` | Inspect all publishing queue jobs filtered by state (`pending`, `scheduled`, `publishing`, `published`, `failed`, `retrying`, `canceled`) plus connected accounts. |
| `create_campaign` | Launch a multi-day automated campaign (e.g., 20 videos over 30 days, 2 posts/day) using any preset (`daily_growth`, `aggressive_growth`, `educational_channel`, `story_channel`, `brand_promotion`). |

### Ready-to-Use AI Prompts for Auto Publisher

::: details Example 1 — Generate Metadata & Smart-Schedule a Video
> *"Use `generate_metadata` for project `proj_fall_of_rome` in Spanish with a `storytelling` tone for YouTube Shorts, TikTok, and Instagram Reels. Show me the generated titles and captions, and then call `schedule_video` using the Smart Scheduler so each platform publishes at its best engagement hour."*
:::

::: details Example 2 — Launch a 30-Day Automated Campaign
> *"Check my connected accounts with `get_queue`, then use `create_campaign` to build a 30-day `educational_channel` campaign called 'Ancient History Month' publishing 2 posts per day across my YouTube Shorts and TikTok accounts without duplicating projects."*
:::

::: details Example 3 — Weekly Analytics Audit
> *"Call `get_analytics` for the last 30 days. Tell me which platform has the highest retention rate and engagement rate, list my top 3 performing videos, and suggest 3 follow-up video topics based on what performed best."*
:::

---

[← Editor Quick Guide](./editor-guide.md) · [Next: Social Accounts Connection Guide →](./social-accounts-guide.md)
