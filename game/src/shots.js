// The screenshot scenes behind ?shot=title|cover|play|over. Each one plays the real rules
// forward from a fresh world for a fixed number of steps, steered by a simple autopilot
// (chase the nearest salvage, veer away from mines and drones, shoot the nearest drone), so
// the frame is what a short game really looks like and the same seed always gives the same
// frame. The over scene plays well, then stops flying — as a tired player does — and dies.
import { FIELD, PLAYER, STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const TITLE_SECONDS = 6;
const COVER_SECONDS = 45;
const PLAY_SECONDS = 20;
const OVER_GOOD_SECONDS = 32;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;

/** Steer toward the nearest salvage, pushed away from anything lethal nearby. */
function autopilot(state) {
  const p = state.player;
  let target = null;
  for (const s of state.salvage) {
    if (!s.active) continue;
    if (!target || s.y > target.y) target = s;
  }
  let dx = 0;
  let dy = 0;
  if (target) {
    dx += target.x - p.x;
    dy += target.y - p.y;
  } else {
    dx += FIELD.width / 2 - p.x;
    dy += 60;
  }
  // Repulsion from mines and drones inside the danger radius.
  for (const pool of [state.mines, state.drones]) {
    for (const e of pool) {
      if (!e.active) continue;
      const ex = e.x - p.x;
      const ey = e.y - p.y;
      const dist = Math.hypot(ex, ey);
      const danger = 150;
      if (dist > 0 && dist < danger) {
        const push = ((danger - dist) / danger) * 900;
        dx -= (ex / dist) * push;
        dy -= (ey / dist) * push;
      }
    }
  }
  const len = Math.hypot(dx, dy) || 1;
  const sx = Math.abs(dx / len) < 0.25 ? 0 : dx > 0 ? 1 : -1;
  const sy = Math.abs(dy / len) < 0.25 ? 0 : dy > 0 ? 1 : -1;
  // Aim at the nearest drone (or mine) and fire when one is in range.
  let aim = null;
  let aimDist = 520;
  for (const pool of [state.drones, state.mines]) {
    for (const e of pool) {
      if (!e.active) continue;
      const dist = Math.hypot(e.x - p.x, e.y - p.y);
      if (dist < aimDist) {
        aimDist = dist;
        aim = e;
      }
    }
  }
  return {
    sx,
    sy,
    firing: aim !== null,
    aimX: aim ? aim.x : p.x,
    aimY: aim ? aim.y : p.y - 100,
  };
}

/** Run the world forward for `seconds`, steered by the autopilot. */
function playFor(world, seconds) {
  let events = 0;
  for (let i = 0; i < seconds / STEP; i += 1) {
    const a = autopilot(world.state);
    events = world.step(STEP, { x: a.sx, y: a.sy }, a.firing, a.aimX, a.aimY);
    if (events & EVENT_OVER) break;
  }
  return events;
}

/**
 * Set `world` to the named scene (title, cover, play or over; any other name is title) and
 * return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'cover') {
    playFor(world, COVER_SECONDS);
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'play') {
    playFor(world, PLAY_SECONDS);
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'over') {
    playFor(world, OVER_GOOD_SECONDS);
    // Then stop flying: drift straight ahead, never fire, until the field claims the skiff.
    for (let i = 0; i < END_LIMIT_SECONDS / STEP; i += 1) {
      const events = world.step(STEP, { x: 0, y: 0 }, false, world.state.player.x, world.state.player.y - 100);
      if (events & EVENT_OVER) break;
    }
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  playFor(world, TITLE_SECONDS);
  return { screen: SCREEN_TITLE, best: 0 };
}

export { SAMPLE, PLAYER };
