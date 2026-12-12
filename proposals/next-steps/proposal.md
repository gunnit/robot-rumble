# What to improve next: the proposal (2026-12-12)

You asked: "lets check if we should improve any other mission or connect the missions with little cut scenes" and
"we should also add more detail to some missions that are lacking it". The answer is yes to all three. Nothing is
built; the pictures are painted by the real game engine:

- `proposal-sheet-1-upgrades.png`: new robots and mini-bosses for Missions 1, 2 and 9
- `proposal-sheet-2-detail.png`: before and after pictures of added scenery in Missions 11, 8, 10 and 9
- `proposal-sheet-3-cutscenes.png`: today's link between Missions 1 and 2, then four sample cut scenes

The same plan, with a scorecard of all eleven missions, is in the project's document "Robot Rumble: what to improve
next (ranked plan with pictures)".

## How the missions compare with Missions 10 and 11

Verified scores 0-10 (10 = the upgraded Mission 11); pictures are the two art directors' average.

| Mission | Bosses | Robots | Challenge | Things to do | Pictures | Fairness | Story link | What to do |
|---|---|---|---|---|---|---|---|---|
| 1 Robot Jungle | 5 | 2 | 6.5 | 2.5 | 9 | 8 | 6.5 | play upgrade now |
| 2 Vigo Hills | 6.5 | 3 | 5.5 | 5.5 | 9 | 7.5 | 5.5 | play upgrade now |
| 9 Eggcup Derby | 5 | 5 | 3.5 | 7.5 | 6.5 | 8 | 7 | play upgrade now |
| 6 Clockfang Cavern | 6.5 | 4 | 4.5 | 8 | 8 | 5 | 6 | a day of fixes, then upgrade |
| 4 Coral Kingdom | 5.5 | 6 | 6 | 7 | 9 | 8.5 | 5.5 | small fixes |
| 5 Alien Mothership | 7.5 | 4.5 | 6 | 6.5 | 9.3 | 6.5 | 6 | small fixes |
| 7 Last Lighthouse | 7 | 5 | 5 | 8.5 | 7.3 | 8 | 8.5 | small fixes |
| 3 Volcano Island | 6.5 | 4.5 | 7.5 | 6 | 8.8 | 7 | 5.5 | small fixes |
| 8 Dinosaur Valley | 8 | 6 | 7 | 6.5 | 6.8 | 7.5 | 9 | picture detail |
| 10 Winter Toy Works | 5.5 | 8.5 | 6.5 | 8 | 6.3 | 8.5 | 4.5 | picture detail |
| 11 Prehistoric Seas | 8 | 9 | 8 | 5.5 | 5.5 | 7 | 3.5 | picture detail |

## 1. First: about 3 days of fixes

Every item was found by one reviewer and reproduced by a second (`tools/review2/findings.md`).

- **Story screens, all missions:** cards, briefings and the win screen move on with Enter only (today the fire
  button skips them, so the clue shows for a third of a second); cards are not lost when the window loses focus or
  the game is continued; three lines that are wrong now ("ONE LAST MISSION", "THE END", "EVERY OGGLE ROBOT IN THE
  WORLD FALLS ASLEEP").
- **Mission 6:** Count Clockfang's two heart drops (a bug from the first audit: `bossHeart` is never called); an
  empty gun switches to a loaded one instead of the bow; the Count keeps his damage after GAME OVER. Today the test
  bot loses 4.5 lives there and needs a continue.
- **Mission 11:** the dive lasts while Down is held (pressed when the tip says, it ends in a hit); tips at least
  3.5 s; fact cards never over a boss bar.
- **Mission 5:** tips "JUMP AND SHOOT THE EYE!" and "DOWN + X" for the rolling eyes; a checkpoint before each fight.
- **Mission 3:** two camera locks that can stall; a lava bomb and a lava shark warning at once.
- **Mission 1:** the freed prisoner's gift lands in front of a running hero.
- **Missions 2, 4, 7, 8, 9, 10:** one or two small fixes each; **flashing:** Missions 1, 2 and 4 each blink one
  thing slightly over 3 times a second.

## 2. Play upgrades (designs in `designs/upgrade-m1.json`, `-m2.json`, `-m9.json`)

| Mission | After the upgrade | Size |
|---|---|---|
| 1 Robot Jungle | 6 robot kinds (DANGLER, NESTGUN, BASHER, BUZZWHEEL), mini-bosses CRATECOPTER and IRON RAM, the Mega Crab in three acts, a supply drop from the yellow plane; about 160 s, 11-12 hits (still easier than Mission 2) | about 5 days |
| 2 Vigo Hills | 7 kinds (ZIPTAIL, HOOTBOT, DIGGER, SCAREBOT), the Robo Bear as a real mini-boss, the Mega Bear in three acts with a cherry-tree club and hearts in the fight; about 175 s, 12-13 hits | about 3.5 days |
| 9 Eggcup Derby | 4 wind-up robots of its own (CORNY, SHUTTERBUG, SPRINGFIN, PEEPER), the Ticket Punch with WARNING and four holes, BELLOWS the steam organ, the Photo Finish in three acts, the egg chase to the tunnel, a crowd; about 190-200 s, 12-14 hits | about 5 days (4 without BELLOWS) |

## 3. More picture detail (`designs/detail-m*.json`)

Missions 11 (sea ride and cave, about 4 days), 8 (hatchery and launch pad, about 3.5), 10 (sled run and boss hall,
about 5) and 9 (crowd and rock, part of its upgrade). Missions 6 and 7 later need only motion over their paintings.

## 4. Little cut scenes (storyboard in `designs/cutscenes.json`)

A 6 to 9 second scene for every link, from the start of the game to the end after Mission 11: the boss drops its
clue, two or three shots show the trip, the last picture is the briefing. Enter skips to the last picture; the
fire button never skips. About 12.5 days in three batches; batch 1 (6.5 days) builds the scene player and the three
weakest links (10 > 11, 9 > 10, 5 > 6).

## Your picks

1. The 3 days of fixes first (recommended).
2. Which play upgrades: 1, 2 and 9 in that order (Mission 9 with or without BELLOWS).
3. Which picture detail: 11, 8 and 10.
4. Cut scenes: batch 1 now, the rest after the children have watched it.
5. The story words: CAPTAIN OGGLE for the little pilot (Mega Oggle stays the Mission 5 boss), his escape pod, the
   engine falling on the mountain, the storm key, wind-up robot racers in the derby, the radio calling in spring.
