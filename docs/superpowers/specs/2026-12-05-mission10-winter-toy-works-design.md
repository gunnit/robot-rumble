# Mission 10: WINTER TOY WORKS (design)

Date: 2026-12-05. Approved by the owner: idea picked on a decision card ("Winter Toy Works"), then the
screenshot proposal (`proposals/level10/`), then "you can build it and deploy it". The six open choices of the
proposal stay as painted (listed under Decisions).

## Intent

A new mission for Ines and Mathias (players aged 8 to 10) that is clearly the best so far: four areas that each
play differently (on foot, a sled chase, a toy-sized room with two rides, a boss with a readable weak spot), all in
one warm winter picture. A stand-alone winter adventure after the Oggle case and the derby.

Story in one line: the night before the winter fair, the wind-up toys of the old Toy Works march out, wrap up the
village's pets as presents and carry them to the JACK-IN-THE-BOX KING. Bring the pets home.

## Goals, non-goals, anti-goals

- Goals: Mission 2's bar for the never-dodging bot (about 150 to 170 s, 10 to 14 hits, no continue); every attack
  has a readable warning and an escape; heart drops; two new rides and one forced chase; original art only.
- Non-goals: no new case file, no new weapons, no changes to Missions 1 to 9 or the engine's behaviour for them.
- Anti-goals: flashing over three times a second on a big area; a chase that punishes a child for missing one
  jump with a restart; a boss that can only be hurt by a trick the game never shows.

## Approaches considered

1. **A real downhill in world space.** The engine has no vertical camera and wants ground between y 150 and 245,
   so a hill is at most 95 px tall: a slope of that height is over in three seconds. Rejected.
2. **`updateScene` takeover (a self-contained mini-game for the sled).** Full freedom, but shots, robots, pickups,
   hearts, the HUD and the harness bot would all have to be rebuilt for it. Rejected: too much new code to trust.
3. **A camera-anchored slope in the normal world (chosen).** `LV.terrain` holds two points that move with the
   camera, so the ground on screen is always the same slope while the world scrolls under it. Everything the
   engine already does (enemies, bullets, items, particles, the bot) keeps working; the backdrop scrolls up to
   sell the descent.

## The course (world x)

| Area | From | What happens |
|---|---|---|
| 1 SNOWFALL VILLAGE | 0 | On foot. Ice patches (the hero slides), Tick-Tocks, Flurries, pets in presents, one lock at camera 760, then a climb to the hilltop (y 152) |
| 2 THE SLED RUN | 2000 | The sled waits at 2090. The run is world x 2120 to 5200 on a camera-anchored slope (152 at the screen's left, 232 at its right). The avalanche follows |
| 3 THE SHRINKING ROOM | 5300 | The shrink arch at 5400, then the giant playroom. Tin Drummers and Whirlies, the TOY TRAIN (5760 to the buffer at 7700), one lock at camera 6340, the PAPER PLANE on the shelf (from 7060) |
| FINAL: THE MUSIC BOX HALL | 8300 | Boss lock at camera 8420. Level end 8900 |

## Rules

- **Warnings:** every toy robot shows yellow eyes (and the red `!`) before it attacks. Nothing hurts without it.
- **Ice:** on an ice patch the hero keeps part of his speed (he slides); robots do not.
- **Hearts:** a toy robot beaten while the hero is on the last heart leaves a heart, at most one every 20 s.
- **Sled (ride `sled`, forced):** boarded by itself between x 2090 and 5180 whenever the hero has no ride (start,
  respawn, continue, `devStart`). Speed 3.2, Right 3.8, Left 2.4. Z jumps, Down ducks, X fires along the slope.
  It cannot be left. A hit takes a heart (it has no armour) with mercy frames. Rocks: jump. Low logs: duck.
  Snowmen: shoot them or bump through (slows the sled, no heart). Ramps launch the sled into a row of coins.
  Ski Tick-Tocks ski ahead more slowly: shoot or jump them.
- **Avalanche:** follows at 3.3, never further behind than the screen's left edge. If it catches the sled it takes
  one heart, then throws the sled forward and falls back. It waits while the hero is down.
- **Toy train (ride `toytrain`):** armour 5, speed 2.6, cork cannon (damage 2, low), C: steam whistle that stuns
  the toy robots on screen for 2 s (6 s to refill). Down+Z gets out. Freed pets ride in the wagon (a picture).
  At the buffer the hero is put down.
- **Paper plane (ride `paperplane`):** optional, reached over the block stairs to the shelf. Glides right and
  slowly down; Up/Down steer, X fires, balloons give points, it lands by itself. Falling short only means walking.
- **Boss JACK-IN-THE-BOX KING:** the box is armoured; the CRANK on its side is the weak spot. Every hit on the
  crank hurts him and jams the tune a little; jammed, he flops dizzy with his head low (double damage).
  Attacks: TOY TOSS (Tin Drummers, a ring shows each landing) and POP! (he sinks into the floor, a shadow follows
  the hero and stops, he springs up there). Below half: the box breaks, he pogos on his spring (a ring shows each
  landing); after three hops he turns round to wind his key: shoot the key (double damage). Beaten: a lullaby,
  the toys wind down, the pets jump out of the presents.

## Decisions (the proposal's six choices, as painted)

Names: WINTER TOY WORKS, Tick-Tock, Flurry, Tin Drummer, Whirly, Jack-in-the-Box King. Boss: a cheeky jester on a
spring, not scary. Pets: puppy, kitten, bunny. Avalanche: one heart, then it carries the sled forward. Paper
plane: a short glide down from the shelf. Story: stand-alone.

## Left to the builder (calls made while building are listed in `tools/m10/notes.md`)

Exact enemy placement, hp and timings (tuned with the bot ensemble), the tunes, the briefing lines.
