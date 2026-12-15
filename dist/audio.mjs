const STORAGE_KEY = 'afterhours-audio-enabled';

function readStoredPreference() {
  try {
    return globalThis.localStorage?.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeStoredPreference(on) {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, on ? '1' : '0');
  } catch {}
}

export function createAudioEngine() {
  let ctx = null;
  let master = null;
  let noiseBuf = null;
  let motorA = null;
  let motorB = null;
  let motorFilter = null;
  let motorGain = null;
  let roadGain = null;
  let roadFilter = null;
  let ambientGain = null;
  let ambientFilter = null;
  let genOsc = null;
  let genGain = null;
  let cricketClock = 0;
  let stepClock = 0;
  let hornStopAt = 0;
  let enabled = readStoredPreference();

  function makeNoiseBuffer(context) {
    const length = context.sampleRate * 2;
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      // Soft pink-ish filter so continuous road/ambient beds stay warm.
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 3.2;
    }
    return buffer;
  }

  function ensureGraph() {
    if (ctx) return true;
    const Ctor = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Ctor) return false;
    try {
      ctx = new Ctor();
      master = ctx.createGain();
      master.gain.value = enabled ? 0.85 : 0;
      master.connect(ctx.destination);

      noiseBuf = makeNoiseBuffer(ctx);

      // Engine voice (dual warm oscillators -> lowpass -> gain)
      motorA = ctx.createOscillator();
      motorB = ctx.createOscillator();
      motorA.type = 'sawtooth';
      motorB.type = 'triangle';
      motorA.frequency.value = 46;
      motorB.frequency.value = 92;

      motorFilter = ctx.createBiquadFilter();
      motorFilter.type = 'lowpass';
      motorFilter.frequency.value = 145;
      motorFilter.Q.value = 1.4;

      motorGain = ctx.createGain();
      motorGain.gain.value = 0;
      motorA.connect(motorFilter);
      motorB.connect(motorFilter);
      motorFilter.connect(motorGain).connect(master);
      motorA.start();
      motorB.start();

      // Road / tire friction & brake noise
      const roadSrc = ctx.createBufferSource();
      roadSrc.buffer = noiseBuf;
      roadSrc.loop = true;
      roadFilter = ctx.createBiquadFilter();
      roadFilter.type = 'bandpass';
      roadFilter.frequency.value = 620;
      roadFilter.Q.value = 0.9;
      roadGain = ctx.createGain();
      roadGain.gain.value = 0;
      roadSrc.connect(roadFilter).connect(roadGain).connect(master);
      roadSrc.start();

      // Abuja background city air bed
      const ambSrc = ctx.createBufferSource();
      ambSrc.buffer = noiseBuf;
      ambSrc.loop = true;
      ambientFilter = ctx.createBiquadFilter();
      ambientFilter.type = 'lowpass';
      ambientFilter.frequency.value = 340;
      ambientGain = ctx.createGain();
      ambientGain.gain.value = 0;
      ambSrc.connect(ambientFilter).connect(ambientGain).connect(master);
      ambSrc.start();

      // Subtle distant evening generator hum after dark
      genOsc = ctx.createOscillator();
      genOsc.type = 'triangle';
      genOsc.frequency.value = 57;
      const genFilter = ctx.createBiquadFilter();
      genFilter.type = 'lowpass';
      genFilter.frequency.value = 140;
      genGain = ctx.createGain();
      genGain.gain.value = 0;
      genOsc.connect(genFilter).connect(genGain).connect(master);
      genOsc.start();

      return true;
    } catch {
      ctx = null;
      return false;
    }
  }

  function unlock() {
    if (!enabled) return false;
    if (!ensureGraph()) return false;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (master) master.gain.setTargetAtTime(0.85, ctx.currentTime, 0.04);
    return true;
  }

  function setEnabled(next) {
    enabled = Boolean(next);
    writeStoredPreference(enabled);
    if (enabled) {
      if (unlock()) playSfx('ui', 540);
    } else if (ctx && master) {
      const now = ctx.currentTime;
      master.gain.setTargetAtTime(0, now, 0.04);
      motorGain?.gain.setTargetAtTime(0, now, 0.04);
      roadGain?.gain.setTargetAtTime(0, now, 0.04);
      ambientGain?.gain.setTargetAtTime(0, now, 0.04);
      genGain?.gain.setTargetAtTime(0, now, 0.04);
    }
    return enabled;
  }

  function toggle() {
    return setEnabled(!enabled);
  }

  function tone(freq, dur = 0.15, vol = 0.1, wave = 'triangle', endFreq = freq * 0.82, delay = 0) {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    const start = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = wave;
    o.frequency.setValueAtTime(Math.max(25, freq), start);
    o.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), start + Math.max(0.02, dur));
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0008, start + Math.max(0.03, dur));
    o.connect(g).connect(master);
    o.start(start);
    o.stop(start + Math.max(0.04, dur) + 0.01);
  }

  function noiseBurst(dur = 0.16, vol = 0.12, filterFreq = 320, type = 'lowpass') {
    if (!enabled || !ctx || ctx.state !== 'running' || !noiseBuf) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(filterFreq, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter).connect(g).connect(master);
    src.start(now, Math.random() * 1.2, dur);
  }

  function playSfx(kind, param = 1) {
    if (!enabled) return;
    if (!ctx) unlock();
    if (!ctx || ctx.state !== 'running') return;

    switch (kind) {
      case 'ui':
        tone(typeof param === 'number' && param > 100 ? param : 520, 0.08, 0.06, 'triangle', 460);
        break;
      case 'park':
        noiseBurst(0.09, 0.08, 220, 'lowpass');
        tone(175, 0.09, 0.07, 'sine', 95);
        break;
      case 'doorOpen':
        noiseBurst(0.045, 0.06, 980, 'bandpass');
        tone(640, 0.055, 0.045, 'triangle', 420);
        tone(220, 0.09, 0.04, 'sine', 145, 0.035);
        break;
      case 'doorClose':
        noiseBurst(0.11, 0.13, 210, 'lowpass');
        tone(118, 0.12, 0.11, 'triangle', 54);
        tone(480, 0.04, 0.035, 'sine', 310, 0.02);
        break;
      case 'pickup':
        tone(440, 0.11, 0.08, 'triangle', 460, 0);
        tone(554, 0.13, 0.08, 'triangle', 580, 0.07);
        tone(659, 0.18, 0.08, 'triangle', 660, 0.14);
        break;
      case 'pay':
      case 'cash':
        tone(587, 0.1, 0.085, 'triangle', 587, 0);
        tone(880, 0.24, 0.09, 'sine', 880, 0.08);
        break;
      case 'phone':
        tone(698, 0.09, 0.065, 'sine', 700, 0);
        tone(932, 0.14, 0.065, 'sine', 932, 0.08);
        break;
      case 'horn': {
        const now = ctx.currentTime;
        if (now < hornStopAt) return;
        hornStopAt = now + 0.34;
        // Authentic dual-tone Abuja cab/sedan horn tap
        for (const delay of [0, 0.14]) {
          tone(392, 0.1, 0.075, 'sawtooth', 388, delay);
          tone(494, 0.1, 0.06, 'triangle', 490, delay);
        }
        break;
      }
      case 'impact': {
        const strength = Math.min(1.6, Math.max(0.25, (Number(param) || 8) / 16));
        noiseBurst(0.18 + strength * 0.1, 0.15 * strength, 360 + strength * 220, 'lowpass');
        tone(110, 0.22, 0.16 * strength, 'sawtooth', 42);
        break;
      }
      case 'crash':
        noiseBurst(0.5, 0.22, 520, 'lowpass');
        tone(135, 0.45, 0.18, 'sawtooth', 36);
        tone(95, 0.52, 0.14, 'triangle', 28, 0.05);
        break;
      case 'fail':
        tone(260, 0.18, 0.09, 'triangle', 220, 0);
        tone(165, 0.32, 0.1, 'sawtooth', 120, 0.14);
        break;
      case 'win':
        tone(523, 0.14, 0.09, 'triangle', 523, 0);
        tone(659, 0.15, 0.09, 'triangle', 659, 0.1);
        tone(784, 0.28, 0.1, 'sine', 784, 0.2);
        break;
      case 'breaker':
        if (param === 'tripped') {
          noiseBurst(0.14, 0.12, 420, 'bandpass');
          tone(150, 0.23, 0.11, 'sawtooth', 110);
        } else if (param === 'restored') {
          tone(520, 0.12, 0.08, 'triangle', 540, 0);
          tone(780, 0.26, 0.1, 'sine', 790, 0.09);
        } else {
          tone(518 + (Number(param) || 1) * 72, 0.15, 0.085, 'triangle', 560);
        }
        break;
      default:
        tone(520, 0.12, 0.07);
    }
  }

  function update(dt, {active = false, driving = false, speed = 0, walkSpeed = 0, drift = 0, throttle = false, braking = false, turn = 0, night = false} = {}) {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const absVel = Math.abs(speed);
    const engineOn = active && driving;

    const gear = absVel < 10 ? 1 : absVel < 19.5 ? 2 : 3;
    const bandRpm = gear === 1 ? 42 + absVel * 4.3 : gear === 2 ? 52 + (absVel - 10) * 3.7 : 61 + (absVel - 19.5) * 3.0;
    const targetFreq = engineOn ? bandRpm + (throttle ? 7.5 : 0) : 40;
    const targetFilter = engineOn ? 140 + (bandRpm - 38) * 3.4 + (throttle ? 48 : 0) : 120;
    const targetMotorGain = engineOn ? 0.02 + Math.min(0.032, absVel * 0.0014) + (throttle ? 0.008 : 0) : 0;
    motorA.frequency.setTargetAtTime(targetFreq, now, 0.07);
    motorB.frequency.setTargetAtTime(targetFreq * 2.01, now, 0.07);
    motorFilter.frequency.setTargetAtTime(targetFilter, now, 0.08);
    motorGain.gain.setTargetAtTime(targetMotorGain, now, 0.08);

    const lateralSlip = engineOn ? Math.min(1, Math.max(0, (drift - 0.8) / 4)) : 0;
    const brakeSlip = engineOn && absVel > 5 && (braking || Math.abs(turn) > 0.65) ? Math.min(1, (absVel - 5) / 14) : 0;
    const slip = Math.max(lateralSlip, brakeSlip);
    const roll = engineOn ? Math.min(1, absVel / 24) * 0.014 : 0;
    roadFilter.frequency.setTargetAtTime(slip > 0.15 ? 1280 : 480 + absVel * 18, now, 0.06);
    roadFilter.Q.setTargetAtTime(lateralSlip > 0.25 ? 2.4 : 0.9, now, 0.08);
    roadGain.gain.setTargetAtTime(roll + slip * (braking || lateralSlip > 0.25 ? 0.046 : 0.022), now, 0.06);

    if (active && !driving && walkSpeed > 0.35) {
      stepClock += dt * (walkSpeed > 3.1 ? 2.85 : 1.95);
      if (stepClock >= 1) {
        stepClock -= 1;
        noiseBurst(0.032, 0.022, 330, 'lowpass');
      }
    } else {
      stepClock = 0.65;
    }

    ambientFilter.frequency.setTargetAtTime(night ? 240 : 420, now, 0.25);
    ambientGain.gain.setTargetAtTime(active ? (night ? 0.009 : 0.014) : 0.004, now, 0.25);
    genGain.gain.setTargetAtTime(active && night ? 0.008 : 0, now, 0.35);

    if (active && night) {
      cricketClock += dt;
      if (cricketClock > 2.8) {
        cricketClock = 0;
        if (Math.random() < 0.65) {
          tone(3950, 0.03, 0.007, 'sine', 4100, 0);
          tone(4050, 0.03, 0.006, 'sine', 4150, 0.055);
        }
      }
    }
  }

  return {
    isEnabled: () => enabled,
    toggle,
    setEnabled,
    unlock,
    tone,
    playSfx,
    update,
  };
}
