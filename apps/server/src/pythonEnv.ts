import { execFile } from "node:child_process";
import fsSync from "node:fs";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { buildEnrichedChildEnv, resolveDefaultTtsModelsDir } from "./dataPaths.js";

const execFileAsync = promisify(execFile);

export interface ResolvedPythonRunner {
  bin: string;
  prefixArgs: string[];
  translatePaths: boolean;
  isVenv: boolean;
}

let cachedIsWsl: boolean | null = null;

export function isWslEnvironment(): boolean {
  if (cachedIsWsl !== null) return cachedIsWsl;
  if (process.platform !== "linux") {
    cachedIsWsl = false;
    return false;
  }
  try {
    const ver = fsSync.readFileSync("/proc/version", "utf8");
    cachedIsWsl = /microsoft|wsl/i.test(ver);
  } catch {
    cachedIsWsl = Boolean(process.env.WSL_DISTRO_NAME || process.env.WSL_INTEROP);
  }
  return cachedIsWsl;
}

/**
 * Returns the managed isolated virtual environment root (`<modelsDir>/tts/.venv`)
 * used to install/uninstall TTS & Whisper Python runtimes without colliding with
 * PEP 668 (`externally-managed-environment`) on Ubuntu 24.04+, Debian 12+, Arch, Fedora, or macOS Homebrew.
 */
export function resolveManagedTtsVenvDir(modelsDir?: string): string {
  const base = path.resolve(modelsDir ?? resolveDefaultTtsModelsDir());
  if (path.basename(base).toLowerCase() === "tts") {
    return path.join(base, ".venv");
  }
  return path.join(base, "tts", ".venv");
}

export function getVenvPythonExecutable(venvDir: string): string {
  return process.platform === "win32"
    ? path.join(venvDir, "Scripts", "python.exe")
    : path.join(venvDir, "bin", "python");
}

function getSystemPythonCandidates(): { bin: string; prefixArgs: string[]; translatePaths: boolean }[] {
  const custom = process.env.STORIA_PYTHON_PATH?.trim();
  const out: { bin: string; prefixArgs: string[]; translatePaths: boolean }[] = [];
  if (custom) {
    out.push({ bin: custom, prefixArgs: [], translatePaths: false });
  }

  if (process.platform === "win32") {
    out.push(
      { bin: "python", prefixArgs: [], translatePaths: false },
      { bin: "py", prefixArgs: ["-3"], translatePaths: false },
    );
    const localAppData = process.env.LOCALAPPDATA ?? path.join(os.homedir(), "AppData", "Local");
    const pyProgramsDir = path.join(localAppData, "Programs", "Python");
    try {
      if (fsSync.existsSync(pyProgramsDir)) {
        const dirs = fsSync.readdirSync(pyProgramsDir).sort((a, b) => {
          const na = Number(a.match(/(\d+)/)?.[1] ?? 0);
          const nb = Number(b.match(/(\d+)/)?.[1] ?? 0);
          return nb !== na ? nb - na : b.localeCompare(a);
        });
        for (const d of dirs) {
          const exe = path.join(pyProgramsDir, d, "python.exe");
          if (fsSync.existsSync(exe)) {
            out.push({ bin: exe, prefixArgs: [], translatePaths: false });
          }
        }
      }
    } catch {
      // Ignore directory scan errors
    }
    return out;
  }

  // macOS & Linux: prefer python3 (including Homebrew /opt/homebrew/bin/python3 & /usr/local/bin/python3)
  out.push(
    { bin: "python3", prefixArgs: [], translatePaths: false },
    { bin: "/opt/homebrew/bin/python3", prefixArgs: [], translatePaths: false },
    { bin: "/usr/local/bin/python3", prefixArgs: [], translatePaths: false },
    { bin: "/usr/bin/python3", prefixArgs: [], translatePaths: false },
    { bin: "python", prefixArgs: [], translatePaths: false },
  );

  if (isWslEnvironment()) {
    out.push({ bin: "python.exe", prefixArgs: [], translatePaths: true });
  }
  return out;
}

async function canExecutePython(bin: string, prefixArgs: string[], env: NodeJS.ProcessEnv): Promise<boolean> {
  try {
    await execFileAsync(bin, [...prefixArgs, "-c", "import sys; assert sys.version_info >= (3, 9)"], {
      timeout: 5_000,
      windowsHide: true,
      env,
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Resolves the best available Python interpreter for Storia Studio:
 * 1. Managed isolated venv (`<modelsDir>/tts/.venv`) if created
 * 2. System/Homebrew `python3` / `python` / `py -3`
 * 3. WSL fallback `python.exe` (when native Linux `python3` lacks the requested module)
 */
export async function resolvePythonRunner(opts?: {
  modelsDir?: string;
  preferModule?: string;
}): Promise<ResolvedPythonRunner> {
  const env = buildEnrichedChildEnv();
  const venvDir = resolveManagedTtsVenvDir(opts?.modelsDir);
  const venvPy = getVenvPythonExecutable(venvDir);

  if (fsSync.existsSync(venvPy)) {
    if (!opts?.preferModule) {
      if (await canExecutePython(venvPy, [], env)) {
        return { bin: venvPy, prefixArgs: [], translatePaths: false, isVenv: true };
      }
    } else {
      try {
        await execFileAsync(venvPy, ["-c", `import ${opts.preferModule}`], {
          timeout: 4_000,
          windowsHide: true,
          env,
        });
        return { bin: venvPy, prefixArgs: [], translatePaths: false, isVenv: true };
      } catch {
        // Fall through to check system python if module isn't in venv
      }
    }
  }

  const candidates = getSystemPythonCandidates();
  let firstWorking: { bin: string; prefixArgs: string[]; translatePaths: boolean } | null = null;

  for (const cand of candidates) {
    if (!(await canExecutePython(cand.bin, cand.prefixArgs, env))) continue;
    if (!firstWorking) firstWorking = cand;
    if (!opts?.preferModule) {
      return { ...cand, isVenv: false };
    }
    try {
      await execFileAsync(cand.bin, [...cand.prefixArgs, "-c", `import ${opts.preferModule}`], {
        timeout: 4_000,
        windowsHide: true,
        env,
      });
      return { ...cand, isVenv: false };
    } catch {
      // Try next candidate
    }
  }

  if (firstWorking) {
    return { ...firstWorking, isVenv: false };
  }

  if (fsSync.existsSync(venvPy)) {
    return { bin: venvPy, prefixArgs: [], translatePaths: false, isVenv: true };
  }

  return {
    bin: process.platform === "win32" ? "python" : "python3",
    prefixArgs: [],
    translatePaths: false,
    isVenv: false,
  };
}

/**
 * Ensures an isolated Python virtual environment exists at `<modelsDir>/tts/.venv`
 * with `--system-site-packages` so existing heavy packages (e.g. CUDA PyTorch or faster-whisper)
 * remain visible while new `pip install` / `pip uninstall` calls never trigger PEP 668
 * (`externally-managed-environment`) on Linux or macOS Homebrew Python.
 */
export async function ensureManagedTtsVenv(modelsDir?: string): Promise<string> {
  const env = buildEnrichedChildEnv({ PYTHONIOENCODING: "utf-8" });
  const venvDir = resolveManagedTtsVenvDir(modelsDir);
  const venvPy = getVenvPythonExecutable(venvDir);

  if (fsSync.existsSync(venvPy) && (await canExecutePython(venvPy, [], env))) {
    return venvPy;
  }

  // Locate a native system/Homebrew Python interpreter (never WSL .exe for creating a Linux venv)
  const nativeCandidates = getSystemPythonCandidates().filter((c) => !c.translatePaths);
  let basePy: { bin: string; prefixArgs: string[] } | null = null;
  for (const cand of nativeCandidates) {
    if (await canExecutePython(cand.bin, cand.prefixArgs, env)) {
      basePy = cand;
      break;
    }
  }

  if (!basePy) {
    throw Object.assign(
      new Error(
        process.platform === "darwin"
          ? "Python 3 no detectado. Instálalo con: brew install python"
          : process.platform === "win32"
            ? "Python 3 no detectado. Instálalo con: winget install Python.Python.3.12"
            : "Python 3 no detectado. Instálalo con: sudo apt install -y python3 python3-venv python3-pip",
      ),
      { statusCode: 400 },
    );
  }

  await fs.mkdir(path.dirname(venvDir), { recursive: true });
  // Clean up any half-created broken venv directory before recreating
  await fs.rm(venvDir, { recursive: true, force: true }).catch(() => {});

  try {
    await execFileAsync(
      basePy.bin,
      [...basePy.prefixArgs, "-m", "venv", "--system-site-packages", venvDir],
      {
        timeout: 90_000,
        windowsHide: true,
        env,
      },
    );
  } catch {
    // Fallback without --system-site-packages if a custom Python build restricts it
    await fs.rm(venvDir, { recursive: true, force: true }).catch(() => {});
    try {
      await execFileAsync(basePy.bin, [...basePy.prefixArgs, "-m", "venv", venvDir], {
        timeout: 90_000,
        windowsHide: true,
        env,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      throw Object.assign(
        new Error(
          process.platform === "linux"
            ? `No se pudo crear el entorno virtual Python en '${venvDir}' (${msg}). En Debian/Ubuntu ejecuta: sudo apt install -y python3-venv`
            : `No se pudo crear el entorno virtual Python en '${venvDir}': ${msg}`,
        ),
        { statusCode: 500 },
      );
    }
  }

  if (!fsSync.existsSync(venvPy)) {
    throw Object.assign(
      new Error(`El entorno virtual Python se creó pero no se encontró el ejecutable '${venvPy}'.`),
      { statusCode: 500 },
    );
  }

  return venvPy;
}
