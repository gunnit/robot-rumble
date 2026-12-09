# Mission 10: WINTER TOY WORKS, notes

STATUS: [2026-12-09] On `main` and LIVE, in three steps: the mission as it was built on 2026-12-05 (PR 5, merge
commit `7a79f3e`), the variety step with the Bobble (PR 6, merge commit `4976bc1`), and a third step merged on
2026-12-09 (PR 7, branch `m10-more`; the owner chose "Merge pull request 7 into main now" on a card). The third step
came after the owner's "we need more enemies for mission 10 also the boss dinamics need to be better" and their pick
"Build all of it as painted" (the proposal: `proposals/level10-more/`): it adds five toy robots and gives the King
three acts. What the step is, what was decided along the way and what was measured: "More robots and the King in
three acts", below. The sections dated 2026-12-05 are the record of the first two steps. Waits on, as before: a
play test by the children (nobody has played any of it with hands, and nobody but its builder has read the third
step's code) and somebody listening to the five tunes.

Design: `docs/superpowers/specs/2026-12-05-mission10-winter-toy-works-design.md`. Build plan:
`docs/superpowers/plans/2026-12-05-mission10-winter-toy-works.md`.

## The mission in one look

A stand-alone winter adventure (no clue, outside THE OGGLE CASE FILE). The wind-up toys of the old Toy Works have
wrapped the village's pets up as presents; Ines or Mathias bring them home.

| Area | x | What happens |
|---|---|---|
| 1 SNOWFALL VILLAGE | 0 | Tick-Tocks and Flurries, two ice patches (630-790, 1350-1570) with a Skid on the first and two on the second, a lock at 800 (seven waves: it opens with one Tick-Tock and the first Tinker, the last is the first Bobble, alone), a Poppet behind the heart parcel after the lock, then the first Nesty, a Tick-Tock, Flurries and a Bobble on the climb to the sled |
| 2 THE SLED RUN | 2000 (run 2120-5200) | walk onto the slope and the sled goes by itself: Z jumps rocks, Down ducks under gates, X shoots the skiing Tick-Tocks and snowmen; ramps and stars; the avalanche follows; two Skids come from behind (at x 2480 and 3270) |
| 3 THE SHRINKING ROOM | 5300 | the shrink arch (5400), a Poppet and the first Sir Snap before the train, drummers in rows of three and spinning tops, the toy train (rail 5760-7700, C blows the whistle), block stairs at 6880 up to the paper plane (bonus route), a lock at 6340 (a Tinker in front of the train, a Nesty last); after the train's buffer the last walk to the hall, where the kinds meet: Sir Snap, a row of drummers, a Bobble, a Tinker, a Poppet, a Nesty, a Whirly |
| FINAL: THE MUSIC BOX HALL | 8300 (lock 8420) | the JACK-IN-THE-BOX KING, in three acts |

Checkpoints are the four area starts. Eight pets in gift boxes (puppy, kitten, bunny).

Files (load order in `src/manifest.json`): `level10_kit.js` (pixel kit, sprites, `M10`), `level10.js` (level data,
slope, ice, tips, hearts, `L10`), `level10_enemies.js` (the first cast), `level10_more.js` (the second cast: Skid,
Sir Snap, Nesty, Poppet, Tinker), `level10_rides.js` (sled, avalanche, toy train, paper plane, the sled run's Skids),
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
| Skid, the wind-up penguin (hp 2), on the ice | flippers up, yellow eyes, a '!' and a honk for 40 frames; then he slides on his belly at 3 px a frame (110 px on snow; on ice to its end and 110 px more). JUMP! stands over the hero | jump him (as he starts, or up to 14 frames later); shoot him while he warns (two shots; once he slides a standing shot passes over him); on snow walking away is enough. Only the slide hurts; he keeps to his place and lies still for 60 frames afterwards |
| Sir Snap, the nutcracker (hp 5) | his jaw opens with yellow eyes for 44 frames, then one slow walnut at head height (1.7 px a frame: 82 frames to a hero 160 px away). DUCK! stands over the hero | duck: a ducking hero is never hit by a walnut (a rule in the walnut's update, not pixels), and he can shoot Sir Snap from there; or jump it (a window of about 16 frames); a shot from a hop breaks the walnut (a standing shot passes under it). He stands his ground, spits only within 190 px, never at a hero on a ride, and never hurts by touch |
| Nesty, the nesting doll (three dolls: hp 3, 2, 1) | each doll wobbles with yellow eyes for 36 frames before one short hop | step back (up to 30 frames after the eyes turn yellow), jump it, or shoot. The doll that hops out of a beaten one hurts nobody on its way out and waits 45 frames |
| Poppet, the surprise box (hp 3) | shut, shots bounce off it. With the hero closer than 70 px, or after three knocks of his shots, it rattles and yellow eyes peek for 44 frames; then a glove punches 56 px along the floor | step back out of reach (up to 40 frames after it rattles) or hop over the glove (only its way out hurts, and only a hero with his feet on the floor); it stays open for 110 frames: shoot it then. A child who stands back and only shoots is never hit and beats it |
| Tinker, the little mechanic (hp 2) | he never attacks. While he is on the screen a beaten robot of the first cast leaves a pile, and he winds it up again in eight clicks (144 frames; a ring of lamps over the pile counts them) | shoot him first (two shots), or beat the robot again. He winds two robots at most, then runs off; so he does when there is nothing left to wind: he never holds a locked screen by himself |
| rocks and gates on the sled | in plain sight from the screen's edge | Z over a rock, Down under a gate; a hit costs one heart |
| a Skid from behind on the sled run (two of them) | he honks with a '!' behind the sled for 50 frames at least, the tip A SKID FROM BEHIND: JUMP AND LET HIM PASS!, and JUMP! over the hero from the moment he slides up | one tap of jump, at any moment of the first 28 frames of his slide (as wide as the window for a rock); he starts only at a sled that is on the snow and not blinking from a hit. Past the sled he pulls ahead: shot there he is worth a bonus |
| skiing Tick-Tock (hp 2) on the sled run | the tip SHOOT THE SKIER! when the first one comes onto the screen (265 px ahead) | shoot it (two shots); a jump clears it only with good timing (Z held: a window of 9 frames), so the game says shoot |
| the avalanche | 234 px behind at the start, a gauge at the top | never catches a sled left alone; braking lets it catch up: one heart, and it throws the sled 200 px ahead |
| toy train | | a hit costs the train one of 5 plates, never a heart; broken, it throws the hero clear, unhurt. Down+Z gets out; the train takes him back when he has stepped away and walks into it again. Area 3 can be done on foot (41 s for a walker against 12 s by train) |
| paper plane | | a hit crumples it, no heart lost; it lands by itself before the hall |
| King: TOY TOSS | rings for 50 frames, drummers 70 frames in the air | the rings are never on the hero (30 px off at least); a drummer in the air can be shot |
| King: POP! | his shadow follows 90 frames, warns 60 more | walk out of the ring (a child standing in its middle can start as late as 36 frames in); he comes up no closer than 90 px to a wall, so nobody is squeezed |
| King: BOING (part 2) | a ring where the hero stood, 44 frames of squat, 46 in the air | walk out of the ring; touching him on the floor does not hurt, and he walls nobody in: a walking hero passes his foot, and beside a wall he moves a standing hero out to the open side |
| King: GLOVE (act 1) | a hatch opens low on the box, yellow eyes, a dashed line on the floor shows its reach, 56 frames; then a boxing glove punches 150 px along the floor in 20 frames. JUMP! stands over the hero 30 frames before the fist is at him | jump it, or stand beyond the line. Only its way out hurts, and only a hero with his feet on the floor |
| King: KNOCK BACK | | a drummer of his shot in the air flies back at him: BONK, worth three shots on the crank |
| King: BIG BOING (acts 2 and 3) | the words BIG BOING!, a ring where the hero stood, a squat of 64 frames and 58 in the air; where he lands the floor bulges for 30 frames, then a ripple runs 170 px each way as fast as the glove, with a dashed line as far as it will run. JUMP! 30 frames before it is under the hero | walk out of the ring, then jump the ripple (a press of 6 frames or more, 12 to 24 frames after JUMP!, clears it), or be further away than the line. The landing shakes a present off the belt: a coin first, a heart in every second one |
| King: SWING (act 3) | the word SWING!, he rises on his spring and leans back with yellow eyes, a dashed line at head height shows the mitt's reach, 60 frames; then the mitt sweeps 150 px across in front of him in 16 frames. DUCK! over the hero for the last 36 frames | duck (a ducking hero is never hit), be out of reach, or be behind him: he does not turn once he has leaned back |

The King (hp 320) plays three acts, a third of his health each; three lamps under his name show which is on, and
the warnings keep their full length to the end (`KG.ROUND` in `src/level10_boss.js`).
ACT 1, in his box: the box is armoured. Shoot the crank at its front: 10 damage jam his tune, he hangs out dizzy for
190 frames and every hit counts double. His round: TOY TOSS (one a round), GLOVE, POP!; after being dizzy he hides
with POP! first and the round goes on where it was.
ACT 2, on his spring: the box falls apart (a heart drops out). His round: BOING, BIG BOING, WIND UP (150 frames with
his back turned, double damage again).
ACT 3, THE GRAND FINALE: it begins when the attack he is at is over, with a heart between him and the hero. His
round: BOING, SWING, BIG BOING, a short WIND UP (100 frames). After a BOING and a BIG BOING one of his last toys
drops onto a ring, 60 px from the hero, while fewer than two of his drummers are about.
After a continue he comes back with the health he had (75 % at most, 25 % at least: `L10.kingKeep`), in the act that
goes with it.
A hero on the last heart: the next toy robot beaten leaves a heart, at most one every 20 seconds (`L10.robotDown`).
In the King's hall a hero on his last heart finds a heart beside the King as soon as the attack that left him there
is over (the glove is back, the box is up again after POP!, a BOING or BIG BOING has landed, the mitt has swept) and
all through WIND UP, at most one every 10 seconds (`mercy` in `src/level10_boss.js`). It falls where a hero who does
not move will stand.
No toy robot stops on top of the hero: closer than its `e.room` (Tick-Tock 24 px, drummers 30/40/50, Whirly 48; from
the train's engine when he rides it) it steps aside, to the side that has the room, and attacks from there.

Where the Bobble is not, and why: nowhere the hero can be on the toy train (none in the lock at 6340, none placed
before x 8040), because the train's cork gun cannot aim up; it starts nothing over a hero on the sled or the paper
plane; over the train its parcel costs a plate, never a heart, and the whistle stuns it in the air; when the King's
hall locks, one that has followed the hero flies home (the King's rings are his own).

The yellow tips (`tip`, `tips` in `src/level10.js`): each is said once per try from the start, on a dark plate with a
black edge (a Bobble that hovers behind the line hides no letter). A line is left alone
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
node tools/m10/m10-test.mjs                       # 363 checks (RR_HTML=$PWD/index.html: the built file)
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

- After the third step (2026-12-08; the meter and `red-pixels.js` over the plain run on `m10-more`, and the same
  hour on `main` `e90cc39`, whose readings are in brackets). In step nothing changed: light and dark on 3600 px2 or
  more 1.5 flashes a second at most (1.5), none on a quarter of the picture; red 3.0 at the King's entrance (3.0:
  the engine's banner, above), 0.0 s above three on both. "Moving detail" by cells: light and dark 11,100 px2
  (10,400 to 10,500), red 6,700 px2 (7,100). Red by single pixels, the most at once by area: village 530 (582), sled
  run 1,010 (1,029), playroom 3,092 on the last walk (4,781), the hall 1,820 (1,352 before the continue of that
  run, 1,749 after it). The hall's 1,820 px2 is the King himself, 75 px to either side of his middle, as he lands
  beside the hero (frame 8152: his red parts move; on `main` the most is his box falling apart). The new attacks'
  marks are dashed lines and Mission 8's rings; none of them blinks. `glint-test.mjs jackking`: 6 of 6, he glints
  twice a second at most under the H.M.G. The five new robots are small and blink white at a hit like the other
  small robots: the largest is a Poppet standing open, 20 x 44 pixels (880 px2; a robot must glint from 2000 px2).

## Browser (2026-12-05, headless Chromium, the built file)

`browser-check.mjs`, 25 checks, on the `m10-variety` build: the bot's run (seed 2 with the jitter) replayed with
sound and painted every frame ends as in Node to the frame (137.2 s, hits 4, 4, 4, 2); 1442 effect tones and 681
noises, none refused; all five tunes started; ten pictures identical to the harness's pixel for pixel; an update and
a picture take 1.0 ms together. By hand from the title screen (Right nine times, the briefing, ten seconds of play):
60 updates a second, none of 642 pictures late. The sled run in real time: none of 888 pictures late. (On `main`
before the variety step: 1412 tones, 1.4 ms, 1 of 887 pictures on the sled one frame late.)

After the third step (2026-12-08, the `m10-more` build; 25 checks, all pass, run twice): the bot's run replayed with
sound ends as in Node to the frame (148.0 s, hits 3, 5, 2, 2; 28,050 points, all eight pets); 1661 effect tones and
649 noises, none refused; all five tunes started; the pictures identical to the harness's; an update and a picture
take 1.4 ms together. By hand from the title screen: 60 updates a second, none of 638 pictures late. The sled run in
real time: 3 and 2 of 885 pictures late (33 to 50 ms), all in its first 200 px (x 2094 to 2309). `main` played the
same hour in the same container reads the same there (3 of 884, at x 2094, 2157 and 2293), so this is the
container's day and not the step; on 2026-12-05 neither build had more than one.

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
  lands on a player who never dodges, and the round is long enough to read. (Since the third step the round is
  `KG.ROUND`: a BOING and a BIG BOING before each WIND UP, and a SWING between them in the finale.)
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

## More robots and the King in three acts (2026-12-08, branch `m10-more`, PR 7)

The owner, three days after the mission went live: "we need more enemies for mission 10 also the boss dinamics need
to be better". The count made for the proposal (`proposals/level10-more/notes.md`) said the mission was not short of
robots (19 to 21 on the screen a minute; Mission 2 has 18 to 19) and the fight not short. What was true: one kind
filled each area (Tick-Tocks 10 of 17 in the village, drummers 15 of 22 in the playroom), nothing on foot asked for
a duck, the sled run had no robot on the screen 74 % of its time, and every attack of the King was a ring on the
floor, in one fixed order. So the ask was read as more KINDS of robot and more different moves in the same fight,
not a longer one. The owner saw that reading with two painted sheets and picked "Build all of it as painted".

What the step adds (rules: "The rules a child meets"; places: "The mission in one look"):

- **Five toy robots**, each asking for a move of its own: SKID (jump), SIR SNAP (duck), NESTY (three dolls: keep
  shooting, step back), POPPET (wait for it to open, step back, then shoot), TINKER (shoot him first). JUMP! or DUCK!
  stands over the hero's head when it is time (`L10.cue`, steady, as in Missions 1 and 2), and each kind brings a
  yellow tip the first time it is met.
- **The King in three acts** with one new attack each (GLOVE, BIG BOING, SWING), KNOCK BACK for a drummer shot in
  the air, three lamps under his name, and a grand finale in which his last toys drop in between.
- **Tips on a dark plate**: the known flaw of the variety step (a Bobble hovering at the height of the tip line hid
  a letter or two) is gone.

### What was measured

`phases.mjs`, 168 runs each (every start phase of the bot with seeds 1 to 4). In this section `main` is `main` before
the step (`e90cc39`, the live game until 2026-12-09). It was played again the same hour: it reads what it read on
2026-12-05 to the digit.

| 168 runs | Time, median (range) | Hits, median (range) | Hits by area, mean | Lives lost: none / one / two / three (mean) | With a continue |
|---|---|---|---|---|---|
| `main` before the step (`e90cc39`) | 140.4 s (120.7 to 173.8) | 11 (8 to 18) | 1.3, 3.4, 4.1, 2.8 = 11.6 | 10 / 81 / 75 / 2 (1.41) | 2 |
| `m10-more` (`66f8f87`) | 133.4 s (127.4 to 167) | 10 (7 to 19) | 1.5, 3.5, 2.4, 3.1 = 10.5 | 13 / 111 / 40 / 4 (1.21) | 4 |

All 336 runs won, none with an error or a warning. 141 of the 168 runs on `main` and 102 on the branch take 10 to 14
hits (Mission 2's band); 20 and 58 take fewer, 7 and 8 more.

What a player meets (the counter of the proposal, plain seeds 1 to 4): 58 robots come onto the screen where `main`
has 47 to 49, that is 24 a minute against 19 to 21; 53 toy robots are placed where `main` has 42 (the sled run's
snowmen and skiers not counted, its two Skids and every doll counted), and the three Tinkers can wind up six more. Kinds
of toy robot: 7 in the village and 7 in the playroom (3 and 4). The sled run has a robot on the screen 32 % of its
time (26 %).

The King alone, for a fresh hero with the plain gun, 84 fights (a scratch probe: `sim --x 8300` from every start
phase with seeds 1 and 2):

| 84 fights | Time, median | Hits, mean | Lives lost, mean |
|---|---|---|---|
| `main` | 65.9 s | 5.5 | 0.76 |
| three acts, before the mercy rules | 70.1 s | 6.7 | 1.02 |
| three acts with the mercy rules (`66f8f87`) | 69.8 s | 7.0 | 0.69 |

With the H.M.G. the bot usually brings, the fight takes it 32 s at the median of 12 logged runs (37 s on `main`).

**Where this differs from the proposal.** The proposal expected the bot's time to grow from about 140 s to about
155 s. It fell to 133 s: the bot loses fewer lives (each costs it about five seconds, and its H.M.G.), so the
King's fight is over sooner, and on the toy train it shoots the playroom's robots as they come in. Hits were to stay
at 11; they are 10 at the median, because the train's locked fight costs the bot less (one row of drummers made way
for the Tinker and Nesty, who are slower: 2.4 hits in the playroom against 4.1) while the village and the King cost
it a little more. Runs with a continue: 4 of 168 against 2. The bot's clock is a poor measure of this step: it
never waits for a Poppet to open, never ducks and never goes for the Tinker first. If the children run through the
mission too fast, the dials are under "Open points".

### What was decided along the way

Each of these was a call made while building (the proposal did not settle it); each has a check in `m10-test.mjs`.

The robots:

- Sir Snap's walnut flies 30 px up, slowly; a standing shot leaves the gun 19 px up and passes under it. He spits
  only at a hero within 190 px and never at one on a ride. The first one stands before the train (x 5700), none
  along the rail.
- A Skid keeps to his place (he waddles 24 px towards the hero at most and never leaves his ice by himself), so he
  is met where the mission puts him. Once he slides a standing shot passes over him.
- A shut Poppet is woken by three knocks of shots as well as by a hero within 70 px: a child who stands back and
  only shoots is not stuck in front of a box that never opens (nor is the test bot). Its glove follows the King's
  rule: only its way out hurts, and only feet on the floor. The village's Poppet sits behind the heart parcel after
  the lock and is met alone; the playroom's first is off the screen once the hero sits in the train.
- The Tinker winds up robots of the first cast only, two at most, and runs off when there is nothing left to wind.
  In the village's lock he comes with one Tick-Tock and nobody else for three seconds, so that his trick is seen by
  itself (the lock's second Tick-Tock made way). In the train's lock he walks in IN FRONT of the train, behind the
  drummers: the cork gun fires forward only, and a robot the tip says to shoot first must be in its reach.
- The first Nesty stands on the climb's first step (x 1760), so that she arrives after the two Skids of the long
  ice and not into their slides. Nestys and Skids topple with the King, like his drummers.
- The row of drummers before the train made way (for the Poppet and Sir Snap); the drum tip is said on foot only.
- The sled run's Skids: see their row in the table. They come at x 2480 and 3270, where no rock or gate is within
  145 px of the place they pass the sled.

The King:

- The acts are thirds of his health. Act 1 has one TOY TOSS a round. After being dizzy he hides with POP! and the
  round goes on where it was (a child who jams him after every attack still meets the GLOVE).
- The finale begins when the attack he is at is over, with a 50-frame announcement and a heart. Its WIND UP is 100
  frames. Its toys drop 60 px from the hero while fewer than two drummers are about; a charging drummer can
  coincide with a SWING.
- A knocked-back drummer is worth three shots on the crank.
- BIG BOING hops 150 px high; the ripple starts 34 px from his middle 30 frames after the landing and runs at
  7.5 px a frame. JUMP! shows 30 frames before the danger (sooner over a hero who walks into it) and stays on.
  Required by the checks: a press of 6 frames or more, 12 to 24 frames after JUMP!, clears the ripple and the glove
  for a hero who stands, walks on, stops, steps back or presses a direction with the jump. Reported and not
  required: shorter taps, and a child who turns round into it. BIG BOING keeps its painted timing: a trial that
  tied it to the blink after a BOING (so that a hero hit by the first is not hit by the second) saved the bot half
  a hit a fight, but shortened the warning for children who do dodge.
- The present falls 50 px beyond the hero, a coin first, a heart in every second one.
- SWING reaches 150 px in front of him only. DUCK! also shows over a hero who is walking into the sweep.
- After a continue at 75 % he has about 27 health left in his box.
- The warnings keep their full length to the end. The live King squats a little shorter under a fifth of his
  health (a BOING after 36 frames instead of 44, a WIND UP of 126 instead of 150); with a third act that adds
  attacks, that shortening is gone (`quick` in `main`'s `src/level10_boss.js`).
- His health stays 320.
- **Mercy.** The three-act rounds can land two or three hits between two WIND UPs (BOING then BIG BOING; in the
  finale BOING, SWING, BIG BOING and a drummer), so a hero went from two hearts to none without ever standing at
  a WIND UP on his last heart: hits a run were level with `main`, lives lost were not (1.02 against 0.76 a fight).
  Now the heart for a hero on his last heart falls as soon as the attack that left him there is over, and all
  through WIND UP (a BIG BOING's ripple can reach a hero 110 px away or more only after the WIND UP has begun);
  still one every ten seconds at most. And the grand finale begins with a heart, as act 2 does. Tried and dropped:
  a heart every five seconds at WIND UP (no gain), and a heart in every present for a hero on his last heart (the
  bot never reaches the presents).

### Lessons

- **The bot leaves a ride whose gun cannot reach its target.** On a ride it drives up to its target; when nothing
  is hurt for 1.5 s it gets out and leaves rides alone for 10 s. A Tinker who waited behind the toy train cost the
  bot the train for the rest of the rail: 178 s and 18 hits, which looked like a mission that had become too hard.
- **Twelve runs mislead on small changes** (a 24-frame change of one dial moved the King's hits by two either way).
  Small questions were settled on 84 starts of one part (the village from the start, the King with `sim --x 8300`)
  or on the 168 runs, and by looking for the mechanism.
- **Hits can be level while lives lost are not**: what matters is whether the heart for the last heart comes before
  the next hit. Read lives lost and continues beside hits.
- A test that teleports the King's state (`begin`) can leave him "in the air" (`K.hy` > 0) in a state he only has
  on the floor; then he does not move a standing hero off his foot.

## Open points

- Nobody has played against the Bobble with hands. The thing to watch: do the children look up and shoot it, walk
  out of its ring, or stand still? If it is a nuisance, the dials are `BOB` in `src/level10_enemies.js` (`PARCELS`
  3, `WARN` 50, `LOOK` 110) and its three places in `src/level10.js`.

- Nobody has heard the tunes; nobody has played it with hands. Both wait for the children.
- The bot's time (133 s with the third step; 140 s before it; 134 s before the variety step) is under Mission 2's 150 s.
  If the children run through it too fast, the cheapest dials are the King's health (`KG.HP`, 320), his round in
  each act (`KG.ROUND`) and the two locks' waves in `src/level10.js` (the train's lock has one row of drummers where
  it had two).
- The third step by hand: nobody has played against the five new robots or the three-act King. Things to watch:
  do the children duck under Sir Snap's walnut and the SWING (Down is new in this mission on foot), do they shoot
  the Tinker first, is the Poppet a pause or a nuisance, and is the finale too busy. Dials: `SKID`, `NEST`, `POP`,
  `TINK` and Sir Snap's in `src/level10_more.js`, `KG` in `src/level10_boss.js`.
- Nobody but the builder has read the third step's code (one whole-branch read by the builder, 2026-12-09:
  nothing found that the checks had not already shown).
- A hero who presses against the edge of a locked screen and never turns round is hit from behind until he does
  (every hit with its warning). So it is in every mission with waves from both sides.
- The block stairs to the paper plane want a jump from the foot of the stairs and one from each block; a hero who
  hops along from far away can miss the first block and has to step back. The plane is a bonus, the floor route is
  always open.
- A corner of the King's hall is out of POP!'s reach by design (nobody is squeezed against a wall).
