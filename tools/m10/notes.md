# Mission 10: WINTER TOY WORKS, notes

STATUS: [2026-12-05] LIVE, in two steps the same day. The first build was merged into `main` with PR 5 (merge
commit `7a79f3e`) and deployed; the owner had picked the idea from three, seen the screenshot proposal
(`proposals/level10/`) and said "build it and deploy it". The SECOND STEP (branch `m10-variety`, PR 6) was merged
into `main` on the owner's word ("Merge it now", on a card that said a merge goes live): the owner had asked to
"make sure there is a good variety". It adds a seventh toy robot, the BOBBLE (a toy blimp, the first robot that
comes from above), mixes the kinds of robot, and makes every yellow tip stay long enough to be read ("Variety",
below). Everything in this file describes the build with that step. Where a comparison says `main`, it means `main`
before the step (`7a79f3e`). Waits on: a play test by the children (nobody has played against the Bobble by hand),
and somebody listening to the five tunes (written from theory and checked by rule; nobody has heard them).

Design: `docs/superpowers/specs/2026-12-05-mission10-winter-toy-works-design.md`. Build plan:
`docs/superpowers/plans/2026-12-05-mission10-winter-toy-works.md`.

## The mission in one look

A stand-alone winter adventure (no clue, outside THE OGGLE CASE FILE). The wind-up toys of the old Toy Works have
wrapped the village's pets up as presents; Ines or Mathias bring them home.

| Area | x | What happens |
|---|---|---|
| 1 SNOWFALL VILLAGE | 0 | Tick-Tocks and Flurries, two ice patches (630-790, 1350-1570), a lock at 800 (seven waves: the last is the first Bobble, alone), then all three kinds on the climb to the sled |
| 2 THE SLED RUN | 2000 (run 2120-5200) | walk onto the slope and the sled goes by itself: Z jumps rocks, Down ducks under gates, X shoots the skiing Tick-Tocks and snowmen; ramps and stars; the avalanche follows |
| 3 THE SHRINKING ROOM | 5300 | the shrink arch (5400), drummers in rows of three and spinning tops, the toy train (rail 5760-7700, C blows the whistle), block stairs at 6880 up to the paper plane (bonus route), a lock at 6340; after the train's buffer the last walk to the hall, where the kinds meet: a row of drummers, a Tick-Tock, a Bobble, a Whirly |
| FINAL: THE MUSIC BOX HALL | 8300 (lock 8420) | the JACK-IN-THE-BOX KING |

Checkpoints are the four area starts. Eight pets in gift boxes (puppy, kitten, bunny).

Files (load order in `src/manifest.json`): `level10_kit.js` (pixel kit, sprites, `M10`), `level10.js` (level data,
slope, ice, tips, hearts, `L10`), `level10_enemies.js`, `level10_rides.js` (sled, avalanche, toy train, paper plane),
`level10_boss.js`, `level10_music.js`, `level10_scenery.js`. The briefing is three keys on the level
(`briefFrom`, `briefNote`, `briefGuide`), read by `src/story.js` for any mission after the derby.

## The rules a child meets

Every attack warns first and has a way out; `m10-test.mjs` holds each of these.

| Who | Warning | Ways out |
|---|---|---|
| Tick-Tock (hp 2) | yellow eyes 36 frames before the lunge (50 before it reaches a standing hero) | step back, jump, shoot it; touching it while it marches is harmless |
| Flurry (hp 2) | 42 frames, then a slow snowball (64 frames to a standing hero) | shoot the snowball, jump, step back; the Flurry itself never hurts |
| Tin Drummers (hp 1, rows of three) | a 50-frame drum roll, then a 150 px charge | shoot them (a row is down within 45 frames of fire), walk or jump away, jump on the spot (17 frames to press Z) |
| Whirly (hp 2) | wobbles 40 frames, then zips at 3.2 px a frame | shoot it while it wobbles, jump as it comes (22 frames to press Z) |
| Bobble, the toy blimp (hp 2) | it is on the screen for 110 frames at least before its first ring; then a ring on the ground under it, yellow eyes and a '!' for 50 frames, and its parcel falls for 25 more (75 frames to a standing hero) | walk out of the ring (a child standing in it can start as late as 68 frames in, 60 on the ice); shoot the blimp down first (Up + X from under it: 14 frames; a shot from the top of a jump reaches it too) and it drops a coin; shoot the falling parcel. Touching it is harmless. After three parcels it flies home (13 s), so a locked screen opens by itself |
| rocks and gates on the sled | in plain sight from the screen's edge | Z over a rock, Down under a gate; a hit costs one heart |
| skiing Tick-Tock (hp 2) on the sled run | the tip SHOOT THE SKIER! when the first one comes onto the screen (265 px ahead) | shoot it (two shots); a jump clears it only with good timing (Z held: a window of 9 frames), so the game says shoot |
| the avalanche | 234 px behind at the start, a gauge at the top | never catches a sled left alone; braking lets it catch up: one heart, and it throws the sled 200 px ahead |
| toy train | | a hit costs the train one of 5 plates, never a heart; broken, it throws the hero clear, unhurt. Down+Z gets out; the train takes him back when he has stepped away and walks into it again. Area 3 can be done on foot (41 s for a walker against 12 s by train) |
| paper plane | | a hit crumples it, no heart lost; it lands by itself before the hall |
| King: TOY TOSS | rings for 50 frames, drummers 70 frames in the air | the rings are never on the hero (30 px off at least); a drummer in the air can be shot |
| King: POP! | his shadow follows 90 frames, warns 60 more | walk out of the ring (a child standing in its middle can start as late as 36 frames in); he comes up no closer than 90 px to a wall, so nobody is squeezed |
| King: BOING (part 2) | a ring where the hero stood, 44 frames of squat, 46 in the air | walk out of the ring; touching him on the floor does not hurt, and he walls nobody in: a walking hero passes his foot, and beside a wall he moves a standing hero out to the open side |

The King (hp 320): his box is armoured. Shoot the crank at its front: 10 damage jam his tune, he hangs out dizzy for
190 frames and every hit counts double. At half his health the box falls apart (a heart drops out) and he hops on
his spring: BOING twice, then he winds himself up for 150 frames with his back turned (double damage again).
After a continue he comes back with the health he had (75 % at most, 25 % at least: `L10.kingKeep`).
A hero on the last heart: the next toy robot beaten leaves a heart, at most one every 20 seconds (`L10.robotDown`).
At the King's WIND UP a hero on the last heart finds a heart between the King and himself (on him, if he stands
close), at most one every 10 seconds.
No toy robot stops on top of the hero: closer than its `e.room` (Tick-Tock 24 px, drummers 30/40/50, Whirly 48; from
the train's engine when he rides it) it steps aside, to the side that has the room, and attacks from there.

Where the Bobble is not, and why: nowhere the hero can be on the toy train (none in the lock at 6340, none placed
before x 8040), because the train's cork gun cannot aim up; it starts nothing over a hero on the sled or the paper
plane; over the train its parcel costs a plate, never a heart, and the whistle stuns it in the air; when the King's
hall locks, one that has followed the hero flies home (the King's rings are his own).

The yellow tips (`tip`, `tips` in `src/level10.js`): each is said once per try from the start. A line is left alone
for 100 frames (`TIP_READ`) before another may take its place. Meanwhile a tip for something that happens once (the
arch, a ride's keys, the King's two) waits in line, and a tip for something on the screen is asked again when the
line is free. A tip that has been said keeps no other away. WALK OUT OF THE RING! is asked first: it cannot wait.

Two faults the tests found on 2026-12-05, both fixed with a test each:

- A hero who kept walking right during the King's entrance ended up in the gap behind the box, where the King could
  only POP beside him for ever. The box now keeps the hero in front of it until the fight begins.
- A hero who stays in a corner is out of POP!'s reach (the box stops 90 px from the wall, on purpose). The King then
  had no room to throw drummers and popped beside him again and again. Now, with no room to throw, he comes up
  190 px (`KG.AWAY_D`) from the hero and throws from there: a corner is safe from POP!, not from drummers.

## Commands

```sh
export RR_GAME=$PWD
node tools/m10/m10-test.mjs                       # 155 checks (RR_HTML=$PWD/index.html: the built file)
tools/m10/one.sh Bobble                           # only the sections of that file whose title holds the word
node tools/m10/phases.mjs 4                       # the bot from all 42 start phases with seeds 1 to 4: 168 runs, 8 minutes on four cores
node tools/m10/ensemble.mjs 10 4                  # the quick look: 20 bot runs (both heroes, 10 seeds, 4 at once), 1 minute
tools/m10/run.sh "--level 10 --hero 0 --seed 1"   # one run, one line of JSON; add: log   (every hit, the King's states)
node tools/m10/music-check.mjs                    # the five tunes by rule
node tools/m10/browser-check.mjs                  # Chromium with sound against the built index.html: 25 checks, 4 minutes
node tools/flash/glint-test.mjs jackking          # the King glints, he never flashes (no name: all 117 checks, 2 minutes)
node tools/harness/harness.mjs sim --level 10 --seed 1 --extra tools/m8/flash-meter.js 2>&1 | grep FLASH
node tools/audit/story-test.mjs                   # the briefing and the way to ALL MISSIONS COMPLETE
node tools/harness/harness.mjs sim --level 1 --frames 1 --extra tools/harness/fixtures/flow-selftest.js 2>&1 | grep FLOW
tools/m10/snap.sh                                 # frame grabs into tools/m10/shots/ (see its header)
node tools/m10/variety.mjs                        # what a player meets in every mission, area by area
node tools/harness/harness.mjs sim --level 10 --seed 1 --extra tools/m8/flash-meter.js --extra tools/m10/red-pixels.js 2>&1 | grep -a REDPIX
```

**One run of the bot says little here.** The bot hops every 42 frames, so a run is decided by how many frames late
it starts (its phase, 0 to 41), and by the seed as soon as a toy robot lives long enough to wait by chance (a
Tick-Tock after its lunge waits 80 to 120 frames, a Flurry after its throw 150 to 200). A plain run (phase 0) meets
no such robot until the last walk, so on `main` every seed gave the same plain run; started late, the seed changes
the run in 36 of 42 phases on `main` and in 35 of 42 now. `ensemble.mjs` draws one phase per seed
(`tools/m8/jitter.js`) and meets only some of the pairs: it said "no continue in 40 runs" twice while a pair with
a continue existed. Judge a change on `phases.mjs`, which plays every phase with every seed named.

## Reference numbers (2026-12-05)

The never-dodging bot, which also never ducks (so the sled run always costs it about three hearts) and never takes
the paper plane. Hits on the train's plates are counted as hits though they cost no heart.

| Run | Time | Hits by area | Lives lost | Continues | Pets | Score |
|---|---:|---|---:|---:|---:|---:|
| plain seed 1 (either hero; the same on `index.html`) | 137.3 s | 4, 4, 4, 2 = 14 | 2 | 0 | 7/8 | 25,850 |
| plain seeds 3, 4, 5, 7 and 8 (seed 2: 152.8 s and 14 hits, seed 6: 136 s and 13) | 158.9 s | 4, 4, 4, 6 = 18 | 3 | 1 | | 25,850 |
| seed 2 with the jitter (the browser check's run) | 137.2 s | 4, 4, 4, 2 = 14 | 2 | 0 | 7/8 | 25,850 |
| 40 runs with the jitter (20 seeds, both heroes), median | 140.5 s | 1, 4, 4, 2; all: 13 | 1 | 0 of 40 | | |
| **168 runs: every phase with seeds 1 to 4 (`phases.mjs`), median** | **140.4 s** | 1, 3, 4, 3; all: 11 | | **2 of 168** | | |
| the same 168 on `main` before this step (`7a79f3e`), median | 133.6 s | 1, 3, 4, 4; all: 11 | | 2 of 168 | | |

The 168 runs are the measure. All 168 won on both builds, none with an error or a warning.

| 168 runs | Time | Hits | Lives lost: none / one / two / three | With a continue |
|---|---|---|---|---|
| `m10-variety` | 120.7 to 173.8 s | 8 to 15 without a continue, 18 with one; 141 of 168 within Mission 2's 10 to 14 | 10 / 81 / 75 / 2 | 2: phase 0 with seeds 3 and 4 (the plain run; one and the same run) |
| `main` (`7a79f3e`) | 116.9 to 161 s | 6 to 17 | 2 / 94 / 70 / 2 | 2: phase 4 with seed 1, phase 23 with seed 4 |

So the variety step leaves the mission as hard as it was for the bot (the same hits, the same two runs in 168 with a
continue) and seven seconds longer, which is nearer to Mission 2's bar of 150 to 170 s. In the runs with a continue
the bot comes to the King on its last life and he lands six hits where he mostly lands two to four. The design asked
for "no continue"; neither build quite meets it (about one run in a hundred), and the 40 jittered runs that said so
had not met those pairs. The unlucky phase of this build is the plain run itself: `sim --level 10 --seed 3` shows
the continue.

Before this step the documented numbers were: plain seed 1 139.1 s, 3, 2, 4, 2 = 11 hits, one life lost, 24,050;
40 jittered runs: median 135.4 s, 11 hits, time 121 to 141 s, none with a continue.

A first placing of the Bobbles had one more of them over the long ice together with two Tick-Tocks (placed at
x 1320): 8 of 40 jittered runs then needed a continue. Without it: none of 40. A Flurry tried in the playroom's lock
made no difference either way and was taken out again.

Before the review's fixes three seeds in ten needed a continue: the King took five hearts off a bot that never
walks out of a ring (one for each POP!, one in every round of BOING). The heart at his WIND UP for a hero on the last
heart is what changed that (seeds 1 and 9: three lives lost and a continue before, two lives and none after); the
King still lands his four or five hits on that bot.

Missions 1 to 9, seed 1, are to the frame what they were before the mission was added, and again after the variety
step (time, hits by area, lives, score, pets):
143.8 s / 15,050; 158.9 / 32,300; 194 / 31,100; Mission 4 not won by the land bot (as ever); 175.3 / 25,050;
201.2 / 19,470; 148.4 / 18,660; 206.4 / 27,550; 141.4 / 13,370.

## Flashing

- The King is in `BIG` of `tools/flash/glint-test.mjs`: under the H.M.G. a hit changes 110 px2 by a tenth of white
  at most (the limit is 900), he glints twice a second at most, 6 frames each. He never turns white.
- The flash meter over a whole bot run (plain seed 1, every frame painted; measured again after the review's fixes,
  the same readings): light and dark on
  3600 px2 or more at most 1.5 flashes in a second (the limit is three), none on a quarter of the picture. Cells
  that flicker without being in step ("moving detail"): 10,900 px2 at most, at the King's entrance (Mission 8 reads
  29,600).
- Red reads 3.0 at the King's entrance (and read 3.5 at his entrance after a continue, in the run that still had
  one), by the meter's cells (10 x 10
  pixels, a rough area), with 0.0 s above three. Counted by single pixels, frame by frame, at an entrance after a
  continue: the engine's WARNING banner comes on (its dark red band, once, 7000 px2); then its word WARNING! turns
  about 1400 px2 every 10 frames, which is three flashes a second on a small area (3600 px2 is where the limit
  starts; every boss mission has this banner, Mission 1 reads 3.5 the same way, `tools/flash/notes.md`); and
  while the King's red box slides in under the band, 600 to 800 px2 of its edges move each frame. After the band
  has come on, no frame turns 3600 px2 to or from red. Nothing of Mission 10's own blinks there.
- The warning rings (POP!, BOING, TOY TOSS) are Mission 8's (`M8.ring`): dots of 2 x 2 pixels that swap red and
  yellow, 270 px2 in all for the largest (POP!, 67 dots). The Bobble's ring is the same ring, smaller (radius 14).
- After the variety step (the meter over the plain run, and over a run with Bobbles that cannot be shot down, so
  that every ring and every parcel is on the screen): in step the readings are what they were. Light and dark
  1.5 flashes a second at most, red 3.0 at the King's entrance (the engine's banner, above) and 0.0 s above three.
  The Bobble blinks white once at its first hit, like the other small robots; its second hit brings it down.
- One reading did rise: "moving detail" in red, which is not in step. By the meter's cells 7,100 px2 on the last
  walk (frame 5287 of the plain run), where `main` reads 3,100 at most (at the playroom's start). Counted by single
  pixels that turn to or from saturated red more than six times within a second (`tools/m10/red-pixels.js`):
  4,781 px2 there (camera 7668), against 3,492 px2 at most on `main` (camera 5427, the playroom's start, with no
  shake at all). What flickers is the room's red scenery: the two red books and the ball on the shelf, and the
  train. They scroll past, and they shake a pixel or two when the hero is hit and the robots of the last walk blow
  up in front of them (the engine's screen shake, 2.4 at most in that second). In step, red reads 0 there. The Bobbles add
  nothing to it: with Bobbles that cannot be shot down the village reads 419 px2 at most (582 in the plain run).
  So it is scenery in motion and no strobe, but there is more of it on the last walk than there was: read it again
  if that stretch gets more robots or more red.

## Browser (2026-12-05, headless Chromium, the built file)

`browser-check.mjs`, 25 checks, on the `m10-variety` build: the bot's run (seed 2 with the jitter) replayed with
sound and painted every frame ends as in Node to the frame (137.2 s, hits 4, 4, 4, 2); 1442 effect tones and 681
noises, none refused; all five tunes started; ten pictures identical to the harness's pixel for pixel; an update and
a picture take 1.0 ms together. By hand from the title screen (Right nine times, the briefing, ten seconds of play):
60 updates a second, none of 642 pictures late. The sled run in real time: none of 888 pictures late. (On `main`
before the variety step: 1412 tones, 1.4 ms, 1 of 887 pictures on the sled one frame late.)

## The review (2026-12-05)

One fresh reviewer read the branch's logic files against the design. It found no crash, dead end, flash or leak,
proved four faults in the game and named a fifth as minor (the skiers). Each has a test in `m10-test.mjs` that
failed before its fix:

- **Walled in by the King.** In part 2 a hero between the King and a wall could not walk out during the squat: the
  King's foot pushed him back faster than he walks, so only the take-off opened the way. Now a walking hero passes
  the foot, and beside a wall the King moves a standing hero to the open side.
- **Down+Z did not get the hero off the train** unless Right was held: he landed in the parked train's doorway and
  was taken straight back. The parked train now waits until he has stepped away once.
- **The last heart lost on the sled run's last 40 px** left the run "on" in the next area (sled tune, the bar at
  the top). Back on his feet there the run now ends as if he had arrived.
- **POP! gave a standing child 20 frames** to start walking. The fast ring now turns for 60 frames (36 to start).
- **The skiers**: the signs teach JUMP and DUCK, and a jump clears a skier only in a window of 9 frames (measured
  with Z held; the reviewer counted 4 for a tap). The first one now brings the tip SHOOT THE SKIER!.

Looking into the reviewer's guess that a Whirly could hide in the train at the screen's edge showed something wider:
robots that came in at the edge of a locked screen stopped 8 px behind a hero pressed against that edge, where he
could not shoot them, and the Whirly never attacks from that close. They now step aside (`e.room`).

The reviewer also pointed out that the design's "no continue" was not met (three seeds in ten): see "Reference
numbers" for the heart at the WIND UP.

Left as they are, on purpose:

- Two hops before each WIND UP (`KG.HOPS`), where the design says three. Two was chosen while tuning: every hop
  lands on a player who never dodges, and the round is long enough to read.
- The tip for the paper plane shows only to a hero on foot near the stairs. On the train he passes under it; the
  plane on its shelf has its own blinking arrow.

## Variety (2026-12-05, branch `m10-variety`)

The owner, three hours after the mission went live: "lets make sure there is a good variety". Read as: the variety
of what a player meets inside Mission 10, measured against the earlier missions (`node tools/m10/variety.mjs`).

What the count showed. Strong: four ways to move (on foot, the sled, the toy train, the paper plane), four looks,
three kinds of pet, five tunes, a boss in two parts with three attacks and a wind-up, and a sled run with three
things to do in 18 seconds. Thin: the toy robots. The mission had six kinds, which is in the middle of the earlier
missions (three to nine), but each walking area had exactly two that never met (the village: 10 Tick-Tocks and
5 Flurries; the playroom: 18 drummers and 5 Whirlies), where Missions 8 and 9 put three to five kinds in most
areas. And nothing came from above: every earlier land mission has a flyer (drone, eagle, bee, eye-drone, bats,
kites and puffins, pterosaurs), and Mission 10 was the first without one.

What changed:

- **The Bobble**, a seventh robot and the mission's flyer: a toy blimp that floats to the hero and lets a parcel
  fall into a ring on the ground ("The rules a child meets"). It brings a new thing to do (look up: Up + X, or a
  shot from a jump) and it teaches the King's rule, walk out of the ring, two areas before the King.
- **Three of them**, each met differently: alone, as the last wave of the village's lock; with a Flurry and a
  Tick-Tock on the climb to the sled; and on the last walk to the hall.
- **The last walk is mixed**: a row of drummers, a Tick-Tock, a Bobble and a Whirly, where there were drummers
  and a Whirly. The village now has three kinds and the playroom four.
- **Tips that can be read.** Looking at the Bobble's two tips showed a fault that is on `main` too: a tip took the
  place of the one before it at once, and a robot on the screen whose tip had been said kept every later tip away.
  In the bot's run on `main`, DRUM ROLL: JUMP THE ROW! stood for 30 frames, RIDE THE TOY TRAIN! for 12 and JUMP OVER
  THE SPINNING TOP! for 43, each said once and never again; and a Flurry left alive would have hidden both of the
  Bobble's tips. Now every tip stands 100 frames at least ("The rules a child meets"); in the same run the
  shortest stands 100 frames and most stand 168 or more. The Bobble also waits until it has been on the screen for
  110 frames before its first ring, so LOOK UP! can be read before WALK OUT OF THE RING! takes its place.

Left as it is, on purpose:

- The playroom's lock and the rail keep their two kinds: the hero can be on the train there, and its cork gun
  cannot aim up at a Bobble.
- The sled run and the King are untouched.
- Weapons: three kinds to pick up (H.M.G., shotgun, grenades). The earlier missions have one to five.
- No big robot of its own in a locked screen before the boss, as Missions 8 and 9 have (the clubtail, the ticket
  punch); here the sled run stands in that place.

## Open points

- Nobody has played against the Bobble with hands. The thing to watch: do the children look up and shoot it, walk
  out of its ring, or stand still? If it is a nuisance, the dials are `BOB` in `src/level10_enemies.js` (`PARCELS`
  3, `WARN` 50, `LOOK` 110) and its three places in `src/level10.js`.

- Nobody has heard the tunes; nobody has played it with hands. Both wait for the children.
- The bot's time (140 s; 134 s before the variety step) is under Mission 2's 150 s. If the children run through it too fast, the cheapest dials are
  the King's health (`KG.HP`, 320), his hops per round (`KG.HOPS`, 2) and the two locks' waves in `src/level10.js`.
- A hero who presses against the edge of a locked screen and never turns round is hit from behind until he does
  (every hit with its warning). So it is in every mission with waves from both sides.
- The block stairs to the paper plane want a jump from the foot of the stairs and one from each block; a hero who
  hops along from far away can miss the first block and has to step back. The plane is a bonus, the floor route is
  always open.
- A corner of the King's hall is out of POP!'s reach by design (nobody is squeezed against a wall).
