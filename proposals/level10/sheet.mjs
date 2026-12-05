// Composes proposals/level10/proposal-sheet.png from the five rendered frames (see notes.md for the render commands).
//   node proposals/level10/sheet.mjs        (from the game folder)
// Lettered in the game's own 5x7 pixel font: the glyph table and text() are read from proposals/level5/sheet.mjs.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
const ROOT = process.cwd(), require = createRequire(path.join(ROOT, 'tools/harness/harness.mjs'));
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const src5 = fs.readFileSync(path.join(ROOT, 'proposals/level5/sheet.mjs'), 'utf8');
const { text } = new Function(src5.slice(src5.indexOf('const GLYPHS'), src5.indexOf('const FRAMES')) + '; return { text };')();
const L = path.join(ROOT, 'proposals/level10');
const FRAMES = [
  ['village', 'AREA 1: SNOWFALL VILLAGE', ['TOY ROBOTS HAVE WRAPPED UP THE VILLAGE PETS. FREE THEM!', 'NEW: SLIPPERY ICE, AND SNOWBALLS YOU CAN SHOOT DOWN.']],
  ['sled', 'AREA 2: THE SLED RUN', ['RACE DOWNHILL ON A SLED WITH AN AVALANCHE BEHIND YOU.', 'NEW: JUMP THE RAMPS, DUCK THE LOGS, NEVER STOP.']],
  ['toyroom', 'AREA 3: THE SHRINKING ROOM', ['A SHRINK RAY MAKES YOU TOY-SIZED IN A GIANT PLAYROOM.', 'NEW: RIDE THE TOY TRAIN, GLIDE ON A PAPER PLANE.']],
  ['boss', 'FINAL AREA: THE MUSIC BOX HALL', ['BOSS: THE JACK-IN-THE-BOX KING. SHOOT HIS CRANK TO JAM HIM.', 'A RING SHOWS WHERE EACH TIN DRUMMER HE THROWS WILL LAND.']]
];
const FW = 960, FH = 540, M = 24, CAP = 76, HEAD = 96;
const Wd = M * 3 + FW * 2, castH = (270 - 36) * 2, Ht = HEAD + (FH + CAP) * 2 + castH + M * 2;
const cv = createCanvas(Wd, Ht), g = cv.getContext('2d');
g.imageSmoothingEnabled = false;
g.fillStyle = '#0c1030'; g.fillRect(0, 0, Wd, Ht);
text(g, 'MISSION 10: WINTER TOY WORKS', M, 22, '#ffe066', 5);
text(g, 'PROPOSAL: MOCK SCREENSHOTS PAINTED BY THE REAL GAME ENGINE. NOTHING IS BUILT YET.', M, 70, '#a8bee4', 2);
for (let i = 0; i < 4; i++) {
  const [key, title, lines] = FRAMES[i], x = M + (i % 2) * (FW + M), y = HEAD + Math.floor(i / 2) * (FH + CAP);
  g.drawImage(await loadImage(path.join(L, key + '.png')), x, y, FW, FH);
  g.strokeStyle = '#3d4a8a'; g.lineWidth = 2; g.strokeRect(x - 1, y - 1, FW + 2, FH + 2);
  text(g, title, x, y + FH + 8, '#ffe066', 2);
  text(g, lines[0], x, y + FH + 30, '#ffffff', 2); text(g, lines[1], x, y + FH + 50, '#8be0a8', 2);
}
const cast = await loadImage(path.join(L, 'cast.png')), cy = HEAD + (FH + CAP) * 2 + M;
g.drawImage(cast, 0, 36 * 3, 1440, (270 - 36) * 3, M, cy, 960, castH);
g.strokeStyle = '#3d4a8a'; g.strokeRect(M - 1, cy - 1, 962, castH + 2);
const nx = M * 2 + FW;
let ny = cy + 6;
const block = (h, c, ls) => { text(g, h, nx, ny, c, 3); ny += 32; for (const l of ls) { text(g, l, nx, ny, '#ffffff', 2); ny += 20; } ny += 14; };
block('THE STORY', '#ffe066', ['THE MASTER SWITCH PUT EVERY OGGLE ROBOT TO SLEEP,', 'EXCEPT ONE FORGOTTEN TOY FACTORY IN THE SNOWY NORTH.', 'ITS TOYS ARE WRAPPING UP THE VILLAGE PETS AS PRESENTS!']);
block('WHY IT BEATS MISSIONS 8 AND 9', '#8be0a8', ['TWO NEW RIDES (SLED, TOY TRAIN) AND A PAPER-PLANE GLIDE.', 'A CHASE WHERE YOU ARE THE ONE RUNNING: THE AVALANCHE.', 'A GIANT WORLD: YOU SHRINK TO THE SIZE OF A TOY.', 'A REAL TWO-PHASE BOSS FIGHT WITH A TIMING TRICK.']);
block('FAIR FOR 8-10 YEAR OLDS', '#ff8ad0', ['EVERY ROBOT WARNS: YELLOW EYES AND A RED !', 'EVERY ATTACK HAS AN ESCAPE. HEARTS DROP ON THE WAY.', 'NO FLASHING: BIG ROBOTS GLINT, THEY DO NOT TURN WHITE.']);
fs.writeFileSync(path.join(L, 'proposal-sheet.png'), cv.toBuffer('image/png'));
console.log('wrote proposal-sheet.png', Wd, Ht);
