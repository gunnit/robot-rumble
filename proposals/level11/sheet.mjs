// Composes proposals/level11/proposal-sheet.png from the five rendered frames (see notes.md for the render commands).
//   node proposals/level11/sheet.mjs        (from the game folder)
// Lettered in the game's own 5x7 pixel font: the glyph table and text() are read from proposals/level5/sheet.mjs.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
const ROOT = process.cwd(), require = createRequire(path.join(ROOT, 'tools/harness/harness.mjs'));
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const src5 = fs.readFileSync(path.join(ROOT, 'proposals/level5/sheet.mjs'), 'utf8');
const { text } = new Function(src5.slice(src5.indexOf('const GLYPHS'), src5.indexOf('const FRAMES')) + '; return { text };')();
const L = path.join(ROOT, 'proposals/level11');
const FRAMES = [
  ['beach', 'AREA 1: TURTLE BEACH', ['ON FOOT AT DAWN. ROBOT CRABS AND ROLLING AMMONITES.', 'FREE THE BABY TURTLES FROM THE OGGLE CAGES.']],
  ['ride', 'AREA 2: RIDE THE LONG-NECK', ['RIDE PADDLES THE PLESIOSAUR ACROSS THE SEA.', 'MOSASAURS LEAP AT A RING. DOWN: PADDLES DIVES UNDER.']],
  ['cave', 'AREA 3: THE SEA CAVE', ['GLOWING CAVE, IRONJAWS LEAP FROM POOL TO POOL.', 'THE TIDE COMES IN: KEEP CLIMBING UP THE LEDGES.']],
  ['boss', 'FINAL AREA: MEGALODON LAGOON', ['BOSS: ROBO-MEGALODON. ITS FIN CIRCLES, THEN IT LEAPS.', 'IT LANDS ON THE ROCKS: SHOOT ITS GLOWING GILLS.']]
];
const FW = 960, FH = 540, M = 24, CAP = 76, HEAD = 96;
const Wd = M * 3 + FW * 2, castH = (270 - 36) * 2, Ht = HEAD + (FH + CAP) * 2 + castH + M * 2 + 40;
const cv = createCanvas(Wd, Ht), g = cv.getContext('2d');
g.imageSmoothingEnabled = false;
g.fillStyle = '#081a2c'; g.fillRect(0, 0, Wd, Ht);
text(g, 'MISSION 11: PREHISTORIC SEAS', M, 22, '#ffe066', 5);
text(g, 'PROPOSAL: MOCK SCREENSHOTS PAINTED BY THE REAL GAME ENGINE. NOTHING IS BUILT YET.', M, 70, '#a8d8ea', 2);
for (let i = 0; i < 4; i++) {
  const [key, title, lines] = FRAMES[i], x = M + (i % 2) * (FW + M), y = HEAD + Math.floor(i / 2) * (FH + CAP);
  g.drawImage(await loadImage(path.join(L, key + '.png')), x, y, FW, FH);
  g.strokeStyle = '#2a6a8a'; g.lineWidth = 2; g.strokeRect(x - 1, y - 1, FW + 2, FH + 2);
  text(g, title, x, y + FH + 8, '#ffe066', 2);
  text(g, lines[0], x, y + FH + 30, '#ffffff', 2); text(g, lines[1], x, y + FH + 50, '#8be0a8', 2);
}
const cast = await loadImage(path.join(L, 'cast.png')), cy = HEAD + (FH + CAP) * 2 + M;
g.drawImage(cast, 0, 36 * 3, 1440, (270 - 36) * 3, M, cy, 960, castH);
g.strokeStyle = '#2a6a8a'; g.strokeRect(M - 1, cy - 1, 962, castH + 2);
const nx = M * 2 + FW;
let ny = cy + 2;
const block = (h, c, ls) => { text(g, h, nx, ny, c, 3); ny += 30; for (const l of ls) { text(g, l, nx, ny, '#ffffff', 2); ny += 20; } ny += 10; };
block('THE STORY', '#ffe066', ['LIGHTNING STRIKES AN OLD OGGLE LAB ON A LOST ISLAND', 'WHERE THE SEA REPTILES OF LONG AGO STILL SWIM. IT WAKES UP,', 'BUILDS ROBOT SEA CREATURES AND CAGES THE REAL ANIMALS.']);
block('WHY IT BEATS MISSION 10', '#8be0a8', ['RIDE A SEA REPTILE THAT CAN DIVE: A NEW WAY TO DODGE.', 'CREATURES LEAP OUT AT YOU (LIKE THE LAVA SHARKS),', 'A RISING TIDE TO CLIMB AWAY FROM, A GIANT SHARK BOSS.']);
block('FAIR FOR 8-10 YEAR OLDS', '#ff8ad0', ['EVERY ROBOT WARNS: YELLOW EYES AND A RED !', 'A RING SHOWS WHERE EVERY LEAP LANDS. HEARTS DROP.', 'NO FLASHING: THE BIG SHARK GLINTS, IT DOES NOT TURN WHITE.']);
text(g, 'CHOICES FOR YOU AND THE KIDS ARE IN THE MESSAGE WITH THIS SHEET.', M, Ht - 40, '#a8d8ea', 2);
fs.writeFileSync(path.join(L, 'proposal-sheet.png'), cv.toBuffer('image/png'));
console.log('wrote proposal-sheet.png', Wd, Ht);
