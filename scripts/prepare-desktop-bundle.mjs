#!/usr/bin/env node
/**
 * Stages a self-contained, minimal production runtime payload into:
 *   `apps/desktop/src-tauri/resources/runtime/`
 *
 * Includes:
 *   - Compiled `packages/schema/dist`, `apps/server/dist`, `apps/mcp/dist`, `apps/studio/dist`
 *   - Python helper scripts (`scripts/transcribe_audio.py`, `scripts/tts_local.py`)
 *   - Production-only `node_modules/` resolved recursively from `@storia/server`, `@storia/mcp`, `@storia/schema`
 *
 * Excludes personal projects, downloaded models, devDependencies (vite/typescript/vitest), and secrets.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const RUNTIME_OUT = path.join(ROOT_DIR, "apps", "desktop", "src-tauri", "resources", "runtime");
const ROOT_NODE_MODULES = path.join(ROOT_DIR, "node_modules");

const skipBuild = process.argv.includes("--skip-build");

function parseTargetFlag() {
  const idx = process.argv.indexOf("--target");
  const rawTriple =
    (idx !== -1 && process.argv[idx + 1] ? process.argv[idx + 1] : null) ||
    process.env.TAURI_ENV_TARGET_TRIPLE ||
    process.env.CARGO_BUILD_TARGET ||
    process.env.STORIA_TARGET_TRIPLE ||
    "";
  const triple = rawTriple.trim().toLowerCase();
  if (!triple) {
    return { targetPlatform: process.platform, targetArch: process.arch, triple: `${process.platform}-${process.arch}` };
  }
  const targetPlatform = triple.includes("windows")
    ? "win32"
    : triple.includes("darwin") || triple.includes("apple")
      ? "darwin"
      : triple.includes("linux")
        ? "linux"
        : process.platform;
  const targetArch =
    triple.startsWith("aarch64") || triple.includes("arm64")
      ? "arm64"
      : triple.startsWith("x86_64") || triple.includes("x64")
        ? "x64"
        : triple.startsWith("i686") || triple.includes("ia32")
          ? "ia32"
          : process.arch;
  return { targetPlatform, targetArch, triple };
}

const { targetPlatform, targetArch, triple: targetTriple } = parseTargetFlag();

async function listFilesRecursive(dir) {
  const out = [];
  if (!(await exists(dir))) return out;
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      out.push(...(await listFilesRecursive(full)));
    } else if (e.isFile()) {
      out.push(full);
    }
  }
  return out;
}

/**
 * Inspects a compiled Node-API / N-API `.node` binary header and validates that its OS format
 * and CPU architecture match the target desktop bundle (`win32`, `darwin`, `linux` x `x64`/`arm64`).
 */
async function inspectNativeAddonBinary(filePath) {
  const fh = await fs.open(filePath, "r");
  try {
    const buf = Buffer.alloc(1024);
    const { bytesRead } = await fh.read(buf, 0, buf.length, 0);
    if (bytesRead < 64) {
      return { format: "unknown", arches: [], detail: `truncated binary (${bytesRead} bytes)` };
    }

    // Windows PE/COFF (`MZ` header -> `PE\0\0` -> Machine u16 LE)
    if (buf[0] === 0x4d && buf[1] === 0x5a) {
      const peOffset = buf.readUInt32LE(0x3c);
      if (peOffset + 6 <= bytesRead && buf.toString("ascii", peOffset, peOffset + 4) === "PE\0\0") {
        const machine = buf.readUInt16LE(peOffset + 4);
        const archMap = { 0x8664: "x64", 0xaa64: "arm64", 0x014c: "ia32" };
        const arch = archMap[machine] ?? `0x${machine.toString(16)}`;
        return { format: "win32", arches: [arch], detail: `PE/${arch}` };
      }
      return { format: "win32", arches: [], detail: "PE (header offset > 1024)" };
    }

    // Linux ELF (`\x7fELF` -> e_machine u16 LE at offset 18)
    if (buf[0] === 0x7f && buf.toString("ascii", 1, 4) === "ELF") {
      const isLittleEndian = buf[5] === 1;
      const machine = isLittleEndian ? buf.readUInt16LE(18) : buf.readUInt16BE(18);
      const archMap = { 0x3e: "x64", 0xb7: "arm64", 0x03: "ia32", 0x28: "arm" };
      const arch = archMap[machine] ?? `0x${machine.toString(16)}`;
      return { format: "linux", arches: [arch], detail: `ELF/${arch}` };
    }

    // macOS Mach-O 64-bit (LE/BE) or Universal FAT binary
    const magicBE = buf.readUInt32BE(0);
    const decodeMachCpu = (cputype) => {
      if (cputype === 0x0100000c) return "arm64";
      if (cputype === 0x01000007) return "x64";
      if (cputype === 0x00000007) return "ia32";
      return `0x${(cputype >>> 0).toString(16)}`;
    };
    if (magicBE === 0xcffaedfe) {
      const arch = decodeMachCpu(buf.readUInt32LE(4));
      return { format: "darwin", arches: [arch], detail: `Mach-O/${arch}` };
    }
    if (magicBE === 0xfeedfacf) {
      const arch = decodeMachCpu(buf.readUInt32BE(4));
      return { format: "darwin", arches: [arch], detail: `Mach-O/${arch}` };
    }
    if (magicBE === 0xcafebabe || magicBE === 0xbebafeca) {
      const nfat = magicBE === 0xcafebabe ? buf.readUInt32BE(4) : buf.readUInt32LE(4);
      const arches = [];
      for (let i = 0; i < Math.min(nfat, 8); i++) {
        const off = 8 + i * 20;
        if (off + 4 > bytesRead) break;
        const cpu = magicBE === 0xcafebabe ? buf.readUInt32BE(off) : buf.readUInt32LE(off);
        arches.push(decodeMachCpu(cpu));
      }
      return { format: "darwin", arches, detail: `Mach-O-Universal[${arches.join(",")}]` };
    }

    return { format: "unknown", arches: [], detail: `magic=0x${magicBE.toString(16)}` };
  } finally {
    await fh.close();
  }
}

async function validateAndPruneNativeAddons(runtimeNmDir) {
  const allFiles = await listFilesRecursive(runtimeNmDir);
  const nodeAddons = allFiles.filter((f) => f.toLowerCase().endsWith(".node"));
  let validatedCount = 0;
  let prunedCount = 0;

  for (const addonPath of nodeAddons) {
    if (!(await exists(addonPath))) continue;
    const relPosix = path.relative(runtimeNmDir, addonPath).replace(/\\/g, "/");

    // Prune foreign prebuilds/<platform>-<arch[+arch2]> directories bundled by multi-OS packages
    const prebuildMatch = relPosix.match(/(?:^|\/)prebuilds\/(win32|darwin|linux)-([a-z0-9+]+)\//i);
    if (prebuildMatch) {
      const pbPlat = prebuildMatch[1].toLowerCase();
      const pbArches = prebuildMatch[2].toLowerCase().split("+").filter(Boolean);
      if (pbPlat !== targetPlatform || !pbArches.includes(targetArch)) {
        await fs.rm(addonPath, { force: true }).catch(() => {});
        prunedCount++;
        continue;
      }
    }

    const info = await inspectNativeAddonBinary(addonPath);
    if (info.format !== targetPlatform || (info.arches.length > 0 && !info.arches.includes(targetArch))) {
      throw new Error(
        `[desktop:bundle] Native addon platform/arch mismatch for target ${targetPlatform}-${targetArch}: ${relPosix} is ${info.detail}`,
      );
    }

    if (process.platform !== "win32") {
      await fs.chmod(addonPath, 0o755).catch(() => {});
    }
    validatedCount++;
  }

  return { validatedCount, prunedCount };
}

async function ensureLfShebangAndExecMode(filePath) {
  const raw = await fs.readFile(filePath);
  if (raw.subarray(0, 2).toString("ascii") === "#!") {
    const nlIdx = raw.indexOf(0x0a);
    if (nlIdx > 0 && raw[nlIdx - 1] === 0x0d) {
      const normalized = Buffer.from(raw.toString("utf8").replace(/\r\n/g, "\n"), "utf8");
      await fs.writeFile(filePath, normalized);
    }
  }
  if (process.platform !== "win32") {
    await fs.chmod(filePath, 0o755);
  }
}

async function exists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function copyDir(src, dst, filterFn) {
  await fs.mkdir(path.dirname(dst), { recursive: true });
  await fs.cp(src, dst, {
    recursive: true,
    dereference: true,
    force: true,
    filter: filterFn
      ? (source) => {
          if (source === src) return true;
          return filterFn(source, path.basename(source));
        }
      : undefined,
  });
}

async function runWithConcurrency(items, limit, worker) {
  let idx = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (idx < items.length) {
      const cur = items[idx++];
      await worker(cur);
    }
  });
  await Promise.all(runners);
}

async function readJson(filePath) {
  return JSON.parse(await fs.readFile(filePath, "utf8"));
}

/**
 * Resolves a package directory starting from `fromDir` (after resolving symlinks so pnpm's
 * `.pnpm/<pkg>/node_modules/` virtual store siblings are discovered accurately), then falling
 * back to hoisted workspace `node_modules`.
 */
async function resolvePackageDir(pkgName, fromDir, fallbackRoots) {
  const realFrom = await fs.realpath(fromDir).catch(() => fromDir);
  const searchRoots = [];

  // Walk upward from realFrom collecting every `node_modules` directory (exact Node.js resolution)
  let cur = realFrom;
  while (true) {
    if (path.basename(cur) === "node_modules") {
      searchRoots.push(cur);
    } else {
      searchRoots.push(path.join(cur, "node_modules"));
    }
    const parent = path.dirname(cur);
    if (parent === cur) break;
    cur = parent;
    const rel = path.relative(ROOT_DIR, cur);
    if (rel.startsWith("..") || path.isAbsolute(rel)) break;
  }

  for (const fb of fallbackRoots) {
    searchRoots.push(fb);
  }

  for (const nmRoot of searchRoots) {
    const candidate = path.join(nmRoot, ...pkgName.split("/"));
    if (await exists(path.join(candidate, "package.json"))) {
      return await fs.realpath(candidate).catch(() => candidate);
    }
  }
  return null;
}

/**
 * Recursively collects all production dependencies (including pnpm virtual-store transitive deps).
 * Returns:
 *   - `topLevel`: Map<pkgName, realSrcDir>
 *   - `nested`: Array<{ parentPkgName: string, depName: string, srcDir: string }> for version conflicts
 */
async function collectProdDependencies(seedPkgDirs) {
  const queue = [];
  const topLevel = new Map(); // pkgName -> realSrcDir
  const nested = []; // { parentDstRel, depName, srcDir }
  const visitedEdges = new Set();

  const fallbackRoots = [
    ROOT_NODE_MODULES,
    path.join(ROOT_DIR, "apps", "server", "node_modules"),
    path.join(ROOT_DIR, "apps", "mcp", "node_modules"),
    path.join(ROOT_DIR, "packages", "schema", "node_modules"),
  ];

  for (const dir of seedPkgDirs) {
    const pkg = await readJson(path.join(dir, "package.json"));
    for (const dep of Object.keys(pkg.dependencies ?? {})) {
      if (!dep.startsWith("@storia/")) {
        queue.push({ name: dep, fromDir: dir, parentDstRel: null });
      }
    }
  }

  while (queue.length > 0) {
    const { name, fromDir, parentDstRel } = queue.shift();
    if (name.startsWith("@storia/")) continue;

    const realPkgDir = await resolvePackageDir(name, fromDir, fallbackRoots);
    if (!realPkgDir) continue;

    let targetDstRel;
    const existingTop = topLevel.get(name);
    if (!existingTop) {
      topLevel.set(name, realPkgDir);
      targetDstRel = path.join(...name.split("/"));
    } else if (existingTop === realPkgDir) {
      continue;
    } else if (parentDstRel) {
      // Different version of same package needed by a transitive parent -> nest under parent/node_modules/
      targetDstRel = path.join(parentDstRel, "node_modules", ...name.split("/"));
      nested.push({ targetDstRel, srcDir: realPkgDir });
    } else {
      continue;
    }

    const edgeKey = `${targetDstRel}::${realPkgDir}`;
    if (visitedEdges.has(edgeKey)) continue;
    visitedEdges.add(edgeKey);

    const pkg = await readJson(path.join(realPkgDir, "package.json"));
    const nextDeps = [
      ...Object.keys(pkg.dependencies ?? {}),
      ...Object.keys(pkg.optionalDependencies ?? {}),
    ];
    for (const dep of nextDeps) {
      if (!dep.startsWith("@storia/")) {
        queue.push({ name: dep, fromDir: realPkgDir, parentDstRel: targetDstRel });
      }
    }
  }

  return { topLevel, nested };
}

async function measureBytes(dir) {
  let total = 0;
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      total += await measureBytes(full);
    } else {
      const st = await fs.stat(full);
      total += st.size;
    }
  }
  return total;
}

async function main() {
  if (!skipBuild) {
    console.log("[desktop:bundle] Building workspace packages (schema, renderer, server, mcp, studio)...");
    if (process.platform === "win32") {
      execFileSync("cmd.exe", ["/d", "/s", "/c", "pnpm", "build"], { cwd: ROOT_DIR, stdio: "inherit" });
    } else {
      execFileSync("pnpm", ["build"], { cwd: ROOT_DIR, stdio: "inherit" });
    }
  }

  console.log("[desktop:bundle] Staging runtime bundle into apps/desktop/src-tauri/resources/runtime...");
  await fs.rm(RUNTIME_OUT, { recursive: true, force: true, maxRetries: 6, retryDelay: 150 });
  await fs.mkdir(RUNTIME_OUT, { recursive: true });

  // 1. Copy compiled dist outputs & manifests (excluding __tests__, types, and source maps)
  const noTestsFilter = (_fullPath, name) =>
    name !== "__tests__" &&
    !name.endsWith(".test.js") &&
    !name.endsWith(".test.d.ts") &&
    !name.endsWith(".d.ts") &&
    !name.endsWith(".map");

  const workspaceParts = [
    { src: "packages/schema/dist", dst: "packages/schema/dist" },
    { src: "apps/server/dist", dst: "apps/server/dist" },
    { src: "apps/mcp/dist", dst: "apps/mcp/dist" },
    { src: "apps/studio/dist", dst: "apps/studio/dist" },
  ];

  for (const part of workspaceParts) {
    await copyDir(path.join(ROOT_DIR, part.src), path.join(RUNTIME_OUT, part.dst), noTestsFilter);
  }

  // Copy workspace package.json manifests + root ESM manifest + LICENSE
  for (const rel of [
    "packages/schema/package.json",
    "apps/server/package.json",
    "apps/mcp/package.json",
    "LICENSE.md",
  ]) {
    const dst = path.join(RUNTIME_OUT, rel);
    await fs.mkdir(path.dirname(dst), { recursive: true });
    await fs.copyFile(path.join(ROOT_DIR, rel), dst);
  }

  await fs.writeFile(
    path.join(RUNTIME_OUT, "package.json"),
    JSON.stringify({ name: "storia-studio-runtime", private: true, type: "module" }, null, 2) + "\n",
    "utf8",
  );

  // Stamp build metadata (`build-info.json`) used by the in-app Stable/Nightly auto-updater
  const rootPkg = await readJson(path.join(ROOT_DIR, "package.json"));
  const safeGit = (gitArgs) => {
    try {
      return execFileSync("git", gitArgs, { cwd: ROOT_DIR, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    } catch {
      return "";
    }
  };
  const commitSha = (process.env.GITHUB_SHA || safeGit(["rev-parse", "HEAD"]) || "").trim();
  const commitShort = commitSha ? commitSha.slice(0, 7) : "local";
  const commitMessage = (process.env.STORIA_COMMIT_MESSAGE || safeGit(["log", "-1", "--pretty=%s"]) || "").trim();
  const buildChannel = process.env.STORIA_BUILD_CHANNEL === "nightly" ? "nightly" : "stable";
  const repoSlug = (process.env.GITHUB_REPOSITORY || process.env.STORIA_UPDATE_REPO || "Mairon31/storia_studio").trim();
  await fs.writeFile(
    path.join(RUNTIME_OUT, "build-info.json"),
    JSON.stringify(
      {
        version: rootPkg.version || "0.2.5",
        channel: buildChannel,
        commitSha,
        commitShort,
        commitMessage,
        builtAt: new Date().toISOString(),
        repo: repoSlug,
      },
      null,
      2,
    ) + "\n",
    "utf8",
  );

  // Copy ALL Python helper scripts (`scripts/*.py`) for local Whisper, offline TTS, and runtime tooling
  const srcScriptsDir = path.join(ROOT_DIR, "scripts");
  const dstScriptsDir = path.join(RUNTIME_OUT, "scripts");
  await fs.mkdir(dstScriptsDir, { recursive: true });
  const srcScriptEntries = await fs.readdir(srcScriptsDir, { withFileTypes: true });
  const pythonScriptNames = srcScriptEntries
    .filter((e) => e.isFile() && e.name.endsWith(".py"))
    .map((e) => e.name)
    .sort();
  if (pythonScriptNames.length === 0) {
    throw new Error("[desktop:bundle] No Python scripts (scripts/*.py) found in workspace.");
  }
  for (const scriptName of pythonScriptNames) {
    const src = path.join(srcScriptsDir, scriptName);
    const dst = path.join(dstScriptsDir, scriptName);
    await fs.copyFile(src, dst);
    await ensureLfShebangAndExecMode(dst);
  }

  // 2. Copy production-only node_modules
  const runtimeNm = path.join(RUNTIME_OUT, "node_modules");
  await fs.mkdir(runtimeNm, { recursive: true });

  // Place internal @storia/schema directly inside node_modules/@storia/schema so ESM resolution works everywhere
  await copyDir(
    path.join(RUNTIME_OUT, "packages", "schema"),
    path.join(runtimeNm, "@storia", "schema"),
  );

  const { topLevel, nested } = await collectProdDependencies([
    path.join(ROOT_DIR, "packages", "schema"),
    path.join(ROOT_DIR, "apps", "server"),
    path.join(ROOT_DIR, "apps", "mcp"),
  ]);

  const BLOCKED_NM_DIRS = new Set([
    ".cache",
    ".github",
    ".husky",
    ".vscode",
    "test",
    "tests",
    "__tests__",
    "spec",
    "docs",
    "doc",
    "examples",
    "example",
    "benchmark",
    "benchmarks",
    "integration",
    "node_modules",
  ]);
  const BLOCKED_NM_EXTS = [
    ".map",
    ".ps1",
    ".psm1",
    ".sh",
    ".bash",
    ".bat",
    ".cmd",
    ".vbs",
    ".d.ts",
    ".d.cts",
    ".d.mts",
    ".tst.ts",
    ".test-d.ts",
    ".markdown",
  ];
  const nmFilter = (_full, name) => {
    const lower = name.toLowerCase();
    if (BLOCKED_NM_DIRS.has(lower)) return false;
    for (const ext of BLOCKED_NM_EXTS) {
      if (lower.endsWith(ext)) return false;
    }
    return true;
  };

  await runWithConcurrency(Array.from(topLevel.entries()), 12, async ([pkgName, srcDir]) => {
    const dstDir = path.join(runtimeNm, ...pkgName.split("/"));
    await copyDir(srcDir, dstDir, nmFilter);
  });
  await runWithConcurrency(nested, 12, async ({ targetDstRel, srcDir }) => {
    const dstDir = path.join(runtimeNm, targetDstRel);
    await copyDir(srcDir, dstDir, nmFilter);
  });

  // Ensure executable permissions (0o755) and LF shebangs on macOS/Linux entrypoints and bundled binaries
  for (const execRel of ["apps/mcp/dist/index.js", "apps/server/dist/index.js"]) {
    const execPath = path.join(RUNTIME_OUT, execRel);
    if (await exists(execPath)) {
      await ensureLfShebangAndExecMode(execPath);
    }
  }
  const runtimeBinDir = path.join(RUNTIME_OUT, "bin");
  if (process.platform !== "win32" && (await exists(runtimeBinDir))) {
    const binEntries = await fs.readdir(runtimeBinDir, { withFileTypes: true });
    for (const e of binEntries) {
      if (e.isFile()) {
        await fs.chmod(path.join(runtimeBinDir, e.name), 0o755);
      }
    }
  }

  // Validate platform/architecture of all native `.node` addons inside runtime node_modules
  const nativeCheck = await validateAndPruneNativeAddons(runtimeNm);

  const requiredStagedFiles = [
    "apps/server/dist/index.js",
    "apps/mcp/dist/index.js",
    "apps/mcp/dist/http.js",
    "apps/studio/dist/index.html",
    "apps/studio/dist/favicon.svg",
    ...pythonScriptNames.map((name) => `scripts/${name}`),
    "node_modules/@storia/schema/dist/index.js",
  ];
  for (const rel of requiredStagedFiles) {
    const full = path.join(RUNTIME_OUT, rel);
    if (!(await exists(full))) {
      throw new Error(`[desktop:bundle] Missing required runtime file after staging: ${rel}`);
    }
    const st = await fs.stat(full);
    if (st.size <= 0) {
      throw new Error(`[desktop:bundle] Required runtime file is empty after staging: ${rel}`);
    }
  }

  const totalBytes = await measureBytes(RUNTIME_OUT);
  console.log(
    `[desktop:bundle] Runtime staged cleanly for ${targetTriple} (${targetPlatform}-${targetArch}): ` +
      `${topLevel.size} prod packages (+${nested.length} nested), ${pythonScriptNames.length} python scripts, ` +
      `${nativeCheck.validatedCount} native .node addons verified (${nativeCheck.prunedCount} foreign prebuilds pruned), ` +
      `${(totalBytes / (1024 * 1024)).toFixed(1)} MB total.`,
  );
}

main().catch((err) => {
  console.error("[desktop:bundle] Failed:", err);
  process.exit(1);
});
