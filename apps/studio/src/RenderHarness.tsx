import React, { useEffect, useRef } from "react";
import type { Project } from "@storia/schema";
import { StoriaRenderer } from "@storia/renderer";
import { ensureBundledFontsLoaded, ensureGoogleFontLoaded, loadLocalFontAsset } from "./lib/fonts";

interface MotionBlurOptions {
  samples: number;
  shutterAngle: number;
  fps: number;
}

type FramePixFmt = "rgba" | "yuv420p";

interface RenderApi {
  init: (
    width: number,
    height: number,
    assetBaseUrl: string,
    preferredPixFmt?: FramePixFmt,
  ) => Promise<{ ok: boolean; width: number; height: number; pixFmt: FramePixFmt }>;
  loadProject: (project: Project) => Promise<{ ok: boolean; scenes: number }>;
  connectStream: (wsUrl: string) => Promise<{ ok: boolean }>;
  closeStream: () => void;
  renderFrame: (timeSec: number, burnSubtitles?: boolean) => Promise<{ sceneId: string | null; sceneName: string | null }>;
  renderAndPostRgba: (
    timeSec: number,
    ingestUrl: string,
    burnSubtitles?: boolean,
    motionBlur?: MotionBlurOptions,
    frameIndex?: number,
  ) => Promise<{ ok: boolean; bytes: number }>;
  flushUploads: () => Promise<void>;
  capturePngDataUrl: (
    timeSec: number,
    burnSubtitles?: boolean,
  ) => Promise<{ pngDataUrl: string; width: number; height: number; sceneId: string | null; sceneName: string | null }>;
  dispose: () => void;
}

declare global {
  interface Window {
    __STORIA_RENDER__?: RenderApi;
    __STORIA_RENDER_READY__?: boolean;
  }
}

interface GpuYuvPacker {
  program: WebGLProgram;
  vao: WebGLVertexArrayObject;
  srcTex: WebGLTexture;
  dstTex: WebGLTexture;
  fbo: WebGLFramebuffer;
  uSrcLoc: WebGLUniformLocation | null;
  uSizeLoc: WebGLUniformLocation | null;
  width: number;
  height: number;
  fboWidth: number;
  fboHeight: number;
}

const YUV_VERT_SRC = `#version 300 es
void main() {
  vec2 pos = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
  gl_Position = vec4(pos, 0.0, 1.0);
}`;

// Exact BT.709 limited-range (16..235 Y, 16..240 UV) planar YUV420p packer.
// `texSubImage2D(..., UNPACK_FLIP_Y_WEBGL=false, srcCanvas)` places top-of-screen at texel row 0,
// so `py = 0..H-1` maps 1:1 to top-down scanlines for FFmpeg raw YUV420p!
const YUV_FRAG_SRC = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uSrc;
uniform ivec2 uSize;
out vec4 fragColor;

float calcY(vec3 rgb) {
  return (16.0 / 255.0) + dot(rgb, vec3(0.1825859, 0.6142306, 0.0620071));
}
float calcU(vec3 rgb) {
  return (128.0 / 255.0) + dot(rgb, vec3(-0.1006437, -0.3385720, 0.4392157));
}
float calcV(vec3 rgb) {
  return (128.0 / 255.0) + dot(rgb, vec3(0.4392157, -0.3989422, -0.0402735));
}

vec3 sampleBlock2x2(int cx, int cy, int W, int H) {
  int x0 = cx * 2;
  int x1 = min(x0 + 1, W - 1);
  int y0 = cy * 2;
  int y1 = min(y0 + 1, H - 1);
  vec3 c00 = texelFetch(uSrc, ivec2(x0, y0), 0).rgb;
  vec3 c10 = texelFetch(uSrc, ivec2(x1, y0), 0).rgb;
  vec3 c01 = texelFetch(uSrc, ivec2(x0, y1), 0).rgb;
  vec3 c11 = texelFetch(uSrc, ivec2(x1, y1), 0).rgb;
  return 0.25 * (c00 + c10 + c01 + c11);
}

void main() {
  int W = uSize.x;
  int H = uSize.y;
  int px = int(floor(gl_FragCoord.x));
  int py = int(floor(gl_FragCoord.y));

  if (py < H) {
    int x0 = px * 4;
    float y0 = calcY(texelFetch(uSrc, ivec2(x0,     py), 0).rgb);
    float y1 = calcY(texelFetch(uSrc, ivec2(x0 + 1, py), 0).rgb);
    float y2 = calcY(texelFetch(uSrc, ivec2(x0 + 2, py), 0).rgb);
    float y3 = calcY(texelFetch(uSrc, ivec2(x0 + 3, py), 0).rgb);
    fragColor = vec4(y0, y1, y2, y3);
    return;
  }

  int halfW = W / 2;
  int uRows = H / 4;
  if (py < H + uRows) {
    int baseIdx = (py - H) * W + px * 4;
    float u0 = calcU(sampleBlock2x2((baseIdx    ) % halfW, (baseIdx    ) / halfW, W, H));
    float u1 = calcU(sampleBlock2x2((baseIdx + 1) % halfW, (baseIdx + 1) / halfW, W, H));
    float u2 = calcU(sampleBlock2x2((baseIdx + 2) % halfW, (baseIdx + 2) / halfW, W, H));
    float u3 = calcU(sampleBlock2x2((baseIdx + 3) % halfW, (baseIdx + 3) / halfW, W, H));
    fragColor = vec4(u0, u1, u2, u3);
    return;
  }

  int baseIdx = (py - (H + uRows)) * W + px * 4;
  float v0 = calcV(sampleBlock2x2((baseIdx    ) % halfW, (baseIdx    ) / halfW, W, H));
  float v1 = calcV(sampleBlock2x2((baseIdx + 1) % halfW, (baseIdx + 1) / halfW, W, H));
  float v2 = calcV(sampleBlock2x2((baseIdx + 2) % halfW, (baseIdx + 2) / halfW, W, H));
  float v3 = calcV(sampleBlock2x2((baseIdx + 3) % halfW, (baseIdx + 3) / halfW, W, H));
  fragColor = vec4(v0, v1, v2, v3);
}`;

function createGpuYuvPacker(gl: WebGL2RenderingContext, width: number, height: number): GpuYuvPacker | null {
  if (width % 8 !== 0 || height % 4 !== 0) return null;
  const fboWidth = width / 4;
  const fboHeight = (height * 3) / 2;
  const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
  const maxVp = gl.getParameter(gl.MAX_VIEWPORT_DIMS) as Int32Array | number[] | null;
  const maxVpW = maxVp?.[0] ?? maxTex;
  const maxVpH = maxVp?.[1] ?? maxTex;
  if (
    fboWidth > maxTex ||
    fboHeight > maxTex ||
    width > maxTex ||
    height > maxTex ||
    fboWidth > maxVpW ||
    fboHeight > maxVpH
  ) {
    return null;
  }

  const compile = (type: number, src: string): WebGLShader | null => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const vs = compile(gl.VERTEX_SHADER, YUV_VERT_SRC);
  const fs = compile(gl.FRAGMENT_SHADER, YUV_FRAG_SRC);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }

  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const prevTex = gl.getParameter(gl.TEXTURE_BINDING_2D);
  const prevFbo = gl.getParameter(gl.FRAMEBUFFER_BINDING);

  const srcTex = gl.createTexture();
  const dstTex = gl.createTexture();
  const fbo = gl.createFramebuffer();
  const vao = gl.createVertexArray();
  if (!srcTex || !dstTex || !fbo || !vao) {
    gl.deleteProgram(program);
    return null;
  }

  gl.bindTexture(gl.TEXTURE_2D, srcTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);

  gl.bindTexture(gl.TEXTURE_2D, dstTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, fboWidth, fboHeight, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);

  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, dstTex, 0);
  const dstStatus = gl.checkFramebufferStatus(gl.FRAMEBUFFER);

  gl.bindFramebuffer(gl.FRAMEBUFFER, prevFbo);
  gl.bindTexture(gl.TEXTURE_2D, prevTex);

  if (dstStatus !== gl.FRAMEBUFFER_COMPLETE) {
    gl.deleteTexture(srcTex);
    gl.deleteTexture(dstTex);
    gl.deleteFramebuffer(fbo);
    gl.deleteVertexArray(vao);
    gl.deleteProgram(program);
    return null;
  }

  return {
    program,
    vao,
    srcTex,
    dstTex,
    fbo,
    uSrcLoc: gl.getUniformLocation(program, "uSrc"),
    uSizeLoc: gl.getUniformLocation(program, "uSize"),
    width,
    height,
    fboWidth,
    fboHeight,
  };
}

function destroyGpuYuvPacker(gl: WebGL2RenderingContext | null, packer: GpuYuvPacker | null): void {
  if (!gl || !packer) return;
  try {
    gl.deleteTexture(packer.srcTex);
    gl.deleteTexture(packer.dstTex);
    gl.deleteFramebuffer(packer.fbo);
    gl.deleteVertexArray(packer.vao);
    gl.deleteProgram(packer.program);
  } catch {
    // Ignore context already lost
  }
}

function readYuv420pDirect(
  gl: WebGL2RenderingContext,
  srcCanvas: HTMLCanvasElement,
  packer: GpuYuvPacker,
  targetYuvBuf: Uint8Array,
): void {
  // Save PixiJS WebGL2 state cleanly
  const prevFbo = gl.getParameter(gl.FRAMEBUFFER_BINDING);
  const prevProg = gl.getParameter(gl.CURRENT_PROGRAM);
  const prevVao = gl.getParameter(gl.VERTEX_ARRAY_BINDING);
  const prevActiveTex = gl.getParameter(gl.ACTIVE_TEXTURE) as number;
  const prevViewport = gl.getParameter(gl.VIEWPORT) as Int32Array;
  const prevBlend = gl.isEnabled(gl.BLEND);
  const prevScissor = gl.isEnabled(gl.SCISSOR_TEST);
  const prevDepth = gl.isEnabled(gl.DEPTH_TEST);
  const prevStencil = gl.isEnabled(gl.STENCIL_TEST);
  const prevCull = gl.isEnabled(gl.CULL_FACE);
  const prevColorMask = gl.getParameter(gl.COLOR_WRITEMASK) as boolean[];
  const prevFlipY = gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL) as boolean;
  const prevPremul = gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL) as boolean;

  gl.activeTexture(gl.TEXTURE0);
  const prevTex0 = gl.getParameter(gl.TEXTURE_BINDING_2D);
  const prevSampler0 = gl.getParameter(gl.SAMPLER_BINDING);

  if (prevBlend) gl.disable(gl.BLEND);
  if (prevScissor) gl.disable(gl.SCISSOR_TEST);
  if (prevDepth) gl.disable(gl.DEPTH_TEST);
  if (prevStencil) gl.disable(gl.STENCIL_TEST);
  if (prevCull) gl.disable(gl.CULL_FACE);
  gl.colorMask(true, true, true, true);

  // 1. GPU-to-GPU MSAA-resolved copy from rendered WebGL2 canvas -> srcTex (zero CPU readback, top-down)
  gl.bindSampler(0, null);
  gl.bindTexture(gl.TEXTURE_2D, packer.srcTex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, srcCanvas);

  // 2. Run BT.709 RGBA->YUV420p packer shader into compact FBO (~0.15ms on GPU)
  gl.bindFramebuffer(gl.FRAMEBUFFER, packer.fbo);
  gl.viewport(0, 0, packer.fboWidth, packer.fboHeight);

  gl.useProgram(packer.program);
  gl.uniform1i(packer.uSrcLoc, 0);
  gl.uniform2i(packer.uSizeLoc, packer.width, packer.height);
  gl.bindVertexArray(packer.vao);
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  // 3. Direct zero-copy readPixels of compact planar YUV420p (3.11 MB at 1080p vs 8.29 MB RGBA!)
  gl.pixelStorei(gl.PACK_ALIGNMENT, 4);
  gl.readPixels(0, 0, packer.fboWidth, packer.fboHeight, gl.RGBA, gl.UNSIGNED_BYTE, targetYuvBuf);

  // 4. Restore PixiJS WebGL2 state 100%
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, prevFlipY);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, prevPremul);
  gl.bindSampler(0, prevSampler0);
  gl.bindTexture(gl.TEXTURE_2D, prevTex0);
  gl.activeTexture(prevActiveTex);
  gl.bindVertexArray(prevVao);
  gl.useProgram(prevProg);
  gl.bindFramebuffer(gl.FRAMEBUFFER, prevFbo);
  gl.viewport(prevViewport[0]!, prevViewport[1]!, prevViewport[2]!, prevViewport[3]!);
  gl.colorMask(prevColorMask[0]!, prevColorMask[1]!, prevColorMask[2]!, prevColorMask[3]!);
  if (prevBlend) gl.enable(gl.BLEND);
  if (prevScissor) gl.enable(gl.SCISSOR_TEST);
  if (prevDepth) gl.enable(gl.DEPTH_TEST);
  if (prevStencil) gl.enable(gl.STENCIL_TEST);
  if (prevCull) gl.enable(gl.CULL_FACE);
}

/**
 * Zero-chrome headless render harness mounted at `/render`.
 * Uses the exact same `@storia/renderer` (PixiJS v8 + GLSL shaders + rigs + subtitles)
 * as the interactive 60 FPS Studio Viewport to guarantee 1:1 pixel parity on export & capture_frame.
 *
 * Performance architecture:
 *  - GPU WebGL2 BT.709 RGBA -> planar YUV420p packer + built-in Y-flip (62.5% smaller frames, zero JS flip, zero FFmpeg swscale)
 *  - Direct WebGL2 `gl.readPixels` fallback for RGBA / Motion Blur modes (zero per-frame ImageData GC)
 *  - Persistent binary WebSocket frame streaming ([uint32 LE frameIndex][raw frame bytes]) with pipelined ack flow control
 */
export const RenderHarness: React.FC = () => {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let renderer: StoriaRenderer | null = null;
    let activeProject: Project | null = null;
    let outW = 1080;
    let outH = 1920;
    let activePixFmt: FramePixFmt = "rgba";

    // Reusable direct WebGL2 readback + triple-buffered packet slots ([4-byte frameIndex][frame bytes])
    const SLOT_COUNT = 3;
    let gl2Ctx: WebGL2RenderingContext | null = null;
    let glAnyCtx: WebGL2RenderingContext | WebGLRenderingContext | null = null;
    let yuvPacker: GpuYuvPacker | null = null;
    let rawGlBuf: Uint8Array | null = null;
    let packetSlots: Uint8Array[] = [];
    let packetViews: DataView[] = [];
    let nextSlot = 0;

    // Binary WebSocket stream state (preferred fast path)
    let streamWs: WebSocket | null = null;
    let wsInFlight = 0;
    let wsError: Error | null = null;
    const wsWaiters: Array<() => void> = [];

    // Fallback HTTP upload state (when connectStream is not used)
    let inFlightHttp: Promise<void> | null = null;

    // Fallback 2D readback canvas (only used if WebGL drawingBuffer differs from target dims)
    let readbackCanvas: HTMLCanvasElement | null = null;
    let readbackCtx: CanvasRenderingContext2D | null = null;
    let accumBuf: Float32Array | null = null;

    const wakeWsWaiters = () => {
      while (wsWaiters.length > 0) {
        wsWaiters.shift()?.();
      }
    };

    const ensureBuffers = (w: number, h: number, pixFmt: FramePixFmt) => {
      const frameBytes = pixFmt === "yuv420p" ? (w * h * 3) / 2 : w * h * 4;
      const rgbaBytes = w * h * 4;
      if (pixFmt === "rgba" && (!rawGlBuf || rawGlBuf.byteLength !== rgbaBytes)) {
        rawGlBuf = new Uint8Array(rgbaBytes);
      }
      if (packetSlots.length !== SLOT_COUNT || packetSlots[0]?.byteLength !== 4 + frameBytes) {
        packetSlots = [];
        packetViews = [];
        for (let i = 0; i < SLOT_COUNT; i++) {
          const pkt = new Uint8Array(4 + frameBytes);
          packetSlots.push(pkt);
          packetViews.push(new DataView(pkt.buffer, pkt.byteOffset, 4));
        }
        nextSlot = 0;
        accumBuf = null;
      }
    };

    const ensureFallback2d = (w: number, h: number) => {
      if (!readbackCanvas) {
        readbackCanvas = document.createElement("canvas");
      }
      if (readbackCanvas.width !== w || readbackCanvas.height !== h) {
        readbackCanvas.width = w;
        readbackCanvas.height = h;
        readbackCtx = readbackCanvas.getContext("2d", { willReadFrequently: true });
      }
      return readbackCtx;
    };

    const readRgbaIntoBuffer = (srcCanvas: HTMLCanvasElement, targetRgba: Uint8Array): void => {
      const gl = glAnyCtx;
      if (gl && rawGlBuf && gl.drawingBufferWidth === outW && gl.drawingBufferHeight === outH) {
        const prevFb = gl.getParameter(gl.FRAMEBUFFER_BINDING);
        if (prevFb !== null) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        }
        gl.pixelStorei(gl.PACK_ALIGNMENT, 4);
        gl.readPixels(0, 0, outW, outH, gl.RGBA, gl.UNSIGNED_BYTE, rawGlBuf);
        if (prevFb !== null) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, prevFb);
        }

        const rowBytes = outW * 4;
        for (let y = 0; y < outH; y++) {
          const srcOffset = (outH - 1 - y) * rowBytes;
          targetRgba.set(rawGlBuf.subarray(srcOffset, srcOffset + rowBytes), y * rowBytes);
        }
        return;
      }

      const ctx = ensureFallback2d(outW, outH);
      if (!ctx) {
        throw new Error("Canvas readback context unavailable");
      }
      ctx.clearRect(0, 0, outW, outH);
      ctx.drawImage(srcCanvas, 0, 0, outW, outH);
      targetRgba.set(ctx.getImageData(0, 0, outW, outH).data);
    };

    const postBufferHttp = async (ingestUrl: string, bytes: Uint8Array): Promise<void> => {
      const res = await fetch(ingestUrl, {
        method: "POST",
        headers: { "Content-Type": "application/octet-stream" },
        body: bytes as unknown as BodyInit,
      });
      if (!res.ok) {
        const msg = await res.text().catch(() => res.statusText);
        throw new Error(`Frame ingest HTTP ${res.status}: ${msg}`);
      }
    };

    const closeStreamInternal = () => {
      if (streamWs) {
        try {
          streamWs.close();
        } catch {
          // Ignore
        }
        streamWs = null;
      }
      wsInFlight = 0;
      wsError = null;
      inFlightHttp = null;
      wakeWsWaiters();
    };

    const api: RenderApi = {
      async init(width, height, assetBaseUrl, preferredPixFmt = "rgba") {
        outW = Math.max(2, Math.round(width));
        outH = Math.max(2, Math.round(height));
        closeStreamInternal();
        if (inFlightHttp) {
          await inFlightHttp.catch(() => {});
          inFlightHttp = null;
        }
        destroyGpuYuvPacker(gl2Ctx, yuvPacker);
        yuvPacker = null;
        if (renderer) {
          renderer.destroy();
          renderer = null;
        }
        gl2Ctx = null;
        glAnyCtx = null;
        const host = hostRef.current;
        if (!host) throw new Error("Render host container not mounted");
        host.style.width = `${outW}px`;
        host.style.height = `${outH}px`;

        renderer = new StoriaRenderer();
        await renderer.init(host, {
          width: outW,
          height: outH,
          preserveDrawingBuffer: true,
          preference: "webgl",
          assetBaseUrl,
        });
        if (renderer.canvas) {
          gl2Ctx = renderer.canvas.getContext("webgl2");
          glAnyCtx = gl2Ctx ?? renderer.canvas.getContext("webgl");
        }

        activePixFmt = "rgba";
        if (
          preferredPixFmt === "yuv420p" &&
          gl2Ctx &&
          gl2Ctx.drawingBufferWidth === outW &&
          gl2Ctx.drawingBufferHeight === outH
        ) {
          const packer = createGpuYuvPacker(gl2Ctx, outW, outH);
          if (packer) {
            yuvPacker = packer;
            activePixFmt = "yuv420p";
          }
        }

        ensureBuffers(outW, outH, activePixFmt);
        return { ok: true, width: outW, height: outH, pixFmt: activePixFmt };
      },

      async loadProject(project) {
        activeProject = project;
        if (project.subtitles.style.fontSource === "google") {
          ensureGoogleFontLoaded(project.subtitles.style.fontFamily);
        }
        const localLoads: Promise<void>[] = [ensureBundledFontsLoaded()];
        for (const a of project.assets) {
          if (a.kind === "font") {
            localLoads.push(loadLocalFontAsset(a.name, a.src));
          }
        }
        await Promise.all(localLoads);
        if (document.fonts?.ready) {
          await document.fonts.ready;
        }
        return { ok: true, scenes: project.scenes.length };
      },

      async connectStream(wsUrl) {
        closeStreamInternal();
        await new Promise<void>((resolve, reject) => {
          const ws = new WebSocket(wsUrl);
          ws.binaryType = "arraybuffer";
          let settled = false;
          ws.onopen = () => {
            settled = true;
            streamWs = ws;
            wsInFlight = 0;
            wsError = null;
            resolve();
          };
          ws.onerror = () => {
            const err = new Error(`Frame WebSocket error (${wsUrl})`);
            if (!settled) {
              settled = true;
              reject(err);
            } else {
              wsError = err;
              wakeWsWaiters();
            }
          };
          ws.onclose = (ev) => {
            if (streamWs === ws) {
              if (wsInFlight > 0 && !wsError && ev.code !== 1000) {
                wsError = new Error(`Frame WebSocket closed unexpectedly (${ev.code}: ${ev.reason || "closed"})`);
              }
              streamWs = null;
              wakeWsWaiters();
            }
          };
          ws.onmessage = (ev) => {
            if (typeof ev.data === "string") {
              try {
                const parsed = JSON.parse(ev.data) as { error?: string };
                if (parsed.error) {
                  wsError = new Error(parsed.error);
                  wakeWsWaiters();
                  return;
                }
              } catch {
                // Ignore non-JSON text
              }
            }
            wsInFlight = Math.max(0, wsInFlight - 1);
            wakeWsWaiters();
          };
        });
        return { ok: true };
      },

      closeStream() {
        closeStreamInternal();
      },

      async renderFrame(timeSec, burnSubtitles = true) {
        if (!renderer || !activeProject) {
          throw new Error("Renderer or project not initialized");
        }
        await renderer.ready(activeProject, timeSec);
        const evaluated = renderer.renderAt(
          activeProject,
          timeSec,
          { width: outW, height: outH },
          { burnSubtitles },
        );
        return {
          sceneId: evaluated?.scene.id ?? null,
          sceneName: evaluated?.scene.name ?? null,
        };
      },

      async renderAndPostRgba(timeSec, ingestUrl, burnSubtitles = true, motionBlur, frameIndex) {
        if (!renderer || !activeProject) {
          throw new Error("Renderer or project not initialized");
        }
        const srcCanvas = renderer.canvas;
        if (!srcCanvas) {
          throw new Error("Renderer canvas unavailable");
        }
        ensureBuffers(outW, outH, activePixFmt);

        const useWs = Boolean(streamWs && streamWs.readyState === WebSocket.OPEN && frameIndex !== undefined);

        if (useWs) {
          while (wsInFlight >= SLOT_COUNT - 1 && !wsError && streamWs?.readyState === WebSocket.OPEN) {
            await new Promise<void>((r) => wsWaiters.push(r));
          }
          if (wsError) throw wsError;
        }

        const slot = nextSlot;
        nextSlot = (nextSlot + 1) % SLOT_COUNT;
        const packet = packetSlots[slot]!;
        const frameView = packet.subarray(4);

        const samples = Math.max(1, Math.min(16, Math.round(motionBlur?.samples ?? 1)));
        const shutterAngle = Math.max(0, Math.min(360, motionBlur?.shutterAngle ?? 180));
        const fps = Math.max(1, motionBlur?.fps ?? 30);

        if (activePixFmt === "yuv420p" && gl2Ctx && yuvPacker && samples <= 1) {
          await renderer.ready(activeProject, timeSec);
          renderer.renderAt(
            activeProject,
            timeSec,
            { width: outW, height: outH },
            { burnSubtitles },
          );
          readYuv420pDirect(gl2Ctx, srcCanvas, yuvPacker, frameView);
        } else if (samples > 1 && shutterAngle > 0) {
          const totalChannels = outW * outH * 4;
          if (!accumBuf || accumBuf.length !== totalChannels) {
            accumBuf = new Float32Array(totalChannels);
          } else {
            accumBuf.fill(0);
          }

          const shutterDurationSec = (shutterAngle / 360) / fps;
          for (let s = 0; s < samples; s++) {
            const frac = samples > 1 ? s / (samples - 1) : 1;
            const sampleTime = Math.max(0, timeSec - shutterDurationSec * (1 - frac));
            await renderer.ready(activeProject, sampleTime);
            renderer.renderAt(
              activeProject,
              sampleTime,
              { width: outW, height: outH },
              { burnSubtitles },
            );
            readRgbaIntoBuffer(srcCanvas, frameView);
            for (let p = 0; p < totalChannels; p++) {
              accumBuf[p]! += frameView[p]!;
            }
          }

          const invN = 1 / samples;
          for (let p = 0; p < totalChannels; p++) {
            frameView[p] = Math.round(accumBuf[p]! * invN);
          }
        } else {
          await renderer.ready(activeProject, timeSec);
          renderer.renderAt(
            activeProject,
            timeSec,
            { width: outW, height: outH },
            { burnSubtitles },
          );
          readRgbaIntoBuffer(srcCanvas, frameView);
        }

        if (useWs && streamWs && streamWs.readyState === WebSocket.OPEN && frameIndex !== undefined) {
          packetViews[slot]!.setUint32(0, frameIndex, true);
          wsInFlight += 1;
          streamWs.send(packet);
          return { ok: true, bytes: frameView.byteLength };
        }

        if (inFlightHttp) {
          const prev = inFlightHttp;
          inFlightHttp = null;
          await prev;
        }
        const uploadPromise = postBufferHttp(ingestUrl, frameView);
        uploadPromise.catch(() => {});
        inFlightHttp = uploadPromise;

        return { ok: true, bytes: frameView.byteLength };
      },

      async flushUploads() {
        while (wsInFlight > 0 && !wsError && streamWs?.readyState === WebSocket.OPEN) {
          await new Promise<void>((r) => wsWaiters.push(r));
        }
        if (wsError) {
          const err = wsError;
          wsError = null;
          throw err;
        }
        if (inFlightHttp) {
          const prev = inFlightHttp;
          inFlightHttp = null;
          await prev;
        }
      },

      async capturePngDataUrl(timeSec, burnSubtitles = true) {
        if (!renderer || !activeProject) {
          throw new Error("Renderer or project not initialized");
        }
        await renderer.ready(activeProject, timeSec);
        const evaluated = renderer.renderAt(
          activeProject,
          timeSec,
          { width: outW, height: outH },
          { burnSubtitles },
        );
        const pngDataUrl = renderer.capturePngDataUrl();
        if (!pngDataUrl) throw new Error("Failed to capture PNG from canvas");
        return {
          pngDataUrl,
          width: outW,
          height: outH,
          sceneId: evaluated?.scene.id ?? null,
          sceneName: evaluated?.scene.name ?? null,
        };
      },

      dispose() {
        closeStreamInternal();
        destroyGpuYuvPacker(gl2Ctx, yuvPacker);
        yuvPacker = null;
        gl2Ctx = null;
        glAnyCtx = null;
        renderer?.destroy();
        renderer = null;
      },
    };

    window.__STORIA_RENDER__ = api;
    window.__STORIA_RENDER_READY__ = true;

    return () => {
      window.__STORIA_RENDER_READY__ = false;
      delete window.__STORIA_RENDER__;
      closeStreamInternal();
      destroyGpuYuvPacker(gl2Ctx, yuvPacker);
      yuvPacker = null;
      gl2Ctx = null;
      glAnyCtx = null;
      renderer?.destroy();
      renderer = null;
    };
  }, []);

  return (
    <div
      style={{
        margin: 0,
        padding: 0,
        background: "#000000",
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
      }}
    >
      <div ref={hostRef} />
    </div>
  );
};
