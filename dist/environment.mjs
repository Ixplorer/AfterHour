import * as T from './three.mjs';

const SKY_PALETTES = {
  day: {zenith: [92, 148, 206], mid: [186, 212, 232], horizon: [255, 224, 184], ground: [92, 80, 68], sun: [255, 244, 218], sunBoost: 1.55, envIntensity: 0.9, exposure: 1.07},
  dawn: {zenith: [78, 109, 148], mid: [165, 178, 198], horizon: [255, 214, 170], ground: [72, 70, 76], sun: [255, 220, 175], sunBoost: 1.35, envIntensity: 0.78, exposure: 1.05},
  dusk: {zenith: [45, 53, 91], mid: [132, 92, 122], horizon: [255, 158, 102], ground: [54, 43, 52], sun: [255, 178, 118], sunBoost: 1.4, envIntensity: 0.68, exposure: 1.04},
  night: {zenith: [14, 24, 46], mid: [28, 42, 68], horizon: [64, 56, 74], ground: [18, 22, 31], sun: [165, 195, 240], sunBoost: 0.65, envIntensity: 0.44, exposure: 1.16},
};

const lerp = (a, b, t) => a + (b - a) * t;
const clampByte = n => Math.max(0, Math.min(255, Math.round(n)));

function buildSkyEquirect(phase) {
  const pal = SKY_PALETTES[phase] ?? SKY_PALETTES.day;
  const w = 64;
  const h = 32;
  const data = new Uint8Array(w * h * 4);
  const sunDir = [0.42, 0.45, -0.78];
  const sunLen = Math.hypot(...sunDir);
  const sx = sunDir[0] / sunLen;
  const sy = sunDir[1] / sunLen;
  const sz = sunDir[2] / sunLen;

  for (let y = 0; y < h; y++) {
    const v = 1 - y / (h - 1); // 1 at top, 0 at bottom
    const phi = (0.5 - v) * Math.PI;
    const cosPhi = Math.cos(phi);
    const dirY = Math.sin(phi);

    let r, g, b;
    if (dirY >= 0) {
      const t = Math.pow(dirY, 0.55);
      const midT = Math.min(1, dirY * 3.2);
      const hr = lerp(pal.horizon[0], pal.mid[0], midT);
      const hg = lerp(pal.horizon[1], pal.mid[1], midT);
      const hb = lerp(pal.horizon[2], pal.mid[2], midT);
      r = lerp(hr, pal.zenith[0], t);
      g = lerp(hg, pal.zenith[1], t);
      b = lerp(hb, pal.zenith[2], t);
    } else {
      const t = Math.min(1, Math.pow(-dirY, 0.5));
      r = lerp(pal.horizon[0] * 0.65, pal.ground[0], t);
      g = lerp(pal.horizon[1] * 0.65, pal.ground[1], t);
      b = lerp(pal.horizon[2] * 0.65, pal.ground[2], t);
    }

    for (let x = 0; x < w; x++) {
      const theta = (x / w) * Math.PI * 2;
      const dirX = cosPhi * Math.sin(theta);
      const dirZ = cosPhi * Math.cos(theta);
      const dot = Math.max(0, dirX * sx + dirY * sy + dirZ * sz);
      const lobe = Math.pow(dot, 18) * pal.sunBoost;

      const idx = (y * w + x) * 4;
      data[idx] = clampByte(r + pal.sun[0] * lobe);
      data[idx + 1] = clampByte(g + pal.sun[1] * lobe);
      data[idx + 2] = clampByte(b + pal.sun[2] * lobe);
      data[idx + 3] = 255;
    }
  }

  const tex = new T.DataTexture(data, w, h, T.RGBAFormat);
  tex.mapping = T.EquirectangularReflectionMapping;
  tex.colorSpace = T.SRGBColorSpace;
  tex.magFilter = T.LinearFilter;
  tex.minFilter = T.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function createSkyEnvironment(renderer, scene) {
  if (!renderer?.isWebGLRenderer) {
    return {apply() {}, dispose() {}};
  }
  const pmrem = new T.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const cache = new Map();
  let current = null;

  function apply(phase = 'day') {
    const key = Object.hasOwn(SKY_PALETTES, phase) ? phase : 'day';
    const pal = SKY_PALETTES[key];
    if (current !== key) {
      current = key;
      if (!cache.has(key)) {
        const eq = buildSkyEquirect(key);
        const rt = pmrem.fromEquirectangular(eq);
        eq.dispose();
        cache.set(key, rt);
      }
      scene.environment = cache.get(key).texture;
    }
    if ('environmentIntensity' in scene) scene.environmentIntensity = pal.envIntensity;
    renderer.toneMappingExposure = pal.exposure;
  }

  function dispose() {
    for (const rt of cache.values()) rt.dispose();
    cache.clear();
    pmrem.dispose();
  }

  return {apply, dispose};
}
