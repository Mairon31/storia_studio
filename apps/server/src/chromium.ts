import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { chromium, type Browser } from "playwright-core";

export interface HeadlessRenderBackendInfo {
  isHardwareGpu: boolean;
  backend: "d3d11" | "metal" | "vulkan" | "egl" | "swiftshader";
  vendor: string;
  renderer: string;
}

/**
 * Discovers an installed Chromium/Chrome binary without triggering a heavy download.
 * Supports Linux/WSL2 (`~/.cache/ms-playwright`), Windows (`%LOCALAPPDATA%\ms-playwright`),
 * and system Chrome/Edge installations.
 */
export function findChromiumExecutable(): string | undefined {
  const envCandidates = [
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    process.env.STORIA_CHROMIUM_PATH,
    process.env.PUPPETEER_EXECUTABLE_PATH,
    process.env.CHROME_PATH,
  ];
  for (const envPath of envCandidates) {
    if (envPath && fs.existsSync(envPath)) return envPath;
  }

  const cacheRoots: string[] = [];
  if (process.env.PLAYWRIGHT_BROWSERS_PATH && process.env.PLAYWRIGHT_BROWSERS_PATH !== "0") {
    cacheRoots.push(path.resolve(process.env.PLAYWRIGHT_BROWSERS_PATH));
  }
  if (process.platform === "win32") {
    const localAppData = process.env.LOCALAPPDATA ?? path.join(os.homedir(), "AppData", "Local");
    cacheRoots.push(path.join(localAppData, "ms-playwright"));
  } else if (process.platform === "darwin") {
    cacheRoots.push(
      path.join(os.homedir(), "Library", "Caches", "ms-playwright"),
      path.join(os.homedir(), ".cache", "ms-playwright"),
    );
  } else {
    cacheRoots.push(path.join(os.homedir(), ".cache", "ms-playwright"));
  }

  for (const pwCache of cacheRoots) {
    if (!fs.existsSync(pwCache)) continue;
    const dirs = fs.readdirSync(pwCache).sort((a, b) => {
      const na = Number(a.match(/-(\d+)$/)?.[1] ?? 0);
      const nb = Number(b.match(/-(\d+)$/)?.[1] ?? 0);
      return nb !== na ? nb - na : b.localeCompare(a);
    });
    const macFullCandidates =
      process.arch === "arm64"
        ? ["chrome-mac-arm64", "chrome-mac-x64"]
        : ["chrome-mac-x64", "chrome-mac-arm64"];
    const macShellCandidates =
      process.arch === "arm64"
        ? ["chrome-headless-shell-mac-arm64", "chrome-headless-shell-mac-x64"]
        : ["chrome-headless-shell-mac-x64", "chrome-headless-shell-mac-arm64"];
    // Prefer full chromium over headless shell because full chromium has stronger WebGL2 & GPU support
    for (const dir of dirs) {
      if (!dir.startsWith("chromium-")) continue;
      const candidates = [
        path.join(pwCache, dir, "chrome-linux64", "chrome"),
        path.join(pwCache, dir, "chrome-linux", "chrome"),
        path.join(pwCache, dir, "chrome-win64", "chrome.exe"),
        path.join(pwCache, dir, "chrome-win", "chrome.exe"),
        ...macFullCandidates.map((sub) =>
          path.join(pwCache, dir, sub, "Google Chrome for Testing.app", "Contents", "MacOS", "Google Chrome for Testing"),
        ),
        path.join(pwCache, dir, "chrome-mac", "Chromium.app", "Contents", "MacOS", "Chromium"),
      ];
      for (const c of candidates) {
        if (fs.existsSync(c)) return c;
      }
    }
    for (const dir of dirs) {
      if (!dir.startsWith("chromium_headless_shell-")) continue;
      const candidates = [
        path.join(pwCache, dir, "chrome-headless-shell-linux64", "chrome-headless-shell"),
        path.join(pwCache, dir, "chrome-headless-shell-win64", "chrome-headless-shell.exe"),
        ...macShellCandidates.map((sub) =>
          path.join(pwCache, dir, sub, "chrome-headless-shell"),
        ),
        path.join(pwCache, dir, "chrome-linux", "headless_shell"),
      ];
      for (const c of candidates) {
        if (fs.existsSync(c)) return c;
      }
    }
  }

  const localAppData = process.env.LOCALAPPDATA ?? path.join(os.homedir(), "AppData", "Local");
  const programFiles = process.env.ProgramFiles || process.env.PROGRAMFILES || "C:\\Program Files";
  const programFilesX86 = process.env["ProgramFiles(x86)"] || "C:\\Program Files (x86)";
  const systemCandidates =
    process.platform === "win32"
      ? [
          path.join(programFiles, "Google", "Chrome", "Application", "chrome.exe"),
          path.join(programFilesX86, "Google", "Chrome", "Application", "chrome.exe"),
          path.join(localAppData, "Google", "Chrome", "Application", "chrome.exe"),
          path.join(programFiles, "Microsoft", "Edge", "Application", "msedge.exe"),
          path.join(programFilesX86, "Microsoft", "Edge", "Application", "msedge.exe"),
          path.join(localAppData, "Chromium", "Application", "chrome.exe"),
          path.join(localAppData, "BraveSoftware", "Brave-Browser", "Application", "brave.exe"),
        ]
      : process.platform === "darwin"
        ? [
            "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
            "/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary",
            "/Applications/Chromium.app/Contents/MacOS/Chromium",
            "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
            "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
            path.join(os.homedir(), "Applications", "Google Chrome.app", "Contents", "MacOS", "Google Chrome"),
            path.join(os.homedir(), "Applications", "Chromium.app", "Contents", "MacOS", "Chromium"),
            "/opt/homebrew/bin/chromium",
            "/usr/local/bin/chromium",
          ]
        : [
            "/usr/bin/chromium",
            "/usr/bin/chromium-browser",
            "/snap/bin/chromium",
            "/usr/bin/google-chrome",
            "/usr/bin/google-chrome-stable",
            "/usr/bin/google-chrome-beta",
            "/usr/local/bin/chromium",
            "/usr/local/bin/google-chrome",
            "/usr/bin/microsoft-edge",
            "/usr/bin/brave-browser",
            "/var/lib/flatpak/exports/bin/org.chromium.Chromium",
            "/var/lib/flatpak/exports/bin/com.google.Chrome",
            "/var/lib/flatpak/exports/bin/com.brave.Browser",
            path.join(os.homedir(), ".local", "share", "flatpak", "exports", "bin", "org.chromium.Chromium"),
          ];

  for (const c of systemCandidates) {
    if (fs.existsSync(c)) return c;
  }

  return undefined;
}

let sharedBrowser: Browser | null = null;
let launchingPromise: Promise<Browser> | null = null;
let activeBackendInfo: HeadlessRenderBackendInfo = {
  isHardwareGpu: false,
  backend: "swiftshader",
  vendor: "unknown",
  renderer: "uninitialized",
};

export function getHeadlessRenderBackendInfo(): HeadlessRenderBackendInfo {
  return { ...activeBackendInfo };
}

function buildLaunchEnv(): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [k, v] of Object.entries(process.env)) {
    if (v !== undefined) env[k] = v;
  }
  if (process.platform === "linux") {
    const multiarch = process.arch === "arm64" ? "aarch64-linux-gnu" : "x86_64-linux-gnu";
    const localLibs = path.join(os.homedir(), ".local", "storia-chromium-libs", "usr", "lib", multiarch);
    if (fs.existsSync(localLibs)) {
      env.LD_LIBRARY_PATH = env.LD_LIBRARY_PATH ? `${localLibs}:${env.LD_LIBRARY_PATH}` : localLibs;
    }
  }
  return env;
}

const BASE_COMMON_ARGS = [
  "--disable-dev-shm-usage",
  "--enable-webgl",
  "--ignore-gpu-blocklist",
  "--disable-gpu-vsync",
  "--disable-background-timer-throttling",
  "--disable-renderer-backgrounding",
  "--disable-backgrounding-occluded-windows",
  "--autoplay-policy=no-user-gesture-required",
];

/**
 * Determines whether Chromium requires `--no-sandbox` / `--disable-setuid-sandbox`.
 * Enabled automatically on Linux when running as root, in containers, WSL2, CI, AppImage,
 * or kernels/AppArmor profiles restricting unprivileged user namespaces (e.g. Ubuntu 24.04).
 */
export function shouldUseChromiumNoSandbox(): boolean {
  const override = process.env.STORIA_CHROMIUM_NO_SANDBOX?.trim().toLowerCase();
  if (override === "1" || override === "true") return true;
  if (override === "0" || override === "false") return false;

  if (process.platform !== "linux") {
    return false;
  }

  if (typeof process.getuid === "function" && process.getuid() === 0) {
    return true;
  }
  if (process.env.CI === "true" || process.env.GITHUB_ACTIONS === "true" || Boolean(process.env.APPIMAGE)) {
    return true;
  }
  if (fs.existsSync("/.dockerenv") || fs.existsSync("/run/.containerenv")) {
    return true;
  }
  try {
    const procVersion = fs.readFileSync("/proc/version", "utf8");
    if (/microsoft/i.test(procVersion)) return true;
  } catch {
    // Ignore non-proc environments
  }
  try {
    const cgroup = fs.readFileSync("/proc/1/cgroup", "utf8");
    if (/docker|kubepods|containerd|lxc/i.test(cgroup)) return true;
  } catch {
    // Ignore
  }
  try {
    const usernsClone = fs.readFileSync("/proc/sys/kernel/unprivileged_userns_clone", "utf8").trim();
    if (usernsClone === "0") return true;
  } catch {
    // Kernel may not expose this sysctl
  }
  try {
    const apparmorUserns = fs.readFileSync("/proc/sys/kernel/apparmor_restrict_unprivileged_userns", "utf8").trim();
    if (apparmorUserns === "1") return true;
  } catch {
    // Kernel may not expose this sysctl
  }
  return false;
}

function buildCommonChromiumArgs(forceNoSandbox = false): string[] {
  const args = [...BASE_COMMON_ARGS];
  if (forceNoSandbox || shouldUseChromiumNoSandbox()) {
    args.unshift("--no-sandbox", "--disable-setuid-sandbox", "--disable-gpu-sandbox");
  } else if (process.platform === "linux") {
    args.push("--disable-gpu-sandbox");
  }
  return args;
}

function buildCandidateLaunchProfiles(forceNoSandbox = false): Array<{
  backend: HeadlessRenderBackendInfo["backend"];
  expectHardware: boolean;
  args: string[];
}> {
  const commonArgs = buildCommonChromiumArgs(forceNoSandbox);
  const mode = (process.env.STORIA_RENDER_GPU ?? "auto").trim().toLowerCase();
  const swiftshaderProfile = {
    backend: "swiftshader" as const,
    expectHardware: false,
    args: [
      ...commonArgs,
      "--enable-unsafe-swiftshader",
      "--use-gl=angle",
      "--use-angle=swiftshader-webgl",
    ],
  };

  if (mode === "cpu" || mode === "swiftshader" || mode === "software" || mode === "0" || mode === "false") {
    return [swiftshaderProfile];
  }

  const candidates: Array<{
    backend: HeadlessRenderBackendInfo["backend"];
    expectHardware: boolean;
    args: string[];
  }> = [];

  if (process.platform === "win32") {
    candidates.push({
      backend: "d3d11",
      expectHardware: true,
      args: [...commonArgs, "--use-gl=angle", "--use-angle=d3d11"],
    });
  } else if (process.platform === "darwin") {
    candidates.push({
      backend: "metal",
      expectHardware: true,
      args: [...commonArgs, "--use-gl=angle", "--use-angle=metal"],
    });
  } else if (process.platform === "linux" && fs.existsSync("/dev/dri")) {
    candidates.push(
      {
        backend: "vulkan",
        expectHardware: true,
        args: [
          ...commonArgs,
          "--use-gl=angle",
          "--use-angle=vulkan",
          "--enable-features=Vulkan,VulkanFromANGLE,DefaultANGLEVulkan",
          "--disable-vulkan-surface",
        ],
      },
      {
        backend: "egl",
        expectHardware: true,
        args: [...commonArgs, "--use-gl=angle", "--use-angle=gl-egl"],
      },
    );
  }

  if (mode !== "gpu-only") {
    candidates.push(swiftshaderProfile);
  }
  return candidates;
}

async function probeBrowserWebGL2(browser: Browser): Promise<{
  ok: boolean;
  isHardwareGpu: boolean;
  vendor: string;
  renderer: string;
}> {
  const page = await browser.newPage({ viewport: { width: 64, height: 64 } });
  try {
    const info = await page.evaluate(() => {
      const canvas = document.createElement("canvas");
      canvas.width = 64;
      canvas.height = 64;
      const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true });
      if (!gl) return { ok: false, vendor: "", renderer: "" };
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      const vendor = String(ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR) ?? "");
      const renderer = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) ?? "");
      // Quick sanity draw + readPixels verify
      gl.clearColor(0.25, 0.5, 0.75, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const px = new Uint8Array(4);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      const readOk = (px[3] ?? 0) === 255 && (px[2] ?? 0) > 150;
      return { ok: readOk, vendor, renderer };
    });
    const isSoftware = /swiftshader|llvmpipe|softpipe|lavapipe|swrast|subzero|apple software renderer|microsoft basic render|\bwarp\b/i.test(info.renderer);
    return {
      ok: info.ok,
      isHardwareGpu: info.ok && !isSoftware,
      vendor: info.vendor || "unknown",
      renderer: info.renderer || "unknown",
    };
  } catch {
    return { ok: false, isHardwareGpu: false, vendor: "unknown", renderer: "probe-failed" };
  } finally {
    await page.close().catch(() => {});
  }
}

export async function getHeadlessBrowser(): Promise<Browser> {
  if (sharedBrowser && sharedBrowser.isConnected()) {
    return sharedBrowser;
  }
  if (launchingPromise) return launchingPromise;

  launchingPromise = (async () => {
    const executablePath = findChromiumExecutable();
    const env = buildLaunchEnv();
    const mode = (process.env.STORIA_RENDER_GPU ?? "auto").trim().toLowerCase();
    const initialNoSandbox = shouldUseChromiumNoSandbox();
    const profileSets: Array<{ useNoSandbox: boolean; profiles: ReturnType<typeof buildCandidateLaunchProfiles> }> =
      initialNoSandbox
        ? [{ useNoSandbox: true, profiles: buildCandidateLaunchProfiles(true) }]
        : process.platform === "linux"
          ? [
              { useNoSandbox: false, profiles: buildCandidateLaunchProfiles(false) },
              { useNoSandbox: true, profiles: buildCandidateLaunchProfiles(true) },
            ]
          : [{ useNoSandbox: false, profiles: buildCandidateLaunchProfiles(false) }];
    let lastError: unknown = null;

    for (const { useNoSandbox, profiles } of profileSets) {
      for (const profile of profiles) {
        let browser: Browser | null = null;
        try {
          browser = await chromium.launch({
            headless: true,
            executablePath,
            chromiumSandbox: !useNoSandbox,
            env,
            args: profile.args,
          });
          const probe = await probeBrowserWebGL2(browser);
          if (!probe.ok) {
            await browser.close().catch(() => {});
            browser = null;
            continue;
          }
          // Reject software fallbacks when gpu-only is requested, or while alternate profiles remain
          const isLastProfile = profile === profiles[profiles.length - 1];
          if (profile.expectHardware && !probe.isHardwareGpu && (mode === "gpu-only" || !isLastProfile)) {
            await browser.close().catch(() => {});
            browser = null;
            if (mode === "gpu-only") {
              lastError = new Error(
                `STORIA_RENDER_GPU=gpu-only rejected software WebGL2 renderer (${probe.renderer})`,
              );
            }
            continue;
          }
          activeBackendInfo = {
            isHardwareGpu: probe.isHardwareGpu,
            backend: probe.isHardwareGpu ? profile.backend : "swiftshader",
            vendor: probe.vendor,
            renderer: probe.renderer,
          };
          browser.on("disconnected", () => {
            if (sharedBrowser === browser) sharedBrowser = null;
          });
          sharedBrowser = browser;
          return browser;
        } catch (err) {
          lastError = err;
          if (browser) {
            await browser.close().catch(() => {});
          }
        }
      }
    }

    throw lastError instanceof Error
      ? lastError
      : new Error("Failed to launch headless Chromium with WebGL2 support");
  })();

  try {
    return await launchingPromise;
  } finally {
    launchingPromise = null;
  }
}

export async function closeHeadlessBrowser(): Promise<void> {
  if (launchingPromise) {
    await launchingPromise.catch(() => {});
  }
  if (sharedBrowser) {
    await sharedBrowser.close().catch(() => {});
    sharedBrowser = null;
  }
}
