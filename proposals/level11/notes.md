# Mission 11 proposal frames (PREHISTORIC SEAS)

STATUS: [2026-12-11] proposal shown to the owner; waiting for their picks and "build it". The three first ideas
(sea, safari, desert) are in `proposals/level11-concepts/` (owner picked the sea).

`kit.js` holds the palette, the cast sprites and all five scenes; `beach.js`, `ride.js`, `cave.js`, `boss.js` and
`cast.js` each pick one. It borrows Mission 8's pixel kit (`M8.px`), so it loads after the game. Never name a sprite
after an engine global (a sprite called `clamp` once shadowed `clamp()` and painted every layer black).

    export RR_GAME=$PWD
    for s in beach ride cave boss cast; do
      node tools/harness/harness.mjs render --level 11 --x 201.6 --frames 60 --hero 0 --god --scale 3 \
        --extra proposals/level11/kit.js --extra proposals/level11/$s.js --out proposals/level11/$s.png
    done            # ride and boss were rendered with --hero 1
    node proposals/level11/sheet.mjs

The scene pushes a throwaway level after the real ones (LEVELS[10], `--level 11`); once the real Mission 11 exists
these fixtures render with `--level 12`.
