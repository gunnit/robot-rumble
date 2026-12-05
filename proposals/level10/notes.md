# Mission 10 proposal frames (WINTER TOY WORKS)

STATUS: [2026-12-05] the owner said "build it" with the six choices as painted; the mission is built
(`src/level10*.js`, notes `tools/m10/notes.md`). These frames are the proposal as it was shown, kept for the record.

`kit.js` holds the palette, the cast sprites and all five scenes; `village.js`, `sled.js`, `toyroom.js`, `boss.js`
and `cast.js` each pick one. It borrows Mission 8's pixel kit (`M8.px`), so it loads after the game.

    export RR_GAME=$PWD
    for s in village sled toyroom boss cast; do
      node tools/harness/harness.mjs render --level 11 --x 201.6 --frames 60 --hero 0 --god --scale 3 \
        --extra proposals/level10/kit.js --extra proposals/level10/$s.js --out proposals/level10/$s.png
    done            # sled and boss were rendered with --hero 1
    node proposals/level10/sheet.mjs

All five renders reported `errors [] warnings []`. The scene pushes a throwaway level after the real ones and pins
the camera to x 0, so screen x = world x; it was LEVELS[9] (`--level 10`) when the frames were made and is
LEVELS[10] (`--level 11`) now that the real Mission 10 exists. The cast frame's HUD is cropped off by the sheet.
The sprites of `kit.js` were the starting point of `src/level10_kit.js`.
