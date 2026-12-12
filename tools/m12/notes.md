STATUS (2026-12-12) — Built from the six approved Sky Dragon Parade frames. The original storyboard is in
`proposals/level12/`. The level shares its pixel art with those pictures. The staged coordinates are only
loaded by `node proposals/level12/render.mjs`, never by the game.

# Mission 12 · Sky Dragon Parade

Paddles brings Wick, a lantern fish, to the harbour. The mechanical mask Brassjaw has taken over the dragon.
Break its three locks to let the dragon fly free. Rescuing every note completes the band and earns a star.
The dragon can always be saved with fewer than six. The adventure follows Mission 11 in Chapter 2.

| Camera checkpoint | Encounter | Controls |
|---|---|---|
| 0 | Lantern Market | Touch a note or hit it with a shot. The first one drops a power-up. |
| 1560 | Drum Bridge | Boompaw raises the sticks before a beat. Jump the wave, move out of the ring, jump twice on a double. |
| 2120 | The Lantern Swing | Hold Z as you jump near a turquoise light. Release to launch. Follow the net below if you miss. |
| 3880 | The Wind Palace | Attach to a lantern through Fanfare's wind, or keep running against it. Avoid both marked drops. Duck below the feathers. |
| 4440 | Dragonback Dash | Run on the rolling scales. Each clamp snaps just once. Jump clear or lose a heart. |
| 6480 | Moon Gate | Jump Brassjaw's snap. Hang on in the wind. Jump the double wave. Swing to reach the high lock, or wait for the mask to bow. |

The full route is 6960 px. Regular waves stop the camera at 708, 2930 and 5110. Beating a wave or either
mini-boss advances the checkpoint by one pixel to skip that fight on a retry. The moving surface uses the same
12 px terrain samples for drawing and foot placement. The sloped ends meet the static bridge.
`LV.saveProgress` stores the note IDs with the campaign checkpoint and `LV.restoreProgress` restores them.
CHOOSE MISSION and the direct `?level=12` link are free plays.

## Where to change things

- `src/level12.js` owns the route, swing timing, notes, save hooks, drops and the band's HUD state.
- `src/level12_enemies.js` has the 14 robot entries. Hare and hopper jump. The wheel rolls and the crane charges.
  Gong and bell make waves. The drone, pinwheel, moth, fan and coil fire sparks. Kite, rocket and comet follow
  the paths shown before they dive. A robot that misses twice retreats. Each warning lasts at least 46 frames.
- `src/level12_boss.js` contains all three fights. Adjust the attack lists and timers there. A damage cap at
  each third prevents a power-up from skipping a phase. The glint is painted once per boss sprite.
- `src/level12_harbour.js`, `_cast.js`, `_scenes.js` and `_dragon.js` paint original sprites and layers using
  the game's M8 pixel buffers. `src/level12_scenery.js` places them, moves Wick, draws the lantern ropes and nets,
  and plays the harbour arrival and dragon rescue.
- `src/level12_music.js` adds bass, drum, chimes, strings, blocks and an answering horn to Wick's tune in that
  order. The tempo varies by section. The instruments use the existing sound bus and M mute key.

## Checks

From the repository root, set RR_GAME to this directory. Use `python build.py` on Windows or `python3 build.py`.
Set RR_HTML to `index.html` to test the built file with the runtime checks and seed suite.

- `node tools/m12/m12-test.mjs` checks all 14 warnings, edge arrivals, short jump, swing, catch net, gust,
  moving ground, spent clamp, each lock, a zero-note victory and campaign carryover.
- `node tools/m12/seeds.mjs 48` alternates the heroes and jitters the bot's first input across the jump cycle.
  To inspect one run use `node tools/harness/harness.mjs sim --level 12 --seed 1 --extra tools/m12/probe.js`.
- `node tools/m12/browser-check.mjs` uses Playwright Chromium with sound. Use a standard Playwright installation
  or install locally with `npm install --prefix tools/m12/local playwright` and set RR_CHROME to a Chromium
  executable. RR_URL optionally selects the deployed build matching the local file. The check drives Mathias
  from the title, then replays Ines's full pilot in Chromium and compares the score, six hit counts and notes.
- `node tools/flash/glint-test.mjs boompaw fanfare brassjaw` checks the three bosses under sustained fire.
- Also run the campaign, story and flow checks listed in AGENTS.md.

## Results for the built file on December 12, 2026

Both heroes finished all 24 of their runs without a continue. With the jump timing varied over 48 runs,
the median was 175.2 seconds and 14 hits (range 10 to 20). Every run recovered all six notes.
The test pilot keeps firing and does not dodge on purpose. The dragon run is the most variable section.
A shorter rooftop wave lets children learn the swing before Fanfare.

The Chromium replay as Ines finished with 20,260 points, six notes and all seven music cues across
10,763 frames. [See the six scenes](../../docs/playtests/level12/sky-dragon-parade.png).
Mathias passed the title-to-first-note run with sound and pause. All 18 glint checks passed.
The campaign checks covered every checkpoint in all 12 missions.
