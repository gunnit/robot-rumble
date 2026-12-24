// Checks for the fixes after the audit of 2026-12-22. Run: node tools/audit/fixes-test.mjs
// A way back from the two select screens, the forgiving jump, floating words that never cover each other, boss names
// that fit their cards, the switch for the sound effects.
import { boot } from '../mission4/runtime.mjs';
let fails = 0;
const ok = (c, s) => { console.log((c ? 'ok   ' : 'FAIL ') + s); if (!c) fails++; };

// ---- the way back ----
for (const key of ['Escape', 'KeyP', 'KeyQ']) {
  const e = boot(1), g = e.get, G = g('G'), pressed = g('pressed');
  const press = k => { pressed[k] = true; g('update')(); delete pressed[k]; g('update')(); };
  G.state = 'title'; press('ArrowRight'); press('ArrowRight'); press('Enter');
  ok(G.state === 'missions', `${key}: the mission select is open`);
  press('Enter'); const inSelect = G.state === 'select'; press(key);
  ok(inSelect && G.state === 'missions', `${key}: hero select -> mission select`);
  press(key); ok(G.state === 'title', `${key}: mission select -> title`);
  press('ArrowLeft'); press('ArrowLeft'); press('ArrowLeft'); press('Enter'); press('Enter');
  ok(G.state === 'select', `${key}: NEW GAME reaches the hero select`);
  press(key); ok(G.state === 'difficulty', `${key}: NEW GAME's hero select -> level screen`);
  press('Enter'); press('Enter');
  ok(G.state === 'play' && G.level === 0 && !!g('CAMPAIGN').save(), `${key}: and on again: the new game still starts and is saved`);
}

// ---- the jump (Mission 1's flat start; a platform is laid down for the ledge) ----
{
  const e = boot(1), g = e.get, G = g('G'), up = g('updatePlayer');
  g('devStart')({ level: 1, x: 300, god: true });
  const run = (p, held, tapped) => up(p, a => held.includes(a), a => tapped.includes(a));
  const LV = g('LV'), keep = LV.plats;
  const pl = { x: 200, w: 60, y: 120 };
  LV.plats = [pl];
  const onEdge = () => { const p = G.p; Object.assign(p, { x: 262, y: 120, vx: 0, vy: 0, kb: 0, onGround: true, onPlat: pl, dropT: 0, jumpT: null, groundT: null, ride: null }); return p; };
  const late = n => { const p = onEdge(); let k = 0; while (p.onGround && k++ < 20) run(p, ['right'], []); for (let i = 1; i < n; i++) run(p, ['right'], []); run(p, ['right', 'jump'], ['jump']); return p.vy < -4; };
  ok(late(1) && late(4), 'a jump just after walking off an edge counts');
  ok(!late(9), 'a jump long after the edge does not');
  const early = n => {
    let p = onEdge(), k = 0; p.x = 230; p.y = 60; p.onGround = false; p.onPlat = null; p.vy = 0;
    while (!p.onGround && k++ < 200) run(p, [], []);                 // how long the fall takes
    p = onEdge(); p.x = 230; p.y = 60; p.onGround = false; p.onPlat = null; p.vy = 0;
    for (let i = 1; i <= k - n; i++) run(p, [], []);
    run(p, ['jump'], ['jump']); let up2 = false; for (let i = 0; i < n + 3; i++) { run(p, ['jump'], []); if (p.vy < -4) up2 = true; }
    return up2;
  };
  ok(early(2) && early(5), 'a jump pressed just before landing counts');
  ok(!early(14), 'a jump pressed long before landing does not');
  { const p = onEdge(); p.x = 230; run(p, ['jump'], ['jump']); for (let i = 0; i < 3; i++) run(p, ['jump'], []); const v = p.vy; run(p, ['jump'], ['jump']); ok(p.vy > v, 'no second jump in the air'); }
  { const p = onEdge(); p.x = 230; run(p, ['down', 'jump'], ['jump']); run(p, ['jump'], ['jump']); ok(p.vy >= 0 && p.y > 120, 'dropping through a platform is not turned into a jump'); }
  LV.plats = keep;
  ok(!e.errors.length, 'jump: no errors');
}

// ---- floating words ----
{
  const e = boot(1), g = e.get, G = g('G');
  g('devStart')({ level: 1, x: 300, god: true }); G.texts.length = 0;
  const say = ['MUSIC CHIMES', 'SHOTGUN!', 'JUMP AND SHOOT THE EYE!', 'JUMP, THEN SHOOT THE EYE!'];
  say.forEach((s, i) => G.texts.push({ x: 300 + i * 6, y: 150 + i * 2, s, t: 90, c: '#fff' }));
  g('draw')();
  const box = t => [t.x - t.s.length * 3, t.y - (t.up || 0), t.s.length * 6, 7];
  const hit = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
  const clean = () => G.texts.every((a, i) => G.texts.every((b, j) => i >= j || !hit(box(a), box(b))));
  const first = clean(); for (let i = 0; i < 30; i++) g('update')(); g('draw')();
  ok(first && clean() && G.texts.length >= 4, 'four words said at one spot stay apart, also while they rise');
}

// ---- boss names on the mission cards ----
{
  const e = boot(1), g = e.get, LEVELS = g('LEVELS'), T = g('ENEMY_TYPES'), room = 128 - 8 - 12;
  for (const L of LEVELS) for (const l of L.locks || []) if (l.boss) for (const w of l.waves) {
    const n = T[w.t] && T[w.t].bossName; if (!n || n.length * 6 - 1 <= room) continue;
    const cut = n.lastIndexOf(' ');
    ok(cut > 0 && cut * 6 - 1 <= room, `${n}: too long for one line, fits in two`);
  }
  const G = g('G'); G.state = 'missions'; for (G.level = 0; G.level < LEVELS.length; G.level++) g('draw')();
  ok(!e.errors.length, 'every mission card draws');
}

// ---- the sound switch ----
{
  const e = boot(1), Snd = e.get('Snd');
  const a = Snd.on; Snd.toggle(); const b = Snd.on; Snd.toggle();
  ok(a === true && b === false && Snd.on === true, 'N: sound effects off and on again');
}
console.log(fails ? fails + ' FAILED' : 'ALL OK');
process.exit(fails ? 1 : 0);
