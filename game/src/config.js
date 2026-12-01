// NEON VOID — config.js
// Tuning, enemy table, wave script and scripted demo states for ?shot=.
// Every number lives here so the engine (game.js) stays pure logic.

export const W = 1280;
export const H = 720;
export const PLAY = { left: 24, right: W - 24, top: 70, bottom: H - 24 };

export const PLAYER = {
  radius: 16,
  speed: 340,          // px/s
  accel: 2600,
  friction: 2200,
  fireCooldown: 0.16, // s between shots (level 1)
  rapidCooldown: 0.09,
  bulletSpeed: 640,
  bulletDamage: 1,
  lives: 3,
  invuln: 2.0,         // s of mercy after a hit
  shieldTime: 8.0,     // s of shield power-up
};

// Enemy table: hp, score, speed, radius, fire interval (0 = never), color.
export const ENEMIES = {
  drone:  { hp: 1, score: 100, speed: 120, radius: 16, fire: 0,    color: '#ff2d78', glow: '#ff2d78' },
  weaver: { hp: 2, score: 150, speed: 170, radius: 15, fire: 1.6,  color: '#ffb020', glow: '#ffb020' },
  tank:   { hp: 6, score: 300, speed: 60,  radius: 26, fire: 2.2,  color: '#b14bff', glow: '#b14bff' },
  boss:   { hp: 90, score: 5000, speed: 46, radius: 58, fire: 0.9, color: '#ff3355', glow: '#ff3355' },
};

// How a wave is composed: [type, count] groups, spawned in sequence.
// Wave n adds a couple of drones; every 5th wave is a boss wave.
export function waveComposition(wave) {
  if (wave % 5 === 0) return [['boss', 1], ['drone', 4 + wave]];
  const comp = [['drone', 4 + wave]];
  if (wave >= 2) comp.push(['weaver', 1 + Math.floor(wave / 2)]);
  if (wave >= 3) comp.push(['tank', Math.floor(wave / 3)]);
  return comp;
}

export const POWERUPS = {
  spread: { color: '#37e6ff', label: 'SPREAD', weight: 3 },
  rapid:  { color: '#ffe14d', label: 'RAPID',  weight: 3 },
  shield: { color: '#4dff88', label: 'SHIELD', weight: 2 },
  life:   { color: '#ff6b9d', label: '1UP',    weight: 1 },
  star:   { color: '#ffffff', label: '+500',   weight: 2 },
};
export const POWERUP_DROP_CHANCE = 0.22; // per kill
export const COMBO_WINDOW = 3.0;         // s to keep the combo alive
export const COMBO_MAX = 8;

export const KEYS = {
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  up: ['ArrowUp', 'KeyW'],
  down: ['ArrowDown', 'KeyS'],
  fire: ['Space', 'KeyZ', 'KeyJ'],
  start: ['Enter'],
  restart: ['KeyR'],
  mute: ['KeyM'],
  pause: ['KeyP', 'Escape'],
};

// Scripted, fully deterministic states for the ?shot= demo modes.
// Same seed + same mode => same pixels, every run.
export const SHOT_STATES = {
  menu: {
    score: 0, wave: 1, lives: 3, combo: 0, mult: 1,
    player: { x: 640, y: 600 },
    enemies: [], bullets: [], ebullets: [], powerups: [], particles: [],
  },
  action: {
    score: 12500, wave: 3, lives: 3, combo: 12, mult: 4,
    player: { x: 640, y: 580 },
    enemies: [
      { type: 'drone', x: 300, y: 180, t: 0.4 },
      { type: 'drone', x: 520, y: 120, t: 1.1 },
      { type: 'weaver', x: 760, y: 200, t: 0.2 },
      { type: 'weaver', x: 980, y: 150, t: 0.9 },
      { type: 'tank', x: 420, y: 260, t: 0.0 },
      { type: 'drone', x: 1120, y: 220, t: 1.7 },
    ],
    bullets: [
      { x: 640, y: 520, vx: 0, vy: -640 },
      { x: 628, y: 500, vx: -70, vy: -630 },
      { x: 652, y: 500, vx: 70, vy: -630 },
      { x: 640, y: 440, vx: 0, vy: -640 },
    ],
    ebullets: [
      { x: 760, y: 260, vx: -40, vy: 260 },
      { x: 420, y: 320, vx: 30, vy: 280 },
      { x: 980, y: 210, vx: 60, vy: 250 },
    ],
    powerups: [
      { type: 'spread', x: 880, y: 420 },
      { type: 'star', x: 220, y: 380 },
    ],
    particles: [],
  },
  boss: {
    score: 48200, wave: 5, lives: 2, combo: 6, mult: 2,
    player: { x: 640, y: 600 },
    enemies: [
      { type: 'boss', x: 640, y: 170, t: 0.0 },
      { type: 'drone', x: 240, y: 300, t: 0.6 },
      { type: 'drone', x: 1040, y: 300, t: 1.2 },
    ],
    bullets: [
      { x: 640, y: 540, vx: 0, vy: -640 },
      { x: 626, y: 520, vx: -80, vy: -630 },
      { x: 654, y: 520, vx: 80, vy: -630 },
      { x: 640, y: 460, vx: 0, vy: -640 },
      { x: 612, y: 480, vx: -140, vy: -620 },
      { x: 668, y: 480, vx: 140, vy: -620 },
    ],
    ebullets: [
      { x: 600, y: 240, vx: -90, vy: 300 },
      { x: 640, y: 240, vx: 0, vy: 320 },
      { x: 680, y: 240, vx: 90, vy: 300 },
      { x: 560, y: 260, vx: -160, vy: 280 },
      { x: 720, y: 260, vx: 160, vy: 280 },
    ],
    powerups: [{ type: 'shield', x: 960, y: 480 }],
    particles: [],
  },
  over: {
    score: 31750, wave: 4, lives: 0, combo: 0, mult: 1,
    player: { x: 640, y: 600 },
    enemies: [
      { type: 'weaver', x: 380, y: 160, t: 0.5 },
      { type: 'tank', x: 900, y: 220, t: 0.0 },
    ],
    bullets: [], ebullets: [], powerups: [], particles: [],
  },
};
