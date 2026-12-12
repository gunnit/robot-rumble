// Checks for the Mission 1 upgrade (2026-12): the crab's three acts, the two mini-bosses, the four new robots and
// the closing scene. Run: node tools/review2/m1-upgrade-test.mjs
import { boot } from '../mission4/runtime.mjs';
let fails = 0;
const ok = (c, s) => { console.log((c ? 'ok   ' : 'FAIL ') + s); if (!c) fails++; };
const start = (x) => { const e = boot(1), g = e.get, G = g('G'); g('devStart')({ level: 1, x, god: true }); e.step(10); return { e, g, G }; };

// the crab: three acts, a retreat between them, ACT n OF 3
{
  const { e, g, G } = start(4560);
  let c; for (let i = 0; i < 900 && !(c && c.state === 'idle'); i++) { e.step(1, ['right']); c = G.enemies.find(o => o.type === 'crab'); }
  const acts = new Set([c.act]); let retreats = 0, last = '';
  for (let i = 0; i < 6000 && !c.dead && c.state !== 'dying'; i++) {
    if (i % 20 === 0 && c.state !== 'retreat' && !c.inv) g('damageEnemy')(c, 4);
    e.step(1, []); acts.add(c.act);
    if (c.state === 'retreat' && last !== 'retreat') retreats++; last = c.state;
  }
  ok(acts.size === 3 && retreats === 2, `crab: three acts (${[...acts]}), two retreats into the bay (${retreats})`);
  ok(!e.errors.length, 'crab: no errors');
}

// the mini-bosses: WARNING, a checkpoint at the arena and after it, the lock opens when they are beaten
for (const [x, t, at] of [[2300, 'cratecopter', 2460], [3560, 'tank', 3720]]) {
  const { e, G } = start(x);
  let m; for (let i = 0; i < 900 && !(m && m.state !== 'enter'); i++) { e.step(1, ['right']); m = G.enemies.find(o => o.type === t && o.lock); }
  ok(m && G.warnT > 0 || m && G.checkpoint === at, `${t}: WARNING and the checkpoint at ${at} (${G.checkpoint})`);
  for (let i = 0; i < 4000 && m && !m.dead && !m.dying; i++) { if (i % 10 === 0 && !m.inv) e.get('damageEnemy')(m, 3); e.step(1, []); }
  e.step(30);
  const lk = G.locks.find(l => l.at === at);
  ok(lk && lk.done && G.checkpoint === at + 1, `${t}: the lock opens and the checkpoint moves past it (${G.checkpoint})`);
  ok(!e.errors.length, `${t}: no errors`);
}

// the new robots: each one shows its warning on the way through its area
for (const [x, t, warn] of [[700, 'dangler', o => o.state === 'aim'], [1700, 'nestgun', o => o.mgT > 0],
  [2050, 'basher', o => o.state === 'aim'], [3050, 'buzzwheel', o => o.state === 'warn']]) {
  const { e, G } = start(x);
  let seen = false;
  for (let i = 0; i < 1500 && !seen; i++) {
    const r = G.enemies.find(o => o.type === t && o.active && !o.dead);
    e.step(1, r && t !== 'buzzwheel' && Math.abs(r.x - G.p.x) < 140 ? [] : ['right']);
    if (r && warn(r)) seen = true;
  }
  ok(seen, `${t}: shows its warning`);
  ok(!e.errors.length, `${t}: no errors`);
}

// a BASHER's shield: a shot from the front clanks off, a grenade hurts it
{
  const { e, g, G } = start(2050);
  let b; for (let i = 0; i < 600 && !(b && b.active && Math.abs(b.x - G.p.x) < 120); i++) { e.step(1, ['right']); b = G.enemies.find(o => o.type === 'basher'); }
  for (let i = 0; i < 200 && b.state === 'aim'; i++) e.step(1, []);
  const hp = b.hp; b.cd = 999;
  G.pb.push({ x: b.x - b.facing * 30, y: b.y - 18, vx: b.facing * -6, vy: 0, dmg: 1, life: 40 });
  e.step(8);
  ok(b.hp === hp, `basher: a shot from the front clanks off (hp ${hp} -> ${b.hp})`);
  g('blast')(b.x, b.y - 10, 30, 1, 'grenade');
  ok(b.hp < hp || b.dead, 'basher: a grenade blast hurts it');
}

// the closing scene: it plays to the win screen, and Enter skips it
for (const skip of [false, true]) {
  const { e, g, G } = start(4560);
  let c; for (let i = 0; i < 900 && !(c && c.state === 'idle'); i++) { e.step(1, ['right']); c = G.enemies.find(o => o.type === 'crab'); }
  c.hp = 1; c.inv = false; g('damageEnemy')(c, 5);
  let f = 0, scene = 0, freed = 0;
  while (G.state === 'play' && f < 1500) {
    if (skip && G.intro && scene === 60) g('pressed').Enter = true;
    e.step(1, []); f++; if (G.intro) scene++;
    if (skip) delete g('pressed').Enter;
    freed = Math.max(freed, G.pows.filter(o => String(o.id).startsWith('cage')).length);
  }
  if (!skip) ok(G.state === 'win' && scene > 360 && scene < 600 && freed === 3, `ending: plays ${(scene / 60).toFixed(1)} s, three cages freed, then MISSION COMPLETE`);
  else ok(G.state === 'win' && scene <= 62, `ending: Enter skips it (${scene} frames)`);
  ok(!e.errors.length, `ending${skip ? ' (skipped)' : ''}: no errors`);
}

console.log(fails ? fails + ' FAIL' : 'ALL OK');
process.exit(fails ? 1 : 0);
