import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildServer } from "../app.js";

describe("Global Assets Gallery API", () => {
  let tmpRoot: string;
  let projectsDir: string;
  let app: FastifyInstance;
  let srcProjectId: string;
  let dstProjectId: string;

  beforeAll(async () => {
    tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), "storia-gallery-api-"));
    projectsDir = path.join(tmpRoot, "projects");
    await fs.mkdir(projectsDir, { recursive: true });

    app = await buildServer({
      projectsDir,
      modelsDir: path.join(tmpRoot, "models"),
      userFontsDir: path.join(tmpRoot, "user-fonts"),
      publisherDisableTimers: true,
      logger: false,
    });

    const createSrc = await app.inject({
      method: "POST",
      url: "/api/projects",
      payload: { id: "proj_src", name: "Source Doc", aspectRatio: "16:9" },
    });
    expect(createSrc.statusCode).toBe(201);
    const srcProj = createSrc.json().project;
    srcProjectId = srcProj.id;

    const createDst = await app.inject({
      method: "POST",
      url: "/api/projects",
      payload: { id: "proj_dst", name: "Target Short", aspectRatio: "9:16" },
    });
    expect(createDst.statusCode).toBe(201);
    dstProjectId = createDst.json().project.id;

    const srcAssetsDir = path.join(projectsDir, srcProjectId, "assets");
    await fs.mkdir(srcAssetsDir, { recursive: true });
    await fs.writeFile(path.join(srcAssetsDir, "hero.svg"), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>');
    await fs.writeFile(path.join(srcAssetsDir, "photo.png"), Buffer.alloc(128, 0x55));
    await fs.writeFile(path.join(srcAssetsDir, "theme.wav"), Buffer.alloc(256, 0x22));

    srcProj.assets = [
      {
        id: "asset_svg_gen",
        name: "Hero Diagram",
        kind: "svg",
        mimeType: "image/svg+xml",
        src: `/api/projects/${srcProjectId}/assets/hero.svg`,
        width: 100,
        height: 100,
        tags: ["diagram", "science"],
        provenance: { source: "generated" },
      },
      {
        id: "asset_img_local",
        name: "Unused Sketch",
        kind: "image",
        mimeType: "image/png",
        src: `/api/projects/${srcProjectId}/assets/photo.png`,
        width: 320,
        height: 180,
        tags: ["sketch"],
        provenance: { source: "local" },
      },
      {
        id: "asset_audio_lib",
        name: "Ambient Theme",
        kind: "audio",
        mimeType: "audio/wav",
        src: `/api/projects/${srcProjectId}/assets/theme.wav`,
        durationSec: 12,
        tags: ["music"],
        provenance: { source: "openverse", license: "CC0", author: "Tester" },
      },
    ];

    srcProj.scenes[0].name = "Intro";
    srcProj.scenes[0].layers.push({
      id: "layer_hero",
      type: "sprite",
      name: "Hero",
      assetId: "asset_svg_gen",
      x: 960,
      y: 540,
      width: 400,
      height: 400,
      rotation: 0,
      opacity: 1,
      zIndex: 2,
      visible: true,
      locked: false,
    });
    srcProj.audioTracks = [
      {
        id: "track_music",
        name: "Music Bed",
        role: "music",
        volume: 0.5,
        muted: false,
        solo: false,
        clips: [
          {
            id: "clip_theme",
            name: "Ambient Theme",
            assetId: "asset_audio_lib",
            start: 0,
            duration: 5,
            trimStart: 0,
            gainDb: 0,
            pan: 0,
            fadeIn: 0,
            fadeOut: 0,
          },
        ],
      },
    ];

    const saveRes = await app.inject({
      method: "PUT",
      url: `/api/projects/${srcProjectId}`,
      payload: srcProj,
    });
    expect(saveRes.statusCode).toBe(200);
  });

  afterAll(async () => {
    await app.close();
    await fs.rm(tmpRoot, { recursive: true, force: true });
  });

  it("aggregates assets across projects with usage counts, origins, sizes, and filters", async () => {
    const res = await app.inject({ method: "GET", url: "/api/assets/gallery" });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.total).toBe(3);
    expect(body.counts).toMatchObject({
      all: 3,
      svg: 1,
      image: 1,
      audio: 1,
      video: 0,
      font: 0,
      used: 2,
      unused: 1,
      created: 1,
      local: 1,
      library: 1,
    });
    expect(body.totalBytes).toBeGreaterThan(384);

    const svgItem = body.items.find((i: { id: string }) => i.id === "asset_svg_gen");
    expect(svgItem).toMatchObject({
      origin: "created",
      kind: "svg",
      usageCount: 1,
      usedInScenes: 1,
      sceneNames: ["Intro"],
    });

    const unusedRes = await app.inject({ method: "GET", url: "/api/assets/gallery?scope=unused" });
    expect(unusedRes.json().items.map((i: { id: string }) => i.id)).toEqual(["asset_img_local"]);

    const libAudioRes = await app.inject({ method: "GET", url: "/api/assets/gallery?scope=library&kind=audio&q=tester" });
    expect(libAudioRes.json().items.map((i: { id: string }) => i.id)).toEqual(["asset_audio_lib"]);
  });

  it("copies an asset to another project and rejects copying to the same project", async () => {
    const sameRes = await app.inject({
      method: "POST",
      url: "/api/assets/gallery/copy",
      payload: {
        sourceProjectId: srcProjectId,
        assetId: "asset_svg_gen",
        targetProjectId: srcProjectId,
      },
    });
    expect(sameRes.statusCode).toBe(400);

    const copyRes = await app.inject({
      method: "POST",
      url: "/api/assets/gallery/copy",
      payload: {
        sourceProjectId: srcProjectId,
        assetId: "asset_svg_gen",
        targetProjectId: dstProjectId,
      },
    });
    expect(copyRes.statusCode).toBe(201);

    const dstGallery = await app.inject({
      method: "GET",
      url: `/api/assets/gallery?projectId=${encodeURIComponent(dstProjectId)}`,
    });
    expect(dstGallery.statusCode).toBe(200);
    const dstBody = dstGallery.json();
    expect(dstBody.total).toBe(1);
    expect(dstBody.items[0].name).toBe("Hero Diagram");
    expect(dstBody.items[0].usageCount).toBe(0);

    const copiedFile = path.join(projectsDir, dstProjectId, "assets", dstBody.items[0].filename);
    const stat = await fs.stat(copiedFile);
    expect(stat.size).toBeGreaterThan(20);
  });
});
