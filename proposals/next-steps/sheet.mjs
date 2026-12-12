// Composes a proposal picture sheet in the house style (two columns of 960x540 frames with captions, or text blocks),
// lettered in the game's own 5x7 pixel font (glyphs and text() are read from proposals/level5/sheet.mjs).
//   node proposals/next-steps/sheet.mjs proposals/next-steps/<spec>.json        (from the game folder)
// Spec: { out, title, sub, rows: [ [cell, cell], ... ] } where a cell is
//   { frame: 'path.png', title, lines: [..], crop: [x, y, w, h]? }   a picture with its caption (lines are wrapped)
//   { blocks: [ { h, c, lines: [..] } ] }                             headed text blocks
//   { table: { head: [..], rows: [[..]], widths: [chars..], colors?: [[..]] } }   a small table
//   null                                                              an empty cell
// A row's height is that of its tallest cell. Text that does not fit a line is wrapped, never cut.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
const ROOT = process.cwd(), require = createRequire(path.join(ROOT, 'tools/harness/harness.mjs'));
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const src5 = fs.readFileSync(path.join(ROOT, 'proposals/level5/sheet.mjs'), 'utf8');
const { text } = new Function(src5.slice(src5.indexOf('const GLYPHS'), src5.indexOf('const FRAMES')) + '; return { text };')();
const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const FW = 960, FH = 540, M = 24, HEAD = 96, YEL = '#ffe066', WHT = '#ffffff', GRN = '#8be0a8', DIM = '#a8b4d8';
const wrap = (s, chars) => { const out = []; let line = ''; for (const w of String(s).split(' ')) { if ((line + ' ' + w).trim().length > chars) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); } if (line) out.push(line); return out; };
const CH = Math.floor(FW / 12);   // characters per line at scale 2
function cellHeight(c) {
  if (!c) return 0;
  if (c.frame) return FH + 10 + 22 + c.lines.flatMap(l => wrap(l, CH)).length * 20 + 14;
  if (c.blocks) return c.blocks.reduce((h, b) => h + 30 + b.lines.flatMap(l => wrap(l, CH)).length * 20 + 12, 6);
  if (c.table) return 26 + c.table.rows.length * 22 + 12 + (c.table.note ? wrap(c.table.note, CH).length * 20 + 8 : 0) + (c.table.title ? 34 : 0);
  return 0;
}
const heights = spec.rows.map(r => Math.max(...r.map(cellHeight)));
const Wd = M * 3 + FW * 2, Ht = HEAD + heights.reduce((a, b) => a + b + M, 0) + 8;
const cv = createCanvas(Wd, Ht), g = cv.getContext('2d');
g.imageSmoothingEnabled = false;
g.fillStyle = spec.bg || '#0b0d1c'; g.fillRect(0, 0, Wd, Ht);
text(g, spec.title, M, 22, YEL, 5);
if (spec.sub) text(g, spec.sub, M, 70, DIM, 2);
let y = HEAD;
for (let r = 0; r < spec.rows.length; r++) {
  for (let k = 0; k < spec.rows[r].length; k++) {
    const c = spec.rows[r][k], x = M + k * (FW + M);
    if (!c) continue;
    if (c.frame) {
      const img = await loadImage(path.join(ROOT, c.frame));
      if (c.crop) g.drawImage(img, c.crop[0], c.crop[1], c.crop[2], c.crop[3], x, y, FW, FH); else g.drawImage(img, x, y, FW, FH);
      g.strokeStyle = c.border || '#3d4a8a'; g.lineWidth = 2; g.strokeRect(x - 1, y - 1, FW + 2, FH + 2);
      if (c.tag) { const w = c.tag.length * 12 + 14; g.fillStyle = c.tagColor || '#b03a2e'; g.fillRect(x + 8, y + FH - 32, w, 24); text(g, c.tag, x + 15, y + FH - 27, WHT, 2); }   // bottom left: the HUD is at the top
      let ty = y + FH + 10; text(g, c.title, x, ty, YEL, 2); ty += 22;
      c.lines.forEach((l, i) => { for (const w of wrap(l, CH)) { text(g, w, x, ty, i ? GRN : WHT, 2); ty += 20; } });
    } else if (c.blocks) {
      let ty = y + 6;
      for (const b of c.blocks) { text(g, b.h, x, ty, b.c || YEL, 3); ty += 30; for (const l of b.lines) for (const w of wrap(l, CH)) { text(g, w, x, ty, WHT, 2); ty += 20; } ty += 12; }
    } else if (c.table) {
      let ty = y + 6; const t = c.table;
      if (t.title) { text(g, t.title, x, ty, t.titleColor || YEL, 3); ty += 34; }
      let tx = x; t.head.forEach((h, i) => { text(g, h, tx, ty, DIM, 2); tx += t.widths[i] * 12; }); ty += 20;
      g.fillStyle = '#3d4a8a'; g.fillRect(x, ty, FW, 2); ty += 6;
      t.rows.forEach((row, ri) => { tx = x; row.forEach((v, i) => { text(g, String(v), tx, ty, (t.colors && t.colors[ri] && t.colors[ri][i]) || WHT, 2); tx += t.widths[i] * 12; }); ty += 22; });
      if (t.note) { ty += 6; for (const w of wrap(t.note, CH)) { text(g, w, x, ty, GRN, 2); ty += 20; } }
    }
  }
  y += heights[r] + M;
}
const out = path.join(path.dirname(process.argv[2]), spec.out);
fs.writeFileSync(out, cv.toBuffer('image/png'));
console.log(out + ' ' + Wd + 'x' + Ht);
