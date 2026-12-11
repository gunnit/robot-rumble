# Mission 11 upgrade: the proposal

You played it and wrote that it is "so so": only one boss, too easy, too few enemies, graphics too basic. You were
right on every point, and the numbers agree:

| | Mission 10 (Toy Works) | Mission 11 now | Mission 11 upgraded |
|---|---|---|---|
| Kinds of robot | 15 | 7 | 12 |
| Boss fights | a mini-boss and the King in three acts | 1 boss, one routine | 2 mini-bosses and the Megalodon in three acts |
| Hits the test bot takes (Mission 2's target is 10 to 14) | 10 | 9.5 (too easy) | aim for 12 to 14 |
| Scenery | many layers, lit houses and lots of props | one flat picture per area | moving layers, plus the props below |

The picture sheet (`proposal-sheet.png`) is painted in the real game engine. The new robots, both mini-bosses and
the new scenery already exist on a test branch, but their attacks are not built and nothing is live.

## What changes

**1. Two mini-bosses, so there are three boss fights in all**
- **SCORPIO** guards the end of Turtle Beach. It is a robot sea scorpion as long as a car. Its claws snap forward
  (jump), its tail stings at a ring (run), and it digs under the sand and bursts up under a ring.
- **KING COIL** guards the end of the sea ride, in a storm. It is a robot ammonite as wide as a car. Its arms slam
  down on a ring (dive on Paddles), it squirts ink blobs (shoot them), and its eye opens to be shot.

**2. The Robo-Megalodon fights in three acts.** Act 1 is the leap you know. In act 2 the lab's torpedo rack is
strapped to its back: torpedoes fall on rings, and it calls Snapjaws. Act 3 is a storm with rain and far lightning:
it leaps twice in a row, and the torpedoes keep coming.

**3. Five new robots**
- PTERODRONE flies over and drops pebble bombs on a ring.
- TRILOBOT walks on the sand or the cave ceiling, then rolls up into a ball and bowls at you.
- JELLYBOT drifts at sea and zaps with its cables: dive under it.
- HELICOBOT leaps out of the sea with a spiral saw of teeth.
- BELEMNOBOT squirts slow ink blobs that can be shot.

**4. More robots and harder fights.** About half as many robots again on screen. Aim: the test bot takes 12 to 14
hits, against 9.5 now.

**5. Richer scenery**
- Islands and sea stacks move at different speeds as you walk.
- The volcano smokes, and pterosaurs fly past far away.
- On the beach: a shipwreck, tree ferns, rocks with tide pools, and Oggle crates with a blinking eye.
- A storm rolls in at the end of the sea ride.
- The cave has glowing crystals, fossils in the walls, and Oggle pipes with lamps.

**6. Seven new TRUE FACT cards**
- Pterosaurs flew, but they were not dinosaurs (NHM London, AMNH).
- Trilobites could roll up into a ball (NHM London, Harvard MCZ).
- Jellyfish swam the seas over 500 million years ago, long before dinosaurs.
- Helicoprion had a spiral of teeth like a buzz saw (National Geographic, Australian Museum).
- Fossil belemnite ink was used to paint pictures in Mary Anning's time (Geological Society).
- The biggest sea scorpion, Jaekelopterus, was about 2.5 m long (Biology Letters 2007).
- The largest ammonite shell found is about 1.8 m across (Parapuzosia).

## Things to know
- **It gets longer.** Two more boss fights add about 40 to 60 seconds. The bot would take about 190 to 210 s,
  against Mission 2's 150 to 170 s. If you'd rather keep it short, I can trim the walks between the fights.
- **The jellyfish fact needs one more check.** I have not yet checked its exact source; I will before it goes in.
- **Facts are checked before anything goes in,** as before.
- **Nothing goes live without your go,** as before.
