# Campaign: NEW GAME / CONTINUE and the chapter story cards

STATUS (2026-12-11): built on branch `campaign-continue`, tests green, waiting for the owner's play test and merge.

## What the player sees

- Title screen: LEFT/RIGHT (or UP/DOWN) between **NEW GAME**, **CONTINUE** and **CHOOSE MISSION**, Enter picks.
  CONTINUE is greyed until there is a save; the line under the buttons says where it resumes and on which level.
- NEW GAME and CONTINUE then ask for the level (EXPLORER, HERO, LEGEND; 2026-12-22, `tools/difficulty/notes.md`). The
  save keeps it in `diff`; a save without one is HERO. A walk from the title takes one Enter more because of it.
- NEW GAME over an existing save asks "START A NEW GAME FROM MISSION 1?" (NO is the default; Esc also says no).
- NEW GAME: hero select, the prologue (Chapter 1: The Oggle Case), Mission 1's briefing, and on through the
  missions in order (a win always led to the next mission).
- CONTINUE: hero select (starts on the saved hero), then the saved checkpoint with 3 fresh lives and the saved score
  ("WELCOME BACK!"), or the start of the saved mission (tale, briefing, intro) when no checkpoint was reached.
  The owner chose "last checkpoint" on 2026-12-11.
- CHOOSE MISSION: the old free mission select. It never reads or writes the save.
- Since 2026-12-22 (`tools/story/notes.md`): after each win of a run, and on CONTINUE to a mission's start, the story map
  comes first (Enter closes it), then the chapter card if the mission opens one (Missions 5 and 9), then the briefing
  or link scene. The old "Chapter 2: New Adventures" card after the derby is gone.
- The last mission won inside a run: ALL MISSIONS COMPLETE shows "TO BE CONTINUED: THE COUNT HAS THE KEY!" (with a
  piece missing: "TO BE CONTINUED... NEW MISSIONS ARE COMING!") and
  the save points past the end. CONTINUE stays greyed ("ALL MISSIONS DONE! NEW ONES ARE COMING SOON") until a new
  mission is added to LEVELS: then CONTINUE starts it.

## How it works (`src/campaign.js`, after `story.js` in the manifest)

- One save slot, localStorage `robotRumbleCampaign` = `{ v, level, cp, score, score0, hero, diff }`: the next place to
  play from. Written only during a NEW GAME / CONTINUE run, never in online co-op (`G.p2`) or the test arena: at each
  mission start, each new `G.checkpoint`, and each win (then `level + 1`, `cp 0`).
- A checkpoint resume is `beginMission(cp, false)` + `G.checkpoint = cp`, the same rebuild as a continue after GAME
  OVER (`loadLevel(G.checkpoint)`), so every mission's `load(cp)` already supports it.
- `TALES[i]` plays before mission i's briefing when the mission follows a win (or a CONTINUE to its start); TALES[0]
  only on NEW GAME. A new mission needs no tale; add one only when it opens a new chapter.
- `CAMPAIGN.enabled = false` brings back the old title ("PRESS ENTER TO START" straight to the mission select);
  `tools/harness/fixtures/flow-selftest.js` does that.
- A browser test that walks from the title to the mission select must press Right twice first (to CHOOSE
  MISSION): `tools/m8/browser-check.mjs` and `tools/m10/browser-check.mjs` do.

## Checks

- `node tools/campaign/campaign-test.mjs` (about 2 minutes): the menu, the save, NEW GAME over a save, CHOOSE
  MISSION leaving the save alone, both tales, the end and a new mission appearing, a stored and a broken save, and
  CONTINUE at every section checkpoint of every mission (4 s of play each, no errors).
- `node tools/campaign/browser-check.mjs` (about a minute): Chromium, real keys, NEW GAME to the first checkpoint,
  the page opened again, CONTINUE back at that checkpoint.
- `node tools/audit/story-test.mjs` steps through Chapter 2 after the derby.
