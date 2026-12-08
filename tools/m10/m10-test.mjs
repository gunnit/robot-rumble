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
section('Skid, the wind-up penguin: he slides on his belly (jump)');
{
  const SKID = L10.SKID || {};
  const have = !!g('ENEMY_TYPES').skid;
  ok(have, 'Skid is in the game (ENEMY_TYPES.skid)');
  if (have) {
    // he waddles up, shows flippers and yellow eyes, then slides: only the slide hurts
    let p = stage(400), e = put('skid', 470, { cd: 0 });
    let warnAt = -1, slideAt = -1, hitAt = -1, early = false;
    for (let f = 0; f < 300 && hitAt < 0; f++) { step(1); if (warnAt < 0 && e.state === 'warn') warnAt = f; if (slideAt < 0 && e.state === 'slide') slideAt = f; if (hearts() < 3) { hitAt = f; if (slideAt < 0) early = true; } }
    ok(warnAt >= 0 && slideAt - warnAt >= 40 && !early, `Skid: flippers up and yellow eyes ${slideAt - warnAt} frames before he slides (40 at least), and nothing hurts before the slide`);
    ok(hitAt > 0 && hearts() === 2, 'Skid: a hero who stands still is hit by the slide, one heart');
    // the way out he teaches: jump as he slides. How late may the jump come?
    let first = -1, last = -1;
    for (let k = 0; k <= 30; k += 2) {
      p = stage(400); e = put('skid', 470, { cd: 0 });
      until(() => e.state === 'slide', 300); step(k); step(24, ['jump']); step(70);
      if (hearts() === 3) { if (first < 0) first = k; last = k; } else if (first >= 0) break;
    }
    ok(first === 0 && last >= 12, `Skid: a jump when he starts to slide clears him, and so does one up to ${last} frames later (12 at least)`);
    // on snow the slide is short: walking away when his eyes turn yellow is enough
    p = stage(400); e = put('skid', 470, { cd: 0 });
    until(() => e.state === 'warn', 300); step(140, ['left']);
    ok(hearts() === 3, 'Skid on snow: walking away when his eyes turn yellow leaves him short');
    // two shots while he warns
    p = stage(400); e = put('skid', 470, { cd: 0 });
    until(() => e.state === 'warn', 300);
    const shot = until(() => e.dead || !G.enemies.includes(e), 40, ['fire']);
    ok(shot >= 0 && shot < 40 && hearts() === 3, `Skid: shot while he warns, he is beaten in ${shot} frames, before he slides`);
    // waddling and resting he hurts nobody
    p = stage(400); e = put('skid', 430, { cd: 9999 });
    step(150);
    ok(hearts() === 3 && e.state !== 'slide', 'Skid: touching him while he waddles does not hurt');
    p = stage(400); e = put('skid', 470, { cd: 0 });
    until(() => e.state === 'slide', 300); step(24, ['jump']); until(() => e.state === 'rest', 200);
    const rested = until(() => e.state !== 'rest', 300);
    hero(e.x); step(3);
    ok(rested >= 40 && hearts() === 3, `Skid: after the slide he lies still for ${rested} frames (40 at least)`);
    // on snow a short way, on ice a long way
    const slideLen = (hx, ex) => {
      stage(hx); const s = put('skid', ex, { cd: 0 }); g('dbg').god = true;
      until(() => s.state === 'slide', 300); const x0 = s.x; until(() => s.state !== 'slide', 400); g('dbg').god = false;
      return Math.abs(s.x - x0);
    };
    const snow = slideLen(400, 470), ice = slideLen(1390, 1460);
    ok(L10.iceAt(1400) && !L10.iceAt(430) && snow >= 80 && snow <= 130 && ice >= snow + 80, `Skid: he slides ${Math.round(snow)} px on snow and ${Math.round(ice)} px on the long ice`);
    // on the ice the hero cannot step away fast: the jump still clears him
    p = stage(1390); e = put('skid', 1460, { cd: 0 });
    until(() => e.state === 'slide', 300); step(24, ['jump']); step(90);
    ok(hearts() === 3, 'Skid on the ice: a jump as he slides clears him');
    // he stays on the screen and never slides out of it
    p = stage(400); e = put('skid', 470, { cd: 0 }); g('dbg').god = true;
    let out = false;
    for (let f = 0; f < 700; f++) { step(1); if (e.x < G.cam.x + 8 || e.x > G.cam.x + 472) out = true; }
    g('dbg').god = false;
    ok(!out, 'Skid: in 700 frames he never leaves the screen');
    ok(SKID.WARN >= 40, `Skid: the warning is ${SKID.WARN} frames`);
  }
}

// =====================================================================================================================
section('Sir Snap, the nutcracker: he spits walnuts at head height (duck)');
{
  const SNAP = L10.SNAP || {};
  const have = !!g('ENEMY_TYPES').sirsnap && !!g('EB_TYPES').walnut10;
  ok(have, 'Sir Snap and his walnut are in the game (ENEMY_TYPES.sirsnap, EB_TYPES.walnut10)');
  if (have) {
    const nuts = () => G.eb.filter(b => b.k === 'walnut10');
    // the jaw opens with yellow eyes, then one walnut leaves, slowly, at head height
    let p = stage(400), e = put('sirsnap', 560, { cd: 0 });
    let warnAt = -1, spitAt = -1, hitAt = -1, h = 0, x0 = e.x;
    for (let f = 0; f < 500 && hitAt < 0; f++) { step(1); if (warnAt < 0 && e.state === 'warn') warnAt = f; if (spitAt < 0 && nuts().length) { spitAt = f; h = groundAt(nuts()[0].x) - nuts()[0].y; } if (hearts() < 3) hitAt = f; }
    ok(warnAt >= 0 && spitAt - warnAt >= 40, `Sir Snap: his jaw is open and his eyes are yellow ${spitAt - warnAt} frames before the walnut leaves (40 at least)`);
    ok(hitAt - spitAt >= 60 && hearts() === 2, `Sir Snap: the walnut flies ${hitAt - spitAt} frames to a hero who stands 160 px away, and costs him one heart`);
    ok(h > 27 && h < 33, `Sir Snap: the walnut flies ${h.toFixed(0)} px over the floor, at the head of a standing hero`);
    ok(Math.abs(e.x - x0) < 1, 'Sir Snap: he stands his ground (he has not moved)');
    // the way out he teaches: duck. Late ducks count too
    let late = -1;
    for (let k = 0; k <= 80; k += 4) {
      p = stage(400); e = put('sirsnap', 560, { cd: 0 });
      until(() => nuts().length, 500); step(k); step(140, ['down']);
      if (hearts() === 3) late = k; else break;
    }
    ok(late >= 60, `Sir Snap: a hero who ducks up to ${late} frames after the walnut left is not hit (60 at least)`);
    p = stage(400); e = put('sirsnap', 560, { cd: 0 });
    until(() => nuts().length, 500); const nut = nuts()[0];
    until(() => nut.x < G.p.x - 20, 300, ['down']);
    ok(hearts() === 3 && nut.life > 0, 'Sir Snap: the walnut flies on over a ducking hero');
    // the rule: a ducking hero is never hit by a walnut, wherever it is
    let rule = true, cases = 0;
    for (let hh = 2; hh <= 40; hh += 2) for (const dx of [-14, -6, 0, 6, 14, 30]) {
      cases++;
      p = stage(400); step(3, ['down']);
      G.eb.push({ k: 'walnut10', x: p.x + dx, y: p.y - hh, vx: dx > 0 ? -1.7 : 1.7, vy: 0, life: 60 });
      step(40, ['down']);
      if (hearts() < 3) rule = false;
    }
    ok(rule && cases === 120, `the rule: a ducking hero is never hit by a walnut, at any height and from either side (${cases} cases)`);
    p = stage(400); G.eb.push({ k: 'walnut10', x: p.x + 30, y: p.y - 30, vx: -1.7, vy: 0, life: 60 }); step(40);
    ok(hearts() === 2, 'and the same walnut hits him when he stands (the rule is what saves him)');
    // three walnuts in a row, ducking all the time: he can also be shot from down there
    p = stage(400); e = put('sirsnap', 560, { cd: 0 }); e.hp = 999;
    let spat = 0, had = 0;
    for (let f = 0; f < 700; f++) { step(1, ['down']); if (nuts().length > had) spat++; had = nuts().length; }
    ok(spat >= 3 && hearts() === 3, `Sir Snap: ${spat} walnuts in a row pass over a hero who stays down`);
    p = stage(400); e = put('sirsnap', 560, { cd: 9999 });
    const duckShot = until(() => e.dead || !G.enemies.includes(e), 200, ['down', 'fire']);
    ok(duckShot >= 0 && e.max === 5, `Sir Snap: a ducking hero's shots beat him (5 hits, ${duckShot} frames)`);
    // the second way: jump over it
    let jumps = 0;
    for (let k = 0; k <= 90; k += 2) {
      p = stage(400); e = put('sirsnap', 560, { cd: 0 });
      until(() => nuts().length, 500); step(k); step(24, ['jump']); step(80);
      if (hearts() === 3) jumps++;
    }
    ok(jumps >= 5, `Sir Snap: a jump clears the walnut in a window of about ${jumps * 2} frames (10 at least)`);
    // the third: shoot it out of the air. A standing shot passes under it (that is why he asks for a duck);
    // a shot from a hop meets it
    p = stage(400); G.eb.push({ k: 'walnut10', x: p.x + 150, y: p.y - SNAP.H, vx: -1.7, vy: 0, life: 200 }); step(120, ['fire']);
    ok(SNAP.H - 19 > 8 && hearts() === 2, `Sir Snap: the walnut flies ${SNAP.H} px up; a standing shot leaves the gun 19 px up and passes under it (a hero who only stands and shoots is hit)`);
    p = stage(400); G.eb.push({ k: 'walnut10', x: p.x + 90, y: p.y - SNAP.H, vx: -1.7, vy: 0, life: 200 });
    step(2, ['jump']); step(1, ['jump', 'fire']); step(30, ['jump']);
    ok(!nuts().length && hearts() === 3, 'Sir Snap: a shot fired from a hop breaks the walnut');
    // touching him does not hurt, and he turns to a hero who has walked past
    p = stage(400); e = put('sirsnap', 404, { cd: 9999 }); step(60);
    ok(hearts() === 3, 'Sir Snap: touching him does not hurt');
    p = stage(400); e = put('sirsnap', 330, { cd: 0 });
    until(() => nuts().length, 500);
    ok(nuts()[0].vx > 0, 'Sir Snap: with the hero behind him he turns round and spits that way');
  }
}

// =====================================================================================================================
section('Nesty, the nesting doll: three dolls in one');
{
  const NEST = L10.NEST || {};
  const have = !!g('ENEMY_TYPES').nesty;
  ok(have, 'Nesty is in the game (ENEMY_TYPES.nesty)');
  if (have) {
    const dolls = () => G.enemies.filter(e => e.type === 'nesty' && !e.dead);
    // each doll walks up, wobbles with yellow eyes, then bumps with a short hop: only the hop hurts
    for (const size of [0, 1, 2]) {
      const name = ['the big doll', 'the middle doll', 'the baby'][size];
      let p = stage(400), e = put('nesty', 470, { cd: 0, size });
      let warnAt = -1, hopAt = -1, hitAt = -1, early = false;
      for (let f = 0; f < 400 && hitAt < 0; f++) { step(1); if (warnAt < 0 && e.state === 'warn') warnAt = f; if (hopAt < 0 && e.state === 'hop') hopAt = f; if (hearts() < 3) { hitAt = f; if (hopAt < 0) early = true; } }
      ok(warnAt >= 0 && hopAt - warnAt >= 36 && !early && hearts() === 2, `Nesty, ${name}: yellow eyes and a wobble ${hopAt - warnAt} frames before the hop (36 at least); a hero who stands still loses one heart`);
      let late = -1;
      for (let k = 0; k <= 30; k += 2) {
        p = stage(400); e = put('nesty', 470, { cd: 0, size });
        until(() => e.state === 'warn', 300); step(k); step(90, ['left']);
        if (hearts() === 3) late = k; else break;
      }
      ok(late >= 12, `Nesty, ${name}: stepping back up to ${late} frames after the eyes turn yellow avoids the hop (12 at least)`);
      p = stage(400); e = put('nesty', 470, { cd: 0, size });
      until(() => e.state === 'hop', 300); step(24, ['jump']); step(50);
      ok(hearts() === 3, `Nesty, ${name}: a jump as it hops clears it`);
    }
    let p = stage(400), e = put('nesty', 430, { cd: 9999 });
    step(150);
    ok(hearts() === 3, 'Nesty: touching her while she walks does not hurt');
    // beat the big one and the middle one hops out, then the baby: three dolls, six pistol shots
    p = stage(400); e = put('nesty', 520, { cd: 9999 });
    const seen = [], score0 = G.score;
    let fired = 0, pb0 = 0, hurtInPop = false;
    for (let f = 0; f < 400 && (dolls().length || f < 5); f++) {
      step(1, ['fire']);
      for (const d of dolls()) { if (!seen.includes(d)) { seen.push(d); d.cd = 9999; } if (d.state === 'pop' && hearts() < 3) hurtInPop = true; }
    }
    ok(seen.length === 3 && seen.map(d => d.size).join() === '0,1,2' && !dolls().length, `Nesty: beaten, the big doll lets out the middle one and that one the baby (${seen.length} dolls)`);
    ok(seen.map(d => d.max).join() === '3,2,1' && G.score - score0 === 350, `Nesty: 3 + 2 + 1 hits for the three, ${G.score - score0} points`);
    ok(seen.length === 3 && Math.abs(seen[1].x - seen[0].x) < 30 && Math.abs(seen[2].x - seen[1].x) < 30, 'Nesty: each smaller doll comes out where the bigger one stood');
    ok(NEST.V && NEST.V[0] < NEST.V[1] && NEST.V[1] < NEST.V[2], `Nesty: each smaller doll is faster (${NEST.V})`);
    // a doll that hops out hurts nobody while it does, and warns like the others before its first hop
    p = stage(400); e = put('nesty', 420, { cd: 9999 }); e.hp = 1;
    step(1, ['fire']); until(() => dolls().some(d => d.size === 1), 60, ['fire']);
    const kid = dolls().find(d => d.size === 1);
    let popHurt = false, kWarn = -1, kHit = -1;
    for (let f = 0; f < 400 && kHit < 0 && kid; f++) { step(1); if (kid.state === 'pop' && hearts() < 3) popHurt = true; if (kWarn < 0 && kid.state === 'warn') kWarn = f; if (hearts() < 3) kHit = f; }
    ok(kid && !popHurt && kWarn >= 0 && kHit - kWarn >= 36, `Nesty: the doll that hops out beside the hero hurts nobody; its first hop comes ${kHit - kWarn} frames after its eyes turn yellow`);
    // in a locked fight the screen waits for all three
    p = stage(400); const L = { waves: [], done: false, active: true, t: 0, queue: [] };
    e = put('nesty', 520, { cd: 9999 }); e.lock = L;
    until(() => dolls().some(d => d.size === 1), 100, ['fire']);
    ok(dolls().every(d => d.lock === L), 'Nesty: the doll that hops out belongs to the same locked fight');
    p = stage(400); e = put('nesty', 470, { cd: 0 }); g('dbg').god = true;
    let out = false;
    for (let f = 0; f < 700; f++) { step(1); if (e.x < G.cam.x + 8 || e.x > G.cam.x + 472) out = true; }
    g('dbg').god = false;
    ok(!out, 'Nesty: in 700 frames she never leaves the screen');
  }
}

// =====================================================================================================================
section('Poppet, the surprise box: a glove punches out (step back, then shoot)');
{
  const POP = L10.POP || {};
  const have = !!g('ENEMY_TYPES').poppet;
  ok(have, 'Poppet is in the game (ENEMY_TYPES.poppet)');
  if (have) {
    // from far away it is a shut box: it does nothing, and shots bounce off (it is armoured like the King's box)
    let p = stage(400), e = put('poppet', 560);
    step(200);
    ok(e.state === 'shut' && hearts() === 3, 'Poppet: left alone from 160 px away it stays shut');
    let knocks = 0, shots = 0; const hp0 = e.hp;
    for (let f = 0; f < 120 && e.state === 'shut'; f++) { const n = G.pb.length; step(1, ['fire']); if (G.pb.length > n) shots++; knocks = Math.max(knocks, e.knocks); }
    ok(e.hp === hp0 && e.state === 'warn' && POP.KNOCKS >= 3 && knocks >= POP.KNOCKS - 1 && knocks <= POP.KNOCKS && shots <= POP.KNOCKS + 3, `Poppet: shots bounce off the shut box, but they knock on it: after ${POP.KNOCKS} knocks it rattles (${shots} shots fired; a child who only shoots from afar is not stuck in front of it)`);
    // sprung from afar the glove reaches nobody, and the open box can be beaten from where the hero stands
    const beatFar = until(() => e.dead || !G.enemies.includes(e), 300, ['fire']);
    ok(beatFar >= 0 && hearts() === 3, `Poppet: a hero who stands 160 px away and holds fire beats it, no heart lost (${beatFar} frames after it starts to rattle)`);
    p = stage(1200); e = put('poppet', 1335);
    const slope = groundAt(1335) - groundAt(1200), beatLow = until(() => e.dead || !G.enemies.includes(e), 400, ['fire']);
    ok(slope >= 6 && beatLow >= 0 && hearts() === 3, `Poppet: the village's one stands ${slope} px lower than a hero up the slope: his standing shots still knock on it and beat it (${beatLow} frames)`);
    p = stage(400); e = put('poppet', 560); g('dbg').god = true;
    until(() => e.state === 'open', 300, ['fire']); step(3);
    const fist = L10.popFist ? L10.popFist(e) : null; g('dbg').god = false;
    ok(e.facing === -1 && fist && fist.x > 400 + 60, 'Poppet: knocked awake it punches toward the hero, and the glove stops well short of him');
    // come near: it rattles with yellow eyes, then the glove punches
    p = stage(400); e = put('poppet', 460);
    let warnAt = -1, openAt = -1, hitAt = -1, early = false;
    for (let f = 0; f < 300 && hitAt < 0; f++) { step(1); if (warnAt < 0 && e.state === 'warn') warnAt = f; if (openAt < 0 && e.state === 'open') openAt = f; if (hearts() < 3) { hitAt = f; if (openAt < 0) early = true; } }
    ok(warnAt >= 0 && warnAt < 5 && openAt - warnAt >= 44 && !early, `Poppet: with the hero 60 px away it rattles and shows yellow eyes ${openAt - warnAt} frames before the glove (44 at least)`);
    ok(hitAt > 0 && hearts() === 2, 'Poppet: a hero who stands still is punched, one heart');
    p = stage(400); e = put('poppet', 340);
    until(() => hearts() < 3, 300);
    ok(hearts() === 2, 'Poppet: it punches to the right too, at a hero on its other side');
    // the way out: step back out of reach. How late?
    let late = -1;
    for (let k = 0; k <= 40; k += 2) {
      p = stage(400); e = put('poppet', 460);
      until(() => e.state === 'warn', 100); step(k); step(110, ['left']);
      if (hearts() === 3) late = k; else break;
    }
    ok(late >= 16, `Poppet: stepping back up to ${late} frames after it starts to rattle is out of the glove's reach (16 at least)`);
    // the glove is low: a jump as it springs clears it too
    p = stage(400); e = put('poppet', 460);
    until(() => e.state === 'open', 300); step(24, ['jump']); step(40);
    ok(hearts() === 3, 'Poppet: a jump as the glove springs clears it');
    // open, it can be shot: step back, turn, three shots
    p = stage(400); e = put('poppet', 460);
    until(() => e.state === 'warn', 100); step(34, ['left']); step(1, ['right']);
    const beat = until(() => e.dead || !G.enemies.includes(e), 200, ['fire']);
    ok(beat >= 0 && hearts() === 3 && e.max === 3, `Poppet: step back, turn and shoot while it is open: beaten with 3 hits (${beat} frames)`);
    // left alone it shuts again, and is armoured again
    p = stage(400); e = put('poppet', 460);
    until(() => e.state === 'open', 300); g('dbg').god = true;
    const shutAfter = until(() => e.state === 'shut', 400);
    hero(300); const hp = e.hp; step(1, ['right']); step(60, ['fire']); g('dbg').god = false;
    ok(shutAfter >= 90 && e.hp === hp, `Poppet: it stays open ${shutAfter} frames (90 at least), then shuts and is armoured again`);
    ok(POP.REACH >= 40 && POP.REACH < POP.NEAR + 10, `Poppet: the glove reaches ${POP.REACH} px, it rattles when the hero is closer than ${POP.NEAR} px`);
    // the box itself never hurts
    p = stage(400); e = put('poppet', 402); e.cd = 9999;
    step(100);
    ok(hearts() === 3, 'Poppet: the box itself does not hurt');
  }
}

// =====================================================================================================================
section('Tinker, the little mechanic: he winds beaten robots up again');
{
  const TINK = L10.TINK || {};
  const have = !!g('ENEMY_TYPES').tinker && !!g('PROP_TYPES').toypile10;
  ok(have, 'Tinker and the pile he winds are in the game (ENEMY_TYPES.tinker, PROP_TYPES.toypile10)');
  if (have) {
    const piles = () => G.props.filter(o => o.k === 'toypile10' && !o.dead);
    const ticks = () => G.enemies.filter(e => e.type === 'ticktock' && !e.dead);
    const beatTick = x => { const t = put('ticktock', x, { cd: 9999 }); g('killEnemy')(t); return t; };
    // without him a beaten robot is simply gone
    let p = stage(400); beatTick(500); step(3);
    ok(!piles().length, 'no Tinker on the screen: a beaten robot leaves nothing behind');
    // with him it leaves a pile; he runs to it and winds it up: eight clicks, then the robot stands again
    p = stage(400); let e = put('tinker', 640); step(2);
    beatTick(520); step(2);
    ok(piles().length === 1 && Math.abs(piles()[0].x - 520) < 2, 'Tinker on the screen: a beaten Tick-Tock leaves a pile where it fell');
    const pile = piles()[0];
    let clicksSeen = [], back = -1, windAt = -1;
    g('dbg').god = true;
    for (let f = 0; f < 700 && back < 0; f++) { step(1); if (windAt < 0 && e.state === 'wind') windAt = f; if (pile.clicks !== clicksSeen[clicksSeen.length - 1]) clicksSeen.push(pile.clicks); if (ticks().length) back = f; }
    g('dbg').god = false;
    ok(windAt >= 0 && back - windAt >= 120 && clicksSeen.join() === '0,1,2,3,4,5,6,7,8', `Tinker: he winds it up in eight clicks (${clicksSeen.slice(1).join(' ')}), ${back - windAt} frames (120 at least)`);
    const again = ticks()[0];
    ok(again && Math.abs(again.x - 520) < 2 && again.active && again.cd >= 40 && !piles().length, 'Tinker: the Tick-Tock stands again where it fell, and waits before it attacks');
    // he never hurts
    p = stage(400); e = put('tinker', 404); put('ticktock', 900, { cd: 9999 }).hp = 99;
    step(120);
    ok(hearts() === 3, 'Tinker: touching him does not hurt');
    let near = 999;
    for (let f = 0; f < 400; f++) { step(1); if (f > 200) near = Math.min(near, Math.abs(e.x - G.p.x)); }
    ok(near >= 90, `Tinker: with nothing to wind he keeps away from the hero (${Math.round(near)} px at least)`);
    // shoot him first: the pile is never wound and goes away by itself
    p = stage(400); e = put('tinker', 640); step(2); beatTick(520);
    until(() => e.state === 'wind', 400); step(30);
    g('killEnemy')(e); step(2);
    const c0 = piles()[0] && piles()[0].clicks;
    const gone = until(() => !piles().length, 900);
    ok(c0 >= 1 && c0 < 8 && gone >= 0 && !ticks().length, `Tinker: beaten while he winds (${c0} clicks), the pile is never finished and is gone after ${gone} frames`);
    // two robots at most, then he runs off; a third pile stays a pile
    p = stage(400); e = put('tinker', 660); step(2); g('dbg').god = true;
    beatTick(500); beatTick(540); beatTick(580);
    const off = until(() => e.dead || !G.enemies.includes(e), 1500);
    g('dbg').god = false;
    ok(off >= 0 && ticks().length === 2 && TINK.MAX === 2, `Tinker: he winds up two robots, then runs off (${off} frames); the third pile stays down`);
    // alone with nothing to do he does not hold a locked screen
    p = stage(400); e = put('tinker', 640); const L = { waves: [], done: false, active: true, t: 0, queue: [] }; e.lock = L;
    const left = until(() => e.dead || !G.enemies.includes(e), 900);
    ok(left >= 0 && left <= 700, `Tinker: alone with nothing to wind he runs off after ${left} frames (a locked screen is not held by him)`);
    // the robot he winds up belongs to the locked fight of the one that fell
    p = stage(400); e = put('tinker', 640); step(2); g('dbg').god = true;
    const t0 = put('ticktock', 520, { cd: 9999 }); t0.lock = L; g('killEnemy')(t0);
    until(() => ticks().length, 700); g('dbg').god = false;
    ok(ticks()[0] && ticks()[0].lock === L, 'Tinker: the robot he winds up belongs to the same locked fight');
    // two shots beat him
    p = stage(400); e = put('tinker', 560); put('ticktock', 900, { cd: 9999 }).hp = 99;
    const shot = until(() => e.dead || !G.enemies.includes(e), 200, ['fire']);
    ok(shot >= 0 && e.max === 2, `Tinker: two shots beat him (${shot} frames)`);
  }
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
  const noSkids = () => RUN.skids.forEach(s => { s.done = true; });      // the Skids from behind have their own section
  noSkids();
  until(() => G.p.x > rock.x + 60, 400);
  ok(hearts() === 2, 'sledding into the first rock costs one heart');
  until(() => G.p.x > gate.x - 60, 400); const h0 = hearts(); step(1); G.p.inv = 0;
  until(() => G.p.x > gate.x + 60, 200);
  ok(hearts() === h0 - 1, 'sledding into the gate upright costs one heart');

  p = stage(S0 - 40, { keep: true }); for (const l of G.locks) l.done = true; noSkids();
  until(() => G.p.ride, 60, ['right']);
  until(() => G.p.x > rock.x - 36, 400); step(26, ['jump']); until(() => G.p.x > rock.x + 60, 100);
  ok(hearts() === 3, 'a jump clears the rock');
  until(() => G.p.x > gate.x - 40, 400); until(() => G.p.x > gate.x + 40, 100, ['down']);
  ok(hearts() === 3, 'ducking goes under the gate');
  // the whole run for a child who jumps every rock and ducks every gate: no heart lost, the avalanche never comes
  p = stage(S0 - 40, { keep: true }); for (const l of G.locks) l.done = true;
  until(() => G.p.ride, 60, ['right']);
  let minGap = 1e9, frames = 0, jumpT = 0, hits = 0, skids = 0, was = null;
  while (G.p.ride && frames < 2000) {
    const x = G.p.x, nx = RUN.obs.find(o => !o.done && o.k !== 'ramp' && o.x > x - 20);
    const act = [], h = hearts();
    if (nx && nx.k === 'rock' && nx.x - x < 38 && nx.x - x > 0) jumpT = 24;
    // a Skid from behind: jump when he starts his slide
    const sk = G.enemies.find(e => e.type === 'sledskid' && !e.dead && e.state === 'run' && e.x < x);
    if (sk && sk !== was) { was = sk; skids++; jumpT = 24; }
    if (jumpT > 0) { act.push('jump'); jumpT--; }
    if (nx && nx.k === 'gate' && Math.abs(nx.x - x) < 44) act.push('down');
    // skiing Tick-Tocks and snowmen are shot
    if (!act.includes('down')) act.push('fire');
    step(1, act); frames++;
    if (hearts() < h) hits++;
    minGap = Math.min(minGap, G.p.x - RUN.av.x);
  }
  ok(!G.p.ride && G.p.x >= S1 - 30 && frames < 1400, `a clean run takes ${(frames / 60).toFixed(1)} s and ends on the valley floor`);
  ok(hits === 0 && skids === 2, `a clean run (jump the rocks, duck the gates, shoot the skiers, jump the ${skids} Skids from behind) is never hit (${hits} hits)`);
  ok(minGap > 60, `the avalanche never gets closer than ${Math.round(minGap)} px to a clean run`);
  ok(groundAt(S1 - 480) === 152 && groundAt(S1 - 240) === 192 && groundAt(S1) === 232 && groundAt(S1 + 100) === 232, 'after the run the slope stands at the end of the course and runs out into the flat floor');
  step(120, ['right']);
  ok(!G.p.ride && G.p.x > S1, 'he walks on to the Toy Works on foot');

  // braking all the way: the avalanche catches him, takes one heart and throws him forward; it does not take two at once
  p = stage(S0 - 40, { keep: true }); for (const l of G.locks) l.done = true;
  RUN.obs.forEach(o => { if (o.k !== 'ramp') o.done = true; }); G.enemies.length = 0; noSkids();
  until(() => G.p.ride, 60, ['right']);
  const caught = until(() => hearts() < 3, 900, ['left']);
  const gap0 = G.p.x - RUN.av.x; step(70, ['left']);
  ok(caught > 0 && hearts() === 2 && G.p.x - RUN.av.x > gap0 + 40, `braking: the avalanche catches him after ${(caught / 60).toFixed(1)} s, one heart, and he is thrown ${Math.round(G.p.x - RUN.av.x - gap0)} px clear`);
  let h = hearts(), again = until(() => hearts() < h, 900, ['left']);
  ok(again < 0 || again > 100, 'braking on: the next catch comes no sooner than 100 frames later (' + again + ')');
  // never steering at all: the avalanche does not catch a sled left alone
  p = stage(S0 - 40, { keep: true }); for (const l of G.locks) l.done = true;
  RUN.obs.forEach(o => { if (o.k !== 'ramp') o.done = true; }); G.enemies.length = 0; noSkids();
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
section('The sled run: a Skid comes from behind');
{
  const RUN = L10.run.state;
  const have = !!g('ENEMY_TYPES').sledskid && Array.isArray(RUN.skids);
  ok(have, 'the sled run has its Skids (ENEMY_TYPES.sledskid, the run\'s list of them)');
  if (have) {
    const sk = () => G.enemies.find(e => e.type === 'sledskid' && !e.dead);
    // on the sled, on a slope with nothing else on it; n = which of the run's Skids is left in
    const ride = (n = 0) => {
      stage(S0 - 40, { keep: true }); for (const l of G.locks) l.done = true;
      RUN.obs.forEach(o => { if (o.k !== 'ramp') o.done = true; }); G.enemies.length = 0;
      RUN.skids.forEach((s, i) => { s.done = i !== n; });
      until(() => G.p.ride, 60, ['right']);
    };
    // a honk and a ! behind the sled, then he slides up and under it
    ride();
    ok(RUN.skids.length === 2, `two Skids come from behind in the run (at x ${RUN.skids.map(s => s.x0).join(' and ')})`);
    let honkAt = -1, runAt = -1, hitAt = -1, seen = true, clear = true, f = 0;
    for (; f < 900 && hitAt < 0; f++) {
      step(1); const e = sk();
      if (e && honkAt < 0) honkAt = f;
      if (e && runAt < 0 && e.state === 'run') runAt = f;
      if (e && e.state === 'honk') { if (e.x < G.cam.x + 20 || e.x > G.p.x - 60) seen = false; if (e.x - RUN.av.x < 56) clear = false; }
      if (hearts() < 3) hitAt = f;
    }
    ok(honkAt >= 0 && runAt - honkAt >= 50 && hitAt - runAt >= 30, `a Skid from behind: he honks with a ! for ${runAt - honkAt} frames (50 at least), then takes ${hitAt - runAt} frames to reach the sled (30 at least)`);
    ok(seen && clear, 'while he honks he is on the screen, behind the sled and clear of the avalanche\'s face');
    ok(hearts() === 2, 'a sled that does nothing is bumped: one heart');
    ok(said.has('A SKID FROM BEHIND: JUMP AND LET HIM PASS!'), 'the first one brings the tip A SKID FROM BEHIND: JUMP AND LET HIM PASS!');
    // the way out: jump and let him pass. How wide is the window?
    const good = [];
    for (let k = 0; k <= 44; k += 2) {
      ride(); until(() => sk() && sk().state === 'run', 900); step(k); step(1, ['jump']); step(90);
      if (hearts() === 3) good.push(k);
    }
    const open = good.length && good[0] === 0 && good.every((k, i) => k === i * 2) ? good[good.length - 1] + 2 : 0;
    ok(open >= 24, `one tap of jump lets him pass under the sled, at any moment of the first ${open} frames of his slide (24 at least: as wide as the window for a rock; frames that work: ${good.join(' ')})`);
    // the sled's own rock, measured the same way, for comparison
    const rockWin = [];
    for (let k = 0; k <= 60; k += 2) {
      stage(S0 - 40, { keep: true }); for (const l of G.locks) l.done = true; G.enemies.length = 0; RUN.skids.forEach(s => { s.done = true; });
      until(() => G.p.ride, 60, ['right']);
      const rk = RUN.obs.find(o => o.k === 'rock');
      until(() => G.p.x > rk.x - 130, 400); step(k); step(1, ['jump']); until(() => G.p.x > rk.x + 50, 200);
      if (hearts() === 3) rockWin.push(k);
    }
    ok(open >= rockWin.length * 2 - 4, `that is no tighter than the first rock's window (${rockWin.length * 2} frames)`);
    ride(); until(() => sk() && sk().state === 'run', 900);
    ok(sk().cue === true, 'JUMP! stands over the hero from the moment the slide starts');
    // a sled in the air when the honking is over: he waits for it to come down
    ride(); until(() => sk() && sk().state === 'honk' && G.p.x >= RUN.skids[0].x1 - 60, 900);
    // (a child who hops again and again: every hop is a tap. The frame he starts in, the sled was on the snow.)
    let jyAtStart = -1, hops = 0;
    for (let i = 0; i < 200 && sk() && sk().x < G.p.x + 40; i++) {
      const jy0 = G.p.ride.jy, st0 = sk().state, tap = jy0 <= 0;
      if (tap) hops++;
      step(1, tap ? ['jump'] : []);
      if (st0 === 'honk' && sk() && sk().state === 'run') jyAtStart = G.p.ride.jy;
    }
    ok(jyAtStart === 0 && hops >= 2, `he starts his slide only at a sled that is on the snow (it was ${jyAtStart} px up when he started, after ${hops} hops)`);
    ok(hearts() === 3, 'a child who hops again and again from his first honk on is not bumped');
    // the first Skid's place is right behind the first rock: a child who jumps that rock, early or late, still meets him
    let met = 0; const tries = [44, 36, 28, 24];        // 24 px is the last moment that still clears the rock
    for (const d of tries) {
      stage(S0 - 40, { keep: true }); for (const l of G.locks) l.done = true; G.enemies.length = 0;
      until(() => G.p.ride, 60, ['right']);
      const rk = RUN.obs.find(o => o.k === 'rock');
      until(() => G.p.x > rk.x - d, 400); step(24, ['jump']);
      if (until(() => sk() && sk().state === 'run', 200) >= 0 && hearts() === 3) met++;
    }
    ok(met === tries.length, `a child who jumps the first rock ${tries.join(', ')} px before it lands in time to meet the first Skid (${met} of ${tries.length})`);
    // a hero still blinking all through his stretch, or in the air all through it: he gives up, no bump
    ride(); until(() => sk() && sk().state === 'honk', 900);
    let ran = false; const gaveUp = until(() => { G.p.inv = 60; if (sk() && sk().state === 'run') ran = true; return !sk(); }, 500);
    G.p.inv = 0; step(60);
    ok(gaveUp >= 0 && !ran && hearts() === 3, `if he cannot start in his stretch he gives up and drops back (after ${gaveUp} frames), no bump`);
    // jumped, he pulls ahead: shoot him for a bonus, or let him go
    ride(); until(() => sk() && sk().state === 'run', 900);
    until(() => sk() && G.p.x - sk().x < 40, 200); step(24, ['jump']);
    const s0 = G.score, e1 = sk();
    const shot = until(() => !sk(), 200, ['fire']);
    ok(hearts() === 3 && shot >= 0 && G.score - s0 >= 300, `past the sled he pulls ahead: shot there he is worth a bonus (${G.score - s0} points)`);
    ride(); until(() => sk() && sk().state === 'run', 900);
    until(() => sk() && G.p.x - sk().x < 40, 200); step(24, ['jump']);
    const gone = until(() => !sk(), 400);
    ok(hearts() === 3 && gone >= 0, `left alone he slides off ahead (gone after ${gone} frames)`);
    // where he passes there is no gate to duck and no rock to jump, whatever the sled's speed
    const obs = RUN.obs.filter(o => o.k !== 'ramp').map(o => ({ ...o }));
    const passAt = (n, keys) => {
      ride(n); g('dbg').god = true;
      let px = -1;
      for (let i = 0; i < 1500 && px < 0 && G.p.ride; i++) { step(1, keys(i)); const e = sk(); if (e && e.state === 'run' && Math.abs(e.x - G.p.x) < 24) px = G.p.x; }
      g('dbg').god = false;
      return Math.round(px);
    };
    let worst = 1e9, where = [];
    for (const n of [0, 1]) for (const keys of [() => [], () => ['right'], i => (i >> 5) % 2 ? ['right'] : []]) {
      const px = passAt(n, keys); where.push(px);
      for (const o of obs) worst = Math.min(worst, Math.abs(o.x - px));
    }
    ok(where.every(x => x > 0) && worst >= 60, `he passes the sled at x ${where.join(', ')} (coasting, pushing, both in turn): no rock or gate within ${Math.round(worst)} px of any of them (60 at least)`);
    // the last jump that still clears him (28 frames into his slide) must land before the next rock or gate, at the
    // sled's top speed, even when he started as late as he may: (28 + 42) frames x 3.8 px = 266 px, and 15 px for the rock
    const room = RUN.skids.map(q => Math.min(...obs.filter(o => o.x > q.x1).map(o => o.x)) - (q.x1 + L10.SSK.LATE));
    ok(room.every(d => d >= 285), `from where his slide may start, the next rock or gate is ${room.join(' and ')} px on (285 at least: room for the latest jump to land)`);
    // a sled that brakes all the way has the avalanche at its heels: no Skid comes to it on top of that
    const braked = [0, 1].map(n => passAt(n, () => ['left']));
    ok(braked.every(x => x < 0), 'a sled that brakes all the way gets no Skid on top of the avalanche (' + braked.join(', ') + ')');
    // with the avalanche at the sled's heels he does not come
    ride(); until(() => G.p.x > RUN.skids[0].x0 - 30, 900);
    let came = false;
    for (let i = 0; i < 200; i++) { RUN.av.x = G.p.x - 100; RUN.av.pause = 5; step(1); if (sk()) came = true; }
    ok(!came, 'with the avalanche 100 px behind the sled no Skid comes out of it');
    // after a fall he gives the hero time
    ride(); until(() => sk() && sk().state === 'honk', 900); G.p.inv = 110;
    step(40);
    ok(sk() && sk().state === 'honk', 'he does not start his slide at a hero who is still blinking from a hit');
  }
}

// =====================================================================================================================
section('Where the new robots stand, and their tips');
{
  const at = (t, a, b) => LEVEL.spawns.filter(s => s.t === t && s.x >= a && s.x < b);
  const inLock = (t, x) => LEVEL.locks.find(l => l.at === x).waves.filter(w => w.t === t).length;
  const RAIL0 = 5760, RAIL1 = 7700;
  // the village
  stage(430);
  const vs = at('skid', 0, 2000);
  ok(vs.length >= 3 && vs.every(s => L10.iceAt(s.x)) && new Set(vs.map(s => L10.iceAt(s.x).x0)).size === 2, `the village's ${vs.length} Skids all stand on ice, on both patches (x ${vs.map(s => s.x).join(', ')})`);
  ok(at('nesty', 1300, 2000).length === 1 && at('nesty', 0, 1300).length === 0, 'one Nesty in the village, after the locked fight');
  ok(at('poppet', 0, 2000).length === 1, 'one Poppet in the village');
  // a Poppet is armoured until it opens, and it opens only when all of it is on the screen. So none may be awake on a
  // locked screen's edge: it would be a box that cannot be beaten while the fight lasts (and the bot shoots at it for ever)
  const wakeOf = s => s.x - 480 - (g('ENEMY_TYPES').poppet.activateMargin ?? 30);          // the camera x that wakes it
  const stuck = LEVEL.spawns.filter(s => s.t === 'poppet' && LEVEL.locks.some(l => l.at >= wakeOf(s) && l.at <= s.x + 20));
  ok(!stuck.length, 'no Poppet is awake on a locked screen' + (stuck.length ? ' (x ' + stuck.map(s => s.x).join(', ') + ')' : ''));
  const heartBox = LEVEL.props.find(o => o.k === 'giftbox10' && o.item === 'heart' && o.x > 1280 && o.x < 1400), vp = at('poppet', 0, 2000)[0];
  ok(heartBox && vp && vp.x > heartBox.x, `the village's Poppet (x ${vp && vp.x}) sits behind the heart parcel that follows the locked fight (x ${heartBox && heartBox.x}), not in front of it`);
  ok(inLock('tinker', 800) === 1 && inLock('tinker', 6340) === 1 && at('tinker', RAIL1, 8300).length === 1 && at('tinker', 0, RAIL1).length === 0, 'a Tinker in each locked fight and one on the last walk');
  // the playroom
  const snaps = at('sirsnap', 5300, 8300);
  ok(snaps.length >= 2 && snaps[0].x > 5470 && snaps[0].x < RAIL0 && at('sirsnap', RAIL0, RAIL1).length === 0, `${snaps.length} Sir Snaps in the playroom, the first before the train (x ${snaps[0] && snaps[0].x}), none along the train's rail`);
  ok(at('poppet', 5300, 8300).length === 2 && at('poppet', RAIL0, RAIL1).length === 0, 'two Poppets in the playroom, none along the rail');
  // a hero in the train sits at x 5752 and the train cannot turn: no Poppet may be on the screen behind it (201 px)
  const pp = at('poppet', 5300, RAIL0)[0], gp = LEVEL.props.find(o => o.k === 'giftbox10' && o.x > 5470 && o.x < RAIL0);
  ok(pp && pp.x < RAIL0 - 8 - 202 - 10 && gp && Math.abs(gp.x - pp.x) >= 22, `the Poppet before the train (x ${pp && pp.x}) is off the screen once the hero sits in the train, and stands clear of the parcel (x ${gp && gp.x})`);
  ok(at('nesty', 5300, 8300).length + inLock('nesty', 6340) === 2, 'two Nestys in the playroom');
  const kinds = (a, b, lk) => new Set([...LEVEL.spawns.filter(s => s.x >= a && s.x < b).map(s => s.t), ...LEVEL.locks.find(l => l.at === lk).waves.map(w => w.t)]);
  ok(kinds(0, 2000, 800).size >= 7 && kinds(5300, 8300, 6340).size >= 7, `kinds of toy robot: ${kinds(0, 2000, 800).size} in the village, ${kinds(5300, 8300, 6340).size} in the playroom (3 and 4 before this step)`);
  // a Skid keeps to his place: a few waddles towards the hero, no more (so he is met where the mission puts him, and
  // not at the edge of his ice beside the next robot)
  let p = stage(560), e = put('skid', 760, { cd: 0 });
  step(400);
  ok(L10.iceAt(e.x) && e.state === 'walk' && Math.abs(e.x - 760) <= L10.SKID.PACE + 1 && e.x < 750, `a Skid keeps to his place: with the hero 200 px away he waddles ${Math.round(760 - e.x)} px towards him in 400 frames and waits (${L10.SKID.PACE} at most)`);
  p = stage(430); e = put('skid', 760, { cd: 0 });
  step(400);
  ok(Math.abs(e.x - 760) < 1, 'and while he is still off the screen he stands where he was put');
  until(() => e.state === 'warn', 400, ['right']);
  ok(e.state === 'warn' && Math.abs(G.p.x - e.x) < 90, 'and warns when the hero comes within 84 px');
  p = stage(900); e = put('skid', 704, { cd: 0 });
  step(200);
  ok(Math.abs(e.x - 704) <= L10.SKID.PACE + 1 && L10.iceAt(e.x), `left behind at the screen's edge he does not leave his ice to hurry after the hero (x ${Math.round(e.x)})`);
  // the village after the locked fight: the Poppet is met alone. Nobody else comes within 100 px of it while the hero
  // stands in front of it (the Skids keep to their places on the ice, the Nesty is far behind them)
  p = stage(1262, { keep: true }); for (const l of G.locks) l.done = true; g('dbg').god = true;
  const vp2 = robot('poppet'); let crowd = 1e9;
  for (let f = 0; f < 420; f++) { step(1); for (const q of G.enemies) if (q !== vp2 && q.active && !q.dead && q.type !== 'bobble') crowd = Math.min(crowd, Math.abs(q.x - vp2.x)); }
  g('dbg').god = false;
  ok(vp2 && Math.abs(vp2.x - 1335) < 1 && crowd >= 100, `the village's Poppet is met alone: in the 7 s a hero stands in front of it no other robot comes within ${Math.round(crowd)} px of it (100 at least)`);
  // Sir Snap does not spit across the whole screen
  p = stage(400); e = put('sirsnap', 640, { cd: 0 });
  step(200);
  const far = e.state === 'march' && !G.eb.length;
  until(() => e.state === 'warn', 300, ['right']);
  ok(far && e.state === 'warn' && Math.abs(G.p.x - e.x) <= L10.SNAP.RANGE && L10.SNAP.RANGE >= 160, `Sir Snap waits until the hero is within ${L10.SNAP.RANGE} px`);
  // the tips, each when its robot is first on the screen
  const tipFor = (t, x, words, o = {}) => {
    g('beginMission')(0, false); step(2); said.clear();
    G.enemies.length = 0; for (const l of G.locks) l.done = true; hero(400); G.props.length = 0;
    put(t, x, { cd: 9999, ...o }); step(6);
    return said.has(words);
  };
  ok(tipFor('skid', 440, 'SKID SLIDES ON HIS BELLY: JUMP!'), 'the first Skid brings the tip SKID SLIDES ON HIS BELLY: JUMP!');
  ok(tipFor('sirsnap', 440, 'SIR SNAP SPITS WALNUTS: DUCK!'), 'the first Sir Snap brings the tip SIR SNAP SPITS WALNUTS: DUCK!');
  ok(tipFor('nesty', 440, 'NESTY: A DOLL IN A DOLL IN A DOLL!'), 'the first Nesty brings the tip NESTY: A DOLL IN A DOLL IN A DOLL!');
  ok(tipFor('poppet', 440, 'A BOX WITH A CRANK: STEP BACK, THEN SHOOT!'), 'the first Poppet brings the tip A BOX WITH A CRANK: STEP BACK, THEN SHOOT!');
  ok(tipFor('tinker', 440, 'TINKER WINDS THEM UP AGAIN: SHOOT HIM FIRST!'), 'the first Tinker brings the tip TINKER WINDS THEM UP AGAIN: SHOOT HIM FIRST!');
  // DUCK! over the hero's head while a walnut comes
  ok(typeof L10.cue === 'function', 'the word over the hero\'s head (JUMP! / DUCK!) is there for the robots and the King (L10.cue)');
  // the train's whistle stops the new toys too
  p = stage(RAIL0 - 40, { keep: true }); G.enemies.length = 0; for (const l of G.locks) l.done = true;
  until(() => G.p.ride && G.p.ride.type === 'toytrain', 200, ['right']);
  const x = G.p.x, toys = ['skid', 'nesty', 'sirsnap', 'poppet', 'tinker'].map((t, i) => put(t, x + 110 + i * 32, { cd: 0 }));
  step(2); step(1, ['bomb']); step(3);
  ok(G.p.ride && toys.every(t => t.stun > 0), 'the toy train\'s whistle stops the five new toys as it stops the others');
  let quiet = true;
  for (let i = 0; i < 100; i++) { step(1); if (toys.some(t => t.state === 'warn' || t.state === 'slide' || t.state === 'hop' || t.state === 'open' || t.state === 'wind') || G.eb.length) quiet = false; }
  ok(quiet, 'and none of them starts anything while it sees stars');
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
      step(1, typeof actions === 'function' ? actions(f) : actions); if (each) each(f);
      const s = tipNow();
      if (cur && s === cur.s) cur.n++;
      else { if (cur && s) cur.cut = true; cur = s ? { s, n: 1, cut: false } : null; if (cur) list.push(cur); }
    }
    return list;
  };
  const tell = list => list.map(q => `${q.s.split(/[!:]/)[0]} ${q.n}`).join(', ');
  // the playroom's start is where they crowd: Sir Snap is on the screen, the arch shrinks the hero, a Poppet sits in
  // the way, the train waits, and the train has keys of its own. A child who never stops walks through it in five
  // seconds. (Every tip is due here, which only a test can do: in a game the Poppet's tip was said in the village,
  // and a continue from this checkpoint does not ask for it again. So the walk without a stop need not show it.)
  stage(100);
  g('beginMission')(0, false); step(2); g('beginMission')(5300, false); g('dbg').god = true;      // a try whose tips are all due, from Area 3's checkpoint
  let list = watch(700, ['right', 'fire']);
  g('dbg').god = false;
  let has = w => list.some(q => q.s.startsWith(w));
  ok(has('SIR SNAP') && has('ZAP') && has('RIDE THE TOY TRAIN') && has('X: CORKS'), `walking into the playroom without a stop brings its tips one after another (${tell(list)})`);
  let cutShort = list.filter(q => q.cut && q.n < READ);
  ok(list.length >= 4 && !cutShort.length, `and each stands ${READ} frames at least before the next takes its place` + (cutShort.length ? ` (cut short: ${tell(cutShort)})` : ''));
  // a child who stops at the Poppet (four seconds here) is told about it too, and about the train before he reaches it
  g('beginMission')(0, false); step(2); g('beginMission')(5300, false); g('dbg').god = true;
  list = watch(790, f => f >= 40 && f < 280 ? [] : ['right', 'fire']);                 // he stands and reads
  g('dbg').god = false;
  cutShort = list.filter(q => q.cut && q.n < READ);
  ok(has('SIR SNAP') && has('ZAP') && has('A BOX WITH A CRANK') && has('RIDE THE TOY TRAIN') && has('X: CORKS') && !cutShort.length, `a child who stops in front of the Poppet gets every tip of the playroom's start (${tell(list)})`);
  // DRUM ROLL: JUMP THE ROW! is for a hero on foot: the toy train cannot jump (it rams the row, or whistles)
  const drumTip = onTrain => {
    g('beginMission')(0, false); step(2); stage(onTrain ? 5740 : 5540, { keep: true }); G.enemies.length = 0; for (const l of G.locks) l.done = true;
    if (onTrain) until(() => G.p.ride && G.p.ride.type === 'toytrain', 200, ['right']);
    said.clear(); put('tindrummer', G.p.x + 200, { cd: 9999, sq: 'tip' }); step(140);
    return !!G.p.ride === onTrain && said.has('DRUM ROLL: JUMP THE ROW!');
  };
  ok(drumTip(false) && !drumTip(true), 'the drummers\' tip DRUM ROLL: JUMP THE ROW! is said to a hero on foot, not to one on the toy train (which cannot jump)');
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
