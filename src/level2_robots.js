'use strict';
// =====================================================================================================================
// Mission 2 (VIGO HILLS) upgrade 2026-12 (design proposals/next-steps/designs/upgrade-m2.json): four new robots, each
// arriving in its own place, each with a warning and a way out.
//   ZIPTAIL  (trees, hp 1, flying)  a robot squirrel in a tree top. A hero comes near: a red ! over the canopy and a
//            dashed ring at the hero's feet (follows 20 frames, then stays 50), then a steel nut bomb drops into it.
//            Step off the ring, or shoot the tree top (UP + X). A few drops, then it scampers off.
//   HOOTBOT  (chestnut woods, hp 3, flying)  a robot owl on a low branch: two hoots, a red ! and a dashed line at head
//            height for 54 frames (DUCK! the last 36), then it swoops along the line. A ducking hero is never hit.
//   DIGGER   (farm and orchard, hp 4)  a mound of earth travels under the field towards the hero and stops: a blinking
//            ring and ! for 60 frames, then the mole pops up. Step out, shoot it while it is up, or drive the tractor
//            over the mound (SQUASH!). Three pops, then it leaves.
//   SCAREBOT (farm, hp 8)  the painted scarecrow comes alive: eyes light, a red ! and two rings on the path for 60
//            frames, then two pole hops onto them; after the second it is STUCK! in the mud for 60 frames and every
//            hit counts double.
// A robot waiting out of play (underground, asleep) is parked far off (x + 5000) so nobody aims at it.
// =====================================================================================================================
{
const L = LEVELS[1], Math = globalThis.Math;
const ring = L2M.ring, lerp = (a, b, k) => a + (b - a) * k;
const heroes = () => missionPlayers().filter(p => !p.dead);
const lockOn = () => G.locks.some(l => l.active && !l.done);
const onScreen = (x, m = 0) => x > G.cam.x + m && x < G.cam.x + W - m;
const NOBOX = { x: 0, y: -400, w: 0, h: 0 };
const PARK = 5000;
const go = (e, s) => { e.state = s; e.st = 0; };
const blink = () => Math.floor(G.t / 10) % 2 === 1;
const said = {};
function tip(id, s, p = G.p) { if (said[id] || !p || p.dead) return; said[id] = true; G.texts.push({ x: p.x + 16, y: p.y - 60, s, t: 220, c: '#ffe066' }); }
function bang(x, y, s = 0.5) { boom(x, y, s); sparks(x, y, 6); }
function warnMark(x, y) { if (G.t % 10 < 7) text('!', Math.round(x) + 1, Math.round(y), '#ff3b30', 2, 'center'); }
const nearGround = (p, x) => p.y > groundAt(x) - 22;
// the floor under a point: the ground, or a wall or platform top the hero stands on
function surf(x, y) {
  let f = groundAt(x);
  for (const pl of LV.plats) if (x > pl.x && x < pl.x + pl.w && pl.y >= y - 6 && pl.y < f) f = pl.y;
  return f;
}
const SND = {
  chatter() { for (let i = 0; i < 4; i++) Snd.tone('square', 1800 + i * 120, 1400, 0.04, 0.05, i * 0.05); },
  pop() { Snd.boom(false); Snd.noise(0.2, 0.2, 1800); },
  hoot() { Snd.tone('sine', 420, 360, 0.22, 0.14); Snd.tone('sine', 420, 340, 0.3, 0.14, 0.3); Snd.tone('triangle', 840, 700, 0.2, 0.04); },
  whoosh() { Snd.noise(0.35, 0.18, 2600); },
  dig() { Snd.noise(0.18, 0.12, 500); },
  creak() { Snd.tone('sawtooth', 160, 120, 0.4, 0.06); Snd.tone('square', 90, 70, 0.4, 0.04, 0.1); },
  thud() { Snd.tone('sine', 120, 50, 0.2, 0.2); Snd.noise(0.2, 0.14, 700); }
};

// ---------------------------------------------------------------------------------------------------------------------
// ZIPTAIL
// ---------------------------------------------------------------------------------------------------------------------
const ZT = { NEAR: 120, FOLLOW: 20, HOLD: 50, FALL: 20, RELOAD: 120, R: 14 };
const ZO = '#d9692e', ZOL = '#f29a52', ZOD = '#8a3a18', WC = '#38d0ff';
ENEMY_TYPES.ziptail = {
  hp: 1, flying: true, contact: 'none', activateMargin: 10,
  make(e, s) {
    const tree = (LV.props || []).find(o => Math.abs(o.x - s.x) < 4);
    const chest = tree && tree.k === 'chestnuttree';
    Object.assign(e, { state: 'sit', st: 0, cd: 90, ry: 0, drops: 0, max: s.drops || 3, hx: e.x, rx: e.x, nut: null, chest, facing: -1 });
    e.y = groundAt(e.x) - (chest ? 94 : 80);
  },
  // a shot anywhere into the top of its canopy knocks it out (as the design's SHOOT THE TREE! says)
  box: e => e.state === 'leave' ? NOBOX : { x: e.x - 20, y: e.y - 16, w: 40, h: 24 },
  update(e) {
    e.st++;
    if (!e.placed) {
      // sits in the top of its tree's canopy (the props are made after the robots)
      const o = G.props.find(o => (o.k === 'cherrytree' || o.k === 'chestnuttree') && Math.abs(o.x - e.hx) < 4);
      e.placed = true; if (o) e.y = o.cy - (o.k === 'chestnuttree' ? 20 : 14);
    }
    const p = nearestPlayer(e.hx), gy = e.ry;
    if (e.state === 'sit') {
      if (e.drops >= e.max) { go(e, 'leave'); SND.chatter(); return; }
      if (--e.cd <= 0 && !(G.big && G.big.t > 0) && !p.dead && Math.abs(p.x - e.hx) < ZT.NEAR && onScreen(e.hx, 10)) { go(e, 'aim'); e.rx = p.x; e.ry = surf(p.x, p.y); SND.chatter(); tip('ziptail', 'SHOOT THE TREE! UP + X', p); }
    } else if (e.state === 'aim') {
      // the ring follows the hero's feet, then stays
      if (e.st <= ZT.FOLLOW) { e.rx += clamp(p.x - e.rx, -3, 3); e.ry = surf(e.rx, p.onGround ? p.y : e.ry); }
      if (e.st === ZT.FOLLOW + ZT.HOLD) { e.nut = { x: e.x - 9, y: e.y - 4, x0: e.x - 9, y0: e.y - 4, t: 0 }; Snd.tone('triangle', 900, 300, 0.3, 0.06); }
      if (e.nut) {
        const n = e.nut, k = ++n.t / ZT.FALL;
        n.x = lerp(n.x0, e.rx, k); n.y = lerp(n.y0, gy - 3, k * k);
        if (n.t >= ZT.FALL) {
          e.nut = null; e.drops++; e.cd = ZT.RELOAD; go(e, 'sit');
          bang(e.rx, gy - 4, 0.45); SND.pop(); G.shake = Math.max(G.shake, 2);
          for (const h of heroes()) if (Math.abs(h.x - e.rx) < ZT.R + 4 && Math.abs(h.y - gy) < 14) hurtPlayer(h);
        }
      }
    } else if (e.state === 'leave') {
      e.inv = true; e.x += 2.2; e.y -= e.st < 10 ? 1.5 : -0.5;
      if (e.st > 70) e.dead = true;
    }
  },
  marks(e) {
    if (e.state !== 'aim') return;
    ring(e.rx, e.ry, ZT.R, blink());
    warnMark(e.hx, e.y - 34);
    if (e.nut) { const n = e.nut; ctx.fillStyle = OUT; circ(n.x, n.y, 4); ctx.fillStyle = METL; circ(n.x, n.y, 3); R(Math.round(n.x) - 1, Math.round(n.y) - 5, 2, 2, '#ff8a2a'); }
  },
  draw(e) {
    const x = Math.round(e.x), y = Math.round(e.y), wag = Math.round(Math.sin(e.t * 0.3) * (e.state === 'aim' ? 1 : 0.5));
    // the spring tail: a coil of steel rings behind it, an orange tuft on top
    for (let i = 0; i < 6; i++) { R(x + 3 + (i % 2), y - 4 - i * 3 + wag, 7, 3, OUT); R(x + 4 + (i % 2), y - 4 - i * 3 + wag, 5, 2, i % 2 ? MET : METL); }
    R(x + 4, y - 23 + wag, 6, 4, OUT); R(x + 5, y - 22 + wag, 4, 3, '#ff8a2a');
    // body, white belly plate, head, ear, lamp eye
    R(x - 7, y - 11, 11, 10, OUT); R(x - 6, y - 10, 9, 8, ZO); R(x - 6, y - 10, 9, 2, ZOL); R(x - 5, y - 6, 4, 4, '#f2efe6');
    R(x - 10, y - 16, 9, 7, OUT); R(x - 9, y - 15, 7, 5, ZO); R(x - 7, y - 18, 3, 3, ZOD);
    R(x - 8, y - 13, 2, 2, WC);
    R(x - 6, y - 2, 3, 2, ZOD); R(x - 1, y - 2, 3, 2, ZOD);
    // the nut bomb it holds while it aims
    if (e.state === 'aim' && !e.nut) { ctx.fillStyle = OUT; circ(x - 11, y - 6, 4); ctx.fillStyle = METL; circ(x - 11, y - 6, 3); R(x - 12, y - 11, 2, 2, '#ff8a2a'); }
  },
  onKill(e, cx, cy, b) {
    bang(cx, cy, 0.5); debris(cx, cy, 6, ZO); debris(cx, cy, 4, MET);
    G.texts.push({ x: cx, y: cy - 12, s: 'ZAP!', t: 40, c: '#ffe066' });
    addScore(150, cx, b.y);
  }
};

// ---------------------------------------------------------------------------------------------------------------------
// HOOTBOT
// ---------------------------------------------------------------------------------------------------------------------
const HB = { NEAR: 220, WARN: 54, DUCK: 36, RUN: 180, SPEED: 3, SWOOPS: 2, HEAD: 32 };
const HG = '#5d6b4a', HGL = '#8a9a6a', HGD = '#3a4530', FACE = '#c9b98a', AMB = '#ffb000';
ENEMY_TYPES.hootbot = {
  hp: 3, flying: true, contact: 'none', activateMargin: 10,
  make(e, s) {
    const px = e.x - 26, py = groundAt(e.x) - 50;
    Object.assign(e, { state: 'perch', st: 0, cd: 30, swoops: 0, px, py, x: px, y: py, sx: px, facing: -1 });
  },
  box(e) {
    if (e.state === 'away') return NOBOX;
    if (e.state === 'swoop' && e.st > 10) return { x: e.x - 15, y: e.y - 6, w: 30, h: 12 };
    return { x: e.x - 12, y: e.y - 18, w: 24, h: 20 };
  },
  update(e) {
    e.st++;
    const hy = groundAt(e.x) - HB.HEAD;
    if (e.state === 'perch') {
      e.x = e.px; e.y = e.py;
      if (e.swoops >= HB.SWOOPS) { go(e, 'away'); return; }
      const h = heroes().find(h => h.x < e.px && e.px - h.x < HB.NEAR && h.onGround && !h.ride);
      if (--e.cd <= 0 && h && onScreen(e.px, 20) && !(lockOn() && !e.lock)) { go(e, 'warn'); SND.hoot(); }
    } else if (e.state === 'warn') {
      if (e.st === 24) SND.hoot();
      if (e.st === HB.WARN - HB.DUCK) for (const h of heroes()) if (h.x > e.px - HB.RUN - 10) tip('hootbot', 'DUCK! (DOWN)', h);
      if (e.st >= HB.WARN) { go(e, 'swoop'); e.sx = e.x; SND.whoosh(); }
    } else if (e.state === 'swoop') {
      // glides off the branch down to head height, then along the line
      e.x = e.sx - e.st * HB.SPEED;
      e.y = e.st < 10 ? lerp(e.py, hy, e.st / 10) : hy;
      if (e.st > 8) for (const h of heroes()) if (!h.crouch && overlap({ x: e.x - 15, y: e.y - 6, w: 30, h: 12 }, pbox(h))) hurtPlayer(h);
      if (e.st >= HB.RUN / HB.SPEED) { go(e, 'back'); e.sx = e.x; e.swoops++; }
    } else if (e.state === 'back') {
      const k = Math.min(1, e.st / 60);
      e.x = lerp(e.sx, e.px, k); e.y = lerp(hy, e.py, k) - Math.sin(k * Math.PI) * 40;
      if (k >= 1) { go(e, 'perch'); e.cd = 90; }
    } else if (e.state === 'away') {
      e.inv = true; e.x += 2.5; e.y -= 1.6;
      if (e.y < -30) e.dead = true;
    }
  },
  marks(e) {
    if (e.state !== 'warn') return;
    const on = blink();
    for (let x = e.px - HB.RUN + (G.t >> 1) % 10; x < e.px - 6; x += 10) {
      const y = Math.round(groundAt(x) - HB.HEAD);
      R(x - 1, y - 2, 8, 4, 'rgba(20,10,10,0.55)'); R(x, y - 1, 6, 2, on ? '#ff3b30' : '#ffe066');
    }
    warnMark(e.px, e.py - 34);
    if (e.st >= HB.WARN - HB.DUCK) for (const h of heroes()) if (h.x > e.px - HB.RUN - 6 && h.x < e.px && e.st % 10 < 7) text('DUCK!', Math.round(h.x) + 1, Math.round(h.y) - 52, '#ffe066', 1, 'center');
  },
  draw(e) {
    const x = Math.round(e.x), y = Math.round(e.y), lit = e.state === 'warn' || e.state === 'swoop';
    if (e.state === 'swoop' && e.st > 6) {
      // wings spread, gliding left
      R(x - 16, y - 4, 32, 5, OUT); R(x - 15, y - 3, 30, 3, HG); R(x - 15, y - 3, 30, 1, HGL);
      for (let i = -12; i <= 12; i += 6) R(x + i, y - 2, 1, 1, METL);
      R(x - 7, y - 7, 12, 10, OUT); R(x - 6, y - 6, 10, 8, HG); R(x - 6, y - 5, 5, 5, FACE);
      R(x - 5, y - 4, 2, 2, AMB); R(x - 2, y - 4, 2, 2, AMB); R(x - 8, y - 2, 2, 2, METL);
      return;
    }
    const flap = e.state === 'back' ? Math.round(Math.sin(e.t * 0.6) * 4) : 0;
    if (e.state !== 'perch' && e.state !== 'warn') { R(x - 14, y - 10 + flap, 8, 3, HGD); R(x + 6, y - 10 - flap, 8, 3, HGD); }
    if (e.state === 'perch' || e.state === 'warn') { R(x - 10, y, 22, 3, OUT); R(x - 9, y, 20, 2, '#5a4030'); }   // the branch
    const hunch = e.state === 'warn' ? 1 : 0;
    ctx.fillStyle = OUT; circ(x, y - 8 + hunch, 8); ctx.fillStyle = HG; circ(x, y - 8 + hunch, 7); ctx.fillStyle = HGL; circ(x + 1, y - 10 + hunch, 3);
    ctx.fillStyle = FACE; circ(x - 2, y - 9 + hunch, 5);
    R(x - 5, y - 11 + hunch, 3, 3, OUT); R(x - 1, y - 11 + hunch, 3, 3, OUT);
    R(x - 4, y - 10 + hunch, 2, 2, lit ? AMB : '#7a5a10'); R(x, y - 10 + hunch, 2, 2, lit ? AMB : '#7a5a10');
    R(x - 3, y - 6 + hunch, 2, 2, METL);
    R(x - 6, y - 17 + hunch, 2, 3, MET); R(x + 3, y - 17 + hunch, 2, 3, MET);
    for (let i = -3; i <= 3; i += 3) R(x + i + 2, y - 4, 1, 1, METL);
    R(x - 3, y - 1, 2, 2, METL); R(x + 1, y - 1, 2, 2, METL);
  },
  onKill(e, cx, cy, b) {
    bang(cx, cy, 0.6); debris(cx, cy, 6, HG); debris(cx, cy, 4, MET);
    addScore(200, cx, b.y);
  }
};

// ---------------------------------------------------------------------------------------------------------------------
// DIGGER
// ---------------------------------------------------------------------------------------------------------------------
const DG2 = { WARN: 60, UP: 72, HURT: 8, DOWN: 20, POPS: 2, R: 18, TRAVEL: 240 };
const SL = '#4a4f5a', SLL = '#6a7080', SLD = '#2e323a', DRILL = '#ffc533', DRILLD = '#c47f0f';
ENEMY_TYPES.digger = {
  hp: 4, contact: 'none', activateMargin: 0,
  make(e) { Object.assign(e, { state: 'mound', st: 0, mx: e.x, pops: 0, cd: 20, facing: -1 }); },
  box: e => e.state === 'pop' ? { x: e.mx - 12, y: groundAt(e.mx) - 22, w: 24, h: 22 } : NOBOX,
  update(e) {
    e.st++;
    const p = nearestPlayer(e.mx), gy = groundAt(e.mx);
    e.x = e.state === 'pop' ? e.mx : e.mx + PARK;
    if (e.mx < G.cam.x - 40 || e.mx > G.cam.x + W + 60 && e.state === 'leave') { e.dead = true; return; }
    if (e.state !== 'leave' && ((!e.lock && lockOn()) || G.cam.x > 5500 || e.pops >= DG2.POPS)) { go(e, 'leave'); return; }
    // a tractor rolling over the mound squashes it
    if (e.state === 'mound' || e.state === 'warn') {
      if (e.st % 6 === 0) { G.parts.push({ type: 'debris', x: e.mx + rand(-8, 8), y: gy - 4, vx: rand(-1, 1), vy: rand(-2, -1), g: 0.2, life: 24, max: 24, size: 2, c: e.st % 12 ? '#6b4a2e' : '#4f8a3a' }); }
      for (const h of heroes()) if (h.ride && overlap(pbox(h), { x: e.mx - 14, y: gy - 10, w: 28, h: 10 })) {
        e.dead = true; debris(e.mx, gy - 6, 10, '#6b4a2e'); debris(e.mx, gy - 6, 5, SL); sparks(e.mx, gy - 6, 6);
        G.texts.push({ x: e.mx, y: gy - 30, s: 'SQUASH!', t: 50, c: '#ffe066' }); addScore(300, e.mx, gy - 20); Snd.tone('square', 300, 80, 0.2, 0.12);
        return;
      }
    }
    if (e.state === 'mound') {
      if (e.st % 14 === 0 && onScreen(e.mx)) SND.dig();
      const dx = p.x - e.mx;
      if (Math.abs(dx) > 2 && !p.dead) e.mx += Math.sign(dx);
      if (e.st > e.cd && (Math.abs(dx) <= 2 || e.st > DG2.TRAVEL) && onScreen(e.mx, 16)) {
        go(e, 'warn');
        if (p.ride) tip('digger', 'DRIVE OVER IT!', p); else tip('digger', 'STEP OFF THE RING!', p);
      }
    } else if (e.state === 'warn') {
      if (e.st >= DG2.WARN) { go(e, 'pop'); e.pops++; e.inv = false; SND.pop(); G.shake = Math.max(G.shake, 2); debris(e.mx, gy - 4, 8, '#6b4a2e'); }
    } else if (e.state === 'pop') {
      if (e.st <= DG2.HURT) for (const h of heroes()) if (Math.abs(h.x - e.mx) < DG2.R + 2 && nearGround(h, e.mx)) hurtPlayer(h);
      if (e.st >= DG2.UP) { go(e, 'dig'); SND.dig(); }
    } else if (e.state === 'dig') {
      if (e.st >= DG2.DOWN) { go(e, 'mound'); e.cd = 50; }
    } else if (e.state === 'leave') {
      e.inv = true; e.mx += 2;
      if (e.st > 160) e.dead = true;
    }
  },
  marks(e) {
    if (e.state !== 'warn') return;
    const gy = groundAt(e.mx);
    ring(e.mx, gy, DG2.R, Math.floor(G.t / 15) % 2 === 1);
    warnMark(e.mx, gy - 40);
  },
  draw(e) {
    const x = Math.round(e.mx), gy = Math.round(groundAt(e.mx));
    if (e.state === 'mound' || e.state === 'warn' || e.state === 'leave' || (e.state === 'dig' && e.st > 12)) {
      // a travelling hump of earth with grass tufts
      const b = Math.round(Math.sin(e.t * 0.4));
      R(x - 14, gy - 5 + b, 28, 6, OUT); R(x - 13, gy - 4 + b, 26, 5, '#6b4a2e'); R(x - 9, gy - 7 + b, 18, 3, OUT); R(x - 8, gy - 6 + b, 16, 3, '#8a6a44');
      R(x - 6, gy - 8 + b, 2, 2, '#4f8a3a'); R(x + 3, gy - 8 + b, 2, 2, '#4f8a3a');
      return;
    }
    const rise = e.state === 'pop' ? Math.min(1, e.st / 6) : Math.max(0, 1 - e.st / 12);
    const y = gy - Math.round(18 * rise);
    ctx.save(); ctx.beginPath(); ctx.rect(x - 20, gy - 40, 40, 40); ctx.clip();
    ctx.fillStyle = OUT; circ(x, y + 8, 11); ctx.fillStyle = SL; circ(x, y + 8, 10); ctx.fillStyle = SLL; circ(x - 2, y + 5, 5);
    // drill-cone nose pointing up, brow plate, amber eyes, shovel paws
    for (let i = 0; i < 6; i++) R(x - 5 + i, y - 6 + i, 11 - i * 2 > 0 ? 11 - i * 2 : 1, 1, i % 2 ? DRILLD : DRILL);
    R(x - 1, y - 8, 2, 3, DRILL);
    R(x - 7, y + 1, 14, 2, METD); R(x - 5, y + 3, 3, 3, '#ffb000'); R(x + 2, y + 3, 3, 3, '#ffb000');
    R(x - 15, y + 6, 6, 6, OUT); R(x - 14, y + 7, 4, 4, METL); R(x + 9, y + 6, 6, 6, OUT); R(x + 10, y + 7, 4, 4, METL);
    ctx.restore();
    R(x - 16, gy - 2, 32, 3, '#6b4a2e');
  },
  onKill(e, cx, cy, b) {
    bang(cx, cy, 0.6); debris(cx, cy, 6, SL); debris(cx, cy, 4, DRILL);
    addScore(250, cx, b.y);
  }
};

// ---------------------------------------------------------------------------------------------------------------------
// SCAREBOT
// ---------------------------------------------------------------------------------------------------------------------
const SB = { NEAR: 160, WARN: 60, HOP: 24, WAIT: 30, STUCK: 60, STEP: 50, R: 15, ARC: 40 };
ENEMY_TYPES.scarebot = {
  hp: 6, armored: true, contact: 'none', activateMargin: 0,
  make(e, s) {
    if (s.post) e.x = s.post;
    if (s.post === 3618) L2.scareUp = true;   // the painted scarecrow is this robot now (level2_world.js skips it)
    Object.assign(e, { state: 'sleep', st: 0, hx: e.x, r1: 0, r2: 0, from: 0, to: 0, facing: -1 });
    e.y = groundAt(e.x);
  },
  shield: (e, d) => e.state === 'stuck' ? d * 2 : d,
  box: e => e.state === 'sleep' ? NOBOX : { x: e.hx - 9, y: e.y - 42, w: 18, h: 42 },
  update(e) {
    e.st++;
    const p = nearestPlayer(e.hx);
    e.x = e.state === 'sleep' ? e.hx + PARK : e.hx;
    const rings = () => {
      const d = p.x < e.hx ? -1 : 1, lo = G.cam.x + 20, hi = G.cam.x + W - 20;
      e.r1 = clamp(e.hx + d * SB.STEP, lo, hi); e.r2 = clamp(e.hx + d * SB.STEP * 2, lo, hi); e.facing = d;
    };
    if (e.state === 'sleep') {
      e.inv = true; e.y = groundAt(e.hx);
      if (!p.dead && Math.abs(p.x - e.hx) < SB.NEAR && onScreen(e.hx, 10)) { go(e, 'warn'); e.inv = false; rings(); SND.creak(); }
    } else if (e.state === 'warn') {
      if (e.st >= SB.WARN) { go(e, 'hop'); e.from = e.hx; e.to = e.r1; e.leg = 1; }
    } else if (e.state === 'hop') {
      const k = e.st / SB.HOP;
      e.hx = lerp(e.from, e.to, k); e.y = groundAt(e.hx) - Math.sin(k * Math.PI) * SB.ARC;
      if (e.st >= SB.HOP) {
        e.hx = e.to; e.y = groundAt(e.hx);
        SND.thud(); G.shake = Math.max(G.shake, 3); debris(e.hx, e.y - 2, 6, '#6b4a2e');
        for (let i = 0; i < 6; i++) G.parts.push({ type: 'spark', x: e.hx + rand(-8, 8), y: e.y - 2, vx: rand(-1.4, 1.4), vy: rand(-2.4, -1), g: 0.18, life: 22, max: 22, size: 1, c: '#9ec7e0' });
        for (const h of heroes()) if (Math.abs(h.x - e.hx) < SB.R + 4 && nearGround(h, e.hx)) hurtPlayer(h);
        if (e.leg === 1) go(e, 'wait'); else { go(e, 'stuck'); G.texts.push({ x: e.hx, y: e.y - 56, s: 'STUCK!', t: 50, c: '#ffe066' }); tip('scarebot', 'SHOOT IT WHILE IT IS STUCK!', p); }
      }
    } else if (e.state === 'wait') {
      if (e.st >= SB.WAIT) { go(e, 'hop'); e.from = e.hx; e.to = e.r2; e.leg = 2; }
    } else if (e.state === 'stuck') {
      if (e.st >= SB.STUCK) { go(e, 'warn'); rings(); SND.creak(); }
    }
  },
  marks(e) {
    const gy1 = groundAt(e.r1), gy2 = groundAt(e.r2), on = blink();
    if (e.state === 'warn' || (e.state === 'hop' && e.leg === 1)) { ring(e.r1, gy1, SB.R, on); ring(e.r2, gy2, SB.R, !on); }
    if (e.state === 'wait' || (e.state === 'hop' && e.leg === 2)) ring(e.r2, gy2, SB.R, on);
    if (e.state === 'warn') warnMark(e.hx, e.y - 66);
  },
  draw(e) {
    const x = Math.round(e.hx), y = Math.round(e.y), awake = e.state !== 'sleep', stuck = e.state === 'stuck';
    const droop = stuck ? 3 : 0, sq = e.state === 'hop' && (e.st < 4 || e.st > SB.HOP - 3) ? 2 : 0;
    // pole leg and spring foot
    R(x - 1, y - 16 + sq, 3, 16 - sq, OUT); R(x, y - 16 + sq, 1, 14 - sq, MET);
    for (let i = 0; i < 3; i++) R(x - 3, y - 6 + i * 2, 7, 1, i % 2 ? METD : METL);
    // patched blue-check shirt with straw at the cuffs, rake-tine hands
    R(x - 9, y - 31 + sq, 18, 16, OUT); R(x - 8, y - 30 + sq, 16, 14, '#3a6fb0');
    for (let j = 0; j < 14; j += 4) for (let i = 0; i < 16; i += 4) R(x - 8 + i, y - 30 + sq + j, 2, 2, '#6fa0d8');
    R(x + 2, y - 24 + sq, 4, 4, '#c0392b');
    const arm = stuck ? 4 : 0;
    R(x - 20, y - 28 + sq + arm, 11, 3, OUT); R(x - 19, y - 27 + sq + arm, 10, 1, '#bf8f58'); R(x + 9, y - 28 + sq + arm, 11, 3, OUT); R(x + 9, y - 27 + sq + arm, 10, 1, '#bf8f58');
    R(x - 21, y - 30 + sq + arm, 2, 2, '#e8c48c'); R(x + 19, y - 30 + sq + arm, 2, 2, '#e8c48c');
    for (let i = 0; i < 3; i++) { R(x - 24, y - 30 + i * 2 + sq + arm, 3, 1, METL); R(x + 21, y - 30 + i * 2 + sq + arm, 3, 1, METL); }
    // tin-can head, lamp eyes, floppy straw hat
    const hy = y - 41 + sq + droop;
    R(x - 6, hy, 12, 10, OUT); R(x - 5, hy + 1, 10, 8, METL); R(x - 5, hy + 1, 10, 2, '#e6edf3');
    const eye = awake ? '#ffe066' : '#3a3f4a';
    R(x - 4, hy + 4, 3, 2, eye); R(x + 1, hy + 4, 3, 2, eye);
    if (stuck) R(x - 3, hy + 7, 6, 1, OUT);
    R(x - 12, hy - 1, 24, 3, OUT); R(x - 11, hy - 1, 22, 2, '#e8c48c'); R(x - 6, hy - 6, 12, 6, OUT); R(x - 5, hy - 5, 10, 5, '#e8c48c'); R(x - 5, hy - 2, 10, 1, '#bf8f58');
    if (G.t % 40 < 20) R(x - 10 + (G.t % 20), hy + 2, 1, 2, '#9ec7e0');   // rain dripping from the brim
  },
  onKill(e, cx, cy, b) {
    bang(cx, cy, 0.8); debris(cx, cy, 6, '#e8c48c'); debris(cx, cy, 5, '#3a6fb0'); debris(cx, cy, 4, MET);
    addScore(500, cx, b.y);
  }
};

// The warnings on the ground, drawn over the grass in front (as the Robo Bear's, src/level2_minis.js)
const MINE = ['ziptail', 'hootbot', 'digger', 'scarebot'];
const baseOverlay = L.drawOverlay;
L.drawOverlay = function (cx) {
  baseOverlay.call(this, cx);
  ctx.save(); ctx.translate(-cx, 0);
  for (const e of G.enemies) if (e.active && !e.dead && MINE.includes(e.type)) ENEMY_TYPES[e.type].marks(e);
  ctx.restore();
};
const baseLoad = L.load;
L.load = function (cp) { for (const k in said) delete said[k]; baseLoad.call(this, cp); };
}
