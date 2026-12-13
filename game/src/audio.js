// Tiny WebAudio synth: no files, every sound is an oscillator or noise burst.
let ctx = null;
let muted = false;

export function setMuted(v) { muted = v; }
export function isMuted() { return muted; }

function ac() {
  if (muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch { return null; }
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const c = ac(); if (!c) return;
  const t0 = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0); o.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain = 0.08, freq = 900) {
  const c = ac(); if (!c) return;
  const n = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, n, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination);
  src.start();
}

export const sfx = {
  cast() { tone(320, 0.28, 'sine', 0.05, 880); noiseBurst(0.18, 0.03, 1600); },
  plop() { tone(420, 0.16, 'sine', 0.14, 110); noiseBurst(0.12, 0.05, 700); },
  nibble() { tone(740, 0.07, 'triangle', 0.06); },
  bite() { tone(980, 0.12, 'square', 0.07); tone(1240, 0.16, 'square', 0.07, null, 0.09); },
  hook() { tone(520, 0.14, 'triangle', 0.12, 900); },
  reel() { noiseBurst(0.07, 0.035, 2400); },
  splash() { noiseBurst(0.35, 0.12, 600); tone(240, 0.3, 'sine', 0.08, 90); },
  caught() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.11, null, i * 0.09)); },
  snap() { noiseBurst(0.08, 0.16, 3200); tone(1400, 0.2, 'sawtooth', 0.05, 200); },
  coin() { tone(1320, 0.1, 'square', 0.05); tone(1760, 0.18, 'square', 0.05, null, 0.07); },
  ui() { tone(660, 0.06, 'triangle', 0.05); },
};
