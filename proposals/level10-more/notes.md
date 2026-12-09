# Mission 10, second proposal: frames (more toy robots, the King in three acts)

STATUS: [2026-12-09] BUILT and merged into `main` (PR 7, branch `m10-more`), LIVE: the owner had asked for "more enemies for mission
10" and better "boss dynamics", saw the two sheets and picked "Build all of it as painted". The build, what was
decided along the way, what was measured and where it differs from this proposal: `tools/m10/notes.md`, "More robots
and the King in three acts". The owner chose "Merge pull request 7 into main now" on 2026-12-09. Everything below is the proposal as it was
shown (when nothing was built); the kit here only paints mock frames and is not part of the game.

`kit.js` holds the five new robots' sprites (SKID, NESTY, SIR SNAP, POPPET, TINKER), a mock enemy type that only
paints, and seven scenes; `cast.js`, `village.js`, `sled.js`, `playroom.js`, `king1.js`, `king2.js`, `king3.js`
each pick one. Unlike the first proposal's kit it paints inside the real Mission 10 (`--level 10`): scenery, hero,
HUD and the King are the game's own. The sled scene lets the real sled ride; the King scenes pin the real King's
fields (part, mood, health) and paint the new attacks on top; `king3` hides the real King off screen and paints a
leaning one from his own sprites.

    export RR_GAME=$PWD
    r() { node tools/harness/harness.mjs render --level 10 --x $2 --frames $3 --hero ${4:-0} --god --scale 2 \
      --extra proposals/level10-more/kit.js --extra proposals/level10-more/$1.js --out proposals/level10-more/$1.png; }
    r cast 420 240; r village 1400 240; r sled 3300 240; r playroom 7820 240
    r king1 8660 330; r king2 8660 330 1; r king3 8660 330
    node proposals/level10-more/sheet.mjs       # proposal-sheet-1-robots.png, proposal-sheet-2-king.png

All seven renders reported `errors [] warnings []`. Traps: under 240 frames the picture is still dimmed by the
start fade; the King scenes must start at x 8622 or more (the hall locks when the camera reaches 8420, and with no
input nobody walks in) and need 330 frames; `sheet.mjs` throws when a line is wider than its column.

## The measurements behind the proposal (current `main`, e90cc39)

One bot run misleads, here too: the first run said the King's fight takes 33 seconds, twelve runs say 45.

| | Mission 10 | Mission 2 | Mission 8 | Mission 9 |
|---|---|---|---|---|
| Robots on screen a minute, seeds 1 to 4 | 21.5, 20.0, 19.2, 19.2 | 19.2, 18.0, 18.5, 18.1 | 17.5, 17.5, 18.0, 17.9 | 16.8, 17.5, 16.9, 17.8 |
| Time with no robot on screen | 31 to 34 % | 14 % | 28 to 30 % | 32 to 35 % |
| Final boss on screen and alive, 12 runs (seeds 1 to 12; 4 to 12 alternate the heroes) | 31.6, 32.8, 43.6 x4, 50.2 x6 | 42.2 to 46.4 (Mega Bear) | 34.0 to 40.1 (Oggle Rex) | |

Mission 10 by area (seed 1): village 38.2 s, 17 robots (Tick-Tock 10, Flurry 5, Bobble 2); sled run 18.4 s, 6
robots, 13.6 s with none on screen; playroom 37.5 s, 22 robots (tin drummer 15, Whirly 5, Tick-Tock 1, Bobble 1),
18.7 s with none; hall 37.2 s. Kinds per mission: `node tools/m10/variety.mjs`. The two counting extras were
scratch files (a wrapper round `update` that counts `G.enemies` on screen by type and by `G.section`, and frames
with an `ENEMY_TYPES[...].boss` enemy on screen and not dying).
