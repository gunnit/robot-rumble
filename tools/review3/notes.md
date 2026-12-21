# Graphics polish round (2026-12-19): notes

STATUS: [2026-12-21] All four picks are built: A (PR 19), the card fix (PR 20) and D (PR 21) are merged; B and C are on branch `gfx-toyroom`. Open: 4 checks in the harness fixtures `flow-selftest` and `api-fixes` fail (they already failed on the PR 18 code; the fixtures exit 0, so the suite summary hides them; they need `RR_GAME` set). Lesson: run the FULL suite before any merge and grep its outputs for FAIL.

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

## B as built: the playroom's wall (2026-12-21)

`src/level10_room.js`, plugged into `room()` of `src/level10_scenery.js` through `L10.roomLive(off)`: bunting, moonlight
with dust under each window, a wall lamp, a framed rocket picture over the bear, three crayon drawings under the shelf,
a mobile over the block tower. The wall repeats every 970 px.

## C as built: Mission 11's weather (2026-12-21)

`src/level11_weather.js`, plugged into `outdoor()` of `src/level11_scenery.js` through `L11.weather(cx, storm, dusk)`:
in the storm rain sheets, a waterspout, two far long necks, swells with crests, scud; at dusk cloud bars over the sun,
the sun's path on the water, a flock. Checks: full suite exits 0, `tools/m10/m10-test.mjs` ALL 363 OK.
