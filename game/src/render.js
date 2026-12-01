// NEON VOID — render.js
// All canvas art: neon starfield, player ship, enemies, bullets,
// power-ups, particles, boss. No images, no fonts from the network —
// every pixel is drawn in code.

import { W, H, PLAY, PLAYER, ENEMIES, POWERUPS } from './config.js';

function glow(ctx, color, blur) {
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
}

export function drawBackground(ctx, g) {
  // Deep-space gradient.
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#050514');
  grad.addColorStop(0.55, '#0a0a26');
  grad.addColorStop(1, '#12041f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Nebula blobs (fixed positions, cheap radial gradients).
  nebula(ctx, 220, 180, 260, 'rgba(177,75,255,0.10)');
  nebula(ctx, 1050, 520, 300, 'rgba(255,45,120,0.08)');
  nebula(ctx, 700, 90, 200, 'rgba(55,230,255,0.07)');

  // Parallax starfield with twinkle.
  for (const s of g.stars) {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(s.tw));
    ctx.globalAlpha = a * (0.4 + s.layer * 0.3);
    ctx.fillStyle = s.layer === 2 ? '#cfe9ff' : '#8fa8d8';
    ctx.fillRect(s.x, s.y, s.size, s.size);
  }
  ctx.globalAlpha = 1;

  // Playfield frame.
  ctx.strokeStyle = 'rgba(55,230,255,0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(PLAY.left - 8, PLAY.top - 8, PLAY.right - PLAY.left + 16, PLAY.bottom - PLAY.top + 16);
}

function nebula(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function drawShip(ctx, p, time) {
  ctx.save();
  ctx.translate(p.x, p.y);
  // Engine flame (flickers with thrust).
  const flame = p.thrust ? 14 + Math.sin(time * 40) * 5 : 8;
  ctx.beginPath();
  ctx.moveTo(-7, 14); ctx.lineTo(0, 14 + flame); ctx.lineTo(7, 14);
  ctx.closePath();
  ctx.fillStyle = '#ffb020';
  glow(ctx, '#ff7a00', 14);
  ctx.fill();
  // Hull: sleek arrow ship.
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(13, 10);
  ctx.lineTo(6, 16);
  ctx.lineTo(0, 10);
  ctx.lineTo(-6, 16);
  ctx.lineTo(-13, 10);
  ctx.closePath();
  const body = ctx.createLinearGradient(0, -22, 0, 16);
  body.addColorStop(0, '#eafcff');
  body.addColorStop(0.5, '#37e6ff');
  body.addColorStop(1, '#0e7fa8');
  ctx.fillStyle = body;
  glow(ctx, '#37e6ff', 18);
  ctx.fill();
  // Cockpit.
  ctx.beginPath();
  ctx.arc(0, -4, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  glow(ctx, '#ffffff', 10);
  ctx.fill();
  ctx.restore();
  // Shield ring.
  if (p.shield > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(p.x, p.y, 30 + Math.sin(time * 6) * 2, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(77,255,136,0.85)';
    ctx.lineWidth = 3;
    glow(ctx, '#4dff88', 16);
    ctx.stroke();
    ctx.restore();
  }
  // Invulnerability blink ring.
  if (p.invuln > 0 && Math.floor(time * 12) % 2 === 0) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 24, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
}

function drawEnemy(ctx, e, time) {
  const def = ENEMIES[e.type];
  ctx.save();
  ctx.translate(e.x, e.y);
  glow(ctx, def.glow, 16);
  if (e.type === 'drone') {
    ctx.rotate(Math.sin(e.t * 2) * 0.15);
    ctx.beginPath();
    ctx.moveTo(0, 14); ctx.lineTo(12, -8); ctx.lineTo(0, -2); ctx.lineTo(-12, -8);
    ctx.closePath();
    ctx.fillStyle = def.color;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  } else if (e.type === 'weaver') {
    ctx.rotate(Math.sin(e.t * 3) * 0.35);
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 16 : 7;
      ctx[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = def.color;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#1a0500';
    ctx.fill();
  } else if (e.type === 'tank') {
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fillStyle = '#2a0a4a';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = def.color;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fillStyle = def.color;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  } else if (e.type === 'boss') {
    // Big cruiser: layered hull + rotating ring + core.
    ctx.rotate(Math.sin(e.t * 0.8) * 0.05);
    ctx.beginPath();
    ctx.moveTo(0, 52);
    ctx.lineTo(52, 10);
    ctx.lineTo(38, -34);
    ctx.lineTo(0, -52);
    ctx.lineTo(-38, -34);
    ctx.lineTo(-52, 10);
    ctx.closePath();
    ctx.fillStyle = '#3a0410';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = def.color;
    ctx.stroke();
    ctx.save();
    ctx.rotate(time * 0.9);
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,51,85,0.7)';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    ctx.stroke();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(0, 0, 15 + Math.sin(time * 5) * 2, 0, Math.PI * 2);
    ctx.fillStyle = '#ff8899';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }
  ctx.restore();
  // Mini HP bar for damaged non-boss enemies.
  if (e.type !== 'boss' && e.hp < e.maxHp) {
    const w = 30;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(e.x - w / 2, e.y - ENEMIES[e.type].radius - 12, w, 4);
    ctx.fillStyle = '#ff3355';
    ctx.fillRect(e.x - w / 2, e.y - ENEMIES[e.type].radius - 12, (w * e.hp) / e.maxHp, 4);
  }
}

function drawPowerup(ctx, u, time) {
  const def = POWERUPS[u.type];
  const bob = Math.sin(u.t * 4) * 3;
  ctx.save();
  ctx.translate(u.x, u.y + bob);
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(5,5,20,0.85)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = def.color;
  glow(ctx, def.color, 14);
  ctx.stroke();
  ctx.fillStyle = def.color;
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const label = u.type === 'life' ? '1UP' : u.type === 'star' ? '★' : u.type.slice(0, 2).toUpperCase();
  ctx.fillText(label, 0, 1);
  ctx.restore();
}

export function drawWorld(ctx, g) {
  const shakeX = g.shake > 0 ? (Math.random() - 0.5) * g.shake : 0;
  const shakeY = g.shake > 0 ? (Math.random() - 0.5) * g.shake : 0;
  ctx.save();
  ctx.translate(shakeX, shakeY);
  drawBackground(ctx, g);

  // Power-ups (under ships).
  for (const u of g.powerups) drawPowerup(ctx, u, g.time);
  // Enemies.
  for (const e of g.enemies) drawEnemy(ctx, e, g.time);
  // Player bullets: bright cyan bolts.
  for (const b of g.bullets) {
    ctx.save();
    glow(ctx, '#37e6ff', 10);
    ctx.strokeStyle = '#bff6ff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x - b.vx * 0.02, b.y - b.vy * 0.02);
    ctx.stroke();
    ctx.restore();
  }
  // Enemy bullets: hot pink orbs.
  for (const b of g.ebullets) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(b.x, b.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#ff2d78';
    glow(ctx, '#ff2d78', 12);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(b.x, b.y, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();
  }
  // Player ship.
  if (g.player.alive && g.state !== 'menu') drawShip(ctx, g.player, g.time);
  // Particles.
  for (const pt of g.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Floating score popups.
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  for (const f of g.floaters) {
    ctx.globalAlpha = Math.min(1, f.life);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // Damage flash.
  if (g.flash > 0) {
    ctx.fillStyle = `rgba(255,45,90,${g.flash * 0.5})`;
    ctx.fillRect(0, 0, W, H);
  }
}
