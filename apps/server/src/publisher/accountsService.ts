import crypto from "node:crypto";
import type { SQLRecord } from "node:sqlite";
import {
  AccountStatus,
  ConnectedAccountPublic,
  PLATFORM_CAPABILITIES,
  PublishBridgeProvider,
  SocialPlatform,
} from "@storia/schema";
import { decryptSecret, encryptSecret, redactSecrets } from "../secretVault.js";
import { PublisherDatabase, safeJsonParse } from "./db.js";
import type { PublishProvider } from "./adapters/registry.js";

export interface OAuthPendingSession {
  state: string;
  platform: SocialPlatform;
  codeVerifier: string;
  redirectUri: string;
  createdAtMs: number;
  expiresAtMs: number;
}

export interface StoredAccountSecrets {
  id: string;
  platform: SocialPlatform;
  externalAccountId: string;
  displayName: string;
  handle: string;
  connectionMode: "oauth" | "sandbox";
  bridgeProvider: PublishBridgeProvider | null;
  status: AccountStatus;
  accessToken: string;
  refreshToken: string | null;
  tokenExpiresAt: string | null;
  clientMeta: Record<string, unknown>;
  dailyPostLimit: number;
  dailyPostsUsed: number;
  quotaResetAt: string | null;
}

function extractBridgeProviderFromAccountType(accountType: unknown): PublishBridgeProvider | null {
  const s = String(accountType ?? "");
  if (s === "bridge_publer") return "publer";
  if (s === "bridge_buffer") return "buffer";
  if (s === "bridge_metricool") return "metricool";
  return null;
}

const ENV_CLIENT_IDS: Record<SocialPlatform, { id: string; secret: string }> = {
  youtube_shorts: { id: "STORIA_YOUTUBE_CLIENT_ID", secret: "STORIA_YOUTUBE_CLIENT_SECRET" },
  tiktok: { id: "STORIA_TIKTOK_CLIENT_ID", secret: "STORIA_TIKTOK_CLIENT_SECRET" },
  instagram_reels: { id: "STORIA_META_CLIENT_ID", secret: "STORIA_META_CLIENT_SECRET" },
  facebook_reels: { id: "STORIA_META_CLIENT_ID", secret: "STORIA_META_CLIENT_SECRET" },
  x_video: { id: "STORIA_X_CLIENT_ID", secret: "STORIA_X_CLIENT_SECRET" },
  linkedin_video: { id: "STORIA_LINKEDIN_CLIENT_ID", secret: "STORIA_LINKEDIN_CLIENT_SECRET" },
  pinterest_video: { id: "STORIA_PINTEREST_CLIENT_ID", secret: "STORIA_PINTEREST_CLIENT_SECRET" },
};

function computeNextMidnightUtc(): string {
  const now = new Date();
  const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0));
  return next.toISOString();
}

function sha256Base64Url(input: string): string {
  return crypto.createHash("sha256").update(input).digest("base64url");
}

function deriveEffectiveStatus(rowStatus: AccountStatus, expiresAt: string | null): AccountStatus {
  if (rowStatus === "revoked" || rowStatus === "error") return rowStatus;
  if (!expiresAt) return "connected";
  const expMs = Date.parse(expiresAt);
  if (!Number.isFinite(expMs)) return rowStatus;
  const now = Date.now();
  if (expMs <= now) return "expired";
  if (expMs - now <= 48 * 60 * 60 * 1000) return "expiring_soon";
  return "connected";
}

function rowToPublicAccount(row: SQLRecord): ConnectedAccountPublic {
  const platform = String(row.platform) as SocialPlatform;
  const caps = PLATFORM_CAPABILITIES[platform];
  const tokenExpiresAt = typeof row.token_expires_at === "string" ? row.token_expires_at : null;
  const rawStatus = String(row.status) as AccountStatus;
  return {
    id: String(row.id),
    platform,
    externalAccountId: String(row.external_account_id),
    displayName: String(row.display_name),
    handle: String(row.handle ?? ""),
    avatarUrl: typeof row.avatar_url === "string" ? row.avatar_url : null,
    accountType: String(row.account_type ?? "creator"),
    connectionMode: row.connection_mode === "sandbox" ? "sandbox" : "oauth",
    bridgeProvider: extractBridgeProviderFromAccountType(row.account_type),
    status: deriveEffectiveStatus(rawStatus, tokenExpiresAt),
    scopes: safeJsonParse<string[]>(row.scopes_json, caps.defaultScopes),
    tokenExpiresAt,
    lastValidatedAt: typeof row.last_validated_at === "string" ? row.last_validated_at : null,
    lastPublishedAt: typeof row.last_published_at === "string" ? row.last_published_at : null,
    dailyPostLimit: Number(row.daily_post_limit ?? caps.dailyPostLimitDefault),
    dailyPostsUsed: Number(row.daily_posts_used ?? 0),
    quotaResetAt: typeof row.quota_reset_at === "string" ? row.quota_reset_at : null,
    capabilities: caps,
    lastError: typeof row.last_error === "string" ? row.last_error : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export class OAuthManager {
  private readonly pendingSessions = new Map<string, OAuthPendingSession>();
  private readonly refreshLocks = new Map<string, Promise<string>>();
  private bridgeValidator: ((secrets: StoredAccountSecrets) => Promise<void>) | null = null;

  constructor(
    private readonly db: PublisherDatabase,
    private readonly provider: PublishProvider,
  ) {}

  setBridgeValidator(fn: (secrets: StoredAccountSecrets) => Promise<void>): void {
    this.bridgeValidator = fn;
  }

  saveOAuthAppConfig(opts: {
    platform: SocialPlatform;
    clientId: string;
    clientSecret?: string;
    extraConfig?: Record<string, unknown>;
  }): { platform: SocialPlatform; configured: boolean; clientIdPreview: string } {
    const cleanId = opts.clientId.trim();
    if (!cleanId) throw new Error("clientId is required");
    const encSecret = opts.clientSecret?.trim() ? encryptSecret(opts.clientSecret.trim()) : null;
    const encExtra = opts.extraConfig ? encryptSecret(JSON.stringify(opts.extraConfig)) : null;
    const now = new Date().toISOString();
    this.db.run(
      `INSERT INTO oauth_app_configs(platform, client_id, client_secret_enc, extra_config_enc, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(platform) DO UPDATE SET
         client_id = excluded.client_id,
         client_secret_enc = COALESCE(excluded.client_secret_enc, oauth_app_configs.client_secret_enc),
         extra_config_enc = COALESCE(excluded.extra_config_enc, oauth_app_configs.extra_config_enc),
         updated_at = excluded.updated_at`,
      opts.platform,
      cleanId,
      encSecret ?? null,
      encExtra ?? null,
      now,
    );
    return {
      platform: opts.platform,
      configured: true,
      clientIdPreview: cleanId.length > 10 ? `${cleanId.slice(0, 6)}...${cleanId.slice(-4)}` : cleanId,
    };
  }

  getOAuthAppStatus(): Record<SocialPlatform, { configured: boolean; hasClientSecret: boolean }> {
    const out = {} as Record<SocialPlatform, { configured: boolean; hasClientSecret: boolean }>;
    for (const platform of Object.keys(PLATFORM_CAPABILITIES) as SocialPlatform[]) {
      const creds = this.resolveOAuthClientCreds(platform);
      out[platform] = {
        configured: Boolean(creds?.clientId),
        hasClientSecret: Boolean(creds?.clientSecret),
      };
    }
    return out;
  }

  private resolveOAuthClientCreds(
    platform: SocialPlatform,
  ): { clientId: string; clientSecret?: string } | null {
    const row = this.db.get(
      "SELECT client_id, client_secret_enc FROM oauth_app_configs WHERE platform = ?",
      platform,
    );
    if (row && typeof row.client_id === "string" && row.client_id.trim()) {
      return {
        clientId: row.client_id.trim(),
        clientSecret: decryptSecret(typeof row.client_secret_enc === "string" ? row.client_secret_enc : undefined),
      };
    }
    const envKeys = ENV_CLIENT_IDS[platform];
    const envId = process.env[envKeys.id]?.trim();
    if (envId) {
      return {
        clientId: envId,
        clientSecret: process.env[envKeys.secret]?.trim() || undefined,
      };
    }
    return null;
  }

  listAccounts(platform?: SocialPlatform): ConnectedAccountPublic[] {
    this.resetExpiredDailyQuotas();
    const rows = platform
      ? this.db.all("SELECT * FROM accounts WHERE platform = ? ORDER BY created_at DESC", platform)
      : this.db.all("SELECT * FROM accounts ORDER BY platform ASC, created_at DESC");
    return rows.map(rowToPublicAccount);
  }

  getAccountPublic(accountId: string): ConnectedAccountPublic | null {
    this.resetExpiredDailyQuotas();
    const row = this.db.get("SELECT * FROM accounts WHERE id = ?", accountId);
    return row ? rowToPublicAccount(row) : null;
  }

  getAccountSecrets(accountId: string): StoredAccountSecrets | null {
    this.resetExpiredDailyQuotas();
    const row = this.db.get("SELECT * FROM accounts WHERE id = ?", accountId);
    if (!row) return null;
    const accessToken = decryptSecret(String(row.access_token_enc ?? ""));
    if (!accessToken) return null;
    const refreshToken =
      typeof row.refresh_token_enc === "string"
        ? decryptSecret(row.refresh_token_enc) ?? null
        : null;
    const clientMetaRaw =
      typeof row.client_meta_enc === "string"
        ? decryptSecret(row.client_meta_enc)
        : undefined;
    return {
      id: String(row.id),
      platform: String(row.platform) as SocialPlatform,
      externalAccountId: String(row.external_account_id),
      displayName: String(row.display_name),
      handle: String(row.handle ?? ""),
      connectionMode: row.connection_mode === "sandbox" ? "sandbox" : "oauth",
      bridgeProvider: extractBridgeProviderFromAccountType(row.account_type),
      status: deriveEffectiveStatus(
        String(row.status) as AccountStatus,
        typeof row.token_expires_at === "string" ? row.token_expires_at : null,
      ),
      accessToken,
      refreshToken,
      tokenExpiresAt: typeof row.token_expires_at === "string" ? row.token_expires_at : null,
      clientMeta: safeJsonParse<Record<string, unknown>>(clientMetaRaw, {}),
      dailyPostLimit: Number(row.daily_post_limit ?? 10),
      dailyPostsUsed: Number(row.daily_posts_used ?? 0),
      quotaResetAt: typeof row.quota_reset_at === "string" ? row.quota_reset_at : null,
    };
  }

  /**
   * Starts an OAuth 2.0 + PKCE (S256) authorization flow for the requested platform.
   * If OAuth app credentials are not yet configured locally, returns `oauthAppConfigured: false`
   * along with the exact redirect URI so the creator can either configure their OAuth client
   * or connect a local creator/sandbox profile immediately.
   */
  beginOAuthConnect(opts: {
    platform: SocialPlatform;
    redirectUri: string;
  }): {
    platform: SocialPlatform;
    oauthAppConfigured: boolean;
    authUrl: string | null;
    state: string;
    redirectUri: string;
    scopes: string[];
  } {
    const caps = PLATFORM_CAPABILITIES[opts.platform];
    const creds = this.resolveOAuthClientCreds(opts.platform);
    const state = `stpub_${crypto.randomBytes(18).toString("base64url")}`;
    const codeVerifier = crypto.randomBytes(32).toString("base64url");
    const codeChallenge = sha256Base64Url(codeVerifier);

    // Prune expired pending sessions
    const now = Date.now();
    for (const [k, s] of this.pendingSessions.entries()) {
      if (s.expiresAtMs <= now) this.pendingSessions.delete(k);
    }

    this.pendingSessions.set(state, {
      state,
      platform: opts.platform,
      codeVerifier,
      redirectUri: opts.redirectUri,
      createdAtMs: now,
      expiresAtMs: now + 15 * 60 * 1000,
    });

    if (!creds) {
      return {
        platform: opts.platform,
        oauthAppConfigured: false,
        authUrl: null,
        state,
        redirectUri: opts.redirectUri,
        scopes: caps.defaultScopes,
      };
    }

    const url = new URL(caps.oauthAuthorizeUrl);
    if (opts.platform === "tiktok") {
      url.searchParams.set("client_key", creds.clientId);
      url.searchParams.set("scope", caps.defaultScopes.join(","));
    } else {
      url.searchParams.set("client_id", creds.clientId);
      url.searchParams.set("scope", caps.defaultScopes.join(" "));
    }
    url.searchParams.set("redirect_uri", opts.redirectUri);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("state", state);
    url.searchParams.set("code_challenge", codeChallenge);
    url.searchParams.set("code_challenge_method", "S256");
    if (opts.platform === "youtube_shorts") {
      url.searchParams.set("access_type", "offline");
      url.searchParams.set("prompt", "consent");
    }

    return {
      platform: opts.platform,
      oauthAppConfigured: true,
      authUrl: url.toString(),
      state,
      redirectUri: opts.redirectUri,
      scopes: caps.defaultScopes,
    };
  }

  /**
   * Completes an OAuth 2.0 callback, exchanges the authorization code for tokens,
   * encrypts tokens via AES-256-GCM, and saves the connected account(s).
   */
  async completeOAuthCallback(opts: {
    code: string;
    state: string;
  }): Promise<ConnectedAccountPublic> {
    const pending = this.pendingSessions.get(opts.state);
    if (!pending || pending.expiresAtMs <= Date.now()) {
      this.pendingSessions.delete(opts.state);
      throw new Error("OAuth state expired or invalid. Restart the connection from Accounts.");
    }
    this.pendingSessions.delete(opts.state);

    const caps = PLATFORM_CAPABILITIES[pending.platform];
    const creds = this.resolveOAuthClientCreds(pending.platform);
    if (!creds) {
      throw new Error(`Missing OAuth client credentials for ${pending.platform}`);
    }

    const body = new URLSearchParams();
    body.set("grant_type", "authorization_code");
    body.set("code", opts.code);
    body.set("redirect_uri", pending.redirectUri);
    body.set("code_verifier", pending.codeVerifier);
    if (pending.platform === "tiktok") {
      body.set("client_key", creds.clientId);
      if (creds.clientSecret) body.set("client_secret", creds.clientSecret);
    } else {
      body.set("client_id", creds.clientId);
      if (creds.clientSecret) body.set("client_secret", creds.clientSecret);
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    };
    if ((pending.platform === "x_video" || pending.platform === "pinterest_video") && creds.clientSecret) {
      headers.Authorization = `Basic ${Buffer.from(`${creds.clientId}:${creds.clientSecret}`).toString("base64")}`;
    }

    const res = await fetch(caps.oauthTokenUrl, {
      method: "POST",
      headers,
      body: body.toString(),
      signal: AbortSignal.timeout(20_000),
    });
    const rawText = await res.text();
    if (!res.ok) {
      throw new Error(
        `OAuth token exchange failed (${res.status}): ${redactSecrets(rawText.slice(0, 200), [creds.clientSecret])}`,
      );
    }

    const tokenJson = safeJsonParse<Record<string, unknown>>(rawText, {});
    let accessToken = String(tokenJson.access_token ?? "").trim();
    const refreshToken = typeof tokenJson.refresh_token === "string" ? tokenJson.refresh_token.trim() : undefined;
    if (!accessToken) {
      throw new Error("OAuth provider did not return an access_token.");
    }
    let expiresInSec = Number(tokenJson.expires_in ?? 3600);

    // Multi-channel / Page / IG Business discovery for YouTube & Meta
    if (pending.platform === "youtube_shorts") {
      const chRes = await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(15_000),
      }).catch(() => null);
      if (chRes?.ok) {
        const chData = (await chRes.json()) as {
          items?: Array<{ id?: string; snippet?: { title?: string; customUrl?: string; thumbnails?: { default?: { url?: string } } } }>;
        };
        const items = chData.items ?? [];
        if (items.length > 0) {
          const expiresAt = new Date(Date.now() + Math.max(60, expiresInSec) * 1000).toISOString();
          let firstSaved: ConnectedAccountPublic | null = null;
          for (const ch of items) {
            if (!ch.id) continue;
            const saved = this.upsertConnectedAccount({
              platform: "youtube_shorts",
              externalAccountId: ch.id,
              displayName: ch.snippet?.title ?? "YouTube Channel",
              handle: ch.snippet?.customUrl ?? "",
              avatarUrl: ch.snippet?.thumbnails?.default?.url ?? null,
              accountType: "channel",
              connectionMode: "oauth",
              accessToken,
              refreshToken,
              tokenExpiresAt: expiresAt,
              scopes: caps.defaultScopes,
            });
            if (!firstSaved) firstSaved = saved;
          }
          if (firstSaved) return firstSaved;
        }
      }
    }

    if ((pending.platform === "instagram_reels" || pending.platform === "facebook_reels") && creds.clientSecret) {
      // Exchange short-lived Meta user token for a 60-day long-lived token
      const llUrl = new URL("https://graph.facebook.com/v21.0/oauth/access_token");
      llUrl.searchParams.set("grant_type", "fb_exchange_token");
      llUrl.searchParams.set("client_id", creds.clientId);
      llUrl.searchParams.set("client_secret", creds.clientSecret);
      llUrl.searchParams.set("fb_exchange_token", accessToken);
      const llRes = await fetch(llUrl.toString(), { signal: AbortSignal.timeout(15_000) }).catch(() => null);
      if (llRes?.ok) {
        const llJson = safeJsonParse<Record<string, unknown>>(await llRes.text(), {});
        if (typeof llJson.access_token === "string" && llJson.access_token.trim()) {
          accessToken = llJson.access_token.trim();
          expiresInSec = Number(llJson.expires_in ?? 60 * 24 * 3600);
        }
      }

      const pagesRes = await fetch(
        `https://graph.facebook.com/v21.0/me/accounts?fields=id,name,access_token,picture{url},instagram_business_account{id,username,name,profile_picture_url}&access_token=${encodeURIComponent(accessToken)}`,
        { signal: AbortSignal.timeout(15_000) },
      ).catch(() => null);
      if (pagesRes?.ok) {
        const pagesData = (await pagesRes.json()) as {
          data?: Array<{
            id?: string;
            name?: string;
            access_token?: string;
            picture?: { data?: { url?: string } };
            instagram_business_account?: { id?: string; username?: string; name?: string; profile_picture_url?: string };
          }>;
        };
        const expiresAt = new Date(Date.now() + Math.max(60, expiresInSec) * 1000).toISOString();
        let firstSaved: ConnectedAccountPublic | null = null;
        for (const page of pagesData.data ?? []) {
          if (pending.platform === "facebook_reels" && page.id) {
            const saved = this.upsertConnectedAccount({
              platform: "facebook_reels",
              externalAccountId: page.id,
              displayName: page.name ?? "Facebook Page",
              handle: "",
              avatarUrl: page.picture?.data?.url ?? null,
              accountType: "business_page",
              connectionMode: "oauth",
              accessToken: page.access_token || accessToken,
              tokenExpiresAt: expiresAt,
              scopes: caps.defaultScopes,
            });
            if (!firstSaved) firstSaved = saved;
          } else if (pending.platform === "instagram_reels" && page.instagram_business_account?.id) {
            const ig = page.instagram_business_account;
            const saved = this.upsertConnectedAccount({
              platform: "instagram_reels",
              externalAccountId: ig.id!,
              displayName: ig.name || ig.username || page.name || "Instagram Business",
              handle: ig.username ? `@${ig.username}` : "",
              avatarUrl: ig.profile_picture_url ?? null,
              accountType: "business_creator",
              connectionMode: "oauth",
              accessToken,
              tokenExpiresAt: expiresAt,
              scopes: caps.defaultScopes,
            });
            if (!firstSaved) firstSaved = saved;
          }
        }
        if (firstSaved) return firstSaved;
      }
    }

    const expiresAt = new Date(Date.now() + Math.max(60, expiresInSec) * 1000).toISOString();

    // Probe profile/channel metadata through the platform adapter
    const adapter = this.provider.get(pending.platform);
    const profile = adapter
      ? await adapter.validateSession(accessToken, "oauth").catch(() => null)
      : null;

    return this.upsertConnectedAccount({
      platform: pending.platform,
      externalAccountId:
        profile?.externalAccountId ?? `${pending.platform}_${crypto.randomBytes(6).toString("hex")}`,
      displayName: profile?.displayName ?? `${caps.label} Account`,
      handle: profile?.handle ?? "",
      avatarUrl: profile?.avatarUrl ?? null,
      accountType: profile?.accountType ?? "creator",
      connectionMode: "oauth",
      accessToken,
      refreshToken,
      tokenExpiresAt: expiresAt,
      scopes: caps.defaultScopes,
    });
  }

  /**
   * Connects an account directly with either a user-supplied OAuth token or in Local Sandbox mode
   * (supporting multiple YouTube channels, TikTok accounts, Instagram accounts, Facebook pages, etc.).
   * Tokens are ALWAYS encrypted with AES-256-GCM before hitting SQLite.
   */
  upsertConnectedAccount(input: {
    platform: SocialPlatform;
    externalAccountId?: string;
    displayName: string;
    handle?: string;
    avatarUrl?: string | null;
    accountType?: string;
    connectionMode?: "oauth" | "sandbox";
    accessToken?: string;
    refreshToken?: string;
    tokenExpiresAt?: string | null;
    scopes?: string[];
    dailyPostLimit?: number;
    clientMeta?: Record<string, unknown>;
  }): ConnectedAccountPublic {
    const caps = PLATFORM_CAPABILITIES[input.platform];
    const mode = input.connectionMode ?? (input.accessToken ? "oauth" : "sandbox");
    const cleanDisplay = input.displayName.trim() || `${caps.label} Channel`;
    const cleanHandle = (input.handle ?? "").trim() || `@${cleanDisplay.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`;
    const externalId =
      input.externalAccountId?.trim() ||
      `${input.platform}_${crypto.randomBytes(5).toString("hex")}`;

    const rawAccess =
      input.accessToken?.trim() || `storia_sandbox_${input.platform}_${crypto.randomBytes(16).toString("hex")}`;
    const rawRefresh =
      input.refreshToken?.trim() ||
      (mode === "sandbox" ? `storia_sandbox_ref_${crypto.randomBytes(16).toString("hex")}` : undefined);

    const encAccess = encryptSecret(rawAccess);
    if (!encAccess) throw new Error("Failed to encrypt access token with AES-256-GCM");
    const encRefresh = rawRefresh ? encryptSecret(rawRefresh) ?? null : null;
    const encMeta = input.clientMeta ? encryptSecret(JSON.stringify(input.clientMeta)) ?? null : null;

    const now = new Date().toISOString();
    const expiresAt =
      input.tokenExpiresAt !== undefined
        ? input.tokenExpiresAt
        : new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString();

    const existing = this.db.get(
      "SELECT id FROM accounts WHERE platform = ? AND external_account_id = ?",
      input.platform,
      externalId,
    );
    const id = existing ? String(existing.id) : `acc_${crypto.randomBytes(8).toString("hex")}`;

    this.db.run(
      `INSERT INTO accounts (
        id, platform, external_account_id, display_name, handle, avatar_url,
        account_type, connection_mode, status, scopes_json,
        access_token_enc, refresh_token_enc, client_meta_enc,
        token_expires_at, last_validated_at, daily_post_limit,
        daily_posts_used, quota_reset_at, platform_limits_json,
        last_error, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'connected', ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, NULL, ?, ?)
      ON CONFLICT(platform, external_account_id) DO UPDATE SET
        display_name = excluded.display_name,
        handle = excluded.handle,
        avatar_url = COALESCE(excluded.avatar_url, accounts.avatar_url),
        account_type = excluded.account_type,
        connection_mode = excluded.connection_mode,
        status = 'connected',
        scopes_json = excluded.scopes_json,
        access_token_enc = excluded.access_token_enc,
        refresh_token_enc = COALESCE(excluded.refresh_token_enc, accounts.refresh_token_enc),
        client_meta_enc = COALESCE(excluded.client_meta_enc, accounts.client_meta_enc),
        token_expires_at = excluded.token_expires_at,
        last_validated_at = excluded.last_validated_at,
        daily_post_limit = excluded.daily_post_limit,
        last_error = NULL,
        updated_at = excluded.updated_at`,
      id,
      input.platform,
      externalId,
      cleanDisplay,
      cleanHandle,
      input.avatarUrl ?? null,
      input.accountType ?? (input.platform === "facebook_reels" ? "business_page" : input.platform === "youtube_shorts" ? "channel" : "creator"),
      mode,
      JSON.stringify(input.scopes ?? caps.defaultScopes),
      encAccess,
      encRefresh,
      encMeta,
      expiresAt,
      now,
      input.dailyPostLimit ?? caps.dailyPostLimitDefault,
      computeNextMidnightUtc(),
      JSON.stringify({
        maxDurationSec: caps.maxDurationSec,
        maxFileSizeMb: caps.maxFileSizeMb,
        supportedAspectRatios: caps.supportedAspectRatios,
      }),
      now,
      now,
    );

    const saved = this.getAccountPublic(id);
    if (!saved) throw new Error("Account failed to persist");
    return saved;
  }

  /**
   * Returns a guaranteed-valid access token for an account, proactively refreshing
   * with a per-account mutex lock when expiring within 5 minutes.
   */
  async getValidAccessToken(accountId: string): Promise<string> {
    const secrets = this.getAccountSecrets(accountId);
    if (!secrets) {
      throw new Error(`Connected account '${accountId}' not found`);
    }
    if (secrets.status === "revoked") {
      throw new Error(`Account '${secrets.displayName}' was revoked. Reconnect it in Accounts.`);
    }

    if (secrets.bridgeProvider) {
      return secrets.accessToken;
    }

    const expMs = secrets.tokenExpiresAt ? Date.parse(secrets.tokenExpiresAt) : Infinity;
    const needsRefresh = Number.isFinite(expMs) && expMs - Date.now() <= 5 * 60 * 1000;
    if (!needsRefresh) {
      return secrets.accessToken;
    }

    const existingLock = this.refreshLocks.get(accountId);
    if (existingLock) return existingLock;

    const refreshPromise = this.performTokenRefresh(secrets).finally(() => {
      this.refreshLocks.delete(accountId);
    });
    this.refreshLocks.set(accountId, refreshPromise);
    return refreshPromise;
  }

  private async performTokenRefresh(secrets: StoredAccountSecrets): Promise<string> {
    const now = new Date().toISOString();

    if (secrets.connectionMode === "sandbox") {
      const renewedToken = `storia_sandbox_${secrets.platform}_${crypto.randomBytes(16).toString("hex")}`;
      const nextExp = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString();
      this.db.run(
        "UPDATE accounts SET access_token_enc = ?, token_expires_at = ?, status = 'connected', last_validated_at = ?, last_error = NULL, updated_at = ? WHERE id = ?",
        encryptSecret(renewedToken)!,
        nextExp,
        now,
        now,
        secrets.id,
      );
      return renewedToken;
    }

    if (!secrets.refreshToken) {
      this.db.run(
        "UPDATE accounts SET status = 'expired', last_error = ?, updated_at = ? WHERE id = ?",
        "Access token expired and no refresh token is available. Reconnect account.",
        now,
        secrets.id,
      );
      throw new Error("Access token expired and no refresh token is stored.");
    }

    const caps = PLATFORM_CAPABILITIES[secrets.platform];
    const creds = this.resolveOAuthClientCreds(secrets.platform);
    if (!creds) {
      throw new Error(`Missing OAuth client credentials to refresh ${secrets.platform} token.`);
    }

    const body = new URLSearchParams();
    body.set("grant_type", "refresh_token");
    body.set("refresh_token", secrets.refreshToken);
    if (secrets.platform === "tiktok") {
      body.set("client_key", creds.clientId);
    } else {
      body.set("client_id", creds.clientId);
    }
    if (creds.clientSecret) body.set("client_secret", creds.clientSecret);

    const headers: Record<string, string> = {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    };
    if ((secrets.platform === "x_video" || secrets.platform === "pinterest_video") && creds.clientSecret) {
      headers.Authorization = `Basic ${Buffer.from(`${creds.clientId}:${creds.clientSecret}`).toString("base64")}`;
    }

    const res = await fetch(caps.oauthTokenUrl, {
      method: "POST",
      headers,
      body: body.toString(),
      signal: AbortSignal.timeout(15_000),
    });
    const raw = await res.text();
    if (!res.ok) {
      const safeErr = redactSecrets(`Token refresh failed (${res.status}): ${raw.slice(0, 180)}`, [
        creds.clientSecret,
        secrets.refreshToken,
      ]);
      this.db.run(
        "UPDATE accounts SET status = ?, last_error = ?, updated_at = ? WHERE id = ?",
        res.status === 400 || res.status === 401 ? "revoked" : "error",
        safeErr,
        now,
        secrets.id,
      );
      throw new Error(safeErr);
    }

    const parsed = safeJsonParse<Record<string, unknown>>(raw, {});
    const nextAccess = String(parsed.access_token ?? "").trim();
    if (!nextAccess) throw new Error("Token refresh response lacked access_token");
    const nextRefresh =
      typeof parsed.refresh_token === "string" && parsed.refresh_token.trim()
        ? parsed.refresh_token.trim()
        : secrets.refreshToken;
    const expiresInSec = Number(parsed.expires_in ?? 3600);
    const nextExp = new Date(Date.now() + Math.max(60, expiresInSec) * 1000).toISOString();

    this.db.run(
      `UPDATE accounts
       SET access_token_enc = ?, refresh_token_enc = ?, token_expires_at = ?,
           status = 'connected', last_validated_at = ?, last_error = NULL, updated_at = ?
       WHERE id = ?`,
      encryptSecret(nextAccess)!,
      encryptSecret(nextRefresh)!,
      nextExp,
      now,
      now,
      secrets.id,
    );
    return nextAccess;
  }

  async validateAccount(accountId: string): Promise<ConnectedAccountPublic> {
    const secrets = this.getAccountSecrets(accountId);
    if (!secrets) throw new Error(`Account '${accountId}' not found`);
    const now = new Date().toISOString();

    try {
      if (secrets.bridgeProvider) {
        if (this.bridgeValidator) {
          await this.bridgeValidator(secrets);
        }
        this.db.run(
          "UPDATE accounts SET status = 'connected', last_validated_at = ?, last_error = NULL, updated_at = ? WHERE id = ?",
          now,
          now,
          accountId,
        );
      } else {
        const token = await this.getValidAccessToken(accountId);
        const adapter = this.provider.get(secrets.platform);
        if (adapter) {
          const check = await adapter.validateSession(token, secrets.connectionMode);
          this.db.run(
            `UPDATE accounts
             SET status = 'connected',
                 display_name = COALESCE(?, display_name),
                 handle = COALESCE(?, handle),
                 last_validated_at = ?, last_error = NULL, updated_at = ?
             WHERE id = ?`,
            check.displayName || null,
            check.handle || null,
            now,
            now,
            accountId,
          );
        } else {
          this.db.run(
            "UPDATE accounts SET status = 'connected', last_validated_at = ?, last_error = NULL, updated_at = ? WHERE id = ?",
            now,
            now,
            accountId,
          );
        }
      }
    } catch (err) {
      const msg = redactSecrets(err instanceof Error ? err.message : String(err), [
        secrets.accessToken,
        secrets.refreshToken ?? undefined,
      ]);
      this.db.run(
        "UPDATE accounts SET status = 'error', last_error = ?, last_validated_at = ?, updated_at = ? WHERE id = ?",
        msg.slice(0, 300),
        now,
        now,
        accountId,
      );
    }

    return this.getAccountPublic(accountId)!;
  }

  disconnectAccount(accountId: string): { deleted: boolean; accountId: string } {
    const res = this.db.run("DELETE FROM accounts WHERE id = ?", accountId);
    return { deleted: res.changes > 0, accountId };
  }

  recordPublishQuotaUsage(accountId: string): void {
    this.resetExpiredDailyQuotas();
    const now = new Date().toISOString();
    this.db.run(
      `UPDATE accounts
       SET daily_posts_used = daily_posts_used + 1,
           last_published_at = ?,
           updated_at = ?
       WHERE id = ?`,
      now,
      now,
      accountId,
    );
  }

  hasRemainingDailyQuota(accountId: string): { allowed: boolean; used: number; limit: number; resetAt: string | null } {
    this.resetExpiredDailyQuotas();
    const row = this.db.get(
      "SELECT daily_posts_used, daily_post_limit, quota_reset_at FROM accounts WHERE id = ?",
      accountId,
    );
    if (!row) return { allowed: false, used: 0, limit: 0, resetAt: null };
    const used = Number(row.daily_posts_used ?? 0);
    const limit = Number(row.daily_post_limit ?? 10);
    const resetAt = typeof row.quota_reset_at === "string" ? row.quota_reset_at : null;
    return { allowed: used < limit, used, limit, resetAt };
  }

  private resetExpiredDailyQuotas(): void {
    const now = new Date().toISOString();
    const nextReset = computeNextMidnightUtc();
    this.db.run(
      `UPDATE accounts
       SET daily_posts_used = 0, quota_reset_at = ?, updated_at = ?
       WHERE quota_reset_at IS NOT NULL AND quota_reset_at <= ?`,
      nextReset,
      now,
      now,
    );
  }
}
