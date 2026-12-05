// The difficulty of Mission 10 over many bot runs: node tools/m10/ensemble.mjs [seeds=6] [jobs=4] [extra sim args]
// Both heroes, seeds 1..N, each a whole run of the never-dodging harness bot, started 0 to 41 frames late by its seed
// (tools/m8/jitter.js: without that every seed plays the same run here, nothing random reaches the bot early on). Prints one line per run (hits per area,
// deaths, continues, seconds) and the medians. RR_GAME defaults to this checkout.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const N = +(process.argv[2] || 6), JOBS = +(process.argv[3] || 4), more = process.argv.slice(4);
const jobs = [];
for (let h = 0; h < 2; h++) for (let s = 1; s <= N; s++) jobs.push({ h, s });
const out = [];
const run = j => new Promise(res => {
  const c = spawn('node', ['tools/harness/harness.mjs', 'sim', '--level', '10', '--hero', String(j.h), '--seed', String(j.s), '--frames', '20000', '--extra', 'tools/m8/jitter.js', ...more], { cwd: root, env: { ...process.env, RR_GAME: process.env.RR_GAME || root } });
  let s = ''; c.stdout.on('data', d => s += d); c.stderr.on('data', d => s += d);
  c.on('close', () => { try { j.d = JSON.parse(s.slice(s.indexOf('{'))); } catch (e) { j.d = { errors: [String(s).slice(0, 300)], hitsBySection: [], completed: false }; } out.push(j); res(); });
});
let i = 0;
await Promise.all(Array.from({ length: JOBS }, async () => { while (i < jobs.length) await run(jobs[i++]); }));
out.sort((a, b) => a.h - b.h || a.s - b.s);
const med = a => { a = [...a].sort((x, y) => x - y); return a.length ? a[Math.floor((a.length - 1) / 2)] : NaN; };
let bad = 0;
for (const j of out) {
  const d = j.d, hits = (d.hitsBySection || []), tot = hits.reduce((a, b) => a + b, 0);
  if (!d.completed || (d.errors || []).length || (d.warnings || []).length) bad++;
  console.log(`hero ${j.h} seed ${String(j.s).padStart(2)}: ${d.completed ? 'won ' : 'LOST'} ${String(d.seconds).padStart(6)} s  hits ${String(tot).padStart(2)} [${hits.join(',')}]  deaths ${d.deaths} cont ${d.continues}  score ${d.score}  freed ${d.freed}` + ((d.errors || []).length ? '  ERRORS ' + JSON.stringify(d.errors).slice(0, 200) : '') + ((d.warnings || []).length ? '  WARN ' + JSON.stringify(d.warnings).slice(0, 200) : ''));
}
const ok = out.filter(j => j.d.completed);
const col = k => med(ok.map(j => (j.d.hitsBySection || [])[k] || 0));
console.log(`median of ${ok.length} won runs: ${med(ok.map(j => j.d.seconds))} s, hits ${med(ok.map(j => j.d.hitsBySection.reduce((a, b) => a + b, 0)))} [${[0, 1, 2, 3].map(col).join(',')}], deaths ${med(ok.map(j => j.d.deaths))}, runs with a continue ${ok.filter(j => j.d.continues > 0).length}`);
console.log(bad ? bad + ' run(s) lost, with errors or with warnings' : 'every run won, no errors, no warnings');
process.exit(bad ? 1 : 0);
