import fs from "node:fs/promises";
import path from "node:path";
import type { SQLRecord } from "node:sqlite";
import {
  BRIDGE_PROVIDER_CAPABILITIES,
  BridgeProviderStatus,
  ConnectedAccountPublic,
  PLATFORM_CAPABILITIES,
  PUBLISH_BRIDGE_PROVIDER_LIST,
  PublishBridgeProvider,
  SocialPlatform,
} from "@storia/schema";
import { decryptSecret, encryptSecret, redactSecrets } from "../secretVault.js";
import type { OAuthManager, StoredAccountSecrets } from "./accountsService.js";
import { AdapterError, PublishPayload, PublishResult } from "./adapters/types.js";
import { PublisherDatabase, safeJsonParse } from "./db.js";

export interface BridgeConfigInput {
  provider: PublishBridgeProvider;
  apiKey?: string;
  workspaceId?: string | null;
  organizationId?: string | null;
  userId?: string | null;
  blogId?: string | null;
}

interface StoredBridgeSecrets {
  provider: PublishBridgeProvider;
  apiKey: string;
  workspaceId: string | null;
  organizationId: string | null;
  userId: string | null;
  blogId: string | null;
}

interface DiscoveredChannel {
  platform: SocialPlatform;
  remoteNetwork: string;
  remoteAccountId: string;
  displayName: string;
  handle: string;
  avatarUrl: string | null;
  extraMeta?: Record<string, unknown>;
}

const NETWORK_TO_PLATFORM: Record<string, SocialPlatform> = {
  youtube: "youtube_shorts",
  youtube_shorts: "youtube_shorts",
  yt: "youtube_shorts",
  tiktok: "tiktok",
  instagram: "instagram_reels",
  instagram_business: "instagram_reels",
  instagram_creator: "instagram_reels",
  ig: "instagram_reels",
  facebook: "facebook_reels",
  facebook_page: "facebook_reels",
  fb: "facebook_reels",
  twitter: "x_video",
  x: "x_video",
  linkedin: "linkedin_video",
  linkedin_page: "linkedin_video",
  linkedin_profile: "linkedin_video",
  pinterest: "pinterest_video",
};

const PLATFORM_TO_PUBLER_NETWORK: Record<SocialPlatform, string> = {
  youtube_shorts: "youtube",
  tiktok: "tiktok",
  instagram_reels: "instagram",
  facebook_reels: "facebook",
  x_video: "twitter",
  linkedin_video: "linkedin",
  pinterest_video: "pinterest",
};

const PLATFORM_TO_METRICOOL_NETWORK: Record<SocialPlatform, string> = {
  youtube_shorts: "youtube",
  tiktok: "tiktok",
  instagram_reels: "instagram",
  facebook_reels: "facebook",
  x_video: "twitter",
  linkedin_video: "linkedin",
  pinterest_video: "pinterest",
};

function mapRemoteNetworkToPlatform(raw: string): SocialPlatform | null {
  const norm = raw.trim().toLowerCase().replace(/[\s-]+/g, "_");
  if (NETWORK_TO_PLATFORM[norm]) return NETWORK_TO_PLATFORM[norm]!;
  if (norm.includes("youtube")) return "youtube_shorts";
  if (norm.includes("tiktok")) return "tiktok";
  if (norm.includes("instagram") || norm.startsWith("ig_")) return "instagram_reels";
  if (norm.includes("facebook") || norm.startsWith("fb_")) return "facebook_reels";
  if (norm.includes("twitter") || norm === "x") return "x_video";
  if (norm.includes("linkedin")) return "linkedin_video";
  if (norm.includes("pinterest")) return "pinterest_video";
  return null;
}

function maskKey(raw?: string | null): string | null {
  if (!raw) return null;
  const s = raw.trim();
  if (s.length <= 8) return "••••";
  return `${s.slice(0, 4)}…${s.slice(-4)}`;
}

function buildCombinedCaption(payload: PublishPayload, maxChars: number): string {
  return [
    payload.caption || payload.description || payload.title,
    payload.cta,
    payload.hashtags.join(" "),
  ]
    .filter(Boolean)
    .join("\n\n")
    .slice(0, maxChars);
}

export class PublishBridgeService {
  private readonly fetchFn: typeof fetch;

  constructor(
    private readonly db: PublisherDatabase,
    private readonly accounts: OAuthManager,
    opts?: { fetchImpl?: typeof fetch },
  ) {
    this.fetchFn = opts?.fetchImpl ?? globalThis.fetch.bind(globalThis);
  }

  listBridgeStatuses(): BridgeProviderStatus[] {
    const rows = this.db.all("SELECT * FROM bridge_integrations");
    const byProvider = new Map<string, SQLRecord>();
    for (const r of rows) byProvider.set(String(r.provider), r);

    return PUBLISH_BRIDGE_PROVIDER_LIST.map((provider) => {
      const row = byProvider.get(provider);
      const caps = BRIDGE_PROVIDER_CAPABILITIES[provider];
      if (!row) {
        return {
          provider,
          configured: false,
          apiKeyPreview: null,
          workspaceId: null,
          organizationId: null,
          userId: null,
          blogId: null,
          status: "disconnected",
          syncedAccountsCount: 0,
          lastSyncedAt: null,
          lastError: null,
          capabilities: caps,
        };
      }
      const decrypted = decryptSecret(String(row.api_key_enc ?? ""));
      const liveSyncedCount = this.countBridgeAccounts(provider);
      return {
        provider,
        configured: Boolean(decrypted),
        apiKeyPreview: maskKey(decrypted),
        workspaceId: typeof row.workspace_id === "string" ? row.workspace_id : null,
        organizationId: typeof row.organization_id === "string" ? row.organization_id : null,
        userId: typeof row.user_id === "string" ? row.user_id : null,
        blogId: typeof row.blog_id === "string" ? row.blog_id : null,
        status:
          row.status === "error"
            ? "error"
            : decrypted
              ? "connected"
              : "disconnected",
        syncedAccountsCount: liveSyncedCount,
        lastSyncedAt: typeof row.last_synced_at === "string" ? row.last_synced_at : null,
        lastError: typeof row.last_error === "string" ? row.last_error : null,
        capabilities: caps,
      };
    });
  }

  getBridgeSecrets(provider: PublishBridgeProvider): StoredBridgeSecrets | null {
    const row = this.db.get("SELECT * FROM bridge_integrations WHERE provider = ?", provider);
    if (!row) return null;
    const apiKey = decryptSecret(String(row.api_key_enc ?? ""));
    if (!apiKey) return null;
    return {
      provider,
      apiKey,
      workspaceId: typeof row.workspace_id === "string" && row.workspace_id.trim() ? row.workspace_id.trim() : null,
      organizationId:
        typeof row.organization_id === "string" && row.organization_id.trim() ? row.organization_id.trim() : null,
      userId: typeof row.user_id === "string" && row.user_id.trim() ? row.user_id.trim() : null,
      blogId: typeof row.blog_id === "string" && row.blog_id.trim() ? row.blog_id.trim() : null,
    };
  }

  saveBridgeConfig(input: BridgeConfigInput): BridgeProviderStatus {
    const existing = this.getBridgeSecrets(input.provider);
    const cleanKey = input.apiKey?.trim() || existing?.apiKey;
    if (!cleanKey) {
      throw new Error(`API key is required for ${BRIDGE_PROVIDER_CAPABILITIES[input.provider].label}.`);
    }
    const encKey = encryptSecret(cleanKey);
    if (!encKey) {
      throw new Error("Failed to encrypt bridge API key with AES-256-GCM.");
    }

    const now = new Date().toISOString();
    const workspaceId =
      input.workspaceId !== undefined ? input.workspaceId?.trim() || null : existing?.workspaceId ?? null;
    const organizationId =
      input.organizationId !== undefined ? input.organizationId?.trim() || null : existing?.organizationId ?? null;
    const userId = input.userId !== undefined ? input.userId?.trim() || null : existing?.userId ?? null;
    const blogId = input.blogId !== undefined ? input.blogId?.trim() || null : existing?.blogId ?? null;

    this.db.run(
      `INSERT INTO bridge_integrations (
        provider, api_key_enc, workspace_id, organization_id, user_id, blog_id,
        status, last_error, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, 'connected', NULL, ?)
      ON CONFLICT(provider) DO UPDATE SET
        api_key_enc = excluded.api_key_enc,
        workspace_id = excluded.workspace_id,
        organization_id = excluded.organization_id,
        user_id = excluded.user_id,
        blog_id = excluded.blog_id,
        status = 'connected',
        last_error = NULL,
        updated_at = excluded.updated_at`,
      input.provider,
      encKey,
      workspaceId,
      organizationId,
      userId,
      blogId,
      now,
    );

    return this.listBridgeStatuses().find((b) => b.provider === input.provider)!;
  }

  disconnectBridge(
    provider: PublishBridgeProvider,
    removeSyncedAccounts = true,
  ): { deleted: boolean; removedAccounts: number } {
    let removedAccounts = 0;
    if (removeSyncedAccounts) {
      const del = this.db.run("DELETE FROM accounts WHERE account_type = ?", `bridge_${provider}`);
      removedAccounts = del.changes;
    }
    const res = this.db.run("DELETE FROM bridge_integrations WHERE provider = ?", provider);
    return { deleted: res.changes > 0, removedAccounts };
  }

  private countBridgeAccounts(provider: PublishBridgeProvider): number {
    const row = this.db.get(
      "SELECT COUNT(*) AS cnt FROM accounts WHERE account_type = ?",
      `bridge_${provider}`,
    );
    return Number(row?.cnt ?? 0);
  }

  /**
   * Connects to the configured 3rd-party social hub (Publer, Buffer GraphQL, or Metricool),
   * auto-discovers all linked social channels across YouTube, TikTok, Instagram, Facebook, X,
   * LinkedIn, and Pinterest, and imports them into Storia Studio's encrypted Accounts vault.
   */
  async syncBridgeAccounts(provider: PublishBridgeProvider): Promise<{
    bridge: BridgeProviderStatus;
    imported: ConnectedAccountPublic[];
  }> {
    const creds = this.getBridgeSecrets(provider);
    if (!creds) {
      throw new Error(`${BRIDGE_PROVIDER_CAPABILITIES[provider].label} is not configured yet.`);
    }

    const now = new Date().toISOString();
    try {
      let channels: DiscoveredChannel[] = [];
      let updatedWorkspaceId = creds.workspaceId;
      let updatedOrgId = creds.organizationId;
      let updatedUserId = creds.userId;
      let updatedBlogId = creds.blogId;

      if (provider === "publer") {
        const res = await this.discoverPublerChannels(creds);
        channels = res.channels;
        updatedWorkspaceId = res.workspaceId ?? updatedWorkspaceId;
      } else if (provider === "buffer") {
        const res = await this.discoverBufferChannels(creds);
        channels = res.channels;
        updatedOrgId = res.organizationId ?? updatedOrgId;
      } else if (provider === "metricool") {
        const res = await this.discoverMetricoolChannels(creds);
        channels = res.channels;
        updatedUserId = res.userId ?? updatedUserId;
        updatedBlogId = res.blogId ?? updatedBlogId;
      }

      const imported: ConnectedAccountPublic[] = [];
      for (const ch of channels) {
        const saved = this.accounts.upsertConnectedAccount({
          platform: ch.platform,
          externalAccountId: `${provider}:${ch.remoteAccountId}`,
          displayName: ch.displayName,
          handle: ch.handle,
          avatarUrl: ch.avatarUrl,
          accountType: `bridge_${provider}`,
          connectionMode: "oauth",
          accessToken: `bridge:${provider}:${ch.remoteAccountId}`,
          tokenExpiresAt: null,
          scopes: ["bridge:publish", `bridge:${provider}`],
          clientMeta: {
            bridgeProvider: provider,
            remoteAccountId: ch.remoteAccountId,
            remoteNetwork: ch.remoteNetwork,
            workspaceId: updatedWorkspaceId,
            organizationId: updatedOrgId,
            userId: updatedUserId,
            blogId: ch.extraMeta?.blogId ?? updatedBlogId,
            ...(ch.extraMeta ?? {}),
          },
        });
        imported.push(saved);
      }

      this.db.run(
        `UPDATE bridge_integrations
         SET workspace_id = ?, organization_id = ?, user_id = ?, blog_id = ?,
             status = 'connected', synced_accounts_count = ?, last_synced_at = ?,
             last_error = NULL, updated_at = ?
         WHERE provider = ?`,
        updatedWorkspaceId,
        updatedOrgId,
        updatedUserId,
        updatedBlogId,
        this.countBridgeAccounts(provider),
        now,
        now,
        provider,
      );

      return {
        bridge: this.listBridgeStatuses().find((b) => b.provider === provider)!,
        imported,
      };
    } catch (err) {
      const msg = redactSecrets(err instanceof Error ? err.message : String(err), [creds.apiKey]);
      this.db.run(
        "UPDATE bridge_integrations SET status = 'error', last_error = ?, updated_at = ? WHERE provider = ?",
        msg.slice(0, 350),
        now,
        provider,
      );
      throw new Error(msg);
    }
  }

  async validateBridgeAccount(secrets: StoredAccountSecrets): Promise<void> {
    const provider = secrets.bridgeProvider;
    if (!provider) return;
    const creds = this.getBridgeSecrets(provider);
    if (!creds) {
      throw new Error(`Bridge provider '${provider}' is disconnected. Reconnect it in Accounts.`);
    }
    if (provider === "publer") {
      await this.discoverPublerChannels(creds);
    } else if (provider === "buffer") {
      await this.discoverBufferChannels(creds);
    } else if (provider === "metricool") {
      await this.discoverMetricoolChannels(creds);
    }
  }

  /**
   * Publishes a rendered FFmpeg video through Publer API, Buffer GraphQL API, or Metricool API.
   */
  async publishViaBridge(opts: {
    provider: PublishBridgeProvider;
    secrets: StoredAccountSecrets;
    payload: PublishPayload;
    scheduledAt?: string | null;
    onProgress?: (pct: number, stage: string) => void;
  }): Promise<PublishResult> {
    const creds = this.getBridgeSecrets(opts.provider);
    if (!creds) {
      throw new AdapterError(
        "auth_expired",
        `${BRIDGE_PROVIDER_CAPABILITIES[opts.provider].label} is not configured. Reconnect it in Accounts.`,
      );
    }
    if (opts.provider === "publer") {
      return this.publishPubler(creds, opts.secrets, opts.payload, opts.scheduledAt ?? null, opts.onProgress);
    }
    if (opts.provider === "buffer") {
      return this.publishBuffer(creds, opts.secrets, opts.payload, opts.scheduledAt ?? null, opts.onProgress);
    }
    return this.publishMetricool(creds, opts.secrets, opts.payload, opts.scheduledAt ?? null, opts.onProgress);
  }

  // ============================================================================
  // 1. PUBLER REST API v1 (https://app.publer.com/api/v1)
  //    Direct binary MP4 upload via multipart/form-data — NO tunnel required!
  // ============================================================================

  private async discoverPublerChannels(
    creds: StoredBridgeSecrets,
  ): Promise<{ workspaceId: string | null; channels: DiscoveredChannel[] }> {
    let workspaceId = creds.workspaceId;

    if (!workspaceId) {
      const wsRes = await this.fetchFn("https://app.publer.com/api/v1/workspaces", {
        headers: {
          Authorization: `Bearer-API ${creds.apiKey}`,
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(15_000),
      });
      const wsText = await wsRes.text();
      if (wsRes.status === 401 || wsRes.status === 403) {
        throw new Error("Publer API key rejected (401/403). Verify your key in Publer › Settings › API.");
      }
      if (!wsRes.ok) {
        throw new Error(`Publer workspaces HTTP ${wsRes.status}: ${wsText.slice(0, 180)}`);
      }
      const wsJson = safeJsonParse<unknown>(wsText, []);
      const list = Array.isArray(wsJson)
        ? wsJson
        : Array.isArray((wsJson as { workspaces?: unknown[] })?.workspaces)
          ? (wsJson as { workspaces: unknown[] }).workspaces
          : [];
      const first = list[0] as { id?: string | number; _id?: string } | undefined;
      workspaceId = first?.id ? String(first.id) : first?._id ? String(first._id) : null;
      if (!workspaceId) {
        throw new Error("No Publer workspaces found. Enter your Publer Workspace ID manually.");
      }
    }

    const accRes = await this.fetchFn("https://app.publer.com/api/v1/accounts", {
      headers: {
        Authorization: `Bearer-API ${creds.apiKey}`,
        "Publer-Workspace-Id": workspaceId,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(15_000),
    });
    const accText = await accRes.text();
    if (accRes.status === 401 || accRes.status === 403) {
      throw new Error("Publer rejected Workspace ID or API key (401/403).");
    }
    if (!accRes.ok) {
      throw new Error(`Publer accounts HTTP ${accRes.status}: ${accText.slice(0, 180)}`);
    }
    const accJson = safeJsonParse<unknown>(accText, []);
    const items = Array.isArray(accJson)
      ? accJson
      : Array.isArray((accJson as { accounts?: unknown[] })?.accounts)
        ? (accJson as { accounts: unknown[] }).accounts
        : [];

    const channels: DiscoveredChannel[] = [];
    for (const raw of items as Array<Record<string, unknown>>) {
      const remoteNetwork = String(raw.provider ?? raw.type ?? raw.network ?? "");
      const platform = mapRemoteNetworkToPlatform(remoteNetwork);
      const remoteId = String(raw.id ?? raw._id ?? "").trim();
      if (!platform || !remoteId) continue;
      const name = String(raw.name ?? raw.username ?? raw.display_name ?? `${PLATFORM_CAPABILITIES[platform].label}`);
      const username = String(raw.username ?? raw.handle ?? "").trim();
      channels.push({
        platform,
        remoteNetwork: PLATFORM_TO_PUBLER_NETWORK[platform],
        remoteAccountId: remoteId,
        displayName: name,
        handle: username ? (username.startsWith("@") ? username : `@${username}`) : "",
        avatarUrl: typeof raw.picture === "string" ? raw.picture : typeof raw.avatar === "string" ? raw.avatar : null,
      });
    }

    return { workspaceId, channels };
  }

  private async publishPubler(
    creds: StoredBridgeSecrets,
    secrets: StoredAccountSecrets,
    payload: PublishPayload,
    scheduledAt: string | null,
    onProgress?: (pct: number, stage: string) => void,
  ): Promise<PublishResult> {
    const workspaceId = String(secrets.clientMeta.workspaceId ?? creds.workspaceId ?? "").trim();
    const remoteAccountId = String(
      secrets.clientMeta.remoteAccountId ?? secrets.externalAccountId.replace(/^publer:/, ""),
    ).trim();
    if (!workspaceId || !remoteAccountId) {
      throw new AdapterError("validation_failed", "Missing Publer Workspace ID or Account ID. Re-sync Publer in Accounts.");
    }
    if (!payload.videoPath) {
      throw new AdapterError("validation_failed", "Missing exported MP4 video file for Publer upload.");
    }

    onProgress?.(15, "uploading");
    const fileBuf = await fs.readFile(payload.videoPath);
    const filename = path.basename(payload.videoPath) || `${payload.projectId}.mp4`;
    const form = new FormData();
    form.append("file", new Blob([new Uint8Array(fileBuf)], { type: "video/mp4" }), filename);
    form.append("direct_upload", "true");
    form.append("in_library", "false");

    const mediaRes = await this.fetchFn("https://app.publer.com/api/v1/media", {
      method: "POST",
      headers: {
        Authorization: `Bearer-API ${creds.apiKey}`,
        "Publer-Workspace-Id": workspaceId,
      },
      body: form,
      signal: AbortSignal.timeout(180_000),
    });
    const mediaText = await mediaRes.text();
    if (mediaRes.status === 401 || mediaRes.status === 403) {
      throw new AdapterError("auth_expired", "Publer API key rejected during media upload.");
    }
    if (mediaRes.status === 429) {
      throw new AdapterError("rate_limited", "Publer API rate limit reached.", { retryAfterSec: 300 });
    }
    if (!mediaRes.ok) {
      throw new AdapterError(
        mediaRes.status >= 500 ? "transient_network" : "platform_rejected",
        `Publer media upload failed (${mediaRes.status}): ${mediaText.slice(0, 200)}`,
      );
    }
    const mediaJson = safeJsonParse<Record<string, unknown>>(mediaText, {});
    const mediaId = String(mediaJson.id ?? mediaJson._id ?? "").trim();
    if (!mediaId) {
      throw new AdapterError("platform_rejected", "Publer media upload succeeded without returning a media ID.");
    }

    onProgress?.(60, "uploading");
    const caps = PLATFORM_CAPABILITIES[secrets.platform];
    const publerNet = PLATFORM_TO_PUBLER_NETWORK[secrets.platform];
    const caption = buildCombinedCaption(payload, caps.maxCaptionChars);

    const networkEntry: Record<string, unknown> = {
      type: "video",
      text: caption,
      media: [{ id: mediaId, type: "video" }],
    };
    if (secrets.platform === "youtube_shorts") {
      networkEntry.title = payload.title.slice(0, caps.maxTitleChars);
      networkEntry.details = {
        type: "short",
        privacy: payload.visibility === "private" ? "private" : payload.visibility === "unlisted" ? "unlisted" : "public",
      };
    } else if (secrets.platform === "instagram_reels") {
      networkEntry.details = { type: "reel", feed: true };
    } else if (secrets.platform === "facebook_reels") {
      networkEntry.details = { type: "reel" };
    } else if (secrets.platform === "pinterest_video") {
      networkEntry.title = payload.title.slice(0, caps.maxTitleChars);
    }

    const isFutureSchedule = Boolean(scheduledAt && Date.parse(scheduledAt) > Date.now() + 60_000);
    const endpoint = isFutureSchedule
      ? "https://app.publer.com/api/v1/posts/schedule"
      : "https://app.publer.com/api/v1/posts/schedule/publish";

    const accountSpec: Record<string, unknown> = { id: remoteAccountId };
    if (isFutureSchedule && scheduledAt) {
      accountSpec.scheduled_at = scheduledAt;
    }

    const postRes = await this.fetchFn(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer-API ${creds.apiKey}`,
        "Publer-Workspace-Id": workspaceId,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        bulk: {
          state: isFutureSchedule ? "scheduled" : "scheduled_published",
          posts: [
            {
              networks: { [publerNet]: networkEntry },
              accounts: [accountSpec],
            },
          ],
        },
      }),
      signal: AbortSignal.timeout(30_000),
    });
    const postText = await postRes.text();
    if (postRes.status === 401 || postRes.status === 403) {
      throw new AdapterError("auth_expired", "Publer rejected post schedule request (401/403).");
    }
    if (postRes.status === 429) {
      throw new AdapterError("rate_limited", "Publer rate limit reached.", { retryAfterSec: 300 });
    }
    if (!postRes.ok) {
      throw new AdapterError(
        postRes.status >= 500 ? "transient_network" : "platform_rejected",
        `Publer publish failed (${postRes.status}): ${postText.slice(0, 220)}`,
      );
    }

    const postJson = safeJsonParse<Record<string, unknown>>(postText, {});
    const jobId = String(postJson.job_id ?? postJson.id ?? "").trim();
    let externalPostId = jobId || `publer_${mediaId}`;
    let externalUrl = `https://app.publer.com/calendar`;

    // Poll Publer async job status if job_id returned
    if (jobId) {
      onProgress?.(82, "processing");
      for (let i = 0; i < 12; i++) {
        const stRes = await this.fetchFn(
          `https://app.publer.com/api/v1/job_status/${encodeURIComponent(jobId)}`,
          {
            headers: {
              Authorization: `Bearer-API ${creds.apiKey}`,
              "Publer-Workspace-Id": workspaceId,
              Accept: "application/json",
            },
            signal: AbortSignal.timeout(12_000),
          },
        );
        if (!stRes.ok) break;
        const stJson = safeJsonParse<Record<string, unknown>>(await stRes.text(), {});
        const status = String(stJson.status ?? "").toLowerCase();
        if (status === "complete" || status === "completed") {
          const payloadObj = stJson.payload as Record<string, unknown> | undefined;
          const failures = payloadObj?.failures as Record<string, unknown> | undefined;
          if (failures && Object.keys(failures).length > 0) {
            throw new AdapterError(
              "platform_rejected",
              `Publer reported publish error: ${JSON.stringify(failures).slice(0, 220)}`,
            );
          }
          const createdPost = (Array.isArray(payloadObj?.posts) ? payloadObj.posts[0] : undefined) as
            | Record<string, unknown>
            | undefined;
          if (createdPost?.id) externalPostId = String(createdPost.id);
          if (typeof createdPost?.post_link === "string" && createdPost.post_link) {
            externalUrl = createdPost.post_link;
          } else if (typeof createdPost?.url === "string" && createdPost.url) {
            externalUrl = createdPost.url;
          }
          break;
        }
        if (status === "failed" || status === "error") {
          throw new AdapterError(
            "platform_rejected",
            `Publer job failed: ${String(stJson.error ?? stJson.message ?? "unknown")}`,
          );
        }
        await new Promise((r) => setTimeout(r, 1500));
      }
    }

    onProgress?.(98, "processing");
    return {
      externalPostId,
      externalUrl,
      publishedAt: new Date().toISOString(),
      processingState: isFutureSchedule ? "processing" : "published",
    };
  }

  // ============================================================================
  // 2. BUFFER GRAPHQL API (https://api.buffer.com)
  // ============================================================================

  private async bufferGraphql<T = Record<string, unknown>>(
    apiKey: string,
    query: string,
    variables?: Record<string, unknown>,
  ): Promise<T> {
    const res = await this.fetchFn("https://api.buffer.com", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ query, variables }),
      signal: AbortSignal.timeout(30_000),
    });
    const text = await res.text();
    if (res.status === 401 || res.status === 403) {
      throw new AdapterError("auth_expired", "Buffer API key rejected (401/403). Check your Personal API Key.");
    }
    if (res.status === 429) {
      throw new AdapterError("rate_limited", "Buffer GraphQL rate limit hit.", { retryAfterSec: 300 });
    }
    if (!res.ok) {
      throw new AdapterError(
        res.status >= 500 ? "transient_network" : "platform_rejected",
        `Buffer GraphQL HTTP ${res.status}: ${text.slice(0, 200)}`,
      );
    }
    const json = safeJsonParse<{ data?: T; errors?: Array<{ message?: string }> }>(text, {});
    if (json.errors && json.errors.length > 0) {
      const errMsg = json.errors.map((e) => e.message).filter(Boolean).join("; ");
      throw new AdapterError("platform_rejected", `Buffer API error: ${errMsg || "Unknown GraphQL error"}`);
    }
    return (json.data ?? {}) as T;
  }

  private async discoverBufferChannels(
    creds: StoredBridgeSecrets,
  ): Promise<{ organizationId: string | null; channels: DiscoveredChannel[] }> {
    let orgId = creds.organizationId;
    if (!orgId) {
      const orgData = await this.bufferGraphql<{
        account?: { organizations?: Array<{ id?: string; name?: string }> };
      }>(
        creds.apiKey,
        `query GetOrganizations { account { organizations { id name } } }`,
      );
      orgId = orgData.account?.organizations?.[0]?.id ?? null;
      if (!orgId) {
        throw new Error("No Buffer organizations found for this API key.");
      }
    }

    const chData = await this.bufferGraphql<{
      channels?: Array<{ id?: string; name?: string; displayName?: string; service?: string; avatar?: string }>;
    }>(
      creds.apiKey,
      `query GetChannels($organizationId: OrganizationId!) {
        channels(input: { organizationId: $organizationId }) {
          id
          name
          displayName
          service
          avatar
        }
      }`,
      { organizationId: orgId },
    );

    const channels: DiscoveredChannel[] = [];
    for (const ch of chData.channels ?? []) {
      const service = String(ch.service ?? "");
      const platform = mapRemoteNetworkToPlatform(service);
      const id = String(ch.id ?? "").trim();
      if (!platform || !id) continue;
      const displayName = String(ch.displayName || ch.name || PLATFORM_CAPABILITIES[platform].label);
      const handle = ch.name ? (ch.name.startsWith("@") ? ch.name : `@${ch.name}`) : "";
      channels.push({
        platform,
        remoteNetwork: service,
        remoteAccountId: id,
        displayName,
        handle,
        avatarUrl: ch.avatar ?? null,
      });
    }
    return { organizationId: orgId, channels };
  }

  private async publishBuffer(
    creds: StoredBridgeSecrets,
    secrets: StoredAccountSecrets,
    payload: PublishPayload,
    scheduledAt: string | null,
    onProgress?: (pct: number, stage: string) => void,
  ): Promise<PublishResult> {
    if (!payload.publicMediaUrl) {
      throw new AdapterError(
        "validation_failed",
        "Buffer GraphQL requires a public HTTPS video URL to ingest your MP4. Start Storia Cloudflare Tunnel in Settings › Remote Connection (or use Publer / native YouTube & TikTok for direct binary upload).",
        { code: "PUBLIC_MEDIA_URL_REQUIRED" },
      );
    }

    const channelId = String(
      secrets.clientMeta.remoteAccountId ?? secrets.externalAccountId.replace(/^buffer:/, ""),
    ).trim();
    if (!channelId) {
      throw new AdapterError("validation_failed", "Missing Buffer Channel ID. Re-sync Buffer in Accounts.");
    }

    onProgress?.(45, "uploading");
    const caps = PLATFORM_CAPABILITIES[secrets.platform];
    const text = buildCombinedCaption(payload, caps.maxCaptionChars);
    const isFutureSchedule = Boolean(scheduledAt && Date.parse(scheduledAt) > Date.now() + 60_000);

    const input: Record<string, unknown> = {
      channelId,
      text,
      schedulingType: "automatic",
      mode: isFutureSchedule ? "customScheduled" : "shareNow",
      ...(isFutureSchedule && scheduledAt ? { dueAt: scheduledAt } : {}),
      assets: [
        {
          video: {
            url: payload.publicMediaUrl,
            metadata: {
              thumbnailOffset: 1000,
            },
          },
        },
      ],
    };

    const data = await this.bufferGraphql<{
      createPost?: {
        post?: { id?: string; status?: string; dueAt?: string };
        message?: string;
      };
    }>(
      creds.apiKey,
      `mutation CreateVideoPost($input: CreatePostInput!) {
        createPost(input: $input) {
          ... on PostActionSuccess {
            post { id status dueAt }
          }
          ... on MutationError {
            message
          }
          ... on UserError {
            message
          }
        }
      }`,
      { input },
    );

    const created = data.createPost;
    if (created?.message && !created.post?.id) {
      throw new AdapterError("platform_rejected", `Buffer createPost rejected: ${created.message}`);
    }
    const postId = created?.post?.id;
    if (!postId) {
      throw new AdapterError("platform_rejected", "Buffer did not return a post ID.");
    }

    onProgress?.(95, "processing");
    return {
      externalPostId: postId,
      externalUrl: `https://publish.buffer.com/channels/${encodeURIComponent(channelId)}`,
      publishedAt: new Date().toISOString(),
      processingState: isFutureSchedule ? "processing" : "published",
    };
  }

  // ============================================================================
  // 3. METRICOOL REST API (https://app.metricool.com/api)
  // ============================================================================

  private async discoverMetricoolChannels(
    creds: StoredBridgeSecrets,
  ): Promise<{ userId: string | null; blogId: string | null; channels: DiscoveredChannel[] }> {
    const qs = creds.userId ? `?userId=${encodeURIComponent(creds.userId)}` : "";
    const res = await this.fetchFn(`https://app.metricool.com/api/admin/simpleProfiles${qs}`, {
      headers: {
        "X-Mc-Auth": creds.apiKey,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(15_000),
    });
    const text = await res.text();
    if (res.status === 401 || res.status === 403) {
      throw new Error("Metricool API token rejected (401/403). Verify X-Mc-Auth token and userId in Metricool › Settings › API.");
    }
    if (!res.ok) {
      throw new Error(`Metricool profiles HTTP ${res.status}: ${text.slice(0, 180)}`);
    }
    const json = safeJsonParse<unknown>(text, []);
    const profiles = Array.isArray(json)
      ? (json as Array<Record<string, unknown>>)
      : Array.isArray((json as { data?: unknown[] })?.data)
        ? ((json as { data: Array<Record<string, unknown>> }).data)
        : [];

    let detectedUserId = creds.userId;
    let detectedBlogId = creds.blogId;
    const channels: DiscoveredChannel[] = [];

    const networkFieldPairs: Array<[string, SocialPlatform]> = [
      ["youtube", "youtube_shorts"],
      ["tiktok", "tiktok"],
      ["instagram", "instagram_reels"],
      ["facebook", "facebook_reels"],
      ["twitter", "x_video"],
      ["linkedinCompany", "linkedin_video"],
      ["linkedin", "linkedin_video"],
      ["pinterest", "pinterest_video"],
    ];

    for (const prof of profiles) {
      const blogId = String(prof.id ?? prof.blogId ?? "").trim();
      if (!blogId) continue;
      if (creds.blogId && blogId !== creds.blogId) continue;
      if (!detectedBlogId) detectedBlogId = blogId;
      if (!detectedUserId && prof.userId) detectedUserId = String(prof.userId);
      const brandLabel = String(prof.label ?? prof.name ?? `Brand ${blogId}`);
      const avatar = typeof prof.picture === "string" ? prof.picture : null;

      for (const [field, platform] of networkFieldPairs) {
        const val = prof[field];
        if (!val) continue;
        const handleStr = typeof val === "string" ? val.trim() : "";
        const isLinkedinCompany = field === "linkedinCompany";
        const suffix = isLinkedinCompany ? `${PLATFORM_TO_METRICOOL_NETWORK[platform]}_company` : PLATFORM_TO_METRICOOL_NETWORK[platform];
        const shortLabel = isLinkedinCompany
          ? `${PLATFORM_CAPABILITIES[platform].shortLabel} (Company)`
          : PLATFORM_CAPABILITIES[platform].shortLabel;
        channels.push({
          platform,
          remoteNetwork: PLATFORM_TO_METRICOOL_NETWORK[platform],
          remoteAccountId: `${blogId}_${suffix}`,
          displayName: `${brandLabel} · ${shortLabel}`,
          handle: handleStr ? (handleStr.startsWith("@") ? handleStr : `@${handleStr}`) : `@${brandLabel.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`,
          avatarUrl: avatar,
          extraMeta: {
            blogId,
            userId: detectedUserId,
            ...(isLinkedinCompany ? { linkedinType: "company" } : {}),
          },
        });
      }
    }

    return { userId: detectedUserId, blogId: detectedBlogId, channels };
  }

  private async publishMetricool(
    creds: StoredBridgeSecrets,
    secrets: StoredAccountSecrets,
    payload: PublishPayload,
    scheduledAt: string | null,
    onProgress?: (pct: number, stage: string) => void,
  ): Promise<PublishResult> {
    if (!payload.publicMediaUrl) {
      throw new AdapterError(
        "validation_failed",
        "Metricool API requires a public HTTPS video URL to ingest your MP4. Start Storia Cloudflare Tunnel in Settings › Remote Connection (or use Publer / native YouTube & TikTok for direct binary upload).",
        { code: "PUBLIC_MEDIA_URL_REQUIRED" },
      );
    }

    const userId = String(secrets.clientMeta.userId ?? creds.userId ?? "").trim();
    const blogId = String(secrets.clientMeta.blogId ?? creds.blogId ?? "").trim();
    if (!userId || !blogId) {
      throw new AdapterError(
        "validation_failed",
        "Missing Metricool userId or blogId. Re-configure and sync Metricool in Accounts.",
      );
    }

    onProgress?.(25, "uploading");
    // Step 1: Normalize / ingest video onto Metricool CDN
    const normUrl = `https://app.metricool.com/api/actions/normalize/image/url?url=${encodeURIComponent(payload.publicMediaUrl)}&userId=${encodeURIComponent(userId)}&blogId=${encodeURIComponent(blogId)}`;
    const normRes = await this.fetchFn(normUrl, {
      method: "GET",
      headers: { "X-Mc-Auth": creds.apiKey, Accept: "application/json, text/plain" },
      signal: AbortSignal.timeout(90_000),
    });
    let normalizedMediaUrl = payload.publicMediaUrl;
    if (normRes.ok) {
      const normRaw = (await normRes.text()).trim();
      const maybeJson = safeJsonParse<Record<string, unknown> | null>(normRaw, null);
      if (typeof maybeJson?.url === "string" && maybeJson.url.startsWith("http")) {
        normalizedMediaUrl = maybeJson.url;
      } else if (normRaw.startsWith("http")) {
        normalizedMediaUrl = normRaw.replace(/^"|"$/g, "");
      }
    }

    onProgress?.(65, "uploading");
    const caps = PLATFORM_CAPABILITIES[secrets.platform];
    const network = PLATFORM_TO_METRICOOL_NETWORK[secrets.platform];
    const text = buildCombinedCaption(payload, caps.maxCaptionChars);
    const pubDate = scheduledAt && Date.parse(scheduledAt) > Date.now()
      ? new Date(scheduledAt)
      : new Date(Date.now() + 60_000);
    const isoLocal = pubDate.toISOString().slice(0, 19);

    const body: Record<string, unknown> = {
      publicationDate: {
        dateTime: isoLocal,
        timezone: "UTC",
      },
      text,
      providers: [{ network }],
      media: [normalizedMediaUrl],
      saveExternalMediaFiles: true,
      autoPublish: true,
    };

    if (secrets.platform === "instagram_reels") {
      body.instagramData = { type: "REEL", showReelOnFeed: true };
    } else if (secrets.platform === "facebook_reels") {
      body.facebookData = { type: "REEL" };
    } else if (secrets.platform === "youtube_shorts") {
      body.youtubeData = {
        type: "short",
        title: payload.title.slice(0, caps.maxTitleChars),
        privacy: payload.visibility === "private" ? "private" : payload.visibility === "unlisted" ? "unlisted" : "public",
      };
    } else if (secrets.platform === "tiktok") {
      body.tiktokData = {
        privacyOption: payload.visibility === "public" ? "PUBLIC_TO_EVERYONE" : "SELF_ONLY",
      };
    } else if (secrets.platform === "pinterest_video") {
      body.pinterestData = { title: payload.title.slice(0, caps.maxTitleChars) };
    }

    const postRes = await this.fetchFn(
      `https://app.metricool.com/api/v2/scheduler/posts?userId=${encodeURIComponent(userId)}&blogId=${encodeURIComponent(blogId)}`,
      {
        method: "POST",
        headers: {
          "X-Mc-Auth": creds.apiKey,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(30_000),
      },
    );
    const postText = await postRes.text();
    if (postRes.status === 401 || postRes.status === 403) {
      throw new AdapterError("auth_expired", "Metricool API token rejected (401/403).");
    }
    if (postRes.status === 429) {
      throw new AdapterError("rate_limited", "Metricool API rate limit hit.", { retryAfterSec: 300 });
    }
    if (!postRes.ok) {
      throw new AdapterError(
        postRes.status >= 500 ? "transient_network" : "platform_rejected",
        `Metricool schedule/publish failed (${postRes.status}): ${postText.slice(0, 220)}`,
      );
    }

    const postJson = safeJsonParse<Record<string, unknown>>(postText, {});
    const dataObj = (postJson.data as Record<string, unknown> | undefined) ?? postJson;
    const postId = String(dataObj.id ?? dataObj.postId ?? `metricool_${Date.now().toString(36)}`);

    onProgress?.(95, "processing");
    return {
      externalPostId: postId,
      externalUrl: `https://app.metricool.com/evolution/planning?blogId=${encodeURIComponent(blogId)}`,
      publishedAt: new Date().toISOString(),
      processingState: "processing",
    };
  }
}
