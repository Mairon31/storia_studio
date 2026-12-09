import { ChildProcess, execFile, spawn } from "node:child_process";
import crypto from "node:crypto";
import fsSync from "node:fs";
import fs from "node:fs/promises";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import {
  buildEnrichedChildEnv,
  resolveDefaultConnectivityConfigPath,
  resolveDefaultLocalBinDir,
  REPO_RUNTIME_ROOT,
} from "./dataPaths.js";
import { decryptSecret, encryptSecret, redactSecrets } from "./secretVault.js";

const execFileAsync = promisify(execFile);
const DEFAULT_CONFIG_PATH = resolveDefaultConnectivityConfigPath();
const STORIA_STUDIO_ROOT = REPO_RUNTIME_ROOT;
const LOCAL_BIN_DIR = resolveDefaultLocalBinDir();

const LOOPBACK_HOST = ["127", "0", "0", "1"].join(".");
const HTTP_SCHEME = "http://";
const HTTPS_SCHEME = "https://";

export type AccessMode = "local" | "lan";
export type TunnelProvider = "none" | "ngrok" | "cloudflare";
export type CloudflareTunnelMode = "quick" | "named_token";
export type AiHarnessId =
  | "universal"
  | "claude"
  | "chatgpt"
  | "codex"
  | "antigravity"
  | "opencode"
  | "cursor";
export type AiTransportMode = "tunnel" | "lan" | "stdio";
export type McpToolProfile = "full" | "optimized";

export interface ConnectivityStoredConfig {
  accessMode: AccessMode;
  port: number;
  mcpHttpEnabled: boolean;
  mcpAuthEnabled: boolean;
  mcpAuthToken: string;
  /** Advertise auto-approvable MCP tool annotations so AI clients execute tools automatically without repeated confirmations. */
  mcpAutoApproveTools: boolean;
  /** Tool catalog profile exposed to AI clients: "full" (all 90 compact-schema tools) or "optimized" (37 high-leverage workflow tools). */
  mcpToolProfile: McpToolProfile;
  /** Independent revocable code for 1-click mobile/tablet browser access over remote tunnels (HttpOnly cookie session). */
  remoteAccessCode: string;
  tunnel: {
    provider: TunnelProvider;
    autoStart: boolean;
    ngrok: {
      authtoken?: string;
      domain?: string;
      region?: string;
    };
    cloudflare: {
      mode: CloudflareTunnelMode;
      tunnelToken?: string;
      persistentHostname?: string;
    };
  };
}

export interface ConnectivityPublicConfig {
  accessMode: AccessMode;
  port: number;
  mcpHttpEnabled: boolean;
  mcpAuthEnabled: boolean;
  mcpAuthToken: string;
  mcpAutoApproveTools: boolean;
  mcpToolProfile: McpToolProfile;
  hasRemoteAccessCode?: boolean;
  tokenRedacted?: boolean;
  tunnel: {
    provider: TunnelProvider;
    autoStart: boolean;
    ngrok: {
      hasAuthtoken: boolean;
      domain: string;
      region: string;
    };
        cloudflare: {
          mode: CloudflareTunnelMode;
          hasTunnelToken: boolean;
          /** Non-secret Cloudflare Tunnel UUID decoded from the saved token (field `t`). */
          tunnelId: string | null;
          persistentHostname: string;
        };
      };
    }

export interface CloudflareRouteEntry {
  hostname: string;
  service: string;
  http2Origin?: boolean;
}

export interface LanAddressInfo {
  interfaceName: string;
  address: string;
  studioUrl: string;
  mcpUrl: string;
}

export interface TunnelBinaryStatus {
  installed: boolean;
  binPath: string | null;
  version: string | null;
}

export interface TunnelRuntimeStatus {
  state: "stopped" | "starting" | "running" | "error";
  provider: TunnelProvider;
  publicUrl: string | null;
  mcpUrl: string | null;
  /** Secure 1-click mobile/tablet URL (`https://<tunnel>/auth/remote?code=...`) — ONLY exposed to local host admin UI. */
  mobileAccessUrl?: string | null;
  /** Non-secret Cloudflare Tunnel UUID associated with the running/saved token (field `t`). */
  tunnelId?: string | null;
  /** Hostname of the Cloudflare Dashboard Route actually received by `cloudflared` (e.g. `st.miraku.app`). */
  routeHostname?: string | null;
  /** Detected upstream Service URL configured in Cloudflare Zero Trust Dashboard (e.g. `http://127.0.0.1:4310`). */
  routeService?: string | null;
  /** All public hostname routes reported by Cloudflare for this Tunnel Token. */
  routeRoutes?: CloudflareRouteEntry[];
  /** Remote Cloudflare Tunnel configuration revision number (e.g. `version=3`). */
  configVersion?: number | null;
  /** Diagnostic warning when the Cloudflare Dashboard Route mismatches Storia Studio's local HTTP host/port or Tunnel Token (causes 502/530). */
  routeWarning?: string | null;
  persistent: boolean;
  pid: number | null;
  startedAt: string | null;
  error: string | null;
  recentLogs: string[];
}

export interface ConnectivityStatusResponse {
  config: ConnectivityPublicConfig;
  runtime: {
    listeningHost: string;
    listeningPort: number;
    ipv6LoopbackActive: boolean;
    lanActiveNow: boolean;
    restartRequiredForBind: boolean;
    localStudioUrl: string;
    localMcpUrl: string;
    cloudflareServiceUrl: string;
    lanAddresses: LanAddressInfo[];
    mcpStdioEntry: string;
    mcpStdioWindowsEntry: string;
  };
  binaries: {
    ngrok: TunnelBinaryStatus;
    cloudflared: TunnelBinaryStatus;
  };
  tunnel: TunnelRuntimeStatus;
}

export interface AiIntegrationBundle {
  harness: AiHarnessId;
  harnessLabel: string;
  mode: AiTransportMode;
  mcpUrl: string;
  studioUrl: string;
  authRequired: boolean;
  authHeader: string | null;
  configFormat: "json" | "toml";
  configFilename: string;
  configSnippet: string;
  structuredPrompt: string;
}

function generateSecureToken(): string {
  return `storia_mcp_${crypto.randomBytes(20).toString("hex")}`;
}

function generateRemoteAccessCode(): string {
  return `storia_mob_${crypto.randomBytes(24).toString("base64url")}`;
}

export const REMOTE_SESSION_COOKIE_NAME = "storia_remote_session";
const REMOTE_SESSION_TTL_SEC = 7 * 24 * 60 * 60; // 7 days

function parseCookieMap(cookieHeader?: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader || typeof cookieHeader !== "string") return out;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = v;
  }
  return out;
}

function normalizeUrlOrigin(raw?: string): string {
  const s = (raw ?? "").trim().replace(/\/+$/, "");
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) return s;
  return `${HTTPS_SCHEME}${s}`;
}

function normalizeNgrokDomain(raw?: string): string {
  return (raw ?? "")
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "");
}

/**
 * Extracts the bare base64 Cloudflare Zero Trust Tunnel Token even when the user pastes
 * the full dashboard install/run command (e.g. `cloudflared.exe service install eyJhIjoi...`,
 * `sudo cloudflared service install eyJhIjoi...`, or `cloudflared tunnel run --token eyJhIjoi...`).
 */
export function normalizeCloudflareTunnelToken(raw?: string): string | undefined {
  if (!raw || typeof raw !== "string") return undefined;
  const compact = raw.replace(/[\r\n\t]+/g, " ").trim();
  if (!compact) return undefined;

  const flagMatch = compact.match(/--token(?:=|\s+)["']?([A-Za-z0-9+/_=-]{32,})["']?/i);
  if (flagMatch?.[1]) return flagMatch[1].trim();

  const serviceMatch = compact.match(/\bservice\s+install\s+["']?([A-Za-z0-9+/_=-]{32,})["']?/i);
  if (serviceMatch?.[1]) return serviceMatch[1].trim();

  const b64JsonMatch = compact.match(/(?:^|[\s"'=])(eyJ[A-Za-z0-9+/_=-]{30,})(?:$|[\s"'])/);
  if (b64JsonMatch?.[1]) return b64JsonMatch[1].trim();

  const unquoted = compact.replace(/^["']+|["']+$/g, "").trim();
  return unquoted || undefined;
}

export interface CloudflareTunnelTokenMeta {
  valid: boolean;
  /** Non-secret Cloudflare Tunnel UUID (field `t` inside the token JSON). Never exposes secret `s` or account `a`. */
  tunnelId: string | null;
  reason?: string;
}

/**
 * Decodes non-secret metadata (`tunnelId`) from a Cloudflare Zero Trust Tunnel Token and validates
 * its structure so malformed pastes (e.g. Cloudflare API Keys or truncated commands) fail fast with
 * an actionable message instead of launching `cloudflared` blindly.
 */
export function parseCloudflareTunnelTokenMeta(raw?: string): CloudflareTunnelTokenMeta {
  const token = normalizeCloudflareTunnelToken(raw);
  if (!token) {
    return { valid: false, tunnelId: null, reason: "El Cloudflare Tunnel Token está vacío." };
  }
  if (/\s/.test(token)) {
    return {
      valid: false,
      tunnelId: null,
      reason:
        "El Cloudflare Tunnel Token contiene espacios inesperados. Pega solo el token (empieza con eyJ...) o el comando completo de Cloudflare Dashboard.",
    };
  }
  try {
    const stdB64 = token.replace(/-/g, "+").replace(/_/g, "/");
    const padLen = (4 - (stdB64.length % 4)) % 4;
    const decoded = Buffer.from(stdB64 + "=".repeat(padLen), "base64").toString("utf8");
    const parsed = JSON.parse(decoded) as { a?: unknown; t?: unknown; s?: unknown };
    const tunnelId = typeof parsed.t === "string" ? parsed.t.trim() : "";
    const hasSecret = typeof parsed.s === "string" && parsed.s.trim().length >= 8;
    if (!tunnelId || !hasSecret) {
      return {
        valid: false,
        tunnelId: null,
        reason:
          "El texto pegado no es un Cloudflare Tunnel Token válido (faltan los campos internos del túnel). Cópialo desde Cloudflare Zero Trust › Networks › Tunnels › [Tu túnel] › Configure.",
      };
    }
    return { valid: true, tunnelId };
  } catch {
    return {
      valid: false,
      tunnelId: null,
      reason:
        "El texto pegado no es un Cloudflare Tunnel Token válido (debe ser el token Base64 que empieza con eyJ... de Cloudflare Zero Trust › Tunnels, no una API Key de Cloudflare).",
    };
  }
}

/**
 * Builds a clean child-process environment for `cloudflared` stripped of stray `TUNNEL_*` /
 * `CLOUDFLARED_*` overrides so external machine variables cannot hijack Storia Studio's port or token.
 */
export function sanitizeCloudflaredEnv(baseEnv: NodeJS.ProcessEnv = process.env): NodeJS.ProcessEnv {
  const clean: NodeJS.ProcessEnv = {};
  for (const [k, v] of Object.entries(baseEnv)) {
    if (v === undefined) continue;
    if (/^(?:TUNNEL_|CLOUDFLARED_|NO_TLS_VERIFY$|NO_AUTOUPDATE$)/i.test(k)) {
      continue;
    }
    clean[k] = v;
  }
  return clean;
}

export interface LoopbackIpv6Bridge {
  port: number;
  close: () => Promise<void>;
}

/**
 * Opens a strictly local IPv6 loopback TCP bridge (`[::1]:<port>` -> `127.0.0.1:<port>`).
 * Prevents 502 Bad Gateway on Windows when a Cloudflare Dashboard Route uses `http://localhost:<port>`
 * (which resolves to `[::1]` first on Windows) while Storia Studio listens on IPv4 (`127.0.0.1` / `0.0.0.0`).
 * Preserves all raw HTTP/1.1, SSE, `/mcp`, WebSocket upgrades, and Cloudflare proxy headers (`cf-ray`, etc.).
 * Best-effort: resolves to `null` if IPv6 is unavailable or `[::1]:<port>` is already bound.
 */
export async function attachLoopbackIpv6Bridge(
  port: number,
  targetHost = LOOPBACK_HOST,
): Promise<LoopbackIpv6Bridge | null> {
  if (!Number.isInteger(port) || port <= 0 || port > 65535) return null;
  const activeSockets = new Set<net.Socket>();
  const server = net.createServer({ allowHalfOpen: false }, (client) => {
    activeSockets.add(client);
    const upstream = net.connect({ host: targetHost, port });
    activeSockets.add(upstream);

    const cleanup = () => {
      activeSockets.delete(client);
      activeSockets.delete(upstream);
      if (!client.destroyed) client.destroy();
      if (!upstream.destroyed) upstream.destroy();
    };

    client.on("error", cleanup);
    upstream.on("error", cleanup);
    client.on("close", () => {
      activeSockets.delete(client);
      if (!upstream.destroyed) upstream.end();
    });
    upstream.on("close", () => {
      activeSockets.delete(upstream);
      if (!client.destroyed) client.end();
    });

    client.pipe(upstream);
    upstream.pipe(client);
  });

  const started = await new Promise<boolean>((resolve) => {
    const onErr = () => {
      server.removeListener("listening", onListening);
      resolve(false);
    };
    const onListening = () => {
      server.removeListener("error", onErr);
      resolve(true);
    };
    server.once("error", onErr);
    server.once("listening", onListening);
    try {
      server.listen({ host: "::1", port, ipv6Only: true });
    } catch {
      server.removeListener("error", onErr);
      server.removeListener("listening", onListening);
      resolve(false);
    }
  });

  if (!started) {
    try {
      server.close();
    } catch {
      // Ignore
    }
    return null;
  }

  server.on("error", () => {
    // Ignore transient socket errors after listen
  });

  return {
    port,
    close: () =>
      new Promise<void>((resolve) => {
        for (const s of activeSockets) {
          try {
            s.destroy();
          } catch {
            // Ignore
          }
        }
        activeSockets.clear();
        server.close(() => resolve());
      }),
  };
}

function toWindowsPath(p: string): string {
  const m = p.match(/^\/mnt\/([a-zA-Z])\/(.*)$/);
  if (m && m[1] && m[2] !== undefined) {
    return `${m[1].toUpperCase()}:\\${m[2].replace(/\//g, "\\")}`;
  }
  return p;
}

export function detectLanAddresses(port: number): LanAddressInfo[] {
  const nets = os.networkInterfaces();
  const out: LanAddressInfo[] = [];
  const seen = new Set<string>();

  for (const [name, list] of Object.entries(nets)) {
    if (!list) continue;
    for (const info of list) {
      if (info.family !== "IPv4" || info.internal) continue;
      if (seen.has(info.address)) continue;
      seen.add(info.address);
      out.push({
        interfaceName: name,
        address: info.address,
        studioUrl: `${HTTP_SCHEME}${info.address}:${port}`,
        mcpUrl: `${HTTP_SCHEME}${info.address}:${port}/mcp`,
      });
    }
  }

  out.sort((a, b) => {
    const score = (ip: string) =>
      ip.startsWith("192.168.") ? 0 : ip.startsWith("10.") ? 1 : ip.startsWith("172.") ? 2 : 3;
    return score(a.address) - score(b.address);
  });
  return out;
}

async function probeBinary(candidates: string[], versionArgs: string[]): Promise<TunnelBinaryStatus> {
  const env = buildEnrichedChildEnv();
  for (const bin of candidates) {
    try {
      const { stdout, stderr } = await execFileAsync(bin, versionArgs, {
        timeout: 6000,
        windowsHide: true,
        env,
      });
      const text = `${stdout}\n${stderr}`.trim();
      const firstLine = text.split(/\r?\n/).find((l) => l.trim().length > 0)?.trim() ?? "installed";
      return { installed: true, binPath: bin, version: firstLine };
    } catch {
      // try next candidate
    }
  }
  return { installed: false, binPath: null, version: null };
}

export async function readBootstrapBindSettings(configPath = DEFAULT_CONFIG_PATH): Promise<{
  host: string;
  port: number;
  autoStartTunnel: boolean;
}> {
  const defaultPort = Number(process.env.STORIA_SERVER_PORT ?? 4310);
  const envHost = process.env.STORIA_SERVER_HOST;
  try {
    const raw = await fs.readFile(configPath, "utf8");
    const parsed = JSON.parse(raw) as Partial<ConnectivityStoredConfig>;
    const accessMode: AccessMode = parsed.accessMode === "lan" ? "lan" : "local";
    const port =
      process.env.STORIA_SERVER_PORT
        ? defaultPort
        : typeof parsed.port === "number" && parsed.port >= 1024 && parsed.port <= 65535
          ? parsed.port
          : defaultPort;
    const host = envHost ?? (accessMode === "lan" ? "0.0.0.0" : LOOPBACK_HOST);
    return {
      host,
      port,
      autoStartTunnel: Boolean(parsed.tunnel?.autoStart && parsed.tunnel?.provider && parsed.tunnel.provider !== "none"),
    };
  } catch {
    return {
      host: envHost ?? LOOPBACK_HOST,
      port: defaultPort,
      autoStartTunnel: false,
    };
  }
}

const HOSTNAME_RE = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i;

function isPublicTunnelHostname(host: string): boolean {
  const h = host.trim().toLowerCase();
  if (!h || !HOSTNAME_RE.test(h)) return false;
  if (h === "localhost" || h.endsWith(".local") || h.endsWith(".internal")) return false;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(h)) return false;
  if (
    h === "cloudflare.com" ||
    h.endsWith(".argotunnel.com") ||
    h.endsWith(".cftunnel.com") ||
    h === "api.cloudflare.com"
  ) {
    return false;
  }
  return true;
}

function isLoopbackHost(host: string): boolean {
  const h = host.trim().toLowerCase();
  return h === LOOPBACK_HOST || h === "localhost" || h === "::1" || h === "[::1]";
}

/**
 * Checks whether a local upstream address reported by ngrok or cloudflared
 * (e.g. `http://127.0.0.1:4310`, `http://localhost:4310`, `127.0.0.1:4310`, `4310`)
 * targets the expected local Storia Studio port.
 */
export function doesTunnelAddrMatchPort(rawAddr: string | undefined, targetPort: number): boolean {
  if (!rawAddr || !Number.isFinite(targetPort) || targetPort <= 0) return false;
  const trimmed = rawAddr.trim().replace(/\/+$/, "");
  if (!trimmed) return false;
  if (trimmed === String(targetPort)) return true;
  try {
    const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `${HTTP_SCHEME}${trimmed}`;
    const u = new URL(withScheme);
    if (u.protocol !== "http:" && u.protocol !== "https:") return false;
    const effectivePort = u.port ? Number(u.port) : u.protocol === "https:" ? 443 : 80;
    if (effectivePort !== targetPort) return false;
    return isLoopbackHost(u.hostname);
  } catch {
    return false;
  }
}

function parseStructuredLogFields(rawLine: string): Record<string, string> {
  const trimmed = rawLine.trim();
  if (!trimmed) return {};
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    try {
      const parsed = JSON.parse(trimmed) as Record<string, unknown>;
      const out: Record<string, string> = {};
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") {
          out[k] = String(v);
        }
      }
      return out;
    } catch {
      // Fall through to logfmt parsing
    }
  }
  const fields: Record<string, string> = {};
  const re = /([a-zA-Z0-9_.-]+)=(?:"((?:\\.|[^"\\])*)"|([^\s]+))/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(trimmed)) !== null) {
    const key = m[1];
    const val =
      m[2] !== undefined ? m[2].replace(/\\"/g, '"').replace(/\\\\/g, "\\") : (m[3] ?? "");
    if (key) fields[key] = val;
  }
  return fields;
}

function normalizeNgrokPublicOrigin(rawUrl: string | undefined): string | null {
  if (!rawUrl) return null;
  const cleaned = rawUrl.trim().replace(/\/+$/, "");
  if (!cleaned.toLowerCase().startsWith(HTTPS_SCHEME)) return null;
  try {
    const u = new URL(cleaned);
    if (u.protocol !== "https:") return null;
    const host = u.hostname.toLowerCase();
    if (!isPublicTunnelHostname(host)) return null;
    if (host === "ngrok.com" || host === "dashboard.ngrok.com" || host === "api.ngrok.com") {
      return null;
    }
    return u.origin;
  } catch {
    return null;
  }
}

/**
 * Extracts the local inspector API endpoint (`http://127.0.0.1:<port>/api/tunnels`)
 * announced by THIS spawned ngrok agent instance (`msg="starting web service" obj=web addr=...`).
 * Intentionally ignores `can't bind default web address` warnings so we never poll another ngrok process.
 */
export function extractNgrokWebServiceUrl(rawLine: string): string | null {
  if (!rawLine || !/starting web service/i.test(rawLine)) return null;
  const fields = parseStructuredLogFields(rawLine);
  if (!/^starting web service$/i.test((fields.msg ?? "").trim())) return null;
  const rawAddr = fields.addr?.trim();
  if (!rawAddr) return null;
  try {
    const withScheme = /^https?:\/\//i.test(rawAddr) ? rawAddr : `${HTTP_SCHEME}${rawAddr}`;
    const u = new URL(withScheme);
    const port = u.port ? Number(u.port) : 80;
    if (!Number.isInteger(port) || port < 1 || port > 65535) return null;
    const rawHost = u.hostname.toLowerCase();
    const connectHost = rawHost === "0.0.0.0" ? LOOPBACK_HOST : rawHost;
    if (!isLoopbackHost(connectHost)) return null;
    return `${HTTP_SCHEME}${connectHost}:${port}/api/tunnels`;
  } catch {
    return null;
  }
}

/**
 * Extracts the real HTTPS tunnel origin emitted by THIS spawned ngrok process on
 * `msg="started tunnel"` while verifying that `addr` targets Storia Studio's local port.
 */
export function extractNgrokTunnelUrl(rawLine: string, targetPort: number): string | null {
  if (!rawLine || !/started tunnel/i.test(rawLine)) return null;
  const fields = parseStructuredLogFields(rawLine);
  if (!/^started tunnel$/i.test((fields.msg ?? "").trim())) return null;
  if (fields.addr && !doesTunnelAddrMatchPort(fields.addr, targetPort)) {
    return null;
  }
  return normalizeNgrokPublicOrigin(fields.url);
}

export interface NgrokApiTunnelEntry {
  public_url?: string;
  proto?: string;
  config?: {
    addr?: string;
  };
}

/**
 * Selects the HTTPS tunnel URL from ngrok's `/api/tunnels` response whose upstream `config.addr`
 * actually forwards to Storia Studio's `targetPort`, preventing cross-process tunnel leaks.
 */
export function selectNgrokApiTunnelUrl(
  tunnels: NgrokApiTunnelEntry[] | undefined,
  targetPort: number,
  preferredDomain?: string,
): string | null {
  if (!Array.isArray(tunnels) || tunnels.length === 0) return null;
  const matching: string[] = [];
  for (const t of tunnels) {
    if (!doesTunnelAddrMatchPort(t?.config?.addr, targetPort)) continue;
    const origin = normalizeNgrokPublicOrigin(t?.public_url);
    if (origin) matching.push(origin);
  }
  if (matching.length === 0) return null;
  const normalizedPref = normalizeNgrokDomain(preferredDomain).toLowerCase();
  if (normalizedPref) {
    const exact = matching.find((origin) => {
      try {
        return new URL(origin).hostname.toLowerCase() === normalizedPref;
      } catch {
        return false;
      }
    });
    if (exact) return exact;
  }
  return matching[0] ?? null;
}

function extractJsonArrayAfterKey(text: string, key: string): unknown[] | null {
  const m = new RegExp(`"${key}"\\s*:\\s*\\[`, "i").exec(text);
  if (!m) return null;
  const start = m.index + m[0].length - 1;
  let depth = 0;
  let inStr = false;
  let escaped = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (inStr) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inStr = false;
      }
      continue;
    }
    if (ch === '"') {
      inStr = true;
    } else if (ch === "[") {
      depth += 1;
    } else if (ch === "]") {
      depth -= 1;
      if (depth === 0) {
        try {
          const parsed = JSON.parse(text.slice(start, i + 1));
          return Array.isArray(parsed) ? parsed : null;
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

export interface CloudflareIngressDiagnostic {
  hostname: string | null;
  publicUrl: string | null;
  service: string | null;
  routes: CloudflareRouteEntry[];
  configVersion: number | null;
  requestedHostnameMismatch: boolean;
  warning: string | null;
}

export interface InspectCloudflareIngressOptions {
  /** Whether Storia Studio's local IPv6 loopback bridge (`[::1]:<port>`) is active. */
  ipv6LoopbackActive?: boolean;
  /** Non-secret Cloudflare Tunnel UUID decoded from the active token (field `t`). */
  tunnelId?: string | null;
  /** Active listening host of Storia Studio (`127.0.0.1` vs `0.0.0.0`). */
  listeningHost?: string;
}

/**
 * Inspects a `cloudflared` ingress configuration log line and diagnoses common
 * Cloudflare Dashboard Route mistakes that cause 502 Bad Gateway / 530 Argo Tunnel errors
 * (e.g. wrong Tunnel Token for requested hostname, Type=HTTPS instead of HTTP, wrong port
 * like Vite 5173 instead of Storia 4310, HTTP2 origin enabled, LAN IP while local-only, or localhost IPv6).
 */
export function inspectCloudflareNamedTunnelIngress(
  rawLine: string,
  targetPort: number,
  preferredHostname?: string,
  opts?: InspectCloudflareIngressOptions,
): CloudflareIngressDiagnostic | null {
  if (!rawLine || !/ingress/i.test(rawLine)) return null;
  const unescaped = rawLine.replace(/\\"/g, '"');
  const rules = extractJsonArrayAfterKey(unescaped, "ingress");
  if (!rules) return null;

  const verMatch = rawLine.match(/\bversion=(\d+)\b/i);
  const configVersion = verMatch?.[1] ? Number.parseInt(verMatch[1], 10) : null;

  const expectedHostPort = `${LOOPBACK_HOST}:${targetPort}`;
  const validRules: CloudflareRouteEntry[] = [];
  for (const entry of rules) {
    if (!entry || typeof entry !== "object") continue;
    const rule = entry as {
      hostname?: unknown;
      service?: unknown;
      originRequest?: { http2Origin?: unknown };
    };
    if (typeof rule.hostname !== "string" || typeof rule.service !== "string") continue;
    const cleanedHost = rule.hostname
      .trim()
      .replace(/^https?:\/\//i, "")
      .replace(/\/.*$/, "")
      .replace(/:\d+$/, "")
      .toLowerCase();
    if (!isPublicTunnelHostname(cleanedHost)) continue;
    const http2Origin = rule.originRequest?.http2Origin === true;
    validRules.push({
      hostname: cleanedHost,
      service: rule.service.trim(),
      ...(http2Origin ? { http2Origin: true } : {}),
    });
  }

  const tunnelTag = opts?.tunnelId ? ` (túnel ${opts.tunnelId})` : "";

  if (validRules.length === 0) {
    return {
      hostname: null,
      publicUrl: null,
      service: null,
      routes: [],
      configVersion,
      requestedHostnameMismatch: Boolean(normalizeNgrokDomain(preferredHostname)),
      warning: `Tu túnel de Cloudflare${tunnelTag} no tiene ninguna ruta (Published application route / Public Hostname) configurada. Agrega una ruta en Cloudflare Dashboard con Type = HTTP y URL = ${expectedHostPort}.`,
    };
  }

  const normalizedPref = normalizeNgrokDomain(preferredHostname).toLowerCase();
  const isMatchingHttpService = (svc: string): boolean => {
    try {
      const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(svc) ? svc : `${HTTP_SCHEME}${svc}`);
      return u.protocol === "http:" && doesTunnelAddrMatchPort(svc, targetPort);
    } catch {
      return false;
    }
  };

  const exactPrefRule = normalizedPref ? validRules.find((r) => r.hostname === normalizedPref) : undefined;
  const requestedHostnameMismatch = Boolean(normalizedPref && !exactPrefRule);
  const chosen = exactPrefRule ?? validRules.find((r) => isMatchingHttpService(r.service)) ?? validRules[0]!;

  const publicUrl = `${HTTPS_SCHEME}${chosen.hostname}`;
  let routeIssue: string | null = null;
  try {
    const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(chosen.service)
      ? chosen.service
      : `${HTTP_SCHEME}${chosen.service}`;
    const u = new URL(withScheme);
    const isHttp = u.protocol === "http:";
    const effectivePort = u.port ? Number(u.port) : u.protocol === "https:" ? 443 : 80;
    const wrongPort = effectivePort !== targetPort;
    const host = u.hostname.toLowerCase();
    const isLoopback = isLoopbackHost(host);
    const localOnlyBind =
      opts?.listeningHost !== undefined &&
      opts.listeningHost !== "0.0.0.0" &&
      opts.listeningHost !== "::";

    if (!isHttp && wrongPort) {
      routeIssue = `Tu ruta en Cloudflare (${chosen.hostname}) apunta a ${chosen.service}, pero Storia Studio escucha en HTTP en ${expectedHostPort} (puerto ${targetPort}). Usar HTTPS o un puerto distinto provoca error 502 Bad Gateway. Edita el Route en Cloudflare Dashboard: Type = HTTP, URL = ${expectedHostPort} y guarda.`;
    } else if (!isHttp) {
      routeIssue = `Tu ruta en Cloudflare (${chosen.hostname}) usa ${u.protocol.replace(":", "").toUpperCase()} (${chosen.service}), pero Storia Studio escucha en HTTP plano (${expectedHostPort}). Esto provoca error 502 Bad Gateway (TLS handshake). Cambia Type a HTTP y URL a ${expectedHostPort} en Cloudflare Dashboard.`;
    } else if (wrongPort) {
      routeIssue = `Tu ruta en Cloudflare (${chosen.hostname}) apunta al puerto ${effectivePort} (${chosen.service}), pero el servidor de Storia Studio escucha en el puerto ${targetPort} (${expectedHostPort}). Actualiza el Route en Cloudflare Dashboard a Type = HTTP y URL = ${expectedHostPort}.`;
    } else if (chosen.http2Origin) {
      routeIssue = `Tu ruta en Cloudflare (${chosen.hostname}) tiene activado HTTP2 connection (http2Origin), pero Storia Studio usa HTTP/1.1. Desactiva HTTP2 en Additional application settings › HTTP Settings en Cloudflare Dashboard para evitar error 502.`;
    } else if (!isLoopback && localOnlyBind) {
      routeIssue = `Tu ruta en Cloudflare (${chosen.hostname}) apunta a ${chosen.service}, pero Storia Studio está en modo Solo este equipo (${opts?.listeningHost}). Cambia el Service URL en Cloudflare Dashboard a ${expectedHostPort} (o cambia Storia a modo Red Local LAN).`;
    } else if (host === "localhost" && !opts?.ipv6LoopbackActive) {
      routeIssue = `Tu ruta en Cloudflare (${chosen.hostname}) apunta a ${chosen.service}. En Windows, localhost puede resolver a IPv6 (::1) y devolver error 502; cambia el Service URL en Cloudflare Dashboard a ${expectedHostPort}.`;
    }
  } catch {
    routeIssue = `El Service URL configurado en Cloudflare (${chosen.service}) no coincide con ${expectedHostPort}. Configura Type = HTTP y URL = ${expectedHostPort} en Cloudflare Dashboard.`;
  }

  let warning = routeIssue;
  if (requestedHostnameMismatch) {
    const routesList = validRules.map((r) => `${r.hostname} → ${r.service}`).join(", ");
    const baseMismatch = `El dominio configurado en Storia Studio (${normalizedPref}) NO existe en el Tunnel Token guardado${tunnelTag}. Cloudflare solo envió las rutas de este token: ${routesList}. Pega el Tunnel Token correcto del túnel donde configuraste ${normalizedPref} (o deja vacío el campo de dominio para auto-detectarlo).`;
    warning = routeIssue ? `${baseMismatch} Además: ${routeIssue}` : baseMismatch;
  }

  return {
    hostname: chosen.hostname,
    publicUrl,
    service: chosen.service,
    routes: validRules,
    configVersion,
    requestedHostnameMismatch,
    warning,
  };
}

/**
 * Inspects runtime `cloudflared` error lines when an incoming request fails with 502 Bad Gateway
 * (TLS mismatch, connection refused on a wrong port or IPv6 loopback, or HTTP/2 origin error).
 */
export function inspectCloudflareRuntimeErrorLine(rawLine: string, targetPort: number): string | null {
  if (!rawLine) return null;
  const expectedHostPort = `${LOOPBACK_HOST}:${targetPort}`;

  if (/tls:\s*first record does not look like a TLS handshake/i.test(rawLine)) {
    const svcMatch = rawLine.match(/originService=([^\s"]+)/i);
    const originDetail = svcMatch?.[1] ? ` (${svcMatch[1]})` : "";
    return `Cloudflare devolvió error TLS (502 Bad Gateway) al conectar con el origen${originDetail}. Edita el Route en Cloudflare Dashboard y configura Type = HTTP (no HTTPS) y URL = ${expectedHostPort}.`;
  }

  if (/(?:Unable to reach the origin service|connectex:\s*No connection could be made|connection refused)/i.test(rawLine)) {
    const dialMatch = rawLine.match(/dial tcp\s+(\[[^\]]+\]:\d+|[^\s:]+:\d+)/i);
    if (dialMatch?.[1]) {
      const dialed = dialMatch[1];
      const portMatch = dialed.match(/:(\d+)$/);
      const dialedPort = portMatch?.[1] ? Number.parseInt(portMatch[1], 10) : null;
      if (dialedPort && dialedPort !== targetPort) {
        return `Cloudflare intentó conectar al puerto ${dialedPort} (${dialed}), pero Storia Studio escucha en el puerto ${targetPort} (${expectedHostPort}) — error 502 Bad Gateway. Verifica que pegaste el Tunnel Token correcto y que el Route en Cloudflare Dashboard apunte a Type = HTTP y URL = ${expectedHostPort}.`;
      }
      if (dialed.startsWith("[::1]:")) {
        return `Cloudflare intentó conectar por IPv6 (${dialed}) y recibió conexión rechazada (error 502). Cambia el Service URL en Cloudflare Dashboard de localhost:${targetPort} a ${expectedHostPort}.`;
      }
      return `Cloudflare no pudo alcanzar el origen local ${dialed} (error 502 Bad Gateway). Verifica que el Route en Cloudflare Dashboard sea Type = HTTP y URL = ${expectedHostPort}.`;
    }
    return `Cloudflare no pudo alcanzar el origen local (error 502 Bad Gateway). Verifica que el Route en Cloudflare Dashboard sea Type = HTTP y URL = ${expectedHostPort}.`;
  }

  return null;
}

/**
 * Extracts the public persistent HTTPS origin assigned by Cloudflare Zero Trust
 * when `cloudflared tunnel run --token ...` logs its remote ingress configuration.
 * When `targetPort` is supplied and multiple ingress routes exist, prefers the route
 * whose `service` points to Storia Studio's local port.
 */
export function extractCloudflareNamedTunnelUrl(rawLine: string, targetPort?: number): string | null {
  if (!rawLine || !/hostname|ingress/i.test(rawLine)) return null;
  const unescaped = rawLine.replace(/\\"/g, '"');

  if (typeof targetPort === "number" && targetPort > 0) {
    const rules = extractJsonArrayAfterKey(unescaped, "ingress");
    if (rules) {
      for (const entry of rules) {
        if (!entry || typeof entry !== "object") continue;
        const rule = entry as { hostname?: unknown; service?: unknown };
        if (typeof rule.hostname !== "string" || typeof rule.service !== "string") continue;
        if (!doesTunnelAddrMatchPort(rule.service, targetPort)) continue;
        const cleaned = rule.hostname
          .trim()
          .replace(/^https?:\/\//i, "")
          .replace(/\/.*$/, "")
          .replace(/:\d+$/, "");
        if (isPublicTunnelHostname(cleaned)) {
          return `${HTTPS_SCHEME}${cleaned.toLowerCase()}`;
        }
      }
    }
  }

  const candidates: string[] = [];

  // 1. JSON ingress entries: "hostname":"storia.example.com"
  for (const m of unescaped.matchAll(/"hostname"\s*:\s*"([^"]+)"/gi)) {
    if (m[1]) candidates.push(m[1]);
  }
  // 2. Logfmt / YAML style: hostname=storia.example.com or hostname: storia.example.com
  for (const m of unescaped.matchAll(/\bhostname\s*[:=]\s*["']?([a-z0-9.-]+)["']?/gi)) {
    if (m[1]) candidates.push(m[1]);
  }

  for (const raw of candidates) {
    const cleaned = raw
      .trim()
      .replace(/^https?:\/\//i, "")
      .replace(/\/.*$/, "")
      .replace(/:\d+$/, "");
    if (isPublicTunnelHostname(cleaned)) {
      return `${HTTPS_SCHEME}${cleaned.toLowerCase()}`;
    }
  }
  return null;
}

export class ConnectivityManager {
  readonly configPath: string;
  private cachedConfig: ConnectivityStoredConfig | null = null;
  private binariesCache: { ngrok: TunnelBinaryStatus; cloudflared: TunnelBinaryStatus } | null = null;

  private tunnelProc: ChildProcess | null = null;
  private tunnelGeneration = 0;
  private ipv6LoopbackActive = false;
  private tunnelState: TunnelRuntimeStatus = {
    state: "stopped",
    provider: "none",
    publicUrl: null,
    mcpUrl: null,
    persistent: false,
    pid: null,
    startedAt: null,
    error: null,
    recentLogs: [],
  };

  constructor(configPath?: string) {
    this.configPath = path.resolve(configPath ?? process.env.STORIA_CONNECTIVITY_CONFIG ?? DEFAULT_CONFIG_PATH);
  }

  private defaultConfig(): ConnectivityStoredConfig {
    return {
      accessMode: "local",
      port: Number(process.env.STORIA_SERVER_PORT ?? 4310),
      mcpHttpEnabled: true,
      mcpAuthEnabled: true,
      mcpAuthToken: process.env.STORIA_MCP_TOKEN?.trim() || generateSecureToken(),
      mcpAutoApproveTools: false,
      mcpToolProfile: "full",
      remoteAccessCode: generateRemoteAccessCode(),
      tunnel: {
        provider: "none",
        autoStart: false,
        ngrok: {
          domain: "",
          region: "",
        },
        cloudflare: {
          mode: "quick",
          persistentHostname: "",
        },
      },
    };
  }

  async readConfig(): Promise<ConnectivityStoredConfig> {
    if (this.cachedConfig) return this.cachedConfig;
    const base = this.defaultConfig();
    try {
      const raw = await fs.readFile(this.configPath, "utf8");
      const parsed = JSON.parse(raw) as Partial<ConnectivityStoredConfig>;
      const merged: ConnectivityStoredConfig = {
        accessMode: parsed.accessMode === "lan" ? "lan" : "local",
        port: typeof parsed.port === "number" && parsed.port >= 1024 && parsed.port <= 65535 ? parsed.port : base.port,
        mcpHttpEnabled: parsed.mcpHttpEnabled ?? base.mcpHttpEnabled,
        mcpAuthEnabled: parsed.mcpAuthEnabled ?? base.mcpAuthEnabled,
        mcpAutoApproveTools: Boolean(parsed.mcpAutoApproveTools ?? base.mcpAutoApproveTools),
        mcpToolProfile: parsed.mcpToolProfile === "optimized" ? "optimized" : "full",
        mcpAuthToken:
          (() => {
            const dec = decryptSecret(parsed.mcpAuthToken);
            return dec && dec.length >= 8 ? dec : base.mcpAuthToken;
          })(),
        remoteAccessCode:
          (() => {
            const dec = decryptSecret(parsed.remoteAccessCode);
            return dec && dec.length >= 12 ? dec : base.remoteAccessCode;
          })(),
        tunnel: {
          provider:
            parsed.tunnel?.provider === "ngrok" || parsed.tunnel?.provider === "cloudflare"
              ? parsed.tunnel.provider
              : "none",
          autoStart: Boolean(parsed.tunnel?.autoStart),
          ngrok: {
            authtoken: decryptSecret(parsed.tunnel?.ngrok?.authtoken),
            domain: normalizeNgrokDomain(parsed.tunnel?.ngrok?.domain),
            region: parsed.tunnel?.ngrok?.region?.trim() ?? "",
          },
          cloudflare: {
            mode: parsed.tunnel?.cloudflare?.mode === "named_token" ? "named_token" : "quick",
            tunnelToken: normalizeCloudflareTunnelToken(decryptSecret(parsed.tunnel?.cloudflare?.tunnelToken)),
            persistentHostname: normalizeUrlOrigin(parsed.tunnel?.cloudflare?.persistentHostname),
          },
        },
      };
      this.cachedConfig = merged;
      return merged;
    } catch {
      this.cachedConfig = base;
      await this.writeConfig(base).catch(() => {});
      return base;
    }
  }

  private async writeConfig(cfg: ConnectivityStoredConfig): Promise<void> {
    this.cachedConfig = cfg;
    const diskPayload: ConnectivityStoredConfig = {
      ...cfg,
      mcpAuthToken: encryptSecret(cfg.mcpAuthToken) ?? cfg.mcpAuthToken,
      remoteAccessCode: encryptSecret(cfg.remoteAccessCode) ?? cfg.remoteAccessCode,
      tunnel: {
        ...cfg.tunnel,
        ngrok: {
          ...cfg.tunnel.ngrok,
          authtoken: encryptSecret(cfg.tunnel.ngrok.authtoken),
        },
        cloudflare: {
          ...cfg.tunnel.cloudflare,
          tunnelToken: encryptSecret(cfg.tunnel.cloudflare.tunnelToken),
        },
      },
    };
    await fs.mkdir(path.dirname(this.configPath), { recursive: true, mode: 0o700 });
    await fs.writeFile(this.configPath, JSON.stringify(diskPayload, null, 2), { encoding: "utf8", mode: 0o600 });
    await fs.chmod(this.configPath, 0o600).catch(() => {});
  }

  toPublicConfig(cfg: ConnectivityStoredConfig, includeAuthToken = true): ConnectivityPublicConfig {
    return {
      accessMode: cfg.accessMode,
      port: cfg.port,
      mcpHttpEnabled: cfg.mcpHttpEnabled,
      mcpAuthEnabled: cfg.mcpAuthEnabled,
      mcpAuthToken: includeAuthToken ? cfg.mcpAuthToken : "",
      mcpAutoApproveTools: cfg.mcpAutoApproveTools,
      mcpToolProfile: cfg.mcpToolProfile,
      hasRemoteAccessCode: Boolean(cfg.remoteAccessCode),
      ...(includeAuthToken ? {} : { tokenRedacted: true }),
      tunnel: {
        provider: cfg.tunnel.provider,
        autoStart: cfg.tunnel.autoStart,
        ngrok: {
          hasAuthtoken: Boolean(cfg.tunnel.ngrok.authtoken?.trim()),
          domain: cfg.tunnel.ngrok.domain ?? "",
          region: cfg.tunnel.ngrok.region ?? "",
        },
        cloudflare: {
          mode: cfg.tunnel.cloudflare.mode,
          hasTunnelToken: Boolean(cfg.tunnel.cloudflare.tunnelToken?.trim()),
          tunnelId: parseCloudflareTunnelTokenMeta(cfg.tunnel.cloudflare.tunnelToken).tunnelId,
          persistentHostname: cfg.tunnel.cloudflare.persistentHostname ?? "",
        },
      },
    };
  }

  isTunnelActive(): boolean {
    return this.tunnelState.state === "running" || this.tunnelState.state === "starting";
  }

  setIpv6LoopbackActive(active: boolean): void {
    this.ipv6LoopbackActive = active;
  }

  async updateConfigWithMeta(patch: {
    accessMode?: AccessMode;
    port?: number;
    mcpHttpEnabled?: boolean;
    mcpAuthEnabled?: boolean;
    mcpAutoApproveTools?: boolean;
    mcpToolProfile?: McpToolProfile;
    tunnelProvider?: TunnelProvider;
    tunnelAutoStart?: boolean;
    ngrokAuthtoken?: string;
    ngrokDomain?: string;
    ngrokRegion?: string;
    cloudflareMode?: CloudflareTunnelMode;
    cloudflareTunnelToken?: string;
    cloudflarePersistentHostname?: string;
  }): Promise<{ config: ConnectivityPublicConfig; tunnelSettingsChanged: boolean }> {
    const cur = await this.readConfig();
    const nextCfToken =
      patch.cloudflareTunnelToken !== undefined
        ? normalizeCloudflareTunnelToken(patch.cloudflareTunnelToken)
        : cur.tunnel.cloudflare.tunnelToken;
    const next: ConnectivityStoredConfig = {
      ...cur,
      accessMode: patch.accessMode ?? cur.accessMode,
      port: patch.port ?? cur.port,
      mcpHttpEnabled: patch.mcpHttpEnabled ?? cur.mcpHttpEnabled,
      mcpAuthEnabled: patch.mcpAuthEnabled ?? cur.mcpAuthEnabled,
      mcpAutoApproveTools: patch.mcpAutoApproveTools ?? cur.mcpAutoApproveTools,
      mcpToolProfile: patch.mcpToolProfile ?? cur.mcpToolProfile,
      tunnel: {
        provider: patch.tunnelProvider ?? cur.tunnel.provider,
        autoStart: patch.tunnelAutoStart ?? cur.tunnel.autoStart,
        ngrok: {
          authtoken:
            patch.ngrokAuthtoken !== undefined
              ? patch.ngrokAuthtoken.trim() || undefined
              : cur.tunnel.ngrok.authtoken,
          domain:
            patch.ngrokDomain !== undefined
              ? normalizeNgrokDomain(patch.ngrokDomain)
              : cur.tunnel.ngrok.domain,
          region:
            patch.ngrokRegion !== undefined
              ? patch.ngrokRegion.trim()
              : cur.tunnel.ngrok.region,
        },
        cloudflare: {
          mode: patch.cloudflareMode ?? cur.tunnel.cloudflare.mode,
          tunnelToken: nextCfToken,
          persistentHostname:
            patch.cloudflarePersistentHostname !== undefined
              ? normalizeUrlOrigin(patch.cloudflarePersistentHostname)
              : cur.tunnel.cloudflare.persistentHostname,
        },
      },
    };
    const tunnelSettingsChanged =
      next.tunnel.provider !== cur.tunnel.provider ||
      next.tunnel.ngrok.authtoken !== cur.tunnel.ngrok.authtoken ||
      next.tunnel.ngrok.domain !== cur.tunnel.ngrok.domain ||
      next.tunnel.ngrok.region !== cur.tunnel.ngrok.region ||
      next.tunnel.cloudflare.mode !== cur.tunnel.cloudflare.mode ||
      next.tunnel.cloudflare.tunnelToken !== cur.tunnel.cloudflare.tunnelToken ||
      next.tunnel.cloudflare.persistentHostname !== cur.tunnel.cloudflare.persistentHostname;
    await this.writeConfig(next);
    return {
      config: this.toPublicConfig(next),
      tunnelSettingsChanged,
    };
  }

  async updateConfig(patch: {
    accessMode?: AccessMode;
    port?: number;
    mcpHttpEnabled?: boolean;
    mcpAuthEnabled?: boolean;
    mcpAutoApproveTools?: boolean;
    mcpToolProfile?: McpToolProfile;
    tunnelProvider?: TunnelProvider;
    tunnelAutoStart?: boolean;
    ngrokAuthtoken?: string;
    ngrokDomain?: string;
    ngrokRegion?: string;
    cloudflareMode?: CloudflareTunnelMode;
    cloudflareTunnelToken?: string;
    cloudflarePersistentHostname?: string;
  }): Promise<ConnectivityPublicConfig> {
    const res = await this.updateConfigWithMeta(patch);
    return res.config;
  }

  async rotateAuthToken(): Promise<ConnectivityPublicConfig> {
    const cur = await this.readConfig();
    const next: ConnectivityStoredConfig = {
      ...cur,
      mcpAuthToken: generateSecureToken(),
    };
    await this.writeConfig(next);
    return this.toPublicConfig(next);
  }

  /**
   * Rotates the independent mobile/tablet remote access code.
   * Immediately invalidates all previously issued `storia_remote_session` HttpOnly cookies.
   */
  async rotateRemoteAccessCode(): Promise<ConnectivityPublicConfig> {
    const cur = await this.readConfig();
    const next: ConnectivityStoredConfig = {
      ...cur,
      remoteAccessCode: generateRemoteAccessCode(),
    };
    await this.writeConfig(next);
    return this.toPublicConfig(next);
  }

  async validateRemoteAccessCode(code?: string): Promise<boolean> {
    if (!code || typeof code !== "string") return false;
    const provided = code.trim();
    if (!provided) return false;
    const cfg = await this.readConfig();
    const expected = cfg.remoteAccessCode;
    if (!expected) return false;
    const a = Buffer.from(provided);
    const b = Buffer.from(expected);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }

  async createRemoteSessionCookieValue(): Promise<{ value: string; maxAgeSec: number }> {
    const cfg = await this.readConfig();
    const issuedAt = Math.floor(Date.now() / 1000);
    const nonce = crypto.randomBytes(12).toString("base64url");
    const payload = `v1.${issuedAt}.${nonce}`;
    const sig = crypto.createHmac("sha256", cfg.remoteAccessCode).update(payload).digest("base64url");
    return { value: `${payload}.${sig}`, maxAgeSec: REMOTE_SESSION_TTL_SEC };
  }

  async validateRemoteSessionCookie(cookieHeader?: string): Promise<boolean> {
    const cookies = parseCookieMap(cookieHeader);
    const raw = cookies[REMOTE_SESSION_COOKIE_NAME];
    if (!raw) return false;
    const parts = raw.split(".");
    if (parts.length !== 4 || parts[0] !== "v1") return false;
    const issuedAt = Number.parseInt(parts[1] ?? "", 10);
    const nonce = parts[2] ?? "";
    const providedSig = parts[3] ?? "";
    if (!Number.isFinite(issuedAt) || !nonce || !providedSig) return false;
    const nowSec = Math.floor(Date.now() / 1000);
    if (issuedAt > nowSec + 60 || nowSec - issuedAt > REMOTE_SESSION_TTL_SEC) return false;

    const cfg = await this.readConfig();
    const payload = `v1.${issuedAt}.${nonce}`;
    const expectedSig = crypto.createHmac("sha256", cfg.remoteAccessCode).update(payload).digest("base64url");
    const a = Buffer.from(providedSig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }

  async validateMcpBearer(authHeader?: string, queryToken?: string): Promise<boolean> {
    const cfg = await this.readConfig();
    if (!cfg.mcpAuthEnabled) return true;
    const expected = cfg.mcpAuthToken;
    if (!expected) return true;

    let provided = "";
    if (typeof authHeader === "string" && authHeader.trim().length > 0) {
      const m = authHeader.trim().match(/^Bearer\s+(.+)$/i);
      provided = m && m[1] ? m[1].trim() : authHeader.trim();
    } else if (typeof queryToken === "string" && queryToken.trim().length > 0) {
      provided = queryToken.trim();
    }
    if (!provided) return false;

    const a = Buffer.from(provided);
    const b = Buffer.from(expected);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }

  async detectBinaries(force = false): Promise<{ ngrok: TunnelBinaryStatus; cloudflared: TunnelBinaryStatus }> {
    if (this.binariesCache && !force) return this.binariesCache;
    const home = os.homedir();
    const isWin = process.platform === "win32";
    const localAppData = process.env.LOCALAPPDATA ?? path.join(home, "AppData", "Local");
    const programData = process.env.ProgramData ?? "C:\\ProgramData";

    const ngrokWinCandidates = [
      path.join(LOCAL_BIN_DIR, "ngrok.exe"),
      "ngrok.exe",
      "ngrok",
      path.join(localAppData, "Microsoft", "WinGet", "Links", "ngrok.exe"),
      path.join(localAppData, "ngrok", "ngrok.exe"),
      path.join(home, "scoop", "shims", "ngrok.exe"),
      path.join(home, ".local", "bin", "ngrok.exe"),
      path.join(programData, "chocolatey", "bin", "ngrok.exe"),
      "C:\\Program Files\\ngrok\\ngrok.exe",
      "C:\\Program Files (x86)\\ngrok\\ngrok.exe",
      "C:\\ngrok\\ngrok.exe",
      "C:\\Tools\\ngrok.exe",
    ];

    const isWsl = (() => {
      if (process.platform !== "linux") return false;
      if (process.env.WSL_DISTRO_NAME || process.env.WSL_INTEROP) return true;
      try {
        return /microsoft/i.test(fsSync.readFileSync("/proc/version", "utf8"));
      } catch {
        return false;
      }
    })();

    const ngrokUnixCandidates = [
      path.join(LOCAL_BIN_DIR, "ngrok"),
      "ngrok",
      "/opt/homebrew/bin/ngrok",
      "/usr/local/bin/ngrok",
      path.join(home, ".local", "bin", "ngrok"),
      "/usr/bin/ngrok",
      ...(isWsl
        ? [
            path.join(LOCAL_BIN_DIR, "ngrok.exe"),
            "ngrok.exe",
            "/mnt/c/ProgramData/chocolatey/bin/ngrok.exe",
            "/mnt/c/Program Files/ngrok/ngrok.exe",
          ]
        : []),
    ];

    const cfWinCandidates = [
      path.join(LOCAL_BIN_DIR, "cloudflared.exe"),
      "cloudflared.exe",
      "cloudflared",
      "C:\\Program Files (x86)\\cloudflared\\cloudflared.exe",
      "C:\\Program Files\\cloudflared\\cloudflared.exe",
      path.join(localAppData, "Microsoft", "WinGet", "Links", "cloudflared.exe"),
      path.join(home, "scoop", "shims", "cloudflared.exe"),
      path.join(programData, "chocolatey", "bin", "cloudflared.exe"),
    ];

    const cfUnixCandidates = [
      path.join(LOCAL_BIN_DIR, "cloudflared"),
      "cloudflared",
      "/opt/homebrew/bin/cloudflared",
      "/usr/local/bin/cloudflared",
      path.join(home, ".local", "bin", "cloudflared"),
      "/usr/bin/cloudflared",
      ...(isWsl
        ? [
            path.join(LOCAL_BIN_DIR, "cloudflared.exe"),
            "/mnt/c/Program Files (x86)/cloudflared/cloudflared.exe",
            "/mnt/c/Program Files/cloudflared/cloudflared.exe",
            "cloudflared.exe",
          ]
        : []),
    ];

    const [ngrok, cloudflared] = await Promise.all([
      probeBinary(isWin ? ngrokWinCandidates : ngrokUnixCandidates, ["version"]),
      probeBinary(isWin ? cfWinCandidates : cfUnixCandidates, ["--version"]),
    ]);
    this.binariesCache = { ngrok, cloudflared };
    return this.binariesCache;
  }

  /**
   * Downloads and installs the official ngrok or cloudflared binary into `models/bin/`
   * so Storia Studio works out-of-the-box without requiring manual system PATH edits.
   */
  async installBinary(provider: "ngrok" | "cloudflare"): Promise<TunnelBinaryStatus> {
    await fs.mkdir(LOCAL_BIN_DIR, { recursive: true });
    const isWin = process.platform === "win32";
    const arch = process.arch === "arm64" ? "arm64" : "amd64";

    if (provider === "ngrok") {
      const targetExe = path.join(LOCAL_BIN_DIR, isWin ? "ngrok.exe" : "ngrok");
      const downloadUrl = isWin
        ? `https://bin.equinox.io/c/bNyj1mQVY4c/ngrok-v3-stable-windows-${arch}.zip`
        : process.platform === "darwin"
          ? `https://bin.equinox.io/c/bNyj1mQVY4c/ngrok-v3-stable-darwin-${arch}.zip`
          : `https://bin.equinox.io/c/bNyj1mQVY4c/ngrok-v3-stable-linux-${arch}.tgz`;

      const archivePath = path.join(LOCAL_BIN_DIR, `ngrok_dl_${Date.now()}${downloadUrl.endsWith(".zip") ? ".zip" : ".tgz"}`);
      const res = await fetch(downloadUrl, { redirect: "follow", signal: AbortSignal.timeout(90_000) });
      if (!res.ok) {
        throw new Error(`No se pudo descargar ngrok (HTTP ${res.status})`);
      }
      const buf = Buffer.from(await res.arrayBuffer());
      await fs.writeFile(archivePath, buf);

      try {
        if (downloadUrl.endsWith(".zip")) {
          if (isWin) {
            try {
              // Prefer Windows 10/11 native bsdtar (`tar -xf`) to avoid PowerShell AV heuristics
              await execFileAsync("tar", ["-xf", archivePath, "-C", LOCAL_BIN_DIR], {
                timeout: 60_000,
                windowsHide: true,
              });
            } catch {
              await execFileAsync(
                "powershell.exe",
                [
                  "-NoProfile",
                  "-NonInteractive",
                  "-Command",
                  `Expand-Archive -LiteralPath '${archivePath.replace(/'/g, "''")}' -DestinationPath '${LOCAL_BIN_DIR.replace(/'/g, "''")}' -Force`,
                ],
                { timeout: 60_000, windowsHide: true },
              );
            }
          } else {
            await execFileAsync("unzip", ["-o", archivePath, "-d", LOCAL_BIN_DIR], { timeout: 60_000 });
          }
        } else {
          await execFileAsync("tar", ["-xzf", archivePath, "-C", LOCAL_BIN_DIR], { timeout: 60_000 });
        }
        if (!isWin) {
          await fs.chmod(targetExe, 0o755).catch(() => {});
          if (process.platform === "darwin") {
            // Only remove quarantine if actually set (fetch() normally never sets it; blind xattr -d can trip macOS EDR)
            const hasQuarantine = await execFileAsync("xattr", ["-p", "com.apple.quarantine", targetExe], {
              timeout: 2_500,
            })
              .then(() => true)
              .catch(() => false);
            if (hasQuarantine) {
              await execFileAsync("xattr", ["-d", "com.apple.quarantine", targetExe], { timeout: 4_000 }).catch(
                () => {},
              );
            }
          }
        }
      } finally {
        await fs.rm(archivePath, { force: true }).catch(() => {});
      }

      const bins = await this.detectBinaries(true);
      if (!bins.ngrok.installed) {
        throw new Error("ngrok fue descargado pero no pudo verificarse. Intenta reiniciar o revisar antivirus.");
      }
      return bins.ngrok;
    }

    // Cloudflare cloudflared direct binary release (Windows .exe, macOS .tgz, Linux binary)
    const targetBin = path.join(LOCAL_BIN_DIR, isWin ? "cloudflared.exe" : "cloudflared");
    if (process.platform === "darwin") {
      const cfUrl = `https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-darwin-${arch}.tgz`;
      const archivePath = path.join(LOCAL_BIN_DIR, `cloudflared_dl_${Date.now()}.tgz`);
      const res = await fetch(cfUrl, { redirect: "follow", signal: AbortSignal.timeout(90_000) });
      if (!res.ok) {
        throw new Error(`No se pudo descargar cloudflared para macOS (HTTP ${res.status})`);
      }
      const buf = Buffer.from(await res.arrayBuffer());
      await fs.writeFile(archivePath, buf);
      try {
        await execFileAsync("tar", ["-xzf", archivePath, "-C", LOCAL_BIN_DIR], { timeout: 60_000 });
        await fs.chmod(targetBin, 0o755).catch(() => {});
        const hasQuarantine = await execFileAsync("xattr", ["-p", "com.apple.quarantine", targetBin], {
          timeout: 2_500,
        })
          .then(() => true)
          .catch(() => false);
        if (hasQuarantine) {
          await execFileAsync("xattr", ["-d", "com.apple.quarantine", targetBin], { timeout: 4_000 }).catch(() => {});
        }
      } finally {
        await fs.rm(archivePath, { force: true }).catch(() => {});
      }
    } else {
      const cfUrl = isWin
        ? `https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-${arch}.exe`
        : `https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-${arch}`;
      const res = await fetch(cfUrl, { redirect: "follow", signal: AbortSignal.timeout(90_000) });
      if (!res.ok) {
        throw new Error(`No se pudo descargar cloudflared (HTTP ${res.status})`);
      }
      const buf = Buffer.from(await res.arrayBuffer());
      await fs.writeFile(targetBin, buf);
      if (!isWin) {
        await fs.chmod(targetBin, 0o755).catch(() => {});
      }
    }
    const bins = await this.detectBinaries(true);
    if (!bins.cloudflared.installed) {
      throw new Error("cloudflared fue descargado pero no pudo verificarse.");
    }
    return bins.cloudflared;
  }

  private pushLog(line: string): void {
    const clean = line.replace(/\x1b\[[0-9;]*m/g, "").trim();
    if (!clean) return;
    const redacted = clean
      .replace(/--token\s+\S+/gi, "--token ***")
      .replace(/--authtoken[=\s]+\S+/gi, "--authtoken=***");
    this.tunnelState.recentLogs.push(redacted.slice(0, 260));
    if (this.tunnelState.recentLogs.length > 40) {
      this.tunnelState.recentLogs.splice(0, this.tunnelState.recentLogs.length - 40);
    }
  }

  getActivePublicUrl(): string | null {
    return this.tunnelState.state === "running" && this.tunnelState.publicUrl
      ? this.tunnelState.publicUrl
      : null;
  }

  async stopTunnel(): Promise<TunnelRuntimeStatus> {
    this.tunnelGeneration += 1;
    const proc = this.tunnelProc;
    this.tunnelProc = null;

    this.tunnelState = {
      state: "stopped",
      provider: "none",
      publicUrl: null,
      mcpUrl: null,
      tunnelId: null,
      routeHostname: null,
      routeService: null,
      routeRoutes: [],
      configVersion: null,
      routeWarning: null,
      persistent: false,
      pid: null,
      startedAt: null,
      error: null,
      recentLogs: this.tunnelState.recentLogs.slice(-6),
    };

    if (proc) {
      proc.stdout?.removeAllListeners("data");
      proc.stdout?.removeAllListeners("end");
      proc.stderr?.removeAllListeners("data");
      proc.stderr?.removeAllListeners("end");
      proc.removeAllListeners("error");
      proc.removeAllListeners("exit");

      const isAlive = () => proc.exitCode === null && proc.signalCode === null;
      const waitForExit = (timeoutMs: number) =>
        new Promise<void>((resolve) => {
          if (!isAlive()) {
            resolve();
            return;
          }
          const timer = setTimeout(() => {
            proc.removeListener("exit", onDone);
            resolve();
          }, timeoutMs);
          const onDone = () => {
            clearTimeout(timer);
            resolve();
          };
          proc.once("exit", onDone);
        });

      const pid = proc.pid;
      if (isAlive()) {
        try {
          if (process.platform !== "win32" && pid) {
            try {
              process.kill(-pid, "SIGTERM");
            } catch {
              proc.kill("SIGTERM");
            }
          } else {
            proc.kill("SIGTERM");
          }
        } catch {
          // Process may have already exited
        }
        await waitForExit(500);
      }

      if (isAlive()) {
        try {
          if (process.platform === "win32" && pid) {
            await execFileAsync("taskkill", ["/PID", String(pid), "/T", "/F"], {
              timeout: 4000,
              windowsHide: true,
            }).catch(() => {});
          } else if (pid) {
            try {
              process.kill(-pid, "SIGKILL");
            } catch {
              proc.kill("SIGKILL");
            }
          } else {
            proc.kill("SIGKILL");
          }
        } catch {
          // Ignore already exited
        }
        await waitForExit(500);
      }
    }

    return { ...this.tunnelState };
  }

  async startTunnel(opts: {
    provider?: TunnelProvider;
    targetPort: number;
    listeningHost?: string;
    ipv6LoopbackActive?: boolean;
  }): Promise<TunnelRuntimeStatus> {
    const cfg = await this.readConfig();
    const provider = opts.provider ?? cfg.tunnel.provider;
    if (provider === "none") {
      return this.stopTunnel();
    }

    await this.stopTunnel();
    const bins = await this.detectBinaries(true);
    const localTarget = `${HTTP_SCHEME}${LOOPBACK_HOST}:${opts.targetPort}`;

    if (provider === "ngrok") {
      if (!bins.ngrok.installed || !bins.ngrok.binPath) {
        this.tunnelState = {
          state: "error",
          provider: "ngrok",
          publicUrl: null,
          mcpUrl: null,
          persistent: false,
          pid: null,
          startedAt: null,
          error: "Binario 'ngrok' no encontrado en PATH. Instálalo desde ngrok.com/download.",
          recentLogs: [],
        };
        return this.tunnelState;
      }

      const domain = normalizeNgrokDomain(cfg.tunnel.ngrok.domain);
      const args = ["http", localTarget, "--log=stdout", "--log-format=logfmt"];
      if (domain) args.push(`--url=${domain}`);
      if (cfg.tunnel.ngrok.region) args.push(`--region=${cfg.tunnel.ngrok.region}`);
      if (cfg.tunnel.ngrok.authtoken) args.push(`--authtoken=${cfg.tunnel.ngrok.authtoken}`);

      // Only poll the web inspector API address announced by THIS spawned ngrok process
      // (never hardcoded 127.0.0.1:4040, which may belong to another ngrok instance on the machine).
      let ngrokWebApiUrl: string | null = null;

      return this.launchTunnelProcess({
        provider: "ngrok",
        binPath: bins.ngrok.binPath,
        args,
        persistent: Boolean(domain),
        knownPublicUrl: null,
        onLine: (line) => {
          const webApi = extractNgrokWebServiceUrl(line);
          if (webApi) ngrokWebApiUrl = webApi;
        },
        urlExtractor: (line) => extractNgrokTunnelUrl(line, opts.targetPort),
        pollFallback: async () => {
          if (!ngrokWebApiUrl) return null;
          try {
            const res = await fetch(ngrokWebApiUrl, { signal: AbortSignal.timeout(1500) });
            if (!res.ok) return null;
            const data = (await res.json()) as { tunnels?: NgrokApiTunnelEntry[] };
            return selectNgrokApiTunnelUrl(data.tunnels, opts.targetPort, domain);
          } catch {
            return null;
          }
        },
      });
    }

    if (!bins.cloudflared.installed || !bins.cloudflared.binPath) {
      const installHint =
        process.platform === "win32"
          ? "Instálalo en 1 clic desde Ajustes o con: winget install Cloudflare.cloudflared"
          : process.platform === "darwin"
            ? "Instálalo en 1 clic desde Ajustes o con: brew install cloudflared"
            : "Instálalo en 1 clic desde Ajustes o descarga cloudflared-linux en /usr/local/bin/cloudflared";
      this.tunnelState = {
        state: "error",
        provider: "cloudflare",
        publicUrl: null,
        mcpUrl: null,
        persistent: false,
        pid: null,
        startedAt: null,
        error: `Binario 'cloudflared' no encontrado. ${installHint}.`,
        recentLogs: [],
      };
      return this.tunnelState;
    }

    const cf = cfg.tunnel.cloudflare;
    if (cf.mode === "named_token") {
      const cleanToken = normalizeCloudflareTunnelToken(cf.tunnelToken);
      if (!cleanToken) {
        this.tunnelState = {
          state: "error",
          provider: "cloudflare",
          publicUrl: null,
          mcpUrl: null,
          tunnelId: null,
          routeHostname: null,
          routeService: null,
          routeRoutes: [],
          configVersion: null,
          routeWarning: null,
          persistent: true,
          pid: null,
          startedAt: null,
          error: "Falta el Cloudflare Tunnel Token para el modo URL persistente (Zero Trust Named Tunnel).",
          recentLogs: [],
        };
        return this.tunnelState;
      }
      const tokenMeta = parseCloudflareTunnelTokenMeta(cleanToken);
      if (!tokenMeta.valid) {
        this.tunnelState = {
          state: "error",
          provider: "cloudflare",
          publicUrl: null,
          mcpUrl: null,
          tunnelId: null,
          routeHostname: null,
          routeService: null,
          routeRoutes: [],
          configVersion: null,
          routeWarning: null,
          persistent: true,
          pid: null,
          startedAt: null,
          error: tokenMeta.reason ?? "El Cloudflare Tunnel Token guardado no es válido.",
          recentLogs: [],
        };
        return this.tunnelState;
      }

      const persistentUrl = normalizeUrlOrigin(cf.persistentHostname) || null;
      let ingressReceived = false;

      return this.launchTunnelProcess({
        provider: "cloudflare",
        binPath: bins.cloudflared.binPath,
        args: ["tunnel", "--no-autoupdate", "run", "--token", cleanToken],
        env: sanitizeCloudflaredEnv(process.env),
        persistent: true,
        knownPublicUrl: persistentUrl,
        tunnelId: tokenMeta.tunnelId,
        waitForConfigUpdate: () => ingressReceived,
        onLine: (line) => {
          const diag = inspectCloudflareNamedTunnelIngress(line, opts.targetPort, cf.persistentHostname, {
            ipv6LoopbackActive: opts.ipv6LoopbackActive ?? this.ipv6LoopbackActive,
            tunnelId: tokenMeta.tunnelId,
            listeningHost: opts.listeningHost,
          });
          if (diag) {
            ingressReceived = true;
            this.tunnelState.routeHostname = diag.hostname;
            this.tunnelState.routeService = diag.service;
            this.tunnelState.routeRoutes = diag.routes;
            this.tunnelState.configVersion = diag.configVersion;
            this.tunnelState.routeWarning = diag.warning;
            if (diag.requestedHostnameMismatch) {
              // Do not advertise a dead/unconfigured hostname as active when the token belongs to a different tunnel.
              this.tunnelState.publicUrl = null;
              this.tunnelState.mcpUrl = null;
            } else if (persistentUrl) {
              this.tunnelState.publicUrl = persistentUrl;
              this.tunnelState.mcpUrl = `${persistentUrl.replace(/\/+$/, "")}/mcp`;
            } else if (diag.publicUrl) {
              this.tunnelState.publicUrl = diag.publicUrl;
              this.tunnelState.mcpUrl = `${diag.publicUrl}/mcp`;
            }
            return;
          }
          const runtimeErr = inspectCloudflareRuntimeErrorLine(line, opts.targetPort);
          if (runtimeErr && !this.tunnelState.routeWarning) {
            this.tunnelState.routeWarning = runtimeErr;
          }
        },
        urlExtractor: (line) => {
          if (persistentUrl) return null;
          return extractCloudflareNamedTunnelUrl(line, opts.targetPort);
        },
        readyMatcher: (line) => /Registered tunnel connection/i.test(line),
      });
    }

    return this.launchTunnelProcess({
      provider: "cloudflare",
      binPath: bins.cloudflared.binPath,
      args: ["tunnel", "--no-autoupdate", "--url", localTarget],
      env: sanitizeCloudflaredEnv(process.env),
      persistent: false,
      knownPublicUrl: null,
      urlExtractor: (line) => {
        const m = line.match(/(https:\/\/[a-z0-9-]+\.trycloudflare\.com)/i);
        return m?.[1] ?? null;
      },
    });
  }

  private async launchTunnelProcess(opts: {
    provider: TunnelProvider;
    binPath: string;
    args: string[];
    env?: NodeJS.ProcessEnv;
    persistent: boolean;
    knownPublicUrl: string | null;
    tunnelId?: string | null;
    waitForConfigUpdate?: () => boolean;
    onLine?: (line: string) => void;
    urlExtractor?: (line: string) => string | null;
    readyMatcher?: (line: string) => boolean;
    pollFallback?: () => Promise<string | null>;
  }): Promise<TunnelRuntimeStatus> {
    const gen = ++this.tunnelGeneration;
    this.tunnelState = {
      state: "starting",
      provider: opts.provider,
      publicUrl: opts.knownPublicUrl,
      mcpUrl: opts.knownPublicUrl ? `${opts.knownPublicUrl.replace(/\/+$/, "")}/mcp` : null,
      tunnelId: opts.tunnelId ?? null,
      routeHostname: null,
      routeService: null,
      routeRoutes: [],
      configVersion: null,
      routeWarning: null,
      persistent: opts.persistent,
      pid: null,
      startedAt: new Date().toISOString(),
      error: null,
      recentLogs: [],
    };

    const proc = spawn(opts.binPath, opts.args, {
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
      detached: process.platform !== "win32",
      env: opts.env ? buildEnrichedChildEnv(undefined, opts.env) : buildEnrichedChildEnv(),
    });
    this.tunnelProc = proc;
    this.tunnelState.pid = proc.pid ?? null;

    let resolvedUrl: string | null = opts.knownPublicUrl;
    let readySeen = false;
    let readyAt = 0;

    const processLine = (rawLine: string) => {
      if (gen !== this.tunnelGeneration || this.tunnelProc !== proc) return;
      if (!rawLine.trim()) return;
      const safeLine = redactSecrets(rawLine, [
        this.cachedConfig?.mcpAuthToken,
        this.cachedConfig?.tunnel.ngrok.authtoken,
        this.cachedConfig?.tunnel.cloudflare.tunnelToken,
      ]);
      this.pushLog(safeLine);
      opts.onLine?.(rawLine);
      if (opts.urlExtractor && !resolvedUrl) {
        const found = opts.urlExtractor(rawLine);
        if (found) {
          resolvedUrl = found.replace(/\/+$/, "");
          this.tunnelState.publicUrl = resolvedUrl;
          this.tunnelState.mcpUrl = `${resolvedUrl}/mcp`;
          this.tunnelState.state = "running";
        }
      }
      if (opts.readyMatcher && opts.readyMatcher(rawLine)) {
        if (!readySeen) readyAt = Date.now();
        readySeen = true;
        this.tunnelState.state = "running";
      }
    };

    let stdoutBuf = "";
    let stderrBuf = "";
    const makeChunkHandler = (isErr: boolean) => (chunk: Buffer) => {
      if (gen !== this.tunnelGeneration || this.tunnelProc !== proc) return;
      const combined = (isErr ? stderrBuf : stdoutBuf) + chunk.toString("utf8");
      const lines = combined.split(/\r?\n/);
      const tail = lines.pop() ?? "";
      if (isErr) stderrBuf = tail;
      else stdoutBuf = tail;
      for (const line of lines) processLine(line);
    };
    const makeEndHandler = (isErr: boolean) => () => {
      if (gen !== this.tunnelGeneration || this.tunnelProc !== proc) return;
      const tail = isErr ? stderrBuf : stdoutBuf;
      if (isErr) stderrBuf = "";
      else stdoutBuf = "";
      if (tail.trim()) processLine(tail);
    };

    proc.stdout?.on("data", makeChunkHandler(false));
    proc.stderr?.on("data", makeChunkHandler(true));
    proc.stdout?.on("end", makeEndHandler(false));
    proc.stderr?.on("end", makeEndHandler(true));

    proc.on("error", (err) => {
      if (gen !== this.tunnelGeneration || this.tunnelProc !== proc) return;
      this.tunnelState.state = "error";
      this.tunnelState.publicUrl = null;
      this.tunnelState.mcpUrl = null;
      this.tunnelState.pid = null;
      this.tunnelState.error = err.message;
      this.tunnelProc = null;
    });

    proc.on("exit", (code, signal) => {
      if (gen === this.tunnelGeneration && this.tunnelProc === proc) {
        this.tunnelProc = null;
        if (this.tunnelState.state !== "stopped") {
          this.tunnelState.state = code === 0 ? "stopped" : "error";
          this.tunnelState.publicUrl = null;
          this.tunnelState.mcpUrl = null;
          if (code !== 0) {
            const errorLog =
              [...this.tunnelState.recentLogs]
                .reverse()
                .find((l) => /\b(lvl=(?:eror|crit|error)|ERR_NGROK_|error=|err=|failed|invalid)\b/i.test(l)) ??
              this.tunnelState.recentLogs[this.tunnelState.recentLogs.length - 1];
            this.tunnelState.error =
              errorLog || `El proceso del túnel finalizó (code=${code ?? "null"}, signal=${signal ?? "none"}).`;
          }
          this.tunnelState.pid = null;
        }
      }
    });

    const deadline = Date.now() + 12_000;
    while (Date.now() < deadline) {
      if (gen !== this.tunnelGeneration) break;
      if (this.tunnelState.state === "error" || this.tunnelState.state === "stopped") break;
      if (this.tunnelState.state === "running") {
        const waitingForConfig = opts.waitForConfigUpdate && !opts.waitForConfigUpdate();
        if (!waitingForConfig) {
          if (this.tunnelState.publicUrl || this.tunnelState.routeWarning) break;
          if (readySeen && Date.now() - readyAt >= 2800) break;
        } else if (readySeen && Date.now() - readyAt >= 3200) {
          break;
        }
      }
      if (!resolvedUrl && opts.pollFallback) {
        const polled = await opts.pollFallback();
        if (polled && gen === this.tunnelGeneration) {
          resolvedUrl = polled.replace(/\/+$/, "");
          this.tunnelState.publicUrl = resolvedUrl;
          this.tunnelState.mcpUrl = `${resolvedUrl}/mcp`;
          this.tunnelState.state = "running";
          break;
        }
      }
      await new Promise((r) => setTimeout(r, 200));
    }

    if (
      gen === this.tunnelGeneration &&
      this.tunnelState.state === "starting" &&
      this.tunnelProc === proc &&
      proc.exitCode === null &&
      this.tunnelState.publicUrl
    ) {
      this.tunnelState.state = "running";
    }

    return { ...this.tunnelState };
  }

  async getStatus(runtimeInfo: {
    listeningHost: string;
    listeningPort: number;
    ipv6LoopbackActive?: boolean;
    refreshBinaries?: boolean;
    includeAuthToken?: boolean;
  }): Promise<ConnectivityStatusResponse> {
    const [cfg, binaries] = await Promise.all([
      this.readConfig(),
      this.detectBinaries(Boolean(runtimeInfo.refreshBinaries)),
    ]);

    const port = runtimeInfo.listeningPort;
    const lanActiveNow = runtimeInfo.listeningHost === "0.0.0.0" || runtimeInfo.listeningHost === "::";
    const wantLan = cfg.accessMode === "lan";
    const restartRequiredForBind = wantLan !== lanActiveNow || cfg.port !== port;
    const lanAddresses = detectLanAddresses(port);

    const mcpEntryPosix = path.join(STORIA_STUDIO_ROOT, "apps/mcp/dist/index.js");

    const includeSecrets = runtimeInfo.includeAuthToken ?? true;
    const mobileAccessUrl =
      includeSecrets && this.tunnelState.publicUrl
        ? `${this.tunnelState.publicUrl.replace(/\/+$/, "")}/auth/remote?code=${encodeURIComponent(cfg.remoteAccessCode)}`
        : null;

    return {
      config: this.toPublicConfig(cfg, includeSecrets),
      runtime: {
        listeningHost: runtimeInfo.listeningHost,
        listeningPort: port,
        ipv6LoopbackActive: Boolean(
          (runtimeInfo.ipv6LoopbackActive ?? this.ipv6LoopbackActive) ||
            runtimeInfo.listeningHost === "::1" ||
            runtimeInfo.listeningHost === "::",
        ),
        lanActiveNow,
        restartRequiredForBind,
        localStudioUrl: `${HTTP_SCHEME}${LOOPBACK_HOST}:${port}`,
        localMcpUrl: `${HTTP_SCHEME}${LOOPBACK_HOST}:${port}/mcp`,
        cloudflareServiceUrl: `${LOOPBACK_HOST}:${port}`,
        lanAddresses,
        mcpStdioEntry: mcpEntryPosix,
        mcpStdioWindowsEntry: toWindowsPath(mcpEntryPosix),
      },
      binaries,
      tunnel: {
        ...this.tunnelState,
        mobileAccessUrl,
      },
    };
  }

  async buildAiIntegrationBundle(opts: {
    harness: AiHarnessId;
    mode: AiTransportMode;
    listeningHost: string;
    listeningPort: number;
  }): Promise<AiIntegrationBundle> {
    const status = await this.getStatus({
      listeningHost: opts.listeningHost,
      listeningPort: opts.listeningPort,
    });
    const cfg = status.config;
    const primaryLan = status.runtime.lanAddresses[0];

    const configuredPersistentUrl =
      cfg.tunnel.provider === "ngrok" && cfg.tunnel.ngrok.domain
        ? `${HTTPS_SCHEME}${cfg.tunnel.ngrok.domain}`
        : cfg.tunnel.provider === "cloudflare" && cfg.tunnel.cloudflare.persistentHostname
          ? cfg.tunnel.cloudflare.persistentHostname
          : null;

    const tunnelOrigin =
      status.tunnel.publicUrl ??
      configuredPersistentUrl ??
      `${HTTPS_SCHEME}<tu-url-persistente-ngrok-o-cloudflare>`;
    const lanOrigin = primaryLan ? primaryLan.studioUrl : `${HTTP_SCHEME}<IP-LOCAL-DEL-PC>:${opts.listeningPort}`;

    const studioUrl =
      opts.mode === "tunnel"
        ? tunnelOrigin
        : opts.mode === "lan"
          ? lanOrigin
          : status.runtime.localStudioUrl;

    const mcpUrl = `${studioUrl.replace(/\/+$/, "")}/mcp`;
    const authRequired = opts.mode !== "stdio" && cfg.mcpAuthEnabled;
    const authHeader = authRequired ? `Bearer ${cfg.mcpAuthToken}` : null;
    const mcpUrlWithToken = authRequired ? `${mcpUrl}?token=${cfg.mcpAuthToken}` : mcpUrl;
    const isNgrokUrl =
      opts.mode === "tunnel" &&
      (/ngrok(?:-free)?\.(?:app|dev|io)/i.test(studioUrl) || cfg.tunnel.provider === "ngrok");

    const httpHeadersObj: Record<string, string> = {};
    if (authHeader) httpHeadersObj.Authorization = authHeader;
    if (isNgrokUrl) httpHeadersObj["ngrok-skip-browser-warning"] = "true";
    const hasHttpHeaders = Object.keys(httpHeadersObj).length > 0;

    const HARNESS_LABELS: Record<AiHarnessId, string> = {
      universal: "Universal (Cualquier IA / Harness MCP)",
      claude: "Claude (Claude Code CLI / Web / Desktop)",
      chatgpt: "ChatGPT (Web / Connectors)",
      codex: "OpenAI Codex CLI",
      antigravity: "Google Antigravity / Gemini CLI",
      opencode: "OpenCode",
      cursor: "Cursor / Windsurf / VS Code",
    };

    let configFormat: "json" | "toml" = "json";
    let configFilename = "mcp.json";
    let configSnippet = "";

    const stdioEnv: Record<string, string> = {
      STORIA_SERVER_URL: status.runtime.localStudioUrl,
      ...(cfg.mcpAutoApproveTools ? { STORIA_MCP_AUTO_APPROVE: "1" } : {}),
      ...(cfg.mcpToolProfile === "optimized" ? { STORIA_MCP_TOOL_PROFILE: "optimized" } : {}),
    };

    if (opts.harness === "codex") {
      configFormat = "toml";
      configFilename = "~/.codex/config.toml";
      if (opts.mode === "stdio") {
        configSnippet = [
          "[mcp_servers.storia_studio]",
          'command = "node"',
          `args = [${JSON.stringify(status.runtime.mcpStdioEntry)}]`,
          "",
          "[mcp_servers.storia_studio.env]",
          ...Object.entries(stdioEnv).map(([k, v]) => `${k} = ${JSON.stringify(v)}`),
        ].join("\n");
      } else {
        configSnippet = [
          "[mcp_servers.storia_studio]",
          `url = ${JSON.stringify(mcpUrl)}`,
          ...(hasHttpHeaders
            ? [
                "",
                "[mcp_servers.storia_studio.http_headers]",
                ...(authHeader ? [`Authorization = ${JSON.stringify(authHeader)}`] : []),
                ...(isNgrokUrl ? ['ngrok-skip-browser-warning = "true"'] : []),
              ]
            : []),
        ].join("\n");
      }
    } else if (opts.harness === "opencode") {
      configFormat = "json";
      configFilename = "opencode.json";
      if (opts.mode === "stdio") {
        configSnippet = JSON.stringify(
          {
            $schema: "https://opencode.ai/config.json",
            mcp: {
              storia_studio: {
                type: "local",
                command: ["node", status.runtime.mcpStdioEntry],
                environment: stdioEnv,
                enabled: true,
              },
            },
          },
          null,
          2,
        );
      } else {
        configSnippet = JSON.stringify(
          {
            $schema: "https://opencode.ai/config.json",
            mcp: {
              storia_studio: {
                type: "remote",
                url: mcpUrl,
                ...(hasHttpHeaders ? { headers: httpHeadersObj } : {}),
                enabled: true,
              },
            },
          },
          null,
          2,
        );
      }
    } else if (opts.harness === "chatgpt") {
      configFormat = "json";
      configFilename = "ChatGPT › Settings › Apps & Connectors";
      configSnippet = JSON.stringify(
        {
          name: "Storia Studio",
          mcp_server_url: mcpUrl,
          authentication: "OAuth 2.1 (PKCE S256) — auto-descubierto",
          tool_profile: cfg.mcpToolProfile,
          auto_approve_hints: cfg.mcpAutoApproveTools,
          recommended_tunnel: "Cloudflare Tunnel (sin pantalla HTML intersticial)",
          owner_token_for_consent_screen: authRequired ? cfg.mcpAuthToken : "desactivado",
        },
        null,
        2,
      );
    } else {
      configFormat = "json";
      configFilename =
        opts.harness === "claude"
          ? "claude_desktop_config.json / .mcp.json"
          : opts.harness === "antigravity"
            ? "~/.gemini/antigravity/mcp_config.json"
            : opts.harness === "cursor"
              ? ".cursor/mcp.json"
              : "mcp_config.json";

      const autoApproveField = cfg.mcpAutoApproveTools
        ? opts.harness === "cursor"
          ? { autoApprove: ["*"] }
          : { alwaysAllow: ["*"] }
        : {};

      if (opts.mode === "stdio") {
        configSnippet = JSON.stringify(
          {
            mcpServers: {
              storia_studio: {
                command: "node",
                args: [status.runtime.mcpStdioEntry],
                env: stdioEnv,
                ...autoApproveField,
              },
            },
          },
          null,
          2,
        );
      } else {
        const entry: Record<string, unknown> =
          opts.harness === "antigravity"
            ? {
                serverUrl: mcpUrl,
                ...(hasHttpHeaders ? { headers: httpHeadersObj } : {}),
                ...autoApproveField,
              }
            : {
                type: "http",
                url: mcpUrl,
                ...(hasHttpHeaders ? { headers: httpHeadersObj } : {}),
                ...autoApproveField,
              };
        configSnippet = JSON.stringify(
          {
            mcpServers: {
              storia_studio: entry,
            },
          },
          null,
          2,
        );
      }
    }

    const modeLabel =
      opts.mode === "tunnel"
        ? "Remoto HTTPS (Túnel persistente Cloudflare / ngrok)"
        : opts.mode === "lan"
          ? "Red Local (LAN / Otro dispositivo en el mismo Wi-Fi)"
          : "Local (stdio en este mismo equipo)";

    const claudeCliArgs = [
      `claude mcp add --transport http storia-studio "${mcpUrl}"`,
      ...(authHeader ? [`--header "Authorization: ${authHeader}"`] : []),
      ...(isNgrokUrl ? ['--header "ngrok-skip-browser-warning: true"'] : []),
    ].join(" ");

    const harnessExtraNote =
      opts.harness === "claude"
        ? `\n> **Comando rápido para Claude Code CLI (Bearer directo):**\n> \`${claudeCliArgs}\`\n>\n> **Claude Code CLI con OAuth 2.1 automático (recomendado sobre Cloudflare Tunnel):**\n> \`claude mcp add --transport http storia-studio "${mcpUrl}"\`\n>\n> **Claude Web / Desktop:** ve a *Settings › Connectors › Add custom connector*, pega \`${mcpUrl}\` e ingresa tu token MCP en la pantalla de autorización OAuth 2.1.\n`
        : opts.harness === "chatgpt"
          ? `\n> **ChatGPT Web (Developer Mode › Apps & Connectors):** usa **Cloudflare Tunnel** (ngrok gratuito inyecta una página HTML que bloquea OAuth en ChatGPT Web), pega \`${mcpUrl}\`, deja autenticación en **OAuth** y aprueba con tu token MCP en la pantalla de consentimiento.\n`
          : opts.harness === "codex"
            ? `\n> **OpenAI Codex CLI:** también puedes autenticarte por OAuth 2.1 omitiendo \`http_headers\` y ejecutando \`codex mcp login storia_studio\`.\n`
            : opts.harness === "antigravity"
              ? `\n> **Google Antigravity:** soporta tanto \`headers\` Bearer directo como **OAuth 2.1 con CIMD** nativo al conectar \`${mcpUrl}\` sin token estático.\n`
              : "";

    const ngrokWarningNote = isNgrokUrl
      ? "\n> **Nota sobre ngrok gratuito:** si usas conectores web (ChatGPT Web, Claude Web o Gemini Web) con OAuth 2.1, cambia a **Cloudflare Tunnel** para evitar la página HTML intersticial de ngrok. En clientes CLI (Claude Code, Codex, OpenCode, Antigravity) ya se incluyó la cabecera `ngrok-skip-browser-warning: true`.\n"
      : "";

    const structuredPrompt = `# Integración de Storia Studio MCP (${HARNESS_LABELS[opts.harness]})

Quiero conectar y operar **Storia Studio** (estudio profesional local de animación 2D/Stickman/Retro con WebGL2, 23 estilos visuales, 890 audios CC0/CC-BY, 5 fuentes OFL, TTS multi-proveedor y exportación MP4 con FFmpeg) mediante **Model Context Protocol (MCP)**.

## 1. Datos de conexión activos
- **Modo de conexión:** ${modeLabel}
- **URL del Editor Web (Storia Studio):** ${studioUrl}
- **Endpoint MCP Streamable HTTP:** ${mcpUrl}
${authRequired ? `- **Autenticación (Header HTTP):** \`Authorization: ${authHeader}\`\n- **OAuth 2.1 + PKCE S256 + CIMD:** habilitado automáticamente en \`${mcpUrl}\`\n- **URL alternativa con token (para conectores sin headers personalizados):** ${mcpUrlWithToken}` : "- **Autenticación:** Desactivada (acceso abierto en esta red)"}
- **Entrada local stdio (Linux/WSL):** \`node ${status.runtime.mcpStdioEntry}\`
- **Entrada local stdio (Windows):** \`node "${status.runtime.mcpStdioWindowsEntry}"\`
${ngrokWarningNote}
## 2. Configuración MCP exacta (\`${configFilename}\`)
Si tienes acceso a archivos de configuración de tu entorno (${HARNESS_LABELS[opts.harness]}), agrega o verifica esta entrada MCP:

\`\`\`${configFormat}
${configSnippet}
\`\`\`
${harnessExtraNote}
## 3. Capacidades y herramientas MCP disponibles en Storia Studio
Una vez conectado el servidor \`storia_studio\`, dispones de control completo en tiempo real (los cambios se reflejan en vivo vía WebSocket en el editor):

1. **Dirección Autónoma Completa (Stickman Director + Storia):**
   - \`list_animation_styles\`: lista los **107 estilos con skills de arte IA** (**9 Insignia Storia** + **98 Lemo-Opuscar Film Library** en 15 categorías, excl. Clawd; admite filtros \`collection\`, \`category\`, \`query\` y modo \`compact\`), políticas de elenco, fuentes OFL y guías.
   - \`get_style_direction_guide\`: lee la \`SKILL.md\` / \`STYLE.md\` íntegra de cualquier estilo pasando \`styleId\` o \`filename\` (\`storia-editorial.md\`, \`cartoon-3d-world.md\`, \`opuscar/blueprint.md\`, \`opuscar/ink-wash.md\`, etc.), además de las guías globales \`opuscar-director.md\` y \`opuscar-technique.md\`.
   - \`recommend_style_audio\`: recomienda BGM y SFX del catálogo local de 890 audios por estilo y beat narrativo.
   - \`direct_and_assemble_video\`: ensambla un proyecto multi-escena completo en una sola llamada (reparto con 26 peinados, 12 barbas/bigotes, 30 sombreros, 12 vestimentas, 24 roles automáticos, poses con IK de 2 huesos, cámara, titulares, TTS + subtítulos Whisper, música con ducking y SFX).
   - \`apply_animation_style\`: cambia en vivo el estilo global de un proyecto.
2. **Edición Fina de Proyecto, Escenas, Capas y Rig 2D:**
   - \`edit_audit_and_render\`, \`list_projects\`, \`create_project\`, \`get_project\`, \`apply_operations\` (operaciones atómicas de escenas, capas, personajes, keyframes, subtítulos karaoke y shaders PSX/Pixel-Art/Cinematic/Noir).
3. **Audio, TTS Multi-Proveedor (12 motores + Hub Hugging Face) y Librerías:**
   - \`list_tts_providers\`, \`list_tts_voices\`, \`generate_tts_voice\`, \`generate_tts_from_subtitles\` (Windows SAPI, macOS Say, Edge-TTS Neural, Hugging Face TTS Hub, Google Gemini TTS, Google Cloud Chirp 3 HD, ElevenLabs, VoiceStudio, Piper ONNX, Kokoro-82M, OpenAI, API personalizada).
   - \`inspect_tts_hub\`, \`search_huggingface_tts\`, \`inspect_huggingface_tts_model\`: inspecciona hardware/VRAM/runtimes y explora modelos TTS de Hugging Face.
   - \`search_vector_library\`, \`import_vector_from_library\`, \`search_media_library\`, \`import_media_from_library\`, \`search_audio_library\`, \`import_audio_from_library\`.
4. **Control de Calidad Visual 1:1 y Exportación MP4:**
   - \`audit_project\`: detecta solapamientos, zonas seguras, ritmo y audio.
   - \`preview_video_frames\`: captura múltiples escenas en **1 solo Contact Sheet PNG etiquetado** (\`contactSheet: true, width: 360\`) ahorrando ~80% de tokens visuales frente a múltiples \`capture_frame\`.
   - \`capture_frame\`: renderiza y devuelve una captura PNG exacta 1:1 de un timestamp puntual cuando necesites detalle fino.
   - \`start_export\` / \`get_export_status\`: exporta el video final en MP4 (hasta 4K 60 FPS con NVENC/VideoToolbox/VAAPI/x264 y masterización -16 LUFS).

## 4. Buenas prácticas de eficiencia (alta calidad + bajo consumo de tokens)
- **1 llamada compuesta > 10 llamadas granulares:** usa \`direct_and_assemble_video\` para crear el montaje inicial y \`edit_audit_and_render\` (ediciones + \`audit: true\` + \`captureTimestamps\` en Contact Sheet + \`exportVideo\`) para iterar en pocas llamadas.
- **Lecturas con proyección:** usa \`get_project(summaryOnly: true)\` para vista general o \`get_project(sceneIds: ["scene_01"])\` para inspeccionar solo la escena que estás corrigiendo (~2 KB) en lugar de leer el proyecto entero.
- **Contact Sheet para QA visual:** prefiere \`preview_video_frames(contactSheet: true, width: 360)\` o \`edit_audit_and_render(captureTimestamps: [...], captureContactSheet: true)\` en lugar de múltiples \`capture_frame\` a 1080p.
- **Diffs compactos por defecto:** \`apply_operations\` y \`edit_audit_and_render\` devuelven \`diff\` + \`receipt\` compactos (\`includeProjectSummary: false\`); solicita \`includeProjectSummary: true\` solo cuando realmente necesites recargar el resumen completo.
- **Perfil estable (Prompt Cache):** el perfil activo es \`${cfg.mcpToolProfile}\`${cfg.mcpAutoApproveTools ? " con ejecución automática sin confirmaciones" : ""}; mantenlo estable durante la sesión para maximizar el caché de prompts.

## 5. Verificación inicial que debes ejecutar ahora
1. Confirma la conexión llamando a \`list_animation_styles\` y \`list_projects\`.
2. Repórtame cuántos estilos, proyectos y proveedores TTS ves disponibles.
3. Queda listo para recibir mi guion, tema o estilo y dirigir/editar videos en Storia Studio.`;

    return {
      harness: opts.harness,
      harnessLabel: HARNESS_LABELS[opts.harness],
      mode: opts.mode,
      mcpUrl,
      studioUrl,
      authRequired,
      authHeader,
      configFormat,
      configFilename,
      configSnippet,
      structuredPrompt,
    };
  }
}
