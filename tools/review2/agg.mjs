// Adds up the sweep (tools/review2/sweep.sh): node tools/review2/agg.mjs [dir=tools/review2/work/sims] > pack.md
// One table for all missions, then per mission: areas, locks, robots beaten, where and by what the bot was hit,
// the quietest stretch, the boss fight. Medians over the jittered seeds; ranges in brackets.
import fs from 'node:fs';
import path from 'node:path';
const dir = process.argv[2] || 'tools/review2/work/sims';
const med = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : +((s[m - 1] + s[m]) / 2).toFixed(1); };
const rng = a => a.length ? `${med(a)} (${Math.min(...a)}-${Math.max(...a)})` : '-';
const mean = a => a.length ? +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : 0;
const runs = {};
for (const f of fs.readdirSync(dir).filter(f => /^l\d+-.*\.json$/.test(f))) {
  let j; try { j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { (runs.bad ||= []).push(f); continue; }
  const [, L, kind, seed] = f.match(/^l(\d+)-([a-z]+)-s(\d+)\.json$/);
  const w = (j.warnings || []).map(x => String(x.message || x)).filter(x => x.includes('RV2'));
  const rv = w.length ? JSON.parse(w[w.length - 1].slice(w[w.length - 1].indexOf('RV2') + 3)) : null;
  ((runs[L] ||= {})[kind] ||= []).push({ seed: +seed, j, rv, hits: j.hitsBySection || j.hits || [] });
}
let LEVELS = []; try { LEVELS = JSON.parse(fs.readFileSync(path.join(dir, '_levels.json'), 'utf8')); } catch (e) {}
const out = [];
out.push('| Mission | runs | won | time s | hits | deaths | continues | boss s | boss hp | freed | quiet s (max) | errors |', '|---|---|---|---|---|---|---|---|---|---|---|---|');
const order = Object.keys(runs).filter(k => k !== 'bad').map(Number).sort((a, b) => a - b);
const detail = [];
for (const L of order) for (const kind of Object.keys(runs[L]).sort()) {
  if (kind === 'plain') continue;
  const R = runs[L][kind], won = R.filter(r => r.j.completed);
  const tot = r => r.hits.reduce((a, b) => a + b, 0);
  const errs = R.reduce((n, r) => n + (r.j.errors || []).length, 0);
  const name = (LEVELS[L - 1] ? LEVELS[L - 1].title : '') + (kind === 'jit' ? '' : ' [' + kind + ']');
  const boss = won.map(r => r.rv && r.rv.boss && r.rv.boss.secs).filter(v => v != null);
  const hp = won.map(r => r.rv && r.rv.boss && r.rv.boss.hp).filter(Boolean)[0] || '-';
  out.push(`| ${L} ${name} | ${R.length} | ${won.length} | ${rng(R.map(r => r.j.seconds))} | ${rng(R.map(tot))} | ${rng(R.map(r => r.j.deaths))} | ${rng(R.map(r => r.j.continues))} | ${rng(boss)} | ${hp} | ${rng(R.map(r => r.j.freed != null ? r.j.freed : (r.rv ? r.rv.freed : 0)))}/${R[0].rv ? R[0].rv.pows : '?'} | ${rng(R.map(r => r.rv ? r.rv.quiet.secs : 0))} | ${errs} |`);
  // detail
  const d = [`\n### Mission ${L} ${name} (${R.length} runs)`];
  const nsec = Math.max(...R.map(r => r.hits.length));
  const secNames = LEVELS[L - 1] ? LEVELS[L - 1].sections : [];
  d.push('', '| Area | starts at x | bot enters (s) | time in area (s) | hits (mean, max) |', '|---|---|---|---|---|');
  for (let s = 0; s < nsec; s++) {
    const ent = won.map(r => r.rv && r.rv.sec.find(e => e[0] === s)).filter(Boolean).map(e => e[1]);
    const dur = won.map(r => { if (!r.rv) return null; const a = r.rv.sec.find(e => e[0] === s), b = r.rv.sec.find(e => e[0] === s + 1); return a ? +(((b ? b[1] : r.rv.t) - a[1]).toFixed(1)) : null; }).filter(v => v != null);
    const h = R.map(r => r.hits[s] || 0);
    d.push(`| ${s + 1} ${secNames[s] ? secNames[s].name : ''} | ${secNames[s] ? secNames[s].x : ''} | ${med(ent) ?? '-'} | ${rng(dur)} | ${mean(h)}, ${Math.max(...h)} |`);
  }
  const locks = {};
  for (const r of R) if (r.rv) for (const l of r.rv.locks) (locks[l.at + (l.boss ? ' BOSS' : '')] ||= []).push(l.secs);
  d.push('', 'Locks (x: seconds to clear): ' + Object.entries(locks).map(([k, v]) => `${k}: ${rng(v)}`).join('; '));
  const kills = {};
  for (const r of R) if (r.rv) for (const [k, v] of Object.entries(r.rv.kills)) kills[k] = (kills[k] || 0) + v;
  d.push('Robots beaten per run (mean): ' + Object.entries(kills).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(v / R.length).toFixed(1)}`).join(', '));
  const causes = {}, bySecCause = {};
  for (const r of R) if (r.rv) for (const h of r.rv.hits) {
    const who = (h.shots ? 'shot:' + h.shots.split(',')[0] : (h.near ? h.near.split(',')[0].replace(/@\d+$/, '') : '?')) + (h.ride ? ' (on ' + h.ride + ')' : '');
    causes[who] = (causes[who] || 0) + 1; ((bySecCause[h.sec] ||= {})[who] ||= 0); bySecCause[h.sec][who]++;
  }
  d.push('What hit the bot (per run, mean): ' + Object.entries(causes).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => `${k} ${(v / R.length).toFixed(1)}`).join(', '));
  for (const s of Object.keys(bySecCause).sort()) d.push(`  area ${+s + 1}: ` + Object.entries(bySecCause[s]).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${k} ${(v / R.length).toFixed(1)}`).join(', '));
  const q = R.filter(r => r.rv).map(r => r.rv.quiet).sort((a, b) => b.secs - a.secs)[0];
  if (q) d.push(`Longest stretch on foot with no robot on screen (outside locks): ${q.secs} s from x ${q.x} (t ${q.t} s)`);
  const b = won.filter(r => r.rv && r.rv.boss);
  if (b.length) { const wp = {}; for (const r of b) wp[r.rv.boss.weapon] = (wp[r.rv.boss.weapon] || 0) + 1;
    d.push(`Boss ${b[0].rv.boss.type} hp ${b[0].rv.boss.hp}: fight ${rng(b.map(r => r.rv.boss.secs))} s; bot arrives with ${rng(b.map(r => r.rv.boss.hearts))} hearts, ${rng(b.map(r => r.rv.boss.lives))} lives; weapon at start: ${Object.entries(wp).map(([k, v]) => k + ' x' + v).join(', ')}`); }
  const missed = {}; for (const r of R) if (r.rv) for (const x of r.rv.missed || []) missed[x] = (missed[x] || 0) + 1;
  if (Object.keys(missed).length) d.push('Rescues the bot missed (x: runs): ' + Object.entries(missed).map(([k, v]) => `${k}: ${v}`).join(', '));
  const lost = R.filter(r => !r.j.completed); if (lost.length) d.push('NOT WON: ' + lost.map(r => `seed ${r.seed} stopped at x ${Math.round(r.j.x)} (${r.j.state}, ${r.j.seconds} s, continues ${r.j.continues})`).join('; '));
  const er = {}; for (const r of R) for (const e of r.j.errors || []) er[(e.message || e) + ' @' + (e.at || '')] = 1;
  if (Object.keys(er).length) d.push('ERRORS: ' + Object.keys(er).join(' | '));
  const pl = (runs[L].plain || [])[0]; if (pl && kind === 'jit') d.push(`Plain seed 1 (no jitter): ${pl.j.seconds} s, hits ${JSON.stringify(pl.hits)}, deaths ${pl.j.deaths}, continues ${pl.j.continues}`);
  detail.push(d.join('\n'));
}
console.log('# Measurement pack: the never-dodging bot, every mission\n');
console.log(out.join('\n'));
console.log('\nHow to read: medians with (min-max) over the seeds. The bar (AGENTS.md): 150-170 s and 10-14 hits. "quiet" = longest stretch on foot, outside locks, with no robot on screen.');
if (runs.bad) console.log('\nUnreadable runs: ' + runs.bad.join(', '));
console.log(detail.join('\n'));
