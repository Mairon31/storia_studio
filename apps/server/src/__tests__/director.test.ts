import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildServer } from "../app.js";

function createSilentWavBuffer(durationSec = 1.0, sampleRate = 48000): Buffer {
  const channels = 2;
  const bitsPerSample = 16;
  const numSamples = Math.max(1, Math.round(durationSec * sampleRate));
  const dataSize = numSamples * channels * (bitsPerSample / 8);
  const buf = Buffer.alloc(44 + dataSize);
  buf.write("RIFF", 0, "ascii");
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write("WAVE", 8, "ascii");
  buf.write("fmt ", 12, "ascii");
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(channels, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * channels * (bitsPerSample / 8), 28);
  buf.writeUInt16LE(channels * (bitsPerSample / 8), 32);
  buf.writeUInt16LE(bitsPerSample, 34);
  buf.write("data", 36, "ascii");
  buf.writeUInt32LE(dataSize, 40);
  return buf;
}

async function seedStickmanDirectorFixture(directorRoot: string): Promise<void> {
  const audioRoot = path.join(directorRoot, "assets", "b-audio-library");
  const fontsDir = path.join(directorRoot, "assets", "fonts");
  const refsDir = path.join(directorRoot, "references");

  await fs.mkdir(path.join(audioRoot, "music"), { recursive: true });
  await fs.mkdir(path.join(audioRoot, "sfx"), { recursive: true });
  await fs.mkdir(fontsDir, { recursive: true });
  await fs.mkdir(refsDir, { recursive: true });

  // 5 bundled OFL fonts (valid TrueType header + deterministic payload)
  const ttfStub = Buffer.alloc(64 * 1024, 0);
  ttfStub.writeUInt32BE(0x00010000, 0);
  for (const fontName of ["Anton.ttf", "ArchivoBlack.ttf", "Caveat.ttf", "NotoSans.ttf", "Nunito.ttf"]) {
    await fs.writeFile(path.join(fontsDir, fontName), ttfStub);
  }

  // Reference guides alongside built-in direction guides
  await fs.writeFile(
    path.join(refsDir, "style-catalog.md"),
    "# Style Catalog\n\nComplete visual style catalog for Storia Studio & Stickman Director.\n",
    "utf8",
  );
  await fs.writeFile(
    path.join(refsDir, "b8-greek-mythology.md"),
    "# B8 Greek Mythology\n\nMarble & gold mythic pacing.\n",
    "utf8",
  );

  // Curated WAV audio assets (music + SFX + transition)
  await fs.writeFile(path.join(audioRoot, "music", "mythic_opening.wav"), createSilentWavBuffer(2.0));
  await fs.writeFile(path.join(audioRoot, "sfx", "kenney_impact.wav"), createSilentWavBuffer(0.6));
  await fs.writeFile(path.join(audioRoot, "sfx", "kenney_whoosh.wav"), createSilentWavBuffer(0.4));

  const catalog = {
    schema_version: 1,
    assets: [
      {
        id: "bgm_mythic_opening",
        title: "Kenney Mythic Opening BGM",
        kind: "music",
        category: "music",
        tags: ["opening", "epic", "mythic", "kenney"],
        roles: ["bgm"],
        style_hints: ["B6", "B8"],
        author: "Kenney",
        path: "music/mythic_opening.wav",
        duration: 2.0,
        license: { id: "CC0-1.0", attribution: "Kenney Mythic Opening BGM — Kenney (CC0-1.0)" },
      },
      {
        id: "sfx_kenney_impact",
        title: "Kenney Dramatic Impact",
        kind: "sfx",
        category: "sfx",
        tags: ["impact", "reveal", "kenney"],
        roles: ["accent"],
        style_hints: ["B6", "B8"],
        author: "Kenney",
        path: "sfx/kenney_impact.wav",
        duration: 0.6,
        license: { id: "CC0-1.0", attribution: "Kenney Dramatic Impact — Kenney (CC0-1.0)" },
      },
      {
        id: "trn_kenney_whoosh",
        title: "Kenney Whoosh Cut",
        kind: "transition",
        category: "transition",
        tags: ["whoosh", "opening", "kenney"],
        roles: ["transition"],
        style_hints: ["B6", "B8"],
        author: "Kenney",
        path: "sfx/kenney_whoosh.wav",
        duration: 0.4,
        license: { id: "CC0-1.0", attribution: "Kenney Whoosh Cut — Kenney (CC0-1.0)" },
      },
    ],
    selection_profiles: {
      B6: {
        opening: {
          intent: "High-energy comedic hook",
          music: { tags_any: ["opening", "epic"] },
          sfx: { tags_any: ["whoosh", "impact"] },
        },
      },
      B8: {
        opening: {
          intent: "Epic mythic opening",
          music: { tags_any: ["mythic", "opening"] },
          sfx: { tags_any: ["whoosh", "impact"] },
        },
        reveal: {
          intent: "Dramatic mythic reveal",
          music: { tags_any: ["mythic", "epic"] },
          sfx: { tags_any: ["impact", "reveal"] },
        },
      },
      "*": {
        opening: {
          intent: "General opening",
          music: { tags_any: ["opening"] },
          sfx: { tags_any: ["whoosh", "impact"] },
        },
        reveal: {
          intent: "General reveal",
          music: { tags_any: ["epic"] },
          sfx: { tags_any: ["impact"] },
        },
      },
    },
  };

  await fs.writeFile(path.join(audioRoot, "catalog.json"), JSON.stringify(catalog, null, 2), "utf8");
}

describe("@storia/server — Stickman Video Director & Studio Pro Styles integration (28 styles, OFL fonts, curated audio, auto-director)", () => {
  let tmpDir: string;
  let app: FastifyInstance;

  beforeAll(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "storia-director-test-"));
    const directorRoot = path.join(tmpDir, "stickman-director");
    await seedStickmanDirectorFixture(directorRoot);

    app = await buildServer({
      projectsDir: path.join(tmpDir, "projects"),
      videosDir: path.join(tmpDir, "empty-videos"),
      workspaceAssetsDir: path.join(tmpDir, "empty-assets"),
      stickmanDirectorDir: directorRoot,
      logger: false,
    });
  });

  afterAll(async () => {
    await app.close();
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it("exposes all 28 animation styles, bundled OFL fonts, direction guides, and curated audio assets", async () => {
    const stylesRes = await app.inject({ method: "GET", url: "/api/director/styles" });
    expect(stylesRes.statusCode).toBe(200);
    const stylesBody = stylesRes.json();
    expect(stylesBody.styles).toHaveLength(107);
    expect(stylesBody.flagshipCount).toBe(9);
    expect(stylesBody.opuscarCount).toBe(98);

    // Filtered queries: collection=storia (9) & collection=opuscar&q=blueprint
    const storiaOnlyRes = await app.inject({ method: "GET", url: "/api/director/styles?collection=storia" });
    expect(storiaOnlyRes.statusCode).toBe(200);
    expect(storiaOnlyRes.json().styles.map((s: { id: string }) => s.id)).toEqual([
      "storia_editorial",
      "a4_cozy",
      "a5_historical",
      "c1_stylized_3d",
      "c2_kurzgesagt",
      "c5_paper_cutout",
      "c6_scitech_infographic",
      "c7_editorial_cutaway",
      "c10_hybrid_2d3d",
    ]);

    const opusSearchRes = await app.inject({
      method: "GET",
      url: "/api/director/styles?collection=opuscar&category=Line+Diagrams&q=blueprint&compact=true",
    });
    expect(opusSearchRes.statusCode).toBe(200);
    expect(opusSearchRes.json().styles.map((s: { id: string }) => s.id)).toContain("opuscar_blueprint");

    expect(stylesBody.available).toBe(true);
    expect(stylesBody.curatedAudioCount).toBe(3);
    expect(stylesBody.fonts.length).toBeGreaterThanOrEqual(5);
    expect(stylesBody.guides).toContain("style-catalog.md");
    expect(stylesBody.guides).toEqual(
      expect.arrayContaining([
        "storia-editorial.md",
        "cozy-storytelling.md",
        "historical-cartoon.md",
        "clay-toon-3d.md",
        "kurzgesagt.md",
        "paper-cutout.md",
        "scitech-lab.md",
        "editorial-cutaway.md",
        "cartoon-3d-world.md",
        "opuscar-director.md",
        "opuscar-technique.md",
        "opuscar/blueprint.md",
        "opuscar/ink-wash.md",
      ]),
    );

    // Direction guide lookup by canonical filename, legacy alias, Opuscar nested path, slug & styleId — plus 404 on unknown / excluded Clawd
    const aliasRes = await app.inject({ method: "GET", url: "/api/director/guides/c2-kurzgesagt.md" });
    expect(aliasRes.statusCode).toBe(200);
    expect(aliasRes.json().filename).toBe("kurzgesagt.md");

    const c3dRes = await app.inject({ method: "GET", url: "/api/director/guides/c10_hybrid_2d3d" });
    expect(c3dRes.statusCode).toBe(200);
    expect(c3dRes.json().filename).toBe("cartoon-3d-world.md");
    expect(c3dRes.json().content).toContain("#241726");

    const bpGuideRes = await app.inject({ method: "GET", url: "/api/director/guides/opuscar/blueprint.md" });
    expect(bpGuideRes.statusCode).toBe(200);
    const bpGuide = bpGuideRes.json();
    expect(bpGuide.filename).toBe("opuscar/blueprint.md");
    expect(bpGuide.truncated).toBe(false);
    expect(bpGuide.content).toContain("Storia Studio Native Execution Adapter");
    expect(bpGuide.content).toContain("Prussian blue");

    const dirGuideRes = await app.inject({ method: "GET", url: "/api/director/guides/opuscar-director.md" });
    expect(dirGuideRes.statusCode).toBe(200);
    expect(dirGuideRes.json().content.length).toBeGreaterThan(2000);

    const clawdExcludedRes = await app.inject({ method: "GET", url: "/api/director/guides/opuscar/living-screencast.md" });
    expect(clawdExcludedRes.statusCode).toBe(404);

    const byIdRes = await app.inject({ method: "GET", url: "/api/director/guides/storia_editorial" });
    expect(byIdRes.statusCode).toBe(200);
    expect(byIdRes.json().filename).toBe("storia-editorial.md");

    const missingGuideRes = await app.inject({ method: "GET", url: "/api/director/guides/nonexistent-guide" });
    expect(missingGuideRes.statusCode).toBe(404);

    // Bundled OFL font download
    const fontRes = await app.inject({ method: "GET", url: "/api/fonts/Caveat.ttf" });
    expect(fontRes.statusCode).toBe(200);
    expect(fontRes.headers["content-type"]).toContain("font/ttf");
    expect(fontRes.rawPayload.byteLength).toBeGreaterThan(50_000);

    // Direction guide reader
    const guideRes = await app.inject({ method: "GET", url: "/api/director/guides/style-catalog.md" });
    expect(guideRes.statusCode).toBe(200);
    expect(guideRes.json().content).toContain("Style Catalog");

    // Style + beat audio recommendation
    const recRes = await app.inject({ method: "GET", url: "/api/director/audio/recommend?style=B6&beat=opening&limit=4" });
    expect(recRes.statusCode).toBe(200);
    const recBody = recRes.json();
    expect(recBody.totalLibraryAssets).toBe(3);
    expect(recBody.music.length).toBeGreaterThan(0);

    // Curated assets are searchable inside local Audio Library
    const libRes = await app.inject({ method: "GET", url: "/api/libraries/audio?source=local&q=kenney&pageSize=10" });
    expect(libRes.statusCode).toBe(200);
    const libBody = libRes.json();
    expect(libBody.localCount).toBe(3);
    expect(libBody.items.length).toBeGreaterThan(0);
  });

  it("assembles a complete styled multi-scene video with role wardrobe, auto BGM, SFX, and captions in one call", async () => {
    const createRes = await app.inject({
      method: "POST",
      url: "/api/projects",
      payload: { id: "directed_demo", name: "Directed Demo", template: "blank" },
    });
    expect(createRes.statusCode).toBe(201);

    const assembleRes = await app.inject({
      method: "POST",
      url: "/api/projects/directed_demo/director/assemble",
      payload: {
        name: "Mito de Midas",
        styleId: "a5_historical",
        aspectRatio: "9:16",
        resolution: "1080p",
        fps: 30,
        cast: [
          { id: "midas", name: "Rey Midas", role: "noble", age: "adult", genderPresentation: "masculine" },
          { id: "guard", name: "Guardia", role: "knight", age: "adult", genderPresentation: "masculine" },
        ],
        scenes: [
          {
            name: "El deseo dorado",
            duration: 4.5,
            headline: "EL TOQUE DE ORO",
            narrationText: "El rey Midas deseaba que todo lo que tocara se convirtiera en oro puro.",
            framing: "medium",
            beatTag: "opening",
            characters: [
              { characterId: "midas", x: 0.42, y: 0.85, pose: "present", expression: "proud", talk: true },
              { characterId: "guard", x: 0.74, y: 0.85, pose: "idle", expression: "neutral", flipX: true },
            ],
          },
          {
            name: "La maldición",
            duration: 4.0,
            headline: "PERO HABÍA UN PRECIO",
            narrationText: "Cuando intentó comer, incluso su comida se volvió metal frío.",
            framing: "closeup",
            beatTag: "reveal",
            sfxQuery: "impact",
            characters: [
              { characterId: "midas", x: 0.5, y: 0.85, pose: "despair", expression: "shock", talk: true },
            ],
          },
        ],
        autoMusic: true,
        autoSfx: true,
      },
    });

    expect(assembleRes.statusCode).toBe(200);
    const body = assembleRes.json();
    expect(body.styleApplied).toContain("A5");
    expect(body.scenesBuilt).toBe(2);
    expect(body.castBuilt).toBe(2);
    expect(body.musicAdded).toBeTruthy();
    expect(body.sfxAddedCount).toBeGreaterThanOrEqual(1);
    expect(body.subtitlesCount).toBeGreaterThanOrEqual(2);
    expect(body.project.animationStyle).toBe("a5_historical");
    expect(body.project.subtitles.style.fontFamily).toBe("NotoSans");
    expect(body.project.audioTracks.some((t: { role: string }) => t.role === "music")).toBe(true);
    expect(body.project.audioTracks.some((t: { role: string }) => t.role === "sfx")).toBe(true);
  });
});
