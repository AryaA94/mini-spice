// Paper Shaders (https://shaders.paper.design, Apache-2.0: vendor/paper-shaders keeps its LICENSE and NOTICE) mounted
// from plain JS. Each shader starts from one of its own presets (vendor/paper-shaders/presets.json, from Paper's React
// package) and takes overrides under the names the site's playground shows:
//
//   const rays = await paper(el, 'god-rays', { colorBack: '#00000000', intensity: 0.8 }, { preset: 'Linear' });
//   rays.set({ intensity: 0.4 });   // any params, live
//   rays.mount.setSpeed(0);         // the ShaderMount itself
//
// In a project with a bundler, `npm i @paper-design/shaders@0.0.82` and import from '@paper-design/shaders' instead.
import * as PS from './vendor/paper-shaders/dist/index.js';
import { reducedMotion } from './hero.js';

const PRESETS = await (await fetch(new URL('./vendor/paper-shaders/presets.json', import.meta.url))).json();

const FRAG = {
  'grain-gradient': PS.grainGradientFragmentShader,
  'fluted-glass': PS.flutedGlassFragmentShader,
  'god-rays': PS.godRaysFragmentShader,
  water: PS.waterFragmentShader,
  'halftone-dots': PS.halftoneDotsFragmentShader,
  'halftone-cmyk': PS.halftoneCmykFragmentShader,
  dithering: PS.ditheringFragmentShader,
  'image-dithering': PS.imageDitheringFragmentShader,
  'mesh-gradient': PS.meshGradientFragmentShader,
  'static-mesh-gradient': PS.staticMeshGradientFragmentShader,
  'static-radial-gradient': PS.staticRadialGradientFragmentShader,
  'paper-texture': PS.paperTextureFragmentShader,
  'lens-distortion': PS.lensDistortionFragmentShader,
  'perlin-noise': PS.perlinNoiseFragmentShader,
  'simplex-noise': PS.simplexNoiseFragmentShader,
  'smoke-ring': PS.smokeRingFragmentShader,
  warp: PS.warpFragmentShader,
  waves: PS.wavesFragmentShader,
};
const ENUM = {
  'grain-gradient': { shape: PS.GrainGradientShapes },
  'fluted-glass': { shape: PS.GlassGridShapes, distortionShape: PS.GlassDistortionShapes },
  'halftone-dots': { type: PS.HalftoneDotsTypes, grid: PS.HalftoneDotsGrids },
  'halftone-cmyk': { type: PS.HalftoneCmykTypes },
  dithering: { type: PS.DitheringTypes, shape: PS.DitheringShapes },
  'image-dithering': { type: PS.DitheringTypes },
  warp: { pattern: PS.WarpPatterns },
};
const RENAME = { dithering: { size: 'pxSize' }, 'image-dithering': { size: 'pxSize' } };
const SKIP = new Set(['speed', 'frame']);
// the vertex shader's uniforms place the image or pattern (fit, scale, rotation, origin, offset, world size)
const VERTEX = new Set(['u_fit', 'u_imageAspectRatio', 'u_offsetX', 'u_offsetY', 'u_originX', 'u_originY', 'u_rotation',
  'u_scale', 'u_worldHeight', 'u_worldWidth']);
// the shaders that blur or refract their image sample it from mipmaps, as their React wrappers ask for
const MIPMAPS = new Set(['fluted-glass', 'lens-distortion', 'paper-texture', 'water']);

const images = new Map();
export function loadImage(src) {
  if (src instanceof HTMLImageElement) return src.decode().then(() => src);
  if (!images.has(src)) {
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.src = src;
    images.set(src, im.decode().then(() => im));
  }
  return images.get(src);
}

const noise = PS.getShaderNoiseTexture();

async function uniforms(name, p) {
  const u = {};
  const frag = FRAG[name];
  for (const [k, v] of Object.entries(p)) {
    if (SKIP.has(k)) continue;
    const key = 'u_' + ((RENAME[name] || {})[k] || k);
    if (k === 'image') {
      if (v) u.u_image = await loadImage(v);
      if (frag.includes('u_isImage')) u.u_isImage = Boolean(v);
    } else if (k === 'fit') u.u_fit = PS.ShaderFitOptions[v];
    else if (ENUM[name] && ENUM[name][k]) u[key] = ENUM[name][k][v];
    else if (k === 'colors') {
      u.u_colors = v.map(PS.getShaderColorFromString);
      u.u_colorsCount = v.length;
    } else if (typeof v === 'string' && /^color/.test(k)) u[key] = PS.getShaderColorFromString(v);
    else u[key] = v;
  }
  if (frag.includes('u_noiseTexture')) {
    await noise.decode().catch(() => {});
    u.u_noiseTexture = noise;
  }
  // a uniform the shader doesn't declare makes ShaderMount warn on every set: keep only the ones it has, by whole name
  // (u_margin is not u_marginLeft)
  for (const k of Object.keys(u)) if (!new RegExp(`\\b${k}\\b`).test(frag) && !VERTEX.has(k)) delete u[k];
  return u;
}

export async function paper(el, name, params = {}, opts = {}) {
  if (!FRAG[name]) throw new Error(`paper.js: no shader "${name}" (add it to FRAG from the vendored index.js)`);
  const base = (PRESETS[name] || {})[opts.preset || 'Default'] || {};
  const p = { ...base, ...params };
  // with reduced motion every shader holds still on its first frame
  const mount = new PS.ShaderMount(el, FRAG[name], await uniforms(name, p), opts.gl, reducedMotion ? 0 : p.speed ?? 0, p.frame ?? 0,
    opts.minPixelRatio ?? 2, opts.maxPixelCount ?? 2880 * 1920, MIPMAPS.has(name) ? ['u_image'] : undefined);
  return {
    el, mount, params: p,
    async set(q) {
      Object.assign(p, q);
      if ('speed' in q && !reducedMotion) mount.setSpeed(q.speed);
      mount.setUniforms(await uniforms(name, p));
    },
  };
}

export { PRESETS };
