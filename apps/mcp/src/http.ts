import type { IncomingMessage, ServerResponse } from "node:http";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createStoriaMcpServer, type McpToolProfile } from "./server.js";

/**
 * Updates both `req.headers[name]` AND `req.rawHeaders` in-place.
 * `@modelcontextprotocol/sdk` v1.32+ uses `@hono/node-server`, which reads `req.rawHeaders`
 * when constructing the Web Standard `Request`. Mutating only `req.headers.accept` would still
 * cause HTTP 406 Not Acceptable for clients sending wildcard Accept, `application/json`, or omitting Accept.
 */
function setIncomingHeader(req: IncomingMessage, lowerName: string, canonicalName: string, value: string): void {
  req.headers[lowerName] = value;
  if (!Array.isArray(req.rawHeaders)) {
    req.rawHeaders = [canonicalName, value];
    return;
  }
  let replaced = false;
  for (let i = 0; i < req.rawHeaders.length; i += 2) {
    if ((req.rawHeaders[i] ?? "").toLowerCase() === lowerName) {
      if (!replaced) {
        req.rawHeaders[i + 1] = value;
        replaced = true;
      } else {
        req.rawHeaders.splice(i, 2);
        i -= 2;
      }
    }
  }
  if (!replaced) {
    req.rawHeaders.push(canonicalName, value);
  }
}

/**
 * Handles a single Streamable HTTP MCP request (`/mcp`) in stateless JSON-RPC mode.
 * Stateless mode guarantees clean reconnection across Cloudflare / ngrok tunnels and server restarts
 * for remote AI harnesses (Claude Code, Claude Web/Desktop, ChatGPT, Codex CLI, OpenCode, Antigravity, Gemini, Cursor).
 */
export interface StoriaMcpHttpOptions {
  autoApproveTools?: boolean;
  toolProfile?: McpToolProfile;
}

export async function handleStoriaMcpHttpRequest(
  req: IncomingMessage,
  res: ServerResponse,
  parsedBody: unknown,
  serverBaseUrl: string,
  options?: StoriaMcpHttpOptions,
): Promise<void> {
  // Normalize Accept header in BOTH req.headers and req.rawHeaders for clients that send
  // `Accept: application/json`, `Accept: */*`, or omit Accept; we return JSON via `enableJsonResponse: true`.
  const currentAccept = String(req.headers.accept ?? "");
  if (!currentAccept.includes("application/json") || !currentAccept.includes("text/event-stream")) {
    setIncomingHeader(req, "accept", "Accept", "application/json, text/event-stream");
  }

  // Ensure Content-Type is present on POST requests when proxies strip or alter charset casing
  if (req.method === "POST" && !String(req.headers["content-type"] ?? "").toLowerCase().includes("application/json")) {
    setIncomingHeader(req, "content-type", "Content-Type", "application/json");
  }

  // Disable arbitrary local disk read/write tools over remote HTTP MCP transport for zero-trust security
  const mcpServer = createStoriaMcpServer({
    serverUrl: serverBaseUrl,
    allowLocalFilesystem: false,
    autoApproveTools: options?.autoApproveTools,
    toolProfile: options?.toolProfile,
  });
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  res.on("close", () => {
    void transport.close().catch(() => {});
    void mcpServer.close().catch(() => {});
  });

  await mcpServer.connect(transport);
  await transport.handleRequest(req, res, parsedBody);
}
