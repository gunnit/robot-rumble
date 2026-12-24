# Mission 13 proposal: notes

STATUS (2026-12-24): picked and built (all six areas): `src/level13*.js`, notes `tools/m13/notes.md`.

- `kit.js` holds the scenes and the clock robots (`M13P.scenes`, `M13P.cast`). It is not in `src/manifest.json`.
- Render: `RR_GAME=$PWD node proposals/level13/render.mjs [scene ...]`, then `RR_GAME=$PWD node proposals/level13/sheet.mjs`.
- Borrowed from the game: the pixel kit `M8.px`, the Count (`ENEMY_TYPES.countClockfang`), `COUNT.key`, the bats of
  Mission 6, `L12.cast.dragon`, `wick` and `sky`, the prop `tops` and the backdrops of Missions 1, 4 and 8.
- When it is built: a place for Mission 13 in `CHAPTERS` and `NAMES` of `src/story_map.js`, a `BRIEF` entry in
  `src/story.js`, and the tests that name the last mission (story, campaign, flow-selftest).
- The biggest engine job is the climb of area 2: the camera only has `G.cam.x`, nothing in `src/` moves it up or down.
  Either add a vertical camera or let the shaft scroll past the hero as the level's own drawing.
