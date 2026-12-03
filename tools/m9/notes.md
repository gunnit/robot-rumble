STATUS: Mission 9 built from the approved Great Eggcup Derby storyboard. Both heroes and the campaign handoff passed on the December 3, 2026 release build.

## The course

The starter cord drops the flag. Shoot the brass bells to tip the rails onto the dry route. At the Ticket Punch, step off its fixed mark, then shoot the bell under the press. The second ring releases the cart. Walking into TOPS after the press puts the hero in the saddle. X uses her horns, C charges and Z jumps. Breaking all four barriers earns a 300-point clean sweep. An early catch earns 400. A missed cart rolls into the net and waits for its rider or a hero on foot.

Three pairs of grandstand benches hide optional rosettes. Collecting all three gives the finish photo a gold caption. At Photo Finish, move outside the chalk frame, ring the exposed bell and jump the loose print. The third ring releases the hatchling. The hero can hold Right or wait, and the baby crosses first either way. The souvenir stays on the results screen until Enter.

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

Set `RR_HTML` to the built index.html to repeat the focused tests on the offline release. The chase regression starts at x=3710, mounts both heroes, holds Right and X, and taps C as soon as the charge replenishes. The fallback test leaves TOPS behind, waits on foot, then walks to the net. The finish test holds Right from the camera's final ring.

| Plain never-dodging player | Game time | Hits | Lives lost | Continues | Fans | Score |
|---|---:|---:|---:|---:|---:|---:|
| Ines, seed 1 | 149.3 s | 13 | 2 | 0 | 8/8 | 14,050 |
| Mathias, seed 7 | 141.4 s | 12 | 1 | 0 | 8/8 | 14,250 |

Seed 1 took 158.9 s and 11 hits in Vigo Hills and 206.4 s and 11 hits in Dinosaur Valley. The derby is a shorter race with similar hit counts. In Edge, the seeded replay painted every frame with Web Audio, reached all six areas and finished in 146.4 game seconds with all eight fans. Its draw and audio random numbers are isolated from gameplay, as in the Mission 8 browser check. The checks were automated. Children's playtest feedback is still open.
