# Flashing in all eight missions: notes

STATUS: [2026-12-01] DONE on branch `flash-limit` (stacked on `dino-mission-8`, PR 2), in its own draft PR; nothing
is on `main`. The owner answered "fix" (2026-12-01) to the open point in `tools/m8/notes.md` (the older missions
flash more than three times a second near their bosses). Waits for the owner's review and play test.

## What was wrong

A picture that flashes more than three times a second over more than a small part of the screen (about 3600 px2 of
this 480x270 picture) can set off a seizure in a photosensitive child (WCAG 2.3.1). Measured with the flash meter
(`tools/m8/flash-meter.js`, seed 1, the bot's run), the time above that limit was 0.9 s in Mission 1, 6.6 s in
Mission 2, 34.5 s in Mission 3, 5.7 s in Mission 5, 11.8 s in Mission 6 and 15.5 s in Mission 7: 75 s in all.
Causes, found frame by frame:

- Big robots turned white at every hit, up to 8 times a second under the H.M.G.: MEGA WHALE SHARK, COUNT
  CLOCKFANG, the roost matriarch, the storm manta, the bell heron, the MEGA OCTOPUS (half white), MEGA OGGLE (a 22 %
  tint and a pale lens), the MEGA CRAB and MEGA BEAR (white, held to once in 24 frames), the ROBO BEAR, the robo
  cuttlefish, the Ink Captain.
- The pale light of big explosions (`G.sflash`) flared anew at every explosion of a chain, up to ten times a second
  over the whole picture, when a boss blows up.
- The screen shake jumped to a new offset at every frame, so every edge in the picture jumped 60 times a second.
- The beaten MEGA OGGLE spun three turns in 80 frames: its whole body narrowed and widened five times a second.

## What changed (painting only)

- **Glint** (`src/engine.js`, `src/core.js`): a robot whose white blink measured 2000 px2 or more glints instead:
  15 % white for 6 frames, a new glint 30 frames after the last at the earliest (twice a second at most). Three
  helpers: `paintGlint`, `paintGlintPieces` (core `GLINT`, piece by piece, for robots of many overlapping pieces),
  `glintTint`. Mission 8's private copy of the same rule is now the engine's. Small robots still blink white.
- **Explosion light** (`lightUp` in `boom`): a boom while the light is on holds it 12 frames; a new flare only once
  it is out and 30 frames after the last. A lone big explosion lights the picture as before.
- **Screen shake** (`src/screens.js`): a new offset every other frame, held for the next. `rand()` is still called
  at every frame, so painting takes as many random numbers as before.
- **MEGA OGGLE**: its lens goes pale with the glint only; its dying spin is one turn.
- **MEGA OCTOPUS**: the cyan glow on its dome at every dome hit is gone (it came and went six times a second over
  1700 px2; even faint, on top of the glint it was too bright); sparks, the x2 and the glint remain. `domeT`, which
  only fed that glow, is gone.

Not changed: missions that light `G.sflash` themselves for one event (a beam, a landing, MEGA BEAR's final blast),
the small robots' white blink, props' blink, the WARNING banner.

## Tests

`node tools/flash/glint-test.mjs` (from the repo root with `RR_GAME=$PWD`; `RR_HTML=$PWD/index.html` for the built
file; about two minutes). 99 checks: every big robot under fire for 2.5 s, every frame painted twice (with and
without the hit); small robots still blink; the ROBO BEAR falling apart; the explosion light; the shake; the spin.
On the code before the change 60 of the first 88 checks passed, and the shake and spin checks failed.

## Results

Meter, seed 1, by its cells (most flashes in a second on 3600 px2 or more, time above three):

| Mission | Before | After |
|---|---|---|
| 1 | 6.0, 0.9 s | 1.5, 0 |
| 2 | 6.0, 6.6 s | 4.0, 1.1 s |
| 3 | 8.5, 34.5 s | 1.5, 0 |
| 4 (first area; its boss is in the test above) | 1.5, 0 | 1.5, 0 |
| 5 | 6.0, 5.7 s | 1.5, 0 |
| 6 | 6.0, 11.8 s | 0.5, 0 |
| 7 | 6.0, 15.5 s | 1.5, 0 |
| 8 | 2.5, 0 | 1.5, 0 |

What is left: Mission 2, 1.1 s, all of it screen shake (no light): the ROBO BEAR's rumble while it falls apart
(shake 2.5 at every frame) and the MEGA BEAR's while it blows up (shake 3, then 14). Calming those would change how
hard they feel, and a smaller shake ends a few frames sooner, which changes how many random numbers painting takes
(the bot's runs would no longer match to the byte); left for the owner to decide. Red readings: the WARNING banner
(every boss mission, 1100 px2 of red, three times a second: Mission 1 reads 3.5 by cells, 2.0 by single pixels) and
the MEGA BEAR's one-pixel aim line (Mission 2, 4.0 by cells, about 350 px2 of red): the meter's rough area, both
under 3600 px2 by single pixels.

The meter is home-made after the published limits; it shows where to look and certifies nothing. It reads one run of
a bot that never dodges.

## Checked unchanged

- 34 bot runs (Missions 1 to 7 on seeds 1 and 2, Mission 8 on seeds 1 to 3, on `src/` and on the built file): byte
  for byte the runs before the change (`work/sims.sh`, against a worktree of `dino-mission-8`).
- Fixtures (flow, api-fixes, engine self-test, lighthouse, clockfang, loop-test, story test, music check): line for
  line as before; Mission 4's pilot runs the same but for wall-clock time; `tools/mission4/test.mjs` fails where it
  did before ("Mission 3 advances to 4 and 4 to all clear").
- `tools/m8/paths-test.mjs`: 305 checks pass.

Scratch (meter runs, pictures, probes) in `tools/flash/work/`, local only.

## After the Mission 4 rescue update (2026-12-02)

`dino-mission-8` gained the Mission 4 swimming and rescue work (`8833f59`) and was merged into this branch (no
conflict; `index.html` rebuilt from `src/`). The sunken wreck at 3876 stops a hero walking along the seabed, so the
test starts the INK CAPTAIN's scene past it (`START` in `glint-test.mjs`). On the merge: 99 of 99 checks on `src/`
and on the built file; the 34 bot runs are byte for byte those of `8833f59` itself; `tools/mission4/test.mjs` now
passes (19 checks) on both.
