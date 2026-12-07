import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import type { DatabaseSync, SQLInputValue, SQLRecord } from "node:sqlite";
import { DEFAULT_EXPORT_TEMPLATES } from "@storia/schema";
import { resolveDefaultPublisherDbPath } from "../dataPaths.js";

const nodeRequire = createRequire(import.meta.url);
const { DatabaseSync: NodeDatabaseSync } = nodeRequire("node:sqlite") as typeof import("node:sqlite");

const SCHEMA_SQL_V1 = `
CREATE TABLE IF NOT EXISTS schema_migrations (
  version       INTEGER PRIMARY KEY,
  applied_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS accounts (
  id                       TEXT PRIMARY KEY,
  platform                 TEXT NOT NULL CHECK (platform IN (
                             'youtube_shorts', 'tiktok', 'instagram_reels',
                             'facebook_reels', 'x_video', 'linkedin_video', 'pinterest_video'
                           )),
  external_account_id      TEXT NOT NULL,
  display_name             TEXT NOT NULL,
  handle                   TEXT NOT NULL DEFAULT '',
  avatar_url               TEXT,
  account_type             TEXT NOT NULL DEFAULT 'creator',
  connection_mode          TEXT NOT NULL DEFAULT 'oauth' CHECK (connection_mode IN ('oauth', 'sandbox')),
  status                   TEXT NOT NULL DEFAULT 'connected' CHECK (status IN (
                             'connected', 'expiring_soon', 'expired', 'revoked', 'error'
                           )),
  scopes_json              TEXT NOT NULL DEFAULT '[]',
  access_token_enc         TEXT NOT NULL,
  refresh_token_enc        TEXT,
  client_meta_enc          TEXT,
  token_expires_at         TEXT,
  last_validated_at        TEXT,
  last_published_at        TEXT,
  daily_post_limit         INTEGER NOT NULL DEFAULT 10,
  daily_posts_used         INTEGER NOT NULL DEFAULT 0,
  quota_reset_at           TEXT,
  platform_limits_json     TEXT NOT NULL DEFAULT '{}',
  last_error               TEXT,
  created_at               TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at               TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE(platform, external_account_id)
);

CREATE INDEX IF NOT EXISTS idx_accounts_platform_status
  ON accounts(platform, status);
CREATE INDEX IF NOT EXISTS idx_accounts_token_expiry
  ON accounts(token_expires_at);

CREATE TABLE IF NOT EXISTS oauth_app_configs (
  platform                 TEXT PRIMARY KEY,
  client_id                TEXT NOT NULL,
  client_secret_enc        TEXT,
  extra_config_enc         TEXT,
  updated_at               TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS export_templates (
  id                       TEXT PRIMARY KEY,
  name                     TEXT NOT NULL,
  platform                 TEXT,
  aspect_ratio             TEXT NOT NULL CHECK (aspect_ratio IN ('9:16', '16:9', '1:1', '4:5')),
  width                    INTEGER NOT NULL CHECK (width BETWEEN 360 AND 3840),
  height                   INTEGER NOT NULL CHECK (height BETWEEN 360 AND 3840),
  fps                      INTEGER NOT NULL DEFAULT 30 CHECK (fps IN (24, 30, 60)),
  bitrate_preset           TEXT NOT NULL DEFAULT 'standard' CHECK (bitrate_preset IN ('low', 'standard', 'high')),
  video_bitrate_kbps       INTEGER NOT NULL,
  maxrate_kbps             INTEGER NOT NULL,
  bufsize_kbps             INTEGER NOT NULL,
  crf                      INTEGER NOT NULL DEFAULT 20,
  audio_bitrate_kbps       INTEGER NOT NULL DEFAULT 192,
  loudness_lufs            REAL NOT NULL DEFAULT -16.0,
  burn_subtitles           INTEGER NOT NULL DEFAULT 1,
  max_duration_sec         INTEGER,
  is_default               INTEGER NOT NULL DEFAULT 0,
  created_at               TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at               TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_export_templates_platform
  ON export_templates(platform, is_default);

CREATE TABLE IF NOT EXISTS export_artifacts (
  id                       TEXT PRIMARY KEY,
  project_id               TEXT NOT NULL,
  project_revision_hash    TEXT NOT NULL,
  template_id              TEXT NOT NULL REFERENCES export_templates(id) ON DELETE RESTRICT,
  file_path                TEXT NOT NULL,
  thumbnail_path           TEXT,
  srt_path                 TEXT,
  width                    INTEGER NOT NULL,
  height                   INTEGER NOT NULL,
  fps                      INTEGER NOT NULL,
  duration_sec             REAL NOT NULL,
  file_size_bytes          INTEGER NOT NULL,
  sha256                   TEXT NOT NULL,
  export_job_id            TEXT,
  created_at               TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE(project_id, project_revision_hash, template_id)
);

CREATE INDEX IF NOT EXISTS idx_export_artifacts_project
  ON export_artifacts(project_id, created_at DESC);

CREATE TABLE IF NOT EXISTS metadata_templates (
  id                       TEXT PRIMARY KEY,
  name                     TEXT NOT NULL,
  platform                 TEXT,
  tone                     TEXT NOT NULL CHECK (tone IN (
                             'educational', 'viral', 'professional', 'storytelling', 'news'
                           )),
  language                 TEXT NOT NULL CHECK (language IN ('en', 'es', 'pt', 'ja', 'fr', 'de')),
  title_formula            TEXT NOT NULL DEFAULT '',
  caption_structure        TEXT NOT NULL DEFAULT '',
  default_hashtags_json    TEXT NOT NULL DEFAULT '[]',
  default_cta              TEXT NOT NULL DEFAULT '',
  banned_words_json        TEXT NOT NULL DEFAULT '[]',
  include_chapters         INTEGER NOT NULL DEFAULT 0,
  created_at               TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at               TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS campaigns (
  id                       TEXT PRIMARY KEY,
  name                     TEXT NOT NULL,
  preset                   TEXT NOT NULL CHECK (preset IN (
                             'daily_growth', 'aggressive_growth', 'educational_channel',
                             'story_channel', 'brand_promotion', 'custom'
                           )),
  status                   TEXT NOT NULL DEFAULT 'draft' CHECK (status IN (
                             'draft', 'active', 'paused', 'completed', 'canceled'
                           )),
  target_account_ids_json  TEXT NOT NULL DEFAULT '[]',
  project_ids_json         TEXT NOT NULL DEFAULT '[]',
  metadata_template_id     TEXT REFERENCES metadata_templates(id) ON DELETE SET NULL,
  tone                     TEXT NOT NULL DEFAULT 'viral',
  language                 TEXT NOT NULL DEFAULT 'en',
  start_date               TEXT NOT NULL,
  end_date                 TEXT,
  timezone                 TEXT NOT NULL DEFAULT 'UTC',
  posts_per_day            INTEGER NOT NULL DEFAULT 1 CHECK (posts_per_day BETWEEN 1 AND 12),
  preferred_hours_json     TEXT NOT NULL DEFAULT '[]',
  use_smart_scheduler      INTEGER NOT NULL DEFAULT 1,
  avoid_duplicates         INTEGER NOT NULL DEFAULT 1,
  min_gap_hours            INTEGER NOT NULL DEFAULT 4,
  cooldown_days_per_project INTEGER NOT NULL DEFAULT 14,
  total_planned_posts      INTEGER NOT NULL DEFAULT 0,
  published_posts_count    INTEGER NOT NULL DEFAULT 0,
  created_at               TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at               TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_campaigns_status
  ON campaigns(status, start_date);

CREATE TABLE IF NOT EXISTS scheduled_posts (
  id                       TEXT PRIMARY KEY,
  project_id               TEXT NOT NULL,
  account_id               TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  platform                 TEXT NOT NULL,
  campaign_id              TEXT REFERENCES campaigns(id) ON DELETE SET NULL,
  export_template_id       TEXT REFERENCES export_templates(id) ON DELETE SET NULL,
  export_artifact_id       TEXT REFERENCES export_artifacts(id) ON DELETE SET NULL,
  status                   TEXT NOT NULL DEFAULT 'draft' CHECK (status IN (
                             'draft', 'pending', 'scheduled', 'publishing',
                             'published', 'failed', 'retrying', 'canceled'
                           )),
  priority                 INTEGER NOT NULL DEFAULT 50 CHECK (priority BETWEEN 1 AND 100),
  scheduled_at             TEXT,
  timezone                 TEXT NOT NULL DEFAULT 'UTC',
  title                    TEXT NOT NULL DEFAULT '',
  caption                  TEXT NOT NULL DEFAULT '',
  description              TEXT NOT NULL DEFAULT '',
  hashtags_json            TEXT NOT NULL DEFAULT '[]',
  keywords_json            TEXT NOT NULL DEFAULT '[]',
  cta                      TEXT NOT NULL DEFAULT '',
  tone                     TEXT NOT NULL DEFAULT 'viral',
  language                 TEXT NOT NULL DEFAULT 'en',
  visibility               TEXT NOT NULL DEFAULT 'public' CHECK (visibility IN ('public', 'unlisted', 'private')),
  platform_options_json    TEXT NOT NULL DEFAULT '{}',
  dedupe_key               TEXT NOT NULL,
  smart_score              REAL,
  created_by               TEXT NOT NULL DEFAULT 'user' CHECK (created_by IN ('user', 'auto_complete', 'campaign', 'mcp')),
  created_at               TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at               TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_scheduled_posts_calendar
  ON scheduled_posts(scheduled_at, status);
CREATE INDEX IF NOT EXISTS idx_scheduled_posts_account_status
  ON scheduled_posts(account_id, status, scheduled_at);
CREATE INDEX IF NOT EXISTS idx_scheduled_posts_project
  ON scheduled_posts(project_id, platform);
CREATE INDEX IF NOT EXISTS idx_scheduled_posts_campaign
  ON scheduled_posts(campaign_id, status);
CREATE UNIQUE INDEX IF NOT EXISTS idx_scheduled_posts_dedupe_active
  ON scheduled_posts(dedupe_key) WHERE status NOT IN ('canceled', 'failed');

CREATE TABLE IF NOT EXISTS queue_jobs (
  id                       TEXT PRIMARY KEY,
  scheduled_post_id        TEXT NOT NULL REFERENCES scheduled_posts(id) ON DELETE CASCADE,
  account_id               TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  platform                 TEXT NOT NULL,
  state                    TEXT NOT NULL DEFAULT 'pending' CHECK (state IN (
                             'pending', 'scheduled', 'publishing', 'published',
                             'failed', 'retrying', 'canceled'
                           )),
  priority                 INTEGER NOT NULL DEFAULT 50,
  idempotency_key          TEXT NOT NULL UNIQUE,
  run_after                TEXT NOT NULL,
  attempt                  INTEGER NOT NULL DEFAULT 0,
  max_attempts             INTEGER NOT NULL DEFAULT 5,
  lease_owner              TEXT,
  lease_expires_at         TEXT,
  progress_pct             INTEGER NOT NULL DEFAULT 0 CHECK (progress_pct BETWEEN 0 AND 100),
  stage                    TEXT NOT NULL DEFAULT 'queued',
  last_error_code          TEXT,
  last_error_message       TEXT,
  rate_limit_reset_at      TEXT,
  started_at               TEXT,
  completed_at             TEXT,
  created_at               TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at               TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_queue_jobs_runnable
  ON queue_jobs(state, run_after, priority DESC);
CREATE INDEX IF NOT EXISTS idx_queue_jobs_lease
  ON queue_jobs(state, lease_expires_at);
CREATE INDEX IF NOT EXISTS idx_queue_jobs_platform_rate
  ON queue_jobs(platform, account_id, state);

CREATE TABLE IF NOT EXISTS job_logs (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  job_id                   TEXT NOT NULL REFERENCES queue_jobs(id) ON DELETE CASCADE,
  level                    TEXT NOT NULL CHECK (level IN ('debug', 'info', 'warn', 'error')),
  stage                    TEXT NOT NULL,
  message                  TEXT NOT NULL,
  details_json             TEXT,
  created_at               TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_job_logs_job_created
  ON job_logs(job_id, created_at DESC);

CREATE TABLE IF NOT EXISTS published_posts (
  id                       TEXT PRIMARY KEY,
  scheduled_post_id        TEXT UNIQUE REFERENCES scheduled_posts(id) ON DELETE SET NULL,
  project_id               TEXT NOT NULL,
  account_id               TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  platform                 TEXT NOT NULL,
  external_post_id         TEXT NOT NULL,
  external_url             TEXT NOT NULL,
  title                    TEXT NOT NULL,
  published_at             TEXT NOT NULL,
  duration_sec             REAL,
  next_analytics_sync_at   TEXT,
  analytics_sync_count     INTEGER NOT NULL DEFAULT 0,
  latest_views             INTEGER NOT NULL DEFAULT 0,
  latest_likes             INTEGER NOT NULL DEFAULT 0,
  latest_comments          INTEGER NOT NULL DEFAULT 0,
  latest_shares            INTEGER NOT NULL DEFAULT 0,
  latest_watch_time_sec    REAL NOT NULL DEFAULT 0,
  latest_retention_rate    REAL NOT NULL DEFAULT 0,
  latest_ctr               REAL NOT NULL DEFAULT 0,
  latest_engagement_rate   REAL NOT NULL DEFAULT 0,
  latest_followers_gained  INTEGER NOT NULL DEFAULT 0,
  created_at               TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at               TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE(platform, external_post_id)
);

CREATE INDEX IF NOT EXISTS idx_published_posts_analytics_due
  ON published_posts(next_analytics_sync_at);
CREATE INDEX IF NOT EXISTS idx_published_posts_perf
  ON published_posts(platform, published_at DESC, latest_views DESC);
CREATE INDEX IF NOT EXISTS idx_published_posts_project
  ON published_posts(project_id, published_at DESC);

CREATE TABLE IF NOT EXISTS analytics_snapshots (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  published_post_id        TEXT NOT NULL REFERENCES published_posts(id) ON DELETE CASCADE,
  account_id               TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  platform                 TEXT NOT NULL,
  captured_at              TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  hours_since_publish      REAL NOT NULL,
  impressions              INTEGER NOT NULL DEFAULT 0,
  views                    INTEGER NOT NULL DEFAULT 0,
  watch_time_sec           REAL NOT NULL DEFAULT 0,
  avg_view_duration_sec    REAL NOT NULL DEFAULT 0,
  retention_rate           REAL NOT NULL DEFAULT 0,
  likes                    INTEGER NOT NULL DEFAULT 0,
  shares                   INTEGER NOT NULL DEFAULT 0,
  comments                 INTEGER NOT NULL DEFAULT 0,
  saves                    INTEGER NOT NULL DEFAULT 0,
  followers_gained         INTEGER NOT NULL DEFAULT 0,
  ctr                      REAL NOT NULL DEFAULT 0,
  engagement_rate          REAL NOT NULL DEFAULT 0,
  raw_metrics_json         TEXT NOT NULL DEFAULT '{}'
);

CREATE INDEX IF NOT EXISTS idx_analytics_post_time
  ON analytics_snapshots(published_post_id, captured_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_platform_time
  ON analytics_snapshots(platform, captured_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_account_time
  ON analytics_snapshots(account_id, captured_at DESC);
`;

const DEFAULT_METADATA_TEMPLATES = [
  {
    id: "tpl_viral_short",
    name: "Viral Curiosity Hook",
    platform: null,
    tone: "viral",
    language: "en",
    titleFormula: "{hook}: {topic} Explained in {duration}s",
    captionStructure: "{hook}\n\n{summary}\n\n{cta}\n\n{hashtags}",
    defaultHashtags: ["#Shorts", "#AnimatedStory", "#DidYouKnow"],
    defaultCta: "Follow for daily animated stories and comment what we should animate next!",
    bannedWords: [],
    includeChapters: 0,
  },
  {
    id: "tpl_educational_breakdown",
    name: "Educational 60s Breakdown",
    platform: "youtube_shorts",
    tone: "educational",
    language: "en",
    titleFormula: "{topic} Explained in {duration} Seconds",
    captionStructure: "{summary}\n\nKey takeaway: {key_point}\n\n{cta}\n\n{hashtags}",
    defaultHashtags: ["#Shorts", "#Explained", "#LearnOnYouTube", "#Education"],
    defaultCta: "Subscribe for concise visual explainers every week.",
    bannedWords: [],
    includeChapters: 1,
  },
  {
    id: "tpl_storytelling_es",
    name: "Narrativa Cinematográfica (ES)",
    platform: null,
    tone: "storytelling",
    language: "es",
    titleFormula: "La historia oculta detrás de {topic}",
    captionStructure: "{hook}\n\n{summary}\n\n{cta}\n\n{hashtags}",
    defaultHashtags: ["#Historia", "#Animación", "#Storytime", "#Shorts"],
    defaultCta: "Guarda este video y cuéntame en los comentarios qué historia quieres ver después.",
    bannedWords: [],
    includeChapters: 0,
  },
  {
    id: "tpl_professional_linkedin",
    name: "Executive Insight (LinkedIn)",
    platform: "linkedin_video",
    tone: "professional",
    language: "en",
    titleFormula: "Key Lessons From {topic}",
    captionStructure: "{hook}\n\n{summary}\n\n{cta}\n\n{hashtags}",
    defaultHashtags: ["#Storytelling", "#Strategy", "#Insights", "#VideoMarketing"],
    defaultCta: "What takeaway resonates most with your team? Share below.",
    bannedWords: [],
    includeChapters: 0,
  },
];

const SCHEMA_SQL_V2 = `
CREATE TABLE IF NOT EXISTS bridge_integrations (
  provider              TEXT PRIMARY KEY CHECK (provider IN ('publer', 'buffer', 'metricool')),
  api_key_enc           TEXT NOT NULL,
  workspace_id          TEXT,
  organization_id       TEXT,
  user_id               TEXT,
  blog_id               TEXT,
  extra_config_enc      TEXT,
  status                TEXT NOT NULL DEFAULT 'connected' CHECK (status IN ('connected', 'disconnected', 'error')),
  synced_accounts_count INTEGER NOT NULL DEFAULT 0,
  last_synced_at        TEXT,
  last_error            TEXT,
  updated_at            TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
`;

export class PublisherDatabase {
  readonly dbPath: string;
  readonly db: DatabaseSync;

  constructor(dbPath?: string) {
    this.dbPath = path.resolve(dbPath ?? resolveDefaultPublisherDbPath());
    fs.mkdirSync(path.dirname(this.dbPath), { recursive: true, mode: 0o700 });
    this.db = new NodeDatabaseSync(this.dbPath);
    this.db.exec("PRAGMA busy_timeout = 5000;");
    this.db.exec("PRAGMA journal_mode = WAL;");
    this.db.exec("PRAGMA foreign_keys = ON;");
    this.db.exec("PRAGMA synchronous = NORMAL;");
    this.migrate();
    this.seedDefaults();
  }

  private migrate(): void {
    this.db.exec(SCHEMA_SQL_V1);
    const existing = this.get("SELECT version FROM schema_migrations WHERE version = 1");
    if (!existing) {
      this.run("INSERT OR IGNORE INTO schema_migrations(version) VALUES (?)", 1);
    }
    this.db.exec(SCHEMA_SQL_V2);
    const existingV2 = this.get("SELECT version FROM schema_migrations WHERE version = 2");
    if (!existingV2) {
      this.run("INSERT OR IGNORE INTO schema_migrations(version) VALUES (?)", 2);
    }
  }

  private seedDefaults(): void {
    const insertExportTpl = this.db.prepare(`
      INSERT OR IGNORE INTO export_templates (
        id, name, platform, aspect_ratio, width, height, fps, bitrate_preset,
        video_bitrate_kbps, maxrate_kbps, bufsize_kbps, crf, audio_bitrate_kbps,
        loudness_lufs, burn_subtitles, max_duration_sec, is_default
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const tpl of DEFAULT_EXPORT_TEMPLATES) {
      insertExportTpl.run(
        tpl.id,
        tpl.name,
        tpl.platform,
        tpl.aspectRatio,
        tpl.width,
        tpl.height,
        tpl.fps,
        tpl.bitratePreset,
        tpl.videoBitrateKbps,
        tpl.maxrateKbps,
        tpl.bufsizeKbps,
        tpl.crf,
        tpl.audioBitrateKbps,
        tpl.loudnessLufs,
        tpl.burnSubtitles ? 1 : 0,
        tpl.maxDurationSec,
        tpl.isDefault ? 1 : 0,
      );
    }

    const insertMetaTpl = this.db.prepare(`
      INSERT OR IGNORE INTO metadata_templates (
        id, name, platform, tone, language, title_formula, caption_structure,
        default_hashtags_json, default_cta, banned_words_json, include_chapters
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const mt of DEFAULT_METADATA_TEMPLATES) {
      insertMetaTpl.run(
        mt.id,
        mt.name,
        mt.platform,
        mt.tone,
        mt.language,
        mt.titleFormula,
        mt.captionStructure,
        JSON.stringify(mt.defaultHashtags),
        mt.defaultCta,
        JSON.stringify(mt.bannedWords),
        mt.includeChapters,
      );
    }
  }

  all(sql: string, ...params: SQLInputValue[]): SQLRecord[] {
    return this.db.prepare(sql).all(...params);
  }

  get(sql: string, ...params: SQLInputValue[]): SQLRecord | undefined {
    return this.db.prepare(sql).get(...params);
  }

  run(sql: string, ...params: SQLInputValue[]): { changes: number; lastInsertRowid: number } {
    const res = this.db.prepare(sql).run(...params);
    return {
      changes: Number(res.changes),
      lastInsertRowid: Number(res.lastInsertRowid),
    };
  }

  transaction<T>(fn: () => T): T {
    this.db.exec("BEGIN IMMEDIATE;");
    try {
      const result = fn();
      this.db.exec("COMMIT;");
      return result;
    } catch (err) {
      try {
        this.db.exec("ROLLBACK;");
      } catch {
        // Ignore rollback failure if already closed/aborted
      }
      throw err;
    }
  }

  close(): void {
    try {
      this.db.close();
    } catch {
      // Ignore already closed
    }
  }
}

export function safeJsonParse<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== "string" || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
