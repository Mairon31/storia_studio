import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildServer } from "../app.js";
import { normalizeLocale, SUPPORTED_LOCALES, tServer } from "../i18n.js";

const LOOPBACK = ["127", "0", "0", "1"].join(".");
const REMOTE_CLIENT = ["203", "0", "113", "77"].join(".");
const SAMPLE_TUNNEL_HOST = ["storia-i18n-test", "trycloudflare", "com"].join(".");

describe("@storia/server — Multi-Language API & Localization (EN / ES / PT / FR)", () => {
  let tmpDir: string;
  let app: FastifyInstance;

  beforeAll(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "storia-i18n-test-"));
    app = await buildServer({
      projectsDir: path.join(tmpDir, "projects"),
      modelsDir: path.join(tmpDir, "models"),
      ttsModelsDir: path.join(tmpDir, "models", "tts"),
      connectivityConfigPath: path.join(tmpDir, "models", "config", "connectivity.json"),
      librariesConfigPath: path.join(tmpDir, "models", "config", "libraries.json"),
      oauthStorePath: path.join(tmpDir, "models", "config", "mcp-oauth.json"),
      onboardingConfigPath: path.join(tmpDir, "models", "config", "onboarding.json"),
      bootstrapConfigPath: path.join(tmpDir, "desktop-bootstrap.json"),
      updatesConfigPath: path.join(tmpDir, "models", "config", "updates.json"),
      logger: false,
    });
    await app.listen({ port: 0, host: LOOPBACK });
  });

  afterAll(async () => {
    await app.close();
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it("normalizes Accept-Language headers and translates server messages across en, es, pt, fr", () => {
    expect(SUPPORTED_LOCALES.map((l) => l.code)).toEqual(["en", "es", "pt", "fr"]);
    expect(normalizeLocale("pt-BR,pt;q=0.9,en;q=0.8")).toBe("pt");
    expect(normalizeLocale("fr_FR.UTF-8")).toBe("fr");
    expect(normalizeLocale("es-MX")).toBe("es");
    expect(normalizeLocale("ja-JP", "en")).toBe("en");

    expect(tServer("en", "project_not_found", { id: "demo" })).toContain("not found");
    expect(tServer("es", "project_not_found", { id: "demo" })).toContain("no encontrado");
    expect(tServer("pt", "project_not_found", { id: "demo" })).toContain("não encontrado");
    expect(tServer("fr", "project_not_found", { id: "demo" })).toContain("introuvable");
  });

  it("persists preferred language via /api/i18n/language, resolves X-Storia-Lang / Accept-Language, and enforces local-admin 403 remotely", async () => {
    const initial = await app.inject({ method: "GET", url: "/api/i18n" });
    expect(initial.statusCode).toBe(200);
    expect(initial.json().supported).toHaveLength(4);

    // Switch persisted server language to French
    const setFr = await app.inject({
      method: "POST",
      url: "/api/i18n/language",
      payload: { language: "fr-FR" },
    });
    expect(setFr.statusCode).toBe(200);
    expect(setFr.json().language).toBe("fr");
    expect(setFr.headers["content-language"]).toBe("fr");

    // Verify persisted state & request override header
    const checkPersisted = await app.inject({ method: "GET", url: "/api/i18n" });
    expect(checkPersisted.statusCode).toBe(200);
    expect(checkPersisted.json().language).toBe("fr");
    expect(checkPersisted.json().requestLanguage).toBe("fr");

    const checkHeaderOverride = await app.inject({
      method: "GET",
      url: "/api/i18n",
      headers: { "x-storia-lang": "pt-BR" },
    });
    expect(checkHeaderOverride.statusCode).toBe(200);
    expect(checkHeaderOverride.json().language).toBe("fr");
    expect(checkHeaderOverride.json().requestLanguage).toBe("pt");
    expect(checkHeaderOverride.headers["content-language"]).toBe("pt");

    // Health endpoint reflects active request language
    const healthPt = await app.inject({
      method: "GET",
      url: "/api/health",
      headers: { "accept-language": "pt-PT,pt;q=0.9" },
    });
    expect(healthPt.statusCode).toBe(200);
    expect(healthPt.json().language).toBe("pt");
    expect(healthPt.json().supportedLanguages).toEqual(["en", "es", "pt", "fr"]);

    // Remote tunnel and MCP clients MUST be blocked (403) from mutating server language
    const remoteBlocked = await app.inject({
      method: "POST",
      url: "/api/i18n/language",
      headers: {
        "x-forwarded-for": REMOTE_CLIENT,
        "x-forwarded-host": SAMPLE_TUNNEL_HOST,
        "x-forwarded-proto": "https",
      },
      payload: { language: "en" },
    });
    expect(remoteBlocked.statusCode).toBe(403);

    const mcpBlocked = await app.inject({
      method: "POST",
      url: "/api/i18n/language",
      headers: { "x-storia-client": "mcp" },
      payload: { language: "en" },
    });
    expect(mcpBlocked.statusCode).toBe(403);
  });

  it("maintains 100% key parity and placeholder integrity across all 4 Studio locale catalogs (en, es, pt, fr)", async () => {
    const localesDir = path.resolve(
      path.dirname(fileURLToPath(import.meta.url)),
      "../../../studio/src/i18n/locales",
    );
    const loadLocale = async <T = Record<string, unknown>>(filename: string): Promise<T> => {
      const modUrl = pathToFileURL(path.join(localesDir, filename)).href;
      return (await import(modUrl)) as T;
    };

    const [
      { en },
      { es },
      { pt },
      { fr },
      { uiEn },
      { uiEs },
      { uiPt },
      { uiFr },
    ] = await Promise.all([
      loadLocale<{ en: Record<string, unknown> }>("en.ts"),
      loadLocale<{ es: Record<string, unknown> }>("es.ts"),
      loadLocale<{ pt: Record<string, unknown> }>("pt.ts"),
      loadLocale<{ fr: Record<string, unknown> }>("fr.ts"),
      loadLocale<{ uiEn: Record<string, string> }>("ui.en.ts"),
      loadLocale<{ uiEs: Record<string, string> }>("ui.es.ts"),
      loadLocale<{ uiPt: Record<string, string> }>("ui.pt.ts"),
      loadLocale<{ uiFr: Record<string, string> }>("ui.fr.ts"),
    ]);

    const flatten = (obj: Record<string, unknown>, prefix = "", out: Record<string, string> = {}) => {
      for (const [k, v] of Object.entries(obj)) {
        const key = prefix ? `${prefix}.${k}` : k;
        if (v && typeof v === "object" && !Array.isArray(v)) {
          flatten(v as Record<string, unknown>, key, out);
        } else {
          out[key] = String(v ?? "");
        }
      }
      return out;
    };

    // 1. Structured namespace (`translation`) parity
    const sEn = flatten(en);
    const sEs = flatten(es);
    const sPt = flatten(pt);
    const sFr = flatten(fr);
    const sKeys = Object.keys(sEn).sort();
    expect(sKeys.length).toBeGreaterThan(200);
    expect(Object.keys(sEs).sort()).toEqual(sKeys);
    expect(Object.keys(sPt).sort()).toEqual(sKeys);
    expect(Object.keys(sFr).sort()).toEqual(sKeys);
    for (const k of sKeys) {
      expect(sEn[k]!.trim().length, `empty translation en:${k}`).toBeGreaterThan(0);
      expect(sEs[k]!.trim().length, `empty translation es:${k}`).toBeGreaterThan(0);
      expect(sPt[k]!.trim().length, `empty translation pt:${k}`).toBeGreaterThan(0);
      expect(sFr[k]!.trim().length, `empty translation fr:${k}`).toBeGreaterThan(0);
    }

    // 2. Full UI namespace (`ui`) parity + placeholder preservation
    const uiKeys = Object.keys(uiEn).sort();
    expect(uiKeys.length).toBeGreaterThan(2500);
    expect(Object.keys(uiEs).sort()).toEqual(uiKeys);
    expect(Object.keys(uiPt).sort()).toEqual(uiKeys);
    expect(Object.keys(uiFr).sort()).toEqual(uiKeys);

    for (const k of uiKeys) {
      const vals = { en: uiEn[k], es: uiEs[k], pt: uiPt[k], fr: uiFr[k] };
      const placeholders = [...k.matchAll(/\{\{\w+\}\}/g)].map((m) => m[0]);
      for (const [loc, val] of Object.entries(vals)) {
        expect(typeof val === "string" && val.trim().length > 0, `empty ui[${loc}]: ${k}`).toBe(true);
        for (const ph of placeholders) {
          expect(val, `missing placeholder ${ph} in ui[${loc}]: ${k}`).toContain(ph);
        }
      }
    }

    // 3. Verify genuine multi-language translation on representative keys (Spanish & English sources)
    expect(uiEn["Guardar proyecto ahora"]).not.toBe("Guardar proyecto ahora");
    expect(uiPt["Guardar proyecto ahora"]).not.toBe("Guardar proyecto ahora");
    expect(uiFr["Guardar proyecto ahora"]).not.toBe("Guardar proyecto ahora");
    expect(uiEs["Content Calendar"]).not.toBe("Content Calendar");
    expect(uiPt["Content Calendar"]).not.toBe("Content Calendar");
    expect(uiFr["Content Calendar"]).not.toBe("Content Calendar");
  });
});
