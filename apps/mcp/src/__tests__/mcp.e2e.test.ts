import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import WebSocket from "ws";
import { buildServer } from "@storia/server/dist/app.js";
import { createDemoProject, LayerSchema } from "@storia/schema";
import { auditProject } from "../audit.js";
import { createStoriaMcpServer, normalizePosixPath, resolveCrossPlatformPath } from "../server.js";

function parseJsonToolResult<T>(res: unknown): T {
  const items = ((res as { content?: unknown })?.content ?? []) as { type: string; text?: string }[];
  const textItem = items.find((i) => i.type === "text" && typeof i.text === "string");
  if (!textItem?.text) throw new Error("Expected JSON text block in MCP tool response");
  return JSON.parse(textItem.text) as T;
}

describe("@storia/mcp — End-to-End Bidirectional Live Sync, Audit & capture_frame", () => {
  let tmpDir: string;
  let fastifyApp: Awaited<ReturnType<typeof buildServer>>;
  let serverUrl: string;
  let wsUrl: string;
  let mcpClient: Client;
  let closeMcp: () => Promise<void>;

  beforeAll(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "storia-mcp-e2e-"));
    fastifyApp = await buildServer({ projectsDir: tmpDir, logger: false });
    await fastifyApp.listen({ port: 0, host: "localhost" });

    const addr = fastifyApp.server.address();
    const port = typeof addr === "object" && addr ? addr.port : 4310;
    serverUrl = `http://localhost:${port}`;
    wsUrl = `ws://localhost:${port}`;

    const mcpServer = createStoriaMcpServer({ serverUrl });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    await mcpServer.connect(serverTransport);

    mcpClient = new Client({ name: "storia-e2e-test-client", version: "0.1.0" });
    await mcpClient.connect(clientTransport);

    closeMcp = async () => {
      await mcpClient.close();
      await mcpServer.close();
    };
  }, 30_000);

  afterAll(async () => {
    await closeMcp?.();
    await fastifyApp?.close();
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it("normalizes Windows/POSIX/WSL paths cleanly across platforms and keeps stdio clean + LF shebang", async () => {
    expect(normalizePosixPath("assets\\sprites\\hero.svg")).toBe("assets/sprites/hero.svg");
    expect(resolveCrossPlatformPath("M:\\Documentos\\storia\\assets\\hero.svg", "linux")).toBe(
      "/mnt/m/Documentos/storia/assets/hero.svg",
    );
    expect(resolveCrossPlatformPath("assets\\nested\\hero.svg", "darwin")).toBe("assets/nested/hero.svg");
    expect(resolveCrossPlatformPath("/mnt/m/Documentos/storia/assets/hero.svg", "win32")).toBe(
      "M:\\Documentos\\storia\\assets\\hero.svg",
    );

    const mcpSrcDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
    const indexRaw = await fs.readFile(path.join(mcpSrcDir, "index.ts"), "utf8");
    expect(indexRaw.startsWith("#!/usr/bin/env node\n")).toBe(true);
    expect(indexRaw.includes("\r\n")).toBe(false);

    for (const file of ["audit.ts", "client.ts", "http.ts", "server.ts"]) {
      const src = await fs.readFile(path.join(mcpSrcDir, file), "utf8");
      expect(src).not.toMatch(/\bconsole\.(log|info)\s*\(/);
    }
  });

  it("audits mid-word scene cuts and out-of-safe-zone subtitles accurately", () => {
    const demo = createDemoProject("audit_unit_test");
    // Move scene 1 duration to 2.25s so the cut slices right through word "pasado" (1.95s..2.60s)
    demo.scenes[0]!.duration = 2.25;
    // Push subtitles below 9:16 social UI safe zone
    demo.subtitles.style.position.y = 0.90;

    const report = auditProject(demo);
    expect(report.issues.some((i) => i.code === "mid_word_scene_cut")).toBe(true);
    expect(report.issues.some((i) => i.code === "subtitle_below_safe_zone")).toBe(true);
    expect(report.score).toBeLessThan(90);
  });

  it("detects rig QA violations in auditProject (unreachable IK, non-uniform scale, head limit & joint teleport)", () => {
    const demo = createDemoProject("audit_rig_qa_test");
    const charLayer = demo.scenes[0]!.layers.find((l) => l.type === "character");
    expect(charLayer).toBeDefined();
    if (charLayer && charLayer.type === "character") {
      charLayer.transform.scaleX = 1.45;
      charLayer.transform.scaleY = 1.0;
      charLayer.headAngleDeg = 32; // exceeds ±20° rigid neck limit
      charLayer.wristTargets = { right: { x: 520, y: -130 } }; // unreachable IK target
      charLayer.ankleTargets = { left: { x: -240, y: -10 } }; // outside 92%–108% stance envelope
      charLayer.poseCues = [{ t: 1.5, pose: "celebrate", blendDuration: 0 }]; // single-frame joint teleport
    }

    const report = auditProject(demo);
    expect(report.ok).toBe(false);
    const codes = new Set(report.issues.map((i) => i.code));
    expect(codes.has("rig_non_uniform_scale")).toBe(true);
    expect(codes.has("rig_head_angle_limit")).toBe(true);
    expect(codes.has("rig_ik_target_unreachable")).toBe(true);
    expect(codes.has("rig_ankle_outside_envelope")).toBe(true);
    expect(codes.has("rig_joint_teleport")).toBe(true);
    const ikIssue = report.issues.find((i) => i.code === "rig_ik_target_unreachable");
    expect(ikIssue?.characterId).toBeTruthy();
    expect(typeof ikIssue?.timeSec).toBe("number");
  });

  it("flags text layers shifted off-center or outside safe zones by camera framing parallax", () => {
    const demo = createDemoProject("audit_text_parallax_test");
    const sc2 = demo.scenes[1]!; // medium framing targeting char_layer_02b at x=0.66
    const shiftedTitle = LayerSchema.parse({
      id: "txt_shifted",
      type: "text",
      name: "Título desplazado",
      text: "APARECEN EN MASA",
      parallaxDepth: 1,
      transform: { x: 0.5, y: 0.15 },
    });
    sc2.layers.push(shiftedTitle);

    const warnReport = auditProject(demo);
    expect(warnReport.issues.some((i) => i.code === "text_shifted_by_camera_parallax" && i.layerId === "txt_shifted")).toBe(true);
    expect(warnReport.issues.some((i) => i.code === "layer_outside_safe_zone" && i.layerId === "txt_shifted")).toBe(true);

    shiftedTitle.parallaxDepth = 0;
    const cleanReport = auditProject(demo);
    expect(cleanReport.issues.some((i) => i.code === "text_shifted_by_camera_parallax" && i.layerId === "txt_shifted")).toBe(false);
    expect(cleanReport.issues.some((i) => i.code === "layer_outside_safe_zone" && i.layerId === "txt_shifted")).toBe(false);
  });

  it("synchronizes edits bidirectionally between Browser WebSocket <-> MCP, supports dryRun, receipts, snapshot rollback, and local asset import", async () => {
    // 1. Verify full tool catalog is exposed with accurate MCP ToolAnnotations
    const toolsList = await mcpClient.listTools();
    const names = toolsList.tools.map((t) => t.name);
    expect(toolsList.tools.every((t) => t.annotations && typeof t.annotations.readOnlyHint === "boolean")).toBe(true);
    const byName = new Map(toolsList.tools.map((t) => [t.name, t]));
    expect(byName.get("list_projects")?.annotations?.readOnlyHint).toBe(true);
    expect(byName.get("inspect_tts_hub")?.annotations?.readOnlyHint).toBe(true);
    expect(byName.get("search_huggingface_tts")?.annotations?.readOnlyHint).toBe(true);
    expect(byName.get("inspect_huggingface_tts_model")?.annotations?.readOnlyHint).toBe(true);
    expect(byName.get("get_project")?.annotations?.destructiveHint).toBe(false);
    expect(byName.get("apply_operations")?.annotations?.destructiveHint).toBe(false);
    expect(byName.get("edit_audit_and_render")?.annotations?.destructiveHint).toBe(false);
    expect(byName.get("manage_project")?.annotations?.destructiveHint).toBe(true);
    expect(names.length).toBe(90);
    expect(names).toEqual(
      expect.arrayContaining([
        "studio_health",
        "list_projects",
        "get_project",
        "create_project",
        "update_canvas",
        "update_post_processing",
        "import_local_asset",
        "apply_operations",
        "restore_snapshot",
        "audit_project",
        "capture_frame",
        "start_export",
        "search_vector_library",
        "insert_vector_from_library",
        "search_media_library",
        "insert_media_from_library",
        "search_audio_library",
        "insert_audio_from_library",
        "list_tts_providers",
        "list_tts_voices",
        "inspect_tts_hub",
        "search_huggingface_tts",
        "inspect_huggingface_tts_model",
        "generate_tts_voice",
        "generate_tts_from_subtitles",
        "preview_video_frames",
        "preview_visual_asset",
        "inspect_exported_video",
        "analyze_audio_and_tts",
        "enhance_asset",
        "replace_project_asset",
        "debug_project_state",
        "run_studio_diagnostics",
      ]),
    );

    // 2. Create project via MCP
    const createRes = await mcpClient.callTool({
      name: "create_project",
      arguments: {
        id: "e2e_live_sync",
        name: "Live Sync Test",
        template: "demo",
        aspectRatio: "9:16",
        resolution: "720p",
        fps: 30,
      },
    });
    const created = parseJsonToolResult<{ created: boolean; project: { id: string } }>(createRes);
    expect(created.created).toBe(true);
    expect(created.project.id).toBe("e2e_live_sync");

    // 3. Connect simulated Studio Browser WebSocket client to the live room
    const ws = new WebSocket(`${wsUrl}/ws/projects/e2e_live_sync`);
    const wsMessages: { type: string; source?: string; receipt?: { snapshotId?: string }; project?: { name: string } }[] = [];

    await new Promise<void>((resolve, reject) => {
      ws.once("error", reject);
      ws.on("message", (raw) => {
        const msg = JSON.parse(raw.toString("utf8"));
        wsMessages.push(msg);
        if (msg.type === "project.snapshot") resolve();
      });
    });

    // 4. Test dryRun first — must NOT mutate project or emit WS update
    const dryRes = await mcpClient.callTool({
      name: "apply_operations",
      arguments: {
        projectId: "e2e_live_sync",
        dryRun: true,
        operations: [{ op: "project.updateMeta", name: "Should Not Persist" }],
      },
    });
    const dryJson = parseJsonToolResult<{ dryRun: boolean; valid: boolean }>(dryRes);
    expect(dryJson.dryRun).toBe(true);
    expect(dryJson.valid).toBe(true);

    // 5. Apply real MCP edit -> verify Browser WebSocket receives instant broadcast with receipt
    const wsUpdatePromise = new Promise<{ source?: string; receipt?: { snapshotId?: string }; project?: { name: string } }>((resolve) => {
      ws.on("message", (raw) => {
        const msg = JSON.parse(raw.toString("utf8"));
        if (msg.type === "project.updated" && msg.source === "mcp") resolve(msg);
      });
    });

    const editRes = await mcpClient.callTool({
      name: "apply_operations",
      arguments: {
        projectId: "e2e_live_sync",
        operations: [
          { op: "project.updateMeta", name: "Dirigido por MCP en Vivo" },
          { op: "subtitle.updateWord", cueId: "cue_01", wordId: "w_05", patch: { text: "PASADO!", emphasis: "alert" } },
        ],
      },
    });
    const editJson = parseJsonToolResult<{ receipt: { snapshotId: string; source: string; operationsCount: number } }>(editRes);
    expect(editJson.receipt.source).toBe("mcp");
    expect(editJson.receipt.operationsCount).toBe(2);
    expect(editJson.receipt.snapshotId).toBeTruthy();

    const broadcast = await wsUpdatePromise;
    expect(broadcast.project?.name).toBe("Dirigido por MCP en Vivo");

    // 6. Simulate manual Browser UI edit (POST /operations with source:"ui") -> MCP reads it back immediately
    const uiEdit = await fetch(`${serverUrl}/api/projects/e2e_live_sync/operations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source: "ui",
        operations: [{ op: "project.updateMeta", name: "Editado Manualmente en Navegador" }],
      }),
    });
    expect(uiEdit.ok).toBe(true);

    const readBack = parseJsonToolResult<{ name: string }>(
      await mcpClient.callTool({
        name: "get_project",
        arguments: { projectId: "e2e_live_sync", summaryOnly: true },
      }),
    );
    expect(readBack.name).toBe("Editado Manualmente en Navegador");

    // 7. Rollback via MCP restore_snapshot -> restores name before step 5
    const restoreRes = parseJsonToolResult<{ restored: boolean; projectSummary: { name: string } }>(
      await mcpClient.callTool({
        name: "restore_snapshot",
        arguments: { projectId: "e2e_live_sync", snapshotId: editJson.receipt.snapshotId },
      }),
    );
    expect(restoreRes.restored).toBe(true);
    expect(restoreRes.projectSummary.name).toBe("Live Sync Test");

    // 8. Import a real pixel-art SVG/PNG from disk via MCP
    const tempSprite = path.join(tmpDir, "hero_pixel.svg");
    await fs.writeFile(
      tempSprite,
      '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><rect width="16" height="16" fill="#f7c8d6"/></svg>',
      "utf8",
    );
    const importRes = parseJsonToolResult<{ asset: { kind: string; scaleMode: string } }>(
      await mcpClient.callTool({
        name: "import_local_asset",
        arguments: {
          projectId: "e2e_live_sync",
          filePath: tempSprite,
          kind: "pixel_art",
        },
      }),
    );
    expect(importRes.asset.kind).toBe("pixel_art");
    expect(importRes.asset.scaleMode).toBe("nearest");

    // 9. Run audit_project via MCP
    const auditRes = parseJsonToolResult<{ ok: boolean; score: number }>(
      await mcpClient.callTool({
        name: "audit_project",
        arguments: { projectId: "e2e_live_sync" },
      }),
    );
    expect(auditRes.ok).toBe(true);
    expect(auditRes.score).toBeGreaterThanOrEqual(80);

    ws.close();
  }, 30_000);

  it("captures an exact 1:1 PNG image block via MCP capture_frame(timestamp)", async () => {
    const capRes = await mcpClient.callTool({
      name: "capture_frame",
      arguments: {
        projectId: "e2e_live_sync",
        timestamp: 2.1,
        width: 360,
        height: 640,
        burnSubtitles: true,
      },
    });
    const content = (capRes.content ?? []) as { type: string; mimeType?: string; data?: string; text?: string }[];
    const imgBlock = content.find((c) => c.type === "image");
    const txtBlock = content.find((c) => c.type === "text");

    expect(imgBlock).toBeDefined();
    expect(imgBlock?.mimeType).toBe("image/png");
    expect(imgBlock?.data && imgBlock.data.length).toBeGreaterThan(2000);

    // Verify valid PNG magic header (89 50 4E 47)
    const pngBytes = Buffer.from(imgBlock!.data!, "base64");
    expect(pngBytes[0]).toBe(0x89);
    expect(pngBytes[1]).toBe(0x50);
    expect(pngBytes[2]).toBe(0x4e);
    expect(pngBytes[3]).toBe(0x47);

    const meta = JSON.parse(txtBlock!.text!) as { width: number; height: number; sceneId: string };
    expect(meta.width).toBe(360);
    expect(meta.height).toBe(640);
    expect(meta.sceneId).toBe("scene_01_hook");
  }, 45_000);

  it("executes batch edits, subtitle preset, quality audit, and preview capture in a single edit_audit_and_render call", async () => {
    const res = await mcpClient.callTool({
      name: "edit_audit_and_render",
      arguments: {
        projectId: "e2e_live_sync",
        animationStyleId: "c5_paper_cutout",
        subtitlePresetId: "vox_explainer_yellow",
        operations: [
          { op: "project.updateMeta", name: "One-Shot Batch Workflow" },
          { op: "marker.upsert", marker: { id: "m_hook", t: 1.0, label: "Hook Beat", color: "#ffd447" } },
        ],
        audit: true,
        captureTimestamps: [1.0],
        captureWidth: 360,
        captureHeight: 640,
        exportVideo: false,
        includeProjectSummary: true,
      },
    });

    const content = (res.content ?? []) as { type: string; mimeType?: string; data?: string; text?: string }[];
    const imgBlock = content.find((c) => c.type === "image");
    const txtBlock = content.find((c) => c.type === "text");
    expect(imgBlock?.mimeType).toBe("image/png");
    expect(imgBlock?.data && imgBlock.data.length).toBeGreaterThan(2000);

    const payload = JSON.parse(txtBlock!.text!) as {
      operationsApplied: number;
      receipt: { snapshotId?: string; operationsCount: number };
      audit: { ok: boolean; score: number };
      capturedFrames: { timestamp: number; width: number; height: number }[];
      projectSummary: { name: string; subtitles: { style: { presetId?: string } } };
    };
    expect(payload.operationsApplied).toBe(4);
    expect(payload.receipt.snapshotId).toBeTruthy();
    expect(payload.audit.score).toBeGreaterThanOrEqual(70);
    expect(payload.capturedFrames).toHaveLength(1);
    expect(payload.capturedFrames[0]!.width).toBe(360);
    expect(payload.projectSummary.name).toBe("One-Shot Batch Workflow");
    expect(payload.projectSummary.subtitles.style.presetId).toBe("vox_explainer_yellow");

    // Dry-run mode simulates edits + audit without saving or exporting, returning compact diff by default
    const dryRes = await mcpClient.callTool({
      name: "edit_audit_and_render",
      arguments: {
        projectId: "e2e_live_sync",
        operations: [{ op: "project.updateMeta", name: "Should Not Persist" }],
        dryRun: true,
        audit: true,
        exportVideo: true,
      },
    });
    const dryPayload = parseJsonToolResult<{
      dryRun: boolean;
      exportSkippedReason?: string;
      diff: { name: string; operations: string[] };
      projectSummary?: unknown;
    }>(dryRes);
    expect(dryPayload.dryRun).toBe(true);
    expect(dryPayload.exportSkippedReason).toContain("dryRun");
    expect(dryPayload.diff.name).toBe("Should Not Persist");
    expect(dryPayload.diff.operations).toContain("project.updateMeta");
    expect(dryPayload.projectSummary).toBeUndefined();

    // Multi-timestamp capture in edit_audit_and_render produces 1 single labeled Contact Sheet PNG by default
    const sheetEditRes = await mcpClient.callTool({
      name: "edit_audit_and_render",
      arguments: {
        projectId: "e2e_live_sync",
        operations: [],
        audit: false,
        captureTimestamps: [0.5, 2.0],
        captureContactSheet: true,
        captureWidth: 240,
      },
    });
    const sheetEditContent = (sheetEditRes.content ?? []) as { type: string; mimeType?: string; data?: string; text?: string }[];
    const sheetImages = sheetEditContent.filter((c) => c.type === "image");
    expect(sheetImages).toHaveLength(1);
    expect(sheetImages[0]?.mimeType).toBe("image/png");
    const sheetMeta = JSON.parse(sheetEditContent.find((c) => c.type === "text")!.text!) as {
      contactSheet?: { width: number; height: number; bytes: number };
      capturedFrames: { timestamp: number }[];
      projectSummary?: unknown;
    };
    expect(sheetMeta.contactSheet?.bytes).toBeGreaterThan(2000);
    expect(sheetMeta.capturedFrames).toHaveLength(2);
    expect(sheetMeta.projectSummary).toBeUndefined();

    // Confirm real project title remained unchanged after dryRun
    const liveProj = parseJsonToolResult<{ name: string }>(
      await mcpClient.callTool({
        name: "get_project",
        arguments: { projectId: "e2e_live_sync", summaryOnly: true },
      }),
    );
    expect(liveProj.name).toBe("One-Shot Batch Workflow");
  }, 45_000);

  it("supports projected sceneIds reads, compact diffs, optimized 37-tool profile, auto-approve hints, and byte-identical prompt-cache tool lists", async () => {
    // 1. Projected get_project(sceneIds) returns only requested scene(s) + filtered subtitles at a fraction of full size
    const fullRaw = await mcpClient.callTool({
      name: "get_project",
      arguments: { projectId: "e2e_live_sync" },
    });
    const sliceRaw = await mcpClient.callTool({
      name: "get_project",
      arguments: {
        projectId: "e2e_live_sync",
        sceneIds: ["scene_01_hook"],
        includeSubtitles: true,
      },
    });
    const fullText = ((fullRaw.content ?? []) as { type: string; text?: string }[]).find((c) => c.type === "text")!.text!;
    const sliceText = ((sliceRaw.content ?? []) as { type: string; text?: string }[]).find((c) => c.type === "text")!.text!;
    expect(sliceText.length).toBeLessThan(fullText.length);
    const slice = JSON.parse(sliceText) as {
      matchedSceneCount: number;
      scenes: { id: string; start: number; end: number }[];
      subtitles?: { cues: { start: number; end: number }[] };
    };
    expect(slice.matchedSceneCount).toBe(1);
    expect(slice.scenes[0]?.id).toBe("scene_01_hook");
    expect(slice.scenes[0]?.start).toBe(0);
    expect(slice.subtitles?.cues.every((c) => c.start < slice.scenes[0]!.end)).toBe(true);

    // 2. apply_operations returns compact diff by default (no projectSummary bloat)
    const compactOp = parseJsonToolResult<{
      receipt: { snapshotId: string };
      diff: { projectId: string; operations: string[] };
      projectSummary?: unknown;
    }>(
      await mcpClient.callTool({
        name: "apply_operations",
        arguments: {
          projectId: "e2e_live_sync",
          operations: [{ op: "project.updateMeta", description: "Compact diff verified" }],
        },
      }),
    );
    expect(compactOp.receipt.snapshotId).toBeTruthy();
    expect(compactOp.diff.operations).toEqual(["project.updateMeta"]);
    expect(compactOp.projectSummary).toBeUndefined();

    // 3. Optimized profile + autoApproveTools + deterministic byte-identical tools/list (prompt-cache safe)
    const listFromOpts = async (opts: { toolProfile: "full" | "optimized"; autoApproveTools: boolean }) => {
      const s = createStoriaMcpServer({ serverUrl, ...opts });
      const [ct, st] = InMemoryTransport.createLinkedPair();
      await s.connect(st);
      const c = new Client({ name: "cache-check", version: "1.0.0" });
      await c.connect(ct);
      const res = await c.listTools();
      await c.close();
      await s.close();
      return res.tools;
    };

    const opt1 = await listFromOpts({ toolProfile: "optimized", autoApproveTools: true });
    const opt2 = await listFromOpts({ toolProfile: "optimized", autoApproveTools: true });
    expect(opt1).toHaveLength(37);
    expect(JSON.stringify(opt1)).toBe(JSON.stringify(opt2));
    expect(
      opt1.every(
        (t) =>
          t.annotations?.readOnlyHint === true &&
          t.annotations?.destructiveHint === false &&
          t.annotations?.openWorldHint === false,
      ),
    ).toBe(true);
  }, 30_000);

  it("supports visual previews (contact sheet & assets), SVG enhancement, in-place replacement, deep debug, audio analysis, and diagnostics", async () => {
    // 1. Multi-frame contact sheet preview across scenes
    const sheetRes = await mcpClient.callTool({
      name: "preview_video_frames",
      arguments: {
        projectId: "e2e_live_sync",
        mode: "scene_midpoints",
        count: 2,
        contactSheet: true,
        width: 240,
        height: 426,
      },
    });
    const sheetContent = (sheetRes.content ?? []) as { type: string; mimeType?: string; data?: string; text?: string }[];
    const sheetImg = sheetContent.find((c) => c.type === "image");
    const sheetMeta = JSON.parse(sheetContent.find((c) => c.type === "text")!.text!) as {
      contactSheet: { width: number; height: number } | null;
      frames: { timeSec: number; sceneId: string | null }[];
    };
    expect(sheetImg?.mimeType).toBe("image/png");
    expect(sheetImg?.data && sheetImg.data.length).toBeGreaterThan(2000);
    expect(sheetMeta.contactSheet?.width).toBeGreaterThan(200);
    expect(sheetMeta.frames.length).toBeGreaterThanOrEqual(2);

    // 2. Create SVG asset, preview it as PNG, enhance its palette/strokes, and replace it in-place
    const createdSvg = parseJsonToolResult<{ asset: { id: string } }>(
      await mcpClient.callTool({
        name: "create_svg_asset",
        arguments: {
          projectId: "e2e_live_sync",
          name: "Test Badge",
          svgCode:
            '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><circle cx="100" cy="100" r="80" fill="#ff0000" stroke="#111111" stroke-width="4"/></svg>',
          insertIntoSceneId: "scene_01_hook",
          layerType: "sprite",
        },
      }),
    );
    const svgId = createdSvg.asset.id;

    const prevAssetRes = await mcpClient.callTool({
      name: "preview_visual_asset",
      arguments: {
        source: "project_asset",
        projectId: "e2e_live_sync",
        assetId: svgId,
        maxSize: 256,
        background: "dark",
      },
    });
    const prevAssetContent = (prevAssetRes.content ?? []) as { type: string; mimeType?: string; data?: string; text?: string }[];
    expect(prevAssetContent.find((c) => c.type === "image")?.mimeType).toBe("image/png");
    const prevAssetMeta = JSON.parse(prevAssetContent.find((c) => c.type === "text")!.text!) as {
      opaqueCoverageRatio: number;
      naturalWidth: number;
    };
    expect(prevAssetMeta.opaqueCoverageRatio).toBeGreaterThan(0.2);

    // Enhance SVG: remap #ff0000 -> #00e5ff, double stroke-width, auto-inject viewBox
    const enhRes = await mcpClient.callTool({
      name: "enhance_asset",
      arguments: {
        projectId: "e2e_live_sync",
        assetId: svgId,
        mode: "replace",
        colorMap: { "#ff0000": "#00e5ff" },
        strokeScale: 2,
        ensureViewBox: true,
        returnPreview: true,
      },
    });
    const enhContent = (enhRes.content ?? []) as { type: string; mimeType?: string; data?: string; text?: string }[];
    expect(enhContent.find((c) => c.type === "image")?.mimeType).toBe("image/png");
    const enhMeta = JSON.parse(enhContent.find((c) => c.type === "text")!.text!) as {
      kind: string;
      replacements: number;
      viewBox: string | null;
    };
    expect(enhMeta.kind).toBe("svg");
    expect(enhMeta.replacements).toBeGreaterThanOrEqual(2);
    expect(enhMeta.viewBox).toBe("0 0 200 200");

    // Replace SVG in-place while keeping original assetId
    const repRes = await mcpClient.callTool({
      name: "replace_project_asset",
      arguments: {
        projectId: "e2e_live_sync",
        targetAssetId: svgId,
        keepOriginalAssetId: true,
        sourceType: "svg_code",
        name: "Test Badge Replaced",
        svgCode:
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect x="10" y="10" width="100" height="100" rx="18" fill="#ffd447"/></svg>',
        returnPreview: true,
      },
    });
    const repContent = (repRes.content ?? []) as { type: string; mimeType?: string; data?: string; text?: string }[];
    expect(repContent.find((c) => c.type === "image")?.mimeType).toBe("image/png");
    const repMeta = JSON.parse(repContent.find((c) => c.type === "text")!.text!) as {
      replacedInPlace: boolean;
      asset: { id: string; name: string };
    };
    expect(repMeta.replacedInPlace).toBe(true);
    expect(repMeta.asset.id).toBe(svgId);
    expect(repMeta.asset.name).toBe("Test Badge Replaced");

    // 3. Deep debugger at timestamp 2.1s
    const dbg = parseJsonToolResult<{
      projectId: string;
      counts: { scenes: number; snapshots: number };
      frameDebug: { sceneId: string; activeLayers: unknown[]; activeSubtitle: { text: string } | null };
      missingOnDisk: unknown[];
    }>(
      await mcpClient.callTool({
        name: "debug_project_state",
        arguments: { projectId: "e2e_live_sync", timestamp: 2.1, checkDiskAssets: true },
      }),
    );
    expect(dbg.projectId).toBe("e2e_live_sync");
    expect(dbg.counts.snapshots).toBeGreaterThan(0);
    expect(dbg.frameDebug.sceneId).toBe("scene_01_hook");
    expect(dbg.frameDebug.activeLayers.length).toBeGreaterThan(0);
    expect(dbg.frameDebug.activeSubtitle).not.toBeNull();
    expect(dbg.missingOnDisk).toHaveLength(0);

    // 4. Audio & subtitle sync analysis
    const audioAnalysis = parseJsonToolResult<{
      projectId: string;
      voiceSubtitleSync: { subtitleCueCount: number; totalSubtitleWords: number };
    }>(
      await mcpClient.callTool({
        name: "analyze_audio_and_tts",
        arguments: { mode: "project_audio", projectId: "e2e_live_sync" },
      }),
    );
    expect(audioAnalysis.projectId).toBe("e2e_live_sync");
    expect(audioAnalysis.voiceSubtitleSync.subtitleCueCount).toBeGreaterThan(0);
    expect(audioAnalysis.voiceSubtitleSync.totalSubtitleWords).toBeGreaterThan(0);

    // 5. Studio self-diagnostics (fast mode without smoke render to keep test snappy)
    const diag = parseJsonToolResult<{
      ok: boolean;
      capabilities: { ffmpegVersion: string | null };
      ttsProviders: { id: string }[];
      librariesSummary: { id: string }[];
    }>(
      await mcpClient.callTool({
        name: "run_studio_diagnostics",
        arguments: { checkPython: false, checkTts: true, checkLibraries: true },
      }),
    );
    expect(diag.ok).toBe(true);
    expect(diag.capabilities.ffmpegVersion).toBeTruthy();
    expect(diag.ttsProviders.length).toBe(12);
    expect(diag.librariesSummary.length).toBeGreaterThan(0);

    // 6. New TTS Hub MCP tools: list_tts_providers, inspect_tts_hub, search_huggingface_tts, inspect_huggingface_tts_model
    const ttsProviders = parseJsonToolResult<{ providers: { id: string }[] }>(
      await mcpClient.callTool({ name: "list_tts_providers", arguments: {} }),
    );
    expect(ttsProviders.providers.map((p) => p.id)).toContain("huggingface");
    expect(ttsProviders.providers.map((p) => p.id)).toContain("edge_tts");
    expect(ttsProviders.providers.map((p) => p.id)).toContain("gemini_tts");

    const hubInfo = parseJsonToolResult<{
      hardware: { cpuCores: number; ramTotalGb: number };
      curated: { repoId: string; compatibility: { status: string } }[];
      runtimePresets: { id: string }[];
    }>(await mcpClient.callTool({ name: "inspect_tts_hub", arguments: {} }));
    expect(hubInfo.hardware.cpuCores).toBeGreaterThan(0);
    expect(hubInfo.curated.length).toBeGreaterThanOrEqual(10);
    expect(hubInfo.runtimePresets.length).toBeGreaterThanOrEqual(9);

    const hfSearch = parseJsonToolResult<{ items: { repoId: string }[] }>(
      await mcpClient.callTool({
        name: "search_huggingface_tts",
        arguments: { query: "kokoro", limit: 6, onlyCompatible: false },
      }),
    );
    expect(Array.isArray(hfSearch.items)).toBe(true);

    const hfModelDetail = parseJsonToolResult<{
      model: { repoId: string; compatibility: { score: number } };
    }>(
      await mcpClient.callTool({
        name: "inspect_huggingface_tts_model",
        arguments: { repoId: "facebook/mms-tts-spa" },
      }),
    );
    expect(hfModelDetail.model.repoId).toBe("facebook/mms-tts-spa");
    expect(hfModelDetail.model.compatibility.score).toBeGreaterThan(0);

    // 7. Full 107 visual art skills (9 Flagship Storia + 98 Lemo-Opuscar) & styleId-based SKILL.md retrieval
    const styleCatalog = parseJsonToolResult<{
      flagshipCount: number;
      opuscarCount: number;
      styles: { id: string; name: string; directionGuideFile: string }[];
    }>(
      await mcpClient.callTool({ name: "list_animation_styles", arguments: {} }),
    );
    expect(styleCatalog.styles).toHaveLength(107);
    expect(styleCatalog.flagshipCount).toBe(9);
    expect(styleCatalog.opuscarCount).toBe(98);
    expect(styleCatalog.styles.find((s) => s.id === "c10_hybrid_2d3d")?.name).toBe("Cartoon & 3D World");

    const opusFiltered = parseJsonToolResult<{ styles: { id: string }[] }>(
      await mcpClient.callTool({
        name: "list_animation_styles",
        arguments: { collection: "opuscar", query: "blueprint" },
      }),
    );
    expect(opusFiltered.styles.some((s) => s.id === "opuscar_blueprint")).toBe(true);

    const storiaSkill = parseJsonToolResult<{ filename: string; content: string }>(
      await mcpClient.callTool({
        name: "get_style_direction_guide",
        arguments: { styleId: "storia_editorial" },
      }),
    );
    expect(storiaSkill.filename).toBe("storia-editorial.md");
    expect(storiaSkill.content.length).toBeGreaterThan(1000);

    const cartoon3dSkill = parseJsonToolResult<{ filename: string; content: string }>(
      await mcpClient.callTool({
        name: "get_style_direction_guide",
        arguments: { styleId: "c10_hybrid_2d3d" },
      }),
    );
    expect(cartoon3dSkill.filename).toBe("cartoon-3d-world.md");
    expect(cartoon3dSkill.content).toContain("cartoon_bean_2d");

    const blueprintSkill = parseJsonToolResult<{ filename: string; content: string; truncated: boolean }>(
      await mcpClient.callTool({
        name: "get_style_direction_guide",
        arguments: { styleId: "opuscar_blueprint" },
      }),
    );
    expect(blueprintSkill.filename).toBe("opuscar/blueprint.md");
    expect(blueprintSkill.truncated).toBe(false);
    expect(blueprintSkill.content.length).toBeGreaterThan(10000);
    expect(blueprintSkill.content).toContain("Storia Studio Native Execution Adapter");
  }, 60_000);

  it("flags repetitive procedural props, solo-host monotony, and flat framing in auditProject", async () => {
    const { auditProject } = await import("../audit.js");
    const { createDemoProject, LayerSchema } = await import("@storia/schema");
    const base = createDemoProject();
    const charId = base.cast[0]!.id;
    const bg = base.scenes[0]!.layers.find((l) => l.type === "background")!;
    const makeScene = (idx: number) => ({
      ...base.scenes[0]!,
      id: `sc_${idx}`,
      name: `Scene ${idx}`,
      camera: { ...base.scenes[0]!.camera, framing: "medium" as const },
      layers: [
        bg,
        LayerSchema.parse({
          id: `chr_${idx}`,
          type: "character",
          name: "Host",
          characterId: charId,
        }),
        LayerSchema.parse({
          id: `prop_${idx}`,
          type: "sprite",
          name: "Bird Cliché",
          proceduralProp: "kurzgesagt_bird",
          widthNorm: 0.18,
        }),
      ],
    });
    const report = auditProject({
      ...base,
      scenes: [1, 2, 3, 4, 5].map(makeScene),
    });
    const codes = report.issues.map((i) => i.code);
    expect(codes).toContain("repetitive_procedural_prop");
    expect(codes).toContain("solo_host_monotony");
    expect(codes).toContain("flat_framing_variety");
  });
});
