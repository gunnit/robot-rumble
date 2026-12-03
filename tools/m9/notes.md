STATUS: Seven-section derby replayed with both heroes on the December 3, 2026 build. The campaign handoff, checkpoint prizes and hatchling finish pass on source and bundled HTML.

## The course

The Wrong Starter and Fern Fork teach the brass bells. Watch the signal turn into an arrow and the bridge rotate onto its dry track. At Tickets, Please!, step off the press's fixed mark and shoot the bell beneath it. The second ring releases the cart.

Walking into TOPS puts the hero in the saddle for the inside lane. X uses her horns, Up + X fires, C charges and Z jumps. The Whistle Works takes the rail underground past a fossil, clockwork bats and two steam organs. Crossing a grate sounds a note and tosses the rider into the air. Charging keeps TOPS on the ground. Breaking all four barriers earns a 300-point clean sweep. An early catch earns 400. An egg that runs ahead appears in the Egg Cam and waits safely at the net. A continue preserves demolished hurdles and the catch prize.

At the Paddle Parade, jump onto the hatchling's float and let go of Right to ride it. Jump for three pennants to dress its mast, earn 750 points and add a Grand Marshal sticker to the photograph. Walking along the bank also reaches the boss. Three pairs of grandstand benches elsewhere on the course carry rosettes. Collect all three for the gold finish-photo caption.

Photo Finish takes three different pictures. Step out of the portrait box, stay between the double frames, then hop over the low frame at the high beep or the on-screen JUMP cue. Shoot the brass bell after each exposure and jump the loose prints. After the third ring, the gate lifts and the baby breaks the tape. The souvenir stays on the results screen until Enter.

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

| Plain never-dodging player | Game time | Hits | Lives lost | Continues | Fans | Score |
|---|---:|---:|---:|---:|---:|---:|
| Ines, seed 1 | 141.4 s | 8 | 1 | 0 | 6/8 | 13,370 |
| Mathias, seed 7 | 135.8 s | 8 | 1 | 0 | 6/8 | 14,020 |

Seed 1 previously took 158.9 s and 11 hits in Vigo Hills and 206.4 s and 11 hits in Dinosaur Valley. The derby is a shorter, more forgiving race. Walking and firing steadily rescued all eight fans with both heroes on the revised course.

The before-and-after Edge replays used Ines and seed 23 with Web Audio and every frame painted. The original course took 140.8 game seconds and 13 hits. Its cart was out of view for as long as 400 consecutive mounted frames. The revised course took 135.8 seconds and eight hits. All seven areas and six music tracks played. The egg was visible throughout the 1,497 mounted frames. This run earned three rosettes and two pennants and finished with 14,020 points and zero continues. These are automated playthroughs.
