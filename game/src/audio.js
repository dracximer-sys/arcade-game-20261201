// NEON VOID — audio.js
// All sound is synthesized with WebAudio — no audio files, no network.
// The context is created lazily on the first user gesture (browser
// autoplay policy), and everything is a no-op until then.

let ctx = null;
let muted = false;
let master = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.35;
  master.connect(ctx.destination);
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.35;
  return muted;
}

function tone({ freq = 440, end = null, dur = 0.12, type = 'square', vol = 0.5, when = 0 }) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (end) osc.frequency.exponentialRampToValueAtTime(Math.max(1, end), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain); gain.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noise({ dur = 0.25, vol = 0.5, low = 400 }) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = low;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  src.connect(filter); filter.connect(gain); gain.connect(master);
  src.start(t0);
}

export const sfx = {
  shoot() { tone({ freq: 880, end: 220, dur: 0.09, type: 'square', vol: 0.16 }); },
  explode() { noise({ dur: 0.3, vol: 0.5, low: 900 }); tone({ freq: 160, end: 40, dur: 0.3, type: 'sawtooth', vol: 0.3 }); },
  bigExplode() { noise({ dur: 0.7, vol: 0.7, low: 600 }); tone({ freq: 120, end: 30, dur: 0.6, type: 'sawtooth', vol: 0.4 }); },
  hit() { tone({ freq: 220, end: 60, dur: 0.25, type: 'sawtooth', vol: 0.5 }); noise({ dur: 0.2, vol: 0.4, low: 500 }); },
  powerup() { tone({ freq: 523, dur: 0.08, vol: 0.3 }); tone({ freq: 659, dur: 0.08, vol: 0.3, when: 0.08 }); tone({ freq: 784, dur: 0.14, vol: 0.3, when: 0.16 }); },
  waveClear() { tone({ freq: 392, dur: 0.1, vol: 0.3 }); tone({ freq: 523, dur: 0.1, vol: 0.3, when: 0.1 }); tone({ freq: 659, dur: 0.2, vol: 0.3, when: 0.2 }); },
  bossAlarm() { tone({ freq: 110, end: 220, dur: 0.5, type: 'sawtooth', vol: 0.35 }); tone({ freq: 110, end: 220, dur: 0.5, type: 'sawtooth', vol: 0.35, when: 0.55 }); },
  gameOver() { tone({ freq: 392, end: 98, dur: 0.9, type: 'triangle', vol: 0.4 }); },
};
