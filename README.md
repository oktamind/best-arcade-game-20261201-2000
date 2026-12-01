# Salvage Run — a void-harvest arcade game

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/oktamind/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/oktamind/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

An original arcade game entry for the make.fun bounty
[**best-arcade-game-20261201-2000**](https://make.fun/bounty/best-arcade-game-20261201-2000)
— "Make the best arcade game" ($100 pot, top 50 share).

## The game

**Salvage Run** — pilot a salvage skiff through a debris field. Collect drifting
salvage, chain pickups into a combo (up to x8), shoot the hunter drones that chase
you, and never touch a mine. Salvage drifting beside a mine is HOT and pays triple
— if you dare grab it. Waves escalate: faster falls, more mines, more drones.
Three skiffs; every death names its cause.

- **Controls:** WASD / arrow keys to steer, SPACE or click to fire toward the mouse,
  P to pause, M to mute, R to restart instantly.
- **HUD:** score at the top, wave top-left, lives top-right, combo meter under the
  score, game over screen with the final score and the cause of death.
- **Tech:** plain static files under `game/` — vanilla canvas 2D, no libraries, no
  network requests, all sound synthesized with the Web Audio API. Seeded RNG, so
  `?seed=N` replays the same field; `?shot=title|cover|play|over&seed=N` stages the
  screenshot scenes.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Hand-in

`main.ts` (Node 22, stdlib only) copies `game/` and `screenshots/` to `/output` and
writes `/output/dossier.json` with the vendored `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
