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
import { AdapterError } from "./adapters/types.js";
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

const STANDARD_REFRESH_LEAD_MS = 15 * 60 * 1000;
const META_REFRESH_LEAD_MS = 7 * 24 * 60 * 60 * 1000;
const AUTO_REFRESH_FAILURE_COOLDOWN_MS = 2 * 60 * 1000;

const TERMINAL_OAUTH_ERROR_CODES = new Set([
  "invalid_grant",
  "refresh_token_expired",
  "access_token_invalid",
  "expired_token",
  "unauthorized_client",
  "access_denied",
  "token_revoked",
]);

function isMetaPlatform(platform: SocialPlatform): boolean {
  return platform === "instagram_reels" || platform === "facebook_reels";
}

function getRefreshLeadWindowMs(platform: SocialPlatform): number {
  return isMetaPlatform(platform) ? META_REFRESH_LEAD_MS : STANDARD_REFRESH_LEAD_MS;
}

function computeTokenExpiresAt(rawExpiresIn: unknown, fallbackSec = 3600): string {
  const parsed = typeof rawExpiresIn === "number" ? rawExpiresIn : Number(rawExpiresIn);
  const safeSec = Number.isFinite(parsed) && parsed > 0 ? Math.max(60, Math.floor(parsed)) : fallbackSec;
  return new Date(Date.now() + safeSec * 1000).toISOString();
}

function extractOAuthTokenPayload(parsed: Record<string, unknown>): {
  accessToken: string;
  refreshToken?: string;
  expiresIn?: unknown;
  refreshExpiresIn?: unknown;
  errorCode: string;
  errorDescription: string;
  metaErrorCode?: number;
  metaErrorSubcode?: number;
} {
  const nested =
    parsed.data && typeof parsed.data === "object" && !Array.isArray(parsed.data)
      ? (parsed.data as Record<string, unknown>)
      : null;
  const pick = (key: string): unknown => (parsed[key] !== undefined ? parsed[key] : nested?.[key]);

  const accessToken = typeof pick("access_token") === "string" ? String(pick("access_token")).trim() : "";
  const rawRefresh = pick("refresh_token");
  const refreshToken = typeof rawRefresh === "string" && rawRefresh.trim() ? rawRefresh.trim() : undefined;
  const expiresIn = pick("expires_in");
  const refreshExpiresIn = pick("refresh_expires_in") ?? pick("refresh_token_expires_in");

  let errorCode = "";
  let errorDescription = "";
  let metaErrorCode: number | undefined;
  let metaErrorSubcode: number | undefined;

  const rawErr = parsed.error ?? nested?.error;
  if (typeof rawErr === "string") {
    errorCode = rawErr.trim().toLowerCase();
  } else if (rawErr && typeof rawErr === "object" && !Array.isArray(rawErr)) {
    const errObj = rawErr as Record<string, unknown>;
    if (typeof errObj.code === "string") {
      // TikTok v2 wraps `{ error: { code: "ok" | "invalid_grant", message: "..." } }`
      const c = errObj.code.trim().toLowerCase();
      if (c && c !== "ok") errorCode = c;
    } else if (typeof errObj.code === "number") {
      metaErrorCode = errObj.code;
    }
    if (typeof errObj.error_subcode === "number") {
      metaErrorSubcode = errObj.error_subcode;
    }
    if (typeof errObj.type === "string" && !errorCode) {
      errorCode = errObj.type.trim().toLowerCase();
    }
    if (typeof errObj.message === "string") {
      errorDescription = errObj.message.trim();
    }
  }
  const rawDesc = pick("error_description") ?? pick("message");
  if (!errorDescription && typeof rawDesc === "string") {
    errorDescription = rawDesc.trim();
  }

  return {
    accessToken,
    refreshToken,
    expiresIn,
    refreshExpiresIn,
    errorCode,
    errorDescription,
    metaErrorCode,
    metaErrorSubcode,
  };
}

function isTerminalOAuthRevocation(info: {
  httpStatus: number;
  errorCode: string;
  errorDescription: string;
  metaErrorCode?: number;
  metaErrorSubcode?: number;
}): boolean {
  if (info.errorCode === "invalid_client" || info.errorCode === "temporarily_unavailable") {
    return false;
  }
  if (TERMINAL_OAUTH_ERROR_CODES.has(info.errorCode)) {
    return true;
  }
  if (info.metaErrorCode === 190) {
    // Meta OAuthException 190: expired (463), invalidated (467), password changed (460), app removed (458)
    const low = info.errorDescription.toLowerCase();
    return !low.includes("temporar");
  }
  const lowDesc = info.errorDescription.toLowerCase();
  if (
    (info.httpStatus === 400 || info.httpStatus === 401) &&
    (lowDesc.includes("token has been expired or revoked") ||
      lowDesc.includes("refresh token is invalid") ||
      lowDesc.includes("refresh token expired"))
  ) {
    return true;
  }
  return false;
}

function buildTokenEndpointRequest(
  platform: SocialPlatform,
  creds: { clientId: string; clientSecret?: string },
  body: URLSearchParams,
): { headers: Record<string, string>; body: string } {
  const headers: Record<string, string> = {
    "Content-Type": "application/x-www-form-urlencoded",
    Accept: "application/json",
  };
  if (platform === "tiktok") {
    body.set("client_key", creds.clientId);
    if (creds.clientSecret) body.set("client_secret", creds.clientSecret);
  } else if ((platform === "x_video" || platform === "pinterest_video") && creds.clientSecret) {
    // RFC 6749 §2.3.1: confidential clients authenticate exclusively via HTTP Basic header
    // (sending duplicate client_id/client_secret in the body can trigger invalid_request rejections).
    headers.Authorization = `Basic ${Buffer.from(`${creds.clientId}:${creds.clientSecret}`).toString("base64")}`;
  } else {
    body.set("client_id", creds.clientId);
    if (creds.clientSecret) body.set("client_secret", creds.clientSecret);
  }
  return { headers, body: body.toString() };
}

class OAuthRefreshError extends Error {
  constructor(
    readonly resultingStatus: AccountStatus,
    message: string,
  ) {
    super(message);
    this.name = "OAuthRefreshError";
  }
}

function deriveEffectiveStatus(
  rowStatus: AccountStatus,
  expiresAt: string | null,
  hasAutoRefresh = false,
): AccountStatus {
  if (rowStatus === "revoked" || rowStatus === "error") return rowStatus;
  if (!expiresAt) return "connected";
  const expMs = Date.parse(expiresAt);
  if (!Number.isFinite(expMs)) return rowStatus;
  const now = Date.now();
  if (expMs <= now) return "expired";
  // Accounts backed by a refresh token (e.g. YouTube 1h, X 2h, TikTok 24h) auto-renew before expiry,
  // so only warn `expiring_soon` within 48h when no refresh mechanism is available.
  if (!hasAutoRefresh && expMs - now <= 48 * 60 * 60 * 1000) return "expiring_soon";
  return "connected";
}

function hasStoredRefreshCapability(row: SQLRecord): boolean {
  if (row.connection_mode === "sandbox") return true;
  if (extractBridgeProviderFromAccountType(row.account_type)) return true;
  if (typeof row.refresh_token_enc === "string" && row.refresh_token_enc.trim().length > 0) return true;
  return false;
}

function rowToPublicAccount(row: SQLRecord, metaCanRefresh = false): ConnectedAccountPublic {
  const platform = String(row.platform) as SocialPlatform;
  const caps = PLATFORM_CAPABILITIES[platform];
  const tokenExpiresAt = typeof row.token_expires_at === "string" ? row.token_expires_at : null;
  const rawStatus = String(row.status) as AccountStatus;
  const autoRefreshable = hasStoredRefreshCapability(row) || (isMetaPlatform(platform) && metaCanRefresh);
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
    status: deriveEffectiveStatus(rawStatus, tokenExpiresAt, autoRefreshable),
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
  private readonly lastRefreshAttemptFailedAt = new Map<string, number>();
  private readonly fetchImpl: typeof fetch;
  private bridgeValidator: ((secrets: StoredAccountSecrets) => Promise<void>) | null = null;

  constructor(
    private readonly db: PublisherDatabase,
    private readonly provider: PublishProvider,
    fetchImpl?: typeof fetch,
  ) {
    this.fetchImpl = fetchImpl ?? ((url, init) => fetch(url, init));
  }

  clearRefreshCooldown(accountId?: string): void {
    if (accountId) {
      this.lastRefreshAttemptFailedAt.delete(accountId);
    } else {
      this.lastRefreshAttemptFailedAt.clear();
    }
  }

  clearRefreshCooldownForPlatform(platform: SocialPlatform): void {
    const rows = this.db.all("SELECT id FROM accounts WHERE platform = ?", platform);
    for (const row of rows) {
      this.lastRefreshAttemptFailedAt.delete(String(row.id));
    }
  }

  private canRefreshMetaPlatform(platform: SocialPlatform): boolean {
    if (!isMetaPlatform(platform)) return false;
    const creds = this.resolveOAuthClientCreds(platform);
    return Boolean(creds?.clientId && creds?.clientSecret);
  }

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
    this.clearRefreshCooldownForPlatform(opts.platform);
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
    return rows.map((row) =>
      rowToPublicAccount(row, this.canRefreshMetaPlatform(String(row.platform) as SocialPlatform)),
    );
  }

  getAccountPublic(accountId: string): ConnectedAccountPublic | null {
    this.resetExpiredDailyQuotas();
    const row = this.db.get("SELECT * FROM accounts WHERE id = ?", accountId);
    return row
      ? rowToPublicAccount(row, this.canRefreshMetaPlatform(String(row.platform) as SocialPlatform))
      : null;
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
        hasStoredRefreshCapability(row) || this.canRefreshMetaPlatform(String(row.platform) as SocialPlatform),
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
      url.searchParams.set("include_granted_scopes", "true");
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
    const reqInit = buildTokenEndpointRequest(pending.platform, creds, body);

    const res = await this.fetchImpl(caps.oauthTokenUrl, {
      method: "POST",
      headers: reqInit.headers,
      body: reqInit.body,
      signal: AbortSignal.timeout(20_000),
    });
    const rawText = await res.text();
    if (!res.ok) {
      throw new Error(
        `OAuth token exchange failed (${res.status}): ${redactSecrets(rawText.slice(0, 200), [creds.clientSecret])}`,
      );
    }

    const tokenJson = safeJsonParse<Record<string, unknown>>(rawText, {});
    const tokenPayload = extractOAuthTokenPayload(tokenJson);
    let accessToken = tokenPayload.accessToken;
    const refreshToken = tokenPayload.refreshToken;
    if (!accessToken) {
      const detail = tokenPayload.errorDescription || tokenPayload.errorCode;
      throw new Error(
        detail
          ? `OAuth provider rejected token exchange: ${redactSecrets(detail.slice(0, 200), [creds.clientSecret])}`
          : "OAuth provider did not return an access_token.",
      );
    }
    const baseClientMeta: Record<string, unknown> = {};
    if (tokenPayload.refreshExpiresIn !== undefined) {
      const refSec = Number(tokenPayload.refreshExpiresIn);
      if (Number.isFinite(refSec) && refSec > 0) {
        baseClientMeta.refreshTokenExpiresAt = computeTokenExpiresAt(refSec, refSec);
      }
    }
    let expiresAt = computeTokenExpiresAt(tokenPayload.expiresIn, 3600);

    // Multi-channel / Page / IG Business discovery for YouTube & Meta
    if (pending.platform === "youtube_shorts") {
      const chRes = await this.fetchImpl("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(15_000),
      }).catch(() => null);
      if (chRes?.ok) {
        const chData = (await chRes.json()) as {
          items?: Array<{ id?: string; snippet?: { title?: string; customUrl?: string; thumbnails?: { default?: { url?: string } } } }>;
        };
        const items = chData.items ?? [];
        if (items.length > 0) {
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
              clientMeta: Object.keys(baseClientMeta).length > 0 ? baseClientMeta : undefined,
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
      let metaIsLongLived = false;
      const llUrl = new URL("https://graph.facebook.com/v21.0/oauth/access_token");
      llUrl.searchParams.set("grant_type", "fb_exchange_token");
      llUrl.searchParams.set("client_id", creds.clientId);
      llUrl.searchParams.set("client_secret", creds.clientSecret);
      llUrl.searchParams.set("fb_exchange_token", accessToken);
      const llRes = await this.fetchImpl(llUrl.toString(), { signal: AbortSignal.timeout(15_000) }).catch(() => null);
      if (llRes?.ok) {
        const llJson = safeJsonParse<Record<string, unknown>>(await llRes.text(), {});
        if (typeof llJson.access_token === "string" && llJson.access_token.trim()) {
          accessToken = llJson.access_token.trim();
          expiresAt = computeTokenExpiresAt(llJson.expires_in, 60 * 24 * 3600);
          metaIsLongLived = true;
          baseClientMeta.metaTokenKind = "long_lived_user";
          baseClientMeta.metaUserTokenExpiresAt = expiresAt;
        }
      }

      const pagesRes = await this.fetchImpl(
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
        let firstSaved: ConnectedAccountPublic | null = null;
        for (const page of pagesData.data ?? []) {
          if (pending.platform === "facebook_reels" && page.id) {
            // Meta Page Access Tokens issued via a long-lived User Access Token do not expire.
            // Also persist the encrypted long-lived user token in clientMeta so Storia can renew if Meta ever invalidates the page token.
            const hasDedicatedPageToken = Boolean(page.access_token && page.access_token.trim());
            const pageExpiresAt = metaIsLongLived && hasDedicatedPageToken ? null : expiresAt;
            const pageMeta: Record<string, unknown> = {
              ...baseClientMeta,
              metaTokenKind: hasDedicatedPageToken ? "page" : "long_lived_user",
              metaUserToken: accessToken,
              metaUserTokenExpiresAt: expiresAt,
            };
            const saved = this.upsertConnectedAccount({
              platform: "facebook_reels",
              externalAccountId: page.id,
              displayName: page.name ?? "Facebook Page",
              handle: "",
              avatarUrl: page.picture?.data?.url ?? null,
              accountType: "business_page",
              connectionMode: "oauth",
              accessToken: hasDedicatedPageToken ? page.access_token!.trim() : accessToken,
              tokenExpiresAt: pageExpiresAt,
              clientMeta: pageMeta,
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
              clientMeta: { ...baseClientMeta, metaTokenKind: "long_lived_user" },
              scopes: caps.defaultScopes,
            });
            if (!firstSaved) firstSaved = saved;
          }
        }
        if (firstSaved) return firstSaved;
      }
    }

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
      clientMeta: Object.keys(baseClientMeta).length > 0 ? baseClientMeta : undefined,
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

    this.clearRefreshCooldown(id);
    const saved = this.getAccountPublic(id);
    if (!saved) throw new Error("Account failed to persist");
    return saved;
  }

  private needsProactiveRefresh(secrets: StoredAccountSecrets): boolean {
    const leadMs = getRefreshLeadWindowMs(secrets.platform);
    const now = Date.now();
    if (secrets.tokenExpiresAt) {
      const expMs = Date.parse(secrets.tokenExpiresAt);
      if (Number.isFinite(expMs) && expMs - now <= leadMs) {
        return true;
      }
    }
    if (secrets.platform === "facebook_reels" && typeof secrets.clientMeta.metaUserTokenExpiresAt === "string") {
      const userExpMs = Date.parse(secrets.clientMeta.metaUserTokenExpiresAt);
      if (Number.isFinite(userExpMs) && userExpMs > now && userExpMs - now <= META_REFRESH_LEAD_MS) {
        return true;
      }
    }
    return false;
  }

  private canAttemptTokenRefresh(secrets: StoredAccountSecrets): boolean {
    if (secrets.bridgeProvider) return false;
    if (secrets.connectionMode === "sandbox") return true;
    if (secrets.refreshToken) return true;
    if (isMetaPlatform(secrets.platform)) {
      if (this.canRefreshMetaPlatform(secrets.platform)) return true;
      if (secrets.platform === "facebook_reels") return true;
    }
    return false;
  }

  /**
   * Returns a guaranteed-valid access token for an account, proactively refreshing
   * with a per-account mutex lock before expiration (15 min for standard OAuth 2.0,
   * 7 days for Meta 60-day long-lived tokens).
   */
  async getValidAccessToken(
    accountId: string,
    opts?: { forceRefresh?: boolean; failedAccessToken?: string },
  ): Promise<string> {
    const secrets = this.getAccountSecrets(accountId);
    if (!secrets) {
      throw new Error(`Connected account '${accountId}' not found`);
    }

    if (secrets.bridgeProvider) {
      return secrets.accessToken;
    }

    const forceRefresh = Boolean(opts?.forceRefresh);
    if (secrets.status === "revoked" && !forceRefresh) {
      throw new OAuthRefreshError(
        "revoked",
        `Account '${secrets.displayName}' was revoked. Reconnect it in Accounts.`,
      );
    }

    // If a sibling concurrent caller already rotated past the rejected token, reuse the new one
    // immediately instead of double-consuming a single-use rotating refresh token (X / TikTok).
    if (
      forceRefresh &&
      opts?.failedAccessToken &&
      secrets.accessToken !== opts.failedAccessToken &&
      !this.needsProactiveRefresh(secrets)
    ) {
      return secrets.accessToken;
    }

    if (!forceRefresh && !this.needsProactiveRefresh(secrets)) {
      return secrets.accessToken;
    }

    const existingLock = this.refreshLocks.get(accountId);
    if (existingLock) return existingLock;

    const refreshPromise = this.performTokenRefresh(secrets, forceRefresh)
      .then((token) => {
        this.lastRefreshAttemptFailedAt.delete(accountId);
        return token;
      })
      .catch((err) => {
        this.lastRefreshAttemptFailedAt.set(accountId, Date.now());
        throw err;
      })
      .finally(() => {
        this.refreshLocks.delete(accountId);
      });
    this.refreshLocks.set(accountId, refreshPromise);
    return refreshPromise;
  }

  /**
   * Proactively refreshes native OAuth 2.0 accounts that are expired or approaching expiration
   * (15 min window for standard refresh-token platforms; 7 days for Meta 60-day tokens).
   * Safe to invoke from periodic background timers and `GET /api/publisher/accounts`.
   */
  async refreshExpiringAccounts(opts?: {
    platform?: SocialPlatform;
    includeError?: boolean;
    maxWaitMs?: number;
  }): Promise<{ checked: number; refreshed: number; failed: number; refreshedAccountIds: string[] }> {
    const rows = opts?.platform
      ? this.db.all(
          "SELECT id FROM accounts WHERE connection_mode = 'oauth' AND platform = ?",
          opts.platform,
        )
      : this.db.all("SELECT id FROM accounts WHERE connection_mode = 'oauth'");

    const now = Date.now();
    const targets: StoredAccountSecrets[] = [];
    for (const row of rows) {
      const id = String(row.id);
      const secrets = this.getAccountSecrets(id);
      if (!secrets || secrets.bridgeProvider) continue;
      if (secrets.status === "revoked") continue;
      if (secrets.status === "error" && !opts?.includeError) continue;
      if (!this.canAttemptTokenRefresh(secrets)) continue;
      if (!this.needsProactiveRefresh(secrets)) continue;
      const lastFail = this.lastRefreshAttemptFailedAt.get(id);
      if (lastFail && now - lastFail < AUTO_REFRESH_FAILURE_COOLDOWN_MS) continue;
      targets.push(secrets);
    }

    const summary = {
      checked: targets.length,
      refreshed: 0,
      failed: 0,
      refreshedAccountIds: [] as string[],
    };
    if (targets.length === 0) return summary;

    const work = Promise.all(
      targets.map(async (secrets) => {
        try {
          await this.getValidAccessToken(secrets.id);
          summary.refreshed += 1;
          summary.refreshedAccountIds.push(secrets.id);
        } catch {
          summary.failed += 1;
        }
      }),
    ).then(() => summary);

    if (opts?.maxWaitMs && opts.maxWaitMs > 0) {
      let timer: NodeJS.Timeout | undefined;
      try {
        return await Promise.race([
          work,
          new Promise<typeof summary>((resolve) => {
            timer = setTimeout(() => resolve({ ...summary }), opts.maxWaitMs);
            timer.unref?.();
          }),
        ]);
      } finally {
        if (timer) clearTimeout(timer);
      }
    }

    return work;
  }

  private persistRefreshFailure(
    secrets: StoredAccountSecrets,
    nextStatus: "revoked" | "expired" | "error",
    safeErr: string,
    now: string,
  ): AccountStatus {
    const expMs = secrets.tokenExpiresAt ? Date.parse(secrets.tokenExpiresAt) : Infinity;
    const accessStillValid = Number.isFinite(expMs) ? expMs > Date.now() + 30_000 : true;
    // Keep status `connected` when a transient error happens during early proactive renewal
    // while the current access token still works; always surface terminal revocation/expiry.
    const effectiveStatus: AccountStatus =
      nextStatus === "error" && accessStillValid && secrets.status === "connected"
        ? "connected"
        : nextStatus;
    this.db.run(
      "UPDATE accounts SET status = ?, last_error = ?, updated_at = ? WHERE id = ?",
      effectiveStatus,
      safeErr.slice(0, 300),
      now,
      secrets.id,
    );
    return effectiveStatus;
  }

  private async performMetaTokenRefresh(
    secrets: StoredAccountSecrets,
    forceRefresh: boolean,
    now: string,
  ): Promise<string> {
    const adapter = this.provider.get(secrets.platform);
    const storedUserToken =
      typeof secrets.clientMeta.metaUserToken === "string" && secrets.clientMeta.metaUserToken.trim()
        ? secrets.clientMeta.metaUserToken.trim()
        : null;
    const creds = this.resolveOAuthClientCreds(secrets.platform);

    // Legacy or existing Facebook Page Access Tokens generated from a long-lived User token do not expire.
    // Verify with Graph API before declaring expired so valid Page tokens are promoted to `token_expires_at = NULL`.
    if (secrets.platform === "facebook_reels" && !storedUserToken && !forceRefresh && adapter) {
      const probe = await adapter.validateSession(secrets.accessToken, "oauth").catch(() => null);
      if (probe) {
        this.db.run(
          "UPDATE accounts SET token_expires_at = NULL, status = 'connected', last_validated_at = ?, last_error = NULL, updated_at = ? WHERE id = ?",
          now,
          now,
          secrets.id,
        );
        return secrets.accessToken;
      }
    }

    const exchangeInputToken = storedUserToken || secrets.accessToken;
    if (!creds?.clientId || !creds?.clientSecret || !exchangeInputToken) {
      const msg = "Meta OAuth app secret missing; reconnect your Meta account to renew the 60-day token.";
      const st = this.persistRefreshFailure(secrets, "error", msg, now);
      throw new OAuthRefreshError(st, msg);
    }

    const llUrl = new URL("https://graph.facebook.com/v21.0/oauth/access_token");
    llUrl.searchParams.set("grant_type", "fb_exchange_token");
    llUrl.searchParams.set("client_id", creds.clientId);
    llUrl.searchParams.set("client_secret", creds.clientSecret);
    llUrl.searchParams.set("fb_exchange_token", exchangeInputToken);

    let res: Response;
    try {
      res = await this.fetchImpl(llUrl.toString(), { signal: AbortSignal.timeout(15_000) });
    } catch (err) {
      const safeErr = redactSecrets(
        `Meta token refresh network error: ${err instanceof Error ? err.message : String(err)}`,
        [creds.clientSecret, exchangeInputToken],
      );
      const st = this.persistRefreshFailure(secrets, "error", safeErr, now);
      throw new OAuthRefreshError(st, safeErr);
    }

    const raw = await res.text();
    const parsed = safeJsonParse<Record<string, unknown>>(raw, {});
    const payload = extractOAuthTokenPayload(parsed);

    if (!res.ok || !payload.accessToken) {
      const terminal = isTerminalOAuthRevocation({
        httpStatus: res.status,
        errorCode: payload.errorCode,
        errorDescription: payload.errorDescription,
        metaErrorCode: payload.metaErrorCode,
        metaErrorSubcode: payload.metaErrorSubcode,
      });
      const targetStatus: "revoked" | "expired" | "error" = terminal
        ? payload.metaErrorSubcode === 458 || payload.metaErrorSubcode === 460
          ? "revoked"
          : "expired"
        : "error";
      const safeErr = redactSecrets(
        terminal
          ? `Meta long-lived token expired or revoked (${res.status}). Reconnect your account in Accounts.`
          : `Meta token refresh failed (${res.status}): ${(payload.errorDescription || raw).slice(0, 180)}`,
        [creds.clientSecret, exchangeInputToken, secrets.accessToken],
      );
      const st = this.persistRefreshFailure(secrets, targetStatus, safeErr, now);
      throw new OAuthRefreshError(st, safeErr);
    }

    const nextUserToken = payload.accessToken;
    const nextUserExp = computeTokenExpiresAt(payload.expiresIn, 60 * 24 * 3600);
    let nextAccessToken = nextUserToken;
    let nextExpiresAt: string | null = nextUserExp;
    const nextMeta: Record<string, unknown> = {
      ...secrets.clientMeta,
      metaTokenKind: "long_lived_user",
      metaUserTokenExpiresAt: nextUserExp,
    };

    if (secrets.platform === "facebook_reels") {
      nextMeta.metaUserToken = nextUserToken;
      const pagesRes = await this.fetchImpl(
        `https://graph.facebook.com/v21.0/me/accounts?fields=id,access_token&access_token=${encodeURIComponent(nextUserToken)}`,
        { signal: AbortSignal.timeout(15_000) },
      ).catch(() => null);
      if (pagesRes?.ok) {
        const pagesData = (await pagesRes.json()) as {
          data?: Array<{ id?: string; access_token?: string }>;
        };
        const match = (pagesData.data ?? []).find((p) => p.id === secrets.externalAccountId);
        if (match?.access_token?.trim()) {
          nextAccessToken = match.access_token.trim();
          nextExpiresAt = null;
          nextMeta.metaTokenKind = "page";
        }
      } else if (secrets.clientMeta.metaTokenKind === "page" && !forceRefresh) {
        nextAccessToken = secrets.accessToken;
        nextExpiresAt = null;
        nextMeta.metaTokenKind = "page";
      }
    }

    this.db.run(
      `UPDATE accounts
       SET access_token_enc = ?, client_meta_enc = ?, token_expires_at = ?,
           status = 'connected', last_validated_at = ?, last_error = NULL, updated_at = ?
       WHERE id = ?`,
      encryptSecret(nextAccessToken)!,
      encryptSecret(JSON.stringify(nextMeta)) ?? null,
      nextExpiresAt,
      now,
      now,
      secrets.id,
    );
    return nextAccessToken;
  }

  private async performTokenRefresh(secrets: StoredAccountSecrets, forceRefresh = false): Promise<string> {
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

    if (isMetaPlatform(secrets.platform) && !secrets.refreshToken) {
      return this.performMetaTokenRefresh(secrets, forceRefresh, now);
    }

    if (!secrets.refreshToken) {
      const msg = "Access token expired and no refresh token is available. Reconnect account.";
      const st = this.persistRefreshFailure(secrets, "expired", msg, now);
      throw new OAuthRefreshError(st, msg);
    }

    const caps = PLATFORM_CAPABILITIES[secrets.platform];
    const creds = this.resolveOAuthClientCreds(secrets.platform);
    if (!creds) {
      const msg = `Missing OAuth client credentials to refresh ${secrets.platform} token.`;
      const st = this.persistRefreshFailure(secrets, "error", msg, now);
      throw new OAuthRefreshError(st, msg);
    }

    const body = new URLSearchParams();
    body.set("grant_type", "refresh_token");
    body.set("refresh_token", secrets.refreshToken);
    const reqInit = buildTokenEndpointRequest(secrets.platform, creds, body);

    let res: Response;
    try {
      res = await this.fetchImpl(caps.oauthTokenUrl, {
        method: "POST",
        headers: reqInit.headers,
        body: reqInit.body,
        signal: AbortSignal.timeout(15_000),
      });
    } catch (err) {
      const safeErr = redactSecrets(
        `Token refresh network error: ${err instanceof Error ? err.message : String(err)}`,
        [creds.clientSecret, secrets.refreshToken],
      );
      const st = this.persistRefreshFailure(secrets, "error", safeErr, now);
      throw new OAuthRefreshError(st, safeErr);
    }

    const raw = await res.text();
    const parsed = safeJsonParse<Record<string, unknown>>(raw, {});
    const payload = extractOAuthTokenPayload(parsed);

    if (!res.ok || payload.errorCode || !payload.accessToken) {
      const terminal = isTerminalOAuthRevocation({
        httpStatus: res.status,
        errorCode: payload.errorCode,
        errorDescription: payload.errorDescription,
        metaErrorCode: payload.metaErrorCode,
        metaErrorSubcode: payload.metaErrorSubcode,
      });
      const detail = payload.errorDescription || payload.errorCode || raw.slice(0, 180) || "missing access_token";
      const safeErr = redactSecrets(`Token refresh failed (${res.status}): ${detail.slice(0, 180)}`, [
        creds.clientSecret,
        secrets.refreshToken,
      ]);
      const st = this.persistRefreshFailure(secrets, terminal ? "revoked" : "error", safeErr, now);
      throw new OAuthRefreshError(st, safeErr);
    }

    const nextAccess = payload.accessToken;
    const nextRefresh = payload.refreshToken ?? secrets.refreshToken;
    const nextExp = computeTokenExpiresAt(payload.expiresIn, 3600);
    const nextMeta: Record<string, unknown> = { ...secrets.clientMeta };
    if (payload.refreshExpiresIn !== undefined) {
      const refSec = Number(payload.refreshExpiresIn);
      if (Number.isFinite(refSec) && refSec > 0) {
        nextMeta.refreshTokenExpiresAt = computeTokenExpiresAt(refSec, refSec);
      }
    }
    const encMeta = Object.keys(nextMeta).length > 0 ? encryptSecret(JSON.stringify(nextMeta)) ?? null : null;

    this.db.run(
      `UPDATE accounts
       SET access_token_enc = ?, refresh_token_enc = ?, client_meta_enc = COALESCE(?, client_meta_enc),
           token_expires_at = ?, status = 'connected', last_validated_at = ?, last_error = NULL, updated_at = ?
       WHERE id = ?`,
      encryptSecret(nextAccess)!,
      encryptSecret(nextRefresh)!,
      encMeta,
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
    this.clearRefreshCooldown(accountId);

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
        const shouldForceInitialRefresh =
          (secrets.status === "expired" || secrets.status === "error" || secrets.status === "revoked") &&
          this.canAttemptTokenRefresh(secrets);
        let token = await this.getValidAccessToken(accountId, { forceRefresh: shouldForceInitialRefresh });
        const adapter = this.provider.get(secrets.platform);
        if (adapter) {
          let check;
          try {
            check = await adapter.validateSession(token, secrets.connectionMode);
          } catch (probeErr) {
            if (
              probeErr instanceof AdapterError &&
              probeErr.kind === "auth_expired" &&
              !shouldForceInitialRefresh &&
              this.canAttemptTokenRefresh(secrets)
            ) {
              token = await this.getValidAccessToken(accountId, {
                forceRefresh: true,
                failedAccessToken: token,
              });
              check = await adapter.validateSession(token, secrets.connectionMode);
            } else {
              throw probeErr;
            }
          }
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
      const nextStatus: AccountStatus =
        err instanceof OAuthRefreshError
          ? err.resultingStatus
          : err instanceof AdapterError && err.kind === "auth_expired"
            ? "expired"
            : "error";
      this.db.run(
        "UPDATE accounts SET status = ?, last_error = ?, last_validated_at = ?, updated_at = ? WHERE id = ?",
        nextStatus,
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
