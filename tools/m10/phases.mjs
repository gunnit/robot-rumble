// Mission 10 from every start phase of the harness bot: node tools/m10/phases.mjs [jobs=4] [seeds=1,2,3,4] [game folder]
// The bot hops every 42 frames, so how a run goes is decided by how many frames late it starts (0 to 41), and by the
// seed as soon as a toy robot lives long enough to wait by chance (a Tick-Tock after its lunge, a Flurry after its
// throw). A plain run (phase 0) meets no such robot before the last walk; most other phases do, in the village.
// ensemble.mjs draws one phase per seed and meets only some of the pairs; this plays every phase with every seed
// named (hero 0), so one unlucky pair cannot hide. 42 runs take two minutes on four cores: the default four seeds
// take eight.
// A third argument plays another checkout (a worktree of main, say) with this checkout's harness:
//   git worktree add /tmp/rr-main origin/main && node tools/m10/phases.mjs 4 1,2,3,4 /tmp/rr-main
// Prints one line per run and the summary. The wait files go to tools/m10/scratch/ph/ (not tracked).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const JOBS = +(process.argv[2] || 4), SEEDS = String(process.argv[3] || '1,2,3,4').split(',').map(Number);
const game = process.argv[4] ? path.resolve(process.argv[4]) : (process.env.RR_GAME || root);
const dir = path.join(root, 'tools/m10/scratch/ph');
fs.mkdirSync(dir, { recursive: true });
const jobs = [];
for (let w = 0; w < 42; w++) {
  fs.writeFileSync(path.join(dir, `w${w}.js`), `{ const upd = updatePlay; let wait = ${w}; updatePlay = function () { if (wait > 0) { wait--; return; } upd(); }; }\n`);
  for (const seed of SEEDS) jobs.push({ w, seed });
}
const run = j => new Promise(res => {
  const c = spawn('node', ['tools/harness/harness.mjs', 'sim', '--level', '10', '--hero', '0', '--seed', String(j.seed), '--frames', '20000', '--extra', path.join(dir, `w${j.w}.js`)], { cwd: root, env: { ...process.env, RR_GAME: game } });
  let s = ''; c.stdout.on('data', d => s += d); c.stderr.on('data', d => s += d);
  c.on('close', () => { try { j.d = JSON.parse(s.slice(s.indexOf('{'))); } catch (e) { j.d = { errors: [String(s).slice(0, 300)], hitsBySection: [], completed: false }; } res(); });
});
let i = 0;
await Promise.all(Array.from({ length: JOBS }, async () => { while (i < jobs.length) await run(jobs[i++]); }));
const med = a => { a = [...a].sort((x, y) => x - y); const n = a.length; return n ? (n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2) : NaN; };
const sum = a => a.reduce((x, y) => x + y, 0);
let bad = 0;
for (const j of jobs) {
  const d = j.d, hits = d.hitsBySection || [];
  if (!d.completed || (d.errors || []).length || (d.warnings || []).length) bad++;
  console.log(`phase ${String(j.w).padStart(2)} seed ${j.seed}: ${d.completed ? 'won ' : 'LOST'} ${String(d.seconds).padStart(6)} s  hits ${String(sum(hits)).padStart(2)} [${hits.join(',')}]  lives lost ${d.deaths}  continues ${d.continues}` + ((d.errors || []).length ? '  ERRORS ' + JSON.stringify(d.errors).slice(0, 200) : '') + ((d.warnings || []).length ? '  WARN ' + JSON.stringify(d.warnings).slice(0, 200) : ''));
}
const ok = jobs.filter(j => j.d.completed), t = ok.map(j => j.d.seconds), h = ok.map(j => sum(j.d.hitsBySection)), dl = ok.map(j => j.d.deaths);
console.log(`${ok.length} of ${jobs.length} won: time median ${+med(t).toFixed(1)} s (${Math.min(...t)} to ${Math.max(...t)}), hits median ${med(h)} (${Math.min(...h)} to ${Math.max(...h)}), by area [${[0, 1, 2, 3].map(k => med(ok.map(j => j.d.hitsBySection[k] || 0))).join(', ')}], ` +
  `lives lost none/one/two/three: ${[0, 1, 2].map(k => dl.filter(x => x === k).length).join('/')}/${dl.filter(x => x >= 3).length}, with a continue ${ok.filter(j => j.d.continues > 0).length}`);
console.log(bad ? bad + ' run(s) lost, with errors or with warnings' : 'every run won, no errors, no warnings');
process.exit(bad ? 1 : 0);
