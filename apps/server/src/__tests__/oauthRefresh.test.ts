import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PublisherDatabase } from "../publisher/db.js";
import { OAuthManager } from "../publisher/accountsService.js";
import { AdapterError } from "../publisher/adapters/types.js";
import type { PublishProvider } from "../publisher/adapters/registry.js";

function createFakeProvider(overrides?: {
  validateSession?: (token: string, mode: "oauth" | "sandbox") => Promise<{
    externalAccountId: string;
    displayName: string;
    handle: string;
    accountType: string;
  }>;
}): PublishProvider {
  return {
    get: () => ({
      validateSession:
        overrides?.validateSession ??
        (async (token) => {
          if (token.startsWith("rejected_")) {
            throw new AdapterError("auth_expired", "Token rejected (401)");
          }
          return {
            externalAccountId: "ext_1",
            displayName: "Creator Channel",
            handle: "@creator",
            accountType: "channel",
          };
        }),
    }),
  } as unknown as PublishProvider;
}

describe("OAuthManager — Direct Native OAuth 2.0 Token Refresh & Expiration Lifecycle", () => {
  let tmpDir: string;
  let db: PublisherDatabase;

  beforeAll(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "storia-oauth-refresh-"));
    db = new PublisherDatabase(path.join(tmpDir, "publisher.db"));
  });

  afterAll(async () => {
    db.close();
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it("reports short-lived tokens with a refresh token as 'connected' (not false 'expiring_soon'), while warning when no refresh token exists", () => {
    const mgr = new OAuthManager(db, createFakeProvider());
    const inOneHour = new Date(Date.now() + 60 * 60 * 1000).toISOString();

    const yt = mgr.upsertConnectedAccount({
      platform: "youtube_shorts",
      externalAccountId: "yt_ch_connected",
      displayName: "YT Shorts",
      connectionMode: "oauth",
      accessToken: "ya29_fresh",
      refreshToken: "1//valid_refresh",
      tokenExpiresAt: inOneHour,
    });
    expect(yt.status).toBe("connected");

    const noRefresh = mgr.upsertConnectedAccount({
      platform: "linkedin_video",
      externalAccountId: "li_no_ref",
      displayName: "LinkedIn NoRefresh",
      connectionMode: "oauth",
      accessToken: "li_access",
      tokenExpiresAt: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
    });
    expect(noRefresh.status).toBe("expiring_soon");
  });

  it("proactively refreshes expired/expiring YouTube tokens, coalesces concurrent calls, and guards against double rotation", async () => {
    let calls = 0;
    const mockFetch: typeof fetch = async () => {
      calls += 1;
      await new Promise((r) => setTimeout(r, 25));
      return new Response(
        JSON.stringify({
          access_token: `ya29_renewed_${calls}`,
          expires_in: "invalid_non_numeric_fallback",
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    };
    const mgr = new OAuthManager(db, createFakeProvider(), mockFetch);
    mgr.saveOAuthAppConfig({
      platform: "youtube_shorts",
      clientId: "yt-client-id",
      clientSecret: "yt-client-secret",
    });

    const acc = mgr.upsertConnectedAccount({
      platform: "youtube_shorts",
      externalAccountId: "yt_ch_expired",
      displayName: "Expired YT",
      connectionMode: "oauth",
      accessToken: "ya29_old",
      refreshToken: "1//yt_refresh",
      tokenExpiresAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    });

    const [t1, t2] = await Promise.all([
      mgr.getValidAccessToken(acc.id),
      mgr.getValidAccessToken(acc.id),
    ]);
    expect(t1).toBe("ya29_renewed_1");
    expect(t2).toBe("ya29_renewed_1");
    expect(calls).toBe(1);

    // A second caller reporting the already-replaced token receives the rotated token without re-refreshing
    const t3 = await mgr.getValidAccessToken(acc.id, {
      forceRefresh: true,
      failedAccessToken: "ya29_old",
    });
    expect(t3).toBe("ya29_renewed_1");
    expect(calls).toBe(1);

    const pub = mgr.getAccountPublic(acc.id)!;
    expect(pub.status).toBe("connected");
    expect(Date.parse(pub.tokenExpiresAt!)).toBeGreaterThan(Date.now() + 50 * 60 * 1000);
  });

  it("uses RFC 6749 HTTP Basic auth without duplicating client credentials in the body for X and Pinterest", async () => {
    const captured: Array<{ url: string; auth: string | null; body: string }> = [];
    const mockFetch: typeof fetch = async (input, init) => {
      const headers = new Headers(init?.headers);
      captured.push({
        url: String(input),
        auth: headers.get("authorization"),
        body: String(init?.body ?? ""),
      });
      return new Response(
        JSON.stringify({ access_token: "fresh_token", refresh_token: "fresh_refresh", expires_in: 7200 }),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    };
    const mgr = new OAuthManager(db, createFakeProvider(), mockFetch);
    for (const platform of ["x_video", "pinterest_video"] as const) {
      mgr.saveOAuthAppConfig({ platform, clientId: "cid_123", clientSecret: "csec_456" });
      const acc = mgr.upsertConnectedAccount({
        platform,
        externalAccountId: `${platform}_user`,
        displayName: platform,
        connectionMode: "oauth",
        accessToken: "old_tok",
        refreshToken: "old_ref",
        tokenExpiresAt: new Date(Date.now() - 1000).toISOString(),
      });
      const tok = await mgr.getValidAccessToken(acc.id);
      expect(tok).toBe("fresh_token");
    }

    const expectedBasic = `Basic ${Buffer.from("cid_123:csec_456").toString("base64")}`;
    expect(captured).toHaveLength(2);
    for (const req of captured) {
      expect(req.auth).toBe(expectedBasic);
      expect(req.body).not.toContain("client_secret");
      expect(req.body).not.toContain("client_id");
      expect(req.body).toContain("grant_type=refresh_token");
    }
  });

  it("parses TikTok v2 nested refresh responses and marks HTTP 200 invalid_grant payloads as revoked", async () => {
    let mode: "ok" | "revoked" = "ok";
    const mockFetch: typeof fetch = async () => {
      if (mode === "ok") {
        return new Response(
          JSON.stringify({
            data: {
              access_token: "act.tiktok_new",
              refresh_token: "rft.tiktok_rotated",
              expires_in: 86400,
              refresh_expires_in: 365 * 24 * 3600,
            },
            error: { code: "ok", message: "" },
          }),
          { status: 200 },
        );
      }
      return new Response(
        JSON.stringify({
          error: { code: "invalid_grant", message: "Refresh token expired or invalid" },
        }),
        { status: 200 },
      );
    };
    const mgr = new OAuthManager(db, createFakeProvider(), mockFetch);
    mgr.saveOAuthAppConfig({ platform: "tiktok", clientId: "tt_key", clientSecret: "tt_secret" });

    const acc = mgr.upsertConnectedAccount({
      platform: "tiktok",
      externalAccountId: "tt_user_1",
      displayName: "TikTok Creator",
      connectionMode: "oauth",
      accessToken: "act.old",
      refreshToken: "rft.old",
      tokenExpiresAt: new Date(Date.now() - 60_000).toISOString(),
    });

    const refreshed = await mgr.getValidAccessToken(acc.id);
    expect(refreshed).toBe("act.tiktok_new");
    const secrets = mgr.getAccountSecrets(acc.id)!;
    expect(secrets.refreshToken).toBe("rft.tiktok_rotated");
    expect(typeof secrets.clientMeta.refreshTokenExpiresAt).toBe("string");

    mode = "revoked";
    await expect(mgr.getValidAccessToken(acc.id, { forceRefresh: true })).rejects.toThrow(
      /refresh token expired or invalid/i,
    );
    expect(mgr.getAccountPublic(acc.id)!.status).toBe("revoked");
  });

  it("does not mark accounts as revoked on invalid_client or transient 503 while still valid", async () => {
    let status = 503;
    let payload: Record<string, unknown> = { error: "temporarily_unavailable" };
    const mockFetch: typeof fetch = async () => new Response(JSON.stringify(payload), { status });

    const mgr = new OAuthManager(db, createFakeProvider(), mockFetch);
    mgr.saveOAuthAppConfig({ platform: "youtube_shorts", clientId: "cid", clientSecret: "wrong" });

    // Within 15-min proactive window, still valid for 10 min
    const acc = mgr.upsertConnectedAccount({
      platform: "youtube_shorts",
      externalAccountId: "yt_transient",
      displayName: "Transient YT",
      connectionMode: "oauth",
      accessToken: "ya29_still_working",
      refreshToken: "1//keep_me",
      tokenExpiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
    });

    await expect(mgr.getValidAccessToken(acc.id)).rejects.toThrow();
    expect(mgr.getAccountPublic(acc.id)!.status).toBe("connected");

    // Once expired, invalid_client sets `error` (recoverable after updating credentials), NOT `revoked`
    mgr.upsertConnectedAccount({
      platform: "youtube_shorts",
      externalAccountId: "yt_transient",
      displayName: "Transient YT",
      connectionMode: "oauth",
      accessToken: "ya29_now_expired",
      refreshToken: "1//keep_me",
      tokenExpiresAt: new Date(Date.now() - 10_000).toISOString(),
    });
    status = 401;
    payload = { error: "invalid_client", error_description: "The OAuth client secret is wrong." };
    await expect(mgr.getValidAccessToken(acc.id)).rejects.toThrow();
    expect(mgr.getAccountPublic(acc.id)!.status).toBe("error");
  });

  it("renews Meta Instagram 60-day tokens via fb_exchange_token and promotes valid legacy Facebook Page tokens to never-expire", async () => {
    const mockFetch: typeof fetch = async (input) => {
      const url = new URL(String(input));
      if (url.pathname.endsWith("/oauth/access_token") && url.searchParams.get("grant_type") === "fb_exchange_token") {
        return new Response(
          JSON.stringify({ access_token: "EAAG_new_60_day_token", expires_in: 60 * 24 * 3600 }),
          { status: 200 },
        );
      }
      return new Response("not found", { status: 404 });
    };

    const mgr = new OAuthManager(db, createFakeProvider(), mockFetch);
    mgr.saveOAuthAppConfig({ platform: "instagram_reels", clientId: "meta_id", clientSecret: "meta_secret" });
    mgr.saveOAuthAppConfig({ platform: "facebook_reels", clientId: "meta_id", clientSecret: "meta_secret" });

    // Instagram expiring in 3 days (inside 7-day Meta renewal window)
    const ig = mgr.upsertConnectedAccount({
      platform: "instagram_reels",
      externalAccountId: "ig_biz_1",
      displayName: "IG Creator",
      connectionMode: "oauth",
      accessToken: "EAAG_expiring_in_3_days",
      tokenExpiresAt: new Date(Date.now() + 3 * 24 * 3600 * 1000).toISOString(),
    });

    // Legacy Facebook Page row with past expiry timestamp whose Page token still passes Graph validation
    const fb = mgr.upsertConnectedAccount({
      platform: "facebook_reels",
      externalAccountId: "fb_page_1",
      displayName: "FB Page",
      accountType: "business_page",
      connectionMode: "oauth",
      accessToken: "EAAG_permanent_page_token",
      tokenExpiresAt: new Date(Date.now() - 3600 * 1000).toISOString(),
    });

    const summary = await mgr.refreshExpiringAccounts();
    expect(summary.refreshed).toBeGreaterThanOrEqual(2);
    expect(mgr.getAccountSecrets(ig.id)!.accessToken).toBe("EAAG_new_60_day_token");
    expect(Date.parse(mgr.getAccountPublic(ig.id)!.tokenExpiresAt!)).toBeGreaterThan(
      Date.now() + 50 * 24 * 3600 * 1000,
    );

    const fbPub = mgr.getAccountPublic(fb.id)!;
    expect(fbPub.status).toBe("connected");
    expect(fbPub.tokenExpiresAt).toBeNull();
  });

  it("retries validateAccount once with forceRefresh when the platform adapter rejects with auth_expired (401)", async () => {
    const mockFetch: typeof fetch = async () =>
      new Response(JSON.stringify({ access_token: "ya29_recovered", expires_in: 3600 }), { status: 200 });

    const mgr = new OAuthManager(db, createFakeProvider(), mockFetch);
    mgr.saveOAuthAppConfig({ platform: "youtube_shorts", clientId: "cid", clientSecret: "csec" });

    const acc = mgr.upsertConnectedAccount({
      platform: "youtube_shorts",
      externalAccountId: "yt_401_retry",
      displayName: "Early Revoked Access",
      connectionMode: "oauth",
      accessToken: "rejected_prematurely",
      refreshToken: "1//good_refresh",
      tokenExpiresAt: new Date(Date.now() + 45 * 60 * 1000).toISOString(),
    });

    const validated = await mgr.validateAccount(acc.id);
    expect(validated.status).toBe("connected");
    expect(mgr.getAccountSecrets(acc.id)!.accessToken).toBe("ya29_recovered");
  });
});
