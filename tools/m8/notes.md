# Mission 8 (DINOSAUR VALLEY): build notes

STATUS: [2026-11-28] BUILT and verified on branch `dino-mission-8`, stacked on `mission-audit-story` (PR 1). Draft PR 2
(https://github.com/gunnit/robot-rumble/pull/2) is open against that branch; nothing is on `main` (so nothing is live).
Looked over once more by its builder after the hand-over ("A second look" below): three small things fixed, each
with a test. Waits for the owner's review and play test. To merge: PR 1 first, then point PR 2 at `main`.
To resume: read "Open points" at the end; everything above it is done and measured on the code as committed.

Request (owner, 2026-11-27): "build the dinosaur mission making it amazingly good". Taken as the go-ahead to build,
so there was no screenshot proposal first, unlike earlier missions (PR 1's story had already announced the dinosaurs);
the owner was told so at the start. The design doc records what was chosen and what was rejected.
What it is and every rule it keeps: `docs/superpowers/specs/2026-11-27-mission8-dinosaur-valley-design.md`.
Pictures of the built mission, 14 frames with captions: `proposals/level8/built-sheet.png`.
Engine hooks and globals: `docs/engine-api.md`, section "Mission 8". Each `src/level8*.js` starts with a header
comment that is the exact reference for that file.

## Running it

```sh
cd <repo>; export RR_GAME=$PWD                 # the harness reads the game from RR_GAME (default: the Mac's folder)
node tools/harness/harness.mjs sim --level 8 --seed 1                      # the bot plays Mission 8 (src/)
node tools/harness/harness.mjs sim --level 8 --seed 1 --html index.html    # the same on the built file
node tools/harness/harness.mjs sim --level 8 --seed 1 --extra tools/m8/trace.js 2> trace.txt   # who hit it, where
```

`--extra` takes one file; repeat it for more (`--extra a.js --extra b.js`). `hitsBySection` has 6 entries (the
fourth is the chase on TOPS: hits there cost her pips, not hearts). Seed and hero: the hero does not change a run.

## Three test players (none of them ever dodges)

The harness's bot presses jump every 42 frames and a jump lasts about 40, so it is in the air nearly all the time:
most of its shots fly over anything that walks, and what hits it depends on where its hops happen to fall. One
player is therefore not enough to judge a change. All three never dodge, never stop and never get off a ride.

| Player | Extras after `--extra tools/m8/trace.js --extra tools/m8/jitter.js` | What it is |
|---|---|---|
| hopper | (none) | the harness's bot as it is |
| steady | `--extra tools/m8/steady.js` | the same without the hop: stands and shoots |
| runner | `--extra tools/m8/runner.js` | holds Right and Fire between the locks, plays like steady inside them |

`jitter.js` starts the bot 0 to 41 frames late, drawn from the seed. Without it the first 35 seconds are the same on
every seed (nothing random reaches the bot that early), and one coincidence there reads as "every run".
Judge a change on jittered ensembles (hopper 36 seeds, steady 24, runner 24: 84 runs, about 3 minutes on 4 cores),
never on one seed.

## Reference numbers (the code as committed)

Plain bot, no extras, `src/` and built file identical, both heroes identical, `errors: []`, `warnings: []`:

| Seed | Time | Hits by area | Lives lost | Continues | Freed | Score | Frames |
|---|---|---|---|---|---|---|---|
| 1 | 206.4 s | 0 0 2 1 4 4 (11) | 2 | 0 | 8 | 27550 | 12661 |
| 2 | 205.8 s | 0 0 1 0 3 6 (10) | 2 | 0 | 7 | 27050 | 12621 |
| 3 | 193.8 s | 0 0 3 2 2 5 (12) | 1 | 0 | 6 | 25950 | 11905 |

Jittered ensembles (all 84 runs won, no error, no warning):

| Player | Hits (range) | By area | Time | Lives lost | A continue in | Freed |
|---|---|---|---|---|---|---|
| hopper, 36 seeds | 10.7 (6-15) | 0.4 0.4 2.7 0.4 2.1 4.5 | 199 s (184-224) | 1.6 | 4 of 36 | 7.4 |
| steady, 24 seeds | 9.0 (8-10) | 0.0 1.0 2.8 0.0 0.0 5.2 | 200 s (192-209) | 1.8 | 0 of 24 | 8.0 |
| runner, 24 seeds | 10.8 (8-13) | 0.0 1.8 2.8 0.0 0.9 5.3 | 177 s (166-184) | 1.6 | 0 of 24 | 8.0 |

Camera locks, median seconds (hopper / steady / runner): first lock 10.2 / 10.2 / 15.0, lagoon 10.9 / 14.8 / 12.9,
CLUBTAIL 23.3 / 19.3 / 15.4, hatchery 11.3 / 7.3 / 7.5, OGGLE REX 42.4 (38-54) / 40.3 / 40.6.
The hopper frees 7.4 of the 8 hatchlings because it hops over a cage now and then (as it does in Mission 1).

The same players on other missions, for scale (same tools, jittered):

| Mission | Player | Hits | Time | Lives lost | A continue in |
|---|---|---|---|---|---|
| 2 VIGO HILLS (the bar: 10-14 hits, 150-170 s) | hopper, 24 | 12.2 (9-19) | 164 s | 1.3 | 1 of 24 |
| 2 | steady, 12 | 13.4 (10-23) | 167 s | 1.8 | 1 of 12 |
| 6 CLOCKFANG CAVERN | hopper, 24 | 12.4 (6-19) | 185 s | 3.0 | 12 of 24 |
| 7 LAST LIGHTHOUSE (its pilot rings the bell) | hopper, 24 | 1.8 (1-2) | 151 s | 0.0 | 0 of 24 |
| 8 DINOSAUR VALLEY | hopper, 36 | 10.7 (6-15) | 199 s | 1.6 | 4 of 36 |

Reading: Mission 8 is inside the hit band of the bar, about 35 seconds longer than Mission 2 (six areas, two giants),
and a never-dodging player needs a continue about one run in nine (Mission 2: one in 24; Mission 6: one in two).
The steady player on Mission 6 is no measure (it wins 5 of 12: that bot is not made for Mission 6).

## What the bots never do: `paths-test.mjs`

```sh
RR_GAME=$PWD node tools/m8/paths-test.mjs                             # src/, all scenes: ALL OK (305 checks)
RR_GAME=$PWD RR_HTML=$PWD/index.html node tools/m8/paths-test.mjs     # the built file: the same 305 lines
RR_GAME=$PWD node tools/m8/paths-test.mjs dodge giants                # only the scenes named
```

A full run takes about 10 minutes on one core (dodge and giants are the long scenes); name scenes while working.
It plays in the real game, with the strict stand-in for the browser's sound (`audio-check.js`).
(305 is the sum of the scenes below. The last run of all scenes at once printed 299, before the glint scene grew
from 8 checks to 14; "A second look" says what was played after that.)

| Scene | Checks | What it plays |
|---|---|---|
| tops | 21 | every key of the ride, getting off and on, four hits tire her, she runs ahead and waits |
| chase | 18 | the bite: its tell, running on escapes it on foot and on TOPS, a hero who never moves is bitten again and again |
| foot | 21 | the chase on foot, with TOPS about and without her: Right alone gets through the three walls and the gate, no way back over the chasm, walking back into the Rex |
| raptor | 11 | the ring from the first frame of the crouch, where it lands, who it hurts |
| intro | 41 | the opening scene to its end, and skipped at seven different moments |
| continue | 66 | game over and continue at each of the eight checkpoints (the two of CLUBTAIL's arena among them): area, music, TOPS, the chase, and play goes on |
| again | 13 | a second try in the same sitting, by the keys a child presses (quit, title, mission, hero, briefing, opening scene): every try says the three tips, a continue from further on does not, and no light of an explosion is left from the try before |
| rex | 12 | a hero between its feet is blown back (SHOO!); after a continue it comes back with the health it had, 75 % at most |
| dodge | 40 | every attack: it hits a hero who does nothing, no sooner than its tell; the escape the game teaches works when begun 15 frames late |
| giants | 45 | the arena rule for both giants, the Rex's call, robots alive at its fall, the fall and the master switch, the last-life rule, where the switch lands |
| glint | 14 | each giant: one glint as a picture (the same frame painted without it, with it, without it) lightens the giant, 3858 px2 of CLUBTAIL and 8912 px2 of the OGGLE REX, and is no flash (89 and 418 px2 change by a tenth of white or more; a flash counts from 3600); under steady fire 12 glints of 6 frames in six seconds, never more than two beginning within a second |
| draw | 3 | pictures no run shows: the hero select behind Mission 8, a nest at every stage of damage |

Memory: each test game holds about 190 MB of pictures outside the JavaScript heap, and the canvas library only gives
them back when the event loop turns. The test therefore calls `await rest()` (collect, then one turn of the loop)
before each new game and stays at about 0.65 GB. Without it 80 games add up to 15 GB. Keep that line when adding a scene.

## The real browser: `browser-check.mjs`

`node tools/m8/browser-check.mjs [outdir]` (needs `python3 build.py` first, and Playwright with Chromium): ALL OK
(34 checks, about a minute and a half). On the built file as committed:

- The harness bot's keys, played back in Chromium with sound on and painted every frame (12663 pictures), end as the
  Node run did, to the frame: 206.4 s, hits 0 0 2 1 3 5, 2 lives lost, score 27550, 8 freed. (This run takes
  painting's random numbers from a generator of its own on both sides, so it is not the plain seed 1 above.)
- No error and no warning from the page. Web Audio took exactly the 2227 effect tones and 383 effect noises the
  Node run asked for, none refused. All five tunes started.
- Ten pictures of the same frames, Node against Chromium: at most 1 of 129600 pixels differs.
- An update takes 0.09 ms and a picture 0.9 ms on average (a frame has 16.7 ms).
- By hand with real key presses from the title screen into the mission, in real time: 60.0 updates a second, no
  picture late in ten seconds of play, for a patient player and for a hasty one who skips the opening scene.
  Nothing was left to paint when the mission started (the scenery is painted ahead on the menus and the briefing).

## Small tools

- `audio-check.js` (extra): a strict stand-in for the browser's AudioContext. The harness has no sound, so a wrong
  number in a sound call is never seen there, and in a browser it THROWS inside the enemy's update, where the engine
  drops that enemy (a boss would vanish in its fight). Seed 1: 4257 tones and 1240 noises, none refused, no odd
  call, and the run is byte for byte the run without the check. Its "loudest moment" is an upper bound (every peak
  at once): 1.63 of full scale on seed 1 (in the chase, x 4523), of which 1.15 are the engine's own explosions
  (`engine.js` `boom`, several robots going up together). The same measure on seed 1 of the other missions it can
  check: Mission 1 1.27, Mission 2 1.53, Mission 3 2.78, Mission 5 1.21, the engine's explosions the bulk each time.
  So Mission 8 is as loud as the game was; whether the engine should limit its explosions is a question for all of it.
- `paint-apart.js` (extra): painting takes its random numbers from its own generator and can be asked for never,
  every 15th frame (the harness), every frame (a browser) or twice a frame. Result: the same run however it is
  painted, apart from two things for show (the engine's screen shake, the sparks of CLUBTAIL's spike volley).
- `coverage.mjs`: which lines of `src/level8*.js` no test ever ran (V8 coverage of any number of runs). Before the
  dodge and giants scenes were written 98.7 % had run; what was left and is real behaviour became those scenes
  (the arena rule for each kind of robot, the last-life rule, the Rex's call with compys alive, the switch moved off
  the captain's landing spot, direct hits of eggs and spit). Not measured again since.
- `music-check.mjs`: the five tunes without ears (whole bars, ranges, clashes between tune and bass, and the game's
  own player runs each twice round). `keys-rec.js` writes a run's keys down for the browser check.

## What the tests found, and what was done

- **The raptor was not fair** (found by the dodge scene, fixed in the game). Its header promised "walk away or
  under it", and its ring only showed at take-off. Measured on an empty stage: a hero who walked on under the
  leaping raptor was hit in 4 of 10 cases with an instant reaction and in 10 of 10 when he started 15 frames after
  take-off. Now the raptor picks its spot when it crouches (where the hero stands then), the ring shows from the
  first frame of the crouch to the landing, and the pounce hurts only a hero with a foot in the ring. Latest safe
  start after the ring shows: 66 frames walking on under it and 75 walking back at its first pounce (48 and 57
  later). The hopper's hits fell from 12.6 to 10.7 a run (36 seeds): a leaping raptor was the nearest robot at 88 of
  its 455 hits before (2.4 a run, its body flying into a bot that never stands still) and at 1 of 384 now. Steady
  and runner did not change by one byte on any of their 48 runs (they shoot a raptor before it pounces).
- **Small robots in a giant's arena.** A bot always arrives with the screen cleared; a child may not. Rule: when
  WARNING shows, every small robot that is not the giant's own clears off and cannot hurt from that frame (walkers
  run to the nearer end, fliers climb away; all gone 112 frames later, before the giant's first attack).
- **The last life.** A hero who falls with his last life while his shot is in the air, and whose shot then finishes
  the OGGLE REX, gets the win: one life is given back. The same fall with the Rex still standing is a game over.
- **Giants glint instead of flashing**, the bomber leaves after three passes, rings are painted on top of
  everything, every warning lasts 30 frames or more, the bite's strip stays where it was marked, TOPS is never lost:
  each came from a measurement or a scene; the design doc has the rules.
- Two faults of the tests themselves, not of the game: a dodge case that kept watching until the giant's NEXT attack
  hit a hero who had stopped acting (each case now ends when another attack begins), and a count that was one frame
  short.

## Flashing, measured: `flash-meter.js`

```sh
node tools/harness/harness.mjs sim --level 8 --seed 1 --extra tools/m8/flash-meter.js 2>&1 | grep FLASH
node tools/m8/flash-meter-test.mjs           # the meter on pictures whose answer is known: ALL OK (34 checks), a minute
node tools/m8/flash-meter-test.mjs memory    # the meter in a real run of the harness holds under 600 MB (half a minute)
```

A picture that flashes more than three times a second over more than a small part of the view can set off a seizure
in a photosensitive child. The meter paints every frame of a bot's run and counts by the published limits (WCAG
2.3.1: a flash is a pair of opposing changes in brightness of a tenth of white or more, the darker state below 0.8;
no more than three in any second; "small" is a quarter of a 10 degree field of view, about 3600 px2 of this picture
shown full-screen; red flashes are counted apart). Its header has the method. It is home-made after those limits and
not a certified analyser, and it reads one run of a bot. Three things to know when reading it:

- It is strict. It adds up cells over the whole picture where the limits look at one 10 degree field, and it calls
  seven changes in a second "more than three flashes" (three and a half).
- Its area is rough. It follows the mean of cells of 10 x 10 pixels, and a cell counts whole or not at all: a solid
  shape reads up to twice its size, a line one pixel thin reads ten times its size, and specks spread thinly over
  many cells are not seen. A reading near 3600 px2 needs a look at the frames.
- So every second above the limit was looked at twice, with scratch copies of the meter (`work/review/mine/`,
  `why38.js` and `why39.js`, local only): what each change of brightness coincides with (a hit, the light of an
  explosion, a screen shake), and the same count on single pixels (those that changed by a tenth of white from one
  frame to the next; that count misses slow fades, so it reads low where the cells read high). Mission 8's busiest
  seconds were listed frame by frame in the same way though none is above the limit (`why41.js`), and its giants'
  glint was measured by itself (`why42.js`: every frame that has a glint painted once more without it).

Its test has 34 checks: 27 on pictures with known answers and 7 on the part that hangs it on a game; each of 30
faults put into the meter on purpose made a check fail.

Seed 1 of every mission, three to five minutes each with four running at once (Mission 4 ten: its bot never wins,
so the run goes to the harness's limit of 30000 frames). The run is the bot's with painting's random numbers kept
apart, as in `paint-apart.js`, so it is not to the frame the plain run above. The meter counts frames from one, the
harness from nought: Mission 8 is 12662 frames here and 12661 in the table above. Mission 8 was read on seeds 2
and 3 as well, because one run of a bot proves little (12326 and 12168 frames; they part from the plain runs of
those seeds, which are 12621 and 11905 frames long).

| Mission | Frames | In step on 3600 px2 or more: most flashes in a second, time above 3 | On a quarter of the picture: most | Red, in step: most, time above 3 | Cells flashing more than 3 times a second, in step or not: light, red |
|---|---|---|---|---|---|
| 1 | 8344 | 6.0, 0.9 s | 1.0 | 3.0, 0 | 32400 px2, 10800 px2 |
| 2 | 10128 | 6.0, 6.6 s | 3.0 | 4.0, 0.6 s | 43300, 4300 |
| 3 | 13253 | 8.5, 34.5 s | 0.5 | 3.0, 0 | 27200, 27000 |
| 4 (first area only) | 29386 | 1.5, 0 | 0.5 | 0.5, 0 | 5200, 800 |
| 5 | 10958 | 6.0, 5.7 s | 1.0 | 3.0, 0 | 22000, 2100 |
| 6 | 12343 | 6.0, 11.8 s | 0.5 | 3.0, 0 | 11400, 400 |
| 7 | 9178 | 6.0, 15.5 s | 0.5 | 2.0, 0 | 8400, 500 |
| 8 | 12662 | 2.5, 0 | 1.0 | 3.0, 0 | 29600, 24500 |
| 8, seed 2 | 12326 | 2.5, 0 | 1.0 | 3.0, 0 | 30300, 23700 |
| 8, seed 3 | 12168 | 2.0, 0 | 1.0 | 3.0, 0 | 28700, 22800 |

Reading:

- **Mission 8 stays under three on all three seeds**: 2.5, 2.5 and 2.0 flashes in its busiest second by the
  meter's cells, 2.0, 2.0 and 2.5 by single pixels. Those seconds are in CLUBTAIL's fight, and what is counted in
  them is screen shake, not light: the hero's bomb going off and the club coming down (seed 1), the roll's crash
  into the wall and CLUBTAIL toppling over (seed 2), the crash (seed 3). The engine's shake moves the whole picture
  a few pixels, every edge in it changes, and the meter counts that. In the last fight it is the shake of the
  Rex's roar and bite and of the hero's bombs, and the Rex's beam going on and off.
- **The giants' glint is not in that count.** Every frame of the three runs that has a glint (1482 frames, 247
  glints) was painted once more without it: the glint lightens CLUBTAIL on about 3500 px2 and the OGGLE REX on
  about 9200 px2, and changes by a tenth of white or more (the size of a flash) 80 px2 and 435 px2 as a rule and
  never more than 324 px2 (CLUBTAIL with its club down) and 804 px2 (the Rex firing its beam), in at most 5 of the
  meter's cells. A flash counts from 3600 px2, 36 cells. As built the giants glinted with a white tint of 45 %, up
  to three times a second, and one second of the last fight read 3.5 (see "A second look").
- No mission flashes more than three times a second on a quarter of the picture (the measure the broadcast rules use).
- On the small area Missions 1, 2, 3, 5, 6 and 7 go over three a second, near their bosses. That is the game as it
  was before Mission 8, and it was left alone (see "Open points"). The table below says where and why.
- Mission 2's red reading (4.0 a second, 0.6 s above three) is the meter's rough area and not a red flash of that
  size: the aim line of the MEGA BEAR's laser, one pixel thin, blinks red and white. It is about 350 px2 of red and
  reads as 39 cells. By single pixels none of Missions 1, 2, 3, 5, 6, 7 and 8 has more than three red flashes a
  second on 3600 px2 (Mission 1 has three).
- Mission 8's red reading of 3.0 is the word WARNING! in the engine's banner before a giant (`screens.js`): on
  and off every 10 frames for 160 frames, three times a second, the limit itself and the same on all three seeds.
  It reads as 40 cells and is about 1100 px2 of red. Every mission with a boss shows that banner (the same 40
  cells are in the red counts of Missions 2, 3, 5, 6 and 7).
- The last column is not a strobe: it is detail that moves or trembles. In Mission 8, seed 1, the red is the lava
  ground going past in the chase (it reads like the volcano of Mission 3), and the light is the two seconds in
  which the beaten OGGLE REX trembles while small explosions go off all over it (the engine's screen shake moves
  every edge in the picture a pixel or two per frame). In step, neither goes over three a second.
- Mission 4's generic bot never leaves the first area (it has its own pilot), so its row says little.

Every second above three a second in the older missions (the time by the meter's cells, the same by single pixels,
and what was found there; areas are those of one flash, by single pixels):

| Mission | Cells | Pixels | What it is |
|---|---|---|---|
| 1 | 0.9 s | 0.9 s | The second after the MEGA CRAB has blown up: the pale light of the explosions (`G.sflash`) pulses ten times a second over the picture. All 12 changes are that light. (The crab's own white blink is held to once in 24 frames.) |
| 2 | 6.6 s | 6.3 s | Three places. 3.8 s in the MEGA BEAR's fight: its white blink (12000 px2, held to once in 24 frames) and the screen shake of its attacks in the same second, the kind of sum that read 3.5 in Mission 8 while its giants' glint was still a flash. 1.5 s at its end: the light of the explosions. 1.25 s in area 2 while the ROBO BEAR falls apart: it blinks white five times a second and the screen shakes. |
| 3 | 34.5 s | 34.4 s | The MEGA WHALE SHARK turns white at every hit, eight times a second under the bot's fire: 457 of the 463 changes, 18000 px2. |
| 5 | 5.7 s | 0.9 s | The MEGA OGGLE gets a white tint (22 %) at every hit. A borderline case: 5600 px2 by cells, 2700 px2 by single pixels. Both counts agree on its last second, when it falls apart. |
| 6 | 11.8 s | 10.5 s | COUNT CLOCKFANG turns white at every hit (10.5 s, 6400 px2). So does the roost matriarch in area 4, a borderline case (1.4 s by cells, 3800 px2). |
| 7 | 15.5 s | 9.9 s | The storm manta turns white at every hit (10.1 s, 5700 px2). So does the bell heron in area 4, a borderline case (5.4 s by cells, 2600 px2). |

A run with the meter held about 6 GB at first: `@napi-rs/canvas` gives the memory of a picture that was read back
only when Node's event loop turns, and the harness's `sim` loop never let it. The loop now lets it turn every 256
frames (no game code runs there; the 17 reference runs are byte for byte the same) and a run holds half a gigabyte.

## A second look after the hand-over (2026-11-28)

A review by several independent reviewers was started and stopped by a usage limit before any of them had finished
(nothing came of it). In its place the builder tested what the tests above had skipped. The rigs are scratch
(`tools/m8/work/review/mine/`, local only); what they found is kept by the committed checks named below.

What was tried:

- **A second try in the same sitting** (the other child's turn). Mission 8 was played and left in every way (won;
  won and Enter through every card; quit in the chase, in both giants' fights, in the opening scene, while the dawn
  comes; game over), started again from the title screen, and compared with a first try in a fresh page: the state
  of every frame, the pictures, the random numbers taken. The clock `G.t` runs on over the menus, so the fresh run is
  started at the same clock value. (A rig that puts the clock back to 0 reports differences no player can get:
  Mission 5's troopers take turns by that clock, and Mission 8's hatchery has troopers.)
- **Another mission after Mission 8.** Missions 1 to 7 play the same after a Mission 8 as in a fresh page.
- **Pause, quit, impatience.** The bot's whole run of seed 1 was cut at 70 moments: the first frame of every banner,
  of every state of both giants and of the chase, of each area and lock, TOPS on and off, a fall, a hurt hero, and
  a few fixed frames. Paused for 90 frames at each and gone on: the rest of the run is the same, 70 of 70. Quit at
  each and started again: the new try is a fresh try, 70 of 70 (68 before the second fix below). Enter pressed
  every other frame from the end of the opening scene to the win: the same run.
- **Saves and menus.** 19 states of the browser's storage (none, a save from before Mission 8 existed, partial
  ones, all eight won, junk). An old save shows 13 / 24 STARS, Mission 8 can be chosen and says NEW!, the Case File
  reads 7 / 8, and the win is stored.
- **State that could outlive a try.** Every variable of `src/level8*.js` declared outside a function, listed with a
  parser and read one by one.
- **Names.** Mission 8 adds no global and no table entry that an earlier mission already has.
- **Flashing.** The section above.

What it found, each fixed test first (`paths-test.mjs`, scenes `again` and `glint`):

1. Two tips were shown once per page and not once per try: STICKY TAR! at the first tar pit and the keys of TOPS
   (X: HORNS  C: CHARGE!  DOWN+Z: OFF). The second child to play in a sitting never saw them. A try from the start
   now says all three tips again (the third is DUCK TO SHOOT THE LITTLE ONES!); a continue from further on does not.
2. The engine kept the pale light of a big explosion (`G.sflash`) into the next try when the player quit within a
   third of a second of it (found by the quit sweep at CLUBTAIL DOWN: a faint veil over the first frames of the
   opening scene). `loadLevel` now clears it, for every mission.
3. The giants' glint was a flash, and it came up to three times a second, the limit itself. As built it was a
   white tint of 45 % for 3 frames, and in one second of the last fight the meter read three and a half: three
   glints and the screen shake of the Rex's bite, which it counts as a seventh change. Fixed in two steps.
   First the glint was held to twice a second. Seeds 1 and 3 then read 3.0, but seed 2 still read 3.5 for a
   fifth of a second at the Rex's fall: two glints and two screen shakes. So the glint was made too faint to be a
   flash at all: a white tint of 15 % for 6 frames (a tenth of a second), still twice a second at most. Under it
   no colour changes by more than 0.08 of white, and a flash is a change of 0.1; only where parts of a giant lie
   over each other does it add up, on a few hundred pixels ("Flashing, measured" has the numbers for every glint of
   three runs). The giant still lightens for the eye (each giant without a glint and with tints of 15, 18 and
   45 % side by side: `work/review/mine/glint/`, local only). Two faults put into the game on purpose are caught
   by the scene `glint`: a tint of half a percent fails "is seen", a tint of 22 % fails "is no flash". Painting
   only: the bot's runs did not change by a byte.

Seen on the way, not Mission 8's, left alone:

- Missions 2 and 5 paint some pictures of their own differently on a second try in the same sitting.
- Mission 5's troopers take turns by the global clock, which runs on while the game is paused (a pause can shorten
  their gap of 45 frames).
- A window that loses focus during a briefing drops the briefing.
- A save record changed by hand into a plain number or a word makes the engine's `saveRecord` throw at a win. The
  game never writes such a record.

## Missions 1 to 7 and the fixtures

Saved before the build (PR 1's head) and compared after it, on `src/` and on the built `index.html`:

- Bot runs of Missions 1 to 7, seeds 1 and 2: every result identical (Mission 4 does not complete with the generic
  bot, before or after: it has its own pilot, `tools/mission4/sim.mjs`, whose two runs are identical too).
- `flow-selftest.js`: 42 checks (eight missions, Mission 8's opening scene and CLUBTAIL's two checkpoints are new).
- `api-fixes.js`: 37 checks, same lines (its two lines that count missions say 9 and 7 now).
- `engine-selftest.js`: same result; it is `--level 9` now (it registers after the eight missions).
- `tools/audit/story-test.mjs`: 38 checks for the eight-mission story (see `tools/audit/notes.md`).
- `loop-test.mjs` 49 checks, `clockfang-check.js` 21, `lighthouse-check.js` 118: same lines as before.
- `tools/mission4/test.mjs` fails at "Mission 3 advances to 4 and 4 to all clear", as it did before this branch.

Two engine changes: `ENEMY_TYPES[type].shield(e, d)` in `damageEnemy` (a type's own armour; CLUBTAIL uses it), and
`loadLevel` sets the screen flash `G.sflash` to 0 (it is only painted and faded; no rule reads it).
One harness change: `sim` lets Node's event loop turn every 256 frames (see "Flashing, measured").

After the second look the same comparison once more, the code before it against the code after it. This was done
on the code of the first step of the third fix (the glint held to twice a second):

- 34 bot runs (Missions 1 to 7 on seeds 1 and 2 and Mission 8 on seeds 1 to 3, each on `src/` and on the built
  file): every result is byte for byte the result before. The jittered ensembles were not played again: each of
  their runs is a first try in a fresh page, where the fixes change one thing only, a giant's glint, and that is
  painting.
- `flow-selftest.js` (42 lines), `api-fixes.js` (37), `engine-selftest.js`, `lighthouse-check.js` (118),
  `clockfang-check.js` (21), `loop-test.mjs` and the story test (38), on `src/` and on the built file, and
  `music-check.mjs`: the same output line for line. Mission 4's two pilot runs: the same but for the wall-clock
  time they print. `tools/mission4/test.mjs` fails where it did.
- `paths-test.mjs`: 299 checks pass on `src/` and on the built file. `browser-check.mjs`: 34 checks pass, the
  browser's run is the Node run to the frame as before.

After its second step (the faint glint: two numbers, `FL_LEN` and `FL_TINT`, which nothing but the painting of a
giant reads) only what can see that change was played again:

- Mission 8's bot runs on seeds 1 to 3, on `src/` and on the built file: byte for byte the runs before.
- `paths-test.mjs glint giants rex draw`, the scenes that paint a giant: 74 checks pass on `src/` and on the built
  file, the same lines. The other eight scenes were NOT played again: none of them reads a picture (`glint` is the
  only scene that does), and they had passed in the run of all scenes just before.
- `browser-check.mjs`: 34 checks pass. `flash-meter-test.mjs`: 34 checks pass.
- The meter on Mission 8, seeds 1 to 3: the table in "Flashing, measured".
- Missions 1 to 7 and the fixtures were not played again after this step: the built file differs from the one
  they were played on by those two numbers and the comment above them (`git diff`).

The built file was made once more after the long runs, to drop one space at the end of a line in
`level8_backdrops.js`. It differs from the file those runs played by that one space (checked with `diff`); the
reference seeds, the flow fixture, Missions 2 and 6 and the browser check were played again on it, with the same results.

## Open points

- **Nobody has listened to the music.** Five tunes were written from theory and checked by rule; every sound call
  passes the strict check and real Web Audio. Whether they sound good is for ears to say.
- **No child has played it.** Every number here is from players who never dodge. The escapes are tested one by
  one, but how hard it feels to an 8-year-old is not measured.
- **The older missions flash more than the usual limit for flashing pictures** (three flashes a second; "Flashing,
  measured" has the table): six a second and more near the bosses of Missions 1, 2, 3, 6 and 7 by both counts, for
  0.9 s of a run (Mission 1) to 34.5 s (Mission 3); Mission 5 is a borderline case. Always on a part of the picture,
  never on a quarter of it. Most of it is a boss that turns white at every hit (Missions 3, 6 and 7; Mission 8's
  giants only glint, too faintly to be a flash, and the MEGA CRAB and the MEGA BEAR already blink once in 24
  frames at most).
  The rest is the light of the explosions when the bosses of Missions 1 and 2 blow up, and the MEGA BEAR's blink
  together with the screen shake of its attacks. Changing any of it would touch Missions 1 to 7 and is the owner's
  call; it was left alone here. The meter is home-made: it shows where to look, it does not certify anything.
- Small robots on the right half of a giant's arena run off to the right, toward the giant coming in (for show only:
  they cannot hurt from the first frame of the WARNING).
- The opening tip "HIT ITS EYE: DOUBLE DAMAGE!" touches the Rex's reared snout at its last word.
- Scratch (probes, ensembles, pictures) is in `tools/m8/work/`, local only.
