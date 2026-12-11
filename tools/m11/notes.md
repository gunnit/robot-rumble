STATUS (2026-12-11, evening): first version merged and live (PR 10). After playing it the owner found it "so so: only one
boss, too easy, too few enemies, too basic graphics". The UPGRADE (proposal `proposals/level11-upgrade/`, the owner's pick "build all of it as painted": about 200 s accepted, harder) is built on branch `m11-upgrade`
(PR 11), all checks below green. Not merged: the owner decides.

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
| 1 TURTLE BEACH | 0..1992 | clawbots, rollies, trilobots, pterodrones, lock 1 at 760, three turtle cages, SCORPIO at 1360 (flat sand 1300..1800), the jetty (1840..1980) where Paddles waits |
| 2 RIDE THE LONG-NECK | 1992..4440 | on Paddles (Down dives, Z hops, X fires, Up+X up); snapjaws leap at a ring, skippers jump a dotted arc, mines blink, jellybots zap a ring, helicobots burst up through
a bubble ring, belemnobots squirt shootable ink, a pterodrone; lock 2 at 3100; KING COIL at 3880; lands on the cave rock at 4420 ("THANK YOU, PADDLES!") |
| 3 THE SEA CAVE | 4456..6300 | ledges up and down, clams, ironjaws from the tide pool, trilobots on the ceiling drop at a ring and roll away, the tide rises (paused in lock 3 at 5360); caught: one heart, lifted to the next ledge |
| 4 MEGALODON LAGOON | 6300..7120 | lock at 6640: the ROBO-MEGALODON |

## The mini-bosses (`src/level11_minis.js`)

- SCORPIO (`SC`, HP 56): claw snap (two claws reach forward: step back), tail sting (a lob onto a ring), dig (a mound
  follows the hero, then bursts up at a ring) and lies dazed after the burst (double damage, stars). Hearts at 2/3, 1/3.
- KING COIL (`KC`, HP 40): a robot ammonite that walls Paddles 100 px from its middle. Arm slam on a ring (dive or move),
  ink (two blobs), then it rises and opens its eye: only the open eye takes damage. Only the shell glints (the arms'
  overlapping pieces would whiten several times over: a flash).
- Both: a WARNING, the 'reefboss' tune, the checkpoint at the lock while fighting and just past it once beaten.

## The boss (`MG` in `src/level11_boss.js`)

Since the upgrade: HP 140 in three acts. Act 1 as below. Act 2 (from 2/3): 'THE TORPEDO RACK!', a volley of two torpedoes
falling on rings after each circle, and the two Snapjaws. Act 3 (from 1/3): 'THE STORM!' darkens the sky and it leaps
twice in a row (`T_STUCK2` after the second). The text below is the first version's routine, still act 1.

Circles as a fin; puts a ring where the hero stands, swims to the far side, leaps, lands on the ring and lies stuck
(shoot it: double damage while stuck), slides back. Every other attack is a tail slap (two ground waves: jump them).
In its last third it first calls two lagoon Snapjaws. A heart at 2/3 and 1/3; a mercy heart for a hero on his last heart.
HP 125. It takes off from the far side of the screen and lies across the screen, never off its edge (before 2026-12-11
the right half's leaps left its gills off screen).

## Dials

`MG` (HP, T_CIRCLE, T_TELL, T_STUCK, T_STUCK2, RING_R, TORP_R, TORPS) in `src/level11_boss.js`; `SC`, `KC` in
`src/level11_minis.js`; `PT_Y`, `PEBBLE_R`, `JB_R`, `HB_R`, `CEIL_Y` and the T_* timings at the top of `src/level11_more.js`; `T_WARN`, `T_LEAP`, `RING`, `SK_*` and the mine
in `src/level11_enemies.js`; `DIVE`, `DIVE_CD`, `TIDE_RISE`, `TIDE_BACK` in `src/level11_rides.js`; spawns and lock
waves in `src/level11.js`.

## Numbers (2026-12-11, `bash tools/m11/seeds.sh 1 48`, never-dodging bot)

UPGRADE: 48 of 48 won; median 204 s (194..261); hits median 14 (mean 14.0, max 23); by area 3.2 / 5.8 / 2.7 / 2.2.
The owner accepted about 200 s and asked for harder (aim 12-14 hits). `bash tools/m11/hitkinds.sh A B` tallies the
hits by area and robot. First version (below), for comparison:

48 of 48 won; median 159 s (mean 162, 149..208); hits median 9.5 (mean 9.8, max 15); hits by area 1.5 / 4.8 / 2.7 / 0.9;
1 continue in 48. Mission 2's bar: 150-170 s, 10-14 hits. The bot never dives, so the sea is where it is hit; the boss
rarely hits it because the bot happens to walk out of the ring while it chases targets (a child who stands still and
shoots will be hit). The bot's seed matters a lot: judge a change on 48 seeds, not one.

## Checks

- `bash tools/m11/seeds.sh A B`: the bot on seeds A..B, four at a time (seed, won, s, hits, hits by area, deaths,
  continues, errors). `--extra tools/m11/hitlog.js` logs every hit and what was near.
- `node tools/m11/browser-check.mjs`: the built file in Chromium with sound (the same run as Node to the frame, keys
  from the title through CHOOSE MISSION, the sea ride in real time). 25 checks.
- `node tools/flash/glint-test.mjs megalodon snapjaw clamp11 scorpio kingcoil`: the big ones glint (ironjaw glints too, but it is under
  2000 px2 and spends its time under water, so the test cannot measure it).
- Updated for an eleventh mission: `tools/audit/story-test.mjs`, `tools/campaign/campaign-test.mjs`,
  `tools/harness/fixtures/flow-selftest.js` (Toy Works -> Prehistoric Seas, continue at the sea puts her on Paddles).
- Staging extras for pictures (local, ignored): `tools/m11/stage/` (`hook.js` last).
- Rings (`L11.ring`) are painted by every draw of a frame: those an update showed stay until the next update, those a
  draw added are cut back after painting (`markRings` in drawBG, `paintRings` in drawFront). Before, a second draw of
  the same frame lost them, which the glint test read as a flash.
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
| Pterosaurs flew over the sea but were not dinosaurs | NHM London, AMNH |
| Trilobites could roll up into a ball | NHM London, Harvard MCZ (enrolled trilobites) |
| Jellyfish swam over 500 million years ago | Royal Ontario Museum 2023, Burgessomedusa (505 million years) |
| Helicoprion: a spiral of teeth in its lower jaw | Tapanila et al. 2013 (CT scans), Australian Museum |
| Belemnite fossil ink was used to paint pictures | Geological Society / Lyme Regis Museum (Elizabeth Philpot, Mary Anning's time) |
| Biggest sea scorpion about 2.5 m (longer than a bed) | Braddy et al. 2007, Biology Letters (Jaekelopterus, 2.3-2.6 m) |
| Biggest ammonite shell about 1.8 m across | Parapuzosia seppenradensis, found 1895 (LWL Museum, Münster) |
| These animals lived millions of years apart | Devonian (Dunkleosteus) to Miocene/Pliocene (megalodon) |

Calls made while building (not asked of the owner): the second ichthyosaur line says "born alive" rather than "born in
the sea" (one early ichthyosaur fossil was read as a birth on land); skippers jump at the rider's chest height so the
dotted arc means something (before, it sailed over a standing rider).
