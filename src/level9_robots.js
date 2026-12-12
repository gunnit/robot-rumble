'use strict';
// =====================================================================================================================
// Mission 9 (GREAT EGGCUP DERBY) upgrade 2026-12 (design proposals/next-steps/designs/upgrade-m9.json): four wind-up
// racecourse robots of its own, each with a warning and a way out, each teaching a move one of the three fights asks.
//   CORNY      (hp 4)  a popcorn wagon. Lid up, yellow eyes and a !, three dashed rings 70 px apart round the hero,
//              then three kernels land in them 70 frames later. Stand in a gap (the hero's middle decides), step out,
//              or shoot it. Holds its fire at a hero on the parade float.
//   SHUTTERBUG (hp 2, flying)  a box camera on a propeller, 62 px up. A dotted line along the floor with >>> and a !
//              for 48 frames, then a film strip whips along it. Jump it, or shoot it while it aims. Three strips, then
//              it flies off.
//   SPRINGFIN  (hp 2)  a tin fish on a spring in a lava crack on the lane. Ring, ! and a rising tone for 56 frames,
//              then BOING twice (two dots count them); the ring goes out after the second. Wait until it is out, or
//              shoot it in the air.
//   PEEPER     (hp 2, flying)  a steam whistle on a roof pipe in the Whistle Works. While the hero is near it toots:
//              a steam ring under it for 50 frames, a steam column for 30, then 70 frames of quiet.
// A robot waits while another robot near the hero is showing its warning. A charging TOPS is never hurt by them.
// =====================================================================================================================
{
const A = DerbyArt;
const NOBOX = { x: 0, y: -400, w: 0, h: 0 };
const PARK = 5000;
const go = (e, s) => { e.state = s; e.st = 0; };
const onScreen = (x, m = 0) => x > G.cam.x + m && x < G.cam.x + W - m;
const charging = p => !!(p.ride && p.ride.charge > 0);
const hurt = p => { if (!p.dead && !charging(p)) hurtPlayer(p); };
// another robot near the hero is already showing a warning
const busy = self => !!G.big || G.warnT > 0 || G.enemies.some(o => o !== self && !o.dead && o.warning && Math.abs((o.mx ?? o.x) - G.p.x) < 300);
const onFloat = p => typeof DerbyParade !== 'undefined' && p.onPlat === DerbyParade.deck;
// A red-and-cream dashed ring lying on the floor; the ! above it is steady (no blinking in this game's warnings).
function ring(x, y, w, c = A.red) {
  const r = w / 2, n = 14;
  // a dark wash and a dark rim first, so the dashes read on grass, sand and lava alike
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = A.ink; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.34, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.strokeStyle = A.ink; ctx.lineWidth = 4; ctx.ellipse(x, y, r, r * 0.34, 0, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, b = (i + 0.6) / n * Math.PI * 2;
    A.line(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.34, x + Math.cos(b) * r, y + Math.sin(b) * r * 0.34, 2, i % 2 ? A.cream : c);
  }
}
const bang = (x, y) => { RO(x - 5, y - 2, 10, 13, A.ink); text('!', x, y, A.red, 1, 'center', null); };
const SND = {
  pop() { Snd.noise(0.06, 0.12, 2400); Snd.noise(0.06, 0.12, 2000, 0.1); },
  click() { Snd.tone('square', 1500, 1500, 0.03, 0.05); Snd.tone('square', 1200, 1200, 0.03, 0.05, 0.08); },
  whip() { Snd.noise(0.25, 0.14, 3000); },
  rise() { Snd.tone('triangle', 300, 600, 0.5, 0.08); },
  boing() { Snd.tone('sine', 220, 660, 0.18, 0.13); },
  toot() { Snd.tone('triangle', 523, 784, 0.3, 0.1); Snd.tone('sine', 1046, 1046, 0.2, 0.03); },
  hiss() { Snd.noise(0.5, 0.1, 1800); }
};

// ---------------------------------------------------------------------------------------------------------------------
// CORNY
// ---------------------------------------------------------------------------------------------------------------------
const CO = { TELL: 20, FLY: 70, GAP: 70, RANGE: 175, RELOAD: 130 };
ENEMY_TYPES.corny = {
  hp: 4, contact: 'none', activateMargin: 10,
  box: e => ({ x: e.x - 15, y: e.y - 32, w: 30, h: 32 }),
  make(e) { Object.assign(e, { state: 'roll', st: 0, cd: 50, volleys: 0, range: CO.RANGE, kernels: [], targets: null, warning: false, turn: 0 }); },
  update(e) {
    const p = G.p; e.st++;
    for (const k of e.kernels) {
      if (++k.t < CO.FLY) continue;
      k.done = true;
      if (Math.abs(p.x - k.x) < 15 && p.y > groundAt(k.x) - 24) hurt(p);
      sparks(k.x, groundAt(k.x) - 4, 5, A.cream);
    }
    e.kernels = e.kernels.filter(k => !k.done);
    if (!e.kernels.length && e.state !== 'tell') e.targets = null;
    e.warning = !!e.targets;
    const side = e.x >= p.x ? 1 : -1;
    e.facing = -side;
    if (e.state === 'roll') {
      const want = clamp(p.x + side * e.range, G.cam.x + 18, G.cam.x + W - 18);
      const dx = clamp(want - e.x, -1.2, 1.2);
      e.x += dx; e.turn += dx / 6; e.y = groundAt(e.x);
      if (e.cd > 0) e.cd--;
      else if (!e.targets && !p.dead && !onFloat(p) && onScreen(e.x, 10) && Math.abs(Math.abs(e.x - p.x) - e.range) < 30 && !busy(e)) {
        go(e, 'tell'); SND.pop();
        e.targets = [-CO.GAP, 0, CO.GAP].map(d => p.x + d);
      }
    } else if (e.state === 'tell' && e.st >= CO.TELL) {
      e.kernels = e.targets.map(x => ({ x, t: 0, sx: e.x, sy: e.y - 34 }));
      SND.pop(); e.volleys++;
      // every third volley it rolls closer
      if (e.volleys % 3 === 0) e.range = Math.max(115, e.range - 30);
      go(e, 'roll'); e.cd = CO.RELOAD;
    }
  },
  marks(e) {
    if (e.targets) for (const x of e.targets) ring(x, groundAt(x) - 1, 30);
    if (e.state === 'tell') bang(Math.round(e.x), Math.round(e.y) - 58);
  },
  draw(e) {
    for (const k of e.kernels) {
      const q = k.t / CO.FLY, gy = groundAt(k.x) - 4;
      const x = k.sx + (k.x - k.sx) * q, y = k.sy + (gy - k.sy) * q - Math.sin(q * Math.PI) * 90;
      A.disk(x, y, 4, A.ink); A.disk(x, y, 3, A.cream); R(x - 1, y - 2, 2, 1, '#ffe276');
    }
    const x = Math.round(e.x), y = Math.round(e.y), f = e.facing, tell = e.state === 'tell' || e.kernels.length > 0;
    for (const dx of [-8, 8]) A.wheel(x + dx, y - 6, 6, e.turn);
    RO(x - 13, y - 28, 26, 20, A.ink);
    for (let i = 0; i < 6; i++) R(x - 12 + i * 4, y - 27, 4, 18, i % 2 ? A.cream : A.red);
    const lid = e.state === 'tell' ? 4 : 0;
    RO(x - 8, y - 38 - lid, 16, 10, '#cfede5');
    for (const [kx, ky] of [[-5, -33], [0, -35], [4, -32], [-2, -31], [3, -36]]) A.disk(x + kx, y + ky - lid, 2, A.cream);
    R(x - 10, y - 40 - lid, 20, 3, A.ink);
    R(x + f * 3 - 6, y - 22, 12, 7, A.ink);
    for (const dx of [-3, 3]) R(x + f * 3 + dx - 1, y - 20, 3, 3, tell ? '#ffe276' : A.mint);
    A.key(x - f * 14, y - 20, e.t);
  },
  onKill(e) { debris(e.x, e.y - 18, 9, A.red); sparks(e.x, e.y - 20, 8, A.cream); addScore(200, e.x, e.y - 30); }
};

// ---------------------------------------------------------------------------------------------------------------------
// SHUTTERBUG
// ---------------------------------------------------------------------------------------------------------------------
const SB = { UP: 62, AIM: 48, LEN: 160, SPEED: 7, STRIPS: 3 };
ENEMY_TYPES.shutterbug = {
  hp: 2, flying: true, contact: 'none', activateMargin: 10,
  box: e => e.state === 'leave' ? NOBOX : ({ x: e.x - 20, y: e.y - 14, w: 40, h: 26 }),
  make(e, s) { Object.assign(e, { state: 'fly', st: 0, cd: 50, strips: 0, deck: !!s.deck, warning: false, head: 0 }); e.y = groundAt(e.x) - SB.UP; },
  update(e) {
    const p = G.p; e.st++; e.life = (e.life || 0) + 1;
    const side = e.x >= p.x ? 1 : -1;
    const floor = e.deck ? DerbyParade.deck.y : groundAt(e.x);
    // it never holds up a lock: after its strips, or 15 seconds, it flies off
    if (e.state === 'fly' && e.life > 900) go(e, 'leave');
    e.warning = e.state === 'aim' || e.state === 'whip';
    if (e.state === 'fly') {
      e.facing = -side;
      const want = p.x + side * 130;
      e.x += clamp(want - e.x, -1.6, 1.6);
      e.y = floor - SB.UP + Math.sin(e.st / 14) * 3;
      if (e.cd > 0) e.cd--;
      else if (!p.dead && onScreen(e.x, 16) && Math.abs(e.x - p.x) < 165 && !busy(e)
        && (!e.deck || onFloat(p))) {
        go(e, 'aim'); SND.click();
        e.dir = -side; e.x0 = e.x; e.lineY = onFloat(p) ? DerbyParade.deck.y : groundAt(p.x);
      }
    } else if (e.state === 'aim') {
      if (e.st >= SB.AIM) { go(e, 'whip'); e.head = 0; SND.whip(); }
    } else if (e.state === 'whip') {
      const before = e.head; e.head = Math.min(SB.LEN, e.head + SB.SPEED);
      const at = (p.x - e.x0) * e.dir;
      if (at >= before && at < e.head && p.y > e.lineY - 12) hurt(p);
      if (e.st >= SB.LEN / SB.SPEED + 8) {
        e.strips++; e.cd = 90;
        go(e, e.strips >= SB.STRIPS ? 'leave' : 'fly');
      }
    } else if (e.state === 'leave') {
      e.y -= 1.6; e.x += side * 1.5;
      if (e.y < -30) e.dead = true;
    }
  },
  marks(e) {
    if (e.state === 'aim' || e.state === 'whip') {
      const y = e.lineY - 6;
      R(Math.min(e.x0, e.x0 + e.dir * SB.LEN), y - 1, SB.LEN, 4, A.ink);
      for (let d = 0; d < SB.LEN; d += 6) R(e.x0 + e.dir * d - 1, y, 3, 2, A.cream);
      if (e.state === 'aim') {
        text(e.dir > 0 ? '>>>' : '<<<', e.x0 + e.dir * 40, y - 14, A.brass, 1, 'center');
        bang(e.x, e.y - 30);
      } else {
        const a = e.x0, b = e.x0 + e.dir * e.head, l = Math.min(a, b), w = Math.abs(b - a);
        R(l, y - 3, w, 8, A.ink);
        for (let d = 2; d < w - 2; d += 6) { R(l + d, y - 2, 3, 2, A.cream); R(l + d, y + 2, 3, 2, A.cream); }
      }
    }
  },
  draw(e) {
    const x = Math.round(e.x), y = Math.round(e.y), f = e.facing, tilt = e.state === 'aim' ? 4 : 0;
    // propeller
    const spin = Math.sin(e.t / 2) * 6;
    A.line(x - spin, y - 15, x + spin, y - 15, 3, A.brass); R(x - 1, y - 14, 2, 5, A.ink);
    RO(x - 10, y - 9, 20, 16, A.teal); R(x - 8, y - 7, 16, 2, A.mint);
    // accordion bellows and lens, tilting to the floor at a tell
    for (let i = 0; i < 3; i++) RO(x + f * (10 + i * 3) - 2, y - 6 + i + tilt / 2, 4, 12 - i * 2, i % 2 ? A.ink : A.wood);
    A.disk(x + f * 19, y + tilt, 5, A.ink); A.disk(x + f * 19, y + tilt, 3, A.mint);
    A.key(x - f * 12, y - 2, e.t);
  },
  onKill(e) { debris(e.x, e.y, 7, A.teal); sparks(e.x, e.y, 6, A.brass); addScore(200, e.x, e.y - 12); }
};

// ---------------------------------------------------------------------------------------------------------------------
// SPRINGFIN
// ---------------------------------------------------------------------------------------------------------------------
const SF = { NEAR: 160, WARN: 56, LEAP: 30, PAUSE: 10, REST: 180, HIGH: 70, R: 30 };
ENEMY_TYPES.springfin = {
  hp: 2, contact: 'none', activateMargin: 10,
  // hidden in its crack it is parked out of play; in the air it can be shot
  box: e => (e.state === 'leap1' || e.state === 'leap2') ? ({ x: e.mx - 16, y: e.y - 20, w: 32, h: 22 }) : NOBOX,
  make(e) { Object.assign(e, { state: 'hide', st: 0, mx: e.x, cd: 0, warning: false }); },
  update(e) {
    const p = G.p, gy = groundAt(e.mx); e.st++;
    e.warning = e.state !== 'hide';
    const airborne = e.state === 'leap1' || e.state === 'leap2';
    e.x = airborne ? e.mx : e.mx + PARK;
    if (e.state === 'hide') {
      e.y = gy; if (e.cd > 0) e.cd--;
      else if (!p.dead && Math.abs(p.x - e.mx) < SF.NEAR && onScreen(e.mx, 10) && !busy(e)) { go(e, 'warn'); SND.rise(); }
    } else if (e.state === 'warn') {
      if (e.st >= SF.WARN) { go(e, 'leap1'); SND.boing(); }
    } else if (airborne) {
      const k = e.st / SF.LEAP;
      e.y = gy - Math.sin(Math.min(1, k) * Math.PI) * SF.HIGH;
      if (Math.abs(p.x - e.mx) < SF.R - 2 && e.st > 2 && e.st < SF.LEAP - 2) hurt(p);
      if (e.st >= SF.LEAP) {
        if (e.state === 'leap1') go(e, 'pause');
        else { go(e, 'hide'); e.cd = SF.REST; }
      }
    } else if (e.state === 'pause') {
      e.y = gy; if (e.st >= SF.PAUSE) { go(e, 'leap2'); SND.boing(); }
    }
  },
  marks(e) {
    const gy = groundAt(e.mx), x = Math.round(e.mx);
    // the crack, glowing when it bubbles
    const hot = e.state !== 'hide';
    R(x - 9, gy - 2, 18, 3, A.ink); R(x - 7, gy - 1, 14, 1, hot ? '#ffb347' : '#a04a2a');
    if (hot) {
      ring(x, gy - 1, SF.R * 2);
      const n = e.state === 'warn' ? 0 : e.state === 'leap1' || e.state === 'pause' ? 1 : 2;
      for (let i = 0; i < 2; i++) { A.disk(x - 5 + i * 10, gy + 7, 3, A.ink); A.disk(x - 5 + i * 10, gy + 7, 2, i < n ? A.red : A.cream); }
      if (e.state === 'warn') { bang(x, gy - 34); if (e.st % 8 < 4) A.disk(x - 3 + (e.st % 6), gy - 3, 2, '#ffb347'); }
    }
  },
  draw(e) {
    const x = Math.round(e.mx);
    if (e.state !== 'leap1' && e.state !== 'leap2') return;
    const y = Math.round(e.y), up = e.st < SF.LEAP / 2;
    // spring below the fish
    for (let i = 0; i < 4; i++) A.line(x - 4, y + 2 + i * 4, x + 4, y + 4 + i * 4, 2, i % 2 ? A.brass : A.ink);
    A.disk(x, y - 8, 11, A.ink); A.disk(x, y - 8, 9, '#5c777c');
    R(x - 7, y - 4, 14, 4, A.cream);
    for (const dx of [-5, 0, 5]) R(x + dx, y - 13, 1, 1, A.brass);
    A.disk(x + 4, y - 11, 4, A.red); A.disk(x + 4, y - 11, 3, A.cream); R(x + 4, y - 12, 2, 2, A.ink);
    A.shape([[x - 9, y - 14], [x - 3, y - 22], [x + 1, y - 16]], A.brass);
    A.key(x - 12, y - 9, e.t);
    if (up) for (let i = 0; i < 3; i++) R(x - 6 + i * 5, y + 4 + i * 3, 2, 3, '#ff8a3d');
  },
  onKill(e) { debris(e.mx, e.y - 8, 8, A.brass); sparks(e.mx, e.y - 8, 8, A.brass); addScore(200, e.mx, e.y - 20); e.x = e.mx; }
};

// ---------------------------------------------------------------------------------------------------------------------
// PEEPER
// ---------------------------------------------------------------------------------------------------------------------
const PE = { NEAR: 120, WARN: 50, BLOW: 30, QUIET: 70, UP: 60, R: 20 };
ENEMY_TYPES.peeper = {
  hp: 2, flying: true, contact: 'none', activateMargin: 10,
  box: e => ({ x: e.x - 16, y: e.y - 14, w: 32, h: 28 }),
  make(e) { Object.assign(e, { state: 'quiet', st: 0, warning: false }); e.y = groundAt(e.x) - PE.UP; },
  update(e) {
    const p = G.p, gy = groundAt(e.x); e.st++;
    e.warning = e.state === 'warn' || e.state === 'blow';
    if (e.state === 'quiet') {
      if (e.st >= PE.QUIET && !p.dead && Math.abs(p.x - e.x) < PE.NEAR && !busy(e)) { go(e, 'warn'); SND.toot(); }
    } else if (e.state === 'warn') {
      if (e.st >= PE.WARN) { go(e, 'blow'); SND.hiss(); }
    } else if (e.state === 'blow') {
      if (Math.abs(p.x - e.x) < PE.R - 2 && p.y > gy - PE.UP + 8) hurt(p);
      if (e.st >= PE.BLOW) go(e, 'quiet');
    }
  },
  draw(e) {
    const x = Math.round(e.x), y = Math.round(e.y), gy = groundAt(e.x);
    // the roof pipe
    RO(x - 3, y - 70, 6, 58, '#6b6f7a'); R(x - 1, y - 68, 1, 54, '#a7acb6');
    if (e.state === 'blow') {
      ctx.globalAlpha = 0.75;
      for (let yy = y + 12; yy < gy; yy += 8) { const w = 10 + ((yy + e.st * 3) % 16) / 2; R(x - w, yy, w * 2, 6, '#cfede5'); }
      ctx.globalAlpha = 1;
    }
    const cap = e.state === 'warn' ? 3 : 0, wing = e.state === 'quiet' ? 0 : Math.sin(e.t / 2) * 3;
    for (const d of [-1, 1]) A.shape([[x + d * 8, y - 4], [x + d * 16, y - 8 + wing], [x + d * 14, y + 2]], A.ink);
    RO(x - 8, y - 12, 16, 22, A.brass); R(x - 6, y - 10, 2, 18, A.cream);
    R(x - 5, y + 2, 10, 3, A.wood);
    RO(x - 9, y - 15 - cap, 18, 4, '#b77a2c');
    A.key(x + 8, y - 2, e.t);
    if (e.state !== 'blow') { ctx.globalAlpha = 0.6; A.disk(x + Math.sin(e.t / 20) * 3, y - 24 - (e.t % 40) / 4, 3, '#cfede5'); ctx.globalAlpha = 1; }
  },
  marks(e) {
    const x = Math.round(e.x), gy = groundAt(e.x);
    if (e.state === 'warn' || e.state === 'blow') ring(x, gy - 1, PE.R * 2, A.mint);
    if (e.state === 'warn') bang(x, Math.round(e.y) - 30);
  },
  onKill(e) { debris(e.x, e.y, 7, A.brass); sparks(e.x, e.y, 6, A.mint); addScore(200, e.x, e.y - 14); }
};

// Warnings lie on the floor, so they are drawn over the grass at the end of the frame.
const MINE = ['corny', 'shutterbug', 'springfin', 'peeper'];
const L = LEVELS[8], baseOverlay = L.drawOverlay;
L.drawOverlay = function (cx) {
  if (baseOverlay) baseOverlay.call(this, cx);
  ctx.save(); ctx.translate(-cx, 0);
  for (const e of G.enemies) if (e.active && !e.dead && MINE.includes(e.type)) ENEMY_TYPES[e.type].marks(e);
  ctx.restore();
};
}
