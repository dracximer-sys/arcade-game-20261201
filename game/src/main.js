// NEON VOID — main.js
// Wiring: fixed-step 60 Hz loop, keyboard input, ?shot= demo modes
// (one frozen frame, reproducible) and ?bench=1 throughput probe.

import { W, H, KEYS, SHOT_STATES } from './config.js';
import { createGame, startGame, step, applyShotState } from './game.js';
import { drawWorld } from './render.js';
import { drawHUD, drawMenu, drawPaused, drawGameOver } from './hud.js';
import { ensureAudio, toggleMute, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 7) || 7;
const shotMode = params.get('shot');
const bench = params.get('bench') === '1';

const g = createGame(seed);
const keys = new Set();
let prevState = g.state;
let prevKills = 0;
let prevWaveState = g.waveState;

function readInput() {
  const has = (list) => list.some((k) => keys.has(k));
  return {
    left: has(KEYS.left), right: has(KEYS.right),
    up: has(KEYS.up), down: has(KEYS.down),
    fire: has(KEYS.fire),
  };
}

function render() {
  ctx.clearRect(0, 0, W, H);
  drawWorld(ctx, g);
  if (g.state === 'menu') drawMenu(ctx, g);
  else {
    drawHUD(ctx, g);
    if (g.state === 'paused') drawPaused(ctx);
    if (g.state === 'over') drawGameOver(ctx, g);
  }
}

function playSounds() {
  // Edge-triggered sounds: only fire when the value actually changed.
  if (g.kills > prevKills) {
    const deadBoss = g.boss === null && prevWaveState === 'boss' && g.waveState !== 'boss';
    if (deadBoss) sfx.bigExplode(); else sfx.explode();
  }
  if (g.waveState === 'clear' && prevWaveState !== 'clear') sfx.waveClear();
  if (g.waveState === 'boss' && prevWaveState !== 'boss') sfx.bossAlarm();
  if (g.state === 'over' && prevState !== 'over') sfx.gameOver();
  prevKills = g.kills;
  prevWaveState = g.waveState;
  prevState = g.state;
}

const STEP = 1 / 60;
let acc = 0;
let last = performance.now();

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!g.shotMode && g.state === 'playing') {
    acc += dt;
    while (acc >= STEP) {
      const before = g.shotsFired;
      step(g, readInput(), STEP);
      if (g.shotsFired > before) sfx.shoot();
      acc -= STEP;
    }
    playSounds();
  }
  render();
  if (!bench) requestAnimationFrame(frame);
}

window.addEventListener('keydown', (ev) => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(ev.code)) ev.preventDefault();
  ensureAudio();
  keys.add(ev.code);
  if (KEYS.mute.includes(ev.code)) toggleMute();
  if (g.shotMode) return;
  if (KEYS.start.includes(ev.code) && g.state === 'menu') { startGame(g); return; }
  if (KEYS.restart.includes(ev.code) && (g.state === 'over' || g.state === 'playing')) { startGame(g); return; }
  if (KEYS.pause.includes(ev.code)) {
    if (g.state === 'playing') g.state = 'paused';
    else if (g.state === 'paused') g.state = 'playing';
  }
});
window.addEventListener('keyup', (ev) => keys.delete(ev.code));
window.addEventListener('blur', () => keys.clear());

// Mouse: click to start / restart, hold to fire.
canvas.addEventListener('mousedown', (ev) => {
  ensureAudio();
  if (g.shotMode) return;
  if (g.state === 'menu') { startGame(g); return; }
  if (g.state === 'over') { startGame(g); return; }
  keys.add('Space');
});
window.addEventListener('mouseup', () => keys.delete('Space'));

// Demo / bench modes.
if (shotMode) {
  applyShotState(g, shotMode, SHOT_STATES);
  // One frozen frame: draw once, never step, never animate.
  render();
} else if (bench) {
  // Throughput probe: 600 fixed steps + renders, timed, then stop.
  startGame(g);
  const t0 = performance.now();
  const input = { left: false, right: true, up: false, down: false, fire: true };
  for (let i = 0; i < 600; i++) { step(g, input, STEP); render(); }
  const ms = performance.now() - t0;
  document.title = `bench ${(600 / (ms / 1000)).toFixed(0)} fps`;
  const el = document.createElement('pre');
  el.id = 'bench';
  el.textContent = `bench ${ms.toFixed(0)} ms for 600 steps+render = ${(600 / (ms / 1000)).toFixed(1)} fps`;
  document.body.appendChild(el);
} else {
  requestAnimationFrame(frame);
}
