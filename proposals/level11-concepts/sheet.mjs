// Composes proposals/level11-concepts/concept-sheet.png from the three rendered frames (see notes.md).
//   node proposals/level11-concepts/sheet.mjs        (from the game folder)
// Lettered in the game's own 5x7 pixel font (glyph table and text() read from proposals/level5/sheet.mjs).
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
const ROOT = process.cwd(), require = createRequire(path.join(ROOT, 'tools/harness/harness.mjs'));
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const src5 = fs.readFileSync(path.join(ROOT, 'proposals/level5/sheet.mjs'), 'utf8');
const { text } = new Function(src5.slice(src5.indexOf('const GLYPHS'), src5.indexOf('const FRAMES')) + '; return { text };')();
const L = path.join(ROOT, 'proposals/level11-concepts');
const IDEAS = [
  ['sea', 'IDEA 1: PREHISTORIC SEAS  (MY PICK)', '#ffe066', [
    ['STORY', 'A LOST ISLAND WHERE THE SEA REPTILES OF LONG AGO STILL SWIM.', 'AN OGGLE LAB THE MASTER SWITCH MISSED COPIES THEM AS ROBOTS.'],
    ['AREAS', '1 TURTLE BEACH: ON FOOT, ROBOT CRABS, FREE THE BABY TURTLES.', '2 RIDE THE LONG-NECK: SAIL ON A FRIENDLY PLESIOSAUR.', '  ROBOT MOSASAURS LEAP OUT OF THE WAVES (A RING WARNS YOU).', '3 THE SEA CAVE: TIDE POOLS, CLAMS THAT SNAP, A RISING TIDE.', 'BOSS: ROBO-MEGALODON. ITS FIN CIRCLES, THEN IT LEAPS.', '  STUCK ON THE ROCKS, ITS GLOWING GILLS ARE THE WEAK SPOT.'],
    ['WHY', 'THE TWO FAVOURITES IN ONE: SHARKS THAT JUMP OUT (MISSION 3)', 'AND ANIMALS FROM LONG AGO WITH A FRIEND TO RIDE (MISSION 8).'],
    ['TRUE FACTS', 'MOSASAURS AND PLESIOSAURS WERE SEA REPTILES, NOT DINOSAURS.', 'MEGALODON TEETH COULD GROW UP TO 18 CM LONG.']]],
  ['safari', 'IDEA 2: SAFARI STAMPEDE', '#ffb060', [
    ['STORY', 'ROBOTS ARE ROUNDING UP THE ANIMALS OF A SAVANNA PARK AT SUNSET.', ''],
    ['AREAS', '1 SUNSET PLAINS: ON FOOT, PACKS OF ROBOT HYENAS.', '2 GIRAFFE RIDE: RIDE UP HIGH, SHOOT THE ROBOT VULTURES.', '  ROBOT CROCODILES BURST OUT OF THE RIVER (A RING WARNS YOU).', '3 THE STAMPEDE: RUN AHEAD OF A HERD OF ROBOT BUFFALO.', 'BOSS: MEGA HIPPO RISES FROM THE WATERHOLE.', '  WHEN IT OPENS ITS MOUTH WIDE, SHOOT INSIDE.'],
    ['WHY', 'REAL ANIMALS THE KIDS KNOW, A TALL NEW RIDE AND A CHASE.', 'NO DINOSAURS, SO IT FEELS NEW NEXT TO MISSION 8.'],
    ['TRUE FACT', 'HIPPOS CANNOT SWIM OR FLOAT: THEY WALK AND RUN ALONG', 'THE BOTTOM OF THE RIVER.']]],
  ['desert', 'IDEA 3: FOSSIL DESERT', '#f0a870', [
    ['STORY', 'AT A DINOSAUR DIG, ROBOTS CLIMB INSIDE OLD SKELETONS', 'AND WAKE THEM UP. SAND SHARKS SWIM UNDER THE DUNES.'],
    ['AREAS', '1 THE DIG SITE: ON FOOT, BONE RAPTORS, FREE THE FENNEC FOXES.', '2 DUNE SEA: RIDE A FRIENDLY CAMEL OVER THE DUNES.', '  ROBOT SAND SHARKS JUMP OUT OF THE SAND (A RING WARNS YOU).', '3 DUST STORM CANYON: SEE ONLY WHAT THE LIGHTNING SHOWS.', 'BOSS: SPINO-BOT, A GIANT SPINOSAURUS SKELETON IN THE ROCK.', '  ITS SAIL CRACKLES BEFORE EVERY ATTACK.'],
    ['WHY', 'DINOSAURS AND JUMPING SHARKS AGAIN, IN A NEW PLACE.', 'RISK: CLOSEST TO MISSION 8, SO THE LEAST NEW.'],
    ['TRUE FACT', 'SPINOSAURUS WAS A LITTLE LONGER THAN T. REX, AND IT CAUGHT FISH.', '']]]
];
const FW = 960, FH = 540, M = 24, HEAD = 120, TW = 920;
const Wd = M * 3 + FW + TW, Ht = HEAD + (FH + M) * 3 + 60;
const cv = createCanvas(Wd, Ht), g = cv.getContext('2d');
g.imageSmoothingEnabled = false;
g.fillStyle = '#0c1030'; g.fillRect(0, 0, Wd, Ht);
text(g, 'MISSION 11: THREE IDEAS TO PICK FROM', M, 22, '#ffe066', 5);
text(g, 'ONE SCENE OF EACH IDEA, PAINTED BY THE REAL GAME ENGINE. NOTHING IS BUILT YET.', M, 72, '#a8bee4', 2);
text(g, 'ALL THREE KEEP: YELLOW EYES AND A RED ! BEFORE EVERY ATTACK, AN ESCAPE FOR EVERY ATTACK, HEARTS, NO FLASHING.', M, 96, '#8be0a8', 2);
for (let i = 0; i < 3; i++) {
  const [key, title, col, blocks] = IDEAS[i], y = HEAD + i * (FH + M), x = M;
  g.drawImage(await loadImage(path.join(L, key + '.png')), x, y, FW, FH);
  g.strokeStyle = '#3d4a8a'; g.lineWidth = 2; g.strokeRect(x - 1, y - 1, FW + 2, FH + 2);
  const nx = M * 2 + FW; let ny = y + 4;
  text(g, title, nx, ny, col, 3); ny += 40;
  for (const [h, ...ls] of blocks) {
    text(g, h, nx, ny, h.startsWith('TRUE') ? '#ff8ad0' : '#8be0a8', 2); ny += 22;
    for (const l of ls) if (l) { text(g, l, nx + 12, ny, '#ffffff', 2); ny += 20; }
    ny += 10;
  }
}
text(g, 'TRUE FACTS CHECKED AGAINST THE NATURAL HISTORY MUSEUM, BRITANNICA AND NATIONAL GEOGRAPHIC.', M, Ht - 40, '#a8bee4', 2);
fs.writeFileSync(path.join(L, 'concept-sheet.png'), cv.toBuffer('image/png'));
console.log('wrote concept-sheet.png', Wd, Ht);
