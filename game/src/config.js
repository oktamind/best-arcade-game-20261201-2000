// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.
//
// SALVAGE RUN: pilot a salvage skiff through a debris field. Collect drifting salvage for
// points, chain pickups into a combo, shoot the hunter drones that chase you, and never touch
// a mine. Salvage that drifts close to a mine is HOT and pays triple — risk pays.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display rate. */
export const STEP = 1 / 60;

export const PLAYER = {
  radius: 16,
  accel: 2600,
  maxSpeed: 430,
  damping: 0.86,
  invulnerable: 1.6,
  fireInterval: 0.22,
  boltSpeed: 920,
};

export const LIVES = 3;

/** One wave lasts this long; the next wave starts faster and meaner. */
export const WAVE = { seconds: 24, max: 12, clearBonus: 60 };

export const SALVAGE = {
  shardPoints: 10,
  corePoints: 25,
  hotPoints: 30,
  hotMultiplier: 3,
  fallSpeed: 70,
  sway: 26,
  spawnInterval: 0.65,
  spawnScale: 0.93,
  minInterval: 0.3,
  coreChance: 0.14,
  /** Chance a spawn arrives as a small cluster of 2-3 shards instead of one. */
  clusterChance: 0.3,
};

export const MINE = {
  radius: 17,
  fallSpeed: 62,
  spawnInterval: 2.4,
  spawnScale: 0.9,
  minInterval: 0.9,
  points: 50,
};

export const DRONE = {
  radius: 15,
  speed: 150,
  speedPerWave: 16,
  maxSpeed: 290,
  spawnInterval: 7.0,
  spawnScale: 0.88,
  minInterval: 2.6,
  points: 150,
  firstWave: 2,
};

export const BOLT = { radius: 5, life: 0.9 };

/** Combo: pickups within this window of each other keep the chain alive. */
export const COMBO = { window: 3.0, max: 8 };

/** How many entities can exist at once; pools are allocated once, at boot. */
export const POOL = { salvage: 40, mines: 24, drones: 12, bolts: 32, particles: 160 };

export const PALETTE = {
  backdrop: '#070a18',
  nebulaA: '#141b3d',
  nebulaB: '#2a1440',
  star: '#cdd8ff',
  grid: '#131a33',
  skiff: '#5df2c8',
  skiffDark: '#1d8f6f',
  shard: '#54d8ff',
  core: '#ffd94d',
  hot: '#ff7ad9',
  mine: '#ff4d5e',
  mineDark: '#8f1622',
  drone: '#ff9a3d',
  bolt: '#eaff6a',
  panel: '#0d1226',
  text: '#f2f5ff',
  muted: '#8b96b8',
  danger: '#ff4d5e',
  banner: '#ffd94d',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'salvage-run.best';
