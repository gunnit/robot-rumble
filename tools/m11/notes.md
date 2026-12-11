STATUS (2026-12-11): built on branch `m11-build` (draft PR), all checks below green. Not merged: the owner decides.
Nobody has played it by hand yet.

# Mission 11: PREHISTORIC SEAS

The owner's ask (2026-12-11): a new mission that carries over what the children love (Mission 8's dinosaurs, Mission 3's
lava sharks that jump out at a marked spot) with a "learning experience". Picked from three painted ideas; proposal in
`proposals/level11/` (`proposal.md`); the owner wrote "build it" = all six suggestions as proposed:

1. names kept: PADDLES (the plesiosaur), CLAWBOT, ROLLY, SKIPPER, SNAPJAW, IRONJAW, CLAMP, ROBO-MEGALODON
2. a TRUE FACT card when an animal is freed (and when a robot sea creature is first met)
3. Paddles only in the sea area (not in the boss fight)
4. the cave's tide costs one heart and lifts the hero to the next ledge
5. the boss calls two Snapjaws in its last third
6. stand-alone story: lightning woke an old Oggle lab on a lost island (`BRIEF[10]`, `briefFrom/briefNote/briefGuide`)

## Map (`src/level11.js`)

| Area | x | What |
|---|---|---|
| 1 TURTLE BEACH | 0..1992 | clawbots, rollies, lock 1 at 760, three turtle cages, the jetty (1840..1980) where Paddles waits |
| 2 RIDE THE LONG-NECK | 1992..4440 | on Paddles (Down dives, Z hops, X fires, Up+X up); snapjaws leap at a ring, skippers jump a dotted arc, mines blink; lock 2 at 3100; lands on the cave rock at 4420 ("THANK YOU, PADDLES!") |
| 3 THE SEA CAVE | 4456..6300 | ledges up and down, clams, ironjaws from the tide pool, the tide rises (paused in lock 3 at 5360); caught: one heart, lifted to the next ledge |
| 4 MEGALODON LAGOON | 6300..7120 | lock at 6640: the ROBO-MEGALODON |

## The boss (`MG` in `src/level11_boss.js`)

Circles as a fin; puts a ring where the hero stands, swims to the far side, leaps, lands on the ring and lies stuck
(shoot it: double damage while stuck), slides back. Every other attack is a tail slap (two ground waves: jump them).
In its last third it first calls two lagoon Snapjaws. A heart at 2/3 and 1/3; a mercy heart for a hero on his last heart.
HP 125. It takes off from the far side of the screen and lies across the screen, never off its edge (before 2026-12-11
the right half's leaps left its gills off screen).

## Dials

`MG` (HP, T_CIRCLE, T_TELL, T_STUCK, RING_R) in `src/level11_boss.js`; `T_WARN`, `T_LEAP`, `RING`, `SK_*` and the mine
in `src/level11_enemies.js`; `DIVE`, `DIVE_CD`, `TIDE_RISE`, `TIDE_BACK` in `src/level11_rides.js`; spawns and lock
waves in `src/level11.js`.

## Numbers (2026-12-11, `bash tools/m11/seeds.sh 1 48`, never-dodging bot)

48 of 48 won; median 159 s (mean 162, 149..208); hits median 9.5 (mean 9.8, max 15); hits by area 1.5 / 4.8 / 2.7 / 0.9;
1 continue in 48. Mission 2's bar: 150-170 s, 10-14 hits. The bot never dives, so the sea is where it is hit; the boss
rarely hits it because the bot happens to walk out of the ring while it chases targets (a child who stands still and
shoots will be hit). The bot's seed matters a lot: judge a change on 48 seeds, not one.

## Checks

- `bash tools/m11/seeds.sh A B`: the bot on seeds A..B, four at a time (seed, won, s, hits, hits by area, deaths,
  continues, errors). `--extra tools/m11/hitlog.js` logs every hit and what was near.
- `node tools/m11/browser-check.mjs`: the built file in Chromium with sound (the same run as Node to the frame, keys
  from the title through CHOOSE MISSION, the sea ride in real time). 25 checks.
- `node tools/flash/glint-test.mjs megalodon snapjaw clamp11`: the big ones glint (ironjaw glints too, but it is under
  2000 px2 and spends its time under water, so the test cannot measure it).
- Updated for an eleventh mission: `tools/audit/story-test.mjs`, `tools/campaign/campaign-test.mjs`,
  `tools/harness/fixtures/flow-selftest.js` (Toy Works -> Prehistoric Seas, continue at the sea puts her on Paddles).
- Staging extras for pictures (local, ignored): `tools/m11/stage/` (`hook.js` last).
- Before this mission `api-fixes.js` already had 2 failing checks on `main`; unchanged.

## True facts and their sources (checked 2026-12-11)

| Card | Source |
|---|---|
| Sea turtles swam when dinosaurs lived on land | NHM London, "Giant prehistoric turtles" (Archelon, Late Cretaceous) |
| Baby sea turtles hatch on the beach and crawl to the sea | common knowledge (NOAA Fisheries sea turtle pages) |
| Plesiosaurs swam with four big flippers | University of Southampton 2017 (four-flipper swimming) |
| Ichthyosaurs looked like dolphins but were reptiles; born alive | AMNH, Stenopterygius (a mother with young) |
| Mosasaurs were giant sea lizards, not dinosaurs | NHM Utah, Discover (checked for the concept sheet) |
| Ammonites: coiled shells, cousins of squid and octopus | NHM London "What is an ammonite", Smithsonian Ocean |
| Dunkleosteus had no teeth, bit with bony plates | AMNH, Dunkleosteus |
| Megalodon teeth up to 18 cm | NHM London |
| These animals lived millions of years apart | Devonian (Dunkleosteus) to Miocene/Pliocene (megalodon) |

Calls made while building (not asked of the owner): the second ichthyosaur line says "born alive" rather than "born in
the sea" (one early ichthyosaur fossil was read as a birth on land); skippers jump at the rider's chest height so the
dotted arc means something (before, it sailed over a standing rider).
