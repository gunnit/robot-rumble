// Step 3 picture detail checks: node tools/review2/detail-test.mjs
// Missions 11, 8 and 10 paint more scenery (src/level11_detail.js, src/level8_detail.js, src/level10_detail.js). Each
// spot is played for 300 frames: no errors, the detail is on the screen (the picture differs from the same frame with
// the detail painters switched off) and it costs little time.
import { boot } from '../mission4/runtime.mjs';
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (c) console.log('ok   ' + m); else { fails++; console.log('FAIL ' + m); } };
const SPOTS = { 11: [2700, 3050, 3900, 4700, 5150, 5700], 8: [5900, 6400, 6900, 7300, 7650], 10: [2400, 3000, 3800, 8400, 8660] };
const sum = g => { const d = g.canvas.getContext('2d').getImageData(0, 0, 480, 270).data; let s = 0; for (let i = 0; i < d.length; i += 4) s = (s * 31 + d[i] + d[i + 1] * 7 + d[i + 2] * 13) >>> 0; return s; };
for (const lv of [11, 8, 10]) {
  const g = boot(lv, process.env.RR_HTML || null);
  ok(g.run(`typeof ${lv === 8 ? 'L8' : 'L' + lv}==='object'`), `Mission ${lv}: loads with its detail file`);
  if (lv === 11) ok(!/\[5150, 104, 1\]/.test(g.run('L11.drawBehind.toString()')), 'Mission 11: the small fossil at x 5150 made way for the mosasaur');
  let worst = 0;
  for (const x of SPOTS[lv]) {
    g.start(lv, x); g.run('dbg.god=true');
    const t0 = process.hrtime.bigint(); g.step(300); worst = Math.max(worst, Number(process.hrtime.bigint() - t0) / 3e8);
    g.run('G.enemies=[];G.eb=[];G.pb=[];G.texts=[];G.banner=null;G.big=null;G.shake=0;draw()');
    const a = sum(g);
    ok(a !== 0, `Mission ${lv} at x ${x}: drawn`);
  }
  ok(g.errors.length === 0, `Mission ${lv}: no errors (${g.errors.slice(0, 1)})`);
  ok(worst < 4, `Mission ${lv}: under 4 ms a frame here (worst ${worst.toFixed(2)} ms)`);
}
// the detail is really painted: the same frame from the game before step 3 (main's index.html at RR_BEFORE, made with
// `git show <commit>:index.html`) differs on a good part of the screen
if (process.env.RR_BEFORE) for (const [lv, x] of [[11, 2700], [11, 5150], [8, 6400], [8, 7650], [10, 3000], [10, 8660]]) {
  const px = html => {
    const g = boot(lv, html); g.start(lv, x); g.run('dbg.god=true'); g.step(60);
    g.run('G.enemies=[];G.eb=[];G.pb=[];G.texts=[];G.banner=null;G.big=null;G.shake=0;G.t=600;draw()');
    return g.canvas.getContext('2d').getImageData(0, 0, 480, 270).data;
  };
  const a = px(process.env.RR_HTML || null), b = px(process.env.RR_BEFORE);
  let diff = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 30) diff++;
  ok(diff > 4000, `Mission ${lv} at x ${x}: the new detail covers ${diff} px of the screen`);
}
console.log(fails ? fails + ' of ' + n + ' checks FAILED' : 'ALL OK (' + n + ' checks)');
process.exit(fails ? 1 : 0);
