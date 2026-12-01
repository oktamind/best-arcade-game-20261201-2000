// The simulation: the skiff, drifting salvage, mines, hunter drones, bolts and particles.
// Fixed 1/60 s steps, pooled entities, no allocation in the hot loop. Everything the renderer
// paints comes from `state`; everything the loop needs to know comes back as event bits.
import {
  BOLT, COMBO, DRONE, FIELD, LIVES, MINE, PLAYER, POOL, SALVAGE, STEP, WAVE,
} from './config.js';

export const EVENT_PICKUP = 1;
export const EVENT_HIT = 2;
export const EVENT_OVER = 4;
export const EVENT_DRONE_DOWN = 8;
export const EVENT_WAVE = 16;
export const EVENT_MINE_DOWN = 32;

const KIND_SHARD = 0;
const KIND_CORE = 1;
const KIND_HOT = 2;

function makePool(size, make) {
  const pool = [];
  for (let i = 0; i < size; i += 1) pool.push(make());
  return pool;
}

function freeSlot(pool) {
  for (let i = 0; i < pool.length; i += 1) {
    if (!pool[i].active) return pool[i];
  }
  return null;
}

function circleHit(ax, ay, ar, bx, by, br) {
  const dx = ax - bx;
  const dy = ay - by;
  const r = ar + br;
  return dx * dx + dy * dy < r * r;
}

export function createWorld(random) {
  const state = {
    player: { x: FIELD.width / 2, y: 600, vx: 0, vy: 0, invuln: 0, fireCooldown: 0 },
    score: 0,
    lives: LIVES,
    wave: 1,
    waveTime: 0,
    combo: 0,
    comboTimer: 0,
    banner: '',
    bannerTime: 0,
    cause: '',
    shake: 0,
    salvage: makePool(POOL.salvage, () => ({ active: false, x: 0, y: 0, kind: 0, phase: 0, spin: 0 })),
    mines: makePool(POOL.mines, () => ({ active: false, x: 0, y: 0, vx: 0, phase: 0 })),
    drones: makePool(POOL.drones, () => ({ active: false, x: 0, y: 0, vx: 0, vy: 0 })),
    bolts: makePool(POOL.bolts, () => ({ active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0 })),
    particles: makePool(POOL.particles, () => ({
      active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, size: 2, color: '#fff',
    })),
  };
  let salvageTimer = 0.3;
  let mineTimer = 1.6;
  let droneTimer = 5;

  function burst(x, y, color, count, speed) {
    let made = 0;
    for (let i = 0; i < state.particles.length && made < count; i += 1) {
      const p = state.particles[i];
      if (p.active) continue;
      const angle = random.next() * Math.PI * 2;
      const v = speed * (0.3 + random.next() * 0.7);
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * v;
      p.vy = Math.sin(angle) * v;
      p.maxLife = 0.35 + random.next() * 0.45;
      p.life = p.maxLife;
      p.size = 2 + random.next() * 3;
      p.color = color;
      made += 1;
    }
  }

  function spawnSalvage(hotNear) {
    const s = freeSlot(state.salvage);
    if (!s) return;
    s.active = true;
    s.phase = random.next() * Math.PI * 2;
    s.spin = random.next() * Math.PI * 2;
    if (hotNear) {
      s.kind = KIND_HOT;
      s.x = Math.min(FIELD.width - 40, Math.max(40, hotNear.x + random.range(-70, 70)));
      s.y = hotNear.y - random.range(30, 90);
    } else {
      s.kind = random.next() < SALVAGE.coreChance ? KIND_CORE : KIND_SHARD;
      s.x = random.range(40, FIELD.width - 40);
      s.y = -24;
      // A third of spawns arrive as a small cluster, so the field stays busy.
      if (random.next() < SALVAGE.clusterChance) {
        for (let i = 0; i < 2; i += 1) {
          const extra = freeSlot(state.salvage);
          if (!extra) break;
          extra.active = true;
          extra.kind = KIND_SHARD;
          extra.x = Math.min(FIELD.width - 40, Math.max(40, s.x + random.range(-70, 70)));
          extra.y = s.y - random.range(10, 50);
          extra.phase = random.next() * Math.PI * 2;
          extra.spin = random.next() * Math.PI * 2;
        }
      }
    }
  }

  function spawnMine() {
    const m = freeSlot(state.mines);
    if (!m) return;
    m.active = true;
    m.x = random.range(50, FIELD.width - 50);
    m.y = -24;
    m.vx = random.range(-26, 26);
    m.phase = random.next() * Math.PI * 2;
    // Hot salvage drifts beside some mines: triple points for whoever dares grab it.
    if (random.next() < 0.45) spawnSalvage(m);
  }

  function spawnDrone() {
    const d = freeSlot(state.drones);
    if (!d) return;
    const fromLeft = random.next() < 0.5;
    d.active = true;
    d.x = fromLeft ? -24 : FIELD.width + 24;
    d.y = random.range(70, FIELD.height - 160);
    d.vx = 0;
    d.vy = 0;
  }

  function fireBolt(aimX, aimY) {
    const b = freeSlot(state.bolts);
    if (!b) return;
    const p = state.player;
    const dx = aimX - p.x;
    const dy = aimY - p.y;
    const len = Math.hypot(dx, dy) || 1;
    b.active = true;
    b.x = p.x + (dx / len) * 22;
    b.y = p.y + (dy / len) * 22;
    b.vx = (dx / len) * PLAYER.boltSpeed;
    b.vy = (dy / len) * PLAYER.boltSpeed;
    b.life = BOLT.life;
  }

  function reset() {
    const p = state.player;
    p.x = FIELD.width / 2;
    p.y = 600;
    p.vx = 0;
    p.vy = 0;
    p.invuln = 0;
    p.fireCooldown = 0;
    state.score = 0;
    state.lives = LIVES;
    state.wave = 1;
    state.waveTime = 0;
    state.combo = 0;
    state.comboTimer = 0;
    state.banner = 'WAVE 1 — COLLECT THE SALVAGE';
    state.bannerTime = 2.2;
    state.cause = '';
    state.shake = 0;
    for (const pool of [state.salvage, state.mines, state.drones, state.bolts, state.particles]) {
      for (const e of pool) e.active = false;
    }
    salvageTimer = 0.2;
    mineTimer = 1.8;
    droneTimer = 6;
    for (let i = 0; i < 5; i += 1) {
      const s = freeSlot(state.salvage);
      if (!s) break;
      s.active = true;
      s.kind = KIND_SHARD;
      s.x = random.range(80, FIELD.width - 80);
      s.y = random.range(60, 320);
      s.phase = random.next() * Math.PI * 2;
      s.spin = random.next() * Math.PI * 2;
    }
  }

  function step(dt, steer, firing, aimX, aimY) {
    let events = 0;
    const p = state.player;
    const waveScale = Math.pow(0.92, state.wave - 1);

    // --- wave clock ---
    state.waveTime += dt;
    if (state.bannerTime > 0) state.bannerTime -= dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 3);
    if (state.waveTime >= WAVE.seconds && state.wave < WAVE.max) {
      state.wave += 1;
      state.waveTime = 0;
      const bonus = WAVE.clearBonus * state.wave;
      state.score += bonus;
      state.banner = `WAVE ${state.wave} — BONUS +${bonus}`;
      state.bannerTime = 2.4;
      events |= EVENT_WAVE;
    }

    // --- combo clock ---
    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) state.combo = 0;
    }

    // --- player ---
    p.vx += steer.x * PLAYER.accel * dt;
    p.vy += steer.y * PLAYER.accel * dt;
    p.vx *= Math.pow(PLAYER.damping, dt * 60);
    p.vy *= Math.pow(PLAYER.damping, dt * 60);
    const speed = Math.hypot(p.vx, p.vy);
    if (speed > PLAYER.maxSpeed) {
      p.vx = (p.vx / speed) * PLAYER.maxSpeed;
      p.vy = (p.vy / speed) * PLAYER.maxSpeed;
    }
    p.x = Math.min(FIELD.width - PLAYER.radius, Math.max(PLAYER.radius, p.x + p.vx * dt));
    p.y = Math.min(FIELD.height - PLAYER.radius, Math.max(PLAYER.radius + 56, p.y + p.vy * dt));
    if (p.invuln > 0) p.invuln -= dt;
    if (p.fireCooldown > 0) p.fireCooldown -= dt;
    if (firing && p.fireCooldown <= 0) {
      fireBolt(aimX, aimY);
      p.fireCooldown = PLAYER.fireInterval;
    }

    // --- spawners ---
    salvageTimer -= dt;
    if (salvageTimer <= 0) {
      spawnSalvage(null);
      salvageTimer = Math.max(SALVAGE.minInterval, SALVAGE.spawnInterval * waveScale) * random.range(0.7, 1.3);
    }
    mineTimer -= dt;
    if (mineTimer <= 0) {
      spawnMine();
      mineTimer = Math.max(MINE.minInterval, MINE.spawnInterval * waveScale) * random.range(0.8, 1.25);
    }
    if (state.wave >= DRONE.firstWave) {
      droneTimer -= dt;
      if (droneTimer <= 0) {
        spawnDrone();
        droneTimer = Math.max(DRONE.minInterval, DRONE.spawnInterval * waveScale) * random.range(0.85, 1.2);
      }
    }

    // --- salvage drift + pickup ---
    for (const s of state.salvage) {
      if (!s.active) continue;
      s.y += SALVAGE.fallSpeed * dt;
      s.x += Math.sin(s.phase + s.y * 0.012) * SALVAGE.sway * dt;
      s.spin += dt * 3;
      if (s.y > FIELD.height + 30) {
        s.active = false;
        continue;
      }
      if (circleHit(p.x, p.y, PLAYER.radius + 6, s.x, s.y, 14)) {
        s.active = false;
        state.combo = Math.min(state.combo + 1, COMBO.max);
        state.comboTimer = COMBO.window;
        const mult = Math.max(1, state.combo);
        const base = s.kind === KIND_CORE ? SALVAGE.corePoints
          : s.kind === KIND_HOT ? SALVAGE.hotPoints * SALVAGE.hotMultiplier : SALVAGE.shardPoints;
        state.score += base * mult;
        burst(s.x, s.y, s.kind === KIND_CORE ? '#ffd94d' : s.kind === KIND_HOT ? '#ff7ad9' : '#54d8ff', 10, 160);
        events |= EVENT_PICKUP;
      }
    }

    // --- mines drift ---
    for (const m of state.mines) {
      if (!m.active) continue;
      m.y += (MINE.fallSpeed + state.wave * 5) * dt;
      m.x += m.vx * dt + Math.sin(m.phase + m.y * 0.02) * 14 * dt;
      if (m.x < 24 || m.x > FIELD.width - 24) m.vx = -m.vx;
      if (m.y > FIELD.height + 30) m.active = false;
    }

    // --- drones chase ---
    const droneSpeed = Math.min(DRONE.maxSpeed, DRONE.speed + DRONE.speedPerWave * (state.wave - 1));
    for (const d of state.drones) {
      if (!d.active) continue;
      const dx = p.x - d.x;
      const dy = p.y - d.y;
      const len = Math.hypot(dx, dy) || 1;
      d.vx = (dx / len) * droneSpeed;
      d.vy = (dy / len) * droneSpeed;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.x < -60 || d.x > FIELD.width + 60 || d.y < -60 || d.y > FIELD.height + 60) d.active = false;
    }

    // --- bolts ---
    for (const b of state.bolts) {
      if (!b.active) continue;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (b.life <= 0 || b.x < -20 || b.x > FIELD.width + 20 || b.y < -20 || b.y > FIELD.height + 20) {
        b.active = false;
        continue;
      }
      for (const d of state.drones) {
        if (d.active && circleHit(b.x, b.y, BOLT.radius, d.x, d.y, DRONE.radius)) {
          d.active = false;
          b.active = false;
          state.score += DRONE.points;
          burst(d.x, d.y, '#ff9a3d', 18, 260);
          events |= EVENT_DRONE_DOWN;
          break;
        }
      }
      if (!b.active) continue;
      for (const m of state.mines) {
        if (m.active && circleHit(b.x, b.y, BOLT.radius, m.x, m.y, MINE.radius)) {
          m.active = false;
          b.active = false;
          state.score += MINE.points;
          burst(m.x, m.y, '#ff4d5e', 16, 240);
          events |= EVENT_MINE_DOWN;
          break;
        }
      }
    }

    // --- player hits (only when not invulnerable) ---
    if (p.invuln <= 0) {
      let hit = null;
      for (const m of state.mines) {
        if (m.active && circleHit(p.x, p.y, PLAYER.radius, m.x, m.y, MINE.radius)) {
          hit = { cause: 'MINED — YOU FLEW INTO A MINE', x: m.x, y: m.y };
          m.active = false;
          break;
        }
      }
      if (!hit) {
        for (const d of state.drones) {
          if (d.active && circleHit(p.x, p.y, PLAYER.radius, d.x, d.y, DRONE.radius)) {
            hit = { cause: 'RAMMED BY A HUNTER DRONE', x: d.x, y: d.y };
            d.active = false;
            break;
          }
        }
      }
      if (hit) {
        state.lives -= 1;
        state.combo = 0;
        state.comboTimer = 0;
        state.cause = hit.cause;
        state.shake = 1;
        p.invuln = PLAYER.invulnerable;
        p.vx = 0;
        p.vy = 0;
        burst(hit.x, hit.y, '#ff4d5e', 26, 320);
        burst(p.x, p.y, '#5df2c8', 14, 200);
        events |= EVENT_HIT;
        if (state.lives <= 0) events |= EVENT_OVER;
      }
    }

    // --- particles ---
    for (const pt of state.particles) {
      if (!pt.active) continue;
      pt.life -= dt;
      if (pt.life <= 0) {
        pt.active = false;
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.98;
      pt.vy *= 0.98;
    }

    return events;
  }

  reset();
  return { state, reset, step, burst };
}

export { STEP };
