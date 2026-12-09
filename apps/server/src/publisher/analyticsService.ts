import type { SQLRecord } from "node:sqlite";
import {
  AnalyticsOverviewResponse,
  PLATFORM_CAPABILITIES,
  PublishedPostRecord,
  SocialPlatform,
} from "@storia/schema";
import type { OAuthManager } from "./accountsService.js";
import type { PublishProvider } from "./adapters/registry.js";
import { AdapterError } from "./adapters/types.js";
import { PublisherDatabase } from "./db.js";

const ANALYTICS_POLL_SCHEDULE_HOURS = [1, 6, 24, 72, 168, 720];

function computeNextPollIso(syncCount: number, publishedAtIso: string): string | null {
  const pubMs = Date.parse(publishedAtIso);
  if (!Number.isFinite(pubMs)) return null;
  const nextHours = ANALYTICS_POLL_SCHEDULE_HOURS[syncCount];
  if (nextHours === undefined) return null;
  const targetMs = Math.max(Date.now() + 15 * 60_000, pubMs + nextHours * 3600_000);
  return new Date(targetMs).toISOString();
}

function rowToPublishedPost(row: SQLRecord): PublishedPostRecord {
  return {
    id: String(row.id),
    scheduledPostId: typeof row.scheduled_post_id === "string" ? row.scheduled_post_id : null,
    projectId: String(row.project_id),
    accountId: String(row.account_id),
    accountDisplayName: typeof row.account_display_name === "string" ? row.account_display_name : undefined,
    platform: String(row.platform) as SocialPlatform,
    externalPostId: String(row.external_post_id),
    externalUrl: String(row.external_url),
    title: String(row.title),
    publishedAt: String(row.published_at),
    durationSec: row.duration_sec === null ? null : Number(row.duration_sec),
    nextAnalyticsSyncAt: typeof row.next_analytics_sync_at === "string" ? row.next_analytics_sync_at : null,
    analyticsSyncCount: Number(row.analytics_sync_count ?? 0),
    latestViews: Number(row.latest_views ?? 0),
    latestLikes: Number(row.latest_likes ?? 0),
    latestComments: Number(row.latest_comments ?? 0),
    latestShares: Number(row.latest_shares ?? 0),
    latestWatchTimeSec: Number(row.latest_watch_time_sec ?? 0),
    latestRetentionRate: Number(row.latest_retention_rate ?? 0),
    latestCtr: Number(row.latest_ctr ?? 0),
    latestEngagementRate: Number(row.latest_engagement_rate ?? 0),
    latestFollowersGained: Number(row.latest_followers_gained ?? 0),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export class AnalyticsService {
  constructor(
    private readonly db: PublisherDatabase,
    private readonly accounts: OAuthManager,
    private readonly provider: PublishProvider,
  ) {}

  listPublishedPosts(opts?: {
    platform?: SocialPlatform;
    accountId?: string;
    projectId?: string;
    limit?: number;
  }): PublishedPostRecord[] {
    const clauses: string[] = [];
    const params: Array<string | number> = [];
    if (opts?.platform) {
      clauses.push("pp.platform = ?");
      params.push(opts.platform);
    }
    if (opts?.accountId) {
      clauses.push("pp.account_id = ?");
      params.push(opts.accountId);
    }
    if (opts?.projectId) {
      clauses.push("pp.project_id = ?");
      params.push(opts.projectId);
    }
    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
    const limit = Math.min(200, Math.max(1, opts?.limit ?? 100));
    return this.db
      .all(
        `SELECT pp.*, a.display_name AS account_display_name
         FROM published_posts pp
         LEFT JOIN accounts a ON a.id = pp.account_id
         ${where}
         ORDER BY pp.published_at DESC
         LIMIT ?`,
        ...params,
        limit,
      )
      .map(rowToPublishedPost);
  }

  async syncPostMetrics(publishedPostId: string): Promise<PublishedPostRecord | null> {
    const row = this.db.get("SELECT * FROM published_posts WHERE id = ?", publishedPostId);
    if (!row) return null;
    const post = rowToPublishedPost(row);
    const secrets = this.accounts.getAccountSecrets(post.accountId);
    const adapter = this.provider.get(post.platform);
    if (!secrets || !adapter || secrets.bridgeProvider) {
      if (secrets?.bridgeProvider && post.nextAnalyticsSyncAt !== null) {
        this.db.run("UPDATE published_posts SET next_analytics_sync_at = NULL WHERE id = ?", post.id);
      }
      return post;
    }

    const accessToken = await this.accounts.getValidAccessToken(post.accountId);
    const hoursSincePublish = Math.max(
      0.1,
      (Date.now() - Date.parse(post.publishedAt)) / 3600_000,
    );
    const durationSec = post.durationSec ?? 45;
    let snap;
    try {
      snap = await adapter.fetchMetrics({
        accessToken,
        externalAccountId: secrets.externalAccountId,
        connectionMode: secrets.connectionMode,
        externalPostId: post.externalPostId,
        durationSec,
        hoursSincePublish,
      });
    } catch (err) {
      if (err instanceof AdapterError && err.kind === "auth_expired" && secrets.connectionMode === "oauth") {
        const renewedToken = await this.accounts.getValidAccessToken(post.accountId, {
          forceRefresh: true,
          failedAccessToken: accessToken,
        });
        snap = await adapter.fetchMetrics({
          accessToken: renewedToken,
          externalAccountId: secrets.externalAccountId,
          connectionMode: secrets.connectionMode,
          externalPostId: post.externalPostId,
          durationSec,
          hoursSincePublish,
        });
      } else {
        throw err;
      }
    }

    const retentionRate = Number(
      Math.min(100, (snap.avgViewDurationSec / Math.max(1, durationSec)) * 100).toFixed(2),
    );
    const ctr = Number(
      Math.min(100, (snap.views / Math.max(1, snap.impressions)) * 100).toFixed(2),
    );
    const engagementRate = Number(
      Math.min(
        100,
        ((snap.likes + snap.comments + snap.shares + snap.saves) / Math.max(1, snap.views)) * 100,
      ).toFixed(2),
    );

    const now = new Date().toISOString();
    const nextCount = post.analyticsSyncCount + 1;
    const nextSyncAt = computeNextPollIso(nextCount, post.publishedAt);

    this.db.transaction(() => {
      this.db.run(
        `INSERT INTO analytics_snapshots (
          published_post_id, account_id, platform, captured_at, hours_since_publish,
          impressions, views, watch_time_sec, avg_view_duration_sec, retention_rate,
          likes, shares, comments, saves, followers_gained, ctr, engagement_rate, raw_metrics_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        post.id,
        post.accountId,
        post.platform,
        now,
        Number(hoursSincePublish.toFixed(2)),
        snap.impressions,
        snap.views,
        snap.watchTimeSec,
        snap.avgViewDurationSec,
        retentionRate,
        snap.likes,
        snap.shares,
        snap.comments,
        snap.saves,
        snap.followersGained,
        ctr,
        engagementRate,
        JSON.stringify(snap.rawMetrics),
      );

      this.db.run(
        `UPDATE published_posts
         SET next_analytics_sync_at = ?,
             analytics_sync_count = ?,
             latest_views = ?,
             latest_likes = ?,
             latest_comments = ?,
             latest_shares = ?,
             latest_watch_time_sec = ?,
             latest_retention_rate = ?,
             latest_ctr = ?,
             latest_engagement_rate = ?,
             latest_followers_gained = ?,
             updated_at = ?
         WHERE id = ?`,
        nextSyncAt,
        nextCount,
        snap.views,
        snap.likes,
        snap.comments,
        snap.shares,
        snap.watchTimeSec,
        retentionRate,
        ctr,
        engagementRate,
        snap.followersGained,
        now,
        post.id,
      );
    });

    const refreshed = this.db.get("SELECT * FROM published_posts WHERE id = ?", post.id);
    return refreshed ? rowToPublishedPost(refreshed) : null;
  }

  async syncAll(force = false): Promise<{ synced: number; errors: number }> {
    const now = new Date().toISOString();
    const rows = force
      ? this.db.all("SELECT id FROM published_posts ORDER BY published_at DESC LIMIT 60")
      : this.db.all(
          "SELECT id FROM published_posts WHERE next_analytics_sync_at IS NOT NULL AND next_analytics_sync_at <= ? LIMIT 30",
          now,
        );
    let synced = 0;
    let errors = 0;
    for (const r of rows) {
      try {
        await this.syncPostMetrics(String(r.id));
        synced += 1;
      } catch {
        errors += 1;
      }
    }
    return { synced, errors };
  }

  getOverview(opts?: {
    rangeDays?: number;
    platform?: SocialPlatform;
    accountId?: string;
    projectId?: string;
  }): AnalyticsOverviewResponse {
    const rangeDays = Math.min(365, Math.max(1, opts?.rangeDays ?? 30));
    const cutoffIso = new Date(Date.now() - rangeDays * 86400_000).toISOString();

    const clauses: string[] = ["published_at >= ?"];
    const params: Array<string | number> = [cutoffIso];
    if (opts?.platform) {
      clauses.push("platform = ?");
      params.push(opts.platform);
    }
    if (opts?.accountId) {
      clauses.push("account_id = ?");
      params.push(opts.accountId);
    }
    if (opts?.projectId) {
      clauses.push("project_id = ?");
      params.push(opts.projectId);
    }
    const where = `WHERE ${clauses.join(" AND ")}`;

    const posts = this.db
      .all(`SELECT * FROM published_posts ${where} ORDER BY published_at DESC`, ...params)
      .map(rowToPublishedPost);

    let views = 0;
    let watchTimeSec = 0;
    let likes = 0;
    let shares = 0;
    let comments = 0;
    let followersGained = 0;
    let ctrSum = 0;
    let engSum = 0;
    let retSum = 0;

    const byDay = new Map<string, { views: number; watchTimeSec: number; engagements: number; followersGained: number }>();
    const byPlatformMap = new Map<
      SocialPlatform,
      { posts: number; views: number; watchTimeSec: number; ctrSum: number; engSum: number; retSum: number; followersGained: number }
    >();

    for (const p of posts) {
      views += p.latestViews;
      watchTimeSec += p.latestWatchTimeSec;
      likes += p.latestLikes;
      shares += p.latestShares;
      comments += p.latestComments;
      followersGained += p.latestFollowersGained;
      ctrSum += p.latestCtr;
      engSum += p.latestEngagementRate;
      retSum += p.latestRetentionRate;

      const dayKey = p.publishedAt.slice(0, 10);
      const dayCur = byDay.get(dayKey) ?? { views: 0, watchTimeSec: 0, engagements: 0, followersGained: 0 };
      dayCur.views += p.latestViews;
      dayCur.watchTimeSec += p.latestWatchTimeSec;
      dayCur.engagements += p.latestLikes + p.latestComments + p.latestShares;
      dayCur.followersGained += p.latestFollowersGained;
      byDay.set(dayKey, dayCur);

      const pCur = byPlatformMap.get(p.platform) ?? {
        posts: 0,
        views: 0,
        watchTimeSec: 0,
        ctrSum: 0,
        engSum: 0,
        retSum: 0,
        followersGained: 0,
      };
      pCur.posts += 1;
      pCur.views += p.latestViews;
      pCur.watchTimeSec += p.latestWatchTimeSec;
      pCur.ctrSum += p.latestCtr;
      pCur.engSum += p.latestEngagementRate;
      pCur.retSum += p.latestRetentionRate;
      pCur.followersGained += p.latestFollowersGained;
      byPlatformMap.set(p.platform, pCur);
    }

    const n = Math.max(1, posts.length);
    const trendSeries = [...byDay.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, d]) => ({
        date,
        views: d.views,
        watchTimeSec: Number(d.watchTimeSec.toFixed(1)),
        engagements: d.engagements,
        followersGained: d.followersGained,
      }));

    const byPlatform = [...byPlatformMap.entries()]
      .map(([platform, p]) => ({
        platform,
        label: PLATFORM_CAPABILITIES[platform].label,
        posts: p.posts,
        views: p.views,
        watchTimeSec: Number(p.watchTimeSec.toFixed(1)),
        avgCtr: Number((p.ctrSum / p.posts).toFixed(2)),
        avgEngagementRate: Number((p.engSum / p.posts).toFixed(2)),
        avgRetentionRate: Number((p.retSum / p.posts).toFixed(2)),
        followersGained: p.followersGained,
      }))
      .sort((a, b) => b.views - a.views);

    const topVideos = [...posts]
      .sort((a, b) => b.latestViews - a.latestViews)
      .slice(0, 15)
      .map((p) => ({
        publishedPostId: p.id,
        projectId: p.projectId,
        platform: p.platform,
        title: p.title,
        externalUrl: p.externalUrl,
        publishedAt: p.publishedAt,
        views: p.latestViews,
        likes: p.latestLikes,
        comments: p.latestComments,
        shares: p.latestShares,
        ctr: p.latestCtr,
        engagementRate: p.latestEngagementRate,
        retentionRate: p.latestRetentionRate,
        followersGained: p.latestFollowersGained,
      }));

    return {
      rangeDays,
      totals: {
        publishedCount: posts.length,
        views,
        watchTimeSec: Number(watchTimeSec.toFixed(1)),
        likes,
        shares,
        comments,
        followersGained,
        avgCtr: posts.length ? Number((ctrSum / n).toFixed(2)) : 0,
        avgEngagementRate: posts.length ? Number((engSum / n).toFixed(2)) : 0,
        avgRetentionRate: posts.length ? Number((retSum / n).toFixed(2)) : 0,
      },
      trendSeries,
      byPlatform,
      topVideos,
    };
  }

  exportCsvReport(opts?: { rangeDays?: number; platform?: SocialPlatform }): string {
    const rangeDays = Math.min(365, Math.max(1, opts?.rangeDays ?? 30));
    const cutoffIso = new Date(Date.now() - rangeDays * 86400_000).toISOString();
    const clauses: string[] = ["published_at >= ?"];
    const params: Array<string | number> = [cutoffIso];
    if (opts?.platform) {
      clauses.push("platform = ?");
      params.push(opts.platform);
    }
    const allPosts = this.db
      .all(`SELECT * FROM published_posts WHERE ${clauses.join(" AND ")} ORDER BY latest_views DESC, published_at DESC`, ...params)
      .map(rowToPublishedPost);

    const header = [
      "published_post_id",
      "project_id",
      "platform",
      "title",
      "published_at",
      "views",
      "likes",
      "comments",
      "shares",
      "ctr_pct",
      "engagement_rate_pct",
      "retention_rate_pct",
      "followers_gained",
      "external_url",
    ].join(",");
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = allPosts.map((v) =>
      [
        esc(v.id),
        esc(v.projectId),
        esc(v.platform),
        esc(v.title),
        esc(v.publishedAt),
        v.latestViews,
        v.latestLikes,
        v.latestComments,
        v.latestShares,
        v.latestCtr,
        v.latestEngagementRate,
        v.latestRetentionRate,
        v.latestFollowersGained,
        esc(v.externalUrl),
      ].join(","),
    );
    return [header, ...rows].join("\n") + "\n";
  }
}
