# Mission 10, second proposal: five new toy robots and the King in three acts

The ask (8 December 2026): "we need more enemies for mission 10, also the boss dynamics need to be better."

Nothing here is built. The two sheets (`proposal-sheet-1-robots.png`, `proposal-sheet-2-king.png`) are mock
screenshots painted by the real engine in the real Mission 10: scenery, hero, HUD and the King are the game's own,
the new robots and the new attacks are painted on top. Names, numbers and places are a first offer.

## What I measured before drawing anything

The test bot (it never dodges), current `main`, seeds 1 to 4 for the counts and 12 runs for each boss:

| | Mission 10 | Mission 2 | Mission 8 | Mission 9 |
|---|---|---|---|---|
| Robots that come on screen, a minute | 19 to 21 | 18 to 19 | 17 to 18 | 17 to 18 |
| Kinds of robot in the mission | 7 | 4 | 8 | 9 |
| Final boss on screen, seconds | 45 (32 to 50) | 45 (42 to 46), Mega Bear | 36 (34 to 40), Oggle Rex | not measured |

So by the count Mission 10 is not short of robots, and the King's fight is not short. Two things I first believed
did not hold on more runs, and I dropped them: that the mission has fewer kinds in an area than the others, and that
the King's fight is half as long as Mission 2's (one run said 33 seconds, twelve runs say 45).

What the numbers do show:

- One kind fills each area: 10 of the 17 robots the bot meets in the village are Tick-Tocks, 15 of the 22 in the
  playroom are tin drummers. (Other missions do this too: Mission 8's first areas are mostly Compies.)
- Every robot on foot falls to one or two shots, all but the blimp come along the floor, and none asks for a duck.
- On the sled run no robot is on screen for three quarters of the time (6 robots in 18 seconds; rocks, gates and
  ramps are).
- The King's four attacks come in one fixed order (TOY TOSS, TOY TOSS, POP!, then BOING, BOING, WIND UP) and all
  his attacks look alike: a ring on the floor. POP! and BOING put it under you and you walk out; TOY TOSS puts
  its rings beside you. Then you stand and shoot. The bot's twelve fights ended on only four different times,
  which is what a fixed loop looks like.

So I read "more enemies" as more kinds, each asking for a move the mission does not ask for today, with about a
dozen more robots where it is thin. And I read "better boss dynamics" as more different things to do in the same
time, not a longer fight. If you meant something else (simply more robots at once, or a harder King), say so: both
are smaller jobs than this.

## Five new toy robots (sheet 1)

| Robot | What it does | The warning | Ways out | Where |
|---|---|---|---|---|
| **SKID**, the wind-up penguin | Waddles up, flops down and slides on his belly: a long way on ice, a short way on snow | Flippers up, yellow eyes, a red ! | Jump over him, or shoot him while he warns | Both ice patches of the village. On the sled run two come from behind: a honk and a ! at the left edge, then one slides past under you (jump), and you can shoot him for a bonus as he pulls ahead |
| **NESTY**, the nesting doll | Three dolls in one. Beat the big one and the middle one hops out, faster; then the baby, fastest. Each bumps with a short hop | Yellow eyes and a wobble before each hop | Step back or jump the hop; keep shooting | One in the village after the locked fight, two in the playroom |
| **SIR SNAP**, the nutcracker guard | Stands his ground, opens his jaw and spits a walnut straight at head height, slowly | Jaw wide open, yellow eyes, a red ! | Duck (Down), or shoot the walnut out of the air. A ducking hero is never hit by a walnut: that is a rule, not pixel luck | Two or three in the playroom, the first right after the shrink arch |
| **POPPET**, the surprise box | Sits on the path like a parcel, but purple and gold like the King's box, with a crank. Come near and it rattles, then a boxing glove punches out | The lid lifts, yellow eyes peek, a red ! | Step back out of reach, and shoot it while it is open (shut, it is armoured like the King's box) | One in the village, two in the playroom. It teaches what the King's box does |
| **TINKER**, the little mechanic | Never attacks. Runs to a robot you have beaten and winds it up again with his big key: eight clicks, shown as a ring over it | The clicks themselves | Shoot Tinker first, or beat the robot again. He winds up two robots at most, then runs off | One in each locked fight, one on the last walk |

Honest notes on the five:

- On foot, Skid asks for the same move as the Whirly in the playroom (jump a low slider). What is new about him is
  the ice, and that on the sled run he is the first robot that comes from behind.
- Tinker needs beaten robots to leave something on the floor for a few seconds while he is on screen. That is new
  code in the mission's hooks, and the one of the five I would drop first if you want a smaller step.
- About a dozen robots more in all, and some Tick-Tocks and drummers make way for new kinds. For the bot the
  mission should grow from about 140 seconds (the median of 168 runs) to about 155; Mission 2 takes it about 160.
  Hits must stay where they are (11, inside Mission 2's 10 to 14): I tune on the 168-run tool, not on one run.

## The King in three acts (sheet 2)

Three lamps under his name show the act. Each act keeps what he does today and adds one attack that asks for a new
move. The acts get a little faster; the warnings keep their full length. His health stays about what it is.

| Act | He does | New | What the child does |
|---|---|---|---|
| **1: In his box** (the first third) | TOY TOSS, GLOVE, POP! | **GLOVE**: a hatch opens low on the box, then a boxing glove on a spring punches along the floor and snaps back. **KNOCK BACK**: a tin drummer shot in the air flies back at him: BONK, +3 on the JAM gauge | Jump the glove (JUMP! over the hero, as Missions 1 and 2 show it), or stand beyond its reach. Shooting his toys in the air now pays |
| **2: On his spring** (the middle third) | BOING, BIG BOING, WIND UP | **BIG BOING**: a longer squat, a higher hop, and where he lands the floor ripples away both ways for about 170 px. The hard landing shakes a present off the belt; now and then a heart is in it | Walk out of the ring, then jump the ripple or be further away than it runs |
| **3: The grand finale** (the last third) | BOING, SWING, BIG BOING, a short WIND UP; his last toys drop in between | **SWING**: he leans back on his spring, then sweeps his mitt across at head height. A dashed line shows how far it reaches | Duck (DUCK! over the hero), or step out of reach |

The new robots on the way teach these moves before he asks for them: Skid (jump), Sir Snap (duck), Poppet (a box
that punches). The King is the exam.

What stays: the crank and the JAM gauge, dizzy, POP!, BOING, WIND UP with double damage, his voice lines, the heart
for a hero on the last heart, and that he keeps his lost health after a continue.

Fair for 8 to 10 year olds: a warning before everything (yellow eyes, a red !, and the word over the hero's head),
two ways out of every attack, nothing new flashes (he still glints, he never turns white). Each new attack gets
its own test of the warning and of both ways out, as the four he has now do.

## Your picks (with the children)

1. **Which robots:** all five (my offer), or only some.
2. **Their names:** SKID, NESTY, SIR SNAP, POPPET, TINKER, or your own.
3. **The King:** three acts as painted (my offer), or keep his two parts and only add the new attacks to them.
4. **How many robots:** about a dozen more, a little longer mission (my offer), or only swap kinds in and keep the
   length.
5. **One small fix along the way:** on the climb to the sled the blimp can hide a letter or two of a yellow tip.
   I would fix it in the same step.

## After "build it"

A branch and a pull request as for the mission itself: `src/level10*.js` and the tests in `tools/m10/`, the 155
checks kept green and extended, the 168-run balance tool before and after, the flash meter, and the checks of the
other missions (nothing outside Mission 10 should change). Nothing goes to the live game before you say so.
