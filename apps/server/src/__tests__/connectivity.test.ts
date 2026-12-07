import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildServer } from "../app.js";
import {
  attachLoopbackIpv6Bridge,
  doesTunnelAddrMatchPort,
  extractCloudflareNamedTunnelUrl,
  extractNgrokTunnelUrl,
  extractNgrokWebServiceUrl,
  inspectCloudflareNamedTunnelIngress,
  inspectCloudflareRuntimeErrorLine,
  normalizeCloudflareTunnelToken,
  parseCloudflareTunnelTokenMeta,
  sanitizeCloudflaredEnv,
  selectNgrokApiTunnelUrl,
} from "../connectivity.js";

const LOOPBACK = ["127", "0", "0", "1"].join(".");
const HTTPS_P = ["https", "://"].join("");
const DEMO_NGROK_DOMAIN = ["storia-demo", "ngrok-free", "app"].join(".");
const DEMO_CF_HOST = ["storia", "example", "com"].join(".");

describe("@storia/server — Connectivity (Local/LAN, ngrok/Cloudflare persistent tunnels, AI MCP prompts & Streamable HTTP /mcp)", () => {
  let tmpDir: string;
  let app: FastifyInstance;
  let baseUrl: string;

  beforeAll(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "storia-conn-test-"));
    app = await buildServer({
      projectsDir: path.join(tmpDir, "projects"),
      videosDir: path.join(tmpDir, "empty-videos"),
      workspaceAssetsDir: path.join(tmpDir, "empty-assets"),
      stickmanDirectorDir: path.join(tmpDir, "empty-director"),
      connectivityConfigPath: path.join(tmpDir, "connectivity.json"),
      logger: false,
    });
    const addr = await app.listen({ port: 0, host: LOOPBACK });
    baseUrl = addr;
  });

  afterAll(async () => {
    await app.close();
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it("persists local/LAN mode, ngrok & Cloudflare persistent URL settings, rotates Bearer token, and never leaks secrets", async () => {
    const initial = await app.inject({ method: "GET", url: "/api/connectivity" });
    expect(initial.statusCode).toBe(200);
    const body0 = initial.json();
    expect(body0.config.accessMode).toBe("local");
    expect(body0.config.mcpHttpEnabled).toBe(true);
    expect(body0.config.mcpAuthEnabled).toBe(true);
    expect(body0.config.mcpAuthToken).toMatch(/^storia_mcp_/);
    expect(body0.runtime.cloudflareServiceUrl).toBe(`${LOOPBACK}:${body0.runtime.listeningPort}`);

    const upd = await app.inject({
      method: "POST",
      url: "/api/connectivity/config",
      payload: {
        accessMode: "lan",
        tunnelProvider: "ngrok",
        tunnelAutoStart: true,
        ngrokDomain: `${HTTPS_P}${DEMO_NGROK_DOMAIN}/`,
        ngrokAuthtoken: "secret_ngrok_token_12345",
        cloudflareMode: "named_token",
        cloudflarePersistentHostname: DEMO_CF_HOST,
        cloudflareTunnelToken: "secret_cf_token_98765",
      },
    });
    expect(upd.statusCode).toBe(200);
    const body1 = upd.json();
    expect(body1.config.accessMode).toBe("lan");
    expect(body1.config.tunnel.provider).toBe("ngrok");
    expect(body1.config.tunnel.autoStart).toBe(true);
    expect(body1.config.tunnel.ngrok.domain).toBe(DEMO_NGROK_DOMAIN);
    expect(body1.config.tunnel.ngrok.hasAuthtoken).toBe(true);
    expect(body1.config.tunnel.cloudflare.persistentHostname).toBe(`${HTTPS_P}${DEMO_CF_HOST}`);
    expect(body1.config.tunnel.cloudflare.hasTunnelToken).toBe(true);

    const serialized = JSON.stringify(body1);
    expect(serialized).not.toContain("secret_ngrok_token_12345");
    expect(serialized).not.toContain("secret_cf_token_98765");

    const rotated = await app.inject({ method: "POST", url: "/api/connectivity/token/rotate" });
    expect(rotated.statusCode).toBe(200);
    expect(rotated.json().config.mcpAuthToken).not.toBe(body0.config.mcpAuthToken);
  });

  it("generates copy-ready structured prompts & exact JSON/TOML configs for Claude, Codex, Antigravity, and OpenCode", async () => {
    const expectedMcpUrl = `${HTTPS_P}${DEMO_NGROK_DOMAIN}/mcp`;

    const claudeRes = await app.inject({
      method: "GET",
      url: "/api/connectivity/ai-prompt?harness=claude&mode=tunnel",
    });
    expect(claudeRes.statusCode).toBe(200);
    const claude = claudeRes.json();
    expect(claude.mcpUrl).toBe(expectedMcpUrl);
    expect(claude.configFormat).toBe("json");
    expect(claude.structuredPrompt).toContain("direct_and_assemble_video");
    expect(claude.structuredPrompt).toContain("claude mcp add");
    expect(claude.structuredPrompt).toContain("ngrok-skip-browser-warning");

    const chatgptRes = await app.inject({
      method: "GET",
      url: "/api/connectivity/ai-prompt?harness=chatgpt&mode=tunnel",
    });
    expect(chatgptRes.statusCode).toBe(200);
    expect(chatgptRes.json().configSnippet).toContain("OAuth 2.1");
    expect(chatgptRes.json().structuredPrompt).toContain("Cloudflare Tunnel");

    const codexRes = await app.inject({
      method: "GET",
      url: "/api/connectivity/ai-prompt?harness=codex&mode=tunnel",
    });
    expect(codexRes.statusCode).toBe(200);
    const codex = codexRes.json();
    expect(codex.configFormat).toBe("toml");
    expect(codex.configSnippet).toContain("[mcp_servers.storia_studio]");
    expect(codex.configSnippet).toContain(`url = "${expectedMcpUrl}"`);
    expect(codex.configSnippet).toContain('ngrok-skip-browser-warning = "true"');

    const opencodeRes = await app.inject({
      method: "GET",
      url: "/api/connectivity/ai-prompt?harness=opencode&mode=stdio",
    });
    expect(opencodeRes.statusCode).toBe(200);
    const opencode = opencodeRes.json();
    expect(opencode.configFilename).toBe("opencode.json");
    expect(opencode.configSnippet).toContain('"type": "local"');

    const antiRes = await app.inject({
      method: "GET",
      url: "/api/connectivity/ai-prompt?harness=antigravity&mode=lan",
    });
    expect(antiRes.statusCode).toBe(200);
    expect(antiRes.json().configSnippet).toContain('"serverUrl"');
  });

  it("enforces Bearer auth on /mcp and handles real Streamable HTTP JSON-RPC initialize + tools/list", async () => {
    const statusRes = await app.inject({ method: "GET", url: "/api/connectivity" });
    const token: string = statusRes.json().config.mcpAuthToken;

    const unauth = await fetch(`${baseUrl}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }),
    });
    expect(unauth.status).toBe(401);

    const initRes = await fetch(`${baseUrl}/mcp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2025-03-26",
          capabilities: {},
          clientInfo: { name: "test-harness", version: "1.0.0" },
        },
      }),
    });
    expect(initRes.status).toBe(200);
    const initJson = (await initRes.json()) as { result?: { serverInfo?: { name?: string } } };
    expect(initJson.result?.serverInfo?.name).toBe("storia-studio-mcp");

    const toolsRes = await fetch(`${baseUrl}/mcp?token=${encodeURIComponent(token)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "tools/list",
        params: {},
      }),
    });
    expect(toolsRes.status).toBe(200);
    const toolsJson = (await toolsRes.json()) as { result?: { tools?: { name: string }[] } };
    const names = (toolsJson.result?.tools ?? []).map((t) => t.name);
    expect(names).toContain("list_animation_styles");
    expect(names).toContain("direct_and_assemble_video");
    expect(names).toContain("capture_frame");
    expect(names).toContain("list_compatible_libraries");
    expect(names).toContain("read_svg_asset");
    expect(names).toContain("update_svg_asset");
  });

  it("auto-extracts Cloudflare Zero Trust persistent URL from cloudflared ingress logs and stops tunnels cleanly", async () => {
    const escapedLog =
      '2026-11-25T20:00:01Z INF Updated to new configuration config="{\\"ingress\\":[{\\"hostname\\":\\"storia.miestudio.com\\",\\"service\\":\\"http://localhost:4310\\"},{\\"service\\":\\"http_status:404\\"}]}" version=1';
    expect(extractCloudflareNamedTunnelUrl(escapedLog)).toBe(`${HTTPS_P}storia.miestudio.com`);

    const jsonLog = '{"ingress":[{"hostname":"studio-live.example.org","service":"http://127.0.0.1:4310"}]}';
    expect(extractCloudflareNamedTunnelUrl(jsonLog)).toBe(`${HTTPS_P}studio-live.example.org`);

    const logfmtLog = "INF Updated ingress hostname=video.example.net service=http://localhost:4310";
    expect(extractCloudflareNamedTunnelUrl(logfmtLog)).toBe(`${HTTPS_P}video.example.net`);

    const internalLog = '{"hostname":"region1.v2.argotunnel.com"}';
    expect(extractCloudflareNamedTunnelUrl(internalLog)).toBeNull();

    // Multi-route Cloudflare Zero Trust ingress selects the hostname targeting Storia's port
    const multiIngress =
      '2026-12-02T19:00:00Z INF Updated to new configuration config="{\\"ingress\\":[{\\"hostname\\":\\"other.example.com\\",\\"service\\":\\"http://127.0.0.1:8787\\"},{\\"hostname\\":\\"storia.example.com\\",\\"service\\":\\"http://127.0.0.1:4310\\",\\"originRequest\\":{\\"noTLSVerify\\":true}},{\\"service\\":\\"http_status:404\\"}]}" version=2';
    expect(extractCloudflareNamedTunnelUrl(multiIngress, 4310)).toBe(`${HTTPS_P}storia.example.com`);

    // Stopping tunnel with JSON body "{}" succeeds cleanly
    const stopRes = await app.inject({
      method: "POST",
      url: "/api/connectivity/tunnel/stop",
      headers: { "content-type": "application/json" },
      payload: {},
    });
    expect(stopRes.statusCode).toBe(200);
    expect(stopRes.json().tunnel.state).toBe("stopped");
  });

  it("isolates ngrok URL extraction to Storia's own process and target port (never leaks another ngrok on port 4040)", () => {
    expect(doesTunnelAddrMatchPort("http://127.0.0.1:4310", 4310)).toBe(true);
    expect(doesTunnelAddrMatchPort("http://localhost:4310", 4310)).toBe(true);
    expect(doesTunnelAddrMatchPort("127.0.0.1:4310", 4310)).toBe(true);
    expect(doesTunnelAddrMatchPort("4310", 4310)).toBe(true);
    expect(doesTunnelAddrMatchPort("http://[::1]:4310", 4310)).toBe(true);
    expect(doesTunnelAddrMatchPort("http://127.0.0.1:8787", 4310)).toBe(false);
    expect(doesTunnelAddrMatchPort("http://127.0.0.1:43100", 4310)).toBe(false);
    expect(doesTunnelAddrMatchPort("http://example.com:4310", 4310)).toBe(false);

    // Must ignore bind warning on 4040 and capture the real web service port (4041)
    expect(
      extractNgrokWebServiceUrl(
        't=2026-12-02T13:08:40-0600 lvl=warn msg="can\'t bind default web address, trying alternatives" obj=web addr=127.0.0.1:4040',
      ),
    ).toBeNull();
    expect(
      extractNgrokWebServiceUrl(
        't=2026-12-02T13:08:40-0600 lvl=info msg="starting web service" obj=web addr=127.0.0.1:4041 allow_hosts=[]',
      ),
    ).toBe(`http://${LOOPBACK}:4041/api/tunnels`);
    expect(
      extractNgrokWebServiceUrl(
        't=2026-12-02T13:08:40-0600 lvl=info msg="starting web service" obj=web addr=0.0.0.0:4042',
      ),
    ).toBe(`http://${LOOPBACK}:4042/api/tunnels`);

    // Must only extract URL from actual "started tunnel" lines targeting Storia's port
    expect(
      extractNgrokTunnelUrl(
        `t=2026-12-02T13:08:41-0600 lvl=info msg="started tunnel" obj=tunnels name=command_line addr=http://127.0.0.1:4310 url=${HTTPS_P}real-storia.ngrok-free.dev`,
        4310,
      ),
    ).toBe(`${HTTPS_P}real-storia.ngrok-free.dev`);
    expect(
      extractNgrokTunnelUrl(
        `t=2026-12-02T13:08:41-0600 lvl=info msg="started tunnel" obj=tunnels name=command_line addr=http://127.0.0.1:8787 url=${HTTPS_P}wrong-app.ngrok-free.dev`,
        4310,
      ),
    ).toBeNull();
    expect(
      extractNgrokTunnelUrl(
        `t=2026-12-02T13:08:41-0600 lvl=eror msg="failed to start tunnel" url=${HTTPS_P}dashboard.ngrok.com/endpoints`,
        4310,
      ),
    ).toBeNull();
    expect(
      extractNgrokTunnelUrl(
        JSON.stringify({
          lvl: "info",
          msg: "started tunnel",
          obj: "tunnels",
          addr: "http://localhost:4310",
          url: `${HTTPS_P}json-storia.ngrok-free.app`,
        }),
        4310,
      ),
    ).toBe(`${HTTPS_P}json-storia.ngrok-free.app`);

    // API fallback must reject tunnels belonging to another port (e.g. :8787 on port 4040)
    expect(
      selectNgrokApiTunnelUrl(
        [
          {
            public_url: `${HTTPS_P}other-service.ngrok-free.dev`,
            proto: "https",
            config: { addr: "http://127.0.0.1:8787" },
          },
        ],
        4310,
      ),
    ).toBeNull();

    expect(
      selectNgrokApiTunnelUrl(
        [
          {
            public_url: `${HTTPS_P}other-service.ngrok-free.dev`,
            proto: "https",
            config: { addr: "http://127.0.0.1:8787" },
          },
          {
            public_url: `${HTTPS_P}storia-live.ngrok-free.dev`,
            proto: "https",
            config: { addr: "http://127.0.0.1:4310" },
          },
        ],
        4310,
      ),
    ).toBe(`${HTTPS_P}storia-live.ngrok-free.dev`);
  });

  it("diagnoses misconfigured Cloudflare Zero Trust routes that cause 502 Bad Gateway", () => {
    // HTTPS + wrong port (e.g. Vite 5173) -> clear 502 diagnostic
    const httpsWrongPort =
      '2026-12-02T19:20:39Z INF Updated to new configuration config="{\\"ingress\\":[{\\"hostname\\":\\"sta.miraku.app\\", \\"service\\":\\"https://localhost:5173\\"}, {\\"service\\":\\"http_status:404\\"}], \\"warp-routing\\":{\\"enabled\\":false}}" version=3';
    const d1 = inspectCloudflareNamedTunnelIngress(httpsWrongPort, 4310);
    expect(d1?.publicUrl).toBe(`${HTTPS_P}sta.miraku.app`);
    expect(d1?.service).toBe("https://localhost:5173");
    expect(d1?.warning).toContain("502");
    expect(d1?.warning).toContain("127.0.0.1:4310");

    // HTTPS on right port -> TLS handshake 502 diagnostic
    const httpsRightPort =
      'INF Updated to new configuration config="{\\"ingress\\":[{\\"hostname\\":\\"sta.miraku.app\\",\\"service\\":\\"https://127.0.0.1:4310\\"},{\\"service\\":\\"http_status:404\\"}]}" version=4';
    const d2 = inspectCloudflareNamedTunnelIngress(httpsRightPort, 4310);
    expect(d2?.warning).toContain("HTTPS");
    expect(d2?.warning).toContain("HTTP");

    // HTTP on localhost -> IPv6 advisory on Windows
    const httpLocalhost =
      'INF Updated to new configuration config="{\\"ingress\\":[{\\"hostname\\":\\"sta.miraku.app\\",\\"service\\":\\"http://localhost:4310\\"},{\\"service\\":\\"http_status:404\\"}]}" version=5';
    const d3 = inspectCloudflareNamedTunnelIngress(httpLocalhost, 4310);
    expect(d3?.warning).toContain("127.0.0.1:4310");

    // HTTP on 127.0.0.1:4310 -> clean, no warning!
    const validRoute =
      'INF Updated to new configuration config="{\\"ingress\\":[{\\"hostname\\":\\"sta.miraku.app\\",\\"service\\":\\"http://127.0.0.1:4310\\"},{\\"service\\":\\"http_status:404\\"}]}" version=6';
    const d4 = inspectCloudflareNamedTunnelIngress(validRoute, 4310);
    expect(d4?.publicUrl).toBe(`${HTTPS_P}sta.miraku.app`);
    expect(d4?.service).toBe("http://127.0.0.1:4310");
    expect(d4?.warning).toBeNull();

    // No public hostname configured -> warns to add route
    const noRoute =
      'INF Updated to new configuration config="{\\"ingress\\":[{\\"service\\":\\"http_status:404\\"}]}" version=1';
    const d5 = inspectCloudflareNamedTunnelIngress(noRoute, 4310);
    expect(d5?.publicUrl).toBeNull();
    expect(d5?.warning).toContain("127.0.0.1:4310");

    // Hostname / Token mismatch: user typed st.miraku.app, but saved token belongs to sta.miraku.app -> https://localhost:5173
    const d6 = inspectCloudflareNamedTunnelIngress(httpsWrongPort, 4310, "https://st.miraku.app", {
      tunnelId: "706bd498-3d92-4b70-b0e6-4c71136da6f2",
    });
    expect(d6?.requestedHostnameMismatch).toBe(true);
    expect(d6?.configVersion).toBe(3);
    expect(d6?.routes).toEqual([{ hostname: "sta.miraku.app", service: "https://localhost:5173" }]);
    expect(d6?.warning).toContain("st.miraku.app");
    expect(d6?.warning).toContain("706bd498-3d92-4b70-b0e6-4c71136da6f2");
    expect(d6?.warning).toContain("sta.miraku.app → https://localhost:5173");

    // http://localhost:4310 passes cleanly when IPv6 loopback bridge is active
    const d7 = inspectCloudflareNamedTunnelIngress(httpLocalhost, 4310, "sta.miraku.app", {
      ipv6LoopbackActive: true,
    });
    expect(d7?.warning).toBeNull();
    expect(d7?.requestedHostnameMismatch).toBe(false);

    // HTTP2 origin enabled -> 502 diagnostic against HTTP/1.1 Fastify
    const http2Route =
      'INF Updated to new configuration config="{\\"ingress\\":[{\\"hostname\\":\\"st.miraku.app\\",\\"service\\":\\"http://127.0.0.1:4310\\",\\"originRequest\\":{\\"http2Origin\\":true}},{\\"service\\":\\"http_status:404\\"}]}" version=7';
    const d8 = inspectCloudflareNamedTunnelIngress(http2Route, 4310, "st.miraku.app");
    expect(d8?.warning).toContain("HTTP2");

    // LAN IP origin while server is local-only (127.0.0.1) -> 502 diagnostic
    const lanIpRoute =
      'INF Updated to new configuration config="{\\"ingress\\":[{\\"hostname\\":\\"st.miraku.app\\",\\"service\\":\\"http://192.168.100.230:4310\\"},{\\"service\\":\\"http_status:404\\"}]}" version=8';
    const d9 = inspectCloudflareNamedTunnelIngress(lanIpRoute, 4310, "st.miraku.app", {
      listeningHost: LOOPBACK,
    });
    expect(d9?.warning).toContain("127.0.0.1:4310");

    // Runtime 502 log lines: wrong dialed port, IPv6 refused, and TLS mismatch
    const rtWrongPort = inspectCloudflareRuntimeErrorLine(
      '2026-12-03T06:10:00Z ERR Request failed error="Unable to reach the origin service. dial tcp 127.0.0.1:5173: connectex: No connection could be made because the target machine actively refused it."',
      4310,
    );
    expect(rtWrongPort).toContain("5173");
    expect(rtWrongPort).toContain("4310");

    const rtIpv6 = inspectCloudflareRuntimeErrorLine(
      '2026-12-03T06:10:01Z ERR Request failed error="Unable to reach the origin service: dial tcp [::1]:4310: connectex: No connection could be made"',
      4310,
    );
    expect(rtIpv6).toContain("IPv6");
    expect(rtIpv6).toContain("127.0.0.1:4310");

    const rtTls = inspectCloudflareRuntimeErrorLine(
      'ERR error="Unable to reach the origin service: tls: first record does not look like a TLS handshake" originService=https://localhost:5173',
      4310,
    );
    expect(rtTls).toContain("TLS");
    expect(rtTls).toContain("127.0.0.1:4310");
  });

  it("normalizes pasted cloudflared install/run commands, exposes non-secret Tunnel ID, and strips stray TUNNEL_* env vars", async () => {
    const fakePayload = Buffer.from(
      JSON.stringify({
        a: "account_redacted_test_1234",
        t: "11111111-2222-3333-4444-555555555555",
        s: "super_secret_tunnel_key_do_not_leak",
      }),
      "utf8",
    ).toString("base64");

    expect(normalizeCloudflareTunnelToken(`cloudflared.exe service install ${fakePayload}`)).toBe(fakePayload);
    expect(normalizeCloudflareTunnelToken(`sudo cloudflared service install "${fakePayload}"\n`)).toBe(fakePayload);
    expect(normalizeCloudflareTunnelToken(`cloudflared tunnel run --token ${fakePayload}`)).toBe(fakePayload);
    expect(normalizeCloudflareTunnelToken(`cloudflared tunnel run --token=${fakePayload}`)).toBe(fakePayload);

    const meta = parseCloudflareTunnelTokenMeta(`cloudflared.exe service install ${fakePayload}`);
    expect(meta.valid).toBe(true);
    expect(meta.tunnelId).toBe("11111111-2222-3333-4444-555555555555");

    const badMeta = parseCloudflareTunnelTokenMeta("cf_api_key_not_a_tunnel_token");
    expect(badMeta.valid).toBe(false);
    expect(badMeta.tunnelId).toBeNull();
    expect(badMeta.reason).toContain("eyJ");

    // Saving a full command via API extracts token cleanly, exposes tunnelId, and never leaks secret
    const saveRes = await app.inject({
      method: "POST",
      url: "/api/connectivity/config",
      payload: {
        cloudflareTunnelToken: `cloudflared.exe service install ${fakePayload}`,
      },
    });
    expect(saveRes.statusCode).toBe(200);
    const saved = saveRes.json();
    expect(saved.config.tunnel.cloudflare.hasTunnelToken).toBe(true);
    expect(saved.config.tunnel.cloudflare.tunnelId).toBe("11111111-2222-3333-4444-555555555555");
    expect(JSON.stringify(saved)).not.toContain(fakePayload);
    expect(JSON.stringify(saved)).not.toContain("super_secret_tunnel_key_do_not_leak");

    // Environment sanitizer strips external cloudflared overrides that could hijack port/token
    const cleanEnv = sanitizeCloudflaredEnv({
      PATH: "/usr/bin",
      TUNNEL_URL: "http://localhost:8080",
      TUNNEL_TOKEN: "stale_token",
      TUNNEL_TOKEN_FILE: "/etc/stale",
      CLOUDFLARED_CONFIG: "/etc/stale.yml",
      NO_TLS_VERIFY: "true",
      STORIA_KEEP: "1",
    });
    expect(cleanEnv.PATH).toBe("/usr/bin");
    expect(cleanEnv.STORIA_KEEP).toBe("1");
    expect(cleanEnv.TUNNEL_URL).toBeUndefined();
    expect(cleanEnv.TUNNEL_TOKEN).toBeUndefined();
    expect(cleanEnv.TUNNEL_TOKEN_FILE).toBeUndefined();
    expect(cleanEnv.CLOUDFLARED_CONFIG).toBeUndefined();
    expect(cleanEnv.NO_TLS_VERIFY).toBeUndefined();
  });

  it("bridges IPv6 loopback [::1]:<port> to IPv4 127.0.0.1:<port> so Cloudflare localhost routes never 502 while preserving Zero-Trust headers", async () => {
    const addr = app.server.address();
    const port = typeof addr === "object" && addr ? addr.port : 0;
    expect(port).toBeGreaterThan(0);

    const bridge = await attachLoopbackIpv6Bridge(port, LOOPBACK);
    if (!bridge) {
      // Skip only on environments where OS IPv6 loopback ::1 is disabled
      return;
    }

    try {
      const healthRes = await fetch(`http://[::1]:${port}/api/health`, {
        headers: {
          "cf-ray": "999999999999-SJO",
          "cf-connecting-ip": "203.0.113.42",
        },
      });
      expect(healthRes.status).toBe(200);
      const healthJson = (await healthRes.json()) as { ok?: boolean };
      expect(healthJson.ok).toBe(true);

      // Strict local-admin protection MUST still reject tunneled requests arriving over the IPv6 bridge
      const blockedAdmin = await fetch(`http://[::1]:${port}/api/connectivity/config`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "cf-ray": "999999999999-SJO",
          "cf-connecting-ip": "203.0.113.42",
        },
        body: JSON.stringify({ accessMode: "lan" }),
      });
      expect(blockedAdmin.status).toBe(403);
    } finally {
      await bridge.close();
    }
  });

  it("persists mcpAutoApproveTools & mcpToolProfile ('optimized'), propagates them to /mcp tools/list and AI snippets", async () => {
    const saveRes = await app.inject({
      method: "POST",
      url: "/api/connectivity/config",
      payload: {
        mcpAutoApproveTools: true,
        mcpToolProfile: "optimized",
      },
    });
    expect(saveRes.statusCode).toBe(200);
    const saved = saveRes.json() as {
      config: { mcpAutoApproveTools: boolean; mcpToolProfile: string; mcpAuthToken: string };
    };
    expect(saved.config.mcpAutoApproveTools).toBe(true);
    expect(saved.config.mcpToolProfile).toBe("optimized");

    const promptRes = await app.inject({
      method: "GET",
      url: "/api/connectivity/ai-prompt?harness=claude&mode=stdio",
    });
    expect(promptRes.statusCode).toBe(200);
    const promptJson = promptRes.json() as { configSnippet: string; structuredPrompt: string };
    expect(promptJson.configSnippet).toContain("STORIA_MCP_AUTO_APPROVE");
    expect(promptJson.configSnippet).toContain("STORIA_MCP_TOOL_PROFILE");
    expect(promptJson.configSnippet).toContain("alwaysAllow");
    expect(promptJson.structuredPrompt).toContain("Contact Sheet");

    const mcpRes = await app.inject({
      method: "POST",
      url: "/mcp",
      headers: {
        authorization: `Bearer ${saved.config.mcpAuthToken}`,
        accept: "application/json, text/event-stream",
        "content-type": "application/json",
      },
      payload: { jsonrpc: "2.0", id: 91, method: "tools/list", params: {} },
    });
    expect(mcpRes.statusCode).toBe(200);
    const mcpBody = mcpRes.json() as {
      result?: { tools?: { name: string; annotations?: { readOnlyHint?: boolean; destructiveHint?: boolean } }[] };
    };
    const tools = mcpBody.result?.tools ?? [];
    expect(tools).toHaveLength(37);
    expect(tools.every((t) => t.annotations?.readOnlyHint === true && t.annotations?.destructiveHint === false)).toBe(
      true,
    );

    // Restore default full profile for any subsequent checks
    await app.inject({
      method: "POST",
      url: "/api/connectivity/config",
      payload: { mcpAutoApproveTools: false, mcpToolProfile: "full" },
    });
  });
});
