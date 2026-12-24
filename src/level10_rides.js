'use strict';
var L10 = L10 || {};
// =====================================================================================================================
// Mission 10 (WINTER TOY WORKS): the three rides and what belongs to them.
//
//   RIDES.sled        THE SLED RUN (world x L10.S0 .. L10.S1). The hero is put on it by itself wherever he is in the run
//                     without a ride (the start at the hilltop, a new life, a continue, a devStart), and it cannot be
//                     left. Speed 3.2 (Right 3.8, Left 2.4). Z jumps, Down ducks, X fires along the slope. No armour:
//                     a hit takes a heart, with mercy frames. L10.run owns the run: the avalanche behind the sled, the
//                     rocks (jump), the low log gates (duck), the ramps, the stars and hearts, and its little HUD.
//                     Snowmen and skiing Tick-Tocks are ordinary enemies (level10_enemies.js).
//   The avalanche     follows at 3.3 and never falls further back than the screen's left edge. If it reaches the sled:
//                     one heart, then it throws the sled forward and drops back. It waits while the hero is down.
//   RIDES.toytrain    THE SHRINKING ROOM's train on its rail (RAIL0 .. RAIL1). Armour 5, speed 2.6 (back 1.4), a cork
//                     cannon (damage 2, low), C: the steam whistle stuns every toy robot on screen for 2 seconds (it
//                     takes 6 seconds to build steam again). It knocks down a toy robot it runs into. Down+Z gets
//                     out: the train waits (PROP toytrain) and takes the hero back when he has stepped away from it
//                     and walks into it again. Freed pets ride in the wagon. At the buffer the hero is put down and
//                     the train stays (PROP trainend, which cannot be boarded).
//   RIDES.paperplane  from the shelf (PROP planeperch): glides right and down, Up holds it up, Down dives, X fires
//                     forward and down. Balloons give points. It comes down by itself before the hall; a hit folds
//                     the plane and the hero drops unhurt.
// Everything is private to the block except L10.run and L10.rail. rand() only in update code.
// =====================================================================================================================
{
const Math = globalThis.Math;
const S = M10.spr, blit = M8.px.blit;
const { S0, S1, K, RAIL0, RAIL1 } = L10;
const FLOOR = GROUND, TILT = Math.atan(K);
const TOYS = { ticktock: 1, flurry: 1, tindrummer: 1, whirly: 1, bobble: 1, skid: 1, nesty: 1, sirsnap: 1, poppet: 1, tinker: 1 };
const puff = (x, y, n) => L10.snowPuff(x, y, n);

// ---------------------------------------------------------------------------------------------------------------------
// THE SLED RUN: what stands on it
// ---------------------------------------------------------------------------------------------------------------------
const OBS = [
  { k: 'rock', x: 2620, sign: 'JUMP' }, { k: 'gate', x: 3040, sign: 'DUCK' }, { k: 'ramp', x: 3260 },
  { k: 'rock', x: 3840 }, { k: 'rock', x: 3990 }, { k: 'gate', x: 4330, sign: 'DUCK' }, { k: 'ramp', x: 4560 }, { k: 'rock', x: 4900 }
];
const arc = x0 => [8, 16, 24, 32, 40].map(t => ({ k: 'star', x: x0 + 44 + 3.3 * t, h: 5.6 * t - 0.11 * t * t + 10 }));
const PICKS = [
  { k: 'star', x: 2340, h: 12 }, { k: 'star', x: 2380, h: 12 }, { k: 'star', x: 2420, h: 12 },
  ...arc(3260), { k: 'heart', x: 3620, h: 12 }, { k: 'star', x: 3915, h: 12 }, ...arc(4560), { k: 'heart', x: 4760, h: 12 },
  { k: 'star', x: 5040, h: 12 }, { k: 'star', x: 5080, h: 12 }
];
L10.level.spawns.push(
  { t: 'snowman10', x: 2850 }, { t: 'skitock', x: 3330 }, { t: 'snowman10', x: 4090 }, { t: 'snowman10', x: 4160 },
  { t: 'skitock', x: 4380 }, { t: 'snowman10', x: 4740 }
);
L10.level.spawns.sort((a, b) => a.x - b.x);
// Two Skids come from BEHIND (ENEMY_TYPES.sledskid, level10_more.js): he comes out of the avalanche's snow when the
// sled passes x0 and starts his slide when it has passed x1. Both places are chosen so that he passes the sled where
// there is neither a gate to duck nor a rock to jump, at any speed the sled can have (m10-test.mjs holds that).
const SKIDS = [{ x0: 2480, x1: 2680 }, { x0: 3270, x1: 3470 }];
const SKID_GAP = 150;                   // he does not come while the avalanche is closer to the sled than this

const RUN = { started: false, done: false, av: { x: 0, pause: 0 }, obs: [], picks: [], skids: [], sledX: 0, sledV: 0, whee: 0 };
const riding = () => { const p = G.p; return p && !p.dead && p.ride && p.ride.type === 'sled' ? p.ride : null; };

function board(p) {
  const gy = groundAt(p.x), jy = Math.max(0, gy - p.y);
  if (!boardRide(p, { type: 'sled', v: RUN.started ? 3.2 : 0.6, jy, vy: 0, cd: 0, slow: 0, boost: 0, duck: false })) return;
  if (!RUN.started) {
    RUN.started = true; RUN.av.x = p.x - 236; RUN.av.pause = 0;
    Snd.noise(1.2, 0.12, 240);
    L10.tip('aval', 'OUTRUN THE AVALANCHE!  Z: JUMP  DOWN: DUCK', 230);
    say('Avalanche!', 1.1, 1.1);
  } else { RUN.av.x = Math.min(RUN.av.x, p.x - 170); RUN.av.pause = 60; }
}
// the valley floor: the run is over, the sled slides on a little by itself
function madeIt(p, sledX, sledV) {
  RUN.done = true; RUN.sledX = sledX; RUN.sledV = sledV;
  G.texts.push({ x: p.x, y: p.y - 50, s: 'MADE IT!', t: 90, c: '#ffe066' });
  addScore(1000, p.x, p.y - 36);
  Snd.tone('triangle', 500, 1000, 0.25, 0.07);
}
function hitThing(p, r, o) {
  o.done = true;
  hurtPlayer();
  r.slow = Math.max(r.slow, 30);
  G.shake = Math.max(G.shake, 3);
  if (o.k === 'rock') { debris(o.x, p.y - 4, 5, '#7882a4'); puff(o.x, p.y - 6, 8); if (r.jy <= 0) { r.jy = 0.01; r.vy = 2.6; } }
  else debris(p.x + 6, p.y - 30, 6, '#8c562e');
  Snd.noise(0.12, 0.1, 700);
}

L10.run = {
  active: () => RUN.started && !RUN.done,
  load(cp) {
    RUN.started = false; RUN.done = cp > S1 - 480; RUN.av.x = S0 - 400; RUN.av.pause = 0; RUN.whee = 0;
    RUN.obs = OBS.map(o => ({ ...o, done: false })); RUN.picks = PICKS.map(o => ({ ...o, got: false }));
    RUN.skids = SKIDS.map(o => ({ ...o, done: o.x0 < cp }));
    RUN.sledX = RUN.done ? S1 + 34 : S0 - 30; RUN.sledV = 0;
    if (RUN.done) RUN.av.x = S1 - 150;
  },
  // before the hero moves: whoever stands in the run without a ride is put on the sled. On the run's last metres he
  // is not (a new life there, after the last heart was lost just before the end): the run is over for him on foot.
  before() {
    const p = G.p;
    if (!L10.inM10() || !p || p.dead || p.ride || G.intro || RUN.done) return;
    if (p.x >= S0 - 30 && p.x < S1 - 40) board(p);
    else if (RUN.started && p.x >= S1 - 40) madeIt(p, RUN.sledX, 0);
  },
  update() {
    const p = G.p, av = RUN.av;
    // things lying on the slope keep to it as it moves
    for (const it of G.items) if (it.onGround && it.x > S0 && it.x < S1 + 20) it.y = groundAt(it.x);
    if (RUN.done) { if (av.x < S1 - 150) av.x += 2.4; if (RUN.sledV > 0.05) { RUN.sledX += RUN.sledV; RUN.sledV *= 0.95; } return; }
    const r = riding();
    if (!RUN.started || !r) return;
    // the avalanche
    const gap = p.x - av.x;
    let v = gap > 190 ? Math.max(3.3, r.v + 0.3) : 3.3;
    if (av.pause > 0) { av.pause--; v = Math.min(v, 1.2); }
    av.x += v;
    if (G.t % 22 === 0) Snd.noise(0.3, 0.03 + clamp((200 - gap) / 200, 0, 1) * 0.05, 220);
    if (p.x - av.x < 26) {
      hurtPlayer();
      r.boost = 50; r.slow = 0; av.pause = 70;
      G.shake = Math.max(G.shake, 5);
      puff(p.x - 10, p.y - 12, 18);
      G.texts.push({ x: p.x, y: p.y - 44, s: 'WHOOSH!', t: 60, c: '#ffffff' });
      Snd.noise(0.5, 0.14, 500);
    }
    // a Skid from behind: he comes when the sled passes his place, unless the avalanche is at the sled's heels (then
    // he waits a little, and is left out if it stays there)
    for (const s of RUN.skids) {
      if (s.done || p.x < s.x0) continue;
      if (p.x > s.x0 + 140) { s.done = true; continue; }
      if (p.x - av.x < SKID_GAP || p.inv > 0) continue;
      s.done = true;
      const e = makeEnemy({ t: 'sledskid', x: G.cam.x + 40, runAt: s.x1 }, null);
      if (!e.dead) { e.active = true; G.enemies.push(e); L10.tip('sledskid', 'A SKID FROM BEHIND: JUMP AND LET HIM PASS!', 200); }
    }
    // rocks, gates, ramps
    for (const o of RUN.obs) {
      const dx = p.x - o.x;
      if (o.k === 'ramp') {
        if (dx > 0 && dx < 44) { const u = dx / 44; if (r.jy <= 22 * u * u + 3 && r.vy <= 0.5) { r.jy = 22 * u * u; r.vy = 0; } }
        if (!o.done && dx >= 40 && r.jy < 34) { o.done = true; r.vy = 5.6; r.jy = Math.max(r.jy, 20); RUN.whee = 50; Snd.tone('triangle', 400, 1200, 0.3, 0.06); G.texts.push({ x: p.x, y: p.y - 50, s: 'WHEEE!', t: 50, c: '#ffe066' }); }
        continue;
      }
      if (o.done) continue;
      if (dx > 40) { o.done = true; continue; }
      if (o.k === 'rock' && Math.abs(dx) < 15 && r.jy < 11) hitThing(p, r, o);
      else if (o.k === 'gate' && Math.abs(dx) < 14 && r.jy + (r.duck ? 18 : 31) > 27 && r.jy < 41) hitThing(p, r, o);
    }
    // a snowman in the way: through it, slower, no heart lost
    for (const e of G.enemies) if (e.type === 'snowman10' && e.active && !e.dead && Math.abs(p.x - e.x) < 15 && r.jy < 30) {
      e.dead = true; puff(e.x, e.y - 16, 22); r.slow = Math.max(r.slow, 40);
      G.texts.push({ x: e.x, y: e.y - 44, s: 'OOF!', t: 40, c: '#ffffff' }); Snd.noise(0.16, 0.09, 900);
    }
    for (const q of RUN.picks) {
      if (q.got || Math.abs(p.x - q.x) > 18 || Math.abs(r.jy + 12 - q.h) > 24) continue;
      q.got = true; Snd.pickup();
      if (q.k === 'heart') { if (p.hearts < DIFF.hearts()) { p.hearts++; G.texts.push({ x: q.x, y: p.y - 30, s: '+1 HEART', t: 70, c: '#ff8a9a' }); } else addScore(500, q.x, p.y - 26); }
      else addScore(200, q.x, p.y - 26);
    }
    if (RUN.whee > 0) RUN.whee--;
  },
  // world space, behind everybody: the things on the slope, and the sled when nobody sits on it
  drawBehind(cx) {
    if (cx + W < S0 - 60 || cx > S1 + 80) return;
    for (const o of RUN.obs) {
      if (o.x < cx - 80 || o.x > cx + W + 120) continue;
      const gy = groundAt(o.x);
      if (o.sign) { const sx = o.x - 86, sy = groundAt(sx); blit(S.board(), sx, sy + 1); text(o.sign, sx + 1, sy - 30, '#2e1a14', 1, 'center', null); }
      if (o.k === 'rock') blit(S.rock(), o.x, gy + 3);
      else if (o.k === 'gate') blit(S.gate(), o.x, gy + 2);
      else blit(S.rampUp(), o.x, gy + 2);
    }
    for (const q of RUN.picks) {
      if (q.got || q.x < cx - 20 || q.x > cx + W + 20) continue;
      const y = groundAt(q.x) - q.h + Math.round(Math.sin(G.t / 10 + q.x) * 2);
      if (q.k === 'heart') drawHeart(Math.round(q.x) - 7, y - 6, 2, true); else blit(S.star(), q.x, y);
    }
    if (!riding()) { const x = RUN.sledX; if (x > cx - 40 && x < cx + W + 40 && (!RUN.started || RUN.done)) { blit(S.sled(), x, groundAt(x)); if (!RUN.started && !RUN.done && Math.floor(G.t / 20) % 2) arrow(x, groundAt(x) - 30); } }
  },
  // screen space, in front of everybody: the avalanche's rolling face
  drawFront(cx) {
    if (!RUN.started) return;
    const sx = RUN.av.x - cx;
    if (sx < -60 || sx > W + 160) return;
    const bob = Math.round(Math.sin(G.t / 7) * 2), img = L10.avalImg().img;
    if (sx > L10.AVAL_W - 40) { ctx.fillStyle = '#cfe0f6'; ctx.fillRect(0, 0, Math.ceil(sx - L10.AVAL_W + 46), H); }
    ctx.drawImage(img, Math.round(sx - L10.AVAL_W + 44), bob - 2);
    for (let i = 0; i < 22; i++) {
      const y = 30 + hsh(i * 5.7) * 236, x = sx + 6 - (y - 150) * 0.2 + hsh(i * 3.1 + Math.floor(G.t / 4)) * 30;
      ctx.fillStyle = i % 2 ? '#ffffff' : '#cfe0f6'; const s = 1 + (i % 4); ctx.fillRect(Math.round(x), Math.round(y + bob), s, s);
    }
    if (!RUN.done && sx > 0 && sx < 120 && riding()) M8.bang(sx + 36, 96);
  },
  drawOverlay() {},
  // the run's HUD: how far down the slope the sled is, and the avalanche behind it
  hud() {
    if (!RUN.started || RUN.done || G.state !== 'play' && G.state !== 'pause') return;
    const p = G.p, x0 = 150, w = 180, y = 40, u = v => clamp((v - S0) / (S1 - S0), 0, 1);
    ctx.fillStyle = 'rgba(8,10,20,0.6)'; ctx.fillRect(x0 - 6, y - 5, w + 12, 13);
    ctx.fillStyle = '#3a4270'; ctx.fillRect(x0, y, w, 3);
    ctx.fillStyle = '#eef6ff'; ctx.fillRect(x0, y - 1, Math.round(u(RUN.av.x + 20) * w), 5);
    ctx.fillStyle = '#ffcf5a'; ctx.fillRect(x0 + w - 2, y - 3, 2, 9);
    if (p) { const hx = x0 + Math.round(u(p.x) * w); ctx.fillStyle = '#1a1a26'; ctx.fillRect(hx - 3, y - 4, 7, 9); ctx.fillStyle = '#e24a40'; ctx.fillRect(hx - 2, y - 3, 5, 7); }
  },
  state: RUN
};
function arrow(x, y) {
  x = Math.round(x); y = Math.round(y);
  ctx.fillStyle = '#1a1a26'; ctx.fillRect(x - 3, y - 9, 7, 7); ctx.fillRect(x - 6, y - 3, 13, 3); ctx.fillRect(x - 4, y, 9, 2); ctx.fillRect(x - 2, y + 2, 5, 2);
  ctx.fillStyle = '#ffe066'; ctx.fillRect(x - 2, y - 8, 5, 6); ctx.fillRect(x - 5, y - 2, 11, 2); ctx.fillRect(x - 3, y, 7, 2); ctx.fillRect(x - 1, y + 2, 3, 1);
}

RIDES.sled = {
  help: 'Z: JUMP   DOWN: DUCK   X: FIRE   RIGHT: FASTER',
  update(p, r) {
    const R = ctl('right') && !ctl('left'), L = ctl('left') && !ctl('right');
    const tgt = r.boost > 0 ? 4.6 : (R ? 3.8 : L ? 2.4 : 3.2) * (r.slow > 0 ? 0.5 : 1);
    r.v += (tgt - r.v) * (r.boost > 0 ? 0.3 : 0.08);
    if (r.boost > 0) r.boost--;
    if (r.slow > 0) r.slow--;
    p.x += r.v; p.facing = 1; p.vx = 0;
    const jump = ctlTap('jump'), onG = r.jy <= 0;
    r.duck = ctl('down') && onG && !jump;
    if (jump && onG) { r.vy = 4.6; r.jy = 0.01; Snd.jump(); }
    if (r.jy > 0) {
      if (!ctl('jump') && r.vy > 2.4 && RUN.whee <= 0) r.vy = 2.4;       // a tap is a short hop (not off a ramp, not with a Skid sliding up: RUN.whee)
      r.jy += r.vy; r.vy -= 0.22;
      if (r.jy <= 0) { r.jy = 0; r.vy = 0; puff(p.x, p.y, 6); }
    }
    // the slope for the camera's next place, so that the sled, the robots and the picture agree this frame
    L10.syncSlope(L10.camAfter(p.x));
    p.y = groundAt(p.x) - r.jy; p.onGround = r.jy <= 0; p.onPlat = null; p.crouch = false;
    if (r.jy <= 0 && G.t % 3 === 0) G.parts.push({ type: 'spark', x: p.x - 18, y: p.y - 1, vx: -rand(0.6, 1.6), vy: -rand(0.4, 1.6), g: 0.1, life: rand(10, 18), max: 18, size: G.t % 2 ? 1 : 2, c: G.t % 2 ? '#ffffff' : '#cfe0f6' });
    if (r.cd > 0) r.cd--;
    if (p.muzzle > 0) p.muzzle--;
    if (ctl('fire') && r.cd <= 0 && !r.duck) {
      r.cd = 9; p.muzzle = 4;
      G.pb.push({ x: p.x + 14, y: p.y - 15, vx: 7.5, vy: (7.5 - r.v) * K, dmg: 1, life: 70 });
      Snd.shoot();
    }
    if (p.x >= S1 - 24) { const v = r.v; exitRide(p, false); madeIt(p, p.x + 8, v); }      // off the sled
  },
  box: (p, r) => r.duck ? { x: p.x - 11, y: p.y - 18, w: 24, h: 18 } : { x: p.x - 11, y: p.y - 31, w: 24, h: 31 },
  draw(p, r) {
    const x = Math.round(p.x), y = Math.round(p.y), show = !(p.inv > 0 && Math.floor(p.inv / 3) % 2);
    ctx.save(); ctx.translate(x, y); ctx.rotate(TILT + (r.jy > 0 ? -r.vy * 0.03 : 0));
    if (show) {
      ctx.save(); ctx.beginPath(); ctx.rect(-30, -60, 60, 52); ctx.clip();
      drawHero(HEROES[G.hero], -3, r.duck ? 5 : -7, 1, { pose: 'crouch', t: p.t, aim: 'fwd', weapon: p.weapon, muzzle: r.duck ? 0 : p.muzzle });
      ctx.restore();
    }
    blit(S.sled(), 0, 0);
    ctx.restore();
  },
  hurt(p, r) {
    p.hearts--;
    G.shake = Math.max(G.shake, 4);
    if (p.hearts <= 0) {
      exitRide(p, false);
      p.dead = 1; p.vy = -4.5; p.vx = 0.8; p.rot = 0; p.knife = 0; p.muzzle = 0;
      RUN.sledX = p.x; RUN.sledV = 0;
      Snd.die();
    } else { p.inv = DIFF.safe(110); Snd.hurt(); }
  },
  hud() {
    text('SLED', 131, 8, '#ffe066');
    text('Z JUMP', 131, 20, '#ffffff');
    R(180, 22, 5, 2, '#ffffff'); R(181, 24, 3, 1, '#ffffff'); R(182, 25, 1, 1, '#ffffff'); R(182, 19, 1, 3, '#ffffff');   // a down arrow
    text('DUCK', 189, 20, '#ffffff');
  }
};

// ---------------------------------------------------------------------------------------------------------------------
// THE TOY TRAIN
// ---------------------------------------------------------------------------------------------------------------------
const RAIL = { pets: [], balloons: [], popped: 0 };
const END_X = RAIL1 - 38;
function drawTrain(x, y, r, hero) {
  x = Math.round(x); y = Math.round(y);
  const pets = r.pets || [];
  for (let i = 0; i < Math.min(3, pets.length); i++) M10.put(S.pet(pets[i], 0), x - 62 + i * 11, y - 16 - (Math.floor(G.t / 12 + i) % 2), 1);
  blit(S.wagon(), x - 52, y);
  // the cab: dark inside, the driver's head at its window
  ctx.fillStyle = '#2a1830'; ctx.fillRect(x - 22, y - 34, 14, 14);
  if (hero) { ctx.save(); ctx.beginPath(); ctx.rect(x - 22, y - 34, 14, 14); ctx.clip(); drawHero(HEROES[G.hero], x - 16, y - 1, 1, { pose: 'idle', t: 0, aim: 'fwd', weapon: 'pistol' }); ctx.restore(); }
  blit(S.loco(), x, y);
}
function steam(x, y, n) {
  for (let i = 0; i < n; i++) G.parts.push({ type: 'smoke', x: x + rand(-3, 3), y, vx: rand(-0.5, 0.5), vy: -rand(0.8, 1.8), life: rand(20, 34), max: 34, size: rand(2, 4) });
}
// wait: the hero has just got out (Down+Z). The train takes him back only after he has stepped away from it once.
function parkTrain(x, r, end) {
  G.props.push({ k: end ? 'trainend' : 'toytrain', x, y: FLOOR, hitT: 0, dead: false, hp: r.hp, pets: r.pets, wh: r.wh, wait: !end });
}
RIDES.toytrain = {
  help: 'X: CORKS   C: WHISTLE   DOWN+Z: GET OUT',
  update(p, r) {
    const mv = ctl('right') && !ctl('left') ? 1 : ctl('left') && !ctl('right') ? -1 : 0;
    r.v += ((mv > 0 ? 2.6 : mv < 0 ? -1.4 : 0) - r.v) * 0.1;
    if (Math.abs(r.v) < 0.03) r.v = 0;
    p.x = clamp(p.x + r.v, RAIL0 - 8, END_X + 1); p.y = FLOOR; p.facing = 1; p.vx = 0; p.onGround = true; p.onPlat = null;
    r.t++;
    if (r.t % (Math.abs(r.v) > 1 ? 7 : 22) === 0) steam(p.x + 14, p.y - 44, 1);
    if (Math.abs(r.v) > 0.6 && r.t % 9 === 0) Snd.noise(0.03, 0.025, 1200);
    if (r.cd > 0) r.cd--;
    if (r.wh > 0) r.wh--;
    if (ctl('fire') && r.cd <= 0) {
      r.cd = 14;
      G.pb.push({ x: p.x + 34, y: p.y - 14, vx: 6.5, vy: 0, dmg: 2, life: 60, draw: b => blit(S.cork(), b.x, b.y) });
      Snd.tone('square', 260, 120, 0.06, 0.08); Snd.noise(0.05, 0.06, 2000);
    }
    if (ctlTap('bomb') && r.wh <= 0) {
      r.wh = 360;
      let n = 0;
      for (const e of G.enemies) if (TOYS[e.type] && e.active && !e.dead && e.x > G.cam.x - 10 && e.x < G.cam.x + W + 10) { e.stun = 120; n++; }
      steam(p.x + 4, p.y - 44, 10);
      Snd.tone('sine', 1250, 1180, 0.22, 0.09); Snd.tone('sine', 1250, 1180, 0.4, 0.09, 0.28);
      G.texts.push({ x: p.x, y: p.y - 66, s: 'TOOT TOOT!', t: 70, c: '#ffe066' });
    }
    // a toy robot in the way of a rolling train is knocked down
    if (Math.abs(r.v) > 1) {
      const b = this.box(p, r);
      for (const e of G.enemies) {
        if (!TOYS[e.type] || !e.active || e.dead || (e.ramT && G.t - e.ramT < 24) || !overlap(b, ebox(e))) continue;
        e.ramT = G.t; damageEnemy(e, 2); sparks(e.x, e.y - 14, 5); Snd.clank();
      }
    }
    if (p.x >= END_X) {                                           // the buffer: the end of the line
      parkTrain(END_X, r, true);
      exitRide(p, false); p.x = END_X + 20;
      G.texts.push({ x: END_X, y: FLOOR - 70, s: 'END OF THE LINE!', t: 110, c: '#ffe066' });
      Snd.tone('sine', 1250, 1180, 0.3, 0.08); steam(END_X + 14, FLOOR - 44, 8);
      return;
    }
    if (ctlTap('jump') && ctl('down')) { parkTrain(p.x, r, false); exitRide(p, false); }
  },
  box: p => ({ x: p.x - 28, y: p.y - 40, w: 62, h: 40 }),
  draw(p, r) { drawTrain(p.x, p.y, r, !(p.inv > 0 && Math.floor(p.inv / 3) % 2)); },
  hurt(p, r) {
    if (--r.hp <= 0) {
      const x = p.x;
      exitRide(p, true);
      boom(x, FLOOR - 20, 1); debris(x, FLOOR - 20, 8, '#30a09c'); debris(x - 50, FLOOR - 12, 5, '#4470d0');
      G.texts.push({ x, y: FLOOR - 60, s: 'THE TRAIN IS BROKEN!', t: 100, c: '#ff8a80' });
    } else { p.inv = 60; Snd.clank(); G.shake = Math.max(G.shake, 2); }
  },
  hud(r) {
    text('TRAIN', 131, 8, '#ffe066');
    for (let i = 0; i < 5; i++) R(172 + i * 9, 9, 7, 5, i < r.hp ? '#8be0a8' : '#3a3a4a');
    text('C', 131, 20, r.wh > 0 ? '#8a93b0' : '#ffffff');
    R(141, 21, 60, 5, '#3a3a4a'); R(141, 21, Math.round(60 * (1 - r.wh / 360)), 5, r.wh > 0 ? '#8a93b0' : '#8be0f0');
  }
};
PROP_TYPES.toytrain = {
  make(o) { if (o.hp == null) o.hp = 5; if (!o.pets) o.pets = []; o.t = 0; },
  box: () => null, hit() {},
  update(o) {
    const p = G.p; o.t++;
    if (p.dead || p.ride) return;
    if (Math.abs(p.x - (o.x - 12)) > 26) { o.wait = false; return; }
    if (o.wait || !p.onGround || p.onPlat || Math.abs(p.y - o.y) > 6) return;
    if (!boardRide(p, { type: 'toytrain', hp: o.hp, pets: o.pets, cd: 10, wh: o.wh || 0, v: 0, t: 0 })) return;
    p.x = o.x; p.y = FLOOR; o.dead = true;
    Snd.tone('sine', 1250, 1180, 0.16, 0.07);
    L10.tip('trainkeys', 'X: CORKS   C: WHISTLE STUNS THE TOYS!', 220);
  },
  draw(o) { drawTrain(o.x, o.y, o, false); if (Math.floor(G.t / 20) % 2) arrow(o.x - 15, o.y - 50); }
};
PROP_TYPES.trainend = { box: () => null, hit() {}, draw(o) { drawTrain(o.x, o.y, o, false); } };

// ---------------------------------------------------------------------------------------------------------------------
// THE PAPER PLANE
// ---------------------------------------------------------------------------------------------------------------------
const PERCH_X = 7096, PERCH_Y = 112, DOWN_X = 8000;
const BALLOONS = [[7240, 120], [7330, 142], [7420, 150], [7510, 128], [7600, 168], [7700, 150], [7800, 186], [7900, 160]];
function drawPlane(x, y, a) { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(a); blit(S.plane(), 0, 0); ctx.restore(); }
RIDES.paperplane = {
  help: 'UP: STAY UP   DOWN: DIVE   X: FIRE',
  update(p, r) {
    r.t++;
    const tv = p.x > DOWN_X ? 1.4 : ctl('up') || ctl('jump') ? 0.12 : ctl('down') ? 1.3 : 0.42;
    r.vy += (tv - r.vy) * 0.08;
    p.x += 2.5; p.y = Math.max(44, p.y + r.vy); p.facing = 1; p.vx = 0; p.onGround = false; p.onPlat = null;
    if (r.cd > 0) r.cd--;
    if (p.muzzle > 0) p.muzzle--;
    if (ctl('fire') && r.cd <= 0) { r.cd = 10; p.muzzle = 4; G.pb.push({ x: p.x + 18, y: p.y - 8, vx: 6.4, vy: 2.2, dmg: 1, life: 70 }); Snd.shoot(); }
    if (r.t % 5 === 0) G.parts.push({ type: 'spark', x: p.x - 20, y: p.y - 2, vx: -0.4, vy: 0, life: 12, max: 12, size: 1, c: '#ffffff' });
    if (p.y >= FLOOR - 3) {                                       // touch-down
      const x = p.x;
      exitRide(p, false); p.y = FLOOR - 4; p.vy = -2;
      G.props.push({ k: 'planedown', x: x + 6, y: FLOOR, hitT: 0, dead: false });
      dust(x, FLOOR, 8);
      G.texts.push({ x, y: FLOOR - 50, s: RAIL.popped >= BALLOONS.length ? 'ALL THE BALLOONS! +2000' : 'NICE LANDING!', t: 100, c: '#ffe066' });
      if (RAIL.popped >= BALLOONS.length) addScore(2000, x, FLOOR - 36);
      Snd.tone('triangle', 500, 900, 0.2, 0.06);
    }
  },
  box: p => ({ x: p.x - 14, y: p.y - 24, w: 34, h: 26 }),
  draw(p, r) {
    if (!(p.inv > 0 && Math.floor(p.inv / 3) % 2)) drawHero(HEROES[G.hero], p.x - 3, p.y - 3, 1, { pose: 'crouch', t: p.t, aim: 'fwd', weapon: p.weapon, muzzle: p.muzzle });
    drawPlane(p.x, p.y, clamp(r.vy * 0.25, -0.1, 0.5));
  },
  hurt(p) {                                                       // the plane is the armour: it folds, the hero drops unhurt
    const x = p.x, y = p.y;
    exitRide(p, true);
    debris(x, y, 6, '#eef6ff'); Snd.noise(0.12, 0.08, 2600);
    G.texts.push({ x, y: y - 30, s: 'CRUMPLED!', t: 70, c: '#ffffff' });
  },
  hud() { text('PAPER PLANE', 131, 8, '#ffe066'); text(RAIL.popped + '/' + BALLOONS.length + ' BALLOONS', 131, 20, '#ffffff'); }
};
PROP_TYPES.planeperch = {
  make(o) { o.y = PERCH_Y; },
  box: () => null, hit() {},
  update(o) {
    const p = G.p;
    if (p.dead || p.ride || !p.onPlat || p.onPlat.t !== 'shelf' || Math.abs(p.x - o.x) > 16) return;
    if (!boardRide(p, { type: 'paperplane', vy: -0.6, t: 0, cd: 10 })) return;
    p.y = PERCH_Y - 8; o.dead = true;
    Snd.tone('triangle', 600, 1200, 0.2, 0.06);
    L10.tip('planekeys', 'UP: STAY UP   DOWN: DIVE   POP THE BALLOONS!', 220);
  },
  draw(o) {
    drawPlane(o.x, o.y - 5, -0.08);
    if (Math.floor(G.t / 20) % 2) arrow(o.x, o.y - 26);
    for (let i = 1; i < 9; i++) { ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(Math.round(o.x + 30 + i * 16), Math.round(o.y - 4 + i * i * 0.5), 3, 1); }
  }
};
PROP_TYPES.planedown = { box: () => null, hit() {}, draw(o) { drawPlane(o.x, o.y - 6, 0.12); } };

L10.rail = {
  load() { RAIL.balloons = BALLOONS.map(([x, y], i) => ({ x, y, k: i, got: false })); RAIL.popped = 0; },
  update() {
    const p = G.p;
    if (!p || p.dead) return;
    const b = pbox(p);
    for (const q of RAIL.balloons) {
      if (q.got || !overlap(b, { x: q.x - 8, y: q.y - 26, w: 16, h: 22 })) continue;
      q.got = true; RAIL.popped++;
      addScore(200, q.x, q.y - 30); Snd.tone('square', 900, 300, 0.05, 0.07); Snd.noise(0.05, 0.07, 4000);
      debris(q.x, q.y - 16, 4, ['#e24a40', '#e8b830', '#30a09c'][q.k % 3]);
    }
  },
  drawBehind(cx) {
    for (const q of RAIL.balloons) if (!q.got && q.x > cx - 20 && q.x < cx + W + 20) blit(S.balloon(q.k), q.x, q.y + Math.round(Math.sin(G.t / 16 + q.k) * 2));
  },
  // a freed pet runs to the train's wagon while the hero rides the train (true: the run is taken care of)
  petRun(o) {
    const p = G.p, r = p && !p.dead && p.ride && p.ride.type === 'toytrain' ? p.ride : null;
    if (!r || o.x < G.cam.x - 20) return false;
    const wx = p.x - 52, dx = wx - o.x;
    if (Math.abs(dx) < 8) { r.pets.push(o.id % 3); o.x = -1e6; Snd.tone('sine', 900, 1300, 0.08, 0.05); return true; }
    o.x += Math.sign(dx) * Math.min(3.2, Math.abs(dx)); o.y = groundAt(o.x);
    return true;
  }
};
}
