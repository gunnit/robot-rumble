STATUS: December 12, 2026: upgraded (Ticket Punch with four holes, BELLOWS, Photo Finish in three acts, four new robots, catch after BELLOWS); see `tools/review2/notes.md`, "Step 2: Mission 9 upgrade as built". The text below describes the course before that upgrade. Earlier: December 7, 2026. TOPS joins at Fern Fork. The course includes the restless egg, the on-foot Egg Cam and the rock tunnel mouths alongside the revised ticket inspector, photographer and dock recovery for missed pennants.

## The course

The Wrong Starter and Fern Fork teach the brass bells. Watch the signal turn into an arrow and the bridge rotate onto its dry track. Each bridge pays once per race, including retries. At Tickets, Please!, step off the mark as the ticket inspector lowers the die. Ring the exposed brass bell for the first hole in the ticket. The inspector then feeds a red spool into the launcher. Jump the rolling spool or tear it up with two pistol shots. The second ring releases the cart.

TOPS waits at Fern Fork (x 1700, `JOIN`) and can carry the hero from there: through the second bell, the canyon and the ticket punch (her horns ring a bell too). A hop from the saddle reaches a bench rosette. If she tires she runs ahead and waits. The rails lift and the chase starts at the inside lane (`SADDLE`). Walking into TOPS puts the hero in the saddle. X uses her horns, Up + X fires, C charges and Z jumps. The Whistle Works takes the rail underground past a fossil, clockwork bats and two steam organs. Crossing a grate sounds a note and tosses the rider into the air. Charging keeps TOPS on the ground. Breaking all four barriers earns a 300-point clean sweep. An early catch earns 400. An egg that runs ahead appears in the Egg Cam and waits safely at the net. A continue preserves demolished hurdles and the catch prize.

At the Paddle Parade, jump onto the hatchling's float and let go of Right to ride it. Jump for three pennants to dress its mast, earn 750 points and add a Grand Marshal sticker to the photograph. Once a missed balloon scrolls beyond reach, the breeze catches it near the dock. Walking along the bank also reaches the boss. Three pairs of grandstand benches elsewhere on the course carry rosettes. Collect all three for the gold finish-photo caption. An early catch adds a separate Clean Catch stamp so the kids can see both achievements from the same race.

Photo Finish takes three different pictures. Step out of the portrait box, follow the arrow to the star between the double frames, then hop over the low frame at the high beep or the on-screen JUMP cue. Shoot the brass bell after each exposure. A print feeds from the camera between rounds. Its JUMP cue is timed to the sheet's distance and the hero's speed. Each ring hangs a picture on the drying line. After the third ring, the gate lifts and the baby breaks the tape. The souvenir stays on the results screen until Enter.

The original eight clues keep their save slots. A full file closes before the derby. Finishing an earlier mission for its last missing clue also plays CASE CLOSED and resumes the appropriate campaign scene. Slot nine stores derby stars and the best score.

## Checks

From the shared checkout, set `RR_GAME` to its absolute path for the generic harness (`$env:RR_GAME=(Get-Location).Path` in PowerShell). Run:

```sh
node tools/m9/derby-test.mjs
node tools/audit/story-test.mjs
node tools/harness/harness.mjs sim --level 9 --hero 0 --seed 1
node tools/harness/harness.mjs sim --level 9 --hero 1 --seed 7 --html index.html
node tools/flash/glint-test.mjs ticketPunch photoFinish
node tools/harness/harness.mjs sim --level 9 --seed 1 --extra tools/m8/flash-meter.js
```

Set `RR_HTML` to the built index.html to repeat the focused tests on the offline release. The chase regression mounts both heroes, holds Right and X and taps C when the charge replenishes. The fallback test leaves TOPS behind. The parade check starts each hero before the dock, boards with ordinary inputs and collects all three flags. The camera checks cover a late portrait escape, the safe middle and unsafe outer frames, and a one-frame jump at the low-shot beep. The finish test holds Right from the camera's final ring.

Before combining the revised bosses and the early TOPS ride, the December 7 boss build gave these results.

| Plain never-dodging player | Game time | Hits | Lives lost | Continues | Fans | Score |
|---|---:|---:|---:|---:|---:|---:|
| Ines, seed 1 | 142.2 s | 7 | 1 | 0 | 6/8 | 13,870 |
| Mathias, seed 7 | 136.6 s | 7 | 1 | 0 | 6/8 | 14,520 |

Seed 1 previously took 158.9 s and 11 hits in Vigo Hills and 206.4 s and 11 hits in Dinosaur Valley. The derby is a shorter, more forgiving race. Walking and firing steadily rescued all eight fans with both heroes on the revised course.

The December 3 before-and-after Edge replays used Ines and seed 23 with Web Audio and every frame painted. The original course took 140.8 game seconds and 13 hits. Its cart was out of view for as long as 400 consecutive mounted frames. The seven-section revision took 135.8 seconds and eight hits. All seven areas and six music tracks played. The egg was visible throughout the 1,497 mounted frames. This run earned three rosettes and two pennants and finished with 14,020 points and zero continues. These are automated playthroughs.

On December 7, Mathias's keyboard-only Edge replay started at the title, caught the egg at x4442 (net at x6550), boarded the float, collected all three pennants and defeated Photo Finish in one race. On the revised course he finished in about 2:05 with 17,950 points, eight fans and no lost lives or continues. The results show both Clean Catch and Grand Marshal. Separate runs covered jumping the reel, destroying it with bullets, following the print cue with sound muted and recovering all three missed flags from the bank.

## December 5, 2026: ride TOPS sooner (owner's pick)

The owner asked to improve "the one with dino in the cart" and chose "polish + ride TOPS sooner". Changes: TOPS parked
at Fern Fork, a bottom hint `TOPS WANTS TO RACE! WALK INTO HER`, rider rosette reach, a mountain face with an arch over
both tunnel ends (`DerbyArt.portal`), CATCH NET sign moved off the LAGOON sign, Egg Cam on foot, and the egg rocks in
its cup more as the cart nears the net, shows a crack from 60 % of the way and peeks out once caught (`stir()`).

| Bot (never dodges) | Before: time, hits, deaths | After |
|---|---|---|
| Ines seed 1 | 141.4 s, 8, 1 | 142.8 s, 13, 0 |
| Mathias seed 7 | 135.8 s, 8, 1 | 134.4 s, 12, 0 |
| Ines seed 3 | 141.4 s, 8, 1 | 133.0 s, 13, 0 |
| Mathias seed 4 | 145.6 s, 12, 1 | 133.7 s, 10, 0 |
| Ines seed 23 | 142.1 s, 11, 0 | 133.6 s, 12, 0 |

Hits now include the ones TOPS takes for the rider, which cost her pips and not hearts, so no run lost a life.
Flash meter, seed 1: in-step flashes within the limit (red at most 3.0 a second, 0.0 s over); moving detail light/dark
up to 37,500 px2 in Fern Fork (22,100 before), from the faster scroll on TOPS, not in step.

## Combined December 7 build

The focused derby checks passed on source and bundled HTML. Both versions placed TOPS at Fern Fork, let the hero mount before the second bell, drew both tunnel mouths and showed the Egg Cam for a runner on foot. The story handoff passed through Winter Toy Works. Both derby bosses passed all 12 glint checks.

| Plain never-dodging player | Game time | Hits | Lives lost | Continues | Fans | Score |
|---|---:|---:|---:|---:|---:|---:|
| Ines, seed 1 (source) | 138.0 s | 10 | 0 | 0 | 6/8 | 14,470 |
| Mathias, seed 7 (bundled HTML) | 133.1 s | 10 | 0 | 0 | 5/8 | 13,670 |
