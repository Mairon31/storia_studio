#!/usr/bin/env node
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createStoriaMcpServer } from "./server.js";

export * from "./audit.js";
export * from "./client.js";
export * from "./http.js";
export * from "./server.js";

/**
 * Redirects any accidental stdout console methods to stderr while running on MCP stdio transport
 * so non-JSON-RPC log lines can never corrupt framed protocol messages.
 */
function guardStdioStdout(): void {
  const toStderr = (...args: unknown[]) => {
    console.error(...args);
  };
  console.log = toStderr;
  console.info = toStderr;
  console.debug = toStderr;
  console.warn = toStderr;
}

async function main() {
  guardStdioStdout();
  const server = createStoriaMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("[storia-studio-mcp] Connected over stdio");

  let exiting = false;
  const shutdown = () => {
    if (exiting) return;
    exiting = true;
    void server
      .close()
      .catch(() => {})
      .finally(() => process.exit(0));
  };
  process.stdin.once("end", shutdown);
  process.stdin.once("close", shutdown);
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

// Run stdio server only when executed directly (including via bin symlinks on macOS/Linux/Windows)
const isDirectExecution = (() => {
  if (typeof process === "undefined" || !process.argv[1]) return false;
  try {
    const entryReal = fs.realpathSync(process.argv[1]);
    const selfReal = fs.realpathSync(fileURLToPath(import.meta.url));
    return entryReal === selfReal;
  } catch {
    // Fall back only when realpath fails (e.g., virtual/bundled filesystem)
    const normalizedArg = process.argv[1].replace(/\\/g, "/");
    return /(?:^|\/)(?:storia-studio-mcp|apps\/mcp\/(?:dist|src)\/index\.[jt]s)$/.test(normalizedArg);
  }
})();

if (isDirectExecution) {
  main().catch((err) => {
    console.error("[storia-studio-mcp] Fatal error:", err);
    process.exit(1);
  });
}
