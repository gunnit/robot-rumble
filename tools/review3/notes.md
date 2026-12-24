# Graphics polish round (2026-12-19): notes

STATUS: [2026-12-21] Merged: PR 19 to 25 (the audit list, air life in Missions 1 to 5, Coral Kingdom's sea life). The ground's reactions in the land missions (`src/react_life.js`) are on branch `gfx-reactions`. Lesson: run the FULL suite with `RR_GAME` set before any merge and grep its outputs for FAIL (the fixtures exit 0).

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

## E as built: the boss warning, the walkways (2026-12-21)

- `drawWarning()` in `src/screens.js`: a band that glows red in the middle, hazard tape sliding along both edges, a
  warning sign at each side, WARNING! breathing between red and gold once a second. It no longer blinks on and off
  (it did, three times a second). The MISSION START band got shaded edges.
- `src/walkway_lights.js` wraps `drawGround` of `LEVELS[5]` and `LEVELS[6]`: lantern pools, crystal chips and motes in
  the cavern; puddles and a wet sheen on the quay (not in the tower). Strips follow `groundAt()`.
- `detail-test`'s speed check (under 4 ms a frame) read 4.1 to 4.4 ms for Mission 8 on 2026-12-21, and 4.08 ms on the
  code of PR 18 the same hour: the PC, not the change.

## Air life in Missions 1 to 5 as built (2026-12-21)

`src/early_life.js` wraps `drawBehind` of `LEVELS[0..4]` (painting after `drawBG` put it under the trees: nothing
showed). Per area: butterflies, falling leaves or petals, dust, fireflies, embers and ash, gulls, plankton and bubble
chains, spores, shooting stars. One-pixel dots do not read on these busy backdrops: everything is 2 to 5 px with a
dark rim or a soft halo. `dbg.noLife = true` switches it off; `node tools/review3/life.mjs` counts the pixels it
changes per area (0 everywhere would mean it is covered again).

## Coral Kingdom's reactive sea life as built (2026-12-21)

The owner asked how Coral Kingdom could get more than plankton and bubbles and took the picks 1, 2, 4 and the bubble
trail. `src/level4_life.js` wraps `drawGround` and `drawFront` of `LEVELS[3]`:
- behind the players (after the ground): a fish school that parts around the hero, young kelp that bends away with
  seahorses that look at the hero, sea sparkle in the deep that lights up near the hero, the bubble trail and (in the
  deep) a glowing trail. The trails are a list kept in the file, fed in `draw` while the state is `play`.
- with the front scenery: light ripples on the sand, anemones that pull in near the hero, an octopus on a rock at
  x 2180, 2760 and 3220 that changes colour while the hero is near. The reef's own floor art covers anything drawn
  at floor height in `drawGround`, hence the front pass.
- no anglerfish lure: the deep already has anglerfish in its own art.
- the harness draws only at a shot, so a probe of the trails must call `draw()` each step (`tools/review3/coral.mjs`).

## The ground answers the hero, as built (2026-12-21)

`src/react_life.js` (last in the manifest's level files) wraps `drawGround` of the levels in its `ZONES` table: grass
and flowers that bend (Missions 1, 2, 3, 8), birds that fly up (1, 2, 3), litter kicked up by running feet (leaves and
petals in Mission 2, confetti in Mission 12), puddles that splash (Mission 2's farm; Mission 7's quay, where the
puddles themselves are `src/walkway_lights.js` and the same formula places them), snow footprints and kicked snow
(Mission 10's village). Not built: swinging lanterns in Mission 12 (its lanterns are part of the baked street art;
confetti took their place). Lessons: grass in the ground's own greens is invisible, it needs a dark rim and light
tips; a bird under 10 px does not read. `tools/review3/react.mjs` shoots ten places and counts changed pixels;
`tools/review3/bird.mjs` shoots a bird.
