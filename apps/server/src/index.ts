import { buildServer } from "./app.js";
import {
  attachLoopbackIpv6Bridge,
  ConnectivityManager,
  LoopbackIpv6Bridge,
  readBootstrapBindSettings,
} from "./connectivity.js";
import {
  resolveDefaultConnectivityConfigPath,
  resolveDefaultLibrariesConfigPath,
  resolveDefaultModelsRootDir,
  resolveDefaultOAuthStorePath,
  resolveDefaultOnboardingConfigPath,
  resolveDefaultProjectsDir,
  resolveDefaultRuntimeReleasesDir,
  resolveDefaultStudioDistDir,
  resolveDefaultTtsModelsDir,
  resolveDefaultUpdatesConfigPath,
  resolveDefaultUpdatesDir,
  resolveDesktopBootstrapConfigPath,
} from "./dataPaths.js";

const connectivityConfigPath = resolveDefaultConnectivityConfigPath();
const boot = await readBootstrapBindSettings(connectivityConfigPath);
const port = boot.port;
const host = boot.host;
const projectsDir = resolveDefaultProjectsDir();
const modelsDir = resolveDefaultModelsRootDir();
const studioDistDir = resolveDefaultStudioDistDir();
const ttsModelsDir = resolveDefaultTtsModelsDir();
const librariesConfigPath = resolveDefaultLibrariesConfigPath();
const oauthStorePath = resolveDefaultOAuthStorePath();
const onboardingConfigPath = resolveDefaultOnboardingConfigPath();
const bootstrapConfigPath = resolveDesktopBootstrapConfigPath();
const updatesConfigPath = resolveDefaultUpdatesConfigPath();
const updatesDir = resolveDefaultUpdatesDir();
const runtimeReleasesDir = resolveDefaultRuntimeReleasesDir();

const app = await buildServer({
  projectsDir,
  modelsDir,
  studioDistDir,
  ttsModelsDir,
  connectivityConfigPath,
  librariesConfigPath,
  oauthStorePath,
  onboardingConfigPath,
  bootstrapConfigPath,
  updatesConfigPath,
  updatesDir,
  runtimeReleasesDir,
  listeningHost: host,
  listeningPort: port,
  logger: true,
});

let ipv6Bridge: LoopbackIpv6Bridge | null = null;

app.addHook("onClose", async () => {
  if (ipv6Bridge) {
    const bridge = ipv6Bridge;
    ipv6Bridge = null;
    await bridge.close().catch(() => {});
  }
});

let shuttingDown = false;
const handleShutdownSignal = (signal: string) => {
  if (shuttingDown) return;
  shuttingDown = true;
  app.log.info(`Received ${signal}; shutting down Storia Studio server and active child processes cleanly...`);
  // Hard failsafe so keep-alive HTTP/WS sockets never stall process termination
  const forceTimer = setTimeout(() => {
    process.exit(0);
  }, 4_000);
  forceTimer.unref?.();
  void app
    .close()
    .catch((err) => {
      app.log.warn(`Error during graceful shutdown: ${err instanceof Error ? err.message : String(err)}`);
    })
    .finally(() => {
      clearTimeout(forceTimer);
      process.exit(0);
    });
};

const TRANSIENT_SOCKET_ERROR_CODES = new Set([
  "ECONNRESET",
  "EPIPE",
  "ERR_STREAM_PREMATURE_CLOSE",
  "ERR_STREAM_DESTROYED",
  "ECANCELED",
]);

process.on("unhandledRejection", (reason) => {
  app.log.error({ err: reason }, "Unhandled promise rejection in Storia Studio server (kept alive)");
});

process.on("uncaughtException", (err) => {
  const code = (err as NodeJS.ErrnoException | undefined)?.code;
  if (code && TRANSIENT_SOCKET_ERROR_CODES.has(code)) {
    app.log.warn({ err, code }, "Ignored transient socket/stream error in Storia Studio server");
    return;
  }
  app.log.fatal({ err }, "Fatal uncaught exception in Storia Studio server; exiting");
  if (!shuttingDown) {
    shuttingDown = true;
    const forceTimer = setTimeout(() => {
      process.exit(1);
    }, 3_000);
    forceTimer.unref?.();
    void app
      .close()
      .catch(() => {})
      .finally(() => {
        clearTimeout(forceTimer);
        process.exit(1);
      });
  }
});

process.once("SIGINT", () => handleShutdownSignal("SIGINT"));
process.once("SIGTERM", () => handleShutdownSignal("SIGTERM"));
process.once("SIGHUP", () => handleShutdownSignal("SIGHUP"));

try {
  await app.listen({ port, host });
  const boundAddr = app.server.address();
  const actualPort = boundAddr && typeof boundAddr === "object" && boundAddr.port ? boundAddr.port : port;
  const actualHost = boundAddr && typeof boundAddr === "object" && boundAddr.address ? boundAddr.address : host;

  const cm = (app as typeof app & { connectivityManager?: ConnectivityManager }).connectivityManager;
  if (actualHost === "127.0.0.1" || actualHost === "0.0.0.0") {
    ipv6Bridge = await attachLoopbackIpv6Bridge(actualPort, "127.0.0.1");
    cm?.setIpv6LoopbackActive(Boolean(ipv6Bridge));
  } else if (actualHost === "::1" || actualHost === "::") {
    cm?.setIpv6LoopbackActive(true);
  }

  app.log.info(
    `Storia Studio server listening on ${actualHost}:${actualPort}${ipv6Bridge ? " (+ [::1] IPv6 loopback bridge)" : ""} (projects: ${projectsDir})`,
  );

  if (boot.autoStartTunnel && cm) {
    cm.startTunnel({
      targetPort: actualPort,
      listeningHost: actualHost,
      ipv6LoopbackActive: Boolean(ipv6Bridge) || actualHost === "::1" || actualHost === "::",
    })
      .then((st) => {
        if (st.publicUrl) {
          app.log.info(`Auto-started ${st.provider} tunnel: ${st.publicUrl} (MCP: ${st.mcpUrl})`);
        } else if (st.routeWarning) {
          app.log.warn(`Auto-start tunnel warning: ${st.routeWarning}`);
        } else if (st.error) {
          app.log.warn(`Auto-start tunnel failed: ${st.error}`);
        }
      })
      .catch((err) => {
        app.log.warn(`Auto-start tunnel error: ${err instanceof Error ? err.message : String(err)}`);
      });
  }
} catch (err) {
  const code = (err as NodeJS.ErrnoException | undefined)?.code;
  if (code === "EADDRINUSE") {
    app.log.error(
      { err, host, port },
      `Port ${port} is already in use on ${host}. Close any other Storia Studio server / Desktop instance or set STORIA_SERVER_PORT.`,
    );
  } else {
    app.log.error(err);
  }
  process.exit(1);
}
