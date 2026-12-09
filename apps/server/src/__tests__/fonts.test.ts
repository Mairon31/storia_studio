import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildServer } from "../app.js";
import {
  assertAllowedFontUrl,
  assertSafeRawFilename,
  FontValidationError,
  inferFontMetadataFromFilename,
  UserFontManager,
  validateFontMagicBytes,
} from "../fontManager.js";

function makeTtf(seed = 1): Buffer {
  const buf = Buffer.alloc(64, seed);
  buf.writeUInt32BE(0x00010000, 0);
  return buf;
}

function makeOtf(seed = 2): Buffer {
  const buf = Buffer.alloc(64, seed);
  buf.write("OTTO", 0, "ascii");
  return buf;
}

function makeWoff2(seed = 3): Buffer {
  const buf = Buffer.alloc(64, seed);
  buf.write("wOF2", 0, "ascii");
  return buf;
}

function makeWoff(seed = 4): Buffer {
  const buf = Buffer.alloc(64, seed);
  buf.write("wOFF", 0, "ascii");
  return buf;
}

describe("UserFontManager unit security & parsing", () => {
  it("validates font magic bytes strictly per format", () => {
    expect(validateFontMagicBytes(makeTtf(), "ttf")).toBe(true);
    expect(validateFontMagicBytes(makeOtf(), "otf")).toBe(true);
    expect(validateFontMagicBytes(makeWoff2(), "woff2")).toBe(true);
    expect(validateFontMagicBytes(makeWoff(), "woff")).toBe(true);

    const fake = Buffer.from("<html><script>alert(1)</script></html>");
    expect(validateFontMagicBytes(fake, "ttf")).toBe(false);
    expect(validateFontMagicBytes(fake, "otf")).toBe(false);
    expect(validateFontMagicBytes(fake, "woff2")).toBe(false);
    expect(validateFontMagicBytes(fake, "woff")).toBe(false);
    // Cross-format spoof rejected
    expect(validateFontMagicBytes(makeTtf(), "woff2")).toBe(false);
    expect(validateFontMagicBytes(makeWoff2(), "ttf")).toBe(false);
  });

  it("blocks path traversal and unsupported file extensions", () => {
    expect(() => assertSafeRawFilename("../../evil.ttf")).toThrow(FontValidationError);
    expect(() => assertSafeRawFilename("sub/dir/font.woff2")).toThrow(FontValidationError);
    expect(() => assertSafeRawFilename("sub\\font.otf")).toThrow(FontValidationError);
    expect(() => assertSafeRawFilename("font\0.ttf")).toThrow(FontValidationError);
    expect(() => assertSafeRawFilename("payload.exe")).toThrow(FontValidationError);
    expect(() => assertSafeRawFilename("vector.svg")).toThrow(FontValidationError);
    expect(assertSafeRawFilename("MyBrand-Bold.woff2")).toBe("MyBrand-Bold.woff2");
  });

  it("enforces HTTPS allowlist anti-SSRF rules", () => {
    expect(assertAllowedFontUrl("https://api.fontsource.org/v1/fonts").hostname).toBe("api.fontsource.org");
    expect(assertAllowedFontUrl("https://cdn.jsdelivr.net/fontsource/fonts/inter@5/latin-400-normal.woff2").hostname).toBe("cdn.jsdelivr.net");
    expect(assertAllowedFontUrl("https://fonts.googleapis.com/css2?family=Inter").hostname).toBe("fonts.googleapis.com");
    expect(assertAllowedFontUrl("https://fonts.gstatic.com/s/inter/v1/a.woff2").hostname).toBe("fonts.gstatic.com");
    expect(assertAllowedFontUrl("https://api.fontshare.com/v2/fonts?page=1&limit=100").hostname).toBe("api.fontshare.com");
    expect(assertAllowedFontUrl("https://cdn.fontshare.com/wf/ABC/DEF/GHI.woff2").hostname).toBe("cdn.fontshare.com");

    expect(() => assertAllowedFontUrl("http://cdn.jsdelivr.net/a.woff2")).toThrow(FontValidationError);
    expect(() => assertAllowedFontUrl("https://user:pass@cdn.jsdelivr.net/a.woff2")).toThrow(FontValidationError);
    expect(() => assertAllowedFontUrl("https://127.0.0.1/a.woff2")).toThrow(FontValidationError);
    expect(() => assertAllowedFontUrl("https://169.254.169.254/latest/meta-data")).toThrow(FontValidationError);
    expect(() => assertAllowedFontUrl("https://evil.example/font.woff2")).toThrow(FontValidationError);
  });

  it("infers clean family name, weight, and style from filenames", () => {
    expect(inferFontMetadataFromFilename("ClashDisplay-SemiBold.woff2")).toEqual({
      family: "Clash Display",
      weight: 600,
      style: "normal",
    });
    expect(inferFontMetadataFromFilename("MyBrand_BoldItalic.ttf")).toEqual({
      family: "My Brand",
      weight: 700,
      style: "italic",
    });
    expect(inferFontMetadataFromFilename("inter-latin-800-normal.woff2")).toEqual({
      family: "inter",
      weight: 800,
      style: "normal",
    });
  });

  it("blocks SSRF redirects to untrusted hosts", async () => {
    const tmp = await fs.mkdtemp(path.join(os.tmpdir(), "storia-font-ssrf-"));
    try {
      const mgr = new UserFontManager({
        fontsDir: tmp,
        fetchImpl: async () =>
          new Response(null, {
            status: 302,
            headers: { location: "https://169.254.169.254/latest/meta-data" },
          }),
      });
      await expect(
        mgr.installOnlineFont({ source: "fontsource", fontId: "0xproto" }),
      ).rejects.toThrow(FontValidationError);
    } finally {
      await fs.rm(tmp, { recursive: true, force: true });
    }
  });
});

describe("Fonts HTTP API routes (/api/fonts*)", () => {
  let tmpRoot: string;
  let userFontsDir: string;
  let app: FastifyInstance;
  let simulateOffline = false;

  const mockWoff2Regular = makeWoff2(0x41);
  const mockWoff2Bold = makeWoff2(0x42);

  const mockFetch = async (url: string): Promise<Response> => {
    if (simulateOffline) {
      throw new Error("Simulated offline network error");
    }
    if (url === "https://api.fontsource.org/v1/fonts") {
      return new Response(
        JSON.stringify([
          {
            id: "space-grotesk",
            family: "Space Grotesk",
            subsets: ["latin", "latin-ext"],
            weights: [400, 500, 700],
            styles: ["normal"],
            defSubset: "latin",
            variable: true,
            category: "sans-serif",
            license: "OFL-1.1",
            type: "google",
          },
          {
            id: "bebas-neue",
            family: "Bebas Neue",
            subsets: ["latin"],
            weights: [400],
            styles: ["normal"],
            defSubset: "latin",
            variable: false,
            category: "display",
            license: "OFL-1.1",
            type: "google",
          },
          {
            id: "0xproto",
            family: "0xProto",
            subsets: ["latin"],
            weights: [400, 700],
            styles: ["normal", "italic"],
            defSubset: "latin",
            variable: false,
            category: "monospace",
            license: "OFL-1.1",
            type: "other",
          },
          {
            id: "material-symbols",
            family: "Material Symbols",
            subsets: ["latin"],
            weights: [400],
            styles: ["normal"],
            category: "icons",
            license: "Apache-2.0",
            type: "google",
          },
        ]),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    }

    if (url === "https://api.fontsource.org/v1/fonts/space-grotesk") {
      return new Response(
        JSON.stringify({
          id: "space-grotesk",
          family: "Space Grotesk",
          defSubset: "latin",
          category: "sans-serif",
          license: "OFL-1.1",
          source: "https://github.com/floriankarsten/space-grotesk",
          variants: {
            "400": {
              normal: {
                latin: {
                  url: {
                    woff2: "https://cdn.jsdelivr.net/fontsource/fonts/space-grotesk@5/latin-400-normal.woff2",
                  },
                },
              },
            },
            "700": {
              normal: {
                latin: {
                  url: {
                    woff2: "https://cdn.jsdelivr.net/fontsource/fonts/space-grotesk@5/latin-700-normal.woff2",
                  },
                },
              },
            },
          },
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    }

    if (url === "https://api.fontshare.com/v2/fonts?page=1&limit=100") {
      return new Response(
        JSON.stringify({
          count: 1,
          has_more: false,
          fonts: [
            {
              slug: "satoshi",
              name: "Satoshi",
              category: "Sans",
              license_type: "itf_ffl",
              publisher: { name: "Indian Type Foundry" },
              styles: [
                {
                  file: "//cdn.fontshare.com/wf/TEST/SATOSHI/400",
                  is_italic: false,
                  is_variable: false,
                  weight: { weight: 400 },
                },
                {
                  file: "//cdn.fontshare.com/wf/TEST/SATOSHI/700",
                  is_italic: false,
                  is_variable: false,
                  weight: { weight: 700 },
                },
              ],
            },
          ],
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    }

    if (url.endsWith("400-normal.woff2") || url.endsWith("/400.woff2")) {
      return new Response(new Uint8Array(mockWoff2Regular), {
        status: 200,
        headers: { "content-type": "font/woff2" },
      });
    }
    if (url.endsWith("700-normal.woff2") || url.endsWith("/700.woff2")) {
      return new Response(new Uint8Array(mockWoff2Bold), {
        status: 200,
        headers: { "content-type": "font/woff2" },
      });
    }

    return new Response("Not found", { status: 404 });
  };

  beforeAll(async () => {
    tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), "storia-fonts-api-"));
    const projectsDir = path.join(tmpRoot, "projects");
    const directorDir = path.join(tmpRoot, "director");
    userFontsDir = path.join(tmpRoot, "user-fonts");
    await fs.mkdir(projectsDir, { recursive: true });
    await fs.mkdir(path.join(directorDir, "assets", "fonts"), { recursive: true });
    await fs.writeFile(path.join(directorDir, "assets", "fonts", "Caveat.ttf"), makeTtf(0x10));

    app = await buildServer({
      projectsDir,
      stickmanDirectorDir: directorDir,
      modelsDir: path.join(tmpRoot, "models"),
      userFontsDir,
      fontFetchImpl: mockFetch,
      publisherDisableTimers: true,
      logger: false,
    });
  });

  afterAll(async () => {
    await app.close();
    await fs.rm(tmpRoot, { recursive: true, force: true });
  });

  it("keeps bundled OFL fonts accessible at GET /api/fonts and /api/fonts/Caveat.ttf", async () => {
    const listRes = await app.inject({ method: "GET", url: "/api/fonts" });
    expect(listRes.statusCode).toBe(200);
    const body = listRes.json();
    expect(body.bundledCount).toBe(1);
    expect(body.installedCount).toBe(0);
    expect(body.fonts[0].family).toBe("Caveat");
    expect(body.fonts[0].source).toBe("bundled");
    expect(body.fonts[0].deletable).toBe(false);

    const fileRes = await app.inject({ method: "GET", url: "/api/fonts/Caveat.ttf" });
    expect(fileRes.statusCode).toBe(200);
    expect(fileRes.headers["content-type"]).toContain("font/ttf");
    expect(fileRes.headers["x-content-type-options"]).toBe("nosniff");
  });

  it("imports multi-weight local fonts, serves binaries, renames, and deletes cleanly", async () => {
    const regularBuf = makeWoff2(0x11);
    const boldBuf = makeWoff2(0x22);

    const importRes = await app.inject({
      method: "POST",
      url: "/api/fonts/import",
      payload: {
        files: [
          {
            filename: "StudioPoster-Regular.woff2",
            base64: `data:font/woff2;base64,${regularBuf.toString("base64")}`,
            category: "display",
          },
          {
            filename: "StudioPoster-Bold.woff2",
            base64: boldBuf.toString("base64"),
            category: "display",
          },
        ],
      },
    });
    expect(importRes.statusCode).toBe(201);
    const importedBody = importRes.json();
    expect(importedBody.ok).toBe(true);
    expect(importedBody.imported).toHaveLength(2);
    expect(importedBody.installedCount).toBe(2);
    expect(importedBody.imported.map((r: { weight: number }) => r.weight).sort()).toEqual([400, 700]);
    expect(importedBody.imported[0].family).toBe("Studio Poster");

    const servedFilename = importedBody.imported[0].filename as string;
    const binRes = await app.inject({
      method: "GET",
      url: `/api/fonts/${encodeURIComponent(servedFilename)}`,
    });
    expect(binRes.statusCode).toBe(200);
    expect(binRes.headers["content-type"]).toContain("font/woff2");
    expect(binRes.rawPayload.equals(regularBuf)).toBe(true);

    // Rename entire family via PATCH
    const patchRes = await app.inject({
      method: "PATCH",
      url: `/api/fonts/${encodeURIComponent("Studio Poster")}`,
      payload: { family: "Poster Headline", category: "serif", byFamily: true },
    });
    expect(patchRes.statusCode).toBe(200);
    expect(patchRes.json().updated).toHaveLength(2);
    expect(patchRes.json().updated[0].family).toBe("Poster Headline");
    expect(patchRes.json().updated[0].category).toBe("serif");

    // Delete single weight
    const singleId = importedBody.imported[0].id as string;
    const delOneRes = await app.inject({
      method: "DELETE",
      url: `/api/fonts/${encodeURIComponent(singleId)}`,
    });
    expect(delOneRes.statusCode).toBe(200);
    expect(delOneRes.json().installedCount).toBe(1);

    // Delete remaining by family
    const delFamRes = await app.inject({
      method: "DELETE",
      url: `/api/fonts/${encodeURIComponent("Poster Headline")}?byFamily=true`,
    });
    expect(delFamRes.statusCode).toBe(200);
    expect(delFamRes.json().installedCount).toBe(0);

    // Removed font file is no longer served
    const missingRes = await app.inject({
      method: "GET",
      url: `/api/fonts/${encodeURIComponent(servedFilename)}`,
    });
    expect(missingRes.statusCode).toBe(404);
  });

  it("rejects spoofed magic bytes, bad extensions, and path traversal uploads with 400", async () => {
    const spoofRes = await app.inject({
      method: "POST",
      url: "/api/fonts/import",
      payload: {
        filename: "fake.ttf",
        base64: Buffer.from("NOT_A_REAL_FONT_FILE_HEADER").toString("base64"),
      },
    });
    expect(spoofRes.statusCode).toBe(400);
    expect(spoofRes.json().error).toBe("invalid_font_signature");

    const extRes = await app.inject({
      method: "POST",
      url: "/api/fonts/import",
      payload: {
        filename: "malware.exe",
        base64: makeTtf().toString("base64"),
      },
    });
    expect(extRes.statusCode).toBe(400);
    expect(extRes.json().error).toBe("unsupported_font_format");

    const travRes = await app.inject({
      method: "POST",
      url: "/api/fonts/import",
      payload: {
        filename: "../../escape.ttf",
        base64: makeTtf().toString("base64"),
      },
    });
    expect(travRes.statusCode).toBe(400);
    expect(travRes.json().error).toBe("invalid_filename");
  });

  it("searches Google Fonts, Fontsource, and Fontshare catalogs and downloads fonts offline", async () => {
    const searchAll = await app.inject({ method: "GET", url: "/api/fonts/library/search" });
    expect(searchAll.statusCode).toBe(200);
    const data = searchAll.json();
    expect(data.offlineFallback).toBe(false);
    // Icon fonts filtered out: 2 google + 1 fontsource + 1 fontshare = 4
    expect(data.total).toBe(4);
    expect(data.sourceCounts).toEqual({
      all: 4,
      google_fonts: 2,
      fontsource: 1,
      fontshare: 1,
    });
    // Single-weight display font preview URL must only request weight 400 (no broken 700)
    const bebas = data.items.find((i: { fontId: string }) => i.fontId === "bebas-neue");
    expect(bebas.previewCssUrl).toBe("https://fonts.googleapis.com/css2?family=Bebas+Neue:wght@400&display=swap");

    // Filter by source=fontshare
    const searchSh = await app.inject({
      method: "GET",
      url: "/api/fonts/library/search?source=fontshare",
    });
    expect(searchSh.json().items).toHaveLength(1);
    expect(searchSh.json().items[0].family).toBe("Satoshi");

    // Install Google Font (Space Grotesk 400 & 700)
    const installGf = await app.inject({
      method: "POST",
      url: "/api/fonts/library/install",
      payload: {
        source: "google_fonts",
        fontId: "space-grotesk",
        family: "Space Grotesk",
        weights: [400, 700],
      },
    });
    expect(installGf.statusCode).toBe(201);
    expect(installGf.json().installed).toHaveLength(2);

    // Install Fontshare font (Satoshi 400 & 700)
    const installSh = await app.inject({
      method: "POST",
      url: "/api/fonts/library/install",
      payload: {
        source: "fontshare",
        fontId: "satoshi",
        weights: [400, 700],
      },
    });
    expect(installSh.statusCode).toBe(201);
    expect(installSh.json().installed).toHaveLength(2);
    expect(installSh.json().installed[0].source).toBe("fontshare");
    expect(installSh.json().installed[0].license).toBe("ITF Free Font License");

    // Verify search now reflects installed status and weights
    const afterSearch = await app.inject({
      method: "GET",
      url: "/api/fonts/library/search?q=satoshi",
    });
    expect(afterSearch.json().items[0].installed).toBe(true);
    expect(afterSearch.json().items[0].installedWeights).toEqual([400, 700]);
  });

  it("falls back gracefully to the curated offline catalog when remote APIs are unreachable", async () => {
    simulateOffline = true;
    try {
      const res = await app.inject({
        method: "GET",
        url: "/api/fonts/library/search?refresh=true&q=satoshi",
      });
      expect(res.statusCode).toBe(200);
      const body = res.json();
      expect(body.offlineFallback).toBe(true);
      expect(body.items.length).toBeGreaterThanOrEqual(1);
      expect(body.items[0].family).toBe("Satoshi");
    } finally {
      simulateOffline = false;
    }
  });
});
