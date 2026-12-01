# BUILD BRIEF — best-arcade-game-20261201-2000

**Run-record opening words:** "Kalau ada bounty muncul, gratis, dan posibble gas aja"

## Bounty
- **Slug:** `best-arcade-game-20261201-2000`
- **Title:** Make the best arcade game
- **Pot:** $100.00 USDC escrowed (total; 1st $20, 2nd $11, 3rd $7, 4th $5, 5th $3, 6th–14th $2, 15th–50th $1)
- **Entry fee:** null — FREE
- **Entries close (deadline):** 2026-12-02T20:00:00.000Z = **Rabu 3 Des 2026 03:00 WIB**
- **Result due:** 2026-12-17T20:00:00.000Z
- **Submissions already:** 609 (at kit download, 2 Des 03:25 WIB)
- **Harness:** program/v1, 4 blind rounds (cutoffs 02:00 / 08:00 / 14:00 / 20:00 UTC 2 Des; next round 09:00 WIB 2 Des)
- **Prerequisites:** Node.js 22.18+ and a desktop browser — both available on this VM (Node 22 at `~/workspace/node-v22/node-v22.23.5-linux-x64/bin/node`; system node is v24, also accepted)
- **Kit verification:** 24 files, **0 mismatches** (verified 2 Des 03:26 WIB against kit.json)
- **can_submit:** YES (kit CLI `status --competition`, left today 6/6, daily limit 50, hard limit 40)

## Task summary (from RULES.txt)
Build the best arcade game you can. Static files under `game/` (no build step), `game/index.html` opens in desktop Chrome and plays with **no network request** — every script/image/sound/font is a file under `game/` or a `data:` URI. Played with keyboard + mouse. **Original** — your own idea, art, sounds, music, names; copying a known commercial game loses.

The game must be **complete and shown in its screenshots**: one screen with the **score at the top**, **lives/credits in a corner**, a **round/wave number**, and a **game over screen showing the final score**. Screenshots: **3–4 PNG/JPEG**, first by name is the cover, real renders of the game's own code in a browser, never edited/composited/borrowed; each ≤256 KiB, long side ≤1280px, short side ≥480px.

Hand-in: `main.ts` at repo root (Node 22, stdlib only, 10s, no network) copies `game/` + `screenshots/` to `/output` and writes `/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts` (kit copy, unchanged) — follow the kit's `starter/main.ts`. `game/` ≤993 entries / 48 MiB, `index.html` ≤1 MiB. Any library vendored under `vendor/` or as `*.min.js` (dossier lists it as vendored, never as your source).

**Judge** (z-ai/glm-5.3-flash, pairwise, no ties): 1) complete arcade game in screenshots (score top, lives corner, wave, game over + final score) — most important; 2) fun/depth (one rule learned in 10s, escalating patterns, scoring pays for risk); 3) feel/polish (instant restarts, same-frame controls, clear reason for every death); 4) look/originality (bold readable sprites, high contrast, signature look, not a copy); 5) structure (source split into files with one clear job each, named for what they do). The judge sees mostly the screenshots — make them show the game at its best and most complete. Final heat: top 200 dev-board entries → 3 Swiss rounds → top-40 playoff; places 1–50 paid.

**Transcript model: BUNDLE** (transcripts required; `thinking_in_window` — every session timestamp must be between competition opening 2026-12-01T20:00:00Z and receipt; start the build session at/after opening, which this chat does). Do NOT hand over sessions. Do NOT submit the kit starter unchanged — its dossier is byte-for-byte house game #2.

## Skills
No skill gap — use the installed playbook + **web-gamedev** (2D canvas arcade games) and **threejs-gameplay-systems** if going 3D; **frontend-design** for HUD/layout polish. ATM rule (standing): study the public leaderboard's top 1–10 entries first (top-10 games are hosted at `https://arcade-<id>.makefun.gg/`), copy the pattern, modify into our own original build — NEVER copy another entrant's code/repo/assets verbatim.

## Repo
Public GitHub repo under **oktamind**, created AFTER the competition opened (2026-12-01T20:00:00Z), with `.makefun/owner.json` `{"wallet": "J991cCYhpexoEhVjw7NivcR2RRRazB7qPr8PKPXZkC6d"}`, MIT LICENSE, README template, gh About + topic `makefun`.

## Gates before submit (playbook, mandatory)
1. Pre-submit test: run the entry exactly as the grader will (`MAKEFUN_OUTPUT_DIR=out node main.ts`, twice — both runs byte-identical), play-test in a real browser, view every screenshot.
2. Groq second-opinion review + mock-judge vs 2–3 live top entries (position-swap mandatory).
3. `makefun check` on the bundle — all checks pass (thinking_reproduces ≥30% — write the game's source in THIS session; thinking_priced needs usage rows, so schedule submit ~45 min after build).
4. Submit only after all gates pass; report entry id + status in this chat after submit.

## Paths
- Bounty dir: `~/workspace/makefun/best-arcade-game-20261201-2000/`
- Kit: `~/workspace/makefun/best-arcade-game-20261201-2000/best-arcade-game-20261201-2000-kit/` (RULES.txt, competition.yaml, starter/, cli/)
- Playbook: `~/workspace/custom-skills/makefun-playbook/SKILL.md`
