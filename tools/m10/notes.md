# Mission 10: WINTER TOY WORKS, notes

STATUS: [2026-12-05] BUILT and tested on branch `m10-proposal` (PR 5). The owner picked the idea from three, saw the
screenshot proposal (`proposals/level10/`) and said "build it and deploy it" with the proposal's six choices as
painted. Waits on: a play test by the children, and somebody listening to the five tunes (written from theory and
checked by rule; nobody has heard them).

Design: `docs/superpowers/specs/2026-12-05-mission10-winter-toy-works-design.md`. Build plan:
`docs/superpowers/plans/2026-12-05-mission10-winter-toy-works.md`.

## The mission in one look

A stand-alone winter adventure (no clue, outside THE OGGLE CASE FILE). The wind-up toys of the old Toy Works have
wrapped the village's pets up as presents; Ines or Mathias bring them home.

| Area | x | What happens |
|---|---|---|
| 1 SNOWFALL VILLAGE | 0 | Tick-Tocks and Flurries, two ice patches (630-790, 1350-1570), a lock at 800 (six waves) |
| 2 THE SLED RUN | 2000 (run 2120-5200) | walk onto the slope and the sled goes by itself: Z jumps rocks, Down ducks under gates, X shoots the skiing Tick-Tocks and snowmen; ramps and stars; the avalanche follows |
| 3 THE SHRINKING ROOM | 5300 | the shrink arch (5400), drummers in rows of three and spinning tops, the toy train (rail 5760-7700, C blows the whistle), block stairs at 6880 up to the paper plane (bonus route), a lock at 6340 |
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
| Tick-Tock (hp 2) | yellow eyes 50 frames before the lunge | step back, jump, shoot it; touching it while it marches is harmless |
| Flurry (hp 2) | 42 frames, then a slow snowball (64 frames to a standing hero) | shoot the snowball, jump, step back; the Flurry itself never hurts |
| Tin Drummers (hp 1, rows of three) | a 50-frame drum roll, then a 150 px charge | shoot them (a row is down within 45 frames of fire), walk or jump away, jump on the spot (17 frames to press Z) |
| Whirly (hp 2) | wobbles 40 frames, then zips at 3.2 px a frame | shoot it while it wobbles, jump as it comes (22 frames to press Z) |
| rocks and gates on the sled | in plain sight from the screen's edge | Z over a rock, Down under a gate; a hit costs one heart |
| the avalanche | 234 px behind at the start, a gauge at the top | never catches a sled left alone; braking lets it catch up: one heart, and it throws the sled 200 px ahead |
| toy train | | a hit costs the train one of 5 plates, never a heart; broken, it throws the hero clear, unhurt. Area 3 can be done on foot (41 s for a walker against 12 s by train) |
| paper plane | | a hit crumples it, no heart lost; it lands by itself before the hall |
| King: TOY TOSS | rings for 50 frames, drummers 70 frames in the air | the rings are never on the hero (30 px off at least); a drummer in the air can be shot |
| King: POP! | his shadow follows 90 frames, warns 44 more | walk out of the ring; he comes up no closer than 90 px to a wall, so nobody is squeezed |
| King: BOING (part 2) | a ring where the hero stood, 44 frames of squat, 46 in the air | walk out of the ring; touching him on the floor does not hurt |

The King (hp 320): his box is armoured. Shoot the crank at its front: 10 damage jam his tune, he hangs out dizzy for
190 frames and every hit counts double. At half his health the box falls apart (a heart drops out) and he hops on
his spring: BOING twice, then he winds himself up for 150 frames with his back turned (double damage again).
After a continue he comes back with the health he had (75 % at most, 25 % at least: `L10.kingKeep`).
A hero on the last heart: the next toy robot beaten leaves a heart, at most one every 20 seconds (`L10.robotDown`).

Two faults the tests found on 2026-12-05, both fixed with a test each:

- A hero who kept walking right during the King's entrance ended up in the gap behind the box, where the King could
  only POP beside him for ever. The box now keeps the hero in front of it until the fight begins.
- A hero who stays in a corner is out of POP!'s reach (the box stops 90 px from the wall, on purpose). The King then
  had no room to throw drummers and popped beside him again and again. Now, with no room to throw, he comes up
  190 px (`KG.AWAY_D`) from the hero and throws from there: a corner is safe from POP!, not from drummers.

## Commands

```sh
export RR_GAME=$PWD
node tools/m10/m10-test.mjs                       # 100 checks, 2 minutes (RR_HTML=$PWD/index.html: the built file)
node tools/m10/ensemble.mjs 10 4                  # 20 bot runs (both heroes, 10 seeds, 4 at once), 4 minutes
tools/m10/run.sh "--level 10 --hero 0 --seed 1"   # one run, one line of JSON; add: log   (every hit, the King's states)
node tools/m10/music-check.mjs                    # the five tunes by rule
node tools/m10/browser-check.mjs                  # Chromium with sound against the built index.html: 25 checks, 4 minutes
node tools/flash/glint-test.mjs jackking          # the King glints, he never flashes (no name: all 117 checks, 2 minutes)
node tools/harness/harness.mjs sim --level 10 --seed 1 --extra tools/m8/flash-meter.js 2>&1 | grep FLASH
node tools/audit/story-test.mjs                   # the briefing and the way to ALL MISSIONS COMPLETE
node tools/harness/harness.mjs sim --level 1 --frames 1 --extra tools/harness/fixtures/flow-selftest.js 2>&1 | grep FLOW
tools/m10/snap.sh                                 # frame grabs into tools/m10/shots/ (see its header)
```

**The bot plays every seed alike here.** Nothing random reaches the harness bot in the first areas of this mission,
so seeds 1, 2, 3... (and both heroes) give one and the same run. Judge a change on many runs with
`--extra tools/m8/jitter.js` (the bot starts 0 to 41 frames late by its seed); `ensemble.mjs` does that.

## Reference numbers (2026-12-05)

The never-dodging bot, which also never ducks (so the sled run always costs it about three hearts) and never takes
the paper plane. Hits on the train's plates are counted as hits though they cost no heart.

| Run | Time | Hits by area | Lives lost | Continues | Pets | Score |
|---|---:|---|---:|---:|---:|---:|
| plain seed 1 (either hero; the same on `index.html`) | 156.4 s | 3, 2, 4, 5 = 14 | 3 | 1 | 7/8 | 24,550 |
| seed 2 with the jitter (the median run) | 135.1 s | 3, 2, 4, 3 = 12 | 1 | 0 | 7/8 | 24,050 |
| 20 runs with the jitter, median | 135.1 s | 2, 3, 3, 3 = 11 | 1 | 6 of 20 | | |

All 20 runs won, none with an error or a warning; hits 8 to 16, time 128 to 156 s. Mission 2's bar is 150 to 170 s
and 10 to 14 hits. The hits are there; the time is a little under it (the sled run and the train are fast by
design, and the bot never stops), near Mission 9 (141 s) and Mission 7 (148 s). Three seeds in ten need a continue
(14 to 16 hits); in those the King takes five hearts off a bot that never walks out of a ring.

Missions 1 to 9, seed 1, are to the frame what they were before the mission was added (time, hits, score):
143.8 s / 15,050; 158.9 / 32,300; 194 / 31,100; Mission 4 not won by the land bot (as ever); 175.3 / 25,050;
201.2 / 19,470; 148.4 / 18,660; 206.4 / 27,550; 141.4 / 13,370.

## Flashing

- The King is in `BIG` of `tools/flash/glint-test.mjs`: under the H.M.G. a hit changes 110 px2 by a tenth of white
  at most (the limit is 900), he glints twice a second at most, 6 frames each. He never turns white.
- The flash meter over a whole bot run (plain seed 1, every frame painted, a continue in it): light and dark on
  3600 px2 or more at most 1.5 flashes in a second (the limit is three), none on a quarter of the picture. Cells
  that flicker without being in step ("moving detail"): 10,900 px2 at most, at the King's entrance (Mission 8 reads
  29,600).
- Red reads 3.0 at the King's entrance and 3.5 at his entrance after the continue, by the meter's cells (10 x 10
  pixels, a rough area), with 0.0 s above three. Counted by single pixels, frame by frame, at an entrance after a
  continue: the engine's WARNING banner comes on (its dark red band, once, 7000 px2); then its word WARNING! turns
  about 1400 px2 every 10 frames, which is three flashes a second on a small area (3600 px2 is where the limit
  starts; every boss mission has this banner, Mission 1 reads 3.5 the same way, `tools/flash/notes.md`); and
  while the King's red box slides in under the band, 600 to 800 px2 of its edges move each frame. After the band
  has come on, no frame turns 3600 px2 to or from red. Nothing of Mission 10's own blinks there.
- The warning rings (POP!, BOING, TOY TOSS) are Mission 8's (`M8.ring`): dots of 2 x 2 pixels that swap red and
  yellow, 270 px2 in all for the largest (POP!, 67 dots).

## Browser (2026-12-05, headless Chromium, the built file)

`browser-check.mjs`, 25 checks: the bot's run (seed 2 with the jitter) replayed with sound and painted every frame
ends as in Node to the frame; 1397 effect tones and 675 noises, none refused; all five tunes started; ten pictures
identical to the harness's pixel for pixel; an update and a picture take 1.7 ms together. By hand from the title
screen (Right nine times, the briefing, ten seconds of play): 60 updates a second, no picture late. The sled run in
real time: 3 of 885 pictures late, one frame each, in its first two seconds.

## Open points

- Nobody has heard the tunes; nobody has played it with hands. Both wait for the children.
- The bot's time (135 s) is under Mission 2's 150 s. If the children run through it too fast, the cheapest dials are
  the King's health (`KG.HP`, 320) and the two locks' waves in `src/level10.js`.
- The block stairs to the paper plane want a jump from the foot of the stairs and one from each block; a hero who
  hops along from far away can miss the first block and has to step back. The plane is a bonus, the floor route is
  always open.
- A corner of the King's hall is out of POP!'s reach by design (nobody is squeezed against a wall).
