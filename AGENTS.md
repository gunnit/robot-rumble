# Robot Rumble: shared rules for every coding agent

This file is read by **Codex** (AGENTS.md) and by **Claude Code** (CLAUDE.md imports it).
Both agents work on the same game, so both follow these rules. Keep it current: if you change
how the project works, update this file in the same commit.

## What this is

A side-scrolling run-and-gun HTML5 canvas game (480x270) a parent is making for their two kids
(ages 8-10). Heroes: Ines and Mathias. Missions, in order:

| # | Mission | Main files |
|---|---------|-----------|
| 1 | ROBOT JUNGLE | `src/level1*.js` |
| 2 | VIGO HILLS | `src/level2*.js`, spec `docs/level2-spec.md` |
| 3 | VOLCANO ISLAND | `src/level3*.js`, spec `docs/level3-spec.md` |
| 4 | CORAL KINGDOM (underwater) | `src/level4*.js`, notes `tools/m4polish/` |
| 5 | ALIEN MOTHERSHIP | `src/level5*.js`, spec `docs/level5-spec.md`, notes `tools/m5/` |
| 6 | CLOCKFANG CAVERN | `src/level6*.js` |
| 7 | THE LAST LIGHTHOUSE | `src/level7*.js` |
| 8 | DINOSAUR VALLEY | `src/level8*.js`, design `docs/superpowers/specs/2026-11-27-mission8-dinosaur-valley-design.md`, notes `tools/m8/` |
| 9 | GREAT EGGCUP DERBY | `src/level9*.js`, storyboard `proposals/level9/`, notes and checks `tools/m9/` |
| 10 | WINTER TOY WORKS | `src/level10*.js`, proposals `proposals/level10/` and `proposals/level10-more/`, design `docs/superpowers/specs/2026-12-05-mission10-winter-toy-works-design.md`, notes and checks `tools/m10/` |
| 11 | PREHISTORIC SEAS | `src/level11*.js`, proposals `proposals/level11/`, `proposals/level11-concepts/` and `proposals/level11-upgrade/`, notes and checks `tools/m11/` |
| 12 | SKY DRAGON PARADE | `src/level12*.js`, storyboard `proposals/level12/`, notes and checks `tools/m12/` |
| 13 | MIDNIGHT CLOCK TOWER | `src/level13*.js`, proposal `proposals/level13/`, notes and checks `tools/m13/` |

Engine API for mission authors: `docs/engine-api.md`.

Robot Jungle (upgraded 2026-12) has two mini-bosses, CRATECOPTER at the camp and IRON RAM on the bridge
(`src/level1_minis.js`), four new robots (DANGLER, NESTGUN, BASHER, BUZZWHEEL in `src/level1_robots.js`), the MEGA CRAB
in three acts and a closing scene (`src/level1_ending.js`: the green-eye chip, the cages open, the plane takes the heroes
home). Run `node tools/review2/m1-upgrade-test.mjs`; numbers in `tools/review2/notes.md`.

Vigo Hills (upgraded 2026-12) has the ROBO BEAR as a mini-boss (`src/level2_minis.js`: WARNING, its tune, a tree
shake), four new robots (ZIPTAIL, HOOTBOT, DIGGER, SCAREBOT in `src/level2_robots.js`), the MEGA BEAR in three acts (the
last with the cherry tree it tears out as a club, `src/level2_boss.js`) and a closing scene (`src/level2_ending.js`:
the freed animals, the dog finds the star map). Run `node tools/review2/m2-upgrade-test.mjs`.

The derby (upgraded 2026-12) has the TICKET PUNCH as a mini-boss with four holes, BELLOWS the steam organ in the
Whistle Works (`src/level9_bellows.js`), the PHOTO FINISH in three acts (`src/level9_machines.js`), four racecourse
robots (CORNY, SHUTTERBUG, SPRINGFIN, PEEPER in `src/level9_robots.js`), a cart that can be caught only after BELLOWS, an
opening in three beats and the egg-cup trophy. Run `node tools/review2/m9-upgrade-test.mjs`.

Missions 8, 10 and 11 have more picture detail (2026-12) in `src/level8_detail.js`, `src/level10_detail.js` and
`src/level11_detail.js`; they only paint. Run `node tools/review2/detail-test.mjs`.
The open-air backdrops of Mission 8 (and so the derby) have live details in `src/level8_valley.js` (graphics polish,
2026-12-19; notes `tools/review3/notes.md`); it only paints.
The same round dressed Mission 10's playroom wall (`src/level10_room.js`), gave Mission 11's storm and dusk their
weather (`src/level11_weather.js`) and made the engine's effects richer (shards, embers, casings in `boom()` and
`shoot()`; they roll `fxRand()`, never `rand()`, so the bot's numbers stay).
The boss WARNING band is `drawWarning()` in `src/screens.js` (it glows, it does not blink); Missions 6 and 7 get light
on their walkways from `src/walkway_lights.js`.
Missions 1 to 5 have small living things in the air of each area (butterflies, leaves, embers, plankton...) from
`src/early_life.js`; it only paints, after `drawBehind`.
Coral Kingdom's sea life answers the hero (`src/level4_life.js`: a school that parts, kelp that bends, anemones that
pull in, an octopus that changes colour, sea sparkle, bubble trails); it only paints.
On land the ground answers the hero too (`src/react_life.js`, a `ZONES` table per mission: grass that bends, birds
that fly up, litter kicked up, puddles that splash, snow footprints); it only paints.

Link scenes (2026-12, batch 1) play in place of the briefing card before Missions 6, 7, 10 and 11 (`src/scenes.js`; the
scene into Mission 7 is the Count's escape) and, batch 2, before Missions 2, 3, 4 and 12 (`src/scenes_more.js`). Missions 5 and 9
open with a chapter card and Mission 8 with the tracker card. Missions 10 and 11 have openings (`src/level10_opening.js`,
`src/level11_opening.js`) and Mission 5 a HE GOT AWAY! moment after the boss (`src/level5_escape.js`). Scenes never end
on fire keys before their last shot; Enter skips. Run `node tools/audit/scenes-test.mjs`; notes in `tools/review2/notes.md`.

Count Clockfang ties the missions together (2026-12-22, the owner's pick; notes `tools/story/notes.md`). Chapter 1 WHO BUILT
THE ROBOTS? (Missions 1-4), Chapter 2 THE HUNT FOR MEGA OGGLE (5-8), Chapter 3 THE COUNT'S GOLDEN KEY (9-13). He escapes after
Mission 6, the bosses of Missions 9 to 12 each leave a piece of his golden key (`src/count_story.js`, read from the saved
stars) and he snatches the whole key after Mission 12. Mission 13 ends the story: he becomes the keeper of the town clock. The story
map between missions of a campaign run is `src/story_map.js`: a new mission needs a place in its `CHAPTERS` and a name in
`NAMES`. Run `node tools/story/count-test.mjs`.

Robot Jungle and Vigo Hills support two-computer co-op from **2 players online** on the title screen.
Ines hosts and Mathias joins by invite or code. Ines presses Enter after Mission 1 to take both heroes
and their team score into Mission 2 in the same room. Either hero can drive the farm tractor.
Co-op gameplay lives in `src/coop-game.js`, the engine and the two missions. Room controls and the guest
picture live in `src/online-room.js` and `src/online-picture.js`. The two-seat WebSocket relay in
`online/` runs separately from GitHub Pages. Run `node tools/coop/campaign-test.mjs` for the campaign,
`node tools/coop/vigo-combat-test.mjs` for Vigo combat and `node tools/coop/rescue-test.mjs` for revives.
Local setup, direct and relay controls, and the two-player pilot are in `tools/coop/notes.md`.

The heroes, the plain robots of Missions 1 and 2, the prisoner and the derby's cast are painted in `src/characters.js`,
`src/characters_robots.js` and `src/characters_derby.js` (characters polish, 2026-12; notes `tools/characters/notes.md`). They only
paint: each type's own `draw` calls its painter and then draws its warnings. Look at a change with `node tools/characters/sheet.mjs`.

Story across missions (THE OGGLE CASE FILE): `src/story.js` (briefings, a clue per boss, the Case File, the bridge
card after Mission 7, the ending after Mission 8 and CASE CLOSED once all eight clues are found; the two last
pictures are Mission 8's, `src/level8_story.js`); notes and its test in `tools/audit/`
(`node tools/audit/story-test.mjs`). The ending card leads into the derby. Its finish photo is a souvenir
outside the original eight-clue collection. Every mission needs a `BRIEF` entry. The derby draws its
souvenir with the level's `drawWinExtras` hook. Run `node tools/m9/derby-test.mjs` for the mounted
and on-foot chase, missed pennants at the dock, the ticket roll, photo cues and checkpoint rewards.
TOPS joins at Fern Fork before the second bell. The cart chase starts later at the inside lane.
The seven-section course and reference playthroughs are in `tools/m9/notes.md`.

Winter Toy Works is a stand-alone adventure after the derby (no clue). Its briefing is three keys on the level
(`briefFrom`, `briefNote`, `briefGuide`), which `src/story.js` reads for any mission after the derby. Run
`node tools/m10/m10-test.mjs` for what a child meets (every toy robot's warning and ways out, the sled run and its
avalanche, the toy train, the paper plane, the Jack-in-the-Box King's fight) and `node tools/m10/browser-check.mjs`
for the built file in Chromium with sound. The second cast (Skid, Sir Snap, Nesty, Poppet, Tinker) is in
`src/level10_more.js`; the King plays three acts (`KG.ROUND` in `src/level10_boss.js`). One run of the harness bot says little in this mission: judge a change on
`node tools/m10/phases.mjs 4` (every start phase of the bot with four seeds, eight minutes). Numbers: `tools/m10/notes.md`.

Prehistoric Seas (Mission 11) is a stand-alone sea adventure after the Toy Works (no clue; briefing keys on the level,
`BRIEF[10]` in `src/story.js`). The hero rides PADDLES the plesiosaur across the sea (`src/level11_rides.js`: Down dives,
the sea cave's rising tide), robot sea creatures leap at a ring they show first, and a TRUE FACT card appears when an
animal is freed (`FACTS` in `src/level11.js`, sources in `tools/m11/notes.md`). Two mini-bosses guard the area ends: SCORPIO on the beach
and KING COIL at the end of the sea ride (`SC`, `KC` in `src/level11_minis.js`); the second cast (pterodrone, trilobot,
jellybot, helicobot, belemnobot) is in `src/level11_more.js`. The boss is the ROBO-MEGALODON in three acts
(`MG` in `src/level11_boss.js`: leaps, then a torpedo rack, then a storm with double leaps). Run `bash tools/m11/seeds.sh 1 48` for balance (the bot on 48 seeds) and
`node tools/m11/browser-check.mjs` for the built file in Chromium with sound. Numbers and dials: `tools/m11/notes.md`.

Sky Dragon Parade (Mission 12) follows Prehistoric Seas. Each district scrolls both ways until its boss.
Press Enter near a door and win a note at either of the two challenges to open the gate. Both give a damage
bonus. Climb for a lucky cat shield. Hold Z at a lantern to swing. P opens the route map. Street movement,
doors and rewards live in `src/level12_districts.js`, the six challenges in `src/level12_routes.js` and the map
and route art in `src/level12_festival.js`. The 14 robots are in `src/level12_enemies.js` and Boompaw, Fanfare
and Brassjaw in `src/level12_boss.js`. See `tools/m12/notes.md` for routes and balance. Run
`node tools/m12/m12-test.mjs`, `node tools/m12/seeds.mjs 48` and `node tools/m12/browser-check.mjs`.
The original eight clues are unchanged. Campaign checkpoints support optional `LV.saveProgress()` and
`LV.restoreProgress(data)` hooks. Mission 12 stores notes and lucky cats and accepts old note arrays.

Midnight Clock Tower (Mission 13) is the last mission of the story. Bells stop time for the robots, the gear shaft is climbed
straight up (no vertical camera: `S.up` in `src/level13.js` moves the screen's objects), pendulums are held with Z, four doors lead
into old missions and free a friend each (`src/level13_rooms.js`), the parade dragon flies to the clock (`src/level13_flight.js`) and the
Count fights in three acts (`src/level13_boss.js`). The harness bot cannot play it: use `node tools/m13/seeds.mjs 8 0`. Run
`node tools/m13/m13-test.mjs` (parts 1, 2, 3 can run side by side) and `node tools/m13/browser-check.mjs`. Rules and numbers: `tools/m13/notes.md`.

Campaign (`src/campaign.js`, notes and checks in `tools/campaign/`): the title screen offers NEW GAME (Mission 1 onwards,
with a prologue), CONTINUE (the saved checkpoint or mission, localStorage `robotRumbleCampaign`) and CHOOSE MISSION (the
free mission select, which never touches the save). Story cards between chapters are `TALES` there (they open
Missions 1, 5 and 9; a mission with a link scene must not have one). In a run each win leads to the story map, so a walk
from one mission to the next takes one Enter more. A new mission needs no change in it: a finished campaign's CONTINUE picks the new mission up
by itself. A test that goes from the title to the mission select presses Right twice (to CHOOSE MISSION) before Enter.
Run `node tools/campaign/campaign-test.mjs` and `node tools/campaign/browser-check.mjs`.

Difficulty (`src/difficulty.js`, 2026-12-22): EXPLORER, HERO and LEGEND, asked on NEW GAME and CONTINUE, UP / DOWN on the
mission select. All dials are in `LEVELS_D` there, one number per chapter (Missions 1-4, 5-8, 9 and later), so the game
gets harder as the story goes on. They count only in a game started from the menus: `devStart`, the harness and two
players online play every mission as tuned (add `--diff hero` to the harness, `?diff=hero` in the browser). New code
asks `DIFF.hearts()` for the full hearts of a hero, `DIFF.low(p)` before a helping heart and `DIFF.safe(n)` for safe time
after a hit; never write 3 for full hearts. A new common robot goes into `COMMON`, a new straight shot into `STRAIGHT`.
Run `node tools/difficulty/difficulty-test.mjs`; measure with `node tools/difficulty/measure.mjs`. Numbers:
`tools/difficulty/notes.md`.

For Coral Kingdom, run `node tools/mission4/test.mjs` for the swim controls, net and shipwreck.
Use `node tools/m4polish/sim-nododge.mjs 0 1` for a full scuba run and append `sub` for the mini-sub.
The land-mission bot cannot steer to the depth of the underwater objectives.

Fixes after the audit of 2026-12-22: Escape, P or Q leads back from the mission select and the hero select; the common jump
(`updatePlayer` in `src/engine.js`) forgives a press 7 frames early or 5 frames late (`JUMP_EARLY`, `JUMP_LATE`; Missions 4 and 7's
belfry have their own movement); floating words (`G.texts`) are lifted clear of each other by `drawWords()` (a tip with its own
plate sets `fixed: true`); N switches sound effects and spoken lines, M the music. Run `node tools/audit/fixes-test.mjs`.

## Where things live

- **Repo:** https://github.com/gunnit/robot-rumble (branch `main`)
- **Live game:** https://gunnit.github.io/robot-rumble/ (GitHub Pages, redeploys on every push to `main`)
- **Local folder:** `/Users/macbookair/game` on macOS or `C:\Users\maric\Documents\game` on Windows. If your app gives you a
  separate scratch folder, use it only for throwaway files and edit the game in this folder.

## Start of every session

```bash
cd /Users/macbookair/game
git status            # uncommitted changes? another agent may be mid-task: ask before touching them
git pull --rebase     # get what the other agent pushed
```

Then read the notes for the area you will touch (`tools/<task>/notes.md`, the mission spec in `docs/`).

## Making changes

1. Edit `src/*.js`. Load order is `src/manifest.json`; a new file must be added there.
2. Never edit `index.html` by hand. Rebuild it: `python3 build.py`
   (inlines every `src/` file into `index.html`, the single file the kids double-click and the file Pages serves).
3. `dev.html` loads `src/` directly: serve the folder (`python3 -m http.server 8123`) and open
   `http://localhost:8123/dev.html` for quick checks without rebuilding.
4. Test with the headless harness (`tools/harness/README.md`; run `npm install` in `tools/harness` once):
   ```bash
   node tools/harness/harness.mjs sim --level N --seed 1      # bot playthrough of mission N
   ```
   Fixtures in `tools/harness/fixtures/` (flow-selftest, api-fixes, engine-selftest, ...).
   Reference numbers per mission are in the mission notes; a change must not break earlier missions.

## End of every session (or every finished step)

```bash
python3 build.py
git add -A
git commit -m "<mission/area>: <what changed>"
git push              # deploys to the live game within about a minute
```

- Commit small and often, with a message that says which mission/area changed.
- Always commit `index.html` together with the `src/` change it was built from (they must match).
- If `git push` is rejected, `git pull --rebase`, rebuild (`python3 build.py`), commit, push again.
  On a conflict in `index.html`, never merge it by hand: resolve `src/` and rebuild.

## Two agents, one game

- Only one agent edits at a time. If `git status` shows changes you did not make, stop and ask the user.
- For bigger parallel work, use a branch (`git switch -c m8-proposal`) and merge into `main` when done.
- Durable notes go in `tools/<task>/notes.md` (tracked, with a STATUS line at the top so the other agent
  or a restarted session can resume). Scratch (screenshots, probes, work copies) goes in sub-folders of
  `tools/<task>/`; `.gitignore` keeps those local.
- `backup/` is local only; git history is the backup now.

## How the user likes new missions made

- New mission: make a **screenshot proposal first** (real-engine mock frames + a short list of choices),
  wait for their picks and "build it".
- Each mission must be clearly better than the one before. Mission 2 is the quality and difficulty bar:
  the never-dodging bot takes about 150-170 s and 10-14 hits.
- Fair for 8-10 year olds: readable warnings before attacks, an escape for every attack, heart drops.
- No flashing over three times a second on a big area (photosensitive players): a big robot glints, it does not
  turn white at every hit (`docs/engine-api.md`, "A big robot glints"); hold a new one to `tools/flash/glint-test.mjs`.
- Original art and characters only.
