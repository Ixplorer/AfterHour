import assert from 'node:assert/strict';
import {createAudioEngine} from './dist/audio.mjs';

const store = new Map();
globalThis.localStorage = {
  getItem: k => store.get(k) ?? null,
  setItem: (k, v) => store.set(k, String(v)),
};

const safe = createAudioEngine();
assert.equal(safe.isEnabled(), false);
assert.equal(safe.toggle(), true);
assert.equal(store.get('afterhours-audio-enabled'), '1');
assert.doesNotThrow(() => safe.playSfx('horn'));
assert.doesNotThrow(() => safe.update(0.016, {active: true, driving: true, speed: 12, throttle: true, night: true}));

// Verify audio graph synthesis against a minimal WebAudio mock.
const calls = [];
const param = () => ({value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {}});
const node = name => ({
  type: '',
  gain: param(),
  frequency: param(),
  Q: param(),
  connect(dest) { calls.push([name, 'connect']); return dest; },
  start() { calls.push([name, 'start']); },
  stop() { calls.push([name, 'stop']); },
});
globalThis.AudioContext = class {
  constructor() { this.sampleRate = 44100; this.currentTime = 1; this.state = 'running'; this.destination = {dest: true}; }
  createGain() { return node('gain'); }
  createOscillator() { return node('osc'); }
  createBiquadFilter() { return node('filter'); }
  createBuffer(c, len) { return {getChannelData: () => new Float32Array(len)}; }
  createBufferSource() { return {buffer: null, loop: false, connect(d) { return d; }, start() { calls.push(['buf', 'start']); }}; }
  resume() { return Promise.resolve(); }
};

const engine = createAudioEngine();
assert.equal(engine.isEnabled(), true);
assert.equal(engine.unlock(), true);
for (const kind of ['ui', 'park', 'pickup', 'pay', 'phone', 'horn', 'impact', 'crash', 'fail', 'win', 'breaker']) {
  engine.playSfx(kind, kind === 'breaker' ? 'restored' : 14);
}
engine.update(0.1, {active: true, driving: true, speed: 18, throttle: true, braking: true, turn: 0.9, night: true});
engine.update(0.25, {active: true, driving: false, walkSpeed: 2.5, night: false});
assert(calls.some(([n, op]) => n === 'osc' && op === 'start'));
assert(calls.some(([n, op]) => n === 'buf' && op === 'start'));
assert.equal(engine.toggle(), false);
assert.equal(store.get('afterhours-audio-enabled'), '0');
console.log('WebAudio soundscape, SFX synthesis, mute persistence, and headless fallback passed.');
