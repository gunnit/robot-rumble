// paints every sprite of the second cast on one picture (a check of the painting): node tools/m11/sheet-sprites.mjs out.png
import fs from 'node:fs';
import { boot } from '../mission4/runtime.mjs';
const e = boot(1, null), g = e.get;
if (e.errors.length) { console.log(e.errors); process.exit(1); }
if (process.argv[3]) e.run("globalThis.PAGE2 = 1");
e.run(`(() => {
  ctx.fillStyle = '#3a6a8c'; ctx.fillRect(0, 0, W, H);
  const S = M11.spr, put = M11.put;
  const at = (s, x, y) => put(s, x, y, -1);
  at(S.pterodrone(0, 0), 50, 30); at(S.pterodrone(1, 1), 140, 30); at(S.pterodrone(2, 0), 230, 30);
  at(S.trilobot(0, 0), 300, 30); at(S.trilobot(1, 1), 340, 30); at(S.pebble(), 370, 20);
  at(S.jellybot(0, 0), 410, 40); at(S.jellybot(2, 1), 455, 40);
  at(S.helicobot(0, 0), 70, 110); at(S.helicobot(2, 1), 190, 110);
  at(S.belemnobot(0), 290, 100); at(S.inkblob(2), 350, 100); at(S.torpedo(1), 400, 95); at(S.megGear(1), 440, 120);
  if (globalThis.PAGE2) { ctx.fillStyle = "#3a6a8c"; ctx.fillRect(0, 0, W, H); at(S.coilShell(0, 0), 120, 130); at(S.coilShell(2, 1), 330, 130); for (let i = 0; i < 8; i++) at(S.coilArm(i), 40 + i * 14, 240 - i * 3); return; }
  at(S.scorpio(0, 0, 0), 130, 262); at(S.scorpio(1, 1, 1), 350, 262);
})()`);
const { createCanvas } = (await import('node:module')).createRequire(import.meta.url)('../harness/node_modules/@napi-rs/canvas');
const c = e.canvas, s = 2, big = createCanvas(c.width * s, c.height * s), bx = big.getContext('2d');
bx.imageSmoothingEnabled = false; bx.drawImage(c, 0, 0, c.width * s, c.height * s);
fs.writeFileSync(process.argv[2] || 'tools/m11/shots/sprites.png', big.toBuffer('image/png'));
console.log('errors', e.errors);
