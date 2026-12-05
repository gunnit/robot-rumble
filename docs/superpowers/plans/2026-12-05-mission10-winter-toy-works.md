# Mission 10: Winter Toy Works Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **Execution here:** native, in the thread that wrote it. The owner said "build it and deploy it" before this plan
> existed and is away, and this project asks before any multi-agent work (13 agents once used up the limit).

**Goal:** Add Mission 10, WINTER TOY WORKS, as `LEVELS[9]`: four areas, three rides, four toy robots, one boss, its own music, briefing and card.

**Architecture:** Seven new `src/level10_*.js` files after `level9.js` in `src/manifest.json`, each a `'use strict'; { ... }` block exporting on the globals `M10` (art) and `L10` (level). Art is painted with Mission 8's pixel kit (`M8.px`). The sled slope is two points of `LV.terrain` that follow the camera. Engine files are not changed except one branch in `src/story.js` (the briefing of a mission after the derby).

**Tech Stack:** plain JS classic scripts, canvas 480x270, `python3 build.py`, the node harness in `tools/harness/`.

**Spec:** `docs/superpowers/specs/2026-12-05-mission10-winter-toy-works-design.md` (and the pictures in `proposals/level10/`).

## Global Constraints

- Edit `src/*.js` only; never `index.html` by hand; `python3 build.py`, commit `index.html` with its `src/`.
- Do not touch `src/level9*.js` (another thread works on them, PR 4).
- Bot bar (Mission 2): about 150 to 170 s, 10 to 14 hits, completed, no errors, no warnings.
- No flashing over three times a second on a big area: the King is painted with `paintGlint`, never white; no `G.sflash` except single events; he goes into `BIG` of `tools/flash/glint-test.mjs`.
- No `Math.random`/`rand` in drawing or at load (use `M8.nz`, `hsh`, `G.t`): seeded runs of Missions 1 to 9 must not change (`tools/m10/baseline/`).
- Every attack: yellow eyes / red `!` / ring first, and an escape.
- New registry names: enemies `ticktock flurry tindrummer whirly skitock snowman10 jackking jackcrank`, EB `snowball10 tossdrum`, POW `giftpet`, props `giftbox10 toytrain planeperch`, rides `sled toytrain paperplane`, tracks `toyvillage sledrun toyroom jackking toylullaby`.

## Review Focus

- Dying on the sled (hearts 0, respawn from the sky, GAME OVER and continue): the hero must be back on a sled, the avalanche must wait and restart, no soft lock. Test in Task 4.
- Braking or standing on the sled so the avalanche catches the hero again and again: one heart per catch, mercy frames, never an instant death. Test in Task 4.
- Leaving the train early (Down+Z), walking to the buffer on foot, or never taking the train: Area 3 must be finishable all three ways, and the boss door must open. Test in Task 5.
- The plane taken and flown into the floor, the ceiling or a robot: lands or is lost without trapping the hero. Test in Task 5.
- The boss beaten by a grenade or while he is under the floor / in the air; the hero dying in the same frame; a continue during the fight: the win must still come and no drummer may keep the lock. Test in Task 6.

---

### Task 1: Kit, cast art and the skeleton level

**Files:** Create `src/level10_kit.js`, `src/level10.js`; Modify `src/manifest.json` (after `level9.js`), `tools/harness/fixtures/` docs that name the level after the last (`--level 10` becomes `--level 11`).

**Interfaces:** Produces `M10.PAL`, `M10.spr.<name>()` memoised sprites (`tick(warn, step)`, `flurry(warn)`, `drummer(warn, fly)`, `whirly(warn)`, `gift(kind, open)`, `sled`, `loco`, `wagon`, `plane`, king parts), `M10.lit/ramp/sprite/layer`, `L10.level`, `L10.inM10()`, `L10.robotDown(e, cx, cy)`, constants `L10.S0 = 2120`, `L10.S1 = 5200`, `L10.RAIL0 = 5760`, `L10.RAIL1 = 7700`, `L10.BOSS_AT = 8420`.

- [ ] `node tools/harness/harness.mjs sim --level 10 --seed 1 --frames 600` on the empty course: `errors []`, `warnings []`, the hero walks.
- [ ] Missions 1 to 9 seed 1 equal `tools/m10/baseline/` (time, score, hits).
- [ ] Commit.

### Task 2: Scenery

**Files:** Create `src/level10_scenery.js`. **Produces** `L10.drawBG/Behind/Ground/Plat/Front/Overlay(cx)`, `L10.card(x, y, w, h)`, `L10.menuBG()`, `L10.bakeSome(ms)`.

- [ ] Render one frame per area (`render --level 10 --x ...`) and look at each: village, hilltop, slope, arch, playroom, hall.
- [ ] `render --screen missions` shows the card; a frame costs under 4 ms on average in the sim.
- [ ] Commit.

### Task 3: Area 1 (toy robots, pets, ice)

**Files:** Create `src/level10_enemies.js`; Modify `src/level10.js`.

- [ ] Test file `tools/m10/m10-test.mjs` (plain node, drives the harness `boot`): a Flurry never throws before 40 frames of yellow eyes; a snowball is destroyed by a shot; a Tick-Tock never lunges without its warning; freeing a present adds to `G.freed`; on ice the hero keeps moving after the key is released, off ice he stops.
- [ ] Bot: Area 1 alone (`--frames` to x 2000) under 60 s with 3 to 5 hits over seeds 1 to 8.
- [ ] Commit.

### Task 4: Area 2 (sled, avalanche, hazards)

**Files:** Create `src/level10_rides.js`; Modify `src/level10.js`.

- [ ] Tests: boarding at 2090; `groundAt` is 152 at the screen's left and 232 at its right through the run and continuous at both ends; ducking under a log costs nothing, standing costs one heart; a jump clears a rock; a snowman bump takes no heart; holding Left gets the hero caught: exactly one heart, then the gap is over 120 again; three catches kill, the respawned hero is on a sled within 30 frames; GAME OVER + continue starts on the hilltop and the run works again; Down+Z does not leave the sled; the run ends on foot at 5200.
- [ ] Bot: the run in under 25 s, 2 to 4 hits, over seeds 1 to 8.
- [ ] Commit.

### Task 5: Area 3 (train, plane, drummers, whirlies)

**Files:** Modify `src/level10_rides.js`, `src/level10_enemies.js`, `src/level10.js`.

- [ ] Tests: drummers charge only after the drum roll; a jump clears the row; a Whirly only zips after its wobble; the whistle stuns every toy robot on screen and refills in 360 frames; train armour 5, the sixth hit puts the hero out unhurt; at 7700 the train stops and the hero stands; the same three ways on foot; the plane: boarded on the perch, flies to the floor past 7600, Up/Down change its height, a hit ends the flight without a heart lost twice.
- [ ] Bot: Area 3 completes over seeds 1 to 8.
- [ ] Commit.

### Task 6: Boss

**Files:** Create `src/level10_boss.js`; Modify `tools/flash/glint-test.mjs` (`BIG`).

- [ ] Tests: no damage through the box; crank hits lower hp and fill the jam; jammed: dizzy and double damage; TOY TOSS shows a ring at least 40 frames before each landing; POP: the shadow stops at least 30 frames before he comes up and standing 40 px away is safe; phase 2 at half hp; every landing has a ring; the key window doubles damage; death: `G.winT` 360, win screen, no drummer left; killed by a grenade, under the floor and in the air; continue at the hall works.
- [ ] `node tools/flash/glint-test.mjs` passes with the King in `BIG`; the flash meter (`tools/m8/flash-meter.js`) over a full bot run stays under the limit.
- [ ] Commit.

### Task 7: Music, briefing, card, ending, docs

**Files:** Create `src/level10_music.js`; Modify `src/story.js` (`BRIEF[9]`, `drawBrief` branch for missions after the derby), `AGENTS.md`, `docs/engine-api.md`, `tools/m10/notes.md`, `tools/audit/story-test.mjs` if it counts briefings.

- [ ] `node tools/audit/story-test.mjs`, `node tools/m9/derby-test.mjs`, flow-selftest, engine-selftest, `node tools/harness/loop-test.mjs` pass.
- [ ] Render the briefing, the card, the win and the all-clear screen and look at them.
- [ ] Commit.

### Task 8: Tuning, the whole check, deploy

- [ ] Ensemble: both heroes x seeds 1 to 12 with a start jitter: median time 150 to 190 s, median hits 10 to 14, all complete, no errors or warnings.
- [ ] `--html index.html` run equals the `src/` run; Missions 1 to 9 equal the baseline; browser check loads the built file and plays Mission 10 for 20 s without a console error.
- [ ] Update PR 5, mark it ready, merge into `main`, confirm the Pages build and the live file contain `WINTER TOY WORKS`.
