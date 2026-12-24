# Mission 13: MIDNIGHT CLOCK TOWER

STATUS (2026-12-24): built on branch `mission13-proposal` (PR 31) after the owner's pick "Build all six areas"; checks green;
**not live: the owner is asked before the merge.** Not yet played by the kids. Proposal: `proposals/level13/`.

## The mission

| Area | From x | What happens | File |
|---|---|---|---|
| 1 THE SQUARE THAT STOPPED | 0 | bells stop time for the robots (3 s), frozen townspeople; two locked fights (400, 900) | `level13.js` |
| 2 THE GEAR SHAFT | 1560 | a climb straight up, 880 px: four turning wheels, falling weights, a landing half way | `level13.js` (`climb`) |
| 3 CUCKOO ROW | 2040 | three pits of cogs, pendulums (hold Z in the air), cuckoos on the wall | `level13.js` (`swing`, `pits`) |
| 4 THE HALL OF HOURS | 3360 | four doors into old missions; each frees a friend; one friend opens the gate | `level13_rooms.js` |
| 5 THE DRAGON'S CLIMB | 4560 | the parade dragon, four locked chains, the Count's bats | `level13_flight.js` |
| FINAL | 6240 | Count Clockfang in three acts on his clock | `level13_boss.js` |

`level13_opening.js` (6.7 s, Enter skips), `level13_ending.js` (four pictures, THE END), `level13_music.js` (the fight's tune is faster
in each act), `level13_kit.js` (the painter's kit), `level13_scenery.js` (all pictures; paints only).

## Things to know before changing it

- **The climb has no vertical camera.** The shaft is one locked screen and `S.up` is how far it has scrolled: `scroll(d)` moves
  everything on the screen by d. A new kind of object in the shaft must be added to the lists in `scroll()`.
- The shaft's lock holds a wave that is never sent (`d: Infinity`); `climb()` opens it by emptying the queue at the top.
- **Time stop:** `L13.frozen()`; a robot's `update` must return early on it. Shots are held by `hold(b)` (they keep `b.still`).
- One robot at a time starts an attack (`S.next`, 36 frames apart). Warnings are 48 to 58 frames (`L13.TELL`), the Count's 50 to 66.
- A room is played in place: the hall's lists wait in `S.room.kept`. Friends are the prisoners 3 to 6 of the level.
- What lasts over a GAME OVER is `S.keep` (landing, damage done to the Count: he keeps a quarter to three quarters of it). It
  is reset when the engine makes a new `G.freed`.
- Thirteen strokes never end the game: after 80 s in act 3 the clock turns back and the Count gets some health.
- The door pictures are painted by Missions 1, 4, 8 and 12 themselves (up to 1.3 s the first time): `L13.warm()` paints one picture
  a frame while the briefing and the opening are on.
- The Count's glint is 0.8 of the engine's (he is Mission 6's picture at 1.3 times its size): `tools/flash/glint-test.mjs count13`.

## Checks

- `node tools/m13/m13-test.mjs [1|2|3]`: for every robot and every attack of the Count: it hits who stands still, never during
  its warning, and has a way out from the left, the middle and the right; bells, climb, pits, doors, flight, saving, ending, flashes.
- `node tools/m13/seeds.mjs 8 0` (never dodges) and `... 8 1` (answers the warnings), `DIFF=legend` in front for a level.
  The pilot (`pilot.mjs`) presses keys only. The harness bot cannot climb, swing or open doors: do not use it here.
- `node tools/m13/browser-check.mjs`: the built file in Chromium with sound, menus and a whole replayed run.

## Numbers (2026-12-24; all four friends freed; median)

| Player | Runs | Seconds | Hits | Falls |
|---|---|---|---|---|
| never dodges, as tuned | 8 of 8 won | 237 | 11.5 (9 to 23) | 2 |
| answers warnings, as tuned | 8 of 8 | 265 | 8.5 (7 to 12) | 1 |
| never dodges, EXPLORER | 4 of 4 | 218 | 9.5 | 0 |
| never dodges, HERO | 4 of 4 | 259 | 17 | 3.5 |
| never dodges, LEGEND | 4 of 4 | 269 | 18 | 4 |

"Never dodges" still jumps to climb and swing. The pilot knows the way, so a child needs longer, above all in the shaft (50 s here).
Four seeds a level are few: read a difference under 3 hits as noise.

Dials: robots' `hp` and `reach` in `ROBOTS` (`level13_enemies.js`), `HP`, `TELL`, `TIMES`, `SECONDS` in `level13_boss.js`, waves and spawns
in `level13.js`, ledges and wheels in `LEDGES` / `WHEELS`.
