# Mission 10 proposal frames (WINTER TOY WORKS)

STATUS: proposal sheet made 2026-12-05, waiting for the owner's picks and "build it". Nothing in `src/` changed.

`kit.js` holds the palette, the cast sprites and all five scenes; `village.js`, `sled.js`, `toyroom.js`, `boss.js`
and `cast.js` each pick one. It borrows Mission 8's pixel kit (`M8.px`), so it loads after the game.

    export RR_GAME=$PWD
    for s in village sled toyroom boss cast; do
      node tools/harness/harness.mjs render --level 10 --x 201.6 --frames 60 --hero 0 --god --scale 3 \
        --extra proposals/level10/kit.js --extra proposals/level10/$s.js --out proposals/level10/$s.png
    done            # sled and boss were rendered with --hero 1
    node proposals/level10/sheet.mjs

All five renders report `errors [] warnings []`. The scene pushes a throwaway level as LEVELS[9] (hence `--level 10`)
and pins the camera to x 0, so screen x = world x. The cast frame's HUD is cropped off by the sheet.
When the mission is built, the sprites in `kit.js` are the starting point of `src/level10_cast.js`.
