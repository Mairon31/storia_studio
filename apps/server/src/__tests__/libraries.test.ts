import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildServer } from "../app.js";
import {
  sanitizeFandomSlug,
  searchFandomWikiMedia,
  searchPexelsMedia,
  searchPixabayMedia,
  searchSafebooruMedia,
  searchWallhavenMedia,
  searchWikimediaRealPhotos,
  searchWikipediaFigures,
} from "../mediaLibraries.js";

describe("@storia/server — Vector Library & Openverse-SFX Local/Online Integration", () => {
  let tmpRoot: string;
  let projectsDir: string;
  let videosDir: string;
  let workspaceAssetsDir: string;
  let app: FastifyInstance;

  beforeAll(async () => {
    tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), "storia-libs-test-"));
    projectsDir = path.join(tmpRoot, "projects");
    videosDir = path.join(tmpRoot, "storia-output");
    workspaceAssetsDir = path.join(tmpRoot, "assets");

    // Populate mock previous-video SVGs & audio
    await fs.mkdir(path.join(videosDir, "video14", "assets", "backgrounds"), { recursive: true });
    await fs.mkdir(path.join(videosDir, "video14", "assets", "sprites"), { recursive: true });
    await fs.mkdir(path.join(videosDir, "video14", "assets", "sfx"), { recursive: true });
    await fs.mkdir(path.join(workspaceAssetsDir, "svgs-icons", "icons-svg"), { recursive: true });
    await fs.mkdir(path.join(workspaceAssetsDir, "sfx", "sfx_footsteps_psx-style"), { recursive: true });

    await fs.writeFile(
      path.join(videosDir, "video14", "assets", "backgrounds", "bg_01_astral_clockwork.svg"),
      '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920"><rect width="1080" height="1920" fill="#0d1224"/></svg>',
      "utf8",
    );
    await fs.writeFile(
      path.join(videosDir, "video14", "assets", "sprites", "sprite_pocket_watch_intact.svg"),
      '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><circle cx="128" cy="128" r="100" fill="#ffd447"/></svg>',
      "utf8",
    );
    await fs.writeFile(
      path.join(workspaceAssetsDir, "svgs-icons", "icons-svg", "hourglass-retro.svg"),
      '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#f7c8d6"/></svg>',
      "utf8",
    );

    // Generate two tiny valid WAV files via FFmpeg so ffprobe duration detection is also exercised
    const whooshWav = path.join(videosDir, "video14", "assets", "sfx", "ov_deep_whoosh.wav");
    const stepWav = path.join(workspaceAssetsDir, "sfx", "sfx_footsteps_psx-style", "psx_step_01.wav");
    execFileSync("ffmpeg", [
      "-y", "-v", "error",
      "-f", "lavfi", "-i", "sine=frequency=440:duration=0.6",
      "-ar", "48000", "-ac", "2", whooshWav,
    ]);
    execFileSync("ffmpeg", [
      "-y", "-v", "error",
      "-f", "lavfi", "-i", "sine=frequency=220:duration=0.4",
      "-ar", "48000", "-ac", "2", stepWav,
    ]);

    app = await buildServer({
      projectsDir,
      videosDir,
      workspaceAssetsDir,
      stickmanDirectorDir: path.join(tmpRoot, "empty-director"),
      librariesConfigPath: path.join(tmpRoot, "libraries.json"),
      logger: false,
    });

    const created = await app.inject({
      method: "POST",
      url: "/api/projects",
      payload: { id: "lib_proj_01", template: "demo" },
    });
    expect(created.statusCode).toBe(201);
  });

  afterAll(async () => {
    await app.close();
    await fs.rm(tmpRoot, { recursive: true, force: true });
  });

  it("indexes, filters, previews, and imports local video & workspace vectors as sprite and background layers", async () => {
    // 1. Search all local vectors
    const allRes = await app.inject({ method: "GET", url: "/api/libraries/vectors?source=all" });
    expect(allRes.statusCode).toBe(200);
    const allJson = allRes.json();
    expect(allJson.total).toBe(3);
    expect(allJson.facets.videos).toEqual(["video14"]);
    expect(allJson.facets.counts).toEqual({ videos: 2, workspace: 1 });

    // 2. Filter by category=sprites & query="watch"
    const watchRes = await app.inject({
      method: "GET",
      url: "/api/libraries/vectors?source=videos&category=sprites&q=watch",
    });
    expect(watchRes.statusCode).toBe(200);
    const watchJson = watchRes.json();
    expect(watchJson.total).toBe(1);
    const watchItem = watchJson.items[0];
    expect(watchItem.video).toBe("video14");

    // 3. Preview endpoint returns image/svg+xml
    const previewRes = await app.inject({ method: "GET", url: watchItem.previewUrl });
    expect(previewRes.statusCode).toBe(200);
    expect(previewRes.headers["content-type"]).toContain("image/svg+xml");
    expect(previewRes.body).toContain("<svg");

    // 4. Import sprite into scene_01_hook
    const impSprite = await app.inject({
      method: "POST",
      url: "/api/projects/lib_proj_01/libraries/vectors/import",
      payload: {
        itemId: watchItem.id,
        name: watchItem.name,
        source: "videos",
        category: "sprites",
        license: watchItem.license,
        insertMode: "sprite",
        sceneId: "scene_01_hook",
      },
    });
    expect(impSprite.statusCode).toBe(201);
    const impSpriteJson = impSprite.json();
    expect(impSpriteJson.insertedLayerId).toBeTruthy();
    expect(impSpriteJson.receipt.operationsCount).toBe(2);

    // 5. Import background into scene_01_hook (replaces existing bg layer)
    const bgItem = allJson.items.find((i: { category: string }) => i.category === "backgrounds");
    const impBg = await app.inject({
      method: "POST",
      url: "/api/projects/lib_proj_01/libraries/vectors/import",
      payload: {
        itemId: bgItem.id,
        name: bgItem.name,
        source: "videos",
        category: "backgrounds",
        insertMode: "background",
        sceneId: "scene_01_hook",
      },
    });
    expect(impBg.statusCode).toBe(201);
    const scene1 = impBg.json().project.scenes.find((s: { id: string }) => s.id === "scene_01_hook");
    const bgLayer = scene1.layers.find((l: { type: string }) => l.type === "background");
    expect(bgLayer.sourceType).toBe("asset");
    expect(bgLayer.assetId).toBe(impBg.json().asset.id);
  });

  it("indexes, filters, previews, and imports local SFX into timeline with exact ffprobe duration and credits.txt", async () => {
    // 1. Search local audio with PSX filter
    const psxRes = await app.inject({
      method: "GET",
      url: "/api/libraries/audio?source=local&category=psx",
    });
    expect(psxRes.statusCode).toBe(200);
    const psxJson = psxRes.json();
    expect(psxJson.total).toBe(1);
    expect(psxJson.items[0].tags).toContain("psx");

    // 2. Search local audio for whoosh
    const whooshRes = await app.inject({
      method: "GET",
      url: "/api/libraries/audio?source=local&q=whoosh",
    });
    expect(whooshRes.statusCode).toBe(200);
    const whooshItem = whooshRes.json().items[0];
    expect(whooshItem).toBeDefined();

    // 3. Preview audio bytes (full + 206 Partial Content Range streaming)
    const prevRes = await app.inject({ method: "GET", url: whooshItem.previewUrl });
    expect(prevRes.statusCode).toBe(200);
    expect(prevRes.headers["content-type"]).toContain("audio/wav");

    const rangeRes = await app.inject({
      method: "GET",
      url: whooshItem.previewUrl,
      headers: { range: "bytes=0-1023" },
    });
    expect(rangeRes.statusCode).toBe(206);
    expect(rangeRes.headers["content-range"]).toMatch(/^bytes 0-1023\//);
    expect(rangeRes.rawPayload.byteLength).toBe(1024);

    // 4. Import into project timeline at 1.25s
    const impAudio = await app.inject({
      method: "POST",
      url: "/api/projects/lib_proj_01/libraries/audio/import",
      payload: {
        itemId: whooshItem.id,
        name: whooshItem.name,
        category: "sfx",
        source: "local_videos",
        license: "CC0 1.0",
        author: "Kinoton",
        insertToTimeline: true,
        startSec: 1.25,
      },
    });
    expect(impAudio.statusCode).toBe(201);
    const impJson = impAudio.json();
    expect(impJson.durationSec).toBeCloseTo(0.6, 1);
    expect(impJson.insertedClipId).toBeTruthy();
    expect(impJson.trackId).toBe("track_sfx");

    // 5. Replace that same clip in-place with the PSX step audio while keeping its clipId & start time
    const repAudio = await app.inject({
      method: "POST",
      url: "/api/projects/lib_proj_01/libraries/audio/import",
      payload: {
        itemId: psxJson.items[0].id,
        name: "PSX Step Replaced",
        category: "sfx",
        source: "local_workspace",
        insertToTimeline: true,
        replaceTrackId: impJson.trackId,
        replaceClipId: impJson.insertedClipId,
        preserveClipDuration: false,
      },
    });
    expect(repAudio.statusCode).toBe(201);
    const repJson = repAudio.json();
    expect(repJson.insertedClipId).toBe(impJson.insertedClipId);
    const replacedClip = repJson.project.audioTracks
      .find((t: { id: string }) => t.id === impJson.trackId)
      .clips.find((c: { id: string }) => c.id === impJson.insertedClipId);
    expect(replacedClip.start).toBe(1.25);
    expect(replacedClip.name).toBe("PSX Step Replaced");
    expect(replacedClip.duration).toBeCloseTo(0.4, 1);

    const creditsTxt = await fs.readFile(path.join(projectsDir, "lib_proj_01", "credits.txt"), "utf8");
    expect(creditsTxt).toContain("Kinoton");
    expect(creditsTxt).toContain("CC0 1.0");
  });

  it("exposes compatible libraries catalog with Openverse enabled by default, enables built-in SVG backgrounds, and hides all resources of disabled libraries", async () => {
    // 1. Default catalog has Openverse enabled + 9 compatible libraries
    const catRes = await app.inject({ method: "GET", url: "/api/libraries/catalog" });
    expect(catRes.statusCode).toBe(200);
    const cat = catRes.json();
    expect(cat.libraries.length).toBeGreaterThanOrEqual(9);
    expect(cat.enabled.openverse).toBe(true);
    expect(cat.enabled.svg_backgrounds).toBe(false);

    // Disabled built-in svg_backgrounds returns 0 items and disabledLibrary=true
    const bgOff = await app.inject({ method: "GET", url: "/api/libraries/vectors?source=svg_backgrounds" });
    expect(bgOff.statusCode).toBe(200);
    expect(bgOff.json().items).toHaveLength(0);
    expect(bgOff.json().disabledLibrary).toBe(true);

    // 2. Enable svg_backgrounds and verify all 18 editable SVG backgrounds appear & preview works
    const enableBg = await app.inject({
      method: "POST",
      url: "/api/libraries/config",
      payload: { enabled: { svg_backgrounds: true } },
    });
    expect(enableBg.statusCode).toBe(200);
    expect(enableBg.json().enabled.svg_backgrounds).toBe(true);

    const bgOn = await app.inject({ method: "GET", url: "/api/libraries/vectors?source=svg_backgrounds" });
    expect(bgOn.statusCode).toBe(200);
    expect(bgOn.json().total).toBeGreaterThanOrEqual(18);
    const firstBg = bgOn.json().items[0];
    const bgPrev = await app.inject({ method: "GET", url: firstBg.previewUrl });
    expect(bgPrev.statusCode).toBe(200);
    expect(bgPrev.body).toContain("<svg");

    // 3. Disable openverse & local_videos -> their resources MUST disappear completely
    const disableRes = await app.inject({
      method: "POST",
      url: "/api/libraries/config",
      payload: { enabled: { openverse: false, local_videos: false } },
    });
    expect(disableRes.statusCode).toBe(200);
    expect(disableRes.json().enabled.openverse).toBe(false);
    expect(disableRes.json().enabled.local_videos).toBe(false);

    const ovAudio = await app.inject({ method: "GET", url: "/api/libraries/audio?source=openverse&q=whoosh" });
    expect(ovAudio.statusCode).toBe(200);
    expect(ovAudio.json().items).toHaveLength(0);
    expect(ovAudio.json().disabledLibrary).toBe(true);

    const ovVec = await app.inject({ method: "GET", url: "/api/libraries/vectors?source=openverse&q=clock" });
    expect(ovVec.statusCode).toBe(200);
    expect(ovVec.json().items).toHaveLength(0);
    expect(ovVec.json().disabledLibrary).toBe(true);

    const vidVec = await app.inject({ method: "GET", url: "/api/libraries/vectors?source=videos" });
    expect(vidVec.statusCode).toBe(200);
    expect(vidVec.json().items).toHaveLength(0);
    expect(vidVec.json().disabledLibrary).toBe(true);

    // Local "all" vectors should no longer contain any "videos" items
    const allVecAfter = await app.inject({ method: "GET", url: "/api/libraries/vectors?source=all" });
    expect(allVecAfter.statusCode).toBe(200);
    expect(allVecAfter.json().items.some((it: { source: string }) => it.source === "videos")).toBe(false);

    // Local audio should no longer contain local_videos (ov_deep_whoosh.wav)
    const locAudAfter = await app.inject({ method: "GET", url: "/api/libraries/audio?source=local&q=whoosh" });
    expect(locAudAfter.statusCode).toBe(200);
    expect(locAudAfter.json().items).toHaveLength(0);
  });

  it("exposes Pexels, Pixabay, Wikipedia, Wikimedia Photos, Fandom, Safebooru, and Wallhaven with AES-256-GCM encrypted keys and SSRF-safe preview proxy", async () => {
    // 1. Catalog exposes all 6 new real-media libraries + Wikimedia media support
    const catRes = await app.inject({ method: "GET", url: "/api/libraries/catalog" });
    expect(catRes.statusCode).toBe(200);
    const cat = catRes.json();
    const ids = new Set(cat.libraries.map((l: { id: string }) => l.id));
    for (const expectedId of ["pexels", "pixabay", "wikipedia", "wikimedia", "fandom", "safebooru", "wallhaven"]) {
      expect(ids.has(expectedId)).toBe(true);
    }
    const wm = cat.libraries.find((l: { id: string }) => l.id === "wikimedia");
    expect(wm?.supportsMedia).toBe(true);

    // 2. Pexels without API key signals requiresApiKeyMissing=true cleanly
    const prevPexelsEnv = process.env.STORIA_PEXELS_API_KEY;
    delete process.env.STORIA_PEXELS_API_KEY;
    try {
      const noKeyRes = await app.inject({ method: "GET", url: "/api/libraries/media?source=pexels&q=ocean" });
      expect(noKeyRes.statusCode).toBe(200);
      expect(noKeyRes.json().requiresApiKeyMissing).toBe(true);
      expect(noKeyRes.json().items).toEqual([]);
      expect(Array.isArray(noKeyRes.json().popularFandomWikis)).toBe(true);
    } finally {
      if (prevPexelsEnv !== undefined) process.env.STORIA_PEXELS_API_KEY = prevPexelsEnv;
    }

    // 3. Save Pexels API key -> encrypted with AES-256-GCM on disk, only masked preview in REST
    const secretKey = "px_test_super_secret_key_9876";
    const saveKeyRes = await app.inject({
      method: "POST",
      url: "/api/libraries/credentials",
      payload: { provider: "pexels", apiKey: secretKey },
    });
    expect(saveKeyRes.statusCode).toBe(200);
    const savedCatalog = saveKeyRes.json();
    const pexelsEntry = savedCatalog.libraries.find((l: { id: string }) => l.id === "pexels");
    expect(pexelsEntry.hasApiKey).toBe(true);
    expect(pexelsEntry.apiKeyPreview).toBe("••••9876");
    expect(JSON.stringify(savedCatalog)).not.toContain(secretKey);

    const rawConfigText = await fs.readFile(path.join(tmpRoot, "libraries.json"), "utf8");
    expect(rawConfigText).not.toContain(secretKey);
    expect(rawConfigText).toContain("enc:v1:");

    // 4. Delete API key cleanly
    const clearKeyRes = await app.inject({
      method: "POST",
      url: "/api/libraries/credentials",
      payload: { provider: "pexels", apiKey: "" },
    });
    expect(clearKeyRes.statusCode).toBe(200);
    const clearedPexels = clearKeyRes.json().libraries.find((l: { id: string }) => l.id === "pexels");
    expect(clearedPexels.hasApiKey).toBe(false);
    expect(clearedPexels.apiKeyPreview).toBeNull();

    // 5. SSRF protection on /api/libraries/media/preview blocks loopback, metadata, and private LAN targets
    const blockedUrls = [
      "http://127.0.0.1:4310/api/projects",
      "http://169.254.169.254/latest/meta-data/",
      "https://192.168.1.1/private.jpg",
    ];
    for (const badUrl of blockedUrls) {
      const ssrfRes = await app.inject({
        method: "GET",
        url: `/api/libraries/media/preview?url=${encodeURIComponent(badUrl)}`,
      });
      expect(ssrfRes.statusCode).toBeGreaterThanOrEqual(400);
      expect(ssrfRes.statusCode).toBeLessThan(500);
    }
  });

  it("parses Pexels, Pixabay, Wikipedia, Wikimedia Photos, Fandom, Safebooru, and Wallhaven adapters safely", async () => {
    const jsonRes = (payload: unknown) =>
      new Response(JSON.stringify(payload), {
        status: 200,
        headers: { "content-type": "application/json" },
      });

    // Fandom slug sanitizer prevents host injection & supports pasted URLs
    expect(sanitizeFandomSlug("https://starwars.fandom.com/wiki/Darth_Vader")).toBe("starwars");
    expect(sanitizeFandomSlug("eldenring")).toBe("eldenring");
    expect(sanitizeFandomSlug("evil.com@starwars")).toBe("evilcomstarwars"); // stripped dots/@ to safe subdomain label only
    expect(sanitizeFandomSlug("a")).toBeNull();
    expect(sanitizeFandomSlug("-bad-")).toBeNull();

    // 1. Pexels photos + videos (verifying Authorization header & HD<=1920 preference)
    const pexelsCalls: Array<{ url: string; auth?: string }> = [];
    const pexelsFetch: typeof fetch = async (input, init) => {
      const url = String(input);
      const auth = (init?.headers as Record<string, string> | undefined)?.Authorization;
      pexelsCalls.push({ url, auth });
      if (url.includes("/videos/search")) {
        return jsonRes({
          total_results: 1,
          videos: [
            {
              id: 7001,
              width: 1080,
              height: 1920,
              duration: 9,
              url: "https://www.pexels.com/video/7001/",
              image: "https://images.pexels.com/videos/7001/thumb.jpg",
              user: { name: "Jane Cine" },
              video_files: [
                { quality: "uhd", file_type: "video/mp4", width: 2160, height: 3840, link: "https://videos.pexels.com/4k.mp4" },
                { quality: "hd", file_type: "video/mp4", width: 1080, height: 1920, link: "https://videos.pexels.com/1080p.mp4" },
              ],
            },
          ],
        });
      }
      return jsonRes({
        total_results: 1,
        photos: [
          {
            id: 5001,
            width: 1600,
            height: 2400,
            url: "https://www.pexels.com/photo/5001/",
            photographer: "Alex Lens",
            alt: "Neon Tokyo Alley",
            src: {
              large2x: "https://images.pexels.com/photos/5001/large2x.jpg",
              medium: "https://images.pexels.com/photos/5001/medium.jpg",
            },
          },
        ],
      });
    };
    const pxRes = await searchPexelsMedia({
      q: "tokyo",
      mediaType: "all",
      orientation: "portrait",
      page: 1,
      pageSize: 10,
      apiKey: "px-key-123",
      fetchImpl: pexelsFetch,
    });
    expect(pexelsCalls.every((c) => c.auth === "px-key-123")).toBe(true);
    expect(pxRes.items).toHaveLength(2);
    expect(pxRes.items.find((i) => i.mediaType === "video")?.remoteUrl).toBe("https://videos.pexels.com/1080p.mp4");
    expect(pxRes.items.find((i) => i.mediaType === "photo")?.name).toBe("Neon Tokyo Alley");

    // 2. Pixabay photos + videos (enforcing safesearch=true)
    const pixabayUrls: string[] = [];
    const pixabayFetch: typeof fetch = async (input) => {
      const url = String(input);
      pixabayUrls.push(url);
      if (url.includes("/api/videos/")) {
        return jsonRes({
          totalHits: 1,
          hits: [
            {
              id: 801,
              pageURL: "https://pixabay.com/videos/801/",
              tags: "space, nebula",
              duration: 12,
              user: "AstroVid",
              videos: {
                medium: { url: "https://cdn.pixabay.com/801_med.mp4", width: 1280, height: 720, thumbnail: "https://cdn.pixabay.com/801.jpg" },
              },
            },
          ],
        });
      }
      return jsonRes({
        totalHits: 1,
        hits: [
          {
            id: 802,
            pageURL: "https://pixabay.com/photos/802/",
            tags: "mountains, sunrise",
            previewURL: "https://cdn.pixabay.com/802_sm.jpg",
            webformatURL: "https://cdn.pixabay.com/802_web.jpg",
            largeImageURL: "https://cdn.pixabay.com/802_lg.jpg",
            imageWidth: 1920,
            imageHeight: 1080,
            user: "PeakPhoto",
          },
        ],
      });
    };
    const pbRes = await searchPixabayMedia({
      q: "space",
      mediaType: "all",
      orientation: "landscape",
      page: 1,
      pageSize: 10,
      apiKey: "pb-key-456",
      fetchImpl: pixabayFetch,
    });
    expect(pixabayUrls.every((u) => u.includes("safesearch=true"))).toBe(true);
    expect(pbRes.items).toHaveLength(2);
    expect(pbRes.items.some((i) => i.mediaType === "video" && i.remoteUrl.endsWith(".mp4"))).toBe(true);

    // 3. Wikipedia real figures (with SVG flag skipped + EN fallback)
    const wikiFetch: typeof fetch = async (input) => {
      const url = String(input);
      if (url.startsWith("https://es.wikipedia.org")) {
        return jsonRes({
          query: {
            pages: {
              "1": {
                pageid: 1,
                title: "Albert Einstein",
                index: 1,
                fullurl: "https://es.wikipedia.org/wiki/Albert_Einstein",
                extract: "Físico teórico alemán.",
                original: { source: "https://upload.wikimedia.org/einstein.jpg", width: 900, height: 1200 },
                thumbnail: { source: "https://upload.wikimedia.org/einstein_thumb.jpg", width: 600, height: 800 },
              },
              "2": {
                pageid: 2,
                title: "Bandera SVG",
                index: 2,
                original: { source: "https://upload.wikimedia.org/flag.svg" },
              },
            },
          },
        });
      }
      return jsonRes({
        query: {
          pages: {
            "99": {
              pageid: 99,
              title: "Einstein family",
              index: 1,
              original: { source: "https://upload.wikimedia.org/einstein_en.jpg", width: 800, height: 600 },
            },
          },
        },
      });
    };
    const wikiRes = await searchWikipediaFigures({ q: "Albert Einstein", lang: "es", page: 1, pageSize: 10, fetchImpl: wikiFetch });
    expect(wikiRes.items).toHaveLength(2);
    expect(wikiRes.items[0]?.name).toBe("Albert Einstein");
    expect(wikiRes.items[0]?.suggestedPlacement).toBe("pip");
    expect(wikiRes.items.some((i) => i.remoteUrl.endsWith(".svg"))).toBe(false);

    // 4. Wikimedia Commons real bitmap photos
    const wmFetch: typeof fetch = async () =>
      jsonRes({
        query: {
          pages: {
            "10": {
              pageid: 10,
              title: "File:Nikola_Tesla_1890.jpg",
              index: 1,
              imageinfo: [
                {
                  url: "https://upload.wikimedia.org/tesla_huge.jpg",
                  thumburl: "https://upload.wikimedia.org/tesla_1280.jpg",
                  descriptionurl: "https://commons.wikimedia.org/wiki/File:Nikola_Tesla_1890.jpg",
                  width: 4000,
                  height: 5200,
                  mime: "image/jpeg",
                  extmetadata: {
                    Artist: { value: "<a href='#'>Napoleon Sarony</a>" },
                    LicenseShortName: { value: "Public domain" },
                  },
                },
              ],
            },
          },
        },
      });
    const wmRes = await searchWikimediaRealPhotos({ q: "Nikola Tesla", page: 1, pageSize: 10, fetchImpl: wmFetch });
    expect(wmRes.items).toHaveLength(1);
    expect(wmRes.items[0]?.author).toBe("Napoleon Sarony");
    expect(wmRes.items[0]?.remoteUrl).toBe("https://upload.wikimedia.org/tesla_1280.jpg");

    // 5. Fandom wiki character lookup
    const fandomFetch: typeof fetch = async () =>
      jsonRes({
        query: {
          pages: {
            "42": {
              pageid: 42,
              title: "Darth Vader",
              index: 1,
              fullurl: "https://starwars.fandom.com/wiki/Darth_Vader",
              original: {
                source: "https://static.wikia.nocookie.net/starwars/images/vader.png/revision/latest",
                width: 800,
                height: 1000,
              },
            },
          },
        },
      });
    const fdRes = await searchFandomWikiMedia({ q: "Darth Vader", wiki: "starwars", page: 1, pageSize: 10, fetchImpl: fandomFetch });
    expect(fdRes.items).toHaveLength(1);
    expect(fdRes.items[0]?.wiki).toBe("starwars");
    expect(fdRes.items[0]?.name).toBe("Darth Vader");

    // 6. Safebooru strict SFW filter (drops non-safe posts)
    const sbUrls: string[] = [];
    const sbFetch: typeof fetch = async (input) => {
      sbUrls.push(String(input));
      return jsonRes([
        {
          id: 100,
          rating: "safe",
          tags: "cyberpunk_city neon_lights",
          owner: "artist_a",
          width: 1200,
          height: 800,
          preview_url: "https://safebooru.org/thumbnails/100.jpg",
          sample_url: "https://safebooru.org/samples/100.jpg",
          file_url: "https://safebooru.org/images/100.png",
        },
        {
          id: 101,
          rating: "questionable",
          tags: "skip_me",
          sample_url: "https://safebooru.org/samples/101.jpg",
        },
      ]);
    };
    const sbRes = await searchSafebooruMedia({ q: "cyberpunk city", page: 1, pageSize: 10, fetchImpl: sbFetch });
    expect(sbUrls[0]).toContain("tags=cyberpunk_city");
    expect(sbRes.items).toHaveLength(1);
    expect(sbRes.items[0]?.id).toBe("safebooru_100");

    // 7. Wallhaven strict purity=100 SFW enforcement
    let whUrl = "";
    const whFetch: typeof fetch = async (input) => {
      whUrl = String(input);
      return jsonRes({
        meta: { current_page: 1, last_page: 2, total: 48 },
        data: [
          {
            id: "abc123",
            url: "https://wallhaven.cc/w/abc123",
            purity: "sfw",
            category: "anime",
            dimension_x: 1920,
            dimension_y: 1080,
            path: "https://w.wallhaven.cc/full/ab/wallhaven-abc123.jpg",
            thumbs: { large: "https://th.wallhaven.cc/lg/ab/abc123.jpg" },
          },
          {
            id: "skip99",
            purity: "sketchy",
            path: "https://w.wallhaven.cc/full/sk/wallhaven-skip99.jpg",
          },
        ],
      });
    };
    const whRes = await searchWallhavenMedia({
      q: "samurai",
      boardCategory: "anime",
      orientation: "landscape",
      page: 1,
      pageSize: 10,
      fetchImpl: whFetch,
    });
    expect(whUrl).toContain("purity=100");
    expect(whUrl).toContain("categories=010");
    expect(whRes.items).toHaveLength(1);
    expect(whRes.items[0]?.id).toBe("wallhaven_abc123");
    expect(whRes.hasMore).toBe(true);
  });
});
