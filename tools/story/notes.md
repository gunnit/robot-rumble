# The story campaign: Count Clockfang

STATUS (2026-12-22): step 2 of the story campaign (story map, the Count's escape, key pieces, new words) is live (PR 29). The last step, Mission 13, is in too (PR 31, 2026-12-24; notes `tools/m13/notes.md`).
Step 3, the scenes into Missions 2, 3, 4 and 12 (`src/scenes_more.js`), is live (PR 30). The links into Missions 5 and 9
have their chapter card and Mission 8 the tracker card, so every link has a picture story. Step 4, Mission 13, the Midnight Clock Tower
(`tools/m13/notes.md`), ends the story: built on branch `mission13-proposal` (PR 31), the owner is asked before it goes live. Step 1 was the difficulty (`tools/difficulty/notes.md`).

The owner picked "Count Clockfang, with a new last mission" on 2026-12-22. Missions keep their levels and bosses: only
the words, cards and scenes around them changed.

| Chapter | Missions | What ties them |
|---|---|---|
| 1 WHO BUILT THE ROBOTS? | 1-4 | the clues to Mega Oggle |
| 2 THE HUNT FOR MEGA OGGLE | 5-8 | the Count flies off after 6, his storm hides the coast in 7, Mega Oggle names him after 8 |
| 3 THE COUNT'S GOLDEN KEY | 9-12 | each boss leaves a key piece; after 12 he snatches the whole key |

## Where it is

- `src/count_story.js` (`COUNT`): the Count's pictures, the key, which pieces are found, the card after Mission 12.
  A piece is found when its mission has stars in `G.rec`: nothing new is saved and older saves have their pieces.
- `src/story_map.js` (`STORYMAP`): the map. Its cards are the missions' own `preview`s, painted once at a calm moment.
- `src/campaign.js`: the chapter cards (`TALES` 0, 4, 8) and when the map shows (campaign runs only).
- `src/scenes.js`: scene 6 (the escape); the Count's shadow in scenes 9 and 10.
- `src/story.js`: briefing words, the ending after Mission 8, KEY PIECE FOUND on the win screen, `SNATCH`.

Order after a win in a run: map, chapter card, briefing or scene. After Mission 12: the Count's card (all four pieces),
then CASE CLOSED (all clues) or ALL MISSIONS COMPLETE.

Mission 13 is in `CHAPTERS` and `NAMES` of the map, and the card after Mission 12 leads into it.

## Checks

`node tools/story/count-test.mjs` (pictures in `tools/story/shots/`), `tools/audit/story-test.mjs`,
`tools/audit/scenes-test.mjs` (`ONLY=2,3` for some scenes), `tools/campaign/campaign-test.mjs`.
