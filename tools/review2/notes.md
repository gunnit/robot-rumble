# Second review of the whole game (2026-12-11/12): notes

STATUS: [2026-12-12] Review DONE; the owner approved the whole plan ("proceed", "lets merge everything"). Step 1, the
fixes, is merged (PR 13; check: `node tools/review2/fixes-test.mjs`). Step 2: Mission 1's upgrade is merged (PR 14;
`node tools/review2/m1-upgrade-test.mjs`), Mission 2's is built (branch `m2-upgrade`, see "Step 2: Mission 2 upgrade
as built" at the end; `node tools/review2/m2-upgrade-test.mjs`). Next: Mission 9's play upgrade
(`proposals/next-steps/designs/upgrade-m9.json`), then picture detail (11, 8, 10) and the cut scenes. To resume: read
`proposals/next-steps/proposal.md`, then the end of this file.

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

## Step 1: the fixes as built (2026-12-12)

Bot medians (jittered bot + probe, `bash tools/review2/runs.sh <mission> <first seed> <last seed>`), before > after:

| Mission | What changed | Bot before | Bot after |
|---|---|---|---|
| story | X (fire) cannot skip a card before 3 s (Enter always can), the briefing stays after a blur, CLUE FOUND shows at once, three texts | | |
| 1 | a freed prisoner's gift flies to the hero (`giftsHome` in level1.js); hero hint under 3 blinks a second | 135 s, 11.5 hits | 126 s, 10 |
| 2 | the first laser of phase 2 is the LOW one; a heart as phase 2 begins; the end's screen flash 3 times a second | 162 s, 11 | 160.5 s, 10 |
| 3 | lava lock's bee leaves after 5 s held back by the lava rule; DUCK AND SHOOT THE FINS! on the sandbar; no shark warning under a falling lava bomb; the lagoon shark leaps where it warned | 200 s, 13.5 (20 seeds) | 199 s, 13 |
| 4 | the dolphin's pearl comes after the INK CAPTAIN; AIM AT THE GLASS DOME: x2 tip; tentacle row 3 blinks a second | 159 s, 10 | 164 s, 10 |
| 5 | JUMP AND SHOOT THE EYE! (again after 3 PINGs), LOW ROBOT: DOWN + X!, checkpoints at both arenas | 184 s, 8.5 | 182 s, 8.5 |
| 6 | the Count's two hearts, an empty gun takes the next loaded one, the Count keeps his damage after GAME OVER | 197 s, 15.5, continue most runs | 171 s, 10, 1 continue in 8 |
| 7 | WARNING for the Bell Heron; the Manta's WARNING at full length | | |
| 8 | TOPS's keys on a strip for the whole ride; CLUBTAIL says JUMP! and gathers speed over her first frames | 201 s, 10 | 202 s, 9.5 |
| 9 | no blinking hero through the ending (`p.steady` in the engine) | | |
| 11 | Down held keeps Paddles under up to 130 frames; tips 3.5 s; fact cards wait during fights | | 206 s, 13 |

Left out: Mission 10's H.M.G. at the hall door. Swapping it with the heart (7160) or the shotgun (6500), or making the
JAM gauge count hits, each made the King's fight 50-64 s and the bot lose lives (16-20 hits, continues). It belongs
with the Toy Works detail work, judged on `node tools/m10/phases.mjs 4`.
Known stale tests (fail on main too): `tools/harness/fixtures/api-fixes.js` (2 checks) and `tools/m8/paths-test.mjs`
scene "again" (6 of 305).

## Step 2: Mission 1 upgrade as built (2026-12-12)

Design: `proposals/next-steps/designs/upgrade-m1.json`. Check: `node tools/review2/m1-upgrade-test.mjs` (22 checks).

| Part | Where | What |
|---|---|---|
| MEGA CRAB in three acts | `src/level1.js` (`crabAct`, 'retreat', 'claw'), `src/level1_crab.js` | 330 hp in thirds; between acts it backs into the bay (shutter half down, CRACK! heart, ACT n OF 3); act 2 adds the stomp and a 56 px missile row; act 3 the CLAW SHOT (floor line, then the claw on its chain: jump it; the core is open for double damage) and a double stomp 100 frames apart. Lamps and ACT n OF 3 under the name bar. |
| CRATECOPTER | `src/level1_minis.js` (`CC`) | Lock 2460 (replaces the camp wave). hp 45, flying. CRATE DROP onto a ring (the crate stays: a coin, or a heart for a hero on his last), SOLDIER DROP on a rope, and from half health the SWOOP (red line at head height, DUCK!). |
| IRON RAM | `src/level1_minis.js` (`RAM`) | Lock 3720 (the bridge tank, now named, hp 56). After its CRACK! the RAM: revs, chevrons, a stop line 90 px from the left edge, drives at 4.5 px a frame (jump it), then waits with its engine deck open (x2). |
| Both mini-bosses | `src/level1_minis.js` | WARNING, the reef boss tune, checkpoints at `at` and `at + 1`; on-screen soldiers, bashers, drones and danglers leave at the WARNING and touch no one while they go. |
| Four new robots | `src/level1_robots.js` | DANGLER (jungle 880, 1370, camp 2350), NESTGUN (1880, 2940), BASHER (2150, 2990 asleep until CRATECOPTER is down, 3430), BUZZWHEEL (3150, 3480, 4150). They took the places of soldiers. A robot waiting out of the play (a DANGLER in the canopy, a BUZZWHEEL before its roll-in) is parked 5000 px away so nothing aims at it. |
| Closing scene | `src/level1_ending.js` | Chip with a green eye, cages open, the plane and its ladder, fade to MISSION COMPLETE: 6.5 s, ENTER: SKIP. Runs in the engine's scripted-keys mode (G.intro, LV.intro swapped while it plays). The three cages in the arena wall live here too. |

Bot (8 jittered seeds, `bash tools/review2/runs.sh 1 1 8`): before 126 s and 10 hits; after 146.7 s and 11.5 hits, no
continue (Mission 2 is 160.5 s and 10 hits). Two traps found on the way: a hidden robot that is still on the screen
draws the bot's fire forever (it fired at a waiting BUZZWHEEL for 100 s), and the bot only aims up at a type marked
`flying`. Not built from the design (left for later): the supply drop at the radio mast, the extra scenery (conveyor,
road block, butterflies, field workshop) and the tip boards.


## Step 2: Mission 2 upgrade as built (2026-12-12)

Design: `proposals/next-steps/designs/upgrade-m2.json`. Check: `node tools/review2/m2-upgrade-test.mjs` (30 checks).

| Part | Where | What |
|---|---|---|
| ROBO BEAR mini-boss | `src/level2_minis.js` (`RB`) | Lock 2250 now holds only the bear (90 hp): WARNING, its own tune (`TRACKS.robobear`), checkpoints 2250 and 2251. THROW shows its landing spot (shadow, then blinking brackets), TREE SHAKE (it hugs a chestnut tree away from the heroes; three rings, then branches fall), CHARGE shows its lane; at half health ROAR!, CRACK! and a heart, two wolves. Robots left on the screen run off. |
| MEGA BEAR in three acts | `src/level2_boss.js` (`ACT2`, `ACT3`, `stepTear`, `stepSlam`, `stepSweep`, `drawClub`) | Lamps under the bar (drawn by `src/level2_minis.js`). Act 2 at two thirds: laser HIGH, pound, laser LOW, roar, toss, pound. Act 3 at one third: it tears out the cherry tree at 6136 (a heart cherry; `L2.torn` hides the tree, `src/level2_world.js`) and fights with it: CLUB SLAM (a shadow follows the hero 30 frames, then stays 60 with a red !; up to two hearts shake out), CLUB SWEEP along the ground (dashed line, JUMP!, never at a rider: CLONK!), toss and pound; no lasers. The marks are drawn over the grass (`MB_CLUB_MARKS`). |
| Four new robots | `src/level2_robots.js` | ZIPTAIL (trees 300, 1480, 4690, 5130; ring at the hero's feet, nut bomb; a shot into the canopy top knocks it out), HOOTBOT (1700, 1940; line at head height, DUCK!; a ducking hero is never hit), DIGGER (3190, two in lock 3500, 4760; ring and !, pops up; the tractor squashes the mound), SCAREBOT (the painted scarecrow at 3618 in lock 3500, and 3880; two rings, two hops, STUCK! and double damage). They took the places of wolves. Waiting robots (underground, asleep) are parked 5000 px away. |
| Closing scene | `src/level2_ending.js` | One second after MEGA BEAR DOWN!: the freed animals trot in, the dog with the H fetches a star-map scrap from the wreck (or the hero finds it), A STAR MAP... WITH A VOLCANO!, the ferry hoots, fade to MISSION COMPLETE: 6.5 s, ENTER: SKIP. Built like Mission 1's. |

Bot (8 jittered seeds, `bash tools/review2/runs.sh 2 1 8`): before 160.5 s and 10 hits; after 179.6 s and 12 hits, one
continue in eight runs (the design's target: about 175 s, 12-13 hits, under Mission 3). Found on the way: the bot aims
up only when it stands within 24 px of a flyer, so a 16 px squirrel in a tree drew its fire for long stretches while
wolves bit it (fixed with the design's rule that a shot into the canopy top counts). Not built from the design (left
for later): the Z: HOP! cue and fairer shockwave for a rider, the tractor key strip, a spare tractor on a continue, the
new scenery (water mill, deer, swallows, the giant arena tree with its swing), the per-hero warning gate.
