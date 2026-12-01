// All drawing: a pre-rendered starfield backdrop, neon vector sprites drawn fresh each
// frame, and the HUD + screens. The canvas is a fixed 1280x720 logical field scaled to fit
// the window, so the screenshots read the same at any window size.
import { FIELD, PALETTE, FONT, PLAYER } from './config.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_OVER = 3;

function makeBackdrop(random) {
  const off = document.createElement('canvas');
  off.width = FIELD.width;
  off.height = FIELD.height;
  const c = off.getContext('2d');
  const grad = c.createLinearGradient(0, 0, 0, FIELD.height);
  grad.addColorStop(0, PALETTE.backdrop);
  grad.addColorStop(0.55, PALETTE.nebulaA);
  grad.addColorStop(1, PALETTE.nebulaB);
  c.fillStyle = grad;
  c.fillRect(0, 0, FIELD.width, FIELD.height);
  // Nebula blobs.
  for (let i = 0; i < 7; i += 1) {
    const x = random() * FIELD.width;
    const y = random() * FIELD.height;
    const r = 140 + random() * 220;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    const colour = i % 2 === 0 ? 'rgba(84, 120, 255, 0.10)' : 'rgba(255, 122, 217, 0.07)';
    g.addColorStop(0, colour);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Stars, two depths.
  for (let i = 0; i < 220; i += 1) {
    const x = random() * FIELD.width;
    const y = random() * FIELD.height;
    const bright = random();
    c.fillStyle = bright > 0.92 ? '#ffffff' : PALETTE.star;
    c.globalAlpha = 0.35 + bright * 0.6;
    const size = bright > 0.96 ? 2.4 : 1.2;
    c.fillRect(x, y, size, size);
  }
  c.globalAlpha = 1;
  // Faint grid so motion reads at a glance.
  c.strokeStyle = PALETTE.grid;
  c.lineWidth = 1;
  for (let x = 0; x <= FIELD.width; x += 80) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x, FIELD.height);
    c.stroke();
  }
  for (let y = 0; y <= FIELD.height; y += 80) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(FIELD.width, y);
    c.stroke();
  }
  return off;
}

export function createRenderer(canvas, random) {
  const ctx = canvas.getContext('2d');
  const backdrop = makeBackdrop(random);
  let time = 0;

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    const w = Math.floor(FIELD.width * scale);
    const h = Math.floor(FIELD.height * scale);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
  }
  fit();
  window.addEventListener('resize', fit);

  function text(str, x, y, size, colour, align = 'center', weight = 700) {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.fillStyle = colour;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function drawSkiff(x, y, angle, colour, flame) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    if (flame > 0) {
      ctx.fillStyle = '#ffb13d';
      ctx.beginPath();
      ctx.moveTo(-14, 6);
      ctx.lineTo(-14 - flame * 14, 0);
      ctx.lineTo(-14, -6);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(-12, -11);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-12, 11);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0b1020';
    ctx.beginPath();
    ctx.arc(4, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eaff6a';
    ctx.beginPath();
    ctx.arc(5, 0, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSalvage(s) {
    ctx.save();
    ctx.translate(s.x, s.y);
    if (s.kind === 1) {
      // Core: gold hexagon, slowly spinning.
      ctx.rotate(s.spin);
      ctx.fillStyle = '#ffd94d';
      ctx.shadowColor = '#ffd94d';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        const px = Math.cos(a) * 13;
        const py = Math.sin(a) * 13;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#7a5b00';
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.kind === 2) {
      // Hot salvage: magenta diamond with a pulsing danger ring.
      const pulse = 1 + Math.sin(time * 6 + s.phase) * 0.18;
      ctx.strokeStyle = 'rgba(255, 77, 94, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 24 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(s.spin);
      ctx.fillStyle = '#ff7ad9';
      ctx.shadowColor = '#ff7ad9';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.lineTo(10, 0);
      ctx.lineTo(0, 13);
      ctx.lineTo(-10, 0);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
    } else {
      // Shard: cyan diamond.
      ctx.rotate(s.spin);
      ctx.fillStyle = '#54d8ff';
      ctx.shadowColor = '#54d8ff';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.lineTo(8, 0);
      ctx.lineTo(0, 11);
      ctx.lineTo(-8, 0);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }

  function drawMine(m) {
    const pulse = 1 + Math.sin(time * 5 + m.phase) * 0.12;
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.fillStyle = PALETTE.mineDark;
    ctx.strokeStyle = PALETTE.mine;
    ctx.lineWidth = 2;
    // Spikes.
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + m.phase * 0.1;
      ctx.moveTo(Math.cos(a) * 12, Math.sin(a) * 12);
      ctx.lineTo(Math.cos(a) * 22 * pulse, Math.sin(a) * 22 * pulse);
    }
    ctx.stroke();
    ctx.fillStyle = '#3d0a10';
    ctx.beginPath();
    ctx.arc(0, 0, 15 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.mine;
    ctx.stroke();
    ctx.fillStyle = '#ff8a94';
    ctx.beginPath();
    ctx.arc(-4, -4, 3, 0, Math.PI * 2);
    ctx.fill();
    // Blinking core.
    const blink = Math.sin(time * 5 + m.phase) > 0;
    ctx.fillStyle = blink ? '#ff2e42' : '#7a0d18';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawDrone(d) {
    ctx.save();
    ctx.translate(d.x, d.y);
    const angle = Math.atan2(d.vy, d.vx);
    ctx.rotate(angle);
    ctx.fillStyle = '#ff9a3d';
    ctx.shadowColor = '#ff9a3d';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-12, -12);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-12, 12);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ff2e42';
    ctx.beginPath();
    ctx.arc(6, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBolt(b) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(Math.atan2(b.vy, b.vx));
    ctx.fillStyle = PALETTE.bolt;
    ctx.shadowColor = PALETTE.bolt;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawLives(lives) {
    for (let i = 0; i < 3; i += 1) {
      const x = FIELD.width - 36 - i * 34;
      const y = 34;
      if (i < lives) drawSkiff(x, y, 0, PALETTE.skiff, 0);
      else {
        ctx.strokeStyle = 'rgba(139, 150, 184, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, 11, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x - 6, y - 6);
        ctx.lineTo(x + 6, y + 6);
        ctx.moveTo(x + 6, y - 6);
        ctx.lineTo(x - 6, y + 6);
        ctx.stroke();
      }
    }
    text('LIVES', FIELD.width - 36 - 3 * 34 - 8, 34, 13, PALETTE.muted, 'right', 600);
  }

  function drawHUD(state, best, screen) {
    // Top bar.
    ctx.fillStyle = 'rgba(7, 10, 24, 0.72)';
    ctx.fillRect(0, 0, FIELD.width, 64);
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, 64, FIELD.width, 2);
    // Wave, top-left.
    text(`WAVE ${state.wave}`, 28, 26, 22, PALETTE.banner, 'left');
    text(`WAVE ${state.wave} / 12`, 28, 50, 12, PALETTE.muted, 'left', 600);
    // Score, top-centre.
    text('SCORE', FIELD.width / 2, 18, 12, PALETTE.muted, 'center', 600);
    text(String(state.score), FIELD.width / 2, 42, 30, PALETTE.text);
    // Best, under the score.
    text(`BEST ${Math.max(best, state.score)}`, FIELD.width / 2, 58, 11, PALETTE.muted, 'center', 600);
    // Lives, top-right.
    drawLives(state.lives);
    // Combo meter under the top bar, centre.
    if (state.combo > 1) {
      const w = 180;
      const frac = state.comboTimer / 3;
      ctx.fillStyle = 'rgba(255, 217, 77, 0.2)';
      ctx.fillRect(FIELD.width / 2 - w / 2, 76, w, 8);
      ctx.fillStyle = '#ffd94d';
      ctx.fillRect(FIELD.width / 2 - w / 2, 76, w * Math.max(0, frac), 8);
      text(`COMBO x${Math.max(1, state.combo)}`, FIELD.width / 2, 98, 15, '#ffd94d');
    }
    // Wave banner, only while playing (a wave that starts as the run ends stays off the over screen).
    if (screen === SCREEN_PLAY && state.bannerTime > 0 && state.banner) {
      ctx.globalAlpha = Math.min(1, state.bannerTime);
      text(state.banner, FIELD.width / 2, 150, 34, PALETTE.banner);
      ctx.globalAlpha = 1;
    }
    // Death cause flash, only while still playing (the over screen names it itself).
    if (screen === SCREEN_PLAY && state.cause && state.player.invuln > 1.2) {
      ctx.globalAlpha = Math.min(1, (state.player.invuln - 1.2) * 3);
      text(state.cause, FIELD.width / 2, 200, 22, PALETTE.danger);
      ctx.globalAlpha = 1;
    }
  }

  function draw(state, screen, best) {
    time += 1 / 60;
    ctx.save();
    if (state.shake > 0) {
      const s = state.shake * 7;
      ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
    }
    ctx.drawImage(backdrop, 0, 0);
    for (const s of state.salvage) if (s.active) drawSalvage(s);
    for (const m of state.mines) if (m.active) drawMine(m);
    for (const d of state.drones) if (d.active) drawDrone(d);
    for (const b of state.bolts) if (b.active) drawBolt(b);
    for (const pt of state.particles) {
      if (!pt.active) continue;
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;
    const p = state.player;
    const blink = p.invuln > 0 && Math.floor(time * 12) % 2 === 0;
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) {
      if (!blink) {
        const angle = Math.atan2(p.vy, p.vx);
        const moving = Math.hypot(p.vx, p.vy) > 40;
        drawSkiff(p.x, p.y, moving ? angle : -Math.PI / 2, PALETTE.skiff, moving ? 1 : 0);
      }
    }
    ctx.restore();

    if (screen === SCREEN_TITLE) drawTitle(best);
    else if (screen === SCREEN_PAUSED) {
      drawHUD(state, best, screen);
      ctx.fillStyle = 'rgba(7, 10, 24, 0.72)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      text('PAUSED', FIELD.width / 2, 320, 56, PALETTE.text);
      text('P or ESC to resume  ·  M to mute', FIELD.width / 2, 380, 18, PALETTE.muted, 'center', 600);
    } else if (screen === SCREEN_OVER) {
      drawHUD(state, best, screen);
      drawOver(state, best);
    } else {
      drawHUD(state, best, screen);
    }
  }

  function drawTitle(best) {
    ctx.fillStyle = 'rgba(7, 10, 24, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text('SALVAGE RUN', FIELD.width / 2, 190, 84, PALETTE.text);
    text('A VOID-HARVEST ARCADE GAME', FIELD.width / 2, 250, 18, PALETTE.banner, 'center', 600);
    text('Steer with WASD or ARROWS  ·  SPACE or CLICK fires toward the mouse', FIELD.width / 2, 320, 19, PALETTE.text, 'center', 600);
    text('Collect salvage — chain pickups for COMBO x8', FIELD.width / 2, 356, 19, '#54d8ff', 'center', 600);
    text('Hot salvage beside a mine pays TRIPLE — if you dare', FIELD.width / 2, 388, 19, '#ff7ad9', 'center', 600);
    text('Shoot hunter drones · Never touch a mine · 3 skiffs', FIELD.width / 2, 420, 19, PALETTE.text, 'center', 600);
    const pulse = 0.65 + Math.sin(time * 4) * 0.35;
    ctx.globalAlpha = pulse;
    text('PRESS SPACE OR CLICK TO LAUNCH', FIELD.width / 2, 500, 24, PALETTE.banner);
    ctx.globalAlpha = 1;
    if (best > 0) text(`BEST SCORE  ${best}`, FIELD.width / 2, 556, 18, PALETTE.muted, 'center', 600);
    text('P pause · M mute', FIELD.width / 2, 640, 14, PALETTE.muted, 'center', 600);
  }

  function drawOver(state, best) {
    ctx.fillStyle = 'rgba(7, 10, 24, 0.78)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text('GAME OVER', FIELD.width / 2, 220, 72, PALETTE.danger);
    if (state.cause) text(state.cause, FIELD.width / 2, 288, 20, '#ff8a94', 'center', 600);
    text('FINAL SCORE', FIELD.width / 2, 360, 16, PALETTE.muted, 'center', 600);
    text(String(state.score), FIELD.width / 2, 412, 64, PALETTE.text);
    text(`WAVE REACHED  ${state.wave}    ·    BEST  ${Math.max(best, state.score)}`, FIELD.width / 2, 478, 18, PALETTE.muted, 'center', 600);
    if (state.score >= Math.max(best, state.score) && state.score > 0 && state.score > best) {
      text('NEW BEST!', FIELD.width / 2, 522, 22, PALETTE.banner);
    }
    const pulse = 0.65 + Math.sin(time * 4) * 0.35;
    ctx.globalAlpha = pulse;
    text('PRESS R OR SPACE TO FLY AGAIN', FIELD.width / 2, 580, 22, PALETTE.banner);
    ctx.globalAlpha = 1;
  }

  return { draw, fit };
}
