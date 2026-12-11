'use strict';
var L11 = L11 || {};
// =====================================================================================================================
// Mission 11 (PREHISTORIC SEAS): the sea robots, the babies in their cages and the shells. Looks: level11_kit.js.
//
//   ENEMY_TYPES.clawbot   hp 3, 100 points. A robot crab. Walks up to 40 px from the hero; from 70 px it stops,
//                         raises both claws for 36 frames (yellow eyes, '!'), then snaps 30 px forward. Only the snap
//                         hurts: step back or jump over it. It rests 50 frames afterwards.
//   ENEMY_TYPES.rolly     hp 2, 150. A robot ammonite. Rolls onto the screen, wiggles for 40 frames (yellow eye, '!',
//                         a beep), then rolls at the hero's side at 2.6 px a frame and on off the screen: jump over it
//                         (24 px tall) or shoot it first. Only the roll hurts.
//   ENEMY_TYPES.snapjaw   hp 3, 200. A robot mosasaur (a leaper, below). At sea it lands in the water; at the lagoon
//                         (called by the boss) it lands on the rock, lies there, flops back and swims off.
//   ENEMY_TYPES.ironjaw   hp 3, 200. A robot Dunkleosteus, the cave's leaper. It swims in the tide in front of the
//                         ledges, lands on the rock in its ring, lies there 56 frames and flops back.
//   A LEAPER swims under water (fin and lamp only: no shot can touch it) and keeps 70-120 px from the hero. Then it
//   puts a ring where the hero stands and shows its yellow lamp and '!' for 56 frames, and leaps in an arc onto the
//   ring (46 frames). The arc hurts only on its way down (the second half): move out of the ring, or at sea dive.
//   It can be shot from the moment it leaves the water until it is back under: in the air, floating after a landing
//   at sea (34 frames), or lying on the rock (56 frames). One leaper at a time leaps (L11.slot).
//   ENEMY_TYPES.skipper   hp 1, 150. A robot ichthyosaur, at sea, in pairs (spec pair: 0 or 1). It surfaces ahead of
//                         the hero, shows a dotted arc (the way it will jump) and yellow eyes for 50 frames, then
//                         jumps along the dots (60 frames) right through where the hero stands, and swims away.
//                         Dive under it (Down), or shoot it while it waits at the surface.
//   ENEMY_TYPES.mine11    hp 1, 50. An Oggle mine drifting on the water. Shoot it from far away. Ride up to it and
//                         it blinks fast for 30 frames, then pops (26 px): get away, or dive. It never hurts by touch.
//   ENEMY_TYPES.clamp11   hp 5, 200. A robot giant clam on the cave's ledges. Shut (no shot gets in) 90 frames,
//                         opening 30 (yellow eyes, '!'), open 70 (its pearl glows: shoot it; the last 24 frames the
//                         eyes are yellow again and '!'), then it snaps shut: whoever stands within 18 px is hurt.
//   The rule for all of them: no hit without yellow eyes first.
//   POW_KINDS.turtle11, longneck11, ichthy11: babies in Oggle cages (at sea the cage floats on a raft). Freeing one
//   shows a TRUE FACT card (level11.js).
//   PROP_TYPES.shell11 (a giant shell with an item in it), barrel11 (a floating barrel).
// Tuning from the level data (all optional): { cd: frames before the first attack }.
// Everything is private to the block. rand() only in update code.
// =====================================================================================================================
{
const Math = globalThis.Math;
const S = M11.spr, put = M11.put, blit = M8.px.blit;
const { SEA_Y } = L11;
const go = (e, s) => { e.state = s; e.st = 0; };
const heroUp = () => { const p = G.p; return !!p && !p.dead && !p.hidden && !G.intro && G.winT <= 0; };
const down = (e, cx, cy) => { if (L11.robotDown) L11.robotDown(e, cx, cy); };
const onScreen = (e, m = 10) => e.x > G.cam.x + m && e.x < G.cam.x + W - m;
const FAR = { x: -9999, y: -9999, w: 1, h: 1 };          // the box of something under water: no shot, no touch
L11.FAR = FAR;
// walk by v without walking off the screen; from outside it walks in. It never stands on top of the hero (closer than
// e.room px it steps out by the nearer side, or the other one where the screen ends)
function walk(e, v) {
  const cam = G.cam.x, p = G.p;
  if (e.x > cam + W - 16) e.x -= Math.max(0.9, Math.abs(v));
  else if (e.x < cam + 16) e.x += Math.max(0.9, Math.abs(v), e.lock ? 0 : 1.2);
  else {
    let nx = e.x + v;
    const r = e.room || 0;
    if (r && heroUp() && !p.ride) {
      const z0 = p.x - r, z1 = p.x + r;
      if (e.x > z0 && e.x < z1) {
        let s = e.x < p.x ? -1 : 1;
        if (s > 0 && z1 > cam + W - 14) s = -1; else if (s < 0 && z0 < cam + 14) s = 1;
        nx = s < 0 ? Math.max(z0, e.x - 0.9) : Math.min(z1, e.x + 0.9);
      } else if (nx > z0 && nx < z1) nx = e.x <= z0 ? z0 : z1;
    }
    e.x = clamp(nx, cam + 14, cam + W - 14);
  }
  e.y = groundAt(e.x);
}
const bang = (e, h) => M8.bang(e.x, e.y - h, e.st);
let beepAt = -99;
const SFX = {
  beep(k = 0) { if (G.t - beepAt < 5) return; beepAt = G.t; Snd.tone('square', 760 + k * 280, 760 + k * 280, 0.05, 0.035); },
  snap() { Snd.tone('square', 900, 300, 0.08, 0.05); Snd.noise(0.05, 0.05, 2600); },
  roll() { Snd.tone('sawtooth', 160, 260, 0.25, 0.035); },
  splash(big) { Snd.noise(big ? 0.4 : 0.22, big ? 0.12 : 0.07, big ? 700 : 1300); },
  leap() { Snd.tone('sawtooth', 220, 700, 0.18, 0.05); },
  pop() { Snd.noise(0.3, 0.12, 900); Snd.tone('square', 300, 80, 0.2, 0.05); },
  clam() { Snd.tone('triangle', 300, 120, 0.12, 0.08); Snd.noise(0.06, 0.06, 1800); },
  creak() { Snd.tone('triangle', 200, 340, 0.25, 0.03); }
};
L11.SFX = SFX;
// a spray of water drops thrown up at (x, y)
function splash(x, y, n = 12, cols = ['#ffffff', '#d8f6f4', '#6ccac8']) {
  for (let i = 0; i < n; i++) G.parts.push({ type: 'spark', x: x + rand(-8, 8), y: y - rand(0, 3), vx: rand(-1.6, 1.6), vy: rand(-3.6, -0.8), g: 0.16, life: rand(16, 30), max: 30, size: i % 3 ? 1 : 2, c: cols[i % cols.length] });
}
L11.splash = splash;
// a sea robot comes apart: a small bang, bits, sparks, its points; the hearts rule
function scrap(e, cx, cy, b, pts, cols) {
  boom(cx, cy, 0.7);
  debris(cx, cy, 5, cols[0]); debris(cx, cy, 3, cols[1]); sparks(cx, cy, 5, '#e8b830');
  addScore(pts, cx, b.y);
  down(e, cx, cy);
}
L11.bot = { go, heroUp, down, onScreen, walk, bang, scrap };

// ---------------------------------------------------------------------------------------------------------------------
ENEMY_TYPES.clawbot = {
  hp: 3, melee: true, activateMargin: 20,
  contact: e => e.state === 'snap' ? 'hurt' : 'none',
  make(e, s) { e.cd = s.cd ?? 40; e.room = 26; go(e, 'walk'); },
  update(e) {
    e.st++;
    if (e.cd > 0) e.cd--;
    const p = G.p, dx = p.x - e.x, ad = Math.abs(dx);
    if (e.state === 'walk') {
      e.facing = dx < 0 ? -1 : 1;
      walk(e, ad > 40 ? e.facing * 0.7 : 0);
      if (heroUp() && e.cd <= 0 && ad < 70 && onScreen(e) && Math.abs(p.y - e.y) < 40) { go(e, 'warn'); SFX.beep(0); }
    } else if (e.state === 'warn') {
      e.y = groundAt(e.x);
      if (e.st === 18) SFX.beep(1);
      if (e.st >= 36) { go(e, 'snap'); SFX.snap(); }
    } else if (e.state === 'snap') {
      e.x = clamp(e.x + e.facing * 3, G.cam.x + 12, G.cam.x + W - 12); e.y = groundAt(e.x);
      if (e.st >= 10) go(e, 'rest');
    } else {
      e.y = groundAt(e.x);
      if (e.st >= 50) { go(e, 'walk'); e.cd = 70 + Math.floor(rand(0, 40)); }
    }
  },
  draw(e) {
    const warn = e.state === 'warn', snap = e.state === 'snap', step = e.state === 'walk' ? Math.floor(e.t / 10) % 2 : 0;
    FLASH = e.hitT > 0;
    put(S.clawbot(warn || snap, snap, step), e.x + (warn && e.st % 6 < 3 ? 1 : 0), e.y + 1, e.facing);
    FLASH = false;
    if (warn) bang(e, 40);
  },
  box: e => ({ x: e.x - 13, y: e.y - 24, w: 26, h: 24 }),
  onKill(e, cx, cy, b) { scrap(e, cx, cy, b, 100, ['#e8782c', '#3c465c']); }
};

// ---------------------------------------------------------------------------------------------------------------------
ENEMY_TYPES.rolly = {
  hp: 2, activateMargin: 10,
  contact: e => e.state === 'roll' ? 'hurt' : 'none',
  make(e, s) { e.cd = s.cd ?? 20; e.a = 0; go(e, 'come'); },
  update(e) {
    e.st++;
    if (e.cd > 0) e.cd--;
    const p = G.p, cam = G.cam.x;
    if (e.state === 'come') {
      // rolls slowly in until it is well on the screen
      const tgt = e.x > cam + W / 2 ? -1 : 1;
      if (e.x > cam + W - 40 || e.x < cam + 40) { e.x += tgt * 0.9; e.a += tgt * 0.09; }
      e.y = groundAt(e.x); e.facing = p.x < e.x ? -1 : 1;
      if (heroUp() && e.cd <= 0 && e.x > cam + 30 && e.x < cam + W - 30 && Math.abs(p.x - e.x) < 260) { go(e, 'warn'); e.dir = p.x < e.x ? -1 : 1; e.facing = e.dir; SFX.beep(0); }
    } else if (e.state === 'warn') {
      e.y = groundAt(e.x);
      if (e.st === 20) SFX.beep(1);
      if (e.st >= 40) { go(e, 'roll'); SFX.roll(); }
    } else {
      e.x += e.dir * 2.6; e.a += e.dir * 0.2; e.y = groundAt(e.x);
      if (e.st % 5 === 0) dust(e.x - e.dir * 10, e.y, 1, -e.dir);
      if (e.st % 40 === 0) SFX.roll();
      if (e.x < cam - 40 || e.x > cam + W + 40) e.dead = true;      // gone off the screen: not beaten, no points
    }
  },
  draw(e) {
    const warn = e.state === 'warn', wob = warn ? Math.sin(e.st * 0.9) * 0.18 : 0;
    FLASH = e.hitT > 0;
    ctx.save(); ctx.translate(Math.round(e.x), Math.round(e.y - 14)); ctx.rotate(e.a + wob);
    if (e.facing > 0 && e.state !== 'roll') ctx.scale(-1, 1);
    blit(S.rolly(warn), 0, 0);
    ctx.restore();
    FLASH = false;
    if (warn) bang(e, 36);
    if (e.state === 'roll') for (const y of [-21, -13, -5]) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(Math.round(e.x - e.dir * 30), Math.round(e.y + y), 16, 1); }
  },
  box: e => ({ x: e.x - 12, y: e.y - 26, w: 24, h: 26 }),
  onKill(e, cx, cy, b) { scrap(e, cx, cy, b, 150, ['#dc9666', '#b82a34']); }
};

// ---------------------------------------------------------------------------------------------------------------------
// LEAPERS (Snapjaw, Ironjaw). e.water(e): the y of the water it swims in. e.shore: it lands on the rock (else in the
// water). One leaps at a time: L11.slot holds it.
// ---------------------------------------------------------------------------------------------------------------------
L11.slot = null;
const slotFree = e => !L11.slot || L11.slot === e || L11.slot.dead || !L11.slot.active || L11.slot.state === 'swim';
const T_WARN = 56, T_LEAP = 46, T_FLOAT = 34, T_LIE = 56, T_BACK = 26, RING = 20;
function leaperMake(e, s, o) {
  e.cd = s.cd ?? 60; e.shore = o.shore; e.water = o.water; e.ring = true; e.side = s.side === -1 ? -1 : 1; e.leaps = 0;
  e.y = e.water(e); go(e, 'swim');
}
function leaperUpdate(e) {
  e.st++;
  if (e.cd > 0) e.cd--;
  const p = G.p, cam = G.cam.x, wy = e.water(e);
  if (e.state === 'swim') {
    if (L11.slot === e) L11.slot = null;
    // keep 70-120 px from the hero on its side, on the screen; swim in from outside
    if (heroUp()) {
      if (p.x - e.x > 150) e.side = -1; else if (e.x - p.x > 150) e.side = 1;
      if (e.x < cam + 30) e.side = 1; else if (e.x > cam + W - 30) e.side = -1;
      const want = clamp(p.x + e.side * 95, cam + 24, cam + W - 24);
      e.x += clamp(want - e.x, -1.3, 1.3);
    } else e.x += e.facing * 0.6;
    e.facing = p.x < e.x ? -1 : 1;
    e.y = wy;
    if (heroUp() && e.cd <= 0 && slotFree(e) && onScreen(e, 30) && Math.abs(p.x - e.x) < 170 && (!p.ride || !p.ride.dive) && !(L11.noLeap && L11.noLeap())) {
      L11.slot = e;
      e.tx = clamp(p.x, cam + 20, cam + W - 20);
      e.ty = e.shore ? groundAt(e.tx) : SEA_Y - 8;
      go(e, 'warn'); SFX.beep(0);
    }
  } else if (e.state === 'warn') {
    // it backs off to 60-110 px from its ring while its lamp is yellow
    const d = e.tx - e.x, want = Math.abs(d) < 60 ? e.tx - Math.sign(d || 1) * 60 : Math.abs(d) > 110 ? e.tx - Math.sign(d) * 110 : e.x;
    e.x += clamp(want - e.x, -1.4, 1.4); e.y = wy; e.facing = e.tx < e.x ? -1 : 1;
    if (e.st === 28) SFX.beep(1);
    if (e.st >= T_WARN) { e.x0 = e.x; e.y0 = wy; go(e, 'leap'); SFX.leap(); splash(e.x, wy, 14); }
  } else if (e.state === 'leap') {
    const u = e.st / T_LEAP, h = 58 + Math.max(0, e.y0 - e.ty);
    e.u = u;
    e.x = e.x0 + (e.tx - e.x0) * u;
    e.y = e.y0 + (e.ty - e.y0) * u - h * 4 * u * (1 - u);
    if (e.st >= T_LEAP) {
      e.x = e.tx; e.y = e.ty;
      if (e.shore) { go(e, 'lie'); G.shake = Math.max(G.shake, 3); dust(e.x, e.y, 8); SFX.clam(); }
      else { go(e, 'float'); splash(e.x, SEA_Y, 18); SFX.splash(true); }
    }
  } else if (e.state === 'float') {
    e.y = SEA_Y;
    if (e.st >= T_FLOAT) { go(e, 'swim'); e.cd = 120 + Math.floor(rand(0, 60)); splash(e.x, SEA_Y, 6); }
  } else if (e.state === 'lie') {
    e.y = groundAt(e.x);
    if (e.st % 12 === 0) dust(e.x, e.y, 2);
    if (e.st >= T_LIE) { e.x0 = e.x; e.y0 = e.y; e.bx = clamp(e.x + (e.x < p.x ? -30 : 30), cam + 20, cam + W - 20); go(e, 'back'); SFX.splash(false); }
  } else if (e.state === 'back') {
    const u = e.st / T_BACK;
    e.x = e.x0 + (e.bx - e.x0) * u; e.y = e.y0 + (wy - e.y0) * u - 24 * 4 * u * (1 - u);
    if (e.st >= T_BACK) { e.y = wy; go(e, ++e.leaps >= 1 && e.lagoon ? 'gone' : 'swim'); e.cd = (e.type === 'ironjaw' ? 220 : 150) + Math.floor(rand(0, 60)); splash(e.x, wy, 12); }
  } else if (e.state === 'gone') {
    // a Snapjaw the boss called swims off after its leap
    if (L11.slot === e) L11.slot = null;
    e.x += (e.x < cam + W / 2 ? -1.6 : 1.6); e.y = wy;
    if (e.x < cam - 40 || e.x > cam + W + 40) e.dead = true;
  }
}
// the hurt part of the leap: its way down, in its ring
const leaperContact = e => e.state === 'leap' && e.u > 0.5 ? 'hurt' : 'none';
const submerged = e => e.state === 'swim' || e.state === 'warn' || e.state === 'gone';
function leaperBox(e, w, h) {
  if (submerged(e)) return FAR;
  if (e.state === 'float') return { x: e.x - w / 2, y: SEA_Y - 32, w, h: 32 };
  return { x: e.x - w / 2, y: e.y - h / 2 - (e.state === 'lie' ? h / 2 : 0), w, h };
}
// in the water: a fin and the lamp, the shape dark under the surface, and the ring while it warns
function drawSwim(e, big) {
  const warn = e.state === 'warn', wy = Math.round(e.y), x = Math.round(e.x);
  ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = '#04101e';
  ctx.beginPath(); ctx.ellipse(x, wy + 9, big ? 30 : 22, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  paintGlint(e, () => put(S.fin(big, warn), x, wy + 1 + (warn ? -3 : Math.round(Math.sin(e.t / 9))), e.facing));
  if (e.t % 8 === 0) G.parts.push({ type: 'spark', x: x - e.facing * 10, y: wy, vx: -e.facing * 0.4, vy: -0.3, g: 0.02, life: 14, max: 14, size: 1, c: '#d8f6f4' });
  if (warn) { M8.bang(x, wy - 26, e.st); L11.ring(e.tx, e.ty + 2, RING, e.st > T_WARN - 18); }
}
function drawBody(e, spr) {
  const x = Math.round(e.x), y = Math.round(e.y);
  ctx.save(); ctx.translate(x, y);
  let a = 0;
  if (e.state === 'leap') { const u = e.u || 0; a = (u - 0.5) * 1.6 * (e.tx < e.x0 ? -1 : 1); }
  else if (e.state === 'back') a = 0.5 * (e.bx < e.x0 ? 1 : -1);
  ctx.rotate(e.facing < 0 ? a : -a);
  if (e.state === 'float') { ctx.beginPath(); ctx.rect(-80, -40, 160, 40 + 4); ctx.clip(); }
  put(spr, 0, e.state === 'float' ? 6 : e.state === 'lie' ? -8 : 0, e.facing);
  ctx.restore();
  if (e.state === 'float') { ctx.fillStyle = 'rgba(216,246,244,0.8)'; ctx.fillRect(x - 30, y + 3, 60, 1); }
}

ENEMY_TYPES.snapjaw = {
  hp: 3, activateMargin: 40,
  contact: leaperContact,
  make(e, s) {
    leaperMake(e, s, s.lagoon ? { shore: true, water: () => L11.LAGOON_WATER } : { shore: false, water: () => SEA_Y });
    if (s.lagoon) { e.cd = s.cd ?? 40; e.lagoon = true; }
  },
  update: leaperUpdate,
  draw(e) {
    if (submerged(e)) { drawSwim(e, true); return; }
    paintGlint(e, () => drawBody(e, S.snapjaw(e.state === 'leap' || e.state === 'lie')));   // big (2,500 px2): it glints
  },
  box: e => leaperBox(e, 56, 22),
  onKill(e, cx, cy, b) {
    if (L11.slot === e) L11.slot = null;
    scrap(e, cx, cy, b, 200, ['#3c465c', '#b82a34']); splash(cx, Math.min(cy, SEA_Y), 10);
  }
};
ENEMY_TYPES.ironjaw = {
  hp: 3, armored: true, activateMargin: 40,
  contact: leaperContact,
  make(e, s) { leaperMake(e, s, { shore: true, water: () => L11.tideY ? L11.tideY() : 262 }); },
  update: leaperUpdate,
  draw(e) {
    if (submerged(e)) { drawSwim(e, false); return; }
    paintGlint(e, () => drawBody(e, S.ironjaw(e.state === 'leap')));                          // 1,500 px2: glints too
  },
  box: e => leaperBox(e, 44, 22),
  onKill(e, cx, cy, b) {
    if (L11.slot === e) L11.slot = null;
    scrap(e, cx, cy, b, 200, ['#b07a2c', '#3c465c']);
  }
};

// ---------------------------------------------------------------------------------------------------------------------
// SKIPPER: surfaces 120-160 px ahead (its pair 30 px behind it), shows its arc, jumps it, swims off
// ---------------------------------------------------------------------------------------------------------------------
const SK_WARN = 50, SK_LEAP = 60, SK_LEN = 200, SK_H = 28;   // SK_H: its box at the top of the arc (y 182-198) crosses a standing rider (185-216)
const skPath = (e, u) => ({ x: e.x0 + e.dir * SK_LEN * u, y: SEA_Y - SK_H * 4 * u * (1 - u) - 6 });
ENEMY_TYPES.skipper = {
  hp: 1, activateMargin: 40,
  contact: e => e.state === 'leap' ? 'hurt' : 'none',
  make(e, s) { e.pair = s.pair || 0; e.cd = (s.cd ?? 0) + e.pair * 16; e.y = SEA_Y; go(e, 'swim'); },
  update(e) {
    e.st++;
    if (e.cd > 0) e.cd--;
    const p = G.p, cam = G.cam.x;
    if (e.state === 'swim') {
      // its place: ahead of the hero, the second of the pair a little further; behind him when he is at the
      // screen's right edge (there is no room ahead)
      if (e.from == null || e.st % 60 === 1) e.from = p.x + 160 + 30 > cam + W - 24 ? -1 : 1;
      const want = clamp(p.x + e.from * (130 + e.pair * 30), cam + 24, cam + W - 24);
      e.x += clamp(want - e.x, -1.8, 1.8); e.y = SEA_Y; e.facing = -e.from;
      if (heroUp() && e.cd <= 0 && (Math.abs(want - e.x) < 4 || e.st > 150) && Math.abs(p.x - e.x) > 60 && Math.abs(p.x - e.x) < 200 && onScreen(e, 30)) { e.dir = p.x < e.x ? -1 : 1; e.facing = e.dir; go(e, 'warn'); SFX.beep(0); }
    } else if (e.state === 'warn') {
      e.y = SEA_Y;
      if (e.st === 24) SFX.beep(1);
      if (e.st >= SK_WARN) { e.x0 = e.x; go(e, 'leap'); SFX.leap(); splash(e.x, SEA_Y, 12); }
    } else if (e.state === 'leap') {
      const q = skPath(e, e.st / SK_LEAP); e.x = q.x; e.y = q.y + 6;
      if (e.st >= SK_LEAP) { go(e, 'away'); splash(e.x, SEA_Y, 12); SFX.splash(false); }
    } else {
      e.x += e.dir * 2.2; e.y = SEA_Y;
      if (e.x < cam - 40 || e.x > cam + W + 40) e.dead = true;            // swam off: not beaten
    }
  },
  draw(e) {
    if (e.state === 'swim' || e.state === 'away') { drawSwimSmall(e); return; }
    if (e.state === 'warn') {
      // the dots of its way, then its head and back up out of the water
      for (let i = 0; i <= 20; i++) {
        if (i % 2) continue;
        const q = skPath({ x0: e.x, dir: e.dir }, i / 20), on = Math.floor(G.t / 5) % 2 === 0;
        ctx.fillStyle = OUT; ctx.fillRect(Math.round(q.x) - 1, Math.round(q.y) - 1, 4, 4);
        ctx.fillStyle = on ? '#ffe066' : '#ff3b30'; ctx.fillRect(Math.round(q.x), Math.round(q.y), 2, 2);
      }
      FLASH = e.hitT > 0;
      ctx.save(); ctx.beginPath(); ctx.rect(e.x - 60, SEA_Y - 40, 120, 42); ctx.clip();
      put(S.skipper(true), e.x, SEA_Y + 2, e.dir < 0 ? -1 : 1);
      ctx.restore();
      FLASH = false;
      M8.bang(e.x, SEA_Y - 26, e.st);
      return;
    }
    const u = e.st / SK_LEAP, a = (u - 0.5) * 1.3;
    FLASH = e.hitT > 0;
    ctx.save(); ctx.translate(Math.round(e.x), Math.round(e.y - 6)); ctx.rotate(e.dir < 0 ? a : -a);
    put(S.skipper(false), 0, 0, e.dir < 0 ? -1 : 1);
    ctx.restore();
    FLASH = false;
  },
  box: e => e.state === 'swim' || e.state === 'away' ? FAR : e.state === 'warn' ? { x: e.x - 16, y: SEA_Y - 32, w: 32, h: 32 } : { x: e.x - 20, y: e.y - 16, w: 40, h: 16 },
  onKill(e, cx, cy, b) { scrap(e, cx, cy, b, 150, ['#30a09c', '#ffe066']); if (e.state !== 'leap') splash(cx, SEA_Y, 8); }
};
function drawSwimSmall(e) {
  const x = Math.round(e.x), y = Math.round(e.y);
  ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#04101e'; ctx.beginPath(); ctx.ellipse(x, y + 7, 18, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.fillStyle = OUT; ctx.fillRect(x - 3, y - 8, 7, 8);
  ctx.fillStyle = '#30a09c'; ctx.fillRect(x - 2, y - 7, 5, 7); ctx.fillStyle = '#66ccba'; ctx.fillRect(x - 2, y - 7, 2, 6);
  if (e.t % 10 === 0) G.parts.push({ type: 'spark', x: x + 6, y, vx: 0.4, vy: -0.3, g: 0.02, life: 12, max: 12, size: 1, c: '#d8f6f4' });
}

// ---------------------------------------------------------------------------------------------------------------------
ENEMY_TYPES.mine11 = {
  hp: 1, contact: 'none', activateMargin: 40,
  make(e) { e.y = SEA_Y; go(e, 'drift'); },
  update(e) {
    e.st++;
    const p = G.p;
    if (e.state === 'drift') {
      e.x -= 0.25; e.y = SEA_Y;
      if (heroUp() && onScreen(e, 20) && Math.abs(p.x - e.x) < 26 && Math.abs(p.y - e.y) < 50) { go(e, 'blink'); SFX.beep(1); }
    } else if (e.state === 'blink') {
      e.y = SEA_Y;
      if (e.st % 6 === 0) SFX.beep(1);
      if (e.st >= 30) pop(e, true);
    }
    if (e.x < G.cam.x - 30) e.dead = true;
  },
  draw(e) {
    const bob = Math.round(Math.sin(e.t / 14 + e.x) * 1.5), blink = e.state === 'blink';
    FLASH = e.hitT > 0;
    blit(S.mine(blink ? Math.floor(e.st / 3) % 2 === 0 : Math.floor(e.t / 30) % 2 === 0), e.x, SEA_Y - 7 + bob);
    FLASH = false;
    ctx.fillStyle = 'rgba(216,246,244,0.7)'; ctx.fillRect(Math.round(e.x) - 10, SEA_Y, 20, 1);
    if (blink) { M8.bang(e.x, SEA_Y - 22, e.st); L11.ring(e.x, SEA_Y + 2, 26, true); }
  },
  box: e => ({ x: e.x - 10, y: SEA_Y - 32, w: 20, h: 32 }),
  onKill(e, cx, cy, b) { pop(e, false); addScore(50, cx, b.y); down(e, cx, cy); }
};
// a mine pops: 26 px around it (no heart while the hero is under water: his ride says so)
function pop(e, hurts) {
  e.dead = true;
  boom(e.x, SEA_Y - 8, 0.9); splash(e.x, SEA_Y, 20); SFX.pop();
  G.shake = Math.max(G.shake, 3);
  const p = G.p;
  if (hurts && heroUp() && Math.abs(p.x - e.x) < 26 && Math.abs(p.y - (SEA_Y - 10)) < 36) hurtPlayer();
}

// ---------------------------------------------------------------------------------------------------------------------
const CL_SHUT = 90, CL_OPENING = 30, CL_OPEN = 70, CL_WARN = 24;
ENEMY_TYPES.clamp11 = {
  hp: 5, armored: true, contact: 'none', activateMargin: 20,
  make(e, s) { e.y = groundAt(e.x); go(e, 'shut'); e.st = -(s.cd ?? 0); },
  update(e) {
    e.st++; e.y = groundAt(e.x);
    e.inv = e.state === 'shut';
    if (e.state === 'shut') { if (e.st >= CL_SHUT && e.x < G.cam.x + W && e.x > G.cam.x) { go(e, 'opening'); SFX.beep(0); SFX.creak(); } }
    else if (e.state === 'opening') { if (e.st >= CL_OPENING) go(e, 'open'); }
    else if (e.state === 'open') {
      if (e.st === CL_OPEN - CL_WARN) SFX.beep(1);
      if (e.st >= CL_OPEN) {
        go(e, 'shut'); SFX.clam(); G.shake = Math.max(G.shake, 2);
        const p = G.p;
        if (heroUp() && Math.abs(p.x - e.x) < 18 && Math.abs(p.y - e.y) < 30) hurtPlayer();
      }
    }
  },
  draw(e) {
    const k = e.state === 'shut' ? 0 : e.state === 'opening' ? 1 : 2;
    paintGlint(e, () => blit(S.clam(k), e.x, e.y + 2));                                        // 1,700 px2: glints
    if (k === 2) M8.glow(e.x, e.y - 10, 12 + Math.sin(G.t / 6) * 2, '#f4f0ff', 0.55);
    if (e.state === 'opening' || e.state === 'open' && e.st >= CL_OPEN - CL_WARN) bang(e, 44);
  },
  // shut: its shell (shots spark off it); open: the pearl
  box: e => e.state === 'shut' ? { x: e.x - 22, y: e.y - 14, w: 44, h: 14 } : { x: e.x - 10, y: e.y - 30, w: 20, h: 28 },
  onKill(e, cx, cy, b) { scrap(e, cx, cy, b, 200, ['#8a78a0', '#f4f0ff']); }
};

// ---------------------------------------------------------------------------------------------------------------------
// The babies in their cages. On the beach a turtle runs to the sea; at sea the raft's baby dives off and swims away;
// in the cave the baby slips into the water. Each tells its TRUE FACT (level11.js).
// ---------------------------------------------------------------------------------------------------------------------
const FACT_OF = { turtle11: ['turtle', 'hatch'], longneck11: ['longneck'], ichthy11: ['ichthy', 'ichthy2'] };
function baby(kind, k, thanks) {
  POW_KINDS[kind] = {
    thanks,
    draw(o) {
      const x = Math.round(o.x), y = Math.round(o.y), sea = L11.atSea(o.x);
      if (sea) {
        // the raft
        const bob = Math.round(Math.sin(o.t / 16 + o.x) * 1.5);
        ctx.save(); ctx.translate(0, bob);
        R(x - 20, y - 4, 40, 6, '#6a4a2a'); R(x - 20, y - 4, 40, 1, '#a07a4a'); for (let i = 0; i < 5; i++) R(x - 19 + i * 8, y - 3, 1, 5, '#3a2410');
        ctx.fillStyle = 'rgba(216,246,244,0.75)'; ctx.fillRect(x - 24, y + 1, 48, 1);
        if (o.state === 'tied') { blit(S.cage(false), x, y - 4); blit(S.baby(k, Math.floor(o.t / 20) % 2), x - 2, y - 6); M8.bubble(x, y - 34, 'HELP!'); }
        else if (o.state !== 'run') { blit(S.cage(true), x, y - 4); M11.put(S.baby(k, Math.floor(o.t / 6) % 2), x - 2, y - 6 - (o.state === 'salute' ? 3 : 0), 1); }
        ctx.restore();
        if (o.state === 'run') M11.put(S.baby(k, Math.floor(o.t / 6) % 2), o.x, o.y, 1);
        return;
      }
      if (o.state === 'tied') { blit(S.baby(k, Math.floor(o.t / 20) % 2), x - 2, y - 1); blit(S.cage(false), x, y + 1); M8.bubble(x, y - 32, 'HELP!'); }
      else if (o.state === 'run') M11.put(S.baby(k, Math.floor(o.t / 5) % 2), x, y + 1, o.dir || 1);
      else { blit(S.cage(true), x, y + 1); M11.put(S.baby(k, Math.floor(o.t / 6) % 2), x - 2, y - 1 - (o.state === 'salute' ? 3 : 0), 1); }
    },
    box: o => ({ x: o.x - 16, y: o.y - 30, w: 32, h: 30 }),
    onFree(o) {
      Snd.tone('triangle', 700, 1100, 0.08, 0.08); Snd.tone('triangle', 900, 1400, 0.08, 0.08, 0.1);
      const ids = FACT_OF[kind];
      for (const id of ids) if (L11.fact(id)) break;
    },
    run(o) {
      if (L11.atSea(o.x) || L11.inCave(o.x)) {
        // into the water and away under it
        o.x += 1.6; o.y += 0.5;
        if (o.t % 8 === 0) G.parts.push({ type: 'spark', x: o.x, y: o.y - 4, vx: 0, vy: -0.6, g: -0.01, life: 16, max: 16, size: 1, c: '#d8f6f4' });
        if (o.y > groundAt(o.x) + 30) o.x = -9999;
      } else {
        o.dir = 1;                                   // a turtle runs to the sea
        o.x += 1.8; o.y = groundAt(o.x);
        if (o.x > G.cam.x + W + 30) o.x = -9999;
      }
    }
  };
}
baby('turtle11', 0, 'THANK YOU!');
baby('longneck11', 1, 'HOORAY!');
baby('ichthy11', 2, 'YIPPEE!');

// a giant shell with an item in it (opens when shot), and a barrel floating at sea
PROP_TYPES.shell11 = {
  make(o) { o.hp = 2; },
  box: o => ({ x: o.x - 13, y: o.y - 20, w: 26, h: 20 }),
  hit(o, d) {
    if (!propHurt(o, d)) return;
    o.dead = true; debris(o.x, o.y - 8, 8, '#f4c48e'); sparks(o.x, o.y - 10, 4, '#fff6de'); addScore(50, o.x, o.y - 22);
    if (o.item) dropItem(o.item, o.x, o.y - 12, 0);
  },
  draw(o) { blit(L11.shellSpr(), o.x, o.y + 2); }
};
PROP_TYPES.barrel11 = {
  make(o) { o.hp = 1; o.y = SEA_Y; },
  box: o => ({ x: o.x - 9, y: SEA_Y - 32, w: 18, h: 32 }),
  hit(o, d) {
    if (!propHurt(o, d)) return;
    o.dead = true; debris(o.x, SEA_Y - 10, 8, '#8c562e'); splash(o.x, SEA_Y, 10); addScore(50, o.x, SEA_Y - 24);
    if (o.item) dropItem(o.item, o.x, SEA_Y - 14, 0);
  },
  draw(o) { blit(L11.barrelSpr(), o.x, SEA_Y + 3 + Math.round(Math.sin(G.t / 15 + o.x) * 1.5)); ctx.fillStyle = 'rgba(216,246,244,0.75)'; ctx.fillRect(Math.round(o.x) - 13, SEA_Y, 26, 1); }
};
}
