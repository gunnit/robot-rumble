'use strict';
// =====================================================================================================================
// Mission 2 (VIGO HILLS) upgrade 2026-12 (design proposals/next-steps/designs/upgrade-m2.json): the ROBO BEAR becomes
// a real mini-boss. Its lock at camera x 2250 gets WARNING, its own tune (TRACKS.robobear) and a checkpoint (at 2250
// while it lives, 2251 after); robots left from before the lock run off. It has 90 hp and its whole routine:
//   THROW       the boulder or log now shows where it will land: a shadow under the hero while it lifts, then blinking
//               brackets on the landing spot until it lands.
//   TREE SHAKE  (new) it walks to the nearest chestnut tree, hugs it and shakes: the canopy sways, a red ! and three
//               dashed rings blink under the canopy for 60 frames, then three dead branches crack off onto the rings.
//               It cannot move while it shakes: shoot it. Only the branches hurt.
//   CHARGE      the pawing now shows a dashed lane on the ground as far as it will run.
//   ROAR        at half health: ROAR!, its chest plate cracks (CRACK! and a heart) and two wolves run in from both
//               edges. While a wolf lives it only throws. When it falls any wolf left runs off.
// Built around the existing bear (src/level2_enemies.js) by wrapping ENEMY_TYPES.robobear.
// =====================================================================================================================
{
const L = LEVELS[1], Math = globalThis.Math;
const RB = { AT: 2250, HP: 90, T_SHAKE: 60, RING: 11, GAP: 42 };
const RB_T = ENEMY_TYPES.robobear;
const go = (e, s) => { e.state = s; e.st = 0; };
const heroes = () => missionPlayers().filter(p => !p.dead);
const ring = (x, y, r, on, c = '#ff3b30') => {
  // a dashed ring on the ground (a flat ellipse of dashes), blinking slowly
  ctx.fillStyle = on ? 'rgba(255,59,48,0.28)' : 'rgba(255,224,102,0.22)';
  for (let j = -4; j <= 4; j++) { const w = Math.round(r * Math.sqrt(1 - (j / 5) * (j / 5))); ctx.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2, 1); }
  for (let i = 0; i < 20; i++) {
    if (i % 2) continue;
    const a = i / 20 * Math.PI * 2, px = Math.round(x + Math.cos(a) * r), py = Math.round(y + Math.sin(a) * 5);
    R(px - 2, py - 1, 5, 3, 'rgba(20,10,10,0.6)'); R(px - 1, py, 3, 2, on ? c : '#ffe066');
  }
};

globalThis.L2M = { ring };   // shared with src/level2_robots.js

// a red-and-yellow tune of its own: a fast reel in E minor on the gaita (square) over an E drone, 6/8
TRACKS.robobear = {
  bpm: 200, lead: 'square',
  bass: [52, 0, 59, 64, 0, 59],
  mel: [
    76, 0, 71, 67, 0, 71, 76, 0, 78, 79, 78, 76, 74, 0, 69, 66, 0, 69, 74, 0, 76, 78, 76, 74,
    76, 0, 71, 67, 0, 71, 72, 71, 69, 71, 0, 67, 69, 0, 71, 72, 74, 76, 71, 0, 0, 76, 0, 0,
    79, 0, 79, 78, 76, 74, 76, 0, 76, 74, 72, 71, 72, 0, 74, 76, 0, 79, 78, 0, 74, 71, 0, 0,
    79, 0, 81, 79, 78, 76, 74, 0, 72, 71, 0, 69, 67, 0, 69, 71, 72, 74, 76, 0, 0, 64, 67, 71
  ],
  drums: { kick: 'x..x..', snare: '...x..', hat: '.x.x.x' }
};

// ---- the lock: WARNING, the tune, the checkpoint; leftovers run off ---------------------------------------------------
let on = false;
function runOff(e, how) { e.runOff = how; e.lock = null; e.inv = true; }
const baseUpdate = L.update, baseLoad = L.load;
L.load = function (cp) { on = false; baseLoad.call(this, cp); };
L.update = function () {
  baseUpdate.call(this);
  const lk = G.locks.find(l => l.at === RB.AT);
  if (!lk) return;
  if (lk.active && !lk.done) {
    G.checkpoint = RB.AT;
    if (!on) {
      on = true; G.warnT = 160; Music.play('robobear'); Snd.noise(1.5, 0.3, 300);
      for (const e of G.enemies) if (!e.dead && e.active && !e.lock && e.x < RB.AT + W + 20 && (e.type === 'wolf' || e.type === 'eagle')) runOff(e, e.type === 'eagle' ? 'up' : -1);
    }
  } else if (lk.done && on) {
    on = false;
    if (Music.track === TRACKS.robobear) Music.play(L.music);
    if (G.p && G.p.x > RB.AT - 40 && G.checkpoint < RB.AT + 1) G.checkpoint = RB.AT + 1;
  }
};
// a wolf or eagle that runs off does nothing else and touches no one
for (const k of ['wolf', 'eagle']) {
  const T = ENEMY_TYPES[k], up = T.update, ct = T.contact;
  T.update = function (e) {
    if (!e.runOff) return up.call(this, e);
    if (e.runOff === 'up') { e.y -= 2; if (e.y < -40) e.dead = true; return; }
    e.facing = e.runOff; e.x += e.runOff * 3; e.ph = ((e.ph || 0) + 0.15) % 1;
    if (e.x < G.cam.x - 40 || e.x > G.cam.x + W + 40) e.dead = true;
  };
  T.contact = e => e.runOff ? 'none' : typeof ct === 'function' ? ct(e) : ct;
}

// ---- the MEGA BEAR's acts under its name bar -----------------------------------------------------------------------------
L.drawHUD = function () {
  const e = G.enemies.find(o => o.type === 'megabear' && !o.dead && o.state !== 'intro' && o.state !== 'dying');
  if (!e || G.state === 'over') return;
  const n = e.act || 1;
  text('ACT ' + n + ' OF 3', 141, 55, '#ffe066');
  for (let i = 0; i < 3; i++) { ctx.fillStyle = '#1a1020'; ctx.fillRect(212 + i * 10, 55, 7, 7); ctx.fillStyle = i < n ? '#ffe066' : '#3a3f5c'; ctx.fillRect(213 + i * 10, 56, 5, 5); }
};

// ---- the ROBO BEAR ------------------------------------------------------------------------------------------------------
RB_T.hp = RB.HP;
const baseUpd = RB_T.update, baseDraw = RB_T.draw, baseKill = RB_T.onKill, baseMake = RB_T.make;
RB_T.make = function (e, s) { baseMake(e, s); Object.assign(e, { roared: false, didShake: false, tree: null, rings: [], wolves: [] }); };
const wolvesUp = e => e.wolves.some(w => !w.dead && !w.runOff && !w.pieces);

function landingX(b) {
  let x = b.x, y = b.y, vx = b.vx, vy = b.vy;
  for (let i = 0; i < 400; i++) { x += vx; y += vy; vy += b.g || 0; if (y >= groundAt(x)) break; }
  return x;
}
function nearestTree(e) {
  let best = null;
  // never a tree next to a hero: walking up to it would corner the hero against the bear
  for (const o of G.props) if (o.k === 'chestnuttree' && o.x > G.cam.x + 40 && o.x < G.cam.x + W - 40 && !heroes().some(p => Math.abs(p.x - o.x) < 110) && (!best || Math.abs(o.x - e.x) < Math.abs(best.x - e.x))) best = o;
  return best;
}

RB_T.update = function (e) {
  if (e.pieces || e.state === 'dying') return baseUpd(e);
  const mine = e.state === 'roar2' || e.state === 'hug' || e.state === 'shake';
  if (mine) e.st++;
  // HALF-HEALTH ROAR: the chest plate cracks, a heart, two wolves
  if (!e.roared && e.hp <= e.max / 2 && e.state !== 'intro' && e.state !== 'enter') { e.roared = true; e.tree = null; e.rings = []; go(e, 'roar2'); e.st = 1; }
  if (e.state === 'roar2') {
    e.inv = e.st < 50;
    if (e.st === 1) {
      Snd.noise(0.8, 0.25, 220); G.shake = Math.max(G.shake, 6);
      G.texts.push({ x: e.x, y: e.y - 80, s: 'ROAR!', t: 60, c: '#ff6b4a' });
    }
    if (e.st % 8 === 0) G.shake = Math.max(G.shake, 3);
    if (e.st === 20) {
      const p = nearestPlayer(e.x);
      sparks(e.x, e.y - 40, 12); G.texts.push({ x: e.x, y: e.y - 64, s: 'CRACK!', t: 60, c: '#ffe066' });
      dropItem('heart', e.x + (p.x < e.x ? -20 : 20), e.y - 40, p.x < e.x ? -1 : 1);
    }
    if (e.st === 40) for (const side of [-1, 1]) {
      const w = makeEnemy({ t: 'wolf', x: side > 0 ? G.cam.x + W + 20 : G.cam.x - 20 }, G.locks.find(l => l.at === RB.AT));
      w.active = true; w.facing = -side; G.enemies.push(w); e.wolves.push(w);
    }
    if (e.st >= 60) { e.inv = false; go(e, 'walk'); e.cd = 50; }
    return;
  }
  // TREE SHAKE: walk to the trunk, hug it, shake; the branches fall on the rings
  if (e.state === 'hug') {
    const o = e.tree, side = o.x < e.x ? -1 : 1, tx = o.x - side * 30;
    e.facing = side;
    const d = tx - e.x;
    if (Math.abs(d) > 1.5 && e.st < 150) { e.x += Math.sign(d) * 0.9; e.moving = true; e.ph = (e.ph + 0.9 / 20) % 1; }
    else { go(e, 'shake'); e.moving = false; e.rings = [-RB.GAP, 0, RB.GAP].map(k => o.x + k); Snd.tone('sawtooth', 120, 90, 0.4, 0.05); }
    e.y = groundAt(e.x);
    return;
  }
  if (e.state === 'shake') {
    const o = e.tree;
    o.shake = Math.max(o.shake, 6); G.treeShake = Math.max(G.treeShake || 0, 6);
    if (e.st % 12 === 0) Snd.noise(0.15, 0.05, 900);
    if (e.st === RB.T_SHAKE) {
      for (const x of e.rings) G.eb.push({ k: 'l2branch', x, y: o.y - 70, vx: 0, vy: 0.5, g: 0.25, r: 0, life: 200, rot: (x - o.x) * 0.02 });
      Snd.noise(0.3, 0.12, 2000);
    }
    if (e.st >= RB.T_SHAKE + 30) { e.rings = []; e.tree = null; go(e, 'recover'); }
    return;
  }
  const was = e.state;
  baseUpd(e);
  if (was === 'walk' && e.state !== 'walk') {
    // while a wolf lives it only throws
    if ((e.state === 'paw' || e.state === 'rear') && wolvesUp(e)) { go(e, 'lift'); e.held = 'boulder'; }
    // the shake comes before every other charge (THROW, SHAKE, CHARGE, THROW, ...)
    else if (e.state === 'paw' && !e.didShake && !wolvesUp(e)) {
      const o = nearestTree(e);
      if (o) { e.didShake = true; e.tree = o; e.atk--; go(e, 'hug'); }
    } else if (e.state === 'paw') e.didShake = false;
  }
  // a thrown boulder or log: where it will land
  if (e.state === 'throw' && e.st <= 1) for (const b of G.eb) if ((b.k === 'boulder' || b.k === 'log') && !b.lx) b.lx = landingX(b);
};

RB_T.draw = function (e) {
  if (e.state === 'hug' || e.state === 'shake' || e.state === 'roar2') {
    // hugging and shaking the trunk, or roaring: the bear up on its hind legs
    const s = e.state, x = e.x;
    e.state = e.state === 'roar2' ? 'roar' : 'rear';
    if (s === 'shake') e.x += Math.round(Math.sin(G.t * 1.7) * 1.5);
    if (s === 'hug') e.state = 'walk';
    baseDraw(e); e.x = x; e.state = s;
  } else baseDraw(e);
};

// The warnings on the ground, drawn over the grass in front (LV.drawOverlay): the branches' rings, the shadow and the
// brackets of a throw, the lane of a charge
function marks() {
  const on = Math.floor(G.t / 10) % 2;
  for (const e of G.enemies) {
    if (e.type !== 'robobear' || e.dead || e.pieces || e.state === 'dying') continue;
    if (e.state === 'shake' && e.st < RB.T_SHAKE + 20) {
      for (const x of e.rings) ring(x, groundAt(x) - 2, RB.RING + 3, on);
      if (e.st < RB.T_SHAKE && e.st % 10 < 7) text('!', e.tree.x + 1, e.tree.y - 112, '#ff3b30', 2, 'center');
    }
    if (e.state === 'lift') {
      const p = nearestPlayer(e.x), gy = Math.round(groundAt(p.x)), k = Math.min(1, e.st / 38), w = Math.round(12 + k * 10);
      ctx.fillStyle = 'rgba(0,0,0,' + (0.2 + 0.25 * k).toFixed(2) + ')'; ctx.fillRect(Math.round(p.x - w / 2), gy - 3, w, 4);
    }
    if (e.state === 'paw') {
      const goal = clamp(e.goal + e.facing * 16, e.x - 140, e.x + 140), a = Math.min(e.x, goal), b = Math.max(e.x, goal);
      for (let x = a + (G.t >> 1) % 10; x < b; x += 10) { const gy = Math.round(groundAt(x)); R(Math.round(x) - 1, gy - 4, 8, 5, 'rgba(20,10,10,0.55)'); R(Math.round(x), gy - 3, 6, 3, on ? '#ff3b30' : '#ffe066'); }
    }
  }
  // a thrown boulder or log: blinking brackets on its landing spot until it lands
  for (const b of G.eb) {
    if (b.lx == null || b.roll || b.life <= 0) continue;
    const x = Math.round(b.lx), gy = Math.round(groundAt(b.lx)), c = Math.floor(G.t / 8) % 2 ? '#ff3b30' : '#ffe066';
    for (const [dx, dy, w, h] of [[-13, -8, 3, 7], [-13, -3, 7, 3], [11, -8, 3, 7], [7, -3, 7, 3]]) { R(x + dx - 1, gy + dy - 1, w + 2, h + 2, 'rgba(20,10,10,0.55)'); R(x + dx, gy + dy, w, h, c); }
  }
}
const baseOverlay = L.drawOverlay;
L.drawOverlay = function (cx) { baseOverlay.call(this, cx); ctx.save(); ctx.translate(-cx, 0); marks(); if (globalThis.MB_CLUB_MARKS) MB_CLUB_MARKS(); ctx.restore(); };

RB_T.onKill = function (e, cx, cy, b) {
  e.rings = []; e.tree = null;
  for (const w of e.wolves) if (!w.dead && !w.pieces) runOff(w, w.x < e.x ? -1 : 1);
  return baseKill.call(this, e, cx, cy, b);
};

// a dead branch: falls onto its ring and hurts only there
EB_TYPES.l2branch = {
  r: 0,
  update(b) { b.rot += 0.05; },
  onGround(b) {
    const gy = groundAt(b.x);
    for (const p of heroes()) if (Math.abs(p.x - b.x) < RB.RING + 2 && p.y > gy - 40) hurtPlayer(p);
    dust(b.x, gy, 5); Snd.noise(0.2, 0.1, 700); G.shake = Math.max(G.shake, 2);
    for (let i = 0; i < 5; i++) G.parts.push({ type: 'debris', x: b.x + (i - 2) * 4, y: gy - 4, vx: (i - 2) * 0.6, vy: -2 - (i % 2), g: 0.22, life: 50, max: 50, size: 3, c: i % 2 ? '#6b4a2e' : '#8a6a44' });
  },
  draw(b) {
    ctx.save(); ctx.translate(Math.round(b.x), Math.round(b.y)); ctx.rotate(b.rot);
    RO(-12, -2, 24, 4, '#6b4a2e'); R(-12, -2, 24, 1, '#8a6a44');
    RO(-6, -7, 3, 6, '#6b4a2e'); RO(4, 1, 3, 5, '#6b4a2e'); R(-11, -4, 3, 2, '#7a8a3a'); R(8, -4, 3, 2, '#7a8a3a');
    ctx.restore();
  }
};
}
