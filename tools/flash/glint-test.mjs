#!/usr/bin/env node
// Flashing in all eight missions: what a hit and a big explosion may do to the picture. The usual limit for
// photosensitive players (WCAG 2.3.1) is three flashes a second, a flash being a swing of a tenth of white in
// brightness and back, on more than a small part of the screen (here about 3600 px2 of the 480x270 picture).
//
//   robots  Every big robot (a boss, a mini-boss, or one whose white blink would cover 2000 px2 or more) is played
//           under the H.M.G.'s fire (a hit every 4 frames) for two and a half seconds, and every frame is painted
//           twice: as it is, and with the hit taken back. What the hit adds must be seen, must stay under a tenth of
//           white (no flash), and must begin at most twice in a second, for 6 frames each time.
//   small   A small robot still blinks white at a hit, as everywhere in the game.
//   apart   The ROBO BEAR falling apart: no frame turns a big part of it white.
//   light   The pale light of big explosions (G.sflash): a chain of them (a boss blowing up) gives one light, not a
//           light that flares at every explosion; a lone big explosion still lights the picture as before.
//   shake   The screen shake jumps to a new offset every other frame at most (it jumped at every frame).
//   spin    The beaten MEGA OGGLE spins one turn (it spun three: its body narrowed and widened five times a second).
//
// Run from the repo root:
//   RR_GAME=$PWD node tools/flash/glint-test.mjs                                   (src/)
//   RR_GAME=$PWD RR_HTML=$PWD/index.html node tools/flash/glint-test.mjs           (the built file)
//   ... glint-test.mjs megawhale light                                             (only the scenes named)
// Exit code 1 when a check fails. About two minutes.
import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { createCanvas } = require('../harness/node_modules/@napi-rs/canvas');

const GAME = process.env.RR_GAME || '/Users/macbookair/game', HTML = process.env.RR_HTML || null;
const want = process.argv.slice(2), on = k => !want.length || want.includes(k);
let checks = 0, fails = 0;
const ok = (c, m) => { checks++; if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
const info = m => console.log('info ' + m);
const rest = () => new Promise(r => setImmediate(r));

// The game in a stand-in browser, with the random stream's state at hand (a frame painted twice must be painted
// with the same random numbers both times: the screen shake and some effects draw theirs while painting).
function boot(seed = 1) {
  const errors = [], warnings = [], canvas = createCanvas(480, 270); canvas.style = {};
  let a = seed >>> 0;
  const random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const store = {};
  const sandbox = {
    document: { getElementById: () => canvas, createElement: () => { const c = createCanvas(1, 1); c.style = {}; return c; } },
    console: { log() {}, info() {}, warn: (...x) => warnings.push(x.join(' ')), error: (...x) => errors.push(x.map(v => v?.stack || v).join(' ')) },
    innerWidth: 960, innerHeight: 540, addEventListener() {}, removeEventListener() {}, requestAnimationFrame() {}, performance: { now: () => 0 },
    location: { search: '' },
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
    __random: random,
  };
  const context = vm.createContext(sandbox), run = code => vm.runInContext(code, context);
  run('window = this; Math.random = __random;');
  if (HTML) { for (const m of fs.readFileSync(HTML, 'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(m[1], { filename: HTML }).runInContext(context); }
  else for (const f of JSON.parse(fs.readFileSync(GAME + '/src/manifest.json'))) new vm.Script(fs.readFileSync(GAME + '/src/' + f, 'utf8'), { filename: f }).runInContext(context);
  const keys = run('keys'), pressed = run('pressed');
  const keymap = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown', fire: 'KeyX', bomb: 'KeyC', jump: 'KeyZ' };
  const input = (acts = []) => { for (const [n, k] of Object.entries(keymap)) { const o = acts.includes(n); if (o && !keys[k]) pressed[k] = true; keys[k] = o; } };
  const step = (n = 1, acts = []) => { input(acts); for (let i = 0; i < n; i++) { run('update()'); for (const k in pressed) delete pressed[k]; } };
  const J = code => JSON.parse(run('JSON.stringify(' + code + ')'));
  return { run, J, step, canvas, errors, warnings, rng: { get: () => a, set: v => { a = v >>> 0; } } };
}

// relative luminance of every pixel of the picture
const LIN = Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
function lums(g) {
  const d = g.canvas.getContext('2d').getImageData(0, 0, 480, 270).data, o = new Float32Array(480 * 270);
  for (let i = 0, j = 0; i < d.length; i += 4, j++) o[j] = 0.2126 * LIN[d[i]] + 0.7152 * LIN[d[i + 1]] + 0.0722 * LIN[d[i + 2]];
  return o;
}

// Bring the hero (who cannot be hurt) to the first robot of type t in mission n, until it stands on the screen, out of
// its entrance. Returns the robot's index in G.enemies, or -1.
// (the bell heron waits on the roof of the belfry, which only a climb opens: a new try from its retry point there;
// the INK CAPTAIN waits past the sunken wreck at 3876, which a hero walking along the seabed cannot pass: start past it)
// Parade gates need a note earned inside a door. Use each fight's actual retry point.
const START = { count13: 'devStart({ level: 13, x: 6240, god: true })',
  boompaw: 'beginMission(L12.BEAT, false)', fanfare: 'beginMission(L12.FAN, false)', brassjaw: 'beginMission(L12.MASK, false)',
  bellHeron: 'beginMission(6460, false)', robocuttle: 'devStart({ level: 4, x: 3920, god: true })' };
const FIND = t => `G.enemies.findIndex(e => e.type === '${t}' && e.active && !e.dead && !offStage(e) && e.x > G.cam.x + 20 && e.x < G.cam.x + 460)`;
function reach(g, n, t) {
  g.run(`devStart({ level: ${n}, x: 0, god: true })`);
  const at = g.J(`(() => { const s = LV.spawns.find(s => s.t === '${t}'); if (s) return s.x;
    const l = LV.locks.find(l => l.waves.some(w => w.t === '${t}')); return l ? l.at : null; })()`);
  if (at == null) return -1;
  const cp = g.J(`Math.max(LV.sections.map(s => s.x).filter(x => x <= ${at} - 60).pop() ?? 0, ${at} - 250)`);
  g.run(START[t] || `devStart({ level: ${n}, x: ${cp}, god: true })`); g.run('G.big = null; G.banner = null;');
  for (let f = 0; f < 4000; f++) {
    const i = g.run(FIND(t)); if (i >= 0) { g.step(40); return g.run(FIND(t)); }
    g.step(1, f % 50 < 47 ? (f % 37 < 12 ? ['right', 'jump'] : ['right']) : []);
  }
  return -1;
}

// The frame painted as it is, and again with the robot's hit taken back (the same random numbers both times).
// Returns the pixels the hit changes by a tenth of white or more (flash) and by 0.02 or more (seen).
function hitAdds(g, i, more = {}) {
  g.run('G.shake = 0;');
  const s0 = g.rng.get();
  g.run('draw()'); const a = lums(g); const s1 = g.rng.get();
  g.rng.set(s0);
  const undo = { hitT: 0, flAt: -99, flashAt: -99, ...more }, keys = JSON.stringify(Object.keys(undo));
  g.run(`G.__keep = (e => Object.fromEntries(${keys}.map(k => [k, e[k]])))(G.enemies[${i}]); Object.assign(G.enemies[${i}], ${JSON.stringify(undo)}); draw();
    Object.assign(G.enemies[${i}], G.__keep);`);
  const b = lums(g);
  g.rng.set(s1);
  let flash = 0, seen = 0;
  for (let k = 0; k < a.length; k++) { const d = Math.abs(a[k] - b[k]); if (d >= 0.02) seen++; if (d >= 0.1) flash++; }
  return { flash, seen };
}

// The big robots (white blink of a whole hit, measured before the change: the crab 7920 px2, the Mega Bear 13718,
// the whale shark 19460, the Mega Octopus 11430, the Mega Oggle's tint 4307, the roost matriarch 4409, Count
// Clockfang about 6400, the storm manta 5584; the Robo Bear 2342, the Ink Captain 2371, the bell heron about 2600).
// Mission 8's two giants glinted from the start and are here to keep them so; so did Mission 10's Jack-in-the-Box King.
const BIG = [[1, 'crab'], [1, 'cratecopter'], [1, 'tank'], [2, 'robobear'], [2, 'megabear'], [3, 'megawhale'], [4, 'robocuttle'], [4, 'megaoctopus'], [5, 'megaoggle'],
  [6, 'roostMatriarch'], [6, 'countClockfang'], [7, 'bellHeron'], [7, 'stormManta'], [8, 'clubtail'], [8, 'ogglerex'],
  [9, 'ticketPunch'], [9, 'bellows'], [9, 'photoFinish'], [10, 'jackking'], [11, 'megalodon'], [11, 'snapjaw'], [11, 'clamp11'],
  [11, 'scorpio'], [11, 'kingcoil'], [12, 'boompaw'], [12, 'fanfare'], [12, 'brassjaw'], [13, 'count13']];
const FIRE = 150, GAP = 4;
for (const [n, t] of BIG) {
  if (!on(t) && !on('robots')) continue;
  const g = boot(1);
  let i = reach(g, n, t);
  if (i < 0) { ok(false, `${t} (Mission ${n}): reached on the screen`); continue; }
  const per = [];
  for (let f = 0; f < FIRE; f++) {
    i = g.run(FIND(t)); if (i < 0) break;
    if (f % GAP === 0) g.run(`G.enemies[${i}].hitT = 4;`);     // a hit (as damageEnemy marks one), without the damage
    g.step(1);
    i = g.run(FIND(t)); if (i < 0) break;
    per.push(hitAdds(g, i));
    if (f % 32 === 31) await rest();
  }
  const most = Math.max(...per.map(p => p.flash)), seen = Math.max(...per.map(p => p.seen));
  const lit = per.map(p => p.seen >= 200), starts = [], runs = [];
  for (let f = 0, len = 0; f <= lit.length; f++) {
    if (lit[f] && !lit[f - 1]) starts.push(f);
    if (lit[f]) len++; else if (len) { runs.push(len); len = 0; }
  }
  let inSecond = 0;
  for (const s of starts) inSecond = Math.max(inSecond, starts.filter(x => x >= s && x < s + 60).length);
  info(`${t}: ${per.length} frames under fire, glints at ${starts.join(',')}, lengths ${runs.join(',')}; most a hit changes by 0.1: ${most} px2, seen ${seen} px2`);
  ok(per.length === FIRE, `${t} (Mission ${n}): stays on the screen under fire (${per.length} of ${FIRE} frames)`);
  ok(most < 900, `${t}: a hit changes no more than 900 px2 by a tenth of white: no flash (most ${most} px2)`);
  ok(seen >= 800, `${t}: a hit is seen: 800 px2 or more lighter by 0.02 (${seen} px2)`);
  ok(inSecond <= 2 && starts.length >= 3, `${t}: under the H.M.G. it glints at most twice in any second (${inSecond}), and keeps glinting (${starts.length} glints)`);
  ok(runs.length && Math.max(...runs) <= 6, `${t}: each glint lasts 6 frames at most (${Math.max(...runs)})`);
  ok(g.errors.length === 0, `${t}: no errors` + (g.errors.length ? ' (' + g.errors[0].slice(0, 200) + ')' : ''));
  await rest();
}

// A small robot still blinks white: a hit is a flash of the robot, small enough not to matter.
if (on('small')) {
  for (const [n, t] of [[1, 'soldier'], [7, 'quayCrab'], [8, 'compy']]) {
    const g = boot(1), i = reach(g, n, t);
    if (i < 0) { ok(false, `small: ${t} reached`); continue; }
    g.run(`G.enemies[${i}].hitT = 4;`);
    const m = hitAdds(g, i);
    ok(m.flash >= 100, `small: a hit still turns ${t} (Mission ${n}) white (${m.flash} px2 by a tenth of white)`);
  }
}

// The Robo Bear falling apart blinked white five times a second while the screen shook. Near-white pixels added from
// one frame to the next, over its 84 frames: a white blink of it adds about 2000.
if (on('apart')) {
  const g = boot(1), i = reach(g, 2, 'robobear');
  if (i < 0) ok(false, 'apart: the Robo Bear reached');
  else {
    g.run(`(e => { e.hp = 1; e.inv = false; damageEnemy(e, 5); })(G.enemies[${i}])`);
    const white = () => { const L = lums(g); let n = 0; for (const v of L) if (v >= 0.8) n++; return n; };
    let prev = null, most = 0, frames = 0;
    for (let f = 0; f < 90; f++) {
      g.step(1); if (g.run(`!G.enemies.some(e => e.type === 'robobear' && e.state === 'dying')`)) break;
      frames++;
      g.run('G.shake = 0; draw();'); const w = white();
      if (prev != null) most = Math.max(most, w - prev);
      prev = w;
    }
    info(`apart: ${frames} frames falling apart, most near-white pixels added from one frame to the next ${most}`);
    ok(frames >= 60, `apart: the Robo Bear falls apart for a while (${frames} frames)`);
    ok(most < 600, `apart: no frame of it turns a big part of it white (most ${most} px2 newly near-white)`);
  }
}

// The light of big explosions. A flare: the light rising by 0.1 or more above the lowest it was since the last one.
function flares(series) {
  const at = []; let low = 0, high = 0, up = false;            // (the light is out before)
  series.forEach((v, f) => {
    if (!up) { low = Math.min(low, v); if (v - low >= 0.1) { up = true; high = v; at.push(f); } }
    else { high = Math.max(high, v); if (high - v >= 0.1) { up = false; low = v; } }
  });
  return at;
}
const perSecond = at => Math.max(0, ...at.map(s => at.filter(x => x >= s && x < s + 60).length));
if (on('light')) {
  // a boss blowing up: the light over its whole end
  for (const [n, t] of [[1, 'crab'], [2, 'megabear']]) {
    const g = boot(1), i = reach(g, n, t);
    if (i < 0) { ok(false, `light: ${t} reached`); continue; }
    g.run(`(e => { e.hp = 1; e.inv = false; damageEnemy(e, 50); })(G.enemies[${i}])`);
    const s = [];
    for (let f = 0; f < 420; f++) { g.step(1); s.push(g.run('G.sflash')); }
    const at = flares(s), peak = Math.max(...s);
    info(`light: ${t}'s end: flares at frames ${at.join(',')}, brightest ${peak.toFixed(2)}`);
    ok(peak >= 0.3, `light: ${t}'s end still lights the picture (brightest ${peak.toFixed(2)})`);
    ok(perSecond(at) <= 1, `light: ${t}'s end gives one light, not one per explosion (${at.length} flares, ${perSecond(at)} in a second at most)`);
  }
  // the engine's rule, on a quiet screen
  const g = boot(1);
  g.run('devStart({ level: 1, x: 0, god: true }); G.big = null; G.banner = null; G.enemies = [];');
  g.step(60);
  const lone = g.run('boom(G.cam.x + 300, 150, 1.8), G.sflash');
  ok(Math.abs(lone - 0.36) < 1e-9, `light: a lone big explosion lights the picture as before (${lone})`);
  const play = (every, frames) => { const s = []; for (let f = 0; f < frames; f++) { if (f % every === 0) g.run('boom(G.cam.x + 300, 150, 1.8)'); g.step(1); s.push(g.run('G.sflash')); } return s; };
  g.step(120);
  let at = flares(play(6, 90)); g.step(120);
  ok(at.length === 1, `light: a chain of explosions 6 frames apart gives one light (${at.length} flares)`);
  at = flares(play(20, 180)); g.step(120);
  ok(perSecond(at) <= 2, `light: explosions 20 frames apart flare at most twice a second (${perSecond(at)}; ${at.length} in 3 s)`);
  at = flares(play(45, 90)); g.step(120);
  ok(at.length === 2, `light: two explosions 45 frames apart, the light out between them, light it twice (${at.length})`);
  g.run('boom(G.cam.x + 300, 150, 2)'); g.run('devStart({ level: 1, x: 0, god: true })');
  ok(g.J('[G.sflash, G.sfHold]').every(v => !v), 'light: a new try begins without the light of the last one');
  ok(g.errors.length === 0, 'light: no errors' + (g.errors.length ? ' (' + g.errors[0].slice(0, 200) + ')' : ''));
}

if (on('shake')) {
  // the screen shake: the picture jumps to a new offset every other frame at most, and still shakes as hard
  const g = boot(1); g.run('devStart({ level: 1, x: 600, god: true })'); g.step(30);
  g.run(`{ const t0 = ctx.translate; window.__off = null; ctx.translate = function (x, y) { if (window.__off === null) window.__off = [x, y]; return t0.call(this, x, y); }; }`);
  const off = [];
  for (let f = 0; f < 120; f++) { g.step(1); g.run('G.shake = 6; window.__off = null; draw()'); off.push(g.J('window.__off').join(',')); }
  let moves = 0, most = 0; for (let f = 1; f < off.length; f++) if (off[f] !== off[f - 1]) moves++;
  for (const o of off) for (const v of o.split(',')) most = Math.max(most, Math.abs(+v));
  info(`shake: ${moves} new offsets in 120 frames, farthest ${most} px`);
  ok(moves <= 60, `shake: a new offset every other frame at most (${moves} in 120 frames)`);
  ok(moves >= 30 && most >= 4, `shake: it still shakes (${moves} new offsets, up to ${most} px)`);
  ok(g.errors.length === 0, 'shake: no errors' + (g.errors.length ? ' (' + g.errors[0].slice(0, 200) + ')' : ''));
}

if (on('spin')) {
  // the beaten MEGA OGGLE spins like a top: its body turns side-on (narrow) at most twice, and ends as it began
  const g = boot(1), i = reach(g, 5, 'megaoggle');
  if (i < 0) ok(false, 'spin: megaoggle reached');
  else {
    g.run(`window.__mo = G.enemies[${i}]; (e => { e.hp = 1; e.inv = false; damageEnemy(e, 50); })(window.__mo)`);   // (kept: its minions leave the list)
    const sx = []; for (let f = 0; f < 200; f++) { g.step(1); sx.push(g.run('window.__mo.sx')); }
    let flips = 0; for (let f = 1; f < sx.length; f++) if (Math.sign(sx[f]) !== Math.sign(sx[f - 1])) flips++;
    info(`spin: the body turns side-on ${flips} times; ends at sx ${sx[sx.length - 1].toFixed(2)}`);
    ok(flips <= 2, `spin: the beaten MEGA OGGLE turns side-on twice at most (${flips})`);
    ok(sx[sx.length - 1] > 0, 'spin: it ends facing the way it began');
    ok(g.errors.length === 0, 'spin: no errors' + (g.errors.length ? ' (' + g.errors[0].slice(0, 200) + ')' : ''));
  }
}

console.log(`${checks - fails} of ${checks} checks pass` + (fails ? `, ${fails} FAIL` : ''));
process.exit(fails ? 1 : 0);
