# Graphics polish round (2026-12-19): notes

STATUS: [2026-12-21] Order from the owner: A, D, B, C. A is merged (PR 19) with a fix for the mission select crash it caused (PR 20, `L8.card` indexed the jungle's layers). D is built (branch `gfx-effects`). Next: B (Mission 10's toy room), C (Mission 11's storm sea and arena). Lesson: run the FULL suite (`tools/review2/work/run-tests.sh`) before any merge, also for paint-only changes.

The owner's ask: "lets run a round of polishing", "meaning improving grafics".

Audit: `node tools/review3/shots.mjs 1 2 ... 12` saves 8 screenshots spread over each mission and a contact sheet
(`tools/review3/shots/`, local only).

Findings (richest: Missions 6, 7, 12; then 1-5):
1. Mission 8 (and the derby, which reuses its scenery): flat trunks, plain skies, empty middle distance.
2. Mission 10's toy room: flat wallpaper, few props; the village and sled run are fine.
3. Mission 11: the storm sea and the last arena are nearly empty; the beach is sparse.
4. Every boss arena: the warning band is a plain red rectangle.
5. Missions 6 and 7: the walkway is a flat strip under painted backdrops.
6. Effects everywhere: small explosions, no dust, splashes or shell casings.

Proposed items A-E are in the thread reply of 2026-12-19.

## A as built: life in the valley's backdrops (2026-12-19)

`src/level8_valley.js` wraps `L8.AREAS[0..3].live` and adds one live layer to the jungle; the derby gets it through
`L8.vista`. Paint only, behind the play lane, `hsh()` and `G.t` only. Checks: `tools/m8/flash-meter-test.mjs`,
`tools/m9/derby-test.mjs`, `tools/review2/m9-upgrade-test.mjs`, `tools/review2/detail-test.mjs` all pass.

## D as built: effects in every mission (2026-12-21)

In `src/engine.js`: `boom()` also throws metal shards (they tumble and bounce), embers and a second soft ring; `shoot()`
drops a brass casing (pistol, H.M.G., shotgun; not in Missions 4 and 7); sparks are short streaks; smoke and dust have
a lit side. `flashAt()` in `src/heroes.js` is a star with a tongue. The new particles roll `fxRand()`, not `rand()`, so
the game's dice and the bot's numbers are as before. Full suite passes (m8-paths: the 6 known stale checks).
