// How much there is to look at, measured: node tools/review2/detail.mjs > tools/review2/work/detail.md
// For every mission, at the sample spots of tools/review2/frames.mjs (300 px into each area, each area's middle, each
// lock), the scene is drawn with the robots taken out and the hero standing still, and four things are measured on
// the picture below the HUD (y 40..269):
//   colours   distinct colours (5 bits a channel)
//   edges     % of neighbouring pixel pairs that differ clearly: how much drawing there is
//   flat      % of 8x8 blocks that are one flat colour (within 8/255): how much of the picture is empty
//   motion    % of pixels that change within 20 frames: clouds, water, lights, animals (how alive the scene is)
// Medians per mission, then the three emptiest spots of each mission. A measure, not a verdict: look at the frames.
import fs from 'node:fs';
import { boot } from '../mission4/runtime.mjs';
const LEVELS = JSON.parse(fs.readFileSync('tools/review2/work/sims/_levels.json', 'utf8'));
const W = 480, H = 270, Y0 = 40;
const med = a => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
function grab(e) { e.get('draw')(); return e.canvas.getContext('2d').getImageData(0, 0, W, H).data; }
function measure(d) {
  const cols = new Set(); let edges = 0, pairs = 0, flat = 0, blocks = 0;
  for (let y = Y0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4; cols.add((d[i] >> 3) << 10 | (d[i + 1] >> 3) << 5 | (d[i + 2] >> 3));
    if (x + 1 < W) { const j = i + 4; pairs++; if (Math.abs(d[i] - d[j]) + Math.abs(d[i + 1] - d[j + 1]) + Math.abs(d[i + 2] - d[j + 2]) > 24) edges++; }
    if (y + 1 < H) { const j = i + W * 4; pairs++; if (Math.abs(d[i] - d[j]) + Math.abs(d[i + 1] - d[j + 1]) + Math.abs(d[i + 2] - d[j + 2]) > 24) edges++; }
  }
  for (let by = Y0; by + 8 <= H; by += 8) for (let bx = 0; bx + 8 <= W; bx += 8) {
    let lo = [255, 255, 255], hi = [0, 0, 0];
    for (let y = by; y < by + 8; y++) for (let x = bx; x < bx + 8; x++) { const i = (y * W + x) * 4; for (let c = 0; c < 3; c++) { if (d[i + c] < lo[c]) lo[c] = d[i + c]; if (d[i + c] > hi[c]) hi[c] = d[i + c]; } }
    blocks++; if (hi[0] - lo[0] <= 8 && hi[1] - lo[1] <= 8 && hi[2] - lo[2] <= 8) flat++;
  }
  return { colours: cols.size, edges: +(100 * edges / pairs).toFixed(1), flat: +(100 * flat / blocks).toFixed(1) };
}
const rows = [], spots = [];
for (let n = 1; n <= LEVELS.length; n++) {
  const L = LEVELS[n - 1], xs = new Set();
  L.sections.forEach((s, k) => { const end = k + 1 < L.sections.length ? L.sections[k + 1].x : L.end; xs.add(Math.round(s.x + 300)); xs.add(Math.round((s.x + end) / 2)); });
  for (const l of L.locks) xs.add(Math.round(l.at + 240));
  const e = boot(1, null), G = e.get('G'), per = [];
  for (const x of [...xs].filter(x => x < L.end - 100).sort((a, b) => a - b)) {
    try {
      e.get('devStart')({ level: n, x, god: true });
      for (let i = 0; i < 230; i++) { G.enemies = []; G.eb = []; for (const l of G.locks) l.done = true; e.step(1); }
      const a = grab(e).slice(); for (let i = 0; i < 20; i++) { G.enemies = []; G.eb = []; e.step(1); }
      const b = grab(e); let ch = 0;
      for (let y = Y0; y < H; y++) for (let xx = 0; xx < W; xx++) { const i = (y * W + xx) * 4; if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 24) ch++; }
      const m = { n, x, area: L.sections.reduce((k, s, j) => x >= s.x ? j : k, 0) + 1, ...measure(b), motion: +(100 * ch / (W * (H - Y0))).toFixed(1) };
      per.push(m); spots.push(m);
    } catch (err) { console.error('mission ' + n + ' x ' + x + ': ' + err.message); }
  }
  rows.push({ n, title: L.title, spots: per.length, colours: med(per.map(p => p.colours)), edges: med(per.map(p => p.edges)), flat: med(per.map(p => p.flat)), motion: med(per.map(p => p.motion)),
    areas: L.sections.map((s, k) => { const q = per.filter(p => p.area === k + 1); return q.length ? `${k + 1}: ${med(q.map(p => p.edges)).toFixed(1)}/${med(q.map(p => p.flat)).toFixed(0)}` : `${k + 1}: -`; }).join('  ') });
}
console.log('# Picture detail, measured (robots removed, hero idle; picture below the HUD)\n');
console.log('| Mission | spots | colours | edges % | flat blocks % | motion % | per area: edges/flat |', '\n|---|---|---|---|---|---|---|');
for (const r of rows) console.log(`| ${r.n} ${r.title} | ${r.spots} | ${r.colours} | ${r.edges.toFixed(1)} | ${r.flat.toFixed(1)} | ${r.motion.toFixed(1)} | ${r.areas} |`);
console.log('\nedges = how much drawing; flat = how much empty single-colour picture; motion = how alive (clouds, water, lights). Higher edges and motion, lower flat = more to look at.\n');
console.log('## The emptiest spots of each mission (highest flat %, then lowest edges %)\n');
for (let n = 1; n <= LEVELS.length; n++) { const q = spots.filter(s => s.n === n).sort((a, b) => b.flat - a.flat || a.edges - b.edges).slice(0, 3);
  console.log(`- Mission ${n}: ` + q.map(s => `x ${s.x} (area ${s.area}: flat ${s.flat} %, edges ${s.edges} %, motion ${s.motion} %)`).join('; ')); }
fs.writeFileSync('tools/review2/work/detail.json', JSON.stringify({ rows, spots }));
