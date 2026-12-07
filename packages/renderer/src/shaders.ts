import { Filter, GlProgram, UniformGroup } from "pixi.js";
import type { PostProcessing } from "@storia/schema";
import { clamp, hexToRgbNorm } from "./color.js";
import type { StyleShaderProfile } from "./styleEngine.js";
import type { EvaluatedEffectClip } from "./types.js";

// IMPORTANT: Declare `precision highp float;` in BOTH vertex and fragment shaders so
// shared uniforms (`uInputSize`, `uOutputFrame`) always match precision in WebGL2.
const DEFAULT_FILTER_VERT = `precision highp float;

in vec2 aPosition;
out vec2 vTextureCoord;

uniform vec4 uInputSize;
uniform vec4 uOutputFrame;
uniform vec4 uOutputTexture;

vec4 filterVertexPosition( void )
{
    vec2 position = aPosition * uOutputFrame.zw + uOutputFrame.xy;
    position.x = position.x * (2.0 / uOutputTexture.x) - 1.0;
    position.y = position.y * (2.0 * uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;
    return vec4(position, 0.0, 1.0);
}

vec2 filterTextureCoord( void )
{
    return aPosition * (uOutputFrame.zw * uInputSize.zw);
}

void main(void)
{
    gl_Position = filterVertexPosition();
    vTextureCoord = filterTextureCoord();
}
`;

const POSTFX_FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform vec4 uInputSize;
uniform vec4 uOutputFrame;

uniform float uTime;
uniform float uFrame;
uniform float uPixelateOn;
uniform float uVirtualHeight;
uniform float uColorLevels;
uniform float uDitherStrength;
uniform float uScanlines;
uniform float uNtscBleed;
uniform float uHalationStrength;
uniform float uHalationThreshold;
uniform vec3  uHalationTint;
uniform float uChromaPx;
uniform float uGrainStrength;
uniform float uVignetteStrength;
uniform float uVignetteSoftness;
uniform float uNoirStrength;
uniform float uSepiaStrength;
uniform float uNeonStrength;
uniform float uGlitchStrength;
uniform float uBlurPx;
uniform float uFlashStrength;
uniform vec3  uFlashColor;
uniform float uBoilStrength;
uniform float uLetterbox;
uniform float uPaperStrength;
uniform float uCelContrast;
uniform float uDofStrength;
uniform float uDofFocusY;
uniform float uFilmicStrength;
uniform float uAnamorphicStrength;
uniform float uInkEdgeStrength;
uniform float uHalftoneStrength;
uniform float uMotionBlurX;
uniform float uMotionBlurY;

vec3 acesFilmic(vec3 x) {
    float a = 2.51;
    float b = 0.03;
    float c = 2.43;
    float d = 0.59;
    float e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}

// 4x4 Bayer ordered dithering matrix (classic PSX / pixel-art hardware look)
float bayer4(vec2 px) {
    int x = int(mod(floor(px.x), 4.0));
    int y = int(mod(floor(px.y), 4.0));
    int idx = y * 4 + x;
    if (idx == 0)  return 0.0  / 16.0;
    if (idx == 1)  return 8.0  / 16.0;
    if (idx == 2)  return 2.0  / 16.0;
    if (idx == 3)  return 10.0 / 16.0;
    if (idx == 4)  return 12.0 / 16.0;
    if (idx == 5)  return 4.0  / 16.0;
    if (idx == 6)  return 14.0 / 16.0;
    if (idx == 7)  return 6.0  / 16.0;
    if (idx == 8)  return 3.0  / 16.0;
    if (idx == 9)  return 11.0 / 16.0;
    if (idx == 10) return 1.0  / 16.0;
    if (idx == 11) return 9.0  / 16.0;
    if (idx == 12) return 15.0 / 16.0;
    if (idx == 13) return 7.0  / 16.0;
    if (idx == 14) return 13.0 / 16.0;
    return 5.0 / 16.0;
}

void main(void) {
    vec2 outPx = max(uOutputFrame.zw, vec2(1.0));
    vec2 uvMax = max(uOutputFrame.zw * uInputSize.zw, vec2(0.0001));
    vec2 normUv = clamp(vTextureCoord / uvMax, 0.0, 1.0);

    // 0. Hand-drawn animation boil effect (stepped UV micro-wobble)
    if (uBoilStrength > 0.005) {
        float stepT = floor(uTime * 12.0);
        vec2 wobble = vec2(
            sin(normUv.y * 42.0 + stepT * 3.1),
            cos(normUv.x * 38.0 + stepT * 2.7)
        ) * uBoilStrength * 0.0022;
        normUv = clamp(normUv + wobble, 0.0, 1.0);
    }

    // 0b. VHS / Glitch horizontal slice displacement
    if (uGlitchStrength > 0.01) {
        float sliceY = floor(normUv.y * 28.0);
        float rnd = hash12(vec2(sliceY, floor(uTime * 18.0)));
        if (rnd > 0.72) {
            float shift = (rnd - 0.85) * 0.14 * uGlitchStrength;
            normUv.x = fract(normUv.x + shift);
        }
    }

    vec2 sampleNorm = normUv;
    vec2 pixelGridPx = normUv * outPx;

    // 1. Optional PSX / Pixel-Art virtual resolution grid snap (crisp nearest blocks)
    if (uPixelateOn > 0.5 && uVirtualHeight > 16.0) {
        float aspect = outPx.x / outPx.y;
        vec2 grid = vec2(max(16.0, floor(uVirtualHeight * aspect + 0.5)), uVirtualHeight);
        pixelGridPx = floor(normUv * grid);
        sampleNorm = (pixelGridPx + 0.5) / grid;
    }

    vec2 uv = sampleNorm * uvMax;
    vec4 col = texture(uTexture, uv);

    // 1b. Optional Dreamy Blur + Tilt-Shift Optical Bokeh Depth-of-Field
    float dofDist = abs(normUv.y - uDofFocusY);
    float dofRadius = uDofStrength > 0.01 ? smoothstep(0.15, 0.46, dofDist) * uDofStrength * 7.5 : 0.0;
    float totalBlurPx = max(uBlurPx, dofRadius);
    if (totalBlurPx > 0.25) {
        vec2 off = uInputSize.zw * totalBlurPx;
        vec4 b = col * 0.20;
        b += texture(uTexture, clamp(uv + vec2( off.x,  0.0), vec2(0.0), uvMax)) * 0.11;
        b += texture(uTexture, clamp(uv + vec2(-off.x,  0.0), vec2(0.0), uvMax)) * 0.11;
        b += texture(uTexture, clamp(uv + vec2( 0.0,  off.y), vec2(0.0), uvMax)) * 0.11;
        b += texture(uTexture, clamp(uv + vec2( 0.0, -off.y), vec2(0.0), uvMax)) * 0.11;
        b += texture(uTexture, clamp(uv + vec2( off.x,  off.y) * 0.72, vec2(0.0), uvMax)) * 0.09;
        b += texture(uTexture, clamp(uv + vec2(-off.x,  off.y) * 0.72, vec2(0.0), uvMax)) * 0.09;
        b += texture(uTexture, clamp(uv + vec2( off.x, -off.y) * 0.72, vec2(0.0), uvMax)) * 0.09;
        b += texture(uTexture, clamp(uv + vec2(-off.x, -off.y) * 0.72, vec2(0.0), uvMax)) * 0.09;
        col = b;
    }

    // 1c. Directional Camera Motion Blur (whip-pans, 3D dolly pushes, fast transitions)
    float mbLen = abs(uMotionBlurX) + abs(uMotionBlurY);
    if (mbLen > 0.35) {
        vec2 mbVec = vec2(uMotionBlurX, uMotionBlurY) * uInputSize.zw;
        vec4 mbAcc = col * 0.32;
        mbAcc += texture(uTexture, clamp(uv + mbVec * 0.35, vec2(0.0), uvMax)) * 0.20;
        mbAcc += texture(uTexture, clamp(uv - mbVec * 0.35, vec2(0.0), uvMax)) * 0.20;
        mbAcc += texture(uTexture, clamp(uv + mbVec * 0.85, vec2(0.0), uvMax)) * 0.14;
        mbAcc += texture(uTexture, clamp(uv - mbVec * 0.85, vec2(0.0), uvMax)) * 0.14;
        col = mbAcc;
    }

    // 2. Chromatic aberration + NTSC horizontal chroma bleed + Glitch RGB split
    float totalShiftPx = uChromaPx + uNtscBleed * 2.5 + uGlitchStrength * 9.0;
    if (totalShiftPx > 0.05) {
        vec2 shiftUv = vec2(totalShiftPx * uInputSize.z, 0.0);
        float rS = texture(uTexture, clamp(uv + shiftUv, vec2(0.0), uvMax)).r;
        float bS = texture(uTexture, clamp(uv - shiftUv, vec2(0.0), uvMax)).b;
        float mixAmt = clamp(uChromaPx / 8.0 + uNtscBleed * 0.45 + uGlitchStrength * 0.55, 0.0, 0.9);
        col.r = mix(col.r, rS, mixAmt);
        col.b = mix(col.b, bS, mixAmt);
    }

    // 3. Soft warm Halation bloom around bright highlights
    if (uHalationStrength > 0.01) {
        vec2 texel = uInputSize.zw * 5.0;
        vec3 acc = vec3(0.0);
        acc += texture(uTexture, clamp(uv + vec2( texel.x,  0.0), vec2(0.0), uvMax)).rgb;
        acc += texture(uTexture, clamp(uv + vec2(-texel.x,  0.0), vec2(0.0), uvMax)).rgb;
        acc += texture(uTexture, clamp(uv + vec2( 0.0,  texel.y), vec2(0.0), uvMax)).rgb;
        acc += texture(uTexture, clamp(uv + vec2( 0.0, -texel.y), vec2(0.0), uvMax)).rgb;
        acc += texture(uTexture, clamp(uv + vec2( texel.x,  texel.y) * 1.4, vec2(0.0), uvMax)).rgb;
        acc += texture(uTexture, clamp(uv + vec2(-texel.x, -texel.y) * 1.4, vec2(0.0), uvMax)).rgb;
        acc /= 6.0;
        float lum = dot(acc, vec3(0.299, 0.587, 0.114));
        float hi = max(0.0, lum - uHalationThreshold) / max(0.05, 1.0 - uHalationThreshold);
        col.rgb += acc * uHalationTint * hi * uHalationStrength * 0.85;
    }

    // 3b. Horizontal Anamorphic Cinema Streak Bloom
    if (uAnamorphicStrength > 0.01) {
        float hx = uInputSize.z;
        vec3 streak = vec3(0.0);
        vec3 s1 = texture(uTexture, clamp(uv + vec2( hx * 10.0, 0.0), vec2(0.0), uvMax)).rgb;
        vec3 s2 = texture(uTexture, clamp(uv + vec2(-hx * 10.0, 0.0), vec2(0.0), uvMax)).rgb;
        vec3 s3 = texture(uTexture, clamp(uv + vec2( hx * 24.0, 0.0), vec2(0.0), uvMax)).rgb;
        vec3 s4 = texture(uTexture, clamp(uv + vec2(-hx * 24.0, 0.0), vec2(0.0), uvMax)).rgb;
        vec3 s5 = texture(uTexture, clamp(uv + vec2( hx * 42.0, 0.0), vec2(0.0), uvMax)).rgb;
        vec3 s6 = texture(uTexture, clamp(uv + vec2(-hx * 42.0, 0.0), vec2(0.0), uvMax)).rgb;
        streak += max(vec3(0.0), s1 - 0.64) * 0.30;
        streak += max(vec3(0.0), s2 - 0.64) * 0.30;
        streak += max(vec3(0.0), s3 - 0.68) * 0.22;
        streak += max(vec3(0.0), s4 - 0.68) * 0.22;
        streak += max(vec3(0.0), s5 - 0.72) * 0.14;
        streak += max(vec3(0.0), s6 - 0.72) * 0.14;
        col.rgb += streak * uHalationTint * uAnamorphicStrength * 1.15;
    }

    // 3c. Optional ACES Filmic Tone Mapping + Teal/Orange Cinema Split-Toning
    if (uFilmicStrength > 0.01) {
        vec3 pre = col.rgb * 1.12;
        vec3 mapped = acesFilmic(pre);
        float lumF = dot(mapped, vec3(0.299, 0.587, 0.114));
        vec3 shadowTint = vec3(0.02, 0.08, 0.12) * (1.0 - smoothstep(0.0, 0.52, lumF));
        vec3 highTint   = vec3(0.09, 0.05, 0.0)  * smoothstep(0.45, 0.95, lumF);
        vec3 graded = clamp(mapped + shadowTint + highTint, 0.0, 1.0);
        col.rgb = mix(col.rgb, graded, clamp(uFilmicStrength * 0.72, 0.0, 0.88));
    }

    // 3d. Subtle GPU Sobel Ink Edge Accent + Spider-Verse Shadow Ben-Day Halftone
    if (uInkEdgeStrength > 0.01) {
        vec2 t1 = uInputSize.zw * 1.25;
        float lL = dot(texture(uTexture, clamp(uv + vec2(-t1.x, 0.0), vec2(0.0), uvMax)).rgb, vec3(0.3, 0.59, 0.11));
        float lR = dot(texture(uTexture, clamp(uv + vec2( t1.x, 0.0), vec2(0.0), uvMax)).rgb, vec3(0.3, 0.59, 0.11));
        float lU = dot(texture(uTexture, clamp(uv + vec2(0.0, -t1.y), vec2(0.0), uvMax)).rgb, vec3(0.3, 0.59, 0.11));
        float lD = dot(texture(uTexture, clamp(uv + vec2(0.0,  t1.y), vec2(0.0), uvMax)).rgb, vec3(0.3, 0.59, 0.11));
        float edge = smoothstep(0.14, 0.42, abs(lR - lL) + abs(lD - lU));
        col.rgb *= 1.0 - edge * uInkEdgeStrength * 0.48;
    }
    if (uHalftoneStrength > 0.01) {
        float lumH = dot(col.rgb, vec3(0.299, 0.587, 0.114));
        float shadowMask = 1.0 - smoothstep(0.08, 0.42, lumH);
        if (shadowMask > 0.02) {
            vec2 pxPos = normUv * outPx;
            // 45-degree rotated Ben-Day dot grid
            vec2 rot = vec2(pxPos.x + pxPos.y, pxPos.y - pxPos.x) * 0.14;
            vec2 cell = fract(rot) - 0.5;
            float dotDist = length(cell);
            float dotRad = 0.24 + shadowMask * 0.18;
            float dotMask = 1.0 - smoothstep(dotRad - 0.06, dotRad + 0.06, dotDist);
            col.rgb *= 1.0 - dotMask * shadowMask * uHalftoneStrength * 0.34;
        }
    }

    // 4. Aesthetic Color Grades (Noir / Sepia / Cyberpunk Neon)
    if (uNoirStrength > 0.01) {
        float g = dot(col.rgb, vec3(0.299, 0.587, 0.114));
        vec3 noir = vec3(clamp((g - 0.5) * 1.24 + 0.5, 0.0, 1.0));
        col.rgb = mix(col.rgb, noir, clamp(uNoirStrength, 0.0, 1.0));
    }
    if (uSepiaStrength > 0.01) {
        vec3 sep = vec3(
            dot(col.rgb, vec3(0.393, 0.769, 0.189)),
            dot(col.rgb, vec3(0.349, 0.686, 0.168)),
            dot(col.rgb, vec3(0.272, 0.534, 0.131))
        );
        col.rgb = mix(col.rgb, clamp(sep, 0.0, 1.0), clamp(uSepiaStrength, 0.0, 1.0));
    }
    if (uNeonStrength > 0.01) {
        vec3 cBoost = clamp((col.rgb - 0.45) * (1.0 + uNeonStrength * 0.55) + 0.45, 0.0, 1.0);
        cBoost.r += uNeonStrength * 0.08 * cBoost.r;
        cBoost.b += uNeonStrength * 0.14 * (1.0 - cBoost.g * 0.4);
        col.rgb = mix(col.rgb, clamp(cBoost, 0.0, 1.0), clamp(uNeonStrength, 0.0, 1.0));
    }

    // 4b. Stylized cel-shading contrast & vibrance boost (3D Clay / Kurzgesagt / Anime Cel)
    if (uCelContrast > 0.005) {
        float lum = dot(col.rgb, vec3(0.299, 0.587, 0.114));
        vec3 sat = mix(vec3(lum), col.rgb, 1.0 + uCelContrast * 0.45);
        vec3 ctr = clamp((sat - 0.5) * (1.0 + uCelContrast * 0.34) + 0.5, 0.0, 1.0);
        col.rgb = mix(col.rgb, ctr, clamp(uCelContrast * 1.4, 0.0, 0.85));
    }

    // 5. Ordered Bayer dithering & color quantization (PSX 15-bit / Pixel Art palette feel)
    if (uColorLevels > 1.5 && uColorLevels < 250.0) {
        float b = bayer4(pixelGridPx) - 0.5;
        vec3 dithered = col.rgb + (b / uColorLevels) * uDitherStrength;
        col.rgb = floor(clamp(dithered, 0.0, 1.0) * uColorLevels + 0.5) / uColorLevels;
    }

    // 6. Subtle CRT scanlines (PSX / CRT mode)
    if (uScanlines > 0.005) {
        float sl = 0.5 + 0.5 * sin(normUv.y * max(uVirtualHeight, 240.0) * 3.14159265);
        col.rgb *= 1.0 - uScanlines * 0.34 * (1.0 - sl);
    }

    // 7. Animated stepped film/paper grain + tactile craft-paper fiber weave
    if (uGrainStrength > 0.005) {
        float n = hash12(floor(normUv * outPx * 0.5) + vec2(uFrame * 17.3, uFrame * 9.7)) - 0.5;
        col.rgb += n * uGrainStrength * 0.45;
    }
    if (uPaperStrength > 0.005) {
        vec2 pPx = floor(normUv * outPx * 0.5);
        float fiberA = hash12(pPx * vec2(1.0, 0.35)) - 0.5;
        float fiberB = hash12(pPx * vec2(0.35, 1.0) + vec2(19.1, 7.3)) - 0.5;
        float weave = (fiberA + fiberB) * 0.5;
        col.rgb += vec3(weave * 0.14, weave * 0.125, weave * 0.105) * uPaperStrength;
    }

    // 8. Impact Flash overlay
    if (uFlashStrength > 0.005) {
        col.rgb = mix(col.rgb, uFlashColor, clamp(uFlashStrength, 0.0, 0.95));
    }

    // 9. Cinematic vignette
    if (uVignetteStrength > 0.005) {
        vec2 d = (normUv - 0.5);
        float dist = length(d) * 1.41421356;
        float vig = smoothstep(1.0 - uVignetteSoftness * 0.65, 1.05, dist);
        col.rgb *= 1.0 - vig * clamp(uVignetteStrength, 0.0, 1.0);
    }

    // 10. Optional cinematic Letterbox bars
    if (uLetterbox > 0.005) {
        float barH = uLetterbox * 0.12;
        if (normUv.y < barH || normUv.y > 1.0 - barH) {
            col.rgb = vec3(0.02, 0.02, 0.03);
        }
    }

    finalColor = vec4(clamp(col.rgb, 0.0, 1.0), col.a);
}
`;

export interface PostFxShaderUniforms {
  pixelateOn: number;
  virtualHeight: number;
  colorLevels: number;
  ditherStrength: number;
  scanlines: number;
  ntscBleed: number;
  halationStrength: number;
  halationThreshold: number;
  halationTint: [number, number, number];
  chromaPx: number;
  grainStrength: number;
  vignetteStrength: number;
  vignetteSoftness: number;
  noirStrength: number;
  sepiaStrength: number;
  neonStrength: number;
  glitchStrength: number;
  blurPx: number;
  flashStrength: number;
  flashColor: [number, number, number];
  boilStrength: number;
  letterbox: number;
  paperStrength: number;
  celContrast: number;
  dofStrength: number;
  dofFocusY: number;
  filmicStrength: number;
  anamorphicStrength: number;
  inkEdgeStrength: number;
  halftoneStrength: number;
  motionBlurX: number;
  motionBlurY: number;
}

export interface ShaderPresetPlugin {
  id: string;
  label: string;
  description: string;
  apply: (pp: PostProcessing) => Partial<PostFxShaderUniforms>;
}

/**
 * Modular shader plugin registry (OpenCut/OpenReel-inspired):
 * easy to extend with new retro/editorial looks without touching the core renderer.
 */
export const SHADER_PRESET_PLUGINS: Record<string, ShaderPresetPlugin> = {
  clean: {
    id: "clean",
    label: "Clean 2D",
    description: "Sharp vector/2D mastering with optional vignette & halation.",
    apply: () => ({ pixelateOn: 0, colorLevels: 255, scanlines: 0, ntscBleed: 0, noirStrength: 0 }),
  },
  psx: {
    id: "psx",
    label: "PSX 1998",
    description: "240p virtual grid, 5-bit Bayer dithering, NTSC chroma bleed & subtle scanlines.",
    apply: (pp) => ({
      pixelateOn: 1,
      virtualHeight: pp.psx.internalHeight || 240,
      colorLevels: Math.pow(2, Math.max(3, Math.min(8, pp.psx.colorBits || 5))) - 1,
      ditherStrength: pp.psx.ditherStrength,
      scanlines: pp.psx.scanlines,
      ntscBleed: pp.psx.ntscBleed,
    }),
  },
  pixel_art: {
    id: "pixel_art",
    label: "Pixel Art",
    description: "Crisp nearest-neighbor virtual pixel grid with controlled color quantization.",
    apply: (pp) => ({
      pixelateOn: 1,
      virtualHeight: pp.pixelArt.pixelHeight || 270,
      colorLevels: Math.max(6, Math.min(64, Math.round(Math.cbrt(pp.pixelArt.paletteSize || 32) * 3))),
      ditherStrength: 0.25,
      scanlines: 0,
      ntscBleed: 0,
    }),
  },
  cinematic: {
    id: "cinematic",
    label: "Cinematic Film",
    description: "Warm highlight halation, fine grain, subtle chromatic aberration & vignette.",
    apply: () => ({
      pixelateOn: 0,
      halationStrength: 0.42,
      halationThreshold: 0.68,
      grainStrength: 0.11,
      vignetteStrength: 0.34,
      chromaPx: 1.4,
    }),
  },
  noir: {
    id: "noir",
    label: "Noir Graphic",
    description: "High-contrast monochrome film grain and strong vignette.",
    apply: () => ({
      pixelateOn: 0,
      noirStrength: 0.92,
      grainStrength: 0.16,
      vignetteStrength: 0.48,
    }),
  },
};

export function resolvePostFxUniforms(
  pp: PostProcessing,
  chromaticBurst = 0,
  activeEffects: readonly EvaluatedEffectClip[] = [],
  extra?: {
    pixelateProgress?: number;
    glitchProgress?: number;
    blurPx?: number;
    flash?: number;
    flashColor?: string;
    styleShader?: StyleShaderProfile;
    dofStrength?: number;
    dofFocusY?: number;
    motionBlurX?: number;
    motionBlurY?: number;
    anamorphicBoost?: number;
  },
): PostFxShaderUniforms {
  const base: PostFxShaderUniforms = {
    pixelateOn: 0,
    virtualHeight: 240,
    colorLevels: 255,
    ditherStrength: 0,
    scanlines: 0,
    ntscBleed: 0,
    halationStrength: pp.halation.enabled ? pp.halation.strength : 0,
    halationThreshold: pp.halation.threshold,
    halationTint: hexToRgbNorm(pp.halation.tint, [1, 0.5, 0.35]),
    chromaPx:
      (pp.chromaticAberration.enabled ? pp.chromaticAberration.strength * pp.chromaticAberration.maxPixels : 0) +
      chromaticBurst * 9,
    grainStrength: pp.filmGrain.enabled ? pp.filmGrain.strength : 0,
    vignetteStrength: pp.vignette.enabled ? pp.vignette.strength : 0,
    vignetteSoftness: pp.vignette.softness,
    noirStrength: 0,
    sepiaStrength: 0,
    neonStrength: 0,
    glitchStrength: extra?.glitchProgress ?? 0,
    blurPx: extra?.blurPx ?? 0,
    flashStrength: extra?.flash ?? 0,
    flashColor: hexToRgbNorm(extra?.flashColor, [1, 1, 1]),
    boilStrength: 0,
    letterbox: 0,
    paperStrength: 0,
    celContrast: 0,
    dofStrength: extra?.dofStrength ?? 0,
    dofFocusY: extra?.dofFocusY ?? 0.6,
    filmicStrength: 0,
    anamorphicStrength: extra?.anamorphicBoost ?? 0,
    inkEdgeStrength: 0,
    halftoneStrength: 0,
    motionBlurX: extra?.motionBlurX ?? 0,
    motionBlurY: extra?.motionBlurY ?? 0,
  };

  const plugin = SHADER_PRESET_PLUGINS[pp.preset];
  if (plugin) {
    Object.assign(base, plugin.apply(pp));
  }

  // Merge Animation Style shader profile so every style transforms the entire rendered frame
  const st = extra?.styleShader;
  if (st) {
    if (st.pixelateOn && st.pixelateOn > 0.5) {
      base.pixelateOn = 1;
      if (st.virtualHeight) base.virtualHeight = st.virtualHeight;
    }
    if (st.colorLevels !== undefined) base.colorLevels = Math.min(base.colorLevels, st.colorLevels);
    if (st.ditherStrength !== undefined) base.ditherStrength = Math.max(base.ditherStrength, st.ditherStrength);
    if (st.scanlines !== undefined) base.scanlines = Math.max(base.scanlines, st.scanlines);
    if (st.ntscBleed !== undefined) base.ntscBleed = Math.max(base.ntscBleed, st.ntscBleed);
    if (st.boilStrength !== undefined) base.boilStrength = Math.max(base.boilStrength, st.boilStrength);
    if (st.paperStrength !== undefined) base.paperStrength = Math.max(base.paperStrength, st.paperStrength);
    if (st.celContrast !== undefined) base.celContrast = Math.max(base.celContrast, st.celContrast);
    if (st.halationStrength !== undefined) {
      base.halationStrength = Math.max(base.halationStrength, st.halationStrength);
      if (st.halationTint && !pp.halation.enabled) {
        base.halationTint = st.halationTint;
      }
    }
    if (st.grainStrength !== undefined) {
      base.grainStrength = pp.filmGrain.enabled ? Math.max(base.grainStrength, st.grainStrength) : st.grainStrength;
    }
    if (st.sepiaStrength !== undefined) base.sepiaStrength = Math.max(base.sepiaStrength, st.sepiaStrength);
    if (st.noirStrength !== undefined) base.noirStrength = Math.max(base.noirStrength, st.noirStrength);
    if (st.neonStrength !== undefined) base.neonStrength = Math.max(base.neonStrength, st.neonStrength);
    if (st.chromaPx !== undefined) base.chromaPx = Math.max(base.chromaPx, st.chromaPx);
    if (st.vignetteStrength !== undefined && !pp.vignette.enabled) {
      base.vignetteStrength = st.vignetteStrength;
    }
    if (st.dofStrength !== undefined) base.dofStrength = Math.max(base.dofStrength, st.dofStrength);
    if (st.dofFocusY !== undefined && !(extra?.dofStrength && extra.dofStrength > 0.05)) {
      base.dofFocusY = st.dofFocusY;
    }
    if (st.filmicStrength !== undefined) base.filmicStrength = Math.max(base.filmicStrength, st.filmicStrength);
    if (st.anamorphicStrength !== undefined) base.anamorphicStrength = Math.max(base.anamorphicStrength, st.anamorphicStrength);
    if (st.inkEdgeStrength !== undefined) base.inkEdgeStrength = Math.max(base.inkEdgeStrength, st.inkEdgeStrength);
    if (st.halftoneStrength !== undefined) base.halftoneStrength = Math.max(base.halftoneStrength, st.halftoneStrength);
  }

  if (pp.psx.enabled) {
    base.pixelateOn = 1;
    base.virtualHeight = pp.psx.internalHeight;
    base.colorLevels = Math.pow(2, pp.psx.colorBits) - 1;
    base.ditherStrength = pp.psx.ditherStrength;
    base.scanlines = pp.psx.scanlines;
    base.ntscBleed = pp.psx.ntscBleed;
  } else if (pp.pixelArt.enabled) {
    base.pixelateOn = 1;
    base.virtualHeight = pp.pixelArt.pixelHeight;
    base.colorLevels = Math.max(6, Math.min(64, Math.round(Math.cbrt(pp.pixelArt.paletteSize) * 3)));
    base.ditherStrength = 0.22;
  }

  // Layer timed CapCut-style video/retro effect clips on top
  for (const eff of activeEffects) {
    const w = eff.weight;
    if (w <= 0.005) continue;
    switch (eff.clip.effectType) {
      case "psx":
        base.pixelateOn = 1;
        base.virtualHeight = Math.max(120, Math.round(280 - w * 50));
        base.colorLevels = Math.min(base.colorLevels, 31);
        base.ditherStrength = Math.max(base.ditherStrength, 0.65 * w);
        base.scanlines = Math.max(base.scanlines, 0.22 * w);
        base.ntscBleed = Math.max(base.ntscBleed, 0.28 * w);
        break;
      case "pixel_art":
        base.pixelateOn = 1;
        base.virtualHeight = Math.max(96, Math.round(320 - w * 110));
        base.colorLevels = Math.min(base.colorLevels, 24);
        base.ditherStrength = Math.max(base.ditherStrength, 0.25 * w);
        break;
      case "vhs_glitch":
        base.glitchStrength = Math.max(base.glitchStrength, clamp(w * 0.9, 0, 1.5));
        base.scanlines = Math.max(base.scanlines, 0.35 * w);
        base.ntscBleed = Math.max(base.ntscBleed, 0.45 * w);
        break;
      case "rgb_split":
        base.chromaPx += 9 * w;
        break;
      case "halation":
        base.halationStrength = Math.max(base.halationStrength, 0.55 * w);
        base.halationTint = hexToRgbNorm(eff.clip.color, base.halationTint);
        break;
      case "film_grain":
        base.grainStrength = Math.max(base.grainStrength, 0.22 * w);
        break;
      case "noir":
        base.noirStrength = Math.max(base.noirStrength, clamp(w, 0, 1));
        base.vignetteStrength = Math.max(base.vignetteStrength, 0.42 * w);
        break;
      case "sepia":
        base.sepiaStrength = Math.max(base.sepiaStrength, clamp(w, 0, 1));
        break;
      case "cyberpunk_neon":
        base.neonStrength = Math.max(base.neonStrength, clamp(w, 0, 1.2));
        base.chromaPx += 3 * w;
        break;
      case "dream_blur":
        base.blurPx = Math.max(base.blurPx, 7 * w);
        base.halationStrength = Math.max(base.halationStrength, 0.32 * w);
        break;
      case "boil":
        base.boilStrength = Math.max(base.boilStrength, w);
        break;
      case "vignette_pulse": {
        const pulse = 0.5 + 0.5 * Math.sin(eff.localTime * eff.clip.speed * Math.PI * 2);
        base.vignetteStrength = Math.max(base.vignetteStrength, clamp((0.35 + 0.4 * pulse) * w, 0, 0.95));
        break;
      }
      case "flash_impact": {
        const decay = Math.pow(1 - eff.progress, 2);
        base.flashStrength = Math.max(base.flashStrength, clamp(decay * w * 0.85, 0, 0.92));
        base.flashColor = hexToRgbNorm(eff.clip.color, [1, 1, 1]);
        break;
      }
      case "letterbox":
        base.letterbox = Math.max(base.letterbox, clamp(w, 0, 1));
        break;
      case "crt_scanlines":
        base.scanlines = Math.max(base.scanlines, clamp(0.45 * w, 0, 1));
        base.ntscBleed = Math.max(base.ntscBleed, 0.2 * w);
        break;
      case "vintage_8mm":
        base.sepiaStrength = Math.max(base.sepiaStrength, clamp(0.55 * w, 0, 1));
        base.grainStrength = Math.max(base.grainStrength, 0.28 * w);
        base.vignetteStrength = Math.max(base.vignetteStrength, 0.48 * w);
        base.boilStrength = Math.max(base.boilStrength, 0.35 * w);
        break;
      case "thermal_vision":
        base.neonStrength = Math.max(base.neonStrength, clamp(1.35 * w, 0, 1.5));
        base.halationStrength = Math.max(base.halationStrength, 0.6 * w);
        base.halationTint = hexToRgbNorm(eff.clip.color || "#ff3b1f", [1, 0.25, 0.12]);
        break;
      case "comic_halftone":
        base.colorLevels = Math.min(base.colorLevels, 14);
        base.ditherStrength = Math.max(base.ditherStrength, 0.72 * w);
        base.vignetteStrength = Math.max(base.vignetteStrength, 0.25 * w);
        break;
      case "golden_hour":
        base.halationStrength = Math.max(base.halationStrength, 0.65 * w);
        base.halationTint = [1.0, 0.72, 0.34];
        base.sepiaStrength = Math.max(base.sepiaStrength, 0.28 * w);
        break;
      case "cold_cinema":
        base.halationStrength = Math.max(base.halationStrength, 0.4 * w);
        base.halationTint = [0.35, 0.72, 1.0];
        base.vignetteStrength = Math.max(base.vignetteStrength, 0.38 * w);
        base.grainStrength = Math.max(base.grainStrength, 0.1 * w);
        break;
      case "prism_refract":
        base.chromaPx += 13 * w;
        base.halationStrength = Math.max(base.halationStrength, 0.45 * w);
        break;
      case "strobe_flash": {
        const strobe = Math.sin(eff.localTime * eff.clip.speed * Math.PI * 12) > 0.45 ? 1 : 0;
        base.flashStrength = Math.max(base.flashStrength, clamp(strobe * 0.72 * w, 0, 0.85));
        base.flashColor = hexToRgbNorm(eff.clip.color, [1, 1, 1]);
        break;
      }
      case "tilt_shift_dof":
        base.dofStrength = Math.max(base.dofStrength, clamp(0.95 * w, 0, 1.5));
        break;
      case "anamorphic_bloom":
        base.anamorphicStrength = Math.max(base.anamorphicStrength, clamp(0.92 * w, 0, 1.4));
        base.halationStrength = Math.max(base.halationStrength, 0.35 * w);
        base.halationTint = hexToRgbNorm(eff.clip.color, [0.35, 0.78, 1.0]);
        break;
      case "spiderverse_halftone":
        base.halftoneStrength = Math.max(base.halftoneStrength, clamp(0.75 * w, 0, 1.2));
        base.inkEdgeStrength = Math.max(base.inkEdgeStrength, clamp(0.42 * w, 0, 0.85));
        base.celContrast = Math.max(base.celContrast, 0.28 * w);
        break;
      case "filmic_teal_orange":
        base.filmicStrength = Math.max(base.filmicStrength, clamp(0.95 * w, 0, 1.2));
        base.vignetteStrength = Math.max(base.vignetteStrength, 0.34 * w);
        base.grainStrength = Math.max(base.grainStrength, 0.06 * w);
        break;
    }
  }

  // Pixelate transition override
  if (extra?.pixelateProgress && extra.pixelateProgress > 0.02) {
    base.pixelateOn = 1;
    base.virtualHeight = Math.max(24, Math.round(280 - extra.pixelateProgress * 245));
  }

  return base;
}

export class StoriaPostFxFilter extends Filter {
  private readonly fxUniforms: UniformGroup;

  constructor() {
    const fxUniforms = new UniformGroup({
      uTime: { value: 0, type: "f32" },
      uFrame: { value: 0, type: "f32" },
      uPixelateOn: { value: 0, type: "f32" },
      uVirtualHeight: { value: 240, type: "f32" },
      uColorLevels: { value: 255, type: "f32" },
      uDitherStrength: { value: 0, type: "f32" },
      uScanlines: { value: 0, type: "f32" },
      uNtscBleed: { value: 0, type: "f32" },
      uHalationStrength: { value: 0, type: "f32" },
      uHalationThreshold: { value: 0.72, type: "f32" },
      uHalationTint: { value: new Float32Array([1, 0.5, 0.35]), type: "vec3<f32>" },
      uChromaPx: { value: 0, type: "f32" },
      uGrainStrength: { value: 0, type: "f32" },
      uVignetteStrength: { value: 0.25, type: "f32" },
      uVignetteSoftness: { value: 0.65, type: "f32" },
      uNoirStrength: { value: 0, type: "f32" },
      uSepiaStrength: { value: 0, type: "f32" },
      uNeonStrength: { value: 0, type: "f32" },
      uGlitchStrength: { value: 0, type: "f32" },
      uBlurPx: { value: 0, type: "f32" },
      uFlashStrength: { value: 0, type: "f32" },
      uFlashColor: { value: new Float32Array([1, 1, 1]), type: "vec3<f32>" },
      uBoilStrength: { value: 0, type: "f32" },
      uLetterbox: { value: 0, type: "f32" },
      uPaperStrength: { value: 0, type: "f32" },
      uCelContrast: { value: 0, type: "f32" },
      uDofStrength: { value: 0, type: "f32" },
      uDofFocusY: { value: 0.6, type: "f32" },
      uFilmicStrength: { value: 0, type: "f32" },
      uAnamorphicStrength: { value: 0, type: "f32" },
      uInkEdgeStrength: { value: 0, type: "f32" },
      uHalftoneStrength: { value: 0, type: "f32" },
      uMotionBlurX: { value: 0, type: "f32" },
      uMotionBlurY: { value: 0, type: "f32" },
    });

    const glProgram = GlProgram.from({
      vertex: DEFAULT_FILTER_VERT,
      fragment: POSTFX_FRAG,
      name: "storia-postfx-filter",
    });

    super({
      glProgram,
      resources: {
        fxUniforms,
      },
    });
    this.fxUniforms = fxUniforms;
  }

  updateFromConfig(
    pp: PostProcessing,
    timeSec: number,
    frameIndex: number,
    chromaticBurst = 0,
    activeEffects: readonly EvaluatedEffectClip[] = [],
    extra?: {
      pixelateProgress?: number;
      glitchProgress?: number;
      blurPx?: number;
      flash?: number;
      flashColor?: string;
      styleShader?: StyleShaderProfile;
      dofStrength?: number;
      dofFocusY?: number;
      motionBlurX?: number;
      motionBlurY?: number;
      anamorphicBoost?: number;
    },
  ): boolean {
    const resolved = resolvePostFxUniforms(pp, chromaticBurst, activeEffects, extra);
    const u = this.fxUniforms.uniforms;
    const step = Math.max(1, pp.filmGrain.stepFrames || 2);
    u.uTime = timeSec;
    u.uFrame = Math.floor(frameIndex / step);
    u.uPixelateOn = resolved.pixelateOn;
    u.uVirtualHeight = resolved.virtualHeight;
    u.uColorLevels = resolved.colorLevels;
    u.uDitherStrength = resolved.ditherStrength;
    u.uScanlines = resolved.scanlines;
    u.uNtscBleed = resolved.ntscBleed;
    u.uHalationStrength = resolved.halationStrength;
    u.uHalationThreshold = resolved.halationThreshold;
    const tintArr = u.uHalationTint as Float32Array;
    tintArr[0] = resolved.halationTint[0];
    tintArr[1] = resolved.halationTint[1];
    tintArr[2] = resolved.halationTint[2];
    u.uChromaPx = resolved.chromaPx;
    u.uGrainStrength = resolved.grainStrength;
    u.uVignetteStrength = resolved.vignetteStrength;
    u.uVignetteSoftness = resolved.vignetteSoftness;
    u.uNoirStrength = resolved.noirStrength;
    u.uSepiaStrength = resolved.sepiaStrength;
    u.uNeonStrength = resolved.neonStrength;
    u.uGlitchStrength = resolved.glitchStrength;
    u.uBlurPx = resolved.blurPx;
    u.uFlashStrength = resolved.flashStrength;
    const flashArr = u.uFlashColor as Float32Array;
    flashArr[0] = resolved.flashColor[0];
    flashArr[1] = resolved.flashColor[1];
    flashArr[2] = resolved.flashColor[2];
    u.uBoilStrength = resolved.boilStrength;
    u.uLetterbox = resolved.letterbox;
    u.uPaperStrength = resolved.paperStrength;
    u.uCelContrast = resolved.celContrast;
    u.uDofStrength = resolved.dofStrength;
    u.uDofFocusY = resolved.dofFocusY;
    u.uFilmicStrength = resolved.filmicStrength;
    u.uAnamorphicStrength = resolved.anamorphicStrength;
    u.uInkEdgeStrength = resolved.inkEdgeStrength;
    u.uHalftoneStrength = resolved.halftoneStrength;
    u.uMotionBlurX = resolved.motionBlurX;
    u.uMotionBlurY = resolved.motionBlurY;

    return (
      resolved.pixelateOn > 0.5 ||
      (resolved.colorLevels > 1.5 && resolved.colorLevels < 250) ||
      resolved.scanlines > 0.005 ||
      resolved.ntscBleed > 0.005 ||
      resolved.halationStrength > 0.01 ||
      resolved.chromaPx > 0.05 ||
      resolved.grainStrength > 0.005 ||
      resolved.vignetteStrength > 0.005 ||
      resolved.noirStrength > 0.01 ||
      resolved.sepiaStrength > 0.01 ||
      resolved.neonStrength > 0.01 ||
      resolved.glitchStrength > 0.01 ||
      resolved.blurPx > 0.25 ||
      resolved.flashStrength > 0.005 ||
      resolved.boilStrength > 0.005 ||
      resolved.letterbox > 0.005 ||
      resolved.paperStrength > 0.005 ||
      resolved.celContrast > 0.005 ||
      resolved.dofStrength > 0.01 ||
      resolved.filmicStrength > 0.01 ||
      resolved.anamorphicStrength > 0.01 ||
      resolved.inkEdgeStrength > 0.01 ||
      resolved.halftoneStrength > 0.01 ||
      Math.abs(resolved.motionBlurX) + Math.abs(resolved.motionBlurY) > 0.35
    );
  }
}

const CHROMA_KEY_FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform vec3 uKeyColor;
uniform float uSimilarity;
uniform float uSmoothness;
uniform float uSpill;

vec2 rgbToCbCr(vec3 c) {
    float cb = -0.168736 * c.r - 0.331264 * c.g + 0.5 * c.b;
    float cr =  0.5 * c.r - 0.418688 * c.g - 0.081312 * c.b;
    return vec2(cb, cr);
}

void main(void) {
    vec4 tex = texture(uTexture, vTextureCoord);
    vec3 rgb = tex.a > 0.001 ? tex.rgb / tex.a : tex.rgb;

    vec2 keyCC = rgbToCbCr(uKeyColor);
    vec2 pixCC = rgbToCbCr(rgb);
    float dist = distance(pixCC, keyCC);

    float edge0 = max(0.005, uSimilarity);
    float edge1 = edge0 + max(0.005, uSmoothness);
    float matte = smoothstep(edge0, edge1, dist);

    // Despill: suppress key color reflection along semi-transparent hair/edges
    float spillZone = 1.0 - smoothstep(edge0, edge1 + 0.14, dist);
    if (uSpill > 0.005 && spillZone > 0.001) {
        float luma = dot(rgb, vec3(0.299, 0.587, 0.114));
        vec3 neutralized = mix(rgb, vec3(luma), spillZone * uSpill * 0.78);
        // Clamp dominant key channel (green or blue) against average of remaining channels
        if (uKeyColor.g >= uKeyColor.r && uKeyColor.g >= uKeyColor.b) {
            float avgRB = 0.5 * (neutralized.r + neutralized.b);
            neutralized.g = mix(neutralized.g, min(neutralized.g, avgRB), spillZone * uSpill);
        } else if (uKeyColor.b >= uKeyColor.r && uKeyColor.b >= uKeyColor.g) {
            float avgRG = 0.5 * (neutralized.r + neutralized.g);
            neutralized.b = mix(neutralized.b, min(neutralized.b, avgRG), spillZone * uSpill);
        }
        rgb = neutralized;
    }

    float outAlpha = tex.a * matte;
    finalColor = vec4(rgb * outAlpha, outAlpha);
}
`;

/**
 * WebGL2 YCbCr Chroma Key filter for green/blue/custom screen removal with spill suppression.
 */
export class ChromaKeyFilter extends Filter {
  private readonly ckUniforms: UniformGroup;

  constructor(opts?: {
    keyColor?: string;
    similarity?: number;
    smoothness?: number;
    spillSuppression?: number;
  }) {
    const rgb = hexToRgbNorm(opts?.keyColor ?? "#00ff00");
    const ckUniforms = new UniformGroup({
      uKeyColor: { value: new Float32Array(rgb), type: "vec3<f32>" },
      uSimilarity: { value: clamp(opts?.similarity ?? 0.35, 0.01, 0.95), type: "f32" },
      uSmoothness: { value: clamp(opts?.smoothness ?? 0.12, 0.005, 0.5), type: "f32" },
      uSpill: { value: clamp(opts?.spillSuppression ?? 0.55, 0, 1), type: "f32" },
    });

    const glProgram = GlProgram.from({
      vertex: DEFAULT_FILTER_VERT,
      fragment: CHROMA_KEY_FRAG,
      name: "storia-chroma-key-filter",
    });

    super({
      glProgram,
      resources: {
        ckUniforms,
      },
    });
    this.ckUniforms = ckUniforms;
  }

  update(keyColor: string, similarity: number, smoothness: number, spillSuppression: number): void {
    const rgb = hexToRgbNorm(keyColor);
    const u = this.ckUniforms.uniforms;
    const arr = u.uKeyColor as Float32Array;
    arr[0] = rgb[0];
    arr[1] = rgb[1];
    arr[2] = rgb[2];
    u.uSimilarity = clamp(similarity, 0.01, 0.95);
    u.uSmoothness = clamp(smoothness, 0.005, 0.5);
    u.uSpill = clamp(spillSuppression, 0, 1);
  }
}

const SPRITE_MATERIAL_FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform vec4 uInputSize;
uniform vec4 uOutputFrame;

uniform vec3  uRimColor;
uniform float uRimStrength;
uniform vec2  uRimDir;
uniform float uRimWidthPx;
uniform vec3  uAmbientTint;
uniform float uAmbientMix;

void main(void) {
    vec4 tex = texture(uTexture, vTextureCoord);
    if (tex.a < 0.01) {
        finalColor = vec4(0.0);
        return;
    }

    vec2 uvMax = max(uOutputFrame.zw * uInputSize.zw, vec2(0.0001));
    vec3 rgb = tex.rgb / max(tex.a, 0.001);

    // Sample alpha along key-light direction + flanking ±25deg rays for smooth curved silhouette rim lighting
    vec2 step1 = uRimDir * uInputSize.zw * uRimWidthPx;
    vec2 step2 = step1 * 1.95;
    vec2 perp  = vec2(-uRimDir.y, uRimDir.x);
    vec2 dirA  = normalize(uRimDir + perp * 0.44) * uInputSize.zw * uRimWidthPx * 1.25;
    vec2 dirB  = normalize(uRimDir - perp * 0.44) * uInputSize.zw * uRimWidthPx * 1.25;

    float a1 = texture(uTexture, clamp(vTextureCoord + step1, vec2(0.0), uvMax)).a;
    float a2 = texture(uTexture, clamp(vTextureCoord + step2, vec2(0.0), uvMax)).a;
    float aA = texture(uTexture, clamp(vTextureCoord + dirA,  vec2(0.0), uvMax)).a;
    float aB = texture(uTexture, clamp(vTextureCoord + dirB,  vec2(0.0), uvMax)).a;
    float aBack = texture(uTexture, clamp(vTextureCoord - step1 * 1.35, vec2(0.0), uvMax)).a;

    float lightEdge = clamp(1.0 - min(min(a1, a2), (aA + aB) * 0.5), 0.0, 1.0);
    float rimMask = lightEdge * smoothstep(0.22, 0.88, tex.a);
    float shadowEdge = clamp(1.0 - aBack, 0.0, 1.0) * smoothstep(0.25, 0.88, tex.a);

    // Environmental bounce tint so 2D sprites physically belong inside the 3D lighting mood
    if (uAmbientMix > 0.005) {
        float lum = dot(rgb, vec3(0.299, 0.587, 0.114));
        vec3 wrapped = rgb * (1.0 - uAmbientMix * 0.35) + uAmbientTint * uAmbientMix * (0.42 + 0.58 * (1.0 - lum));
        rgb = mix(rgb, wrapped, clamp(uAmbientMix * 2.2, 0.0, 0.55));
        // Subtle cool bounce shadow opposite the key light
        rgb = mix(rgb, rgb * (0.72 + uAmbientTint * 0.38), shadowEdge * uAmbientMix * 1.8);
    }

    // Crisp scene-matched silhouette rim highlight
    if (uRimStrength > 0.01) {
        rgb += uRimColor * rimMask * uRimStrength * 0.88;
    }

    finalColor = vec4(clamp(rgb, 0.0, 1.0) * tex.a, tex.a);
}
`;

/**
 * WebGL2 per-layer 2D-in-3D Material Lighting Filter:
 * paints directional scene-matched silhouette rim lighting and ambient bounce wrap
 * onto 2D characters, sprites, and props so they physically integrate into 3D worlds.
 */
export class SpriteMaterialFilter extends Filter {
  private readonly matUniforms: UniformGroup;

  constructor() {
    const matUniforms = new UniformGroup({
      uRimColor: { value: new Float32Array([1.0, 0.72, 0.45]), type: "vec3<f32>" },
      uRimStrength: { value: 0.65, type: "f32" },
      uRimDir: { value: new Float32Array([0.78, -0.62]), type: "vec2<f32>" },
      uRimWidthPx: { value: 4.5, type: "f32" },
      uAmbientTint: { value: new Float32Array([0.12, 0.18, 0.34]), type: "vec3<f32>" },
      uAmbientMix: { value: 0.1, type: "f32" },
    });

    const glProgram = GlProgram.from({
      vertex: DEFAULT_FILTER_VERT,
      fragment: SPRITE_MATERIAL_FRAG,
      name: "storia-sprite-material-filter",
    });

    super({
      glProgram,
      padding: 6,
      resources: {
        matUniforms,
      },
    });
    this.matUniforms = matUniforms;
  }

  update(params: {
    rimColor: string;
    rimStrength: number;
    rimAngleDeg: number;
    rimWidthPx: number;
    ambientTint: string;
    ambientMix: number;
  }): void {
    const u = this.matUniforms.uniforms;
    const rRgb = hexToRgbNorm(params.rimColor, [1, 0.8, 0.5]);
    const rArr = u.uRimColor as Float32Array;
    rArr[0] = rRgb[0];
    rArr[1] = rRgb[1];
    rArr[2] = rRgb[2];

    u.uRimStrength = clamp(params.rimStrength, 0, 1.4);

    const rad = (params.rimAngleDeg * Math.PI) / 180;
    const dArr = u.uRimDir as Float32Array;
    dArr[0] = Math.cos(rad);
    dArr[1] = Math.sin(rad);

    u.uRimWidthPx = clamp(params.rimWidthPx, 1.5, 14);

    const aRgb = hexToRgbNorm(params.ambientTint, [0.12, 0.18, 0.32]);
    const aArr = u.uAmbientTint as Float32Array;
    aArr[0] = aRgb[0];
    aArr[1] = aRgb[1];
    aArr[2] = aRgb[2];

    u.uAmbientMix = clamp(params.ambientMix, 0, 0.45);
  }
}
