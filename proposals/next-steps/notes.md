# What to improve next: proposal pictures (2026-12-12)

STATUS: [2026-12-12] PROPOSAL, shown to the owner; nothing here is game content and nothing in `src/` changed.
Waits for the owner's picks. The review behind it: `tools/review2/notes.md`.

Everything here paints with the real engine through harness extras (`--extra`), like the proposals of Missions 10
and 11: the scenery, heroes, HUD and font are the game's own; new robots, props and scenes are mock painters.

## Files

| Path | What |
|---|---|
| `stage.js` | the cut-scene stage: a scene is a list of shots painted with the real engine (read its header) |
| `scenes/<key>.js`, `pick/<key>.js` | one cut scene each, and the one-line picker that plays it |
| `detail/clean.js` | removes robots, shots and banners so "before" and "after" differ only by scenery |
| `detail/m<N>.js` | the added scenery of Mission N (wraps the mission's draw hooks) |
| `upgrade/m<N>.js`, `upgrade/m<N>-<key>.js` | mock new robots and mini-bosses of Mission N, and the scene pickers |
| `sheet.mjs` + `sheet-*.json` | composes the picture sheets in the game's pixel font |
| `designs/` | the final designs as data: upgrades of Missions 1, 2, 9 (each corrected by a critic), the cut-scene storyboard, the detail painters' notes, the three judges' rankings |
| `proposal.md`, `proposal-sheet-*.png` | what the owner reads |
| `shots/` | the rendered frames |

## Commands

    export RR_GAME=$PWD          # PowerShell: $env:RR_GAME=(Get-Location).Path
    # a cut scene, frame F of the scene:
    node tools/harness/harness.mjs render --level 1 --frames F --hero 0 --scale 2 \
      --extra proposals/next-steps/stage.js --extra proposals/next-steps/scenes/<key>.js \
      --extra proposals/next-steps/pick/<key>.js --out proposals/next-steps/shots/cut-<key>-F.png
    # picture detail, before and after:
    node tools/harness/harness.mjs render --level N --x X --frames 240 --god --scale 2 \
      --extra proposals/next-steps/detail/clean.js [--extra proposals/next-steps/detail/mN.js] --out ...
    # a sheet:
    node proposals/next-steps/sheet.mjs proposals/next-steps/<sheet>.json

Deterministic pictures only (hsh or G.t, never Math.random), so the same command gives the same picture.
