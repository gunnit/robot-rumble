# Characters polish (2026-12-22)

STATUS: done. Both heroes, the robots and mini-bosses of Missions 1 and 2 that were still plain, the prisoner and the whole
cast of the derby (Mission 9) are repainted. The owner picked "Heroes and all the plain robots" from the proposal
(`proposals/characters/`). Nothing is waiting.

## Where the pictures are

- `src/characters.js`: Ines and Mathias (`CHR.drawHero`, called by `drawHero` in `src/heroes.js`), their heads (put into
  `HEROES[i].head` for the HUD, the diver, the pilots and the online room), floor shadows (`CHR.shadow`), and the tools the
  other two use (`CHR.part`, `CHR.limb`, `CHR.at`, `CHR.posed`, `CHR.memoK`).
- `src/characters_robots.js`: soldier, drone, IRON RAM, CRATECOPTER, dangler, nest gun, basher's shield, buzzwheel, prisoner;
  ziptail, hootbot, digger, scarebot (the scarecrow asleep on the farm is the same picture, so nothing pops when it wakes).
- `src/characters_derby.js`: wheel, key, bell, hatch, ticket roll, egg and cart (through `DerbyArt`), corny, shutterbug,
  springfin, peeper, reel, barrier, TICKET PUNCH, BELLOWS, PHOTO FINISH.

They load late because they use Mission 8's pixel kit (`M8.px`). Each type's own `draw` calls its painter and then draws its
own warnings, so attacks, timings and words live where they always did.

## Rules kept

- Paint only: no `rand()`, no change of box, feet, muzzle or timing. The bot's `sim --level N --seed 1` gives the same result as
  before in all 12 missions. Keep it so: run it before and after any change here.
- Small robots turn white at a hit; the big ones glint (`paintGlintPieces`; `CHR.at` lays the glint on a sprite).
- Sprites are baked at first use and kept (`memoK`): keep the keys few (round angles and offsets first).
- Pictures that are mirrored carry no letters or numbers that would read backwards.

## Tools

- `node tools/characters/sheet.mjs [heroes|m1|m2|derby]`: every repainted character in every state, close up.
- `node tools/characters/cast.mjs`: all enemy types of the game, small (derbyBell, ticketPunch and photoFinish need a fight and
  are skipped there; they are in the first tool's derby sheet). Pictures go to `tools/characters/shots/` (not in git).

## Checked

Full suite and the browser checks. Failing on `main` too, so not from this: 6 "again" checks of `tools/m8/paths-test.mjs` and
"Enter, twice" in the browser checks of Missions 10 and 11.
