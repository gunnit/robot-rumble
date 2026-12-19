// Graphics audit: 8 screenshots spread over each mission, plus a contact sheet per mission
import { boot } from '../mission4/runtime.mjs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { createCanvas, loadImage } = require('../harness/node_modules/@napi-rs/canvas');
const fs = require('fs');
const O = 'tools/review3/shots/';
for (const lv of process.argv.slice(2).map(Number)) {
  const g = boot(lv, null);
  const end = g.run(`LEVELS[${lv - 1}].end || 8000`);
  const files = [];
  for (let k = 0; k < 8; k++) {
    const x = Math.round(150 + (end - 400) * k / 7);
    try { g.start(lv, x, k % 2, true); g.run('dbg.god=true'); g.step(70); g.run('G.texts=[];G.banner=null;G.big=null'); } catch (e) { console.log(lv, x, 'err', e.message); }
    const f = O + `m${lv}-${k}.png`; g.shot(f); files.push(f);
  }
  const c = createCanvas(480 * 4, 270 * 2), x = c.getContext('2d');
  for (let k = 0; k < 8; k++) x.drawImage(await loadImage(files[k]), (k % 4) * 480, Math.floor(k / 4) * 270);
  fs.writeFileSync(O + `sheet-m${lv}.png`, c.toBuffer('image/png'));
  console.log(lv, 'end', end, 'errors', g.errors.slice(0, 2));
}
