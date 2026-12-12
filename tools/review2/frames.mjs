// Renders real frames along every mission and composes contact sheets (8 frames each) for the review.
//   node tools/review2/frames.mjs [jobs=6]      -> tools/review2/work/shots/l<N>-<x>.png and sheet-l<N>-<k>.png
// Frames: 300 px into each area, the middle of each area, and each boss lock (hero invulnerable, 150 frames in).
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../..');
process.env.RR_GAME ||= root;
const require = createRequire(path.join(root, 'tools/harness/harness.mjs'));
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const JOBS = +(process.argv[2] || 6), out = path.join(root, 'tools/review2/work/shots');
fs.mkdirSync(out, { recursive: true });
const LEVELS = JSON.parse(fs.readFileSync(path.join(root, 'tools/review2/work/sims/_levels.json'), 'utf8'));
const jobs = [], sheets = {};
LEVELS.forEach((L, i) => {
  const n = i + 1, xs = new Set();
  L.sections.forEach((s, k) => { const end = k + 1 < L.sections.length ? L.sections[k + 1].x : L.end; xs.add(Math.round(s.x + 300)); xs.add(Math.round((s.x + end) / 2)); });
  for (const l of L.locks) xs.add(Math.round(l.at + 240));
  sheets[n] = [...xs].filter(x => x < L.end - 100).sort((a, b) => a - b);
  for (const x of sheets[n]) jobs.push({ n, x, file: path.join(out, `l${n}-${x}.png`) });
});
const run = j => new Promise(res => { const p = spawn(process.execPath, [path.join(root, 'tools/harness/harness.mjs'), 'render', '--level', j.n, '--x', j.x, '--frames', '150', '--god', '--scale', '1', '--out', j.file], { stdio: 'ignore', env: process.env }); p.on('exit', res); });
let k = 0; await Promise.all(Array.from({ length: JOBS }, async () => { while (k < jobs.length) await run(jobs[k++]); }));
for (const [n, xs] of Object.entries(sheets)) {
  for (let s = 0; s * 8 < xs.length; s++) {
    const part = xs.slice(s * 8, s * 8 + 8), cols = 2, w = 480, h = 270, rows = Math.ceil(part.length / cols);
    const c = createCanvas(cols * w, rows * (h + 14)), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < part.length; i++) {
      const f = path.join(out, `l${n}-${part[i]}.png`);
      try { g.drawImage(await loadImage(f), (i % cols) * w, Math.floor(i / cols) * (h + 14) + 14); } catch (e) {}
      g.fillStyle = '#ff0'; g.font = '12px sans-serif'; g.fillText(`mission ${n}  x ${part[i]}`, (i % cols) * w + 4, Math.floor(i / cols) * (h + 14) + 11);
    }
    fs.writeFileSync(path.join(out, `sheet-l${n}-${s + 1}.png`), c.toBuffer('image/png'));
  }
}
console.log(jobs.length + ' frames, sheets: ' + Object.entries(sheets).map(([n, xs]) => `l${n}:${Math.ceil(xs.length / 8)}`).join(' '));
