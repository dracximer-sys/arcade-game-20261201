// NEON VOID — game.js
// The engine: player, waves, enemies, bullets, power-ups, combo, boss,
// particles, starfield. Pure logic — no DOM, no canvas, no clock, no
// Math.random. Everything flows from the seeded RNG, so the same seed
// and the same inputs always produce the same game.

import { W, H, PLAY, PLAYER, ENEMIES, POWERUPS, POWERUP_DROP_CHANCE,
  COMBO_WINDOW, COMBO_MAX, waveComposition } from './config.js';
import { mulberry32, range, pickWeighted } from './rng.js';

export function createGame(seed = 7) {
  const rng = mulberry32(seed);
  // Fixed starfield: 3 parallax layers, generated once from the seed.
  const stars = [];
  for (let layer = 0; layer < 3; layer++) {
    for (let i = 0; i < 46 - layer * 10; i++) {
      stars.push({
        x: rng() * W, y: rng() * H,
        layer, size: 1 + layer * 0.9,
        tw: rng() * Math.PI * 2,
      });
    }
  }
  return {
    seed, rng, stars,
    state: 'menu',           // menu | playing | paused | over
    time: 0, shotMode: null,
    score: 0, hiScore: 0,
    wave: 1, waveState: 'intro', // intro | fighting | clear | boss
    waveTimer: 0, spawnQueue: [], spawnTimer: 0,
    kills: 0, shotsFired: 0,
    combo: 0, comboTimer: 0, mult: 1,
    player: freshPlayer(),
    enemies: [], bullets: [], ebullets: [], powerups: [], particles: [],
    floaters: [],            // floating score popups {x,y,text,life,color}
    boss: null,
    shake: 0,
    flash: 0,
  };
}

function freshPlayer() {
  return {
    x: W / 2, y: H - 120, vx: 0, vy: 0,
    lives: PLAYER.lives, weapon: 1, rapid: 0, shield: 0,
    cooldown: 0, invuln: 0, alive: true, thrust: 0,
  };
}

export function startGame(g) {
  g.state = 'playing';
  g.score = 0; g.wave = 1; g.kills = 0; g.shotsFired = 0;
  g.combo = 0; g.comboTimer = 0; g.mult = 1;
  g.player = freshPlayer();
  g.enemies = []; g.bullets = []; g.ebullets = [];
  g.powerups = []; g.particles = []; g.floaters = [];
  g.boss = null; g.shake = 0; g.flash = 0;
  beginWave(g, 1);
}

export function beginWave(g, wave) {
  g.wave = wave;
  g.waveState = 'intro';
  g.waveTimer = 1.6;
  g.spawnQueue = [];
  for (const [type, count] of waveComposition(wave)) {
    for (let i = 0; i < count; i++) g.spawnQueue.push(type);
  }
  g.spawnTimer = 0;
}

function spawnEnemy(g, type) {
  const def = ENEMIES[type];
  const margin = 60;
  const x = type === 'boss'
    ? W / 2
    : range(g.rng, PLAY.left + margin, PLAY.right - margin);
  const e = {
    type, x, y: type === 'boss' ? -80 : -40,
    hp: def.hp, maxHp: def.hp, t: range(g.rng, 0, Math.PI * 2),
    fireTimer: range(g.rng, 1, def.fire || 1),
    baseX: x, entered: false,
  };
  if (type === 'boss') { g.boss = e; g.waveState = 'boss'; }
  g.enemies.push(e);
  return e;
}

function firePlayer(g) {
  const p = g.player;
  const n = p.weapon; // 1, 2 or 3 parallel shots
  const spread = [-0.16, 0, 0.16];
  for (let i = 0; i < n; i++) {
    const a = n === 1 ? 0 : spread[i];
    g.bullets.push({
      x: p.x, y: p.y - 20,
      vx: Math.sin(a) * PLAYER.bulletSpeed,
      vy: -Math.cos(a) * PLAYER.bulletSpeed,
    });
  }
  g.shotsFired += n;
  p.cooldown = p.rapid > 0 ? PLAYER.rapidCooldown : PLAYER.fireCooldown;
}

function fireEnemy(g, e) {
  const def = ENEMIES[e.type];
  if (e.type === 'boss') {
    // 5-way fan, aimed slightly at the player.
    for (let i = -2; i <= 2; i++) {
      g.ebullets.push({
        x: e.x, y: e.y + 40,
        vx: i * 90 + (g.player.x - e.x) * 0.08,
        vy: 300,
      });
    }
    return;
  }
  const dx = g.player.x - e.x, dy = g.player.y - e.y;
  const d = Math.hypot(dx, dy) || 1;
  const speed = 260;
  g.ebullets.push({ x: e.x, y: e.y + 14, vx: (dx / d) * speed, vy: (dy / d) * speed });
}

function explode(g, x, y, color, count, speed = 220) {
  for (let i = 0; i < count; i++) {
    const a = g.rng() * Math.PI * 2;
    const s = range(g.rng, speed * 0.3, speed);
    g.particles.push({
      x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
      life: range(g.rng, 0.35, 0.8), maxLife: 0.8,
      size: range(g.rng, 2, 5), color,
    });
  }
  g.shake = Math.min(g.shake + 6, 14);
}

function addScore(g, base, x, y) {
  const pts = base * g.mult;
  g.score += pts;
  g.floaters.push({ x, y, text: `+${pts}`, life: 0.9, color: '#ffe14d' });
  return pts;
}

function registerKill(g, e) {
  g.kills++;
  g.combo++;
  g.comboTimer = COMBO_WINDOW;
  g.mult = Math.min(1 + Math.floor(g.combo / 4), COMBO_MAX);
  addScore(g, ENEMIES[e.type].score, e.x, e.y);
  explode(g, e.x, e.y, ENEMIES[e.type].glow, e.type === 'boss' ? 60 : 18, e.type === 'boss' ? 380 : 220);
  if (e.type === 'boss') {
    g.flash = 0.35; g.boss = null;
    g.floaters.push({ x: W / 2, y: H / 2 - 40, text: 'BOSS DOWN! +BONUS', life: 1.6, color: '#ff3355' });
    g.score += 1000 * g.wave; // boss clear bonus
  }
  // Power-up drop.
  if (g.rng() < POWERUP_DROP_CHANCE) {
    const type = pickWeighted(g.rng, Object.entries(POWERUPS).map(([k, v]) => [k, v.weight]));
    g.powerups.push({ type, x: e.x, y: e.y, t: 0 });
  }
}

function applyPowerup(g, type) {
  const p = g.player;
  if (type === 'spread') p.weapon = Math.min(3, p.weapon + 1);
  else if (type === 'rapid') p.rapid = 10;
  else if (type === 'shield') p.shield = PLAYER.shieldTime;
  else if (type === 'life') p.lives = Math.min(5, p.lives + 1);
  else if (type === 'star') addScore(g, 500, p.x, p.y - 30);
  g.floaters.push({
    x: p.x, y: p.y - 44,
    text: POWERUPS[type].label, life: 1.1, color: POWERUPS[type].color,
  });
}

function hurtPlayer(g) {
  const p = g.player;
  if (p.invuln > 0 || p.shield > 0 || !p.alive) return;
  p.lives--;
  p.invuln = PLAYER.invuln;
  p.weapon = 1; p.rapid = 0;
  g.combo = 0; g.mult = 1; g.comboTimer = 0;
  g.flash = 0.3;
  explode(g, p.x, p.y, '#37e6ff', 26, 300);
  if (p.lives <= 0) {
    p.alive = false;
    g.state = 'over';
    if (g.score > g.hiScore) g.hiScore = g.score;
    explode(g, p.x, p.y, '#37e6ff', 70, 420);
  }
}

function dist2(ax, ay, bx, by) {
  const dx = ax - bx, dy = ay - by;
  return dx * dx + dy * dy;
}

// One fixed step (dt seconds). Input: {left,right,up,down,fire}.
export function step(g, input, dt) {
  if (g.state !== 'playing') return;
  g.time += dt;
  const p = g.player;

  // --- combo decay ---
  if (g.comboTimer > 0) {
    g.comboTimer -= dt;
    if (g.comboTimer <= 0) { g.combo = 0; g.mult = 1; }
  }
  if (p.cooldown > 0) p.cooldown -= dt;
  if (p.invuln > 0) p.invuln -= dt;
  if (p.rapid > 0) p.rapid -= dt;
  if (p.shield > 0) p.shield -= dt;
  if (g.shake > 0) g.shake = Math.max(0, g.shake - dt * 30);
  if (g.flash > 0) g.flash = Math.max(0, g.flash - dt);

  // --- player movement ---
  if (p.alive) {
    const ax = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const ay = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    p.vx += ax * PLAYER.accel * dt;
    p.vy += ay * PLAYER.accel * dt;
    // friction when no input on an axis
    if (ax === 0) p.vx -= Math.sign(p.vx) * Math.min(Math.abs(p.vx), PLAYER.friction * dt);
    if (ay === 0) p.vy -= Math.sign(p.vy) * Math.min(Math.abs(p.vy), PLAYER.friction * dt);
    const sp = Math.hypot(p.vx, p.vy);
    if (sp > PLAYER.speed) { p.vx = (p.vx / sp) * PLAYER.speed; p.vy = (p.vy / sp) * PLAYER.speed; }
    p.x = Math.min(PLAY.right, Math.max(PLAY.left, p.x + p.vx * dt));
    p.y = Math.min(PLAY.bottom, Math.max(PLAY.top, p.y + p.vy * dt));
    p.thrust = ax !== 0 || ay !== 0 ? 1 : 0;
    if (input.fire && p.cooldown <= 0) firePlayer(g);
  }

  // --- wave flow ---
  if (g.waveState === 'intro') {
    g.waveTimer -= dt;
    if (g.waveTimer <= 0) g.waveState = 'fighting';
  } else if (g.waveState === 'fighting' || g.waveState === 'boss') {
    if (g.spawnQueue.length > 0) {
      g.spawnTimer -= dt;
      if (g.spawnTimer <= 0) {
        spawnEnemy(g, g.spawnQueue.shift());
        g.spawnTimer = 0.55;
      }
    } else if (g.enemies.length === 0) {
      g.waveState = 'clear';
      g.waveTimer = 2.0;
      g.score += 250 * g.wave; // wave clear bonus
      g.floaters.push({ x: W / 2, y: H / 2 - 60, text: `WAVE ${g.wave} CLEAR  +${250 * g.wave}`, life: 1.8, color: '#4dff88' });
    }
  } else if (g.waveState === 'clear') {
    g.waveTimer -= dt;
    if (g.waveTimer <= 0) beginWave(g, g.wave + 1);
  }

  // --- enemies ---
  for (const e of g.enemies) {
    const def = ENEMIES[e.type];
    e.t += dt;
    if (!e.entered) {
      const targetY = e.type === 'boss' ? 150 : range(g.rng, 90, 260);
      e.y += def.speed * 2.2 * dt;
      if (e.y >= targetY) { e.entered = true; e.baseY = targetY; }
    } else if (e.type === 'drone') {
      e.y += def.speed * 0.35 * dt;
      e.x = e.baseX + Math.sin(e.t * 1.6) * 70;
      if (e.y > H + 40) e.dead = true; // slipped past: no score, small combo break
    } else if (e.type === 'weaver') {
      e.y += def.speed * 0.55 * dt;
      e.x = e.baseX + Math.sin(e.t * 3.2) * 130;
      if (e.y > H + 40) e.dead = true;
    } else if (e.type === 'tank') {
      e.y += def.speed * 0.3 * dt;
      e.x = e.baseX + Math.sin(e.t * 0.8) * 40;
      if (e.y > H + 40) e.dead = true;
    } else if (e.type === 'boss') {
      e.x = W / 2 + Math.sin(e.t * 0.7) * 320;
      e.y = 150 + Math.sin(e.t * 1.3) * 26;
    }
    if (def.fire > 0 && e.entered) {
      e.fireTimer -= dt;
      if (e.fireTimer <= 0) { fireEnemy(g, e); e.fireTimer = def.fire * range(g.rng, 0.85, 1.2); }
    }
    // touch damage
    if (p.alive && p.invuln <= 0 && p.shield <= 0) {
      const rr = def.radius + PLAYER.radius - 4;
      if (dist2(e.x, e.y, p.x, p.y) < rr * rr) {
        e.hp -= 2; // ramming damages the enemy too
        if (e.hp <= 0) { e.dead = true; registerKill(g, e); }
        hurtPlayer(g);
      }
    }
  }

  // --- player bullets ---
  for (const b of g.bullets) {
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.y < -20 || b.x < -20 || b.x > W + 20) { b.dead = true; continue; }
    for (const e of g.enemies) {
      if (e.dead) continue;
      const rr = ENEMIES[e.type].radius + 6;
      if (dist2(b.x, b.y, e.x, e.y) < rr * rr) {
        b.dead = true;
        e.hp -= PLAYER.bulletDamage;
        explode(g, b.x, b.y, '#ffe14d', 3, 120);
        if (e.hp <= 0) { e.dead = true; registerKill(g, e); }
        break;
      }
    }
  }

  // --- enemy bullets ---
  for (const b of g.ebullets) {
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.y < -20 || b.y > H + 20 || b.x < -20 || b.x > W + 20) { b.dead = true; continue; }
    if (p.alive && p.shield <= 0 && p.invuln <= 0) {
      const rr = PLAYER.radius + 5;
      if (dist2(b.x, b.y, p.x, p.y) < rr * rr) { b.dead = true; hurtPlayer(g); }
    } else if (p.shield > 0) {
      const rr = PLAYER.radius + 16;
      if (dist2(b.x, b.y, p.x, p.y) < rr * rr) {
        b.dead = true;
        explode(g, b.x, b.y, '#4dff88', 4, 140);
      }
    }
  }

  // --- power-ups ---
  for (const u of g.powerups) {
    u.t += dt;
    u.y += 90 * dt;
    u.x += Math.sin(u.t * 2) * 20 * dt;
    if (u.y > H + 20) { u.dead = true; continue; }
    if (p.alive) {
      const rr = PLAYER.radius + 18;
      if (dist2(u.x, u.y, p.x, p.y) < rr * rr) { u.dead = true; applyPowerup(g, u.type); }
    }
  }

  // --- particles / floaters / star twinkle ---
  for (const pt of g.particles) {
    pt.x += pt.vx * dt; pt.y += pt.vy * dt;
    pt.vx *= 0.985; pt.vy *= 0.985;
    pt.life -= dt;
    if (pt.life <= 0) pt.dead = true;
  }
  for (const f of g.floaters) { f.y -= 34 * dt; f.life -= dt; if (f.life <= 0) f.dead = true; }
  for (const s of g.stars) { s.y += (18 + s.layer * 26) * dt; if (s.y > H) { s.y = -4; s.x = g.rng() * W; } s.tw += dt * 2; }

  // sweep dead
  g.enemies = g.enemies.filter((e) => !e.dead);
  g.bullets = g.bullets.filter((b) => !b.dead);
  g.ebullets = g.ebullets.filter((b) => !b.dead);
  g.powerups = g.powerups.filter((u) => !u.dead);
  g.particles = g.particles.filter((p) => !p.dead);
  g.floaters = g.floaters.filter((f) => !f.dead);
}

// Build a frozen demo state for ?shot=menu|action|boss|over.
// The state is rendered once and never stepped, so the pixels are fixed.
export function applyShotState(g, mode, shotStates) {
  const stateName = { menu: 'menu', action: 'playing', boss: 'playing', over: 'over' }[mode];
  const src = shotStates[mode];
  if (!stateName || !src) return false;
  g.shotMode = mode;
  g.state = stateName;
  g.score = src.score; g.wave = src.wave;
  g.combo = src.combo; g.mult = src.mult;
  g.player = freshPlayer();
  g.player.x = src.player.x; g.player.y = src.player.y;
  g.player.lives = src.lives;
  g.player.alive = mode !== 'over';
  if (mode === 'over') { g.kills = 47; g.shotsFired = 312; } // a real-feeling final run
  g.player.weapon = mode === 'action' || mode === 'boss' ? 3 : 1;
  g.player.shield = mode === 'boss' ? 4 : 0;
  g.waveState = mode === 'boss' ? 'boss' : 'fighting';
  g.enemies = src.enemies.map((e) => ({
    type: e.type, x: e.x, y: e.y, t: e.t,
    hp: ENEMIES[e.type].hp, maxHp: ENEMIES[e.type].hp,
    fireTimer: 1.2, baseX: e.x, baseY: e.y, entered: true,
  }));
  g.boss = g.enemies.find((e) => e.type === 'boss') ?? null;
  if (g.boss) g.boss.hp = Math.round(ENEMIES.boss.hp * 0.55); // boss already hurt
  g.bullets = src.bullets.map((b) => ({ ...b }));
  g.ebullets = src.ebullets.map((b) => ({ ...b }));
  g.powerups = src.powerups.map((u) => ({ ...u, t: 0 }));
  g.particles = [];
  g.floaters = mode === 'boss'
    ? [{ x: W / 2, y: 300, text: 'WAVE 5 — BOSS', life: 2, color: '#ff3355' }]
    : mode === 'action'
      ? [{ x: 640, y: 300, text: '+400', life: 1, color: '#ffe14d' }]
      : [];
  return true;
}
