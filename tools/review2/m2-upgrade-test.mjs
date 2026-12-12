// Checks for the Mission 2 upgrade (2026-12): the ROBO BEAR mini-boss, the MEGA BEAR's three acts and its cherry-tree
// club, the four new robots and the closing scene. Run: node tools/review2/m2-upgrade-test.mjs
import { boot } from '../mission4/runtime.mjs';
let fails = 0;
const ok = (c, s) => { console.log((c ? 'ok   ' : 'FAIL ') + s); if (!c) fails++; };
const start = (x, seed = 1) => { const e = boot(seed), g = e.get, G = g('G'); g('devStart')({ level: 2, x, god: true }); e.step(10); return { e, g, G }; };

// the ROBO BEAR: WARNING and its tune, a checkpoint at the lock and past it, every attack seen, the lock opens with it
{
  const { e, g, G } = start(2150);
  let b; for (let i = 0; i < 900 && !(b && b.lock); i++) { e.step(1, ['right']); b = G.enemies.find(o => o.type === 'robobear'); }
  ok(b && G.warnT > 0 && G.checkpoint === 2250, `robo bear: WARNING and the checkpoint at 2250 (${G.checkpoint})`);
  const seen = new Set();
  for (let i = 0; i < 9000 && !b.dead && !b.pieces; i++) {
    if (i % 40 === 0 && !b.inv && b.state !== 'dying') g('damageEnemy')(b, 2);
    if (i % 20 === 0) for (const w of G.enemies) if (w.lock && w !== b) g('damageEnemy')(w, 2);
    e.step(1, i % 400 < 150 ? ['right'] : i % 400 < 300 ? ['left'] : []); seen.add(b.state);
  }
  const lk = G.locks.find(l => l.at === 2250);
  for (let i = 0; i < 600 && !lk.done; i++) e.step(1, []);
  for (const s of ['lift', 'shake', 'paw', 'roar2']) ok(seen.has(s), `robo bear: ${s}`);
  ok(lk.done && G.checkpoint === 2251, `robo bear: the lock opens, checkpoint ${G.checkpoint}`);
  ok(!e.errors.length, 'robo bear: no errors');
}

// the MEGA BEAR: three acts, act 2 in its new order (laser HIGH first, the LOW laser before the roar), act 3 with the
// club (the tree torn out, SLAM and SWEEP, no lasers), the closing scene, then the win
{
  const { e, g, G } = start(5650);
  for (const i of [0, 1, 2, 3, 6]) G.freed.add(i);
  let b; for (let i = 0; i < 1500 && !(b && b.state === 'idle'); i++) { e.step(1, ['right']); b = G.enemies.find(o => o.type === 'megabear'); }
  const acts = new Set([b.act]), order = []; let last = '', hearts = 0;
  const dI = g('dropItem'); let drops = 0;
  for (let i = 0; i < 12000 && !b.dead && b.state !== 'dying'; i++) {
    e.step(1, []); acts.add(b.act);
    if (b.state !== last && b.state !== 'idle') order.push(b.act + ':' + b.state + (b.state === 'laser' ? '-' + b.lane : ''));
    last = b.state;
    if (i % 30 === 0 && !b.inv) g('damageEnemy')(b, 4);
    if (b.club && i % 200 < 100) G.p.x = Math.min(G.p.x + 1, b.x - 100);
  }
  hearts = G.items.length; void hearts; void dI; void drops;
  ok(acts.size === 3, `mega bear: three acts (${[...acts]})`);
  const a2 = order.filter(s => s[0] === '2' && s !== '2:phase2');
  ok(a2[0] === '2:laser-high' && a2.indexOf('2:laser-low') < a2.indexOf('2:roar'), `mega bear: act 2 opens HIGH, LOW before the roar (${a2.slice(0, 5)})`);
  const a3 = order.filter(s => s[0] === '3');
  ok(a3[0] === '3:tear' && a3.includes('3:slam') && a3.includes('3:sweep') && !a3.some(s => s.includes('laser')), `mega bear: act 3 tears the tree out, SLAM and SWEEP, no lasers (${a3.slice(0, 6)})`);
  ok(g('L2').torn === 6136, 'mega bear: the cherry tree at 6136 is gone');
  let scene = false, win = false;
  for (let i = 0; i < 1600 && !win; i++) { e.step(1, []); if (g('L2E').active) scene = true; if (G.state !== 'play') win = true; }
  ok(scene && win && G.state === 'win', `closing scene, then the win screen (${G.state})`);
  ok(!e.errors.length, 'mega bear and the closing scene: no errors');
}

// the closing scene skips on Enter after 30 frames
{
  const { e, g, G } = start(5650);
  let b; for (let i = 0; i < 1500 && !(b && b.state === 'idle'); i++) { e.step(1, ['right']); b = G.enemies.find(o => o.type === 'megabear'); }
  g('damageEnemy')(b, 999);
  for (let i = 0; i < 800 && !g('L2E').active; i++) e.step(1, []);
  e.step(40);
  let n = 0;
  for (; n < 30 && G.state === 'play'; n++) e.step(1, n % 2 ? [] : ['enter']);
  ok(G.state === 'win', `closing scene: Enter skips it (${n} frames)`);
}

// the club SLAM: its shadow follows the hero, then stays; a hero who steps out is not hit
{
  const { e, g, G } = start(5650, 2);
  let b; for (let i = 0; i < 1500 && !(b && b.state === 'idle'); i++) { e.step(1, ['right']); b = G.enemies.find(o => o.type === 'megabear'); }
  b.hp = b.max * 0.3; b.ph2 = true; b.act = 2;
  for (let i = 0; i < 2000 && b.state !== 'slam'; i++) { e.step(1, []); if (b.state === 'sweep') G.p.x = b.x - 260; }
  ok(b.state === 'slam', 'club slam: it comes');
  for (let i = 0; i < 31; i++) e.step(1, []);
  ok(b.slamX != null && Math.abs(b.slamX - G.p.x) < 40, `club slam: the shadow stays by the hero (${Math.round(b.slamX)} / ${Math.round(G.p.x)})`);
  const g0 = g('dbg'); g0.god = false; G.p.inv = 0;
  const h0 = G.p.hearts;
  for (let i = 0; i < 70; i++) e.step(1, b.slamX < G.p.x + 6 && G.p.x - b.slamX < 60 ? ['right'] : G.p.x <= b.slamX ? ['left'] : []);
  ok(G.p.hearts === h0, `club slam: a hero who steps out is not hit (${h0} -> ${G.p.hearts})`);
}

// the new robots: each shows its warning in its place
for (const [x, t, warn] of [[150, 'ziptail', o => o.state === 'aim'], [1420, 'hootbot', o => o.state === 'warn'],
  [3020, 'digger', o => o.state === 'warn'], [3700, 'scarebot', o => o.state === 'warn']]) {
  const { e, G } = start(x);
  let seen = false;
  for (let i = 0; i < 1500 && !seen; i++) {
    const r = G.enemies.find(o => o.type === t && o.active && !o.dead);
    e.step(1, r && Math.abs((r.mx ?? r.hx ?? r.x) - G.p.x) < 100 ? [] : ['right']);
    if (r && warn(r)) seen = true;
  }
  ok(seen, `${t}: shows its warning`);
  ok(!e.errors.length, `${t}: no errors`);
}

// a ducking hero is never hit by a HOOTBOT's swoop
{
  const { e, g, G } = start(1420);
  g('dbg').god = false;
  let o; for (let i = 0; i < 900 && !(o && o.state === 'warn'); i++) { e.step(1, ['right']); o = G.enemies.find(r => r.type === 'hootbot' && r.active); }
  G.enemies = G.enemies.filter(r => r === o); G.eb = [];
  const h0 = G.p.hearts;
  for (let i = 0; i < 160; i++) e.step(1, ['down']);
  ok(o.state !== 'warn' && G.p.hearts === h0, `hootbot: ducking under the swoop (${h0} -> ${G.p.hearts})`);
}

// the tractor squashes a DIGGER's mound
{
  const { e, g, G } = start(2900);
  const tr = G.props.find(p => p.k === 'tractor');
  for (let i = 0; i < 400 && !G.p.ride; i++) { e.step(1, tr && G.p.x < tr.x ? ['right'] : ['down']); if (tr && Math.abs(G.p.x - tr.x) < 10) e.step(1, ['down']); }
  let d; for (let i = 0; i < 900 && !(d && d.dead); i++) { e.step(1, ['right']); d = d || G.enemies.find(r => r.type === 'digger' && r.active); }
  ok(G.p.ride && d && d.dead, `digger: the tractor squashes its mound (riding ${!!G.p.ride})`);
}

// SCAREBOT: stuck after its second hop, and a hit counts double then
{
  const { e, g, G } = start(3700);
  let s; for (let i = 0; i < 1500 && !(s && s.state === 'stuck'); i++) { s = G.enemies.find(r => r.type === 'scarebot' && r.active && r.state !== 'sleep'); e.step(1, s ? [] : ['right']); }
  ok(s && s.state === 'stuck', 'scarebot: stuck in the mud after two hops');
  const hp = s.hp; g('damageEnemy')(s, 1);
  ok(hp - s.hp === 2, `scarebot: a hit counts double while stuck (${hp} -> ${s.hp})`);
}

console.log(fails ? `${fails} FAILED` : 'ALL OK');
process.exit(fails ? 1 : 0);
