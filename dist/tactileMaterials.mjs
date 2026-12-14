import * as T from './three.mjs';
import {makeCanvasTex} from './visuals.mjs';

const surface = {
  stone: {seed: 17, bump: 0.046, normal: 0.85, rough: 0.96, metal: 0},
  timber: {seed: 83, bump: 0.052, normal: 0.9, rough: 0.87, metal: 0},
  paper: {seed: 37, bump: 0.014, normal: 0.35, rough: 0.95, metal: 0},
  brass: {seed: 69, bump: 0.013, normal: 0.45, rough: 0.56, metal: 0.65},
  weave: {seed: 23, bump: 0.027, normal: 0.65, rough: 0.95, metal: 0},
  zinc: {seed: 63, bump: 0.032, normal: 0.95, rough: 0.64, metal: 0.44},
  asphalt: {seed: 19, bump: 0.042, normal: 0.92, rough: 0.95, metal: 0},
  concrete: {seed: 22, bump: 0.03, normal: 0.72, rough: 0.91, metal: 0},
  plaster: {seed: 9, bump: 0.022, normal: 0.58, rough: 0.95, metal: 0},
};
const atlas = new Map();
const materials = new Map();
const clampByte = n => Math.max(0, Math.min(255, Math.round(n)));
const fract = n => n - Math.floor(n);

export function surfaceSample(kind, x, y, size = 96) {
  const s = surface[kind];
  if (!s) throw new RangeError('Unknown material: ' + kind);
  const tx = (x * Math.PI * 2) / size;
  const ty = (y * Math.PI * 2) / size;
  const grit = fract(Math.sin((x + 1) * 12.9898 + (y + 1) * 78.233 + s.seed) * 43758.5453) - 0.5;
  const fine = fract(Math.sin((x + 3) * 41.13 + (y + 7) * 19.71 + s.seed * 3) * 19432.71) - 0.5;
  const broad = Math.sin(2 * tx + 1.8 * Math.cos(ty)) * Math.cos(3 * ty - 1.1 * Math.sin(tx));
  let relief = 0;
  let scratch = 0;
  switch (kind) {
    case 'timber':
      relief = Math.sin(18 * ty + 1.35 * Math.sin(tx) + 0.65 * Math.cos(3 * tx)) * 0.29 + Math.sin(41 * ty + Math.sin(tx)) * 0.19;
      scratch = Math.abs(relief) > 0.44 ? 0.3 : 0;
      break;
    case 'paper':
      relief = Math.sin(25 * tx + Math.sin(4 * ty)) * 0.1 * Math.cos(8 * ty) + broad * 0.16;
      scratch = grit > 0.45 ? 0.21 : 0;
      break;
    case 'brass':
      relief = Math.sin(39 * ty + Math.cos(tx)) * 0.25 + Math.cos(23 * ty) * 0.13;
      scratch = (Math.abs(relief) > 0.33 ? 0.29 : 0) - broad * 0.12;
      break;
    case 'weave':
      relief = 0.23 * Math.sin(24 * tx) * Math.sin(24 * ty) + 0.1 * Math.sin(48 * ty);
      break;
    case 'zinc':
      relief = 0.34 * Math.sin(12 * tx) + 0.08 * Math.cos(33 * tx) + broad * 0.08;
      scratch = Math.abs(relief) > 0.34 ? 0.18 : 0;
      break;
    case 'asphalt':
      relief = broad * 0.16 + grit * 0.28 + (fine > 0.32 ? 0.22 : 0);
      scratch = grit < -0.38 ? -0.22 : 0;
      break;
    default:
      relief = broad * 0.19 + (grit > 0.4 ? 0.22 : 0);
      scratch = grit < -0.45 ? -0.18 : 0;
  }
  return {
    height: clampByte(127 + relief * 122 + grit * 41),
    albedo: clampByte(236 + relief * 28 + grit * 19 + scratch * 35),
    rough: clampByte(s.rough * 218 + grit * 32 + Math.abs(relief) * 21 - scratch * 50),
  };
}

function atlasFor(kind) {
  if (atlas.has(kind)) return atlas.get(kind);
  const size = 96;
  const heights = new Float32Array(size * size);
  const roughs = new Uint8Array(size * size);
  const albedos = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const sample = surfaceSample(kind, x, y, size);
      heights[idx] = sample.height / 255;
      roughs[idx] = sample.rough;
      albedos[idx] = sample.albedo;
    }
  }
  const paintChannel = (channel, source) =>
    makeCanvasTex(
      'tactile:' + kind + ':' + channel,
      size,
      size,
      (c, w, h) => {
        const im = c.createImageData(w, h);
        for (let i = 0; i < w * h; i++) {
          const p = i * 4;
          const v = channel === 'height' ? Math.round(source[i] * 255) : source[i];
          im.data[p] = im.data[p + 1] = im.data[p + 2] = v;
          im.data[p + 3] = 255;
        }
        c.putImageData(im, 0, 0);
      },
      {srgb: channel === 'albedo'}
    );

  const normalTex = makeCanvasTex(
    'tactile:' + kind + ':normal',
    size,
    size,
    (c, w, h) => {
      const im = c.createImageData(w, h);
      const at = (xx, yy) => heights[((yy + h) % h) * w + ((xx + w) % w)];
      const slope = 2.8;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const dx = (at(x + 1, y) - at(x - 1, y)) * slope;
          const dy = (at(x, y + 1) - at(x, y - 1)) * slope;
          const len = Math.hypot(dx, dy, 1);
          const p = (y * w + x) * 4;
          im.data[p] = clampByte(((-dx / len) * 0.5 + 0.5) * 255);
          im.data[p + 1] = clampByte(((-dy / len) * 0.5 + 0.5) * 255);
          im.data[p + 2] = clampByte(((1 / len) * 0.5 + 0.5) * 255);
          im.data[p + 3] = 255;
        }
      }
      c.putImageData(im, 0, 0);
    },
    {srgb: false}
  );

  const textures = {
    height: paintChannel('height', heights),
    rough: paintChannel('rough', roughs),
    albedo: paintChannel('albedo', albedos),
    normal: normalTex,
  };
  atlas.set(kind, textures);
  return textures;
}

export function applyTactile(material, kind) {
  if (material.userData.tactileSurface === kind) return material;
  const s = Object.hasOwn(surface, kind) ? surface[kind] : null;
  // An optional surface layer must never prevent the game from starting.
  if (!s) return material;
  const t = atlasFor(kind);
  material.bumpMap = t.height;
  material.bumpScale = s.bump;
  material.normalMap = t.normal;
  material.normalScale = new T.Vector2(s.normal, s.normal);
  material.roughnessMap = t.rough;
  material.roughness = Math.min(1, s.rough + 0.06);
  material.metalness = s.metal;
  if ('envMapIntensity' in material) material.envMapIntensity = kind === 'asphalt' ? 0.42 : kind === 'zinc' || kind === 'brass' ? 1.1 : 0.65;
  material.userData.tactileSurface = kind;
  material.needsUpdate = true;
  return material;
}

export function tactileMaterial(kind, color) {
  const key = kind + ':' + color;
  if (!materials.has(key)) {
    materials.set(key, applyTactile(new T.MeshStandardMaterial({color, map: atlasFor(kind).albedo}), kind));
  }
  return materials.get(key);
}
