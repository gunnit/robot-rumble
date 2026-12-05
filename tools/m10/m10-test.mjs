// Mission 10 (WINTER TOY WORKS), the rules a child meets, checked one by one: node tools/m10/m10-test.mjs
// (RR_GAME = the game folder; RR_HTML = a built index.html to check instead of src/).
// Every attack must warn before it hurts, hurt whoever stands still, and spare whoever does the thing the game
// teaches (step away, jump, duck, shoot). The rides, the avalanche and the King's fight have their own cases below.
// The never-dodging bot's whole runs are tools/m10/ensemble.mjs; this file is what the bot cannot test.
import { boot } from '../mission4/runtime.mjs';

const game = boot(10, process.env.RR_HTML || null), g = game.get, G = g('G');
const keys = g('keys'), pressed = g('pressed'), update = g('update'), groundAt = g('groundAt');
const KEY = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown', fire: 'KeyX', bomb: 'KeyC', jump: 'KeyZ', enter: 'Enter' };
function step(n = 1, actions = []) {
  for (const [name, key] of Object.entries(KEY)) { const on = actions.includes(name); if (on && !keys[key]) pressed[key] = true; keys[key] = on; }
  for (let i = 0; i < n; i++) { update(); for (const k in pressed) delete pressed[k]; for (const t of G.texts) said.add(t.s); }
}
const said = new Set();                 // every line of text the game has shown so far
// step until check() is true, at most limit frames; returns the frames it took, or -1
function until(check, limit, actions = []) { for (let i = 0; i < limit; i++) { if (check()) return i; step(1, actions); } return check() ? limit : -1; }
const L10 = g('L10'), KG = L10.KG, LEVEL = g('LEVELS')[9];
const S0 = 2120, S1 = 5200, FLOOR = 232, BOSS_AT = LEVEL.locks.find(l => l.boss).at;

let fails = 0, count = 0;
const ok = (c, m) => { count++; console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const section = s => console.log('--- ' + s);

// a clean stage at x: no robots, no locks; the hero stands at x with full hearts
function stage(x, o = {}) {
  g('devStart')({ level: 10, x, hero: 0, god: false });
  if (g('STORY').briefing()) step(1, ['enter']);
  step(2);
  if (!o.keep) { G.enemies.length = 0; for (const l of G.locks) l.done = true; }
  if (o.noProps) G.props.length = 0;
  hero(x);
  return G.p;
}
function hero(x) { const p = G.p; p.x = x; p.y = groundAt(x); p.onGround = true; p.vx = 0; p.vy = 0; p.inv = 0; p.kb = 0; p.facing = 1; return p; }
function put(t, x, o = {}) { const e = g('makeEnemy')({ t, x, ...o }); e.active = true; G.enemies.push(e); return e; }
const hearts = () => G.p.hearts;
const robot = t => G.enemies.find(e => e.type === t && !e.dead);

// =====================================================================================================================
section('Area 1: the toy robots');
{
  // Tick-Tock: warns 36 frames, lunges; standing still is hit, stepping back is not
  let p = stage(400), e = put('ticktock', 460, { cd: 0 });
  let warnAt = -1, hitAt = -1;
  for (let f = 0; f < 200 && hitAt < 0; f++) { step(1); if (warnAt < 0 && e.state === 'warn') warnAt = f; if (hearts() < 3) hitAt = f; }
  ok(warnAt >= 0 && hitAt - warnAt >= 36, `Tick-Tock: yellow eyes ${hitAt - warnAt} frames before the hit (36 at least)`);
  p = stage(400); e = put('ticktock', 460, { cd: 0 });
  until(() => e.state === 'warn', 100);
  step(60, ['left']);
  ok(hearts() === 3, 'Tick-Tock: walking away when its eyes turn yellow avoids the lunge');
  p = stage(400); e = put('ticktock', 460, { cd: 0 });
  until(() => e.state === 'warn', 100); step(30); step(24, ['jump']); step(40);
  ok(hearts() === 3, 'Tick-Tock: a jump as it lunges clears it');
  p = stage(400); e = put('ticktock', 460, { cd: 200 });
  step(120);
  ok(hearts() === 3, 'Tick-Tock: touching it while it marches does not hurt');

  // Flurry: the snowball flies slowly at the chest; it can be shot; the Flurry itself never hurts
  p = stage(400); e = put('flurry', 540, { cd: 0 });
  let thrown = -1; hitAt = -1; warnAt = -1;
  for (let f = 0; f < 400 && hitAt < 0; f++) { step(1); if (warnAt < 0 && e.state === 'warn') warnAt = f; if (thrown < 0 && G.eb.length) thrown = f; if (hearts() < 3) hitAt = f; }
  ok(hitAt > 0 && thrown - warnAt >= 42 && hitAt - thrown >= 40, `Flurry: ${thrown - warnAt} frames of warning, the snowball flies ${hitAt - thrown} frames to a standing hero`);
  p = stage(400); e = put('flurry', 540, { cd: 0 }); e.hp = 99;
  step(400, ['fire']);
  ok(hearts() === 3, 'Flurry: a hero who keeps shooting shoots its snowballs down');
  p = stage(400); e = put('flurry', 406, { cd: 9999 });
  step(60);
  ok(hearts() === 3, 'Flurry: touching it does not hurt');

  // ice: the hero keeps sliding after the key is let go, and starts slowly
  p = stage(560); step(40, ['right']);                 // walking onto the first patch (630..790)
  until(() => L10.iceAt(G.p.x), 60, ['right']); step(30, ['right']);
  const x0 = G.p.x; step(30); const slid = G.p.x - x0;
  p = stage(300); step(40, ['right']); const y0 = G.p.x; step(30);
  ok(slid > 12 && G.p.x - y0 < 1, `ice: he slides on ${slid.toFixed(0)} px after the key is let go (on snow he stops at once)`);
  ok(hearts() === 3, 'ice: sliding alone never hurts');

  // the heart rule: a robot beaten while the hero is on his last heart leaves one
  p = stage(400); p.hearts = 1; e = put('ticktock', 470, { cd: 999 });
  until(() => !G.enemies.includes(e) || e.dead, 200, ['fire']);
  step(2);
  ok(G.items.some(i => i.k === 'heart'), 'last heart: the next robot beaten drops a heart');
}

// =====================================================================================================================
section('The Bobble: the toy blimp that drops parcels');
{
  const parcels = () => G.eb.filter(b => b.k === 'parcel10');
  const W = 480;
  // it floats over the hero, shows a ring on the ground under itself and yellow eyes, then lets its parcel go
  let p = stage(400), e = put('bobble', 560, { cd: 0 });
  let warnAt = -1, dropAt = -1, hitAt = -1, touched = false, alt = 0;
  for (let f = 0; f < 700 && hitAt < 0; f++) {
    step(1);
    if (warnAt < 0 && e.state === 'warn') { warnAt = f; alt = groundAt(e.x) - e.y; }
    if (warnAt < 0 && hearts() < 3) touched = true;
    if (dropAt < 0 && parcels().length) dropAt = f;
    if (hearts() < 3) hitAt = f;
  }
  ok(warnAt >= 0 && !touched && Math.abs(e.x - G.p.x) < 8, `Bobble: it floats in by itself and stops over the hero (${Math.round(alt)} px up); floating there it hurts nobody`);
  ok(dropAt > warnAt && hitAt - warnAt >= 60, `Bobble: the ring and its yellow eyes show ${hitAt - warnAt} frames before the parcel reaches a standing hero (60 at least)`);
  ok(hitAt > 0 && hearts() === 2, 'Bobble: a hero who stands still in the ring is hit, one heart');
  // the way out the ring teaches: walk out of it
  for (const dir of ['left', 'right']) {
    p = stage(400); e = put('bobble', 560, { cd: 0 });
    until(() => e.state === 'warn', 700); step(120, [dir]);
    ok(hearts() === 3 && !parcels().length, `Bobble: walking out of the ring to the ${dir} avoids the parcel (it bursts on the ground)`);
  }
  let late = -1;
  for (let k = 0; k <= 70; k += 2) {
    p = stage(400); e = put('bobble', 560, { cd: 0 });
    until(() => e.state === 'warn', 700); step(k); step(80, ['right']);
    if (hearts() === 3) late = k; else break;
  }
  ok(late >= 36, `Bobble: a child standing in the ring can start walking as late as ${late} frames in (36 at least)`);
  // on the ice (the long patch, 1350..1570) the hero starts slowly: the ring still leaves time
  let lateIce = -1;
  for (let k = 0; k <= 70; k += 2) {
    p = stage(1450); e = put('bobble', 1560, { cd: 0 });
    until(() => e.state === 'warn', 700); step(k); step(90, ['right']);
    if (hearts() === 3) lateIce = k; else break;
  }
  ok(L10.iceAt(1450) && lateIce >= 30, `Bobble over the ice: standing in the ring, a child can still start walking as late as ${lateIce} frames in (30 at least)`);
  // Up + X from under it: two pistol shots; shot down while it still carries its parcel, the parcel falls as a coin
  p = stage(400); e = put('bobble', 560, { cd: 0 });
  until(() => Math.abs(e.x - G.p.x) < 10, 700);
  const shot = until(() => e.dead || !G.enemies.includes(e), 60, ['up', 'fire']);
  step(2);
  ok(shot >= 0 && shot < 50 && hearts() === 3, `Bobble: Up + X from under it shoots it down in ${shot} frames, before it lets go`);
  ok(G.items.some(i => i.k === 'coin'), 'Bobble: shot down with its parcel still on the hook, it drops a coin');
  // a jump shot reaches it as it floats in (for a child who does not think of Up)
  p = stage(400); e = put('bobble', 620, { cd: 9999 });
  let jumpHit = -1;
  for (let f = 0; f < 200 && jumpHit < 0; f++) { step(1, f % 60 < 24 ? ['fire', 'jump'] : ['fire']); if (e.hp < e.max || e.dead) jumpHit = f; }
  ok(jumpHit >= 0, 'Bobble: a shot fired at the top of a jump reaches it while it floats in');
  // the falling parcel can be shot (the blimp is given armour here, so only its parcels fall)
  p = stage(400); e = put('bobble', 560, { cd: 0 }); e.hp = 999;
  let drops = 0, had = false;
  for (let f = 0; f < 900; f++) { step(1, ['up', 'fire']); const n = parcels().length > 0; if (n && !had) drops++; had = n; }
  ok(drops >= 2 && hearts() === 3, `Bobble: a hero who keeps shooting upwards shoots its parcels down (${drops} of them)`);
  // touching the blimp itself never hurts
  p = stage(400); e = put('bobble', 404, { cd: 9999 });
  for (let k = 0; k < 4; k++) { step(30, ['jump']); step(30); }
  ok(hearts() === 3, 'Bobble: jumping into the blimp does not hurt');
  // it has three parcels; then it flies home, so a child who never shoots upwards is not held up for ever
  p = stage(400); e = put('bobble', 560, { cd: 0 }); g('dbg').god = true;
  drops = 0; had = false; let goneAt = -1; const sc0 = G.score;
  for (let f = 0; f < 2400 && goneAt < 0; f++) { step(1); const n = parcels().length > 0; if (n && !had) drops++; had = n; if (e.dead || !G.enemies.includes(e)) goneAt = f; }
  ok(drops === 3 && goneAt > 0, `Bobble: after its third parcel it flies home (gone after ${(goneAt / 60).toFixed(1)} s)`);
  // a locked screen: blimps come in by themselves from either side, and the lock ends even if nobody shoots upwards
  p = stage(400);
  const lock = { at: G.cam.x, done: false, waves: [{ t: 'bobble', side: 1, d: 10, cd: 0 }, { t: 'bobble', side: -1, d: 40, cd: 0 }] };
  G.locks.push(lock);
  let both = -1;
  for (let f = 0; f < 400 && both < 0; f++) { step(1); const bs = G.enemies.filter(q => q.type === 'bobble' && !q.dead); if (bs.length === 2 && bs.every(q => q.x > G.cam.x + 10 && q.x < G.cam.x + W - 10)) both = f; }
  ok(both >= 0, 'Bobble: in a locked screen they float in from the right and from the left');
  const freed = until(() => lock.done, 3600);
  ok(freed >= 0, `Bobble: left alone, the lock still opens (after ${(freed / 60).toFixed(0)} s, when they have flown home)`);
  g('dbg').god = false; G.locks.length = 0; G.enemies.length = 0;
  // a hero pressed against the edge of a locked screen is no safe spot: it stops over him there too, and he can walk out
  for (const side of [-1, 1]) {
    p = stage(400); const lk = { at: G.cam.x, done: false, waves: [{ t: 'bobble', side: -side, d: 150, cd: 0 }] };
    G.locks.push(lk);
    step(140, [side < 0 ? 'left' : 'right']);
    const b = () => G.enemies.find(q => q.type === 'bobble');
    const w = until(() => b() && b().state === 'warn', 900, [side < 0 ? 'left' : 'right']);
    const edge = Math.round(G.p.x - G.cam.x), over = b() ? Math.abs(b().x - G.p.x) : 99;
    step(100, [side < 0 ? 'right' : 'left']);
    ok(w >= 0 && (edge === 8 || edge === 472) && over < 1 && hearts() === 3, `Bobble: over a hero pressed against the ${side < 0 ? 'left' : 'right'} edge of a locked screen it stops and warns too, and he walks out of the ring`);
    G.locks.length = 0; G.enemies.length = 0;
  }
  // the last heart: a Bobble shot down leaves a heart like every toy robot
  p = stage(400); p.hearts = 1; e = put('bobble', 560, { cd: 9999 });
  until(() => Math.abs(e.x - G.p.x) < 10, 700); until(() => e.dead || !G.enemies.includes(e), 60, ['up', 'fire']); step(2);
  ok(G.items.some(i => i.k === 'heart'), 'last heart: a Bobble shot down drops a heart');
  // the toy train: the whistle stuns it in the air, and its parcel costs the train a plate, never a heart
  p = stage(5700, { keep: true }); G.enemies.length = 0; for (const l of G.locks) l.done = true;
  until(() => G.p.ride && G.p.ride.type === 'toytrain', 200, ['right']);
  const tr = G.p.ride, hp0 = tr.hp;
  e = put('bobble', G.p.x + 60, { cd: 0 });
  until(() => e.state === 'warn', 400);
  step(2, ['bomb']);
  const y1 = e.y; step(100);
  ok(e.stun > 0 && !parcels().length && Math.abs(e.y - y1) < 8 && groundAt(e.x) - e.y > 40, 'Bobble: the train\'s whistle stuns it where it floats, and it lets nothing go meanwhile');
  until(() => tr.hp < hp0 || hearts() < 3, 900);
  ok(tr.hp === hp0 - 1 && hearts() === 3, 'Bobble: its parcel on the train costs the train a plate, never a heart');
  // the sled and the paper plane: it starts nothing over a hero on a ride that cannot fight back upwards
  p = stage(6900); G.enemies.length = 0;
  const shelf = LEVEL.plats.find(q => q.t === 'shelf');
  G.p.x = shelf.x + 30; G.p.y = shelf.y; G.p.onGround = true; G.p.onPlat = shelf; G.p.vy = 0;
  until(() => G.p.ride && G.p.ride.type === 'paperplane', 200, ['right']);
  e = put('bobble', G.p.x + 40, { cd: 0 });
  let planeDrop = false;
  for (let f = 0; f < 600 && G.p.ride; f++) { step(1, ['up']); if (e.state === 'warn' || parcels().length) planeDrop = true; }
  ok(!planeDrop && hearts() === 3, 'Bobble: it leaves a hero on the paper plane alone');
  // the King's hall: a Bobble that has followed the hero there flies home when the King comes (his rings are his own)
  p = stage(8200, { keep: true }); G.enemies.length = 0; for (const l of G.locks) if (!l.boss) l.done = true;
  e = put('bobble', 8300, { cd: 9999 }); g('dbg').god = true;
  const kingOn = until(() => G.locks.some(l => l.boss && l.active), 600, ['right']);
  let ringsInHall = false, bobGone = -1;
  for (let f = 0; f < 400 && bobGone < 0; f++) { step(1); if (e.state === 'warn' || parcels().length) ringsInHall = true; if (e.dead || !G.enemies.includes(e)) bobGone = f; }
  g('dbg').god = false;
  ok(kingOn >= 0 && bobGone >= 0 && !ringsInHall, `Bobble: when the King's hall locks it flies home (gone after ${bobGone} frames) and drops nothing there`);
  // the tips, each once per try
  g('beginMission')(0, false); step(2); said.clear();
  G.enemies.length = 0; for (const l of G.locks) l.done = true; hero(400);
  e = put('bobble', 700, { cd: 0 });
  until(() => e.x < G.cam.x + W - 12, 300);
  step(4);
  ok(said.has('LOOK UP!  UP + X SHOOTS THE BLIMP'), 'the first Bobble on the screen brings the tip LOOK UP!  UP + X SHOOTS THE BLIMP');
  until(() => e.state === 'warn', 700); step(4);
  ok(said.has('WALK OUT OF THE RING!'), 'and its first ring brings the tip WALK OUT OF THE RING!');
  // where they are: the village has them, the playroom's lock and rail do not (the train's cork gun cannot aim up)
  const spawnsOf = (a, b) => LEVEL.spawns.filter(s => s.t === 'bobble' && s.x >= a && s.x < b).length;
  const lockOf = at => LEVEL.locks.find(l => l.at === at).waves.filter(w => w.t === 'bobble').length;
  ok(spawnsOf(0, 2000) >= 1 && lockOf(800) === 1 && LEVEL.locks.find(l => l.at === 800).waves.slice(-1)[0].t === 'bobble', `the village has ${spawnsOf(0, 2000) + lockOf(800)} Bobbles: the first is the last wave of its locked screen, alone`);
  ok(lockOf(6340) === 0 && spawnsOf(5300, 8040) === 0 && spawnsOf(8040, 8300) >= 1, 'the playroom has none where the train runs (its cork gun cannot aim up) and one on the last walk to the hall');
  const kinds = (a, b, at) => new Set([...LEVEL.spawns.filter(s => s.x >= a && s.x < b).map(s => s.t), ...(at ? LEVEL.locks.find(l => l.at === at).waves.map(w => w.t) : [])]).size;
  ok(kinds(0, 2000, 800) >= 3 && kinds(5300, 8300, 6340) >= 4, `kinds of toy robot: ${kinds(0, 2000, 800)} in the village, ${kinds(5300, 8300, 6340)} in the playroom (3 and 4 at least)`);
}

// =====================================================================================================================
section('Area 2: the sled run');
{
  const RUN = L10.run.state;
  // boarding
  let p = stage(S0 - 60, { keep: true });
  for (const l of G.locks) l.done = true;
  const fr = until(() => G.p.ride && G.p.ride.type === 'sled', 100, ['right']);
  ok(fr >= 0 && L10.run.active(), 'walking onto the slope puts the hero on the sled and starts the avalanche');
  ok(G.p.x - RUN.av.x > 150, `the avalanche starts ${Math.round(G.p.x - RUN.av.x)} px behind`);
  step(1, ['down']); step(1, ['down', 'jump']); step(20, ['down']);
  ok(G.p.ride && G.p.ride.type === 'sled', 'Down+Z does not leave the sled');
  // the first rock (JUMP sign): doing nothing costs a heart, jumping does not
  const rock = RUN.obs.find(o => o.k === 'rock'), gate = RUN.obs.find(o => o.k === 'gate');
  until(() => G.p.x > rock.x + 60, 400);
  ok(hearts() === 2, 'sledding into the first rock costs one heart');
  until(() => G.p.x > gate.x - 60, 400); const h0 = hearts(); step(1); G.p.inv = 0;
  until(() => G.p.x > gate.x + 60, 200);
  ok(hearts() === h0 - 1, 'sledding into the gate upright costs one heart');

  p = stage(S0 - 40, { keep: true }); for (const l of G.locks) l.done = true;
  until(() => G.p.ride, 60, ['right']);
  until(() => G.p.x > rock.x - 36, 400); step(26, ['jump']); until(() => G.p.x > rock.x + 60, 100);
  ok(hearts() === 3, 'a jump clears the rock');
  until(() => G.p.x > gate.x - 40, 400); until(() => G.p.x > gate.x + 40, 100, ['down']);
  ok(hearts() === 3, 'ducking goes under the gate');
  // the whole run for a child who jumps every rock and ducks every gate: no heart lost, the avalanche never comes
  p = stage(S0 - 40, { keep: true }); for (const l of G.locks) l.done = true;
  until(() => G.p.ride, 60, ['right']);
  let minGap = 1e9, frames = 0, jumpT = 0;
  while (G.p.ride && frames < 2000) {
    const x = G.p.x, nx = RUN.obs.find(o => !o.done && o.k !== 'ramp' && o.x > x - 20);
    const act = [];
    if (nx && nx.k === 'rock' && nx.x - x < 38 && nx.x - x > 0) jumpT = 24;
    if (jumpT > 0) { act.push('jump'); jumpT--; }
    if (nx && nx.k === 'gate' && Math.abs(nx.x - x) < 44) act.push('down');
    // skiing Tick-Tocks and snowmen are shot
    if (!act.includes('down')) act.push('fire');
    step(1, act); frames++;
    minGap = Math.min(minGap, G.p.x - RUN.av.x);
  }
  ok(!G.p.ride && G.p.x >= S1 - 30 && frames < 1400, `a clean run takes ${(frames / 60).toFixed(1)} s and ends on the valley floor`);
  ok(hearts() === 3, 'a clean run (jump the rocks, duck the gates, shoot the skiers) loses no heart');
  ok(minGap > 60, `the avalanche never gets closer than ${Math.round(minGap)} px to a clean run`);
  ok(groundAt(S1 - 480) === 152 && groundAt(S1 - 240) === 192 && groundAt(S1) === 232 && groundAt(S1 + 100) === 232, 'after the run the slope stands at the end of the course and runs out into the flat floor');
  step(120, ['right']);
  ok(!G.p.ride && G.p.x > S1, 'he walks on to the Toy Works on foot');

  // braking all the way: the avalanche catches him, takes one heart and throws him forward; it does not take two at once
  p = stage(S0 - 40, { keep: true }); for (const l of G.locks) l.done = true;
  RUN.obs.forEach(o => { if (o.k !== 'ramp') o.done = true; }); G.enemies.length = 0;
  until(() => G.p.ride, 60, ['right']);
  const caught = until(() => hearts() < 3, 900, ['left']);
  const gap0 = G.p.x - RUN.av.x; step(70, ['left']);
  ok(caught > 0 && hearts() === 2 && G.p.x - RUN.av.x > gap0 + 40, `braking: the avalanche catches him after ${(caught / 60).toFixed(1)} s, one heart, and he is thrown ${Math.round(G.p.x - RUN.av.x - gap0)} px clear`);
  let h = hearts(), again = until(() => hearts() < h, 900, ['left']);
  ok(again < 0 || again > 100, 'braking on: the next catch comes no sooner than 100 frames later (' + again + ')');
  // never steering at all: the avalanche does not catch a sled left alone
  p = stage(S0 - 40, { keep: true }); for (const l of G.locks) l.done = true;
  RUN.obs.forEach(o => { if (o.k !== 'ramp') o.done = true; }); G.enemies.length = 0;
  until(() => G.p.ride, 60, ['right']);
  until(() => !G.p.ride, 1500);
  ok(hearts() === 3, 'hands off: on a clear slope the avalanche never catches the sled');

  // dying on the sled: he comes back on the sled, the avalanche backs off, the run can be finished
  p = stage(S0 - 40, { keep: true }); for (const l of G.locks) l.done = true;
  until(() => G.p.ride, 60, ['right']);
  G.p.hearts = 1;
  until(() => G.p.dead, 400);
  ok(!!G.p.dead && G.lives === 3, 'the last heart lost on the sled: the hero falls');
  const back = until(() => !G.p.dead && G.p.ride && G.p.ride.type === 'sled', 300);
  ok(back > 0 && G.lives === 2 && G.p.x - RUN.av.x >= 150, `he comes back on the sled after ${back} frames, the avalanche ${Math.round(G.p.x - RUN.av.x)} px behind`);
  h = hearts(); step(90);
  ok(hearts() === h, 'nothing hits him in the first 1.5 s back');
  // a run that goes on with every heart lost again and again still ends (no endless loop on the slope)
  let n = 0; while (G.state === 'play' && !(L10.run.state.done) && n++ < 4000) step(1);
  ok(L10.run.state.done || G.state === 'over', 'left alone the run ends: at the bottom or with the lives used up (' + G.state + ', lives ' + G.lives + ')');

  // the last heart lost on the run's last metres: back on his feet the run is over all the same (no sled tune and
  // no bar in the next area)
  p = stage(S1 - 300, { keep: true }); for (const l of G.locks) l.done = true; G.enemies.length = 0;
  RUN.obs.forEach(o => { o.done = true; });
  until(() => G.p.ride && G.p.ride.type === 'sled', 60);
  until(() => G.p.x >= S1 - 38, 400);
  const fellAt = G.p.x; G.p.hearts = 1; G.p.inv = 0; g('hurtPlayer')();
  const up2 = until(() => !G.p.dead, 400); step(30);
  ok(fellAt < S1 - 24 && up2 > 0 && !G.p.ride && RUN.done && !L10.run.active(), `the last heart lost ${Math.round(S1 - fellAt)} px before the end of the run: he gets up on foot and the run is over (x ${Math.round(G.p.x)})`);
  step(200, ['right']);
  ok(G.p.x > S1 + 100 && !G.p.ride && g('Music').track !== g('TRACKS').sledrun, 'he walks on into the Toy Works, the sled tune has stopped');

  // the skiing Tick-Tock: the game says what to do about it (the signs only teach JUMP and DUCK)
  g('beginMission')(0, false); step(2); said.clear();              // a new try from the start: every tip is due again
  p = stage(S0 - 40, { keep: true }); for (const l of G.locks) l.done = true;
  until(() => G.p.ride, 60, ['right']);
  const ski = () => G.enemies.find(q => q.type === 'skitock' && q.active && !q.dead);
  until(() => ski() && ski().x < G.cam.x + 470, 900, ['jump']); const skiGap = ski() ? ski().x - G.p.x : 0; step(5);
  ok(skiGap > 200 && said.has('SHOOT THE SKIER!'), `the first skier: the tip SHOOT THE SKIER! comes while it is still ${Math.round(skiGap)} px ahead`);

  // a continue from the area's checkpoint starts the run afresh; from Area 3's checkpoint there is no run
  g('devStart')({ level: 10, x: 2060 }); step(2);
  ok(!RUN.started && !RUN.done && RUN.obs.every(o => !o.done), 'from the checkpoint at x 2000 the run is fresh');
  g('beginMission')(5300, false); step(2);
  ok(RUN.done && !G.p.ride && groundAt(5330) === 232 && Math.abs(G.p.y - 232) < 2, 'from the checkpoint at x 5300 the run is over and the hero stands on the floor');
}

// =====================================================================================================================
section('Area 3: drummers, spinning tops, the train and the paper plane');
{
  // a row of drummers: the roll warns 50 frames; standing still is hit; a jump clears the row; shots stop it
  let p = stage(6000, { noProps: true }), row = [0, 1, 2].map(i => put('tindrummer', 6160 + i * 24, { i, sq: 'test', cd: 0 }));
  let rollAt = -1, hitAt = -1;
  for (let f = 0; f < 400 && hitAt < 0; f++) { step(1); if (rollAt < 0 && row[0].state === 'roll') rollAt = f; if (hearts() < 3) hitAt = f; }
  ok(rollAt >= 0 && hitAt - rollAt >= 50, `drummers: the roll lasts 50 frames, the row reaches a standing hero ${hitAt - rollAt} frames after it began`);
  p = stage(6000, { noProps: true }); row = [0, 1, 2].map(i => put('tindrummer', 6160 + i * 24, { i, sq: 'test', cd: 0 }));
  until(() => row[0].state === 'charge', 400);
  until(() => row[0].x - G.p.x < 34, 100); step(30, ['jump']); step(40);
  ok(hearts() === 3, 'drummers: a jump when the row is close clears all three');
  // how long the child has to press jump (standing still), and the easier ways out: walking or jumping away
  let n1 = 0;
  for (let k = 10; k <= 50; k++) {
    p = stage(6000, { noProps: true }); row = [0, 1, 2].map(i => put('tindrummer', 6160 + i * 24, { i, sq: 'test', cd: 0 }));
    until(() => row[0].state === 'charge', 400); step(k); step(26, ['jump']); step(80);
    if (hearts() === 3) n1++;
  }
  ok(n1 >= 15, `drummers: the jump on the spot works for ${n1} frames in a row (15 at least, a quarter of a second)`);
  p = stage(6000, { noProps: true }); row = [0, 1, 2].map(i => put('tindrummer', 6160 + i * 24, { i, sq: 'test', cd: 0 }));
  until(() => row[0].state === 'charge', 400); step(200, ['left']);
  ok(hearts() === 3, 'drummers: walking away when they charge is enough (the charge is 150 px long)');
  p = stage(6000, { noProps: true }); row = [0, 1, 2].map(i => put('tindrummer', 6160 + i * 24, { i, sq: 'test', cd: 0 }));
  step(300, ['fire']);
  ok(hearts() === 3 && row.every(e => e.dead || !G.enemies.includes(e)), 'drummers: shooting from the first frame topples the row before it arrives');

  // the spinning top
  p = stage(6000, { noProps: true }); let e = put('whirly', 6160, { cd: 0 });
  let warnAt = -1; hitAt = -1;
  for (let f = 0; f < 400 && hitAt < 0; f++) { step(1); if (warnAt < 0 && e.state === 'warn') warnAt = f; if (hearts() < 3) hitAt = f; }
  ok(warnAt >= 0 && hitAt - warnAt >= 40, `spinning top: it wobbles ${hitAt - warnAt} frames before it reaches a standing hero (40 at least)`);
  p = stage(6000, { noProps: true }); e = put('whirly', 6160, { cd: 0 });
  until(() => e.state === 'zip', 400); until(() => Math.abs(e.x - G.p.x) < 80, 100); step(26, ['jump']); step(60);
  ok(hearts() === 3, 'spinning top: a jump as it comes clears it');
  // how long the child has to press jump: every frame of the zip is tried
  let first = -1, lastOk = -1;
  for (let k = 0; k <= 46; k++) {
    p = stage(6000, { noProps: true }); e = put('whirly', 6160, { cd: 0 });
    until(() => e.state === 'zip', 400); step(k); step(26, ['jump']); step(70);
    if (hearts() === 3) { if (first < 0) first = k; lastOk = k; }
  }
  ok(lastOk - first + 1 >= 18, `spinning top: the jump works for ${lastOk - first + 1} frames in a row (18 at least, a third of a second)`);
  p = stage(6000, { noProps: true }); e = put('whirly', 6160, { cd: 0 });
  until(() => e.state === 'warn', 400); step(60, ['fire']);
  ok(hearts() === 3 && (e.dead || !G.enemies.includes(e)), 'spinning top: shooting it while it wobbles stops it');

  // the screen's edge: a hero pressed against the edge of a locked screen, the key held towards it. The robots that
  // come in there do not stop on top of him (where he could neither see nor shoot them): they walk past, turn and
  // attack from a step away, with their usual warning. (He cannot be hurt here: the test is where they stand.)
  for (const side of [1, -1]) {
    p = stage(6000, { noProps: true });
    G.locks.push({ at: G.cam.x, done: false, waves: [{ t: 'whirly', side, d: 205 }, { t: 'tindrummer', side, d: 240, i: 0 }, { t: 'tindrummer', side, d: 256, i: 1 }, { t: 'tindrummer', side, d: 272, i: 2 }, { t: 'ticktock', side, d: 290, cd: 300 }] });   // they come when he is at the edge
    g('dbg').god = true;
    const on = new Map(); let longest = 0, who = '', topWarned = false;
    for (let f = 0; f < 900; f++) {
      step(1, [side > 0 ? 'right' : 'left']);
      for (const q of G.enemies) {
        if (q.dead || !q.active) continue;
        if (q.type === 'whirly' && q.state === 'warn') topWarned = true;
        const idle = q.state === 'march' || q.state === 'drift' || q.state === 'walk';
        const n = idle && Math.abs(q.x - G.p.x) < 20 ? (on.get(q) || 0) + 1 : 0;
        on.set(q, n); if (n > longest) { longest = n; who = q.type; }
      }
    }
    g('dbg').god = false;
    const edge = Math.round(G.p.x - G.cam.x);
    ok((edge === 472 || edge === 8) && longest <= 70, `hero at the ${side > 0 ? 'right' : 'left'} edge of a locked screen: no robot stands on top of him (the longest was a ${who || 'robot'} for ${longest} frames, walking past)`);
    ok(topWarned, 'and the spinning top that came in beside him wobbles and attacks from a step away');
    G.locks.length = 0; G.enemies.length = 0;
  }

  // the train
  p = stage(5700, { keep: true }); G.enemies.length = 0; for (const l of G.locks) l.done = true;
  const got = until(() => G.p.ride && G.p.ride.type === 'toytrain', 200, ['right']);
  ok(got >= 0, 'walking into the toy train boards it');
  const tr = G.p.ride;
  e = put('ticktock', G.p.x + 150, { cd: 0 }); const d2 = put('tindrummer', G.p.x + 190, { cd: 0, sq: 'tt' });
  step(2, ['bomb']);
  ok(e.stun > 100 && d2.stun > 100, 'C: the whistle stuns every toy robot on the screen');
  const x1 = G.p.x; hero(x1); const hp0 = tr.hp;
  e.x = G.p.x + 20; step(60);
  ok(tr.hp === hp0 && hearts() === 3, 'a stunned robot hurts nobody');
  G.enemies.length = 0;
  const w = put('whirly', G.p.x + 120, { cd: 0 }); w.hp = 99;
  step(200);
  ok(tr.hp < hp0 && hearts() === 3, 'a hit on the train costs the train a plate, never a heart (' + tr.hp + ' of 5 left)');
  G.enemies.length = 0;
  step(1, ['down']); step(1, ['down', 'jump']); step(60);
  const parked = G.props.find(o => o.k === 'toytrain');
  ok(!G.p.ride && G.p.onGround && parked && parked.hp === tr.hp, 'Down+Z parks the train (it keeps its plates) and the hero stands beside it, with no key held');
  step(40, ['left']);
  ok(!G.p.ride && G.p.x < parked.x - 30, 'he can walk away from it to the left');
  const again = until(() => G.p.ride && G.p.ride.type === 'toytrain', 200, ['right']);
  ok(again >= 0 && G.p.ride.hp === tr.hp, 'and walking back into it boards it again');
  step(1, ['down']); step(1, ['down', 'jump']); step(60, ['left']);
  ok(!G.p.ride && G.p.x < G.props.find(o => o.k === 'toytrain').x - 30, 'Down+Z with Left held: out and away');
  until(() => G.p.ride && G.p.ride.type === 'toytrain', 200, ['right']);
  // the cork gun: 2 damage a cork
  G.enemies.length = 0; e = put('whirly', G.p.x + 120, { cd: 9999 }); e.hp = 4; const hpw = e.hp;
  until(() => e.hp < hpw || e.dead, 60, ['fire']);
  ok(hpw - e.hp === 2, 'a cork does 2 damage');
  // broken train: the hero is thrown clear, unhurt
  G.enemies.length = 0; G.p.ride.hp = 1; G.p.inv = 0; const w2 = put('whirly', G.p.x + 100, { cd: 0 }); w2.hp = 99;
  until(() => !G.p.ride, 300);
  ok(!G.p.ride && hearts() === 3 && G.p.inv > 0, 'the train breaks: the hero is thrown clear, unhurt, and safe for a moment');
  // the end of the line
  p = stage(5700, { keep: true }); G.enemies.length = 0; for (const l of G.locks) l.done = true;
  until(() => G.p.ride, 200, ['right']);
  const end = until(() => !G.p.ride, 1500, ['right']);
  ok(end > 0 && G.p.x > 7650 && G.props.some(o => o.k === 'trainend'), `full steam: the line ends at x ${Math.round(G.p.x)} after ${(end / 60).toFixed(1)} s, the hero gets out by himself`);
  const onRail = LEVEL.pows.map((o, i) => [o.x, i]).filter(q => q[0] > 5800 && q[0] < 7600);         // G.freed: the pets freed, by their place in the list
  ok(onRail.length === 2 && onRail.every(q => G.freed.has(q[1])), 'the two pets along the rail are freed by riding past them');

  // the paper plane: boards from the shelf, glides, Up keeps it up, a hit crumples it without a heart lost
  p = stage(6900, { noProps: false }); G.enemies.length = 0;
  const shelf = LEVEL.plats.find(q => q.t === 'shelf');
  G.p.x = shelf.x + 30; G.p.y = shelf.y; G.p.onGround = true; G.p.onPlat = shelf; G.p.vy = 0;
  const on = until(() => G.p.ride && G.p.ride.type === 'paperplane', 200, ['right']);
  ok(on >= 0, 'walking along the shelf to the paper plane boards it');
  const ya = G.p.y; step(120, ['up']); const upY = G.p.y - ya;
  ok(G.p.ride && upY < 30, `holding Up it sinks only ${upY.toFixed(0)} px in 2 s`);
  G.p.inv = 0; g('hurtPlayer')(); step(2);
  ok(!G.p.ride && hearts() === 3, 'a hit crumples the plane: the hero drops, no heart lost');
  p = stage(6900); G.enemies.length = 0;
  G.p.x = shelf.x + 30; G.p.y = shelf.y; G.p.onGround = true; G.p.onPlat = shelf; G.p.vy = 0;
  until(() => G.p.ride, 200, ['right']);
  const land = until(() => !G.p.ride, 900);
  ok(land > 0 && G.p.x < 8300 && hearts() === 3, `hands off, the plane lands by itself at x ${Math.round(G.p.x)} (before the hall at 8300)`);
  p = stage(6900); G.enemies.length = 0;
  G.p.x = shelf.x + 30; G.p.y = shelf.y; G.p.onGround = true; G.p.onPlat = shelf; G.p.vy = 0;
  until(() => G.p.ride, 200, ['right']);
  const land2 = until(() => !G.p.ride, 900, ['up']);
  ok(land2 > 0 && G.p.x < BOSS_AT + 100, `Up held all the way: it still comes down at x ${Math.round(G.p.x)}, before the King's hall locks`);
  // Down held: the plane dives to the floor and the hero is on foot again, unhurt
  p = stage(6900); G.enemies.length = 0;
  G.p.x = shelf.x + 30; G.p.y = shelf.y; G.p.onGround = true; G.p.onPlat = shelf; G.p.vy = 0;
  until(() => G.p.ride, 200, ['right']);
  const dive = until(() => !G.p.ride, 600, ['down']); step(40);
  ok(dive > 0 && dive < land && hearts() === 3 && G.p.onGround && Math.abs(G.p.y - FLOOR) < 2, `Down held: the plane is on the floor after ${dive} frames (${land} hands off), the hero walks on unhurt`);

  // Area 3 without the train: parked at once, then on foot all the way (a hero who cannot be hurt: he turns to the
  // nearest toy robot on the screen and shoots, walks right when there is none, hops now and then): the lock on the
  // way opens again, the buffer at the end of the line is no wall, the hall locks
  g('devStart')({ level: 10, x: 5700, hero: 0, god: true }); step(2);
  until(() => G.p.ride && G.p.ride.type === 'toytrain', 200, ['right']);
  step(1, ['down']); step(1, ['down', 'jump']); step(10);
  const lock3 = G.locks.find(l => !l.boss && l.at > 6000);
  let rode = 0, f3 = 0, lastX = G.p.x;                  // rode: px travelled on the train after the first parking
  for (; f3 < 9000 && !G.enemies.some(e => e.type === 'jackking'); f3++) {
    const near = G.enemies.filter(e => e.active && !e.dead && e.x > G.cam.x && e.x < G.cam.x + 480).sort((q, r) => Math.abs(q.x - G.p.x) - Math.abs(r.x - G.p.x))[0];
    const dir = near ? (near.x < G.p.x ? 'left' : 'right') : 'right';
    if (G.p.ride) { step(1, ['down']); step(1, ['down', 'jump']); rode += Math.abs(G.p.x - lastX); }       // walked into the parked train: out again
    else step(1, f3 % 50 < 47 ? (f3 % 37 < 12 ? [dir, 'jump', 'fire'] : [dir, 'fire']) : ['fire']);
    lastX = G.p.x;
  }
  ok(!G.p.ride && rode < 60 && lock3.done && G.p.x > 8400 && G.enemies.some(e => e.type === 'jackking'), `Area 3 on foot, the train left behind: the lock at ${lock3.at} opens again and the King's hall is reached after ${(f3 / 60).toFixed(0)} s (x ${Math.round(G.p.x)})`);

  // the block stairs can be climbed with ordinary jumps
  // (a jump from the foot of the stairs, then a jump from each block; Right is held all the way)
  const climb = x0 => {
    stage(x0); G.enemies.length = 0; let up = false, held = false;
    for (let f = 0; f < 500 && !up; f++) {
      const q = G.p, act = ['right'];
      if (q.onGround && held) held = false;                                  // let go of Z for a frame on landing
      else if (!q.onGround || q.onPlat || q.x > 6850) { act.push('jump'); held = true; }
      step(1, act); up = !!(G.p.ride && G.p.ride.type === 'paperplane') || !!(G.p.onPlat && G.p.onPlat.t === 'shelf');
    }
    return up;
  };
  ok(climb(6800) && climb(6840), 'the block stairs: Right held, a jump at the foot and one from each block gets up to the shelf');
}

// =====================================================================================================================
section('The tips: every yellow line can be read');
{
  const W = 480, READ = 100;                 // frames a tip is left alone before another may take its place
  const tipNow = () => { const t = G.texts.filter(q => q.c === '#ffe066' && q.y === 84 && q.t > 2).pop(); return t ? t.s : null; };
  // play n frames and list every tip in turn: its words, the frames it stood, and whether another one cut it off
  const watch = (n, actions, each) => {
    const list = []; let cur = null;
    for (let f = 0; f < n; f++) {
      step(1, actions); if (each) each(f);
      const s = tipNow();
      if (cur && s === cur.s) cur.n++;
      else { if (cur && s) cur.cut = true; cur = s ? { s, n: 1, cut: false } : null; if (cur) list.push(cur); }
    }
    return list;
  };
  const tell = list => list.map(q => `${q.s.split(/[!:]/)[0]} ${q.n}`).join(', ');
  // the playroom's start is where they crowd: the drummers come onto the screen, the arch shrinks the hero, the train
  // waits, a spinning top comes, and the train has keys of its own. A child walks through it in five seconds.
  stage(100);
  g('beginMission')(0, false); step(2); g('beginMission')(5300, false); g('dbg').god = true;      // a try whose tips are all due, from Area 3's checkpoint
  let list = watch(700, ['right', 'fire']);
  g('dbg').god = false;
  const has = w => list.some(q => q.s.startsWith(w));
  ok(has('DRUM ROLL') && has('ZAP') && has('RIDE THE TOY TRAIN') && has('X: CORKS'), `walking into the playroom brings its tips one after another (${tell(list)})`);
  const cutShort = list.filter(q => q.cut && q.n < READ);
  ok(list.length >= 4 && !cutShort.length, `and each stands ${READ} frames at least before the next takes its place` + (cutShort.length ? ` (cut short: ${tell(cutShort)})` : ''));
  // a tip that was waiting in line when the hero fell is due again after the fall
  g('beginMission')(0, false); step(2); g('beginMission')(5300, false); g('dbg').god = true;
  until(() => G.p.x >= 5405, 400, ['right']);
  const zapWaits = !said.has("ZAP! YOU'RE TOY-SIZED!") || tipNow() !== "ZAP! YOU'RE TOY-SIZED!";
  g('beginMission')(5300, false); step(2); said.clear();
  list = watch(260, ['right']);
  g('dbg').god = false;
  ok(zapWaits && list.some(q => q.s.startsWith('ZAP') && q.n >= READ), 'a tip that waited in line when the hero fell is said after the fall (ZAP! at the arch)');
  // a robot whose tip has been said does not keep the later tips away: a Flurry stays on the screen, a Bobble comes
  g('beginMission')(0, false); step(2); said.clear();
  G.enemies.length = 0; for (const l of G.locks) l.done = true; hero(400);
  const fl = put('flurry', 600, { cd: 99999 });
  step(200);
  const ballSaid = said.has('SHOOT THE SNOWBALLS!');
  let e = put('bobble', 700, { cd: 0 });
  until(() => e.x < G.cam.x + W - 12, 300); step(4);
  const flurryThere = !fl.dead && fl.x > G.cam.x + 8 && fl.x < G.cam.x + W - 8;
  ok(ballSaid && flurryThere && tipNow() === 'LOOK UP!  UP + X SHOOTS THE BLIMP', 'with a Flurry still on the screen (its tip said), the first Bobble brings LOOK UP! all the same');
  until(() => e.state === 'warn', 700); step(3);
  ok(e.state === 'warn' && tipNow() === 'WALK OUT OF THE RING!', 'and its first ring brings WALK OUT OF THE RING! while the ring is there');
  // a line that is wiped off the screen with everything else must not hold the next one up for ever
  g('beginMission')(0, false); step(2); stage(640); step(3);
  const iceUp = tipNow() === 'ICE IS SLIPPERY!';
  G.texts = []; put('flurry', 800, { cd: 99999 }); step(3);
  ok(iceUp && tipNow() === 'SHOOT THE SNOWBALLS!', 'a tip wiped off the screen while it was being read does not hold the next one up');
  // the first Bobble a child meets is the last wave of the village's lock. Over a hero who stands at the very edge it
  // comes in by, it must still be seen for a while before its first ring, so that both of its tips can be read
  g('beginMission')(0, false); step(2);                            // every tip is due again
  let p = stage(700, { keep: true }); G.enemies.length = 0; said.clear(); g('dbg').god = true;
  const lock = LEVEL.locks.find(l => l.at === 800);
  let seenAt = -1, warnAt = -1, lookAt = -1, ringTipAt = -1;
  for (let f = 0; f < 1600 && ringTipAt < 0 && !(warnAt >= 0 && f > warnAt + 60); f++) {
    step(1, ['right']);
    for (const q of G.enemies) if (q.type !== 'bobble' && !q.dead) { q.dead = true; }
    const b = robot('bobble');
    if (b && seenAt < 0 && b.x < G.cam.x + W - 8) seenAt = f;
    if (b && warnAt < 0 && b.state === 'warn') warnAt = f;
    if (lookAt < 0 && tipNow() === 'LOOK UP!  UP + X SHOOTS THE BLIMP') lookAt = f;
    if (tipNow() === 'WALK OUT OF THE RING!') ringTipAt = f;
  }
  g('dbg').god = false;
  ok(seenAt >= 0 && G.p.x > G.cam.x + W - 12 && warnAt - seenAt >= READ, `the lock's Bobble over a hero at the edge it comes in by: on the screen ${warnAt - seenAt} frames before its first ring (${READ} at least)`);
  ok(lookAt >= 0 && lookAt - seenAt <= 2 && ringTipAt >= 0 && ringTipAt - warnAt <= 2, `LOOK UP! shows as it comes in (${lookAt - seenAt} frames), WALK OUT OF THE RING! with the ring (${ringTipAt - warnAt} frames)`);
}

// =====================================================================================================================
section('The Jack-in-the-Box King');
{
  const king = () => G.enemies.find(e => e.type === 'jackking'), crank = () => G.enemies.find(e => e.type === 'jackcrank');
  // a fight that has just begun: the King idle in his box, the hero 150 px in front of him
  function fight(o = {}) {
    g('devStart')({ level: 10, x: BOSS_AT + 180, hero: 0, god: false });
    if (g('STORY').briefing()) step(1, ['enter']);
    step(2);
    G.enemies.forEach(e => { if (e.type !== 'jackking' && e.type !== 'jackcrank') e.dead = true; });
    until(() => king(), 400, ['right']);                                      // the hall locks as the hero walks in
    until(() => king() && king().state === 'idle', 700);
    const K = king(); K.wait = o.wait ?? 9999; K.st = 0;
    hero(K.x - (o.d ?? 150)); G.p.hearts = 3; G.p.inv = 0;
    return K;
  }
  let K = fight();
  ok(K && K.x - G.cam.x === KG.X && G.p.x < K.x - 40, 'the box slides in and pushes the hero in front of it; the fight starts with the crank facing him');
  ok(G.texts.some(t => /CRANK/.test(t.s)) && K.arrow > 0, 'the fight opens with the tip and an arrow on the crank');
  // a child who keeps walking right while he arrives does not end up behind his box (in the gap at the wall)
  g('devStart')({ level: 10, x: BOSS_AT + 180, hero: 0, god: false }); step(2);
  until(() => king() && king().state === 'idle', 1200, ['right']); K = king();
  ok(K && K.state === 'idle' && G.p.x < K.x - 40, `holding Right all through his entrance: the hero is still in front of the box (${K ? Math.round(G.p.x - K.x) : '?'} px)`);
  K = fight();
  // armour and crank
  const dmg = g('damageEnemy');
  let hp = K.hp; G.pb.length = 0;
  hero(K.x - 150); step(1, ['jump']); step(14, ['jump']);            // shots from the top of a jump fly over the crank zone
  dmg(K, 5);
  ok(K.hp === hp, 'a hit on the box itself does nothing (armour)');
  hero(K.x - 150); hp = K.hp;
  const jam = until(() => K.state === 'dizzy', 400, ['fire']);
  ok(jam > 0 && hp - K.hp >= KG.JAM && hp - K.hp <= KG.JAM + 2, `standing and shooting the crank: ${hp - K.hp} damage, jammed after ${(jam / 60).toFixed(1)} s`);
  until(() => K.flop >= 1, 30); hp = K.hp; dmg(K, 3);
  ok(hp - K.hp === 6, 'dizzy: every hit counts double');
  ok(g('ebox')(crank()).y > FLOOR, 'dizzy: the crank cannot be shot (his head hangs in front of it)');
  const diz = until(() => K.state !== 'dizzy', 400);
  ok(diz >= KG.DIZZY - 40, `he stays dizzy ${diz + 14} frames`);
  until(() => K.state === 'popDown', 200);
  ok(K.state === 'popDown', 'after being dizzy he always hides in his box first');

  // POP!: the shadow follows, stops, then KG.POP_WARN frames of warning. Standing still is hit; walking away is not.
  K = fight({ wait: 5 }); K.force = 'pop';
  until(() => K.state === 'under', 200);
  const follow = until(() => K.state === 'popWarn', 300), warn = until(() => K.state === 'popUp', 300);
  step(14);
  ok(follow >= KG.POP_FOLLOW - 2 && warn >= KG.POP_WARN && hearts() === 2, `POP!: the shadow follows ${follow} frames, warns ${warn} more; a hero who stands still loses one heart`);
  K = fight({ wait: 5 }); K.force = 'pop';
  until(() => K.state === 'popWarn', 500); const left = G.p.x - G.cam.x > 240;
  until(() => K.state === 'popOut', 200, [left ? 'left' : 'right']); step(40);
  ok(hearts() === 3, 'POP!: walking out of the ring when it turns fast is enough');
  // how long a child standing in the middle of the ring has to start walking, once it turns fast
  let popLate = -1;
  for (let k = 0; k <= KG.POP_WARN; k += 2) {
    K = fight({ wait: 5 }); K.force = 'pop';
    until(() => K.state === 'popWarn', 500); const lf = G.p.x - G.cam.x > 240; step(k);
    until(() => K.state === 'popOut', 200, [lf ? 'left' : 'right']); step(40);
    if (hearts() === 3) popLate = k; else break;
  }
  ok(popLate >= 30, `POP!: he can still walk out when he starts ${popLate} frames after the ring turned fast (half a second at least)`);
  ok(K.x - G.cam.x >= 90 && K.x - G.cam.x <= 480 - 90, 'the box never comes up closer than 90 px to a wall (room on both sides)');
  ok((G.p.x - K.x) * K.facing > 0, 'he comes up facing the hero (the crank on his side)');
  // in a corner: the hero at the left wall
  K = fight({ wait: 5 }); K.force = 'pop'; hero(G.cam.x + 12);
  until(() => K.state === 'popOut', 600); step(40);
  ok(hearts() === 3 && G.p.x >= G.cam.x + 8 && G.p.x < K.x - 40, 'a hero in the corner is not hit and not squeezed: the box stops 90 px from the wall');

  // a hero who stays in the corner: the King does not POP beside him for ever; he moves off and throws his drummers
  for (const side of [-1, 1]) {
    K = fight({ wait: 5 }); K.force = 'pop'; K.x = G.cam.x + (side < 0 ? 100 : 380);        // he begins close to that corner
    const corner = () => G.cam.x + (side < 0 ? 12 : 468);
    let tossAt = -1, tossGap = 0, pops = 0, was = '';
    for (let f = 0; f < 1500 && tossAt < 0; f++) {
      G.p.x = corner(); G.p.vx = 0; G.p.inv = 0; step(1);
      if (K.state === 'popUp' && was !== 'popUp') pops++;
      was = K.state;
      if (K.state === 'tossWarn') { tossAt = f; tossGap = Math.abs(K.x - G.p.x); }
    }
    ok(tossAt > 0 && pops <= 2 && tossGap >= 150 && hearts() === 3, `hero in the ${side < 0 ? 'left' : 'right'} corner: after ${pops} POPs the King stands ${Math.round(tossGap)} px off and throws drummers; the corner cost no heart`);
    ok(K.tg.length >= 1 && K.tg.every(x => Math.abs(x - G.p.x) >= 30 && x > G.cam.x + 16 && x < G.cam.x + 464), `and they land in front of him (${K.tg.map(x => Math.round(x - G.p.x)).join(', ')} px), not on him`);
  }

  // TOY TOSS: the rings are never on the hero; standing still is not hit by the landing; at most three drummers
  K = fight({ wait: 5 });
  until(() => K.state === 'tossWarn', 100);
  const px = G.p.x, tg = [...K.tg];
  ok(tg.length === 2 && tg.every(x => Math.abs(x - px) >= 30), `TOY TOSS: rings at ${tg.map(x => Math.round(x - px)).join(' and ')} px from the hero, never on him`);
  const warnT = until(() => G.eb.some(b => b.k === 'tossdrum'), 200), fly = until(() => G.enemies.some(e => e.kid), 300);
  ok(warnT >= KG.TOSS_WARN && fly >= 60 && hearts() === 3, `TOY TOSS: ${warnT} frames of warning, ${fly} in the air; a hero who stands still is not hit by the landing`);
  K.wait = 9999; G.enemies.filter(e => e.kid).forEach(e => { e.cd = 9999; });
  K.st = 9990; K.wait = 5; K.n = 0; until(() => K.state === 'tossWarn', 100); until(() => K.state === 'idle', 300); step(80);
  K.st = 0; K.wait = 5; K.n = 0; until(() => K.state !== 'idle', 100); until(() => K.state === 'idle' || K.state === 'under', 300); step(80);
  ok(G.enemies.filter(e => e.kid && !e.dead).length <= KG.KIDS, 'never more than three of his drummers at once (' + G.enemies.filter(e => e.kid && !e.dead).length + ')');
  // a drummer in the air can be shot down
  K = fight({ wait: 5 });
  until(() => G.eb.some(b => b.k === 'tossdrum'), 300);
  const b = G.eb.find(q => q.k === 'tossdrum'); G.pb.push({ x: b.x - 6, y: b.y, vx: 6, vy: 0, dmg: 1, life: 10 }); step(2);
  ok(!G.eb.includes(b) || b.life <= 0, 'a drummer in the air can be shot down');

  // the box breaks at half his health: he is safe meanwhile, a heart drops, drummers in the air are dropped
  K = fight(); G.eb.push({ k: 'tossdrum', x: K.x - 100, y: 100, vx: 0, vy: 0, g: 0.1, life: 200, tx: K.x - 100, sq: 'z', t: 0 });
  K.hp = K.max / 2 + 1; K.viaCrank = true; dmg(K, 2); K.viaCrank = false; step(2);
  ok(K.state === 'break' && K.inv && !G.eb.some(q => q.k === 'tossdrum'), 'half his health: the box cracks, he cannot be hurt, drummers in the air are gone');
  until(() => K.ph === 2 && !K.inv, 200);
  ok(K.ph === 2 && G.items.some(i => i.k === 'heart') && !crank(), 'the box falls apart: a heart drops out, the crank is gone, he stands on his spring');

  // BOING: the ring is where the hero stands when he squats; standing still is hit; walking away is not
  until(() => K.state === 'hop', 200); const ring = K.tx, hx = G.p.x;
  ok(Math.abs(ring - hx) < 3, 'BOING: the ring is where the hero stood when the King squatted');
  until(() => K.state !== 'hop', 100); step(3);
  ok(hearts() === 2, 'BOING: a hero who stands in the ring loses one heart');
  G.p.inv = 0; G.p.hearts = 3; hero(G.p.x);
  until(() => K.state === 'hopWait' && K.st === 2, 600); const away = K.tx > G.cam.x + 240 ? 'left' : 'right';
  until(() => K.state !== 'hopWait' && K.state !== 'hop', 300, [away]); step(3);
  ok(hearts() === 3, 'BOING: walking out of the ring avoids it (44 frames of squat, 46 in the air)');
  hero(K.x + 4); step(30);
  ok(hearts() === 3 && Math.abs(G.p.x - K.x) >= 20, 'touching him on the floor does not hurt; he moves the hero off his foot');
  // BOING at a wall: a hero between the King and the wall is not walled in. While the King squats he can walk out past
  // the King's foot (he does not have to wait for the take-off), also when he only starts half a second into the squat.
  for (const side of [-1, 1]) for (const late of [0, 30]) {
    K = fight(); K.ph = 2; K.sl = 30; K.hy = 0; K.inv = false; K.hopN = 0; K.sink = 0; K.flop = 0;
    G.enemies.forEach(q => { if (q.type === 'jackcrank') q.dead = true; });
    K.x = G.cam.x + (side < 0 ? 30 : 450); hero(G.cam.x + (side < 0 ? 8 : 472)); G.p.hearts = 3; G.p.inv = 0;
    K.state = 'hopWait'; K.st = 0;
    const out = side < 0 ? 'right' : 'left';
    step(late);
    until(() => K.state === 'hop', 100, [out]);
    const past = (G.p.x - K.x) * -side;                       // how far past the King's middle he is at the take-off
    until(() => K.state !== 'hop', 100, [out]); step(3);
    ok(hearts() === 3 && (G.p.x - K.x) * -side > KG.LAND && (late || past > 20), `BOING with the hero between the King and the ${side < 0 ? 'left' : 'right'} wall: walking out ${late ? late + ' frames into the squat' : 'at once'} gets him clear (${late ? '' : Math.round(past) + ' px past the King before he takes off, '}${Math.round(Math.abs(G.p.x - K.x))} px away at the landing)`);
  }
  // and the wall is no trap for whoever lets go of the key: after a walk of a third of a second into the King's foot
  // he is already on the open side
  K = fight(); K.ph = 2; K.sl = 30; K.hy = 0; K.inv = false; K.hopN = 0; K.sink = 0; K.flop = 0;
  G.enemies.forEach(q => { if (q.type === 'jackcrank') q.dead = true; });
  K.x = G.cam.x + 30; hero(G.cam.x + 8); G.p.inv = 0; K.state = 'hopWait'; K.st = 0;
  step(22, ['right']); step(10);
  ok(G.p.x > K.x + 20, `BOING at the wall: 22 frames of walking into the King's foot and letting go: the hero stands on the open side (${Math.round(G.p.x - K.x)} px from his middle)`);
  // WIND UP
  G.p.inv = 9999;
  until(() => K.state !== 'wind', 400); until(() => K.state === 'wind', 900); hp = K.hp; dmg(K, 4);      // a WIND UP from its first frame
  ok(hp - K.hp === 8 && K.mood === 'back' && said.has('HE IS WINDING UP: SHOOT THE KEY!'), 'WIND UP: he turns his back, every hit counts double, the tip said so the first time');
  const wind = until(() => K.state !== 'wind', 400);
  ok(wind >= KG.WIND - 30, `WIND UP lasts ${wind} frames`);

  // WIND UP with the hero on his last heart: a heart falls out beside the King, on the hero's side, at most one every
  // ten seconds. With two hearts there is none. (Whoever walks out of the rings never sees it.)
  const toWind = () => { K.hopN = KG.HOPS - 1; K.state = 'hopWait'; K.st = 0; until(() => K.state === 'wind', 200, [G.p.x > G.cam.x + 240 ? 'left' : 'right']); step(2); };   // he walks out of the ring
  const heartsDown = () => G.items.filter(i => i.k === 'heart');
  for (const h of [2, 1]) {
    K = fight(); K.ph = 2; K.sl = 30; K.hy = 0; K.inv = false; K.sink = 0; K.flop = 0; K.hp = K.max / 2;
    G.enemies.forEach(q => { if (q.type === 'jackcrank') q.dead = true; });
    G.items.length = 0; G.p.hearts = h; G.p.inv = 9999;
    toWind();
    const it = heartsDown()[0];
    ok(heartsDown().length === (h === 1 ? 1 : 0) && (!it || (it.x - K.x) * (G.p.x - K.x) > 0 && Math.abs(it.x - K.x) <= Math.abs(G.p.x - K.x)), h === 1 ? `WIND UP with the hero on his last heart: a heart falls out between the King and him (${it ? Math.round(Math.abs(it.x - K.x)) : '?'} px from the King, the hero ${Math.round(Math.abs(G.p.x - K.x))} px)` : 'WIND UP with two hearts left: no heart');
  }
  G.items.length = 0; G.p.hearts = 1; G.p.inv = 9999; const t0 = G.time;
  toWind();
  ok(heartsDown().length === 0 && G.time - t0 < 600, `the next WIND UP, ${((G.time - t0) / 60).toFixed(1)} s later: no second heart yet`);
  step(600); G.p.hearts = 1; G.p.inv = 9999; toWind();
  ok(heartsDown().length === 1, 'ten seconds on, still on the last heart: the next WIND UP drops one again');
  // a hero who stands right beside the King (the landing has just hit him): the heart falls where he is, not behind him
  G.items.length = 0; step(600); G.p.hearts = 1; G.p.inv = 9999;
  K.hopN = KG.HOPS - 1; K.state = 'hopWait'; K.st = 0; until(() => K.state === 'hop', 100); hero(K.tx + 18); G.p.inv = 9999; until(() => K.state === 'wind', 100); step(2);
  const offH = heartsDown()[0] ? Math.abs(heartsDown()[0].x - G.p.x) : 99; step(60);
  ok(offH < 6 && hearts() === 2, `a hero 18 px from the King at the WIND UP: the heart falls on him (${Math.round(offH)} px off) and he has two again without a step`);

  // beaten: by a grenade, in the air, with the hero falling on his last life
  K = fight(); K.hp = 20; K.ph = 2; K.sl = 30; K.inv = false; K.state = 'hopWait'; K.st = 0; G.enemies.forEach(e => { if (e.type === 'jackcrank') e.dead = true; });
  until(() => K.state === 'hop' && K.hy > 60, 300);
  const kid = put('tindrummer', G.p.x + 60, { cd: 9999, sq: 'q' }); kid.kid = true;
  G.eb.push({ k: 'tossdrum', x: K.x - 100, y: 100, vx: 0, vy: 0, g: 0.1, life: 200, tx: K.x - 100, sq: 'z', t: 0 });
  G.lives = 1; G.p.inv = 0; G.p.hearts = 1; g('hurtPlayer')();
  g('blast')(K.x, FLOOR - K.hy - 40, 30, 60, 'player');
  ok(K.dying && G.winT > 0 && G.lives === 2, 'beaten in the air by a blast while the hero falls on his last life: the win stands, a life is given back');
  ok((kid.dead || !G.enemies.includes(kid)) && !G.eb.some(q => q.k === 'tossdrum'), 'his drummers topple, the one in the air is gone');
  const score0 = G.score; step(5); g('damageEnemy')(K, 50);
  ok(G.score === score0, 'he cannot be beaten twice');
  const won = until(() => G.state === 'win', 500);
  ok(won > 0 && won <= 362, `the mission is won ${won} frames after the last hit`);
  // beaten in his box by one big hit (no part 2): still a clean win
  K = fight(); K.viaCrank = true; dmg(K, 9999); K.viaCrank = false;
  ok(K.dying && K.ph === 1, 'beaten in his box by one enormous hit');
  ok(until(() => G.state === 'win', 500) > 0, 'that too ends in the win screen');
  // beaten while he is under the floor cannot happen: nothing reaches him there
  K = fight({ wait: 5 }); K.force = 'pop'; until(() => K.state === 'under', 200); hp = K.hp;
  g('blast')(K.x, FLOOR - 4, 40, 50, 'player'); dmg(K, 50); step(2);
  ok(K.hp === hp, 'under the floor nothing reaches him (a grenade on his shadow does nothing)');

  // a continue: he comes back with the health he had (75 % at most, 25 % at least)
  K = fight(); K.viaCrank = true; dmg(K, Math.round(K.max * 0.6)); K.viaCrank = false; step(3);
  const kept = king().hp;
  G.lives = 1; G.p.inv = 0; G.p.hearts = 1; g('hurtPlayer')();
  until(() => G.state === 'over', 400);
  step(40); step(1, ['enter']); step(3);
  ok(G.state === 'play' && G.continues === 1, 'game over, Enter: the fight starts again from the hall');
  until(() => king(), 900, ['right']);
  ok(king() && king().hp === kept, `after a continue he has the health he had (${kept} of ${king() && king().max})`);
  until(() => king().state !== 'intro', 700); step(3);
  ok(king().state === 'break' || king().ph === 2, 'and with less than half of it left he comes without his box');
}

// =====================================================================================================================
ok(!game.errors.length, 'no errors ' + game.errors.slice(0, 3).join(' | '));
ok(!game.warnings.length, 'no warnings ' + game.warnings.slice(0, 3).join(' | '));
console.log(fails ? fails + ' of ' + count + ' FAILED' : 'ALL ' + count + ' OK');
process.exit(fails ? 1 : 0);
