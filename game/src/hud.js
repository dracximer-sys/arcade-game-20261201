// NEON VOID — hud.js
// Canvas HUD and screens: score / lives / wave / combo, boss HP bar,
// wave banners, title menu, pause and game-over screens.

import { W, H, ENEMIES, COMBO_MAX } from './config.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(5,5,20,0.72)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(55,230,255,0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w, h);
}

function livesIcons(ctx, x, y, lives) {
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.translate(x + i * 26, y);
    ctx.beginPath();
    ctx.moveTo(0, -8); ctx.lineTo(6, 5); ctx.lineTo(0, 2); ctx.lineTo(-6, 5);
    ctx.closePath();
    ctx.fillStyle = i < lives ? '#37e6ff' : 'rgba(55,230,255,0.18)';
    if (i < lives) { ctx.shadowColor = '#37e6ff'; ctx.shadowBlur = 8; }
    ctx.fill();
    ctx.restore();
  }
}

export function drawHUD(ctx, g) {
  const p = g.player;
  // Top bar.
  panel(ctx, 16, 12, 1248, 44);
  ctx.textBaseline = 'middle';

  // Score (left).
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8fa8d8';
  ctx.font = 'bold 12px monospace';
  ctx.fillText('SCORE', 32, 26);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px monospace';
  ctx.fillText(String(g.score).padStart(6, '0'), 32, 44);

  // Combo (next to score).
  if (g.combo >= 2) {
    ctx.fillStyle = '#ffe14d';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(`COMBO x${g.mult}`, 200, 40);
    ctx.fillStyle = '#ffb020';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(`${g.combo} KILLS`, 200, 26);
  }

  // Wave (center).
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8fa8d8';
  ctx.font = 'bold 12px monospace';
  ctx.fillText('WAVE', W / 2, 26);
  ctx.fillStyle = '#37e6ff';
  ctx.font = 'bold 22px monospace';
  ctx.fillText(String(g.wave), W / 2, 44);

  // Lives (right).
  ctx.textAlign = 'right';
  ctx.fillStyle = '#8fa8d8';
  ctx.font = 'bold 12px monospace';
  ctx.fillText('LIVES', W - 32, 26);
  livesIcons(ctx, W - 150, 42, p.lives);

  // Weapon / shield status line under the bar.
  ctx.textAlign = 'left';
  ctx.font = 'bold 13px monospace';
  let status = `WEAPON Lv${p.weapon}`;
  if (p.rapid > 0) status += `  ·  RAPID ${Math.ceil(p.rapid)}s`;
  if (p.shield > 0) status += `  ·  SHIELD ${Math.ceil(p.shield)}s`;
  ctx.fillStyle = '#4dff88';
  ctx.fillText(status, 32, 74);

  // Boss HP bar.
  if (g.boss) {
    const bw = 420, bx = (W - bw) / 2, by = 84;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff3355';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('⚠ VOID CRUISER ⚠', W / 2, by + 8);
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(bx, by + 18, bw, 12);
    ctx.fillStyle = '#ff3355';
    ctx.shadowColor = '#ff3355'; ctx.shadowBlur = 10;
    ctx.fillRect(bx, by + 18, bw * (g.boss.hp / g.boss.maxHp), 12);
    ctx.shadowBlur = 0;
  }

  // Wave intro banner.
  if (g.waveState === 'intro' && g.state === 'playing') {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 44px monospace';
    ctx.shadowColor = '#37e6ff'; ctx.shadowBlur = 24;
    ctx.fillText(`WAVE ${g.wave}`, W / 2, H / 2 - 20);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#8fa8d8';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(g.wave % 5 === 0 ? 'WARNING — BOSS INCOMING' : 'HOSTILES INBOUND', W / 2, H / 2 + 22);
  }
}

export function drawMenu(ctx, g) {
  ctx.fillStyle = 'rgba(3,3,12,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  // Title with neon glow.
  ctx.fillStyle = '#37e6ff';
  ctx.font = 'bold 84px monospace';
  ctx.shadowColor = '#37e6ff'; ctx.shadowBlur = 34;
  ctx.fillText('NEON VOID', W / 2, 240);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ff2d78';
  ctx.font = 'bold 24px monospace';
  ctx.shadowColor = '#ff2d78'; ctx.shadowBlur = 16;
  ctx.fillText('— ARCADE SPACE SHOOTER —', W / 2, 282);
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#dfe9ff';
  ctx.font = '18px monospace';
  ctx.fillText('Blast the swarm. Chain kills for combos. Survive the boss every 5th wave.', W / 2, 340);
  ctx.fillText('Grab power-ups: SPREAD · RAPID · SHIELD · 1UP · ★ +500', W / 2, 370);

  // Controls card.
  panel(ctx, W / 2 - 260, 410, 520, 108);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('WASD / ARROWS — fly      SPACE — fire', W / 2, 442);
  ctx.fillText('P — pause      M — sound      R — restart', W / 2, 472);
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('PRESS ENTER TO LAUNCH', W / 2, 566);
  ctx.fillStyle = '#8fa8d8';
  ctx.font = '14px monospace';
  ctx.fillText('Best played in desktop Chrome · 1280×720 · sound on', W / 2, 606);
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(3,3,12,0.6)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 52px monospace';
  ctx.shadowColor = '#37e6ff'; ctx.shadowBlur = 20;
  ctx.fillText('PAUSED', W / 2, H / 2);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#8fa8d8';
  ctx.font = '16px monospace';
  ctx.fillText('Press P to resume', W / 2, H / 2 + 44);
}

export function drawGameOver(ctx, g) {
  ctx.fillStyle = 'rgba(10,2,8,0.62)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff3355';
  ctx.font = 'bold 64px monospace';
  ctx.shadowColor = '#ff3355'; ctx.shadowBlur = 28;
  ctx.fillText('GAME OVER', W / 2, 250);
  ctx.shadowBlur = 0;

  panel(ctx, W / 2 - 240, 300, 480, 150);
  ctx.fillStyle = '#8fa8d8';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('FINAL SCORE', W / 2, 330);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px monospace';
  ctx.fillText(String(g.score).padStart(6, '0'), W / 2, 372);
  ctx.fillStyle = '#dfe9ff';
  ctx.font = '16px monospace';
  ctx.fillText(`Wave ${g.wave}  ·  ${g.kills} kills  ·  ${g.shotsFired} shots fired`, W / 2, 414);

  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('PRESS R TO FLY AGAIN', W / 2, 510);
  ctx.fillStyle = '#8fa8d8';
  ctx.font = '14px monospace';
  ctx.fillText('Tip: keep the combo alive — every 4th kill raises the multiplier.', W / 2, 544);
}
