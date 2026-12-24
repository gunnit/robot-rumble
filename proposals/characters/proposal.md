# Characters polish: proposal (2026-12-22)

STATUS: BUILT 2026-12-22 (the owner picked "Heroes and all the plain robots"). The code is in `src/characters*.js`, notes in `tools/characters/notes.md`; the draft files named below are gone.

The owner's ask: "lets make the game characters better more polished".

`node tools/characters/cast.mjs` pictures the enemy types (`tools/characters/shots/`, local only). What it shows: Missions 3 to 8
and 10 to 12 and the end bosses are painted with shading. The heroes and the robots drawn from flat
rectangles are the plain ones: Mission 1's robots and its two mini-bosses, Mission 2's four newer robots, the derby's
own machines, the prisoner. (A few are hidden at the start and do not show on that sheet: check them when building.)

- `sheet-1-close-ups.png`, `sheet-2-in-the-game.png`: now and proposed; made by `node proposals/characters/sheet.mjs`.
- `draft-heroes.js`: both heroes (8-step run, knees, jump and fall, blinking, faces for firing and being hit, hair), pistol, H.M.G.
- `draft-robots.js`: soldier, drone, ziptail, corny, IRON RAM, CRATECOPTER.
- `draft-install.js`: plugs them into the running game for the screenshots.

Paint only: hit boxes, speeds, attacks, warnings and muzzle points stay as they are.

To do when building: bake sprites ahead (they are baked at first use), the soldier's `drawSoldier` shared by the basher,
the glint for the two mini-bosses (`paintGlintPieces`; the draft leaves it out), the tank's machine-gun sight line, the
cratecopter's warnings and rope (left out of the draft), the diver of Mission 4 and the HUD portraits (they use `HEROES[i].head`),
co-op's second hero, then the full suite.
