# Difficulty levels: EXPLORER, HERO, LEGEND

STATUS (2026-12-22): built on branch `difficulty-levels`, checks green, waiting for the owner's play test and merge.
The owner's pick (2026-12-22): three levels, asked on NEW GAME, changeable on CONTINUE. The story part of the same ask
(Count Clockfang behind Missions 9 to 12) is a separate step and waits for its own pick.

## What the player sees

- NEW GAME and CONTINUE open HOW BRAVE ARE YOU? before the hero select. HERO is lit the first time, then the last pick;
  CONTINUE lights the level of the saved game, and a new pick is saved at once.
- CHOOSE MISSION: UP / DOWN changes the level, shown at the bottom right.
- A mission won on LEGEND gets a gold badge on its card (`legend: true` in its record). Stars, scores and older saves stay.

## How it works (`src/difficulty.js`)

- `LEVELS_D` holds every dial, one number per chapter: Missions 1-4, 5-8, 9 and later. `DIFF.active` is true only in a
  game started from the menus, so `devStart`, the harness, the other checks and two players online play the missions as
  tuned (dials 1, 3 hearts). With no level the bot's runs are byte for byte those of before (Missions 1-3, 5-12, seed 1).
- Warnings are never shortened. Only shots that fly straight change speed (`STRAIGHT`); shots timed to a ring do not.
- Health changes through the damage a robot takes, so acts, hearts and checkpoints keep their place on a boss's bar.
  The derby's machines count holes: they are the same on every level.
- `COMMON` robots are left out or doubled ("crowd"); locked fights, set pieces and robots with a part to play stay.
- Harness: `sim --level N --diff legend`. Browser: `dev.html?diff=legend` with the other start keys.

## Numbers (the bot that never dodges; average hits, and falls in brackets)

`node tools/difficulty/measure.mjs 3`; "today" is main `21fc577` with six seeds; LEGEND 1-3 has four seeds. Mission 4 is
`DIFF=hero node tools/m4polish/sim-nododge.mjs 0 1`. Few seeds: read a difference under about 3 hits as noise.

| Mission | today | EXPLORER | HERO | LEGEND |
|---|---|---|---|---|
| 1 | 14.5 (1.8) | 8.0 (0) | 6.7 (0.3) | 18.5 (2.8) |
| 2 | 16.0 (2.2) | 12.3 (0) | 12.0 (1.0) | 18.8 (3.5) |
| 3 | 15.2 (2.8) | 9.7 (0.7) | 12.7 (2.0) | 18.5 (3.8) |
| 4 | 10 (1) | 4 (0) | 7 (1) | 11 (2) |
| 5 | 10.7 (1.8) | 9.7 (0.7) | 13.7 (2.0) | 17.0 (3.3) |
| 6 | 10.0 (2.0) | 7.0 (0) | 14.0 (3.0) | 21.0 (6.0) |
| 8 | 9.8 (2.0) | 6.0 (0) | 14.3 (2.3) | 19.0 (4.3) |
| 9 | 17.7 (1.7) | 15.7 (0.7) | 18.0 (1.7) | 20.3 (1.7) |
| 10 | 9.5 (1.0) | 9.7 (0) | 22.0 (3.7) | 34.3 (7.3) |
| 11 | 15.7 (1.0) | 13.7 (0.3) | 19.7 (2.7) | 34.0 (7.3) |
| 12 | 12.0 (0.7) | 11.3 (0) | 13.7 (1.3) | 21.0 (3.7) |

- Chapter averages: today 13.9 / 10.2 / 13.7; HERO 9.6 / 14.0 / 18.4; LEGEND 16.7 / 19.0 / 27.4.
- EXPLORER has 5 hearts and more heart gifts, so the bot can take more hits before it falls: read its falls.
- Mission 7 says nothing here: its pilot dodges (1 to 3 hits on every level).
- The bot never dodges, so faster shots count for more with a real player than in this table. Not yet played by the kids.

## Found on the way

- Vigo Hills: a sleeping SCAREBOT in the last locked fight could hold the way shut when nobody walked up to it. It now
  wakes by itself after 8 seconds (`src/level2_robots.js`).
- The bot could wait for ever in the toy train for a robot behind it (the train only goes forward); it now drives on.
- `tools/m10/browser-check.mjs` and `tools/m11/browser-check.mjs` fail 1 of 25 checks on main too ("Enter, twice": the missions
  open with a scene now). Not touched here.
- `node tools/m8/paths-test.mjs` fails 6 of 305 checks on main too (the mission's tips are not repeated when it is
  started a second time). Not touched here.

## Checks

`node tools/difficulty/difficulty-test.mjs`: the screens, the save, every dial on every mission, the badge, and that
nothing changes without a level or with two players.
