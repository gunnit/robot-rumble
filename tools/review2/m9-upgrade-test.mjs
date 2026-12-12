// Mission 9 (GREAT EGGCUP DERBY) upgrade checks: node tools/review2/m9-upgrade-test.mjs
// The ticket punch's mini-boss frame (WARNING, tune, four holes, one heart), the Photo Finish's three acts, BELLOWS and
// its steam lift, the four new robots (each warning and its way out), the opening and the trophy.
// tools/m9/derby-test.mjs covers the punch's holes, the camera's first pictures, the chase and the catch rule.
import { boot } from '../mission4/runtime.mjs';

let fails = 0, n = 0;
const ok = (c, m) => { n++; if (c) console.log('ok   ' + m); else { fails++; console.log('FAIL ' + m); } };
const game = boot(9, process.env.RR_HTML || null);
const G = game.get('G'), gA = game.get('groundAt'), damage = game.get('damageEnemy');
const step = (f, k = []) => game.step(f, k);
const until = (c, lim, k = []) => { for (let i = 0; i < lim; i++) { if (c()) return true; step(1, k); } return c(); };
const settle = x => { const p = G.p; p.x = x; p.y = gA(x); p.onGround = true; p.vx = 0; p.vy = 0; p.inv = 0; };
const course = game.get('LEVELS')[8], PHOTO = course.locks.find(l => l.boss).at, B = game.get('DerbyBellows');
function arena(at, type) {
  game.start(9, at + 200); step(6, ['right']);
  until(() => G.enemies.some(e => e.type === type), 200);
  return G.enemies.find(e => e.type === type);
}
const only = (keep) => { G.enemies = G.enemies.filter(e => keep.includes(e) || e.type === 'derbyTicketRoll'); };

// ---- the opening ----------------------------------------------------------------------------------------------------
game.run('devStart({level:9,hero:0})');
step(15, ['fire']);
ok(G.intro, 'opening: fire does not skip it');
step(10); step(1, ['enter']); step(1);
ok(!G.intro && G.big?.s === 'CATCH THAT EGG!', 'opening: Enter skips it');
game.run('devStart({level:9,hero:0})');
until(() => !G.intro, 400);
ok(G.big?.s === 'CATCH THAT EGG!' && G.time < 30, 'opening: three beats (6 s), then CATCH THAT EGG!');

// ---- TICKET PUNCH: WARNING, tune, four holes, one heart --------------------------------------------------------------
{
  const e = arena(3300, 'ticketPunch');
  ok(e.max === 4, 'ticket punch: four holes');
  ok(G.warnT > 0, 'ticket punch: WARNING band when the lock closes');
  step(2); ok(game.run('Music.track===TRACKS.derbyPunch'), 'ticket punch: its own tune');
  game.run('dbg.god=true');
  let heartsDropped = 0;
  for (let r = 0; r < 4; r++) {
    until(() => e.phase === 'open', 900);
    const before = G.items.filter(i => i.k === 'heart').length;
    damage(e, 1); step(1);
    const after = G.items.filter(i => i.k === 'heart').length;
    if (after > before) heartsDropped++;
  }
  ok(e.dead || e.hp <= 0, 'ticket punch: four rings clear it');
  ok(heartsDropped === 1, 'ticket punch: one heart (after hole 2), dropped ' + heartsDropped);
  game.run('dbg.god=false');
}

// ---- PHOTO FINISH: seven rings in three acts ------------------------------------------------------------------------
{
  const e = arena(PHOTO, 'photoFinish');
  ok(e.max === 7, 'photo finish: seven rings');
  game.run('dbg.god=true');
  const shots = [], acts = [];
  for (let r = 0; r < 7; r++) {
    const seen = [];
    for (let i = 0; i < 1500 && e.phase !== 'open'; i++) {
      if ((e.phase === 'aim' || e.phase === 'cheese') && seen[seen.length - 1] !== e.shot + e.clock * 0) { if (!seen.includes(e.shot) || e.phase === 'aim' && e.clock === 1) seen.push(e.shot); }
      if (e.phase === 'act') acts.push(game.get('DerbyMachines').photoAct(e));
      step(1);
    }
    shots.push([...new Set(seen)].join('+'));
    damage(e, 1); step(1);
  }
  ok(shots.slice(0, 3).join(',') === 'portrait,double,low', 'act 1: portrait, double, low (' + shots.slice(0, 3) + ')');
  ok(shots[3] === 'dexp' && shots[4] === 'dexp', 'act 2: double exposures (' + shots.slice(3, 5) + ')');
  ok(shots[5] === 'cheese', 'act 3: SAY CHEESE (' + shots[5] + ')');
  ok(shots[6] === 'portrait+double+low', 'act 3: QUICK SHOTS (' + shots[6] + ')');
  ok([...new Set(acts)].join() === '2,3', 'the camera winds its key for act 2 and act 3 (' + [...new Set(acts)] + ')');
  game.run('dbg.god=false');
}
{
  // DOUBLE EXPOSURE: step out of frame 1, then jump frame 2
  const e = arena(PHOTO, 'photoFinish'); e.hp = 4; only([e]);
  until(() => e.phase === 'aim' && e.shot === 'dexp', 900);
  const f1 = e.frames[0], f2 = e.frames[1];
  ok(f2.snap - f1.snap === 40 && f2.low, 'double exposure: the low shot snaps 40 frames after the portrait');
  settle(f1.x); const hearts = G.p.hearts;
  const dir = f1.x < PHOTO + 150 ? 'right' : 'left';
  step(24); until(() => Math.abs(G.p.x - f1.x) > 36, 40, [dir]);
  until(() => e.clock >= f2.snap - 11, 120);
  game.run('pressed.KeyZ=true;keys.KeyZ=true'); step(24); game.run('keys.KeyZ=false');
  until(() => e.phase === 'open', 120);
  ok(G.p.hearts === hearts, 'double exposure: step out, then jump at the beep: no hit');
  // TWO PRINTS after ring 4: one from the camera, one from the left edge, 60 frames behind
  damage(e, 1); step(1);
  ok(e.waves.length === 2 && e.waves[0].dir !== e.waves[1].dir, 'act 2: two prints from both sides');
  const arr = [];
  for (let i = 0; i < 400 && e.waves.some(w => !w.passed); i++) { const pb = e.waves.map(w => w.passed); step(1); e.waves.forEach((w, k) => { if (!pb[k] && w.passed) arr.push(G.time); }); }
  ok(arr.length === 2 && arr[1] - arr[0] >= 50, 'act 2: the two prints arrive apart (' + (arr[1] - arr[0]) + ' frames)');
}
{
  // SAY CHEESE: only the mat where the star stops is safe
  const e = arena(PHOTO, 'photoFinish'); e.hp = 2; only([e]);
  until(() => e.phase === 'cheese', 900);
  until(() => e.phase === 'aim', 80);
  ok(e.mats.includes(e.mark) && Math.abs(e.mark - (PHOTO + 236)) >= 45, 'say cheese: the star rests on a mat, clear of the egg cart');
  settle(e.mark); const hearts = G.p.hearts;
  until(() => e.phase === 'open', 120);
  ok(G.p.hearts === hearts, 'say cheese: on the star: no hit');
  e.phase = 'walk'; e.clock = 0; until(() => e.phase === 'aim' && e.shot === 'cheese', 900);
  settle(e.mats.find(m => m !== e.mark)); const h2 = G.p.hearts;
  until(() => e.phase === 'open', 120);
  ok(G.p.hearts === h2 - 1, 'say cheese: on the wrong mat: one hit');
}

// ---- BELLOWS --------------------------------------------------------------------------------------------------------
{
  game.start(9, B.AT + 60); let e;
  until(() => (e = G.enemies.find(o => o.type === 'bellows')), 400, ['right']);
  ok(!!e && G.warnT > 0 && G.checkpoint === B.AT, 'bellows: WARNING and checkpoint ' + B.AT);
  only([e]);
  until(() => e.state === 'pipe', 400);
  settle(e.steamAt); step(10); until(() => Math.abs(G.p.x - e.steamAt) > 30, 40, [e.steamAt < B.AT + 120 ? 'right' : 'left']);
  const h = G.p.hearts; until(() => e.state !== 'pipe', 120);
  ok(G.p.hearts === h, 'steam pipe: stepping out of the ring: no hit');
  until(() => e.state === 'notes' && e.rings, 200);
  settle(e.rings[1] + 35); const h2 = G.p.hearts; until(() => e.state !== 'notes', 200);
  ok(G.p.hearts === h2, 'do, mi, sol: standing in a gap: no hit');
  // grate quiet in the fight
  settle(B.GRATE); let air = 0; for (let i = 0; i < 100; i++) { step(1); if (!G.p.onGround) air++; }
  ok(air === 0 || e.state === 'high', 'the grate stays quiet before HIGH NOTE');
  game.run('dbg.god=true');
  until(() => e.state === 'open', 600); damage(e, 1);
  until(() => e.state === 'open', 900);
  const items = G.items.length; damage(e, 1); step(1);
  ok(G.items.length > items, 'bellows: a heart after ring 2');
  until(() => e.state === 'high', 900);
  step(45); settle(B.GRATE - 30); let minY = 999;
  for (let i = 0; i < 150; i++) { step(1, i < 20 ? ['right'] : []); minY = Math.min(minY, G.p.y); }
  ok(gA(B.GRATE) - minY >= 55, 'high note: the grate lifts a walking hero about 60 px (' + Math.round(gA(B.GRATE) - minY) + ')');
  damage(e, 1); step(2);
  ok(e.dead && G.checkpoint === B.AT + 1 && G.big?.s === 'THE VALVE IS OPEN!', 'bellows beaten: checkpoint, the valve opens');
  game.run('dbg.god=false');
}

// ---- the four robots ------------------------------------------------------------------------------------------------
function robot(x, type, state) {
  game.start(9, x); step(120); let e;
  until(() => (e = G.enemies.find(o => o.type === type && o.active && !o.dead && o.state === state)), 900, ['right']);
  return e;
}
{
  const e = robot(1200, 'corny', 'tell');
  ok(!!e && e.targets.length === 3 && e.targets[1] - e.targets[0] === 70, 'corny: three rings, 30 px wide, 40 px gaps');
  only([e]); settle(e.targets[0] + 35); const h = G.p.hearts;
  until(() => !e.targets, 120);
  ok(G.p.hearts === h, 'corny: standing in a gap: no hit');
  until(() => e.state === 'tell', 400); settle(e.targets[1]); const h2 = G.p.hearts;
  until(() => !e.targets, 120);
  ok(G.p.hearts === h2 - 1, 'corny: inside a ring: one hit');
}
{
  const e = robot(2050, 'shutterbug', 'aim');
  ok(!!e, 'shutterbug: aims (dotted line, >>>, !)');
  only([e]); settle(e.x0 + e.dir * 80); const h = G.p.hearts;
  until(() => e.state === 'whip', 60);
  game.run('pressed.KeyZ=true;keys.KeyZ=true'); step(20); game.run('keys.KeyZ=false');
  until(() => e.state !== 'whip', 60);
  ok(G.p.hearts === h, 'shutterbug: a jump clears the film strip');
  until(() => e.state === 'whip', 400); const h2 = G.p.hearts; until(() => e.state !== 'whip', 60);
  ok(G.p.hearts <= h2, 'shutterbug: three strips then it flies off');
  until(() => e.state === 'leave' || e.dead, 900);
  ok(e.state === 'leave' || e.dead, 'shutterbug: leaves after its strips');
}
{
  const e = robot(4200, 'springfin', 'warn');
  ok(!!e, 'springfin: ring, ! and rising tone');
  only([e]); settle(e.mx - 45); const h = G.p.hearts;
  until(() => e.state === 'hide', 200); step(2);
  ok(G.p.hearts === h, 'springfin: waiting outside the ring: no hit (two boings)');
  ok(e.x > e.mx + 1000, 'springfin: hidden in its crack it is out of play');
}
{
  const e = robot(5180, 'peeper', 'warn');
  ok(!!e, 'peeper: steam ring and !');
  only([e]); until(() => e.state === 'quiet', 120);
  settle(e.x - 30); const h = G.p.hearts;
  until(() => Math.abs(G.p.x - e.x) > 40 && G.p.x > e.x, 60, ['right']);
  ok(G.p.hearts === h, 'peeper: walking under it in the quiet beat: no hit');
}
ok(game.errors.length === 0, 'no errors (' + game.errors.slice(0, 2).join(' | ') + ')');
console.log(fails ? fails + ' of ' + n + ' checks FAILED' : 'ALL OK (' + n + ' checks)');
process.exit(fails ? 1 : 0);
