import * as T from './three.mjs';

const keyOffset = [-31, 55, -42];
const clamp01 = v => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;
const mixHex = (a, b, t) => new T.Color(a).lerp(new T.Color(b), clamp01(t));

export function skyState(minute = 720) {
  const m = ((Number(minute) || 0) % 1440 + 1440) % 1440;
  const h = m / 60;
  if (h >= 18.75 || h < 5.5) {
    return {phase: 'night', night: true, dusk: false, headlights: true, fogColor: 0x263147, fogDensity: 0.0033, windowGlow: 1.05, sunVisible: false};
  }
  if (h >= 5.5 && h < 7.25) {
    const t = clamp01((h - 5.5) / 1.75);
    return {phase: 'dawn', night: false, dusk: false, headlights: t < 0.45, fogColor: mixHex(0x47566f, 0xc3b9ab, t).getHex(), fogDensity: lerp(0.0032, 0.0028, t), windowGlow: lerp(0.65, 0.18, t), sunVisible: t > 0.25};
  }
  if (h >= 16.75 && h < 18.75) {
    const t = clamp01((h - 16.75) / 2.0);
    return {phase: 'dusk', night: false, dusk: true, headlights: t > 0.35, fogColor: mixHex(0xb8a397, 0x4b4358, t).getHex(), fogDensity: lerp(0.00285, 0.00325, t), windowGlow: lerp(0.28, 0.95, t), sunVisible: t < 0.78};
  }
  return {phase: 'day', night: false, dusk: false, headlights: false, fogColor: 0xaa9b92, fogDensity: 0.00285, windowGlow: 0.18, sunVisible: true};
}

export function tactileLightingRig(scene, renderer) {
  const fill = new T.HemisphereLight(0xf2f4ff, 0x7b6a69, 1.78);
  const sun = new T.DirectionalLight(0xffe1c4, 2.38);
  const rim = new T.DirectionalLight(0xb8d6ff, 0.58);
  const headlamp = new T.PointLight(0xffe5b3, 0, 36, 1.35);
  scene.add(fill, sun, sun.target, rim, rim.target, headlamp);
  if (renderer.shadowMap) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.radius = 2.6;
    Object.assign(sun.shadow.camera, {left: -44, right: 44, top: 44, bottom: -44, near: 1, far: 168});
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.bias = -0.0003;
    sun.shadow.normalBias = 0.02;
  }
  function follow(x, z, yaw = null) {
    const sx = Math.round(x * 8) / 8;
    const sz = Math.round(z * 8) / 8;
    sun.position.set(sx + keyOffset[0], keyOffset[1], sz + keyOffset[2]);
    sun.target.position.set(sx, 0, sz);
    rim.position.set(sx + 21, 18, sz + 23);
    rim.target.position.set(sx, 0, sz);
    if (yaw !== null) {
      headlamp.position.set(x + Math.sin(yaw) * 4.4, 1.25, z - Math.cos(yaw) * 4.4);
    } else {
      headlamp.position.set(x, 1.25, z);
    }
  }
  follow(0, 0);

  function moment(night = false) {
    fill.color.setHex(night ? 0x6b7fa8 : 0xf2f4ff);
    fill.groundColor.setHex(night ? 0x2d2d3b : 0x7b6a69);
    fill.intensity = night ? 1.06 : 1.78;
    sun.color.setHex(night ? 0x9eb9eb : 0xffe1c4);
    sun.intensity = night ? 0.78 : 2.38;
    rim.color.setHex(night ? 0x88b2f2 : 0xb8d6ff);
    rim.intensity = night ? 0.64 : 0.58;
    headlamp.intensity = 0;
  }

  function timeOfDay(minute, beamsOn = false) {
    const state = skyState(minute);
    const m = ((Number(minute) || 0) % 1440 + 1440) % 1440;
    const h = m / 60;
    if (state.phase === 'night') {
      moment(true);
    } else if (state.phase === 'dawn') {
      const t = clamp01((h - 5.5) / 1.75);
      fill.color.copy(mixHex(0x8a9dc4, 0xf2f4ff, t));
      fill.groundColor.copy(mixHex(0x3a3747, 0x7b6a69, t));
      fill.intensity = lerp(1.16, 1.78, t);
      sun.color.copy(mixHex(0xffc99e, 0xffe1c4, t));
      sun.intensity = lerp(1.12, 2.38, t);
      rim.intensity = lerp(0.56, 0.58, t);
    } else if (state.phase === 'dusk') {
      const t = clamp01((h - 16.75) / 2.0);
      fill.color.copy(mixHex(0xf2f4ff, 0x777fa8, t));
      fill.groundColor.copy(mixHex(0x7b6a69, 0x353144, t));
      fill.intensity = lerp(1.78, 1.08, t);
      sun.color.copy(mixHex(0xffe1c4, 0xf29f6d, Math.min(1, t * 1.4)));
      sun.intensity = lerp(2.38, 0.92, t);
      rim.intensity = lerp(0.58, 0.64, t);
    } else {
      moment(false);
    }
    headlamp.intensity = beamsOn && state.headlights ? (state.night ? 3.15 : 1.35) : 0;
    return state;
  }

  return {sun, headlamp, follow, moment, timeOfDay};
}
