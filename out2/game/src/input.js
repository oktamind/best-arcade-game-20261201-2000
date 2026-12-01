// Keyboard + mouse, reduced to game actions. Arrows/WASD steer the skiff, Space or a click
// fires a bolt toward the mouse, P pauses, M mutes, R/Space/click restarts after game over.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;
export const ACTION_FIRE = 8;

const MOVE_KEYS = new Set([
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
  'KeyA', 'KeyD', 'KeyW', 'KeyS',
]);

export function createInput(canvas) {
  const keys = new Set();
  let actions = 0;
  let mouse = { x: 0, y: 0, inside: false };
  let mouseDown = false;

  function onKeyDown(event) {
    if (MOVE_KEYS.has(event.code) || event.code === 'Space') event.preventDefault();
    if (event.repeat) return;
    keys.add(event.code);
    if (event.code === 'Space' || event.code === 'Enter') actions |= ACTION_CONFIRM;
    if (event.code === 'KeyP' || event.code === 'Escape') actions |= ACTION_PAUSE;
    if (event.code === 'KeyM') actions |= ACTION_MUTE;
    if (event.code === 'KeyR') actions |= ACTION_CONFIRM;
  }

  function onKeyUp(event) {
    keys.delete(event.code);
  }

  function onPointerMove(event) {
    const rect = canvas.getBoundingClientRect();
    mouse = {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
      inside: true,
    };
  }

  function onPointerDown(event) {
    onPointerMove(event);
    mouseDown = true;
    actions |= ACTION_FIRE;
  }

  function onPointerUp() {
    mouseDown = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    /** -1/0/1 steering on each axis, from the keys currently held. */
    steer() {
      const x = (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0)
        - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0);
      const y = (keys.has('ArrowDown') || keys.has('KeyS') ? 1 : 0)
        - (keys.has('ArrowUp') || keys.has('KeyW') ? 1 : 0);
      return { x, y };
    },
    /** True while Space is held or the mouse button is down. */
    firing() {
      return keys.has('Space') || mouseDown;
    },
    /** Aim point in field coordinates; falls back to straight up from the skiff. */
    aim(fromX, fromY) {
      if (mouse.inside) return mouse;
      return { x: fromX, y: fromY - 100 };
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
