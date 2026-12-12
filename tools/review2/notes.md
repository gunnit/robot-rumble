# Second review of the whole game (2026-12-11/12): notes

STATUS: [2026-12-12] Review DONE on `main` at 2d2daaa (11 missions, Mission 11 upgraded). The ranked plan with
pictures is `proposals/next-steps/` (proposal.md and the sheets); nothing in `src/` was changed by the review.
Waits for the owner's picks. To resume: read `proposals/next-steps/proposal.md`, then "What was found" below.

The owner's ask (2026-12-11): "lets review it again", then "lets check if we should improve any other mission or
connect the missions with little cut scenes" and "we should also add more detail to some missions that are lacking
it". The bar: Mission 10 and the upgraded Mission 11 (the owner found the first Mission 11 "so so: only one boss, too
easy, too few enemies, too basic graphics").

## How it was done

1. Measured (scripts here, results in `work/`, which git ignores):
   - `bash tools/review2/sweep.sh 8 8`: the never-dodging bot through every mission on 8 jittered seeds with
     `probe.js` (area times, locks, robots beaten, every hit with what was near, the boss fight, the quietest
     stretch). Mission 4 uses its swim bot (`m4sim.mjs`); Mission 7 also runs without the combat bell
     (`RR_NOCOUNTER=1`). `node tools/review2/agg.mjs > tools/review2/work/pack.md` adds it up.
   - `node tools/review2/detail.mjs > tools/review2/work/detail.md`: picture detail per mission and area with the
     robots removed (colours, edges, flat blocks, motion). A measure, not a verdict: dithering counts as edges, a
     dark sky as flat. The art directors' eyes disagreed with it for Missions 10 and 11 (see below).
   - `node tools/review2/frames.mjs`: real frames along every mission and contact sheets (`work/shots/`).
   - Every automated check once (`work/run-tests.sh` lists them). All pass except two stale ones, see below.
   - The live page opened in a real browser: title, NEW GAME, hero select, Chapter 1 card, briefing, Mission 1's
     opening, play: no console errors.
2. Reviewed: one reviewer per mission (code, notes, frames, own probes), each followed by a sceptical second
   reviewer who re-checked facts, findings and scores; two art directors compared the pictures of all missions; one
   narrative designer mapped what links the missions today. 165 findings: 121 confirmed, 43 corrected, 1 refuted.
3. Ranked by three judges (the owner's four points, a child's eyes, value per day of work); upgrades designed for
   the top three; the cut scenes designed three ways, judged and merged into one storyboard.
4. Pictures painted with the real engine: `proposals/next-steps/` (see its notes.md).

## Tools left here

| File | What it does |
|---|---|
| `probe.js` | harness extra: one RV2 JSON line per run (see its header) |
| `sweep.sh`, `agg.mjs`, `levels.js`, `m4sim.mjs` | the sweep over all missions and its summary |
| `detail.mjs` | the picture-detail measure |
| `frames.mjs` | frames and contact sheets of every mission |
| `findings.md` | all 165 findings with both reviewers' verdicts, evidence and fixes |

On Windows: `export RR_GAME="C:/Users/maric/Documents/robot-rumble"` (or wherever the game is), `python` instead of
`python3`. `tools/m11/seeds.sh` calls `python3` and does not run on this PC as it is.

## What was found (the short list; everything is in the proposal)

- By the owner's four points the missions furthest from the bar are 1, 2 and 9 (three robot kinds in Missions 1 and
  2; Mission 9 is 132 s with a 16 s final boss), then 6 and 7.
- The thinnest pictures are in the newest missions: 11 (sea ride, cave), 8 (hatchery, launch pad), 10 (sled run,
  music box hall), 9 (no crowd, grey rock wedges). Missions 1 to 5 are the picture bar.
- Between missions nearly all of the story is read, not shown; the fire button skips every card; Missions 10 and 11
  have no opening scene.
- A bug from the first audit (2026-11-27): Count Clockfang's two heart drops were never wired
  (`bossHeart` in `src/level6_bosses.js` is defined and never called).
- Two test files have stale checks since the campaign's title menu (PR 8): `tools/harness/fixtures/api-fixes.js`
  (2 checks: Enter on the title no longer opens the mission select) and `tools/m8/paths-test.mjs` scene `again`
  (6 checks). With `CAMPAIGN.enabled = false` loaded first, api-fixes passes 37 of 37.
