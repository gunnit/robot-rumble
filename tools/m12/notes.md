STATUS (2026-12-12) — Reworked the first release into three two-way districts with six playable doors.
The original storyboard is in
`proposals/level12/`. The level shares its pixel art with those pictures. The staged coordinates are only
loaded by `node proposals/level12/render.mjs`, never by the game.

# Mission 12 · Sky Dragon Parade

Paddles brings Wick, a lantern fish, to the harbour. The mechanical mask Brassjaw has taken over the dragon.
Break its three locks to let the dragon fly free. Rescuing every note completes the band and earns a star.
The dragon can always be saved with fewer than six. The adventure follows Mission 11 in Chapter 2.

Press **P** to see the map. Walk up to a door and press **Enter** to go inside. Enter also returns to
the street. Leaving mid-challenge forfeits that attempt. Mistakes inside a room cost time and no hearts.
Wick shows where you are. A star marks a rescued instrument. See [the six rooms](../../docs/playtests/level12/six-doors.png).

| District | First door | Second door | Arena |
|---|---|---|---|
| Market, 0 | Koi Canal at 320. Steer Wick to four pearls and avoid puffers. | Bun Tower at 1150. Jump for three buns on the way up and back. Watch the steam. | Drum Bridge at 1560. Jump Boompaw's beats and leave the marked ring. |
| Rooftops, 2120 | Echo Shrine at 2480. Repeat two tunes with the arrows. X replays the call. | Kite Mail at 3450. Hold Z to climb. Release to dive for the five letters. | Wind Palace at 3880. Hold Z on a lantern through Fanfare's gust. Duck the feathers. |
| Dragon, 4440 | Sun Forge at 4830. Select a mirror with the arrows. X rotates it. Guide light to the star. | Gear Nest at 5920. Jump between moving cogs for three chicks. Watch for the cuckoo. | Moon Gate at 6480. Jump Brassjaw's bite, hang on through the wind and jump then duck the hoops. |

You can turn around right up to the boss approach. Winning either note lifts the gate. Getting both gives
40 percent extra damage in that district's boss fight. A lucky cat on each high path (740, 2960, 5420)
cancels the boss's first attack. All six notes bring back the full band and an encore. The dragon is still
6960 px along the course. Hold Z to catch a lantern from the net. Jumping off a roof stays a regular jump.

Only bosses now lock the camera. The open streets scroll left when the hero comes within 158 pixels of
the left edge. Reward checkpoints are 180 pixels before a door or 185 before a cat. They preserve
the same note and cat IDs across a reload. Old campaign saves with a note array still work, including
the original wave checkpoints. A cleared mini-boss advances the checkpoint by one pixel to skip that
fight on a retry. CHOOSE MISSION and the direct `?level=12` link are free plays.

## Where to change things

- `src/level12.js` owns the route, swing timing, notes, save hooks, drops and the band's HUD state.
- `src/level12_districts.js` handles streets, gates, platforms and rewards. `src/level12_routes.js` owns the
  six challenges using the scene hooks. `src/level12_festival.js` draws the new shops, rooms, map and encore.
- `src/level12_enemies.js` has the 14 robot entries. Hare and hopper jump. The wheel rolls and the crane charges.
  Gong and bell make waves. The drone, pinwheel, moth, fan and coil fire sparks. Kite, rocket and comet follow
  the paths shown before they dive. A robot that misses twice retreats. Each warning lasts at least 46 frames.
- `src/level12_boss.js` contains all three fights. Adjust the attack lists and timers there. A damage cap at
  each third prevents a power-up from skipping a phase. The glint is painted once per boss sprite.
- `src/level12_harbour.js`, `_cast.js`, `_scenes.js` and `_dragon.js` paint original sprites and layers using
  the game's M8 pixel buffers. `src/level12_scenery.js` places them, moves Wick, draws the lantern ropes and nets,
  and plays the harbour arrival and dragon rescue.
- `src/level12_music.js` adds bass, drum, chimes, strings, blocks and an answering horn to Wick's tune in that
  order by door ID. A rescued instrument starts on the next beat, even when doors are played out of order. The tempo varies by section. The instruments use the existing sound bus and M mute key.

## Checks

From the repository root, set RR_GAME to this directory. Use `python build.py` on Windows or `python3 build.py`.
Set RR_HTML to `index.html` to test the built file with the runtime checks and seed suite.

- `node tools/m12/m12-test.mjs` checks all 14 warnings, edge arrivals, short jump, swing, catch net, gust,
  moving ground, spent clamp, each lock, a zero-note victory and campaign carryover.
- `node tools/m12/seeds.mjs 48` alternates heroes, shifts the first jump and covers four plans 12 times each.
  `tools/m12/pilot.mjs` only steers to doors and plays the six challenges. The normal bot fights in the streets.
  Use `--parade first`, `second`, `both` or `reverse` with the harness for the near, far, both or far-first plans.
  To inspect one run use `node tools/harness/harness.mjs sim --level 12 --seed 1 --extra tools/m12/probe.js`.
- `node tools/m12/browser-check.mjs` uses Playwright Chromium with sound. Use a standard Playwright installation
  or install locally with `npm install --prefix tools/m12/local playwright` and set RR_CHROME to a Chromium
  executable. RR_URL optionally selects the deployed build matching the local file. The check drives Mathias
  from the title, then replays Ines's full pilot in Chromium and compares the score, six hit counts and notes.
- `node tools/flash/glint-test.mjs boompaw fanfare brassjaw` checks the three bosses under sustained fire.
- Also run the campaign, story and flow checks listed in AGENTS.md.

## Six-door build, December 12, 2026

All 48 runs finished with the expected number of notes. The pilot makes no deliberate attempt to dodge
in street battles. The near doors give a route close to Vigo Hills. Getting both rewards before moving
on can make fights easier. Choosing the far door before doubling back adds considerable exposure.

| Plan | Median seconds | Median hits | Runs using a continue | Notes |
|---|---:|---:|---:|---:|
| Near doors | 173.85 | 13 | 0 of 12 | 3 |
| Far doors | 191.3 | 17 | 0 of 12 | 3 |
| Both in order | 190.85 | 12.5 | 1 of 12 | 6 |
| Both in reverse | 262.4 | 20 | 12 of 12 | 6 |

The built file passed 107 mission checks and 18 glint checks. The Chromium replay as Ines completed all six
challenges in 11,054 frames with 19,630 points. Mathias entered Koi Canal from the mission menu, paused
to see the map, swam and returned to the street. Campaign, story and mission transitions also passed.

## Original course before the six doors, December 12, 2026

Both heroes finished all 24 of their runs without a continue. With the jump timing varied over 48 runs,
the median was 175.2 seconds and 14 hits (range 10 to 20). Every run recovered all six notes.
The test pilot keeps firing and does not dodge on purpose. The dragon run is the most variable section.
A shorter rooftop wave lets children learn the swing before Fanfare.

The Chromium replay as Ines finished with 20,260 points, six notes and all seven music cues across
10,763 frames. [See the six scenes](../../docs/playtests/level12/sky-dragon-parade.png).
Mathias passed the original title-to-first-note run with sound and pause. All 18 glint checks passed.
The campaign checks covered every checkpoint in all 12 missions.
