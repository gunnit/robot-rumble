// How hard is every mission on every level? node tools/difficulty/measure.mjs [seeds] [missions, e.g. 1,2,9] [levels]
// The harness bot (it never dodges) plays each mission; a table of average hits, hits a minute, falls and seconds.
// Missions 6 and 7 play the same for every seed, so they run once. Mission 4 needs tools/m4polish/sim-nododge.mjs.
import { execFile } from 'node:child_process';
import os from 'node:os';
const seeds = +(process.argv[2] || 4), missions = (process.argv[3] || '1,2,3,5,6,7,8,9,10,11,12').split(',').map(Number);
const levels = (process.argv[4] || 'today,explorer,hero,legend').split(',');
const jobs = [], res = {};
for (const m of missions) for (const l of levels) for (let s = 1; s <= (m === 6 || m === 7 ? 1 : seeds); s++) jobs.push([m, l, s]);
const run = ([m, l, s]) => new Promise(done => {
  const a = ['tools/harness/harness.mjs', 'sim', '--level', m, '--seed', s, ...(l === 'today' ? [] : ['--diff', l])].map(String);
  execFile('node', a, { env: { ...process.env, RR_GAME: process.env.RR_GAME || process.cwd() }, maxBuffer: 1e7 }, (err, out) => {
    try { (res[m + l] ||= []).push(JSON.parse(out)); } catch (e) { console.log('BROKEN', m, l, s, String(err || e).slice(0, 200)); }
    done();
  });
});
await Promise.all(Array.from({ length: Math.min(4, os.cpus().length) }, async () => { while (jobs.length) await run(jobs.shift()); }));
const avg = (v, f) => v.reduce((a, x) => a + f(x), 0) / v.length;
console.log('mission level      hits  /min  falls  game-overs  sec   not finished / errors');
for (const m of missions) for (const l of levels) {
  const v = res[m + l]; if (!v) continue;
  const h = x => x.hitsBySection.reduce((a, b) => a + b, 0);
  const bad = v.filter(x => !x.completed).length, err = v.flatMap(x => x.errors.map(e => e.message + ' ' + e.at));
  console.log(String(m).padStart(4), '  ', l.padEnd(9), avg(v, h).toFixed(1).padStart(5), avg(v, x => h(x) / x.seconds * 60).toFixed(1).padStart(5), avg(v, x => x.deaths).toFixed(1).padStart(6), avg(v, x => x.continues).toFixed(1).padStart(8), avg(v, x => x.seconds).toFixed(0).padStart(8), bad ? '  NOT FINISHED ' + bad : '', err.length ? '  ' + [...new Set(err)].join('; ').slice(0, 160) : '');
}
