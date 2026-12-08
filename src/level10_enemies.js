'use strict';
var L10 = L10 || {};
// =====================================================================================================================
// Mission 10 (WINTER TOY WORKS): the toy robots, the pets in their presents and the parcels. Looks: level10_kit.js.
//
//   ENEMY_TYPES.ticktock    hp 2, 100 points. The wind-up trooper. Marches up to 34 px from the hero; from 66 px it
//                           stops, shows yellow eyes and its claw for 36 frames ('!'), then lunges 54 px straight
//                           ahead. Only the lunge hurts. Step back or jump over it; it rests 46 frames afterwards.
//   ENEMY_TYPES.flurry      hp 2, 150. Keeps 110-170 px away, raises a snowball for 42 frames (yellow eyes, '!'),
//                           throws it slowly and almost straight at the hero's chest: shoot it (EB snowball10 is
//                           shootable), jump it or step back. The Flurry itself never hurts.
//   ENEMY_TYPES.tindrummer  hp 1, 150. Toy soldiers in rows of three (spec sq: the row's name, i: its place in it).
//                           They march to 130 px, play a drum roll for 50 frames (yellow eyes, '!', all of the row
//                           together), then charge 150 px in step. Only the charge hurts: jump the row, or shoot
//                           it down during the roll. They rest 70 frames.
//   ENEMY_TYPES.whirly      hp 2, 150. The spinning top. Drifts to 150 px, wobbles for 40 frames (yellow eye, '!',
//                           sparks), then zips along the floor for up to 250 px: jump over it (22 px tall). It
//                           rests 80 frames, turns, again.
//   ENEMY_TYPES.bobble      hp 2, 150. The toy blimp, the one robot that comes from above. It floats 62 px up to
//                           over the hero, shows a ring on the ground under itself and yellow eyes for 50 frames
//                           ('!'), then lets a parcel fall into the ring (EB parcel10, shootable): walk out of the
//                           ring, or shoot the blimp down first (Up + X from under it, or a shot from the top of a
//                           jump; with its parcel still on the hook it drops a coin). It never hurts by touch. Three
//                           parcels, then it flies home. Not where the train runs (see its block below).
//   ENEMY_TYPES.skitock     hp 2, 100. A Tick-Tock on skis on the sled run: it skis downhill more slowly than the
//                           sled, so the sled comes up behind it. Shoot it (the tip SHOOT THE SKIER! says so; a
//                           jump clears it only in a window of 9 frames); touching it hurts.
//   ENEMY_TYPES.snowman10   hp 2, 50. A snowman on the sled run: shoot it, or bump through it (the sled is slowed,
//                           no heart is lost: level10_rides.js).
//   The rule for all of them: no hit without yellow eyes first (the sled run's two are obstacles in plain sight).
//   e.stun (frames): the toy train's whistle stops a toy robot where it stands; it hurts nobody meanwhile.
//   Every ground robot comes onto the screen by itself and stays on it, and none stops on top of the hero: closer
//   than e.room px (Tick-Tock 24, the drummers 30/40/50, the Whirly 48; the Flurry keeps 110 px anyway) it steps aside.
//   POW_KINDS.giftpet       a pet in a present (puppy, kitten, bunny by its number). PROP_TYPES.giftbox10: a parcel
//                           with an item in it.
// Tuning from the level data (all optional): { cd: frames before the first attack }.
// Everything is private to the block. rand() only in update code.
// =====================================================================================================================
{
const Math = globalThis.Math;
const S = M10.spr, put = M10.put, blit = M8.px.blit;
const go = (e, s) => { e.state = s; e.st = 0; };
const heroUp = () => { const p = G.p; return !!p && !p.dead && !p.hidden && !G.intro && G.winT <= 0; };
const down = (e, cx, cy) => { if (L10.robotDown) L10.robotDown(e, cx, cy); };
const onScreen = (e, m = 10) => e.x > G.cam.x + m && e.x < G.cam.x + W - m;
// Where a robot may not stand: on top of the hero, where he could neither see nor shoot it (a hero pressed against the
// edge of a locked screen, with robots coming in at that edge). [a, b]: e.room px to either side of him, or of the toy
// train's engine when he rides it; null: anywhere (no e.room, the hero is down, or he is in the air on the plane).
function noStand(e) {
  const p = G.p, r = e.room;
  if (!r || !heroUp() || p.ride && p.ride.type !== 'toytrain') return null;
  return p.ride ? [p.x - 28 - r, p.x + 34 + r] : [p.x - r, p.x + r];
}
// walk by v (signed) without walking off the screen; from outside it walks in (a robot the hero has left behind
// does not ride along on the screen's edge: it hurries after him at its own pace and is dropped when it falls back).
// It stops at the edge of the place where it may not stand; if it is in there (it came in beside him, or he walked up
// to it), it steps out by the nearer side, or by the other one if the screen ends there. It attacks from where it is.
function walk(e, v) {
  const cam = G.cam.x;
  if (e.x > cam + W - 16) e.x -= Math.max(0.9, Math.abs(v));
  else if (e.x < cam + 16) e.x += Math.max(0.9, Math.abs(v), e.lock ? 0 : 1.2);   // left behind: it hurries after the hero
  else {
    const z = noStand(e);
    let nx = e.x + v;
    if (z && e.x > z[0] && e.x < z[1]) {
      let s = e.x < (z[0] + z[1]) / 2 ? -1 : 1;
      if (s > 0 && z[1] > cam + W - 14) s = -1; else if (s < 0 && z[0] < cam + 14) s = 1;
      nx = s < 0 ? Math.max(z[0], e.x - 0.9) : Math.min(z[1], e.x + 0.9);
    } else if (z && nx > z[0] && nx < z[1]) nx = e.x <= z[0] ? z[0] : z[1];
    e.x = clamp(nx, cam + 14, cam + W - 14);
  }
  e.y = groundAt(e.x);
}
// stunned by the train's whistle: stars round its head, nothing else happens
function stunned(e) {
  if (!(e.stun > 0)) return false;
  e.stun--; e.y = groundAt(e.x);
  if (e.state !== 'march' && e.state !== 'walk' && e.state !== 'drift') go(e, e.home);
  return true;
}
function stars(e, h) {
  if (!(e.stun > 0)) return;
  for (let i = 0; i < 3; i++) { const a = G.t / 9 + i * 2.1; drawStar(Math.round(e.x + Math.cos(a) * 9), Math.round(e.y - h + Math.sin(a) * 3), 2, '#ffe066'); }
}
const bang = (e, h) => M8.bang(e.x, e.y - h, e.st);
let beepAt = -99;
const SFX = {
  tick(k = 0) { if (G.t - beepAt < 5) return; beepAt = G.t; Snd.tone('square', 900 + k * 300, 900 + k * 300, 0.04, 0.035); },
  lunge() { Snd.tone('sawtooth', 240, 620, 0.12, 0.05); },
  wind() { Snd.tone('square', 300, 520, 0.05, 0.03); Snd.tone('square', 340, 560, 0.05, 0.03, 0.07); },
  toss() { Snd.noise(0.1, 0.05, 2400); Snd.tone('triangle', 700, 380, 0.14, 0.04); },
  puff() { Snd.noise(0.12, 0.06, 1600); },
  drum(k) { Snd.noise(0.04, 0.05, k ? 1800 : 900); },
  whirr(u) { Snd.tone('sawtooth', 180 + u * 500, 220 + u * 560, 0.07, 0.03); },
  zip() { Snd.tone('sawtooth', 700, 1500, 0.2, 0.05); },
  pop() { Snd.tone('square', 500, 1100, 0.07, 0.05); Snd.noise(0.08, 0.05, 3000); }
};
L10.SFX = SFX;
function snowPuff(x, y, n = 8) {
  for (let i = 0; i < n; i++) G.parts.push({ type: 'spark', x: x + rand(-4, 4), y: y + rand(-4, 4), vx: rand(-1.4, 1.4), vy: rand(-2, 0.4), g: 0.12, life: rand(12, 22), max: 22, size: i % 3 ? 1 : 2, c: i % 2 ? '#ffffff' : '#cfe0f6' });
}
L10.snowPuff = snowPuff;
// a toy robot comes apart: a small bang, tin bits, its spring
function scrap(e, cx, cy, b, pts, cols) {
  boom(cx, cy, 0.7);
  debris(cx, cy, 5, cols[0]); debris(cx, cy, 3, cols[1]); sparks(cx, cy, 5, '#e8b830');
  addScore(pts, cx, b.y);
  down(e, cx, cy);
  if (L10.wound) L10.wound(e);                  // a Tinker on the screen: it leaves a pile he can wind up (level10_more.js)
}
// the same helpers for the second cast (level10_more.js)
L10.bot = { go, heroUp, down, onScreen, noStand, walk, stunned, stars, bang, scrap };

// ---------------------------------------------------------------------------------------------------------------------
ENEMY_TYPES.ticktock = {
  hp: 2, melee: true, activateMargin: 20,
  contact: e => e.state === 'lunge' && !(e.stun > 0) ? 'hurt' : 'none',
  make(e, s) { e.cd = s.cd ?? 40; e.home = 'march'; e.room = 24; go(e, 'march'); },
  update(e) {
    if (stunned(e)) return;
    e.st++;
    if (e.cd > 0) e.cd--;
    const p = G.p, dx = p.x - e.x, ad = Math.abs(dx);
    if (e.state === 'march') {
      e.facing = dx < 0 ? -1 : 1;
      walk(e, ad > 34 ? e.facing * 0.75 : 0);
      if (heroUp() && e.cd <= 0 && ad < 66 && onScreen(e) && Math.abs(p.y - e.y) < 46) { go(e, 'warn'); SFX.tick(0); }
    } else if (e.state === 'warn') {
      e.y = groundAt(e.x);
      if (e.st === 18) SFX.tick(1);
      if (e.st >= 36) { go(e, 'lunge'); SFX.lunge(); }
    } else if (e.state === 'lunge') {
      e.x = clamp(e.x + e.facing * 3.4, G.cam.x + 12, G.cam.x + W - 12); e.y = groundAt(e.x);
      if (e.st % 4 === 0) dust(e.x - e.facing * 6, e.y, 1, -e.facing);
      if (e.st >= 16) go(e, 'rest');
    } else {
      e.y = groundAt(e.x);
      if (e.st === 12) SFX.wind();
      if (e.st >= 46) { go(e, 'march'); e.cd = 80 + Math.floor(rand(0, 40)); }
    }
  },
  draw(e) {
    const warn = e.state === 'warn' || e.state === 'lunge', step = e.state === 'march' ? Math.floor(e.t / 12) % 2 : e.state === 'lunge' ? 1 : 0;
    FLASH = e.hitT > 0;
    put(S.tick(warn, step, false), e.x + (e.state === 'warn' && e.st % 6 < 3 ? 1 : 0), e.y + 1, e.facing);
    FLASH = false;
    if (e.state === 'warn') bang(e, 44);
    stars(e, 36);
  },
  box: e => ({ x: e.x - 8, y: e.y - 28, w: 16, h: 28 }),
  onKill(e, cx, cy, b) { scrap(e, cx, cy, b, 100, ['#b82a34', '#f8e4bc']); }
};

// ---------------------------------------------------------------------------------------------------------------------
ENEMY_TYPES.flurry = {
  hp: 2, melee: true, contact: 'none', activateMargin: 20,
  make(e, s) { e.cd = s.cd ?? 70; e.home = 'walk'; go(e, 'walk'); },
  update(e) {
    if (stunned(e)) return;
    e.st++;
    if (e.cd > 0) e.cd--;
    const p = G.p, dx = p.x - e.x, ad = Math.abs(dx);
    if (e.state === 'walk') {
      e.facing = dx < 0 ? -1 : 1;
      walk(e, ad > 170 ? e.facing * 0.6 : ad < 110 ? -e.facing * 0.5 : 0);
      if (heroUp() && e.cd <= 0 && onScreen(e, 20) && ad > 60 && ad < 260) { go(e, 'warn'); SFX.tick(0); }
    } else if (e.state === 'warn') {
      e.y = groundAt(e.x);
      if (e.st === 20) SFX.tick(1);
      if (e.st >= 42) {
        // one slow snowball, aimed at where the hero's chest is now
        const x0 = e.x + e.facing * 13, y0 = e.y - 31, T = Math.max(40, Math.abs(p.x - x0) / 1.8), g = 0.008;
        const ty = (p.dead ? e.y : p.y) - 18;
        G.eb.push({ k: 'snowball10', x: x0, y: y0, vx: e.facing * 1.8, vy: (ty - y0) / T - g * T / 2, g, life: 300 });
        SFX.toss(); go(e, 'thrown');
      }
    } else {
      e.y = groundAt(e.x);
      if (e.st >= 24) { go(e, 'walk'); e.cd = 150 + Math.floor(rand(0, 50)); }
    }
  },
  draw(e) {
    FLASH = e.hitT > 0;
    put(S.flurry(e.state === 'warn' ? 1 : e.state === 'thrown' ? 2 : 0), e.x, e.y + 1, e.facing);
    FLASH = false;
    if (e.state === 'warn') bang(e, 50);
    stars(e, 40);
  },
  box: e => ({ x: e.x - 9, y: e.y - 30, w: 18, h: 30 }),
  onKill(e, cx, cy, b) { scrap(e, cx, cy, b, 150, ['#1c747c', '#b82a34']); }
};
EB_TYPES.snowball10 = {
  r: 5, shootable: true,
  draw(b) {
    blit(S.snowball(), b.x, b.y);
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(Math.round(b.x - Math.sign(b.vx) * 8), Math.round(b.y), 2, 2); ctx.fillRect(Math.round(b.x - Math.sign(b.vx) * 13), Math.round(b.y + 1), 1, 1);
  },
  onGround(b) { snowPuff(b.x, groundAt(b.x) - 2, 6); },
  onHit(b) { snowPuff(b.x, b.y, 8); SFX.puff(); }
};

// ---------------------------------------------------------------------------------------------------------------------
const squad = e => G.enemies.filter(o => o.type === 'tindrummer' && !o.dead && o.active && o.sq === e.sq);
ENEMY_TYPES.tindrummer = {
  hp: 1, melee: true, activateMargin: 20,
  contact: e => e.state === 'charge' && !(e.stun > 0) ? 'hurt' : 'none',
  make(e, s) { e.i = s.i || 0; e.sq = s.sq ?? (s.side ? 'w' + s.side + ':' + Math.floor((s.d || 0) / 100) : 'r' + Math.round((s.x - e.i * 24) / 10)); e.cd = s.cd ?? 30; e.home = 'march'; e.room = 30 + e.i * 10; go(e, 'march'); },
  update(e) {
    if (stunned(e)) return;
    e.st++;
    if (e.cd > 0) e.cd--;
    const p = G.p, dx = p.x - e.x, ad = Math.abs(dx);
    if (e.state === 'march') {
      e.facing = dx < 0 ? -1 : 1;
      walk(e, ad > 60 ? e.facing * 0.6 : 0);
      if (heroUp() && e.cd <= 0 && ad < 130 && onScreen(e) && Math.abs(p.y - e.y) < 50) {
        // the whole row plays the roll together and charges the same way
        for (const o of squad(e)) if (o.state === 'march' && !(o.stun > 0) && Math.abs(o.x - e.x) < 90) { o.facing = e.facing; go(o, 'roll'); }
      }
    } else if (e.state === 'roll') {
      e.y = groundAt(e.x);
      if (e.st % 5 === 0) SFX.drum(e.st % 10 === 0);
      if (e.st >= 50) { go(e, 'charge'); if (e.i === 0) SFX.lunge(); }
    } else if (e.state === 'charge') {
      const nx = e.x + e.facing * 2.6;
      if (nx < G.cam.x + 12 || nx > G.cam.x + W - 12 || e.st >= 58) go(e, 'rest');
      else { e.x = nx; if (e.st % 5 === 0) dust(e.x - e.facing * 5, groundAt(e.x), 1, -e.facing); }
      e.y = groundAt(e.x);
    } else {
      e.y = groundAt(e.x);
      if (e.st >= 70) { go(e, 'march'); e.cd = 60; }
    }
  },
  draw(e) {
    const pose = e.state === 'roll' ? 2 : e.state === 'charge' ? 3 : e.state === 'march' ? Math.floor(e.t / 10) % 2 : 0;
    FLASH = e.hitT > 0;
    put(S.drummer(pose), e.x, e.y + 1 - (e.state === 'roll' && e.st % 10 < 5 ? 1 : 0), e.facing);
    FLASH = false;
    if (e.state === 'roll') bang(e, 54);
    stars(e, 46);
  },
  box: e => ({ x: e.x - 6, y: e.y - 30, w: 12, h: 30 }),
  onKill(e, cx, cy, b) { scrap(e, cx, cy, b, 150, ['#b82a34', '#2a48a8']); }
};

// ---------------------------------------------------------------------------------------------------------------------
ENEMY_TYPES.whirly = {
  hp: 2, melee: true, activateMargin: 20,
  contact: e => e.state === 'zip' && !(e.stun > 0) ? 'hurt' : 'none',
  make(e, s) { e.cd = s.cd ?? 20; e.home = 'drift'; e.room = 48; go(e, 'drift'); },
  update(e) {
    if (stunned(e)) return;
    e.st++;
    if (e.cd > 0) e.cd--;
    const p = G.p, dx = p.x - e.x, ad = Math.abs(dx);
    if (e.state === 'drift') {
      e.facing = dx < 0 ? -1 : 1;
      walk(e, ad > 150 ? e.facing * 0.5 : 0);
      if (heroUp() && e.cd <= 0 && ad < 190 && ad > 40 && onScreen(e) && Math.abs(p.y - e.y) < 60) go(e, 'warn');
    } else if (e.state === 'warn') {
      e.y = groundAt(e.x);
      if (e.st % 6 === 0) { SFX.whirr(e.st / 40); sparks(e.x, e.y - 2, 2, '#ffe066'); }
      if (e.st >= 40) { go(e, 'zip'); SFX.zip(); }
    } else if (e.state === 'zip') {
      const nx = e.x + e.facing * 3.2;
      if (nx < G.cam.x + 14 || nx > G.cam.x + W - 14 || e.st >= 80) go(e, 'rest');
      else { e.x = nx; if (e.st % 3 === 0) sparks(e.x - e.facing * 8, groundAt(e.x) - 1, 1, '#fff6c0'); }
      e.y = groundAt(e.x);
    } else {
      e.y = groundAt(e.x);
      if (e.st >= 80) { go(e, 'drift'); e.cd = 40; }
    }
  },
  draw(e) {
    const fast = e.state === 'zip' || e.state === 'warn', fr = Math.floor(e.t / (fast ? 2 : e.state === 'rest' ? 10 : 5)) % 2;
    const wob = e.state === 'warn' ? Math.round(Math.sin(e.st * 0.9) * (1 + e.st / 20)) : 0;
    FLASH = e.hitT > 0;
    put(S.whirly(e.state === 'warn' || e.state === 'zip', fr), e.x + wob, e.y + 1, e.facing);
    FLASH = false;
    if (e.state === 'warn') bang(e, 40);
    stars(e, 34);
  },
  box: e => ({ x: e.x - 10, y: e.y - 22, w: 20, h: 22 }),
  onKill(e, cx, cy, b) { scrap(e, cx, cy, b, 150, ['#30a09c', '#ffe066']); }
};

// ---------------------------------------------------------------------------------------------------------------------
// BOBBLE, the toy blimp: the one robot that comes from above. It floats BOB.ALT px over the ground to the hero, and
// when it is over him it stops, shows a ring on the ground under itself and yellow eyes for BOB.WARN frames ('!'), then
// lets its parcel go: the parcel falls straight down into the ring. Its first ring comes no sooner than BOB.LOOK
// frames after it came onto the screen: a child sees it float in, and the tip LOOK UP! can be read before the ring's
// own tip takes its place. Walk out of the ring; or shoot the blimp down first (Up + X from under it, or a shot from
// the top of a jump: with its parcel still on the hook it drops a coin); or shoot the falling parcel. The blimp itself
// never hurts. It carries BOB.PARCELS parcels, winds the next one down after a rest, and flies home after the last: a
// child who never shoots upwards is not held up for ever (a lock ends).
// It starts nothing over a hero on the sled or the paper plane; over the toy train its parcel costs the train a plate.
// When the King's hall locks, a Bobble that has followed the hero there flies home.
// e.y: the lower edge of the parcel on its hook. e.on: the frames it has been on the screen. The level data keeps it
// away from the train's rail: the cork gun cannot aim up (m10-test.mjs holds that).
// ---------------------------------------------------------------------------------------------------------------------
const BOB = { ALT: 62, V: 1.4, LOOK: 110, WARN: 50, REST: 80, LOAD: 34, PARCELS: 3, RING: 14 };
L10.BOB = BOB;
const under = p => !p.ride || p.ride.type === 'toytrain';        // a hero it may drop a parcel on
function burst(b) {
  const y = Math.min(b.y, groundAt(b.x) - 4);
  debris(b.x, y, 5, ['#6e42b0', '#30a09c', '#4470d0'][(b.v || 0) % 3]); sparks(b.x, y, 4, '#fff3d6'); SFX.pop();
}
ENEMY_TYPES.bobble = {
  hp: 2, flying: true, contact: 'none', activateMargin: 20,
  make(e, s) { e.cd = s.cd ?? 50; e.on = 0; e.left = BOB.PARCELS; e.has = true; e.y = groundAt(e.x) - BOB.ALT; go(e, 'drift'); },
  update(e) {
    const p = G.p, cam = G.cam.x;
    if (e.state === 'home') {                                    // out of parcels: up and away
      e.st++; e.y -= 1.5; e.x += e.facing * -0.5;
      if (e.y < -24) e.dead = true;
      return;
    }
    if (G.locks.some(l => l.boss && l.active)) { go(e, 'home'); return; }      // the King's rings are his own
    const ty = groundAt(clamp(e.x, cam + 8, cam + W - 8)) - BOB.ALT;
    e.y += clamp(ty - e.y, -1.5, 1.5);
    if (e.stun > 0) { e.stun--; if (e.state === 'warn') go(e, 'drift'); return; }      // the whistle: it hangs where it is
    e.st++;
    if (e.cd > 0) e.cd--;
    if (e.x >= cam + 8 && e.x <= cam + W - 8) e.on++;              // the frames it has been on the screen
    const ok = heroUp() && under(p), dx = p.x - e.x;
    if (e.state === 'drift') {
      if (e.x > cam + W - 8) e.x -= BOB.V;                        // it comes onto the screen by itself
      else if (e.x < cam + 8) e.x += BOB.V;
      else if (ok) {
        if (Math.abs(dx) > 1) e.facing = dx < 0 ? -1 : 1;
        e.x = clamp(Math.abs(dx) <= BOB.V ? p.x : e.x + Math.sign(dx) * BOB.V, cam + 8, cam + W - 8);   // as far as the hero can go
        if (e.cd <= 0 && e.on >= BOB.LOOK && e.has && e.x === p.x && p.y > e.y + 16) { go(e, 'warn'); SFX.tick(0); }
      }
    } else if (e.state === 'warn') {
      if (!ok) { go(e, 'drift'); return; }
      if (e.st === 25) SFX.tick(1);
      if (e.st >= BOB.WARN) {
        G.eb.push({ k: 'parcel10', x: e.x, y: e.y - 5, vx: 0, vy: 0.2, g: 0.08, life: 240, v: e.left, tx: e.x });
        e.has = false; e.left--; SFX.toss(); go(e, 'rest');
      }
    } else if (e.state === 'rest') {
      if (e.st >= BOB.REST) { if (e.left > 0) { go(e, 'load'); SFX.wind(); } else go(e, 'home'); }
    } else if (e.st >= BOB.LOAD) { e.has = true; e.cd = 40; go(e, 'drift'); }           // 'load': the next parcel is wound down
  },
  draw(e) {
    const warn = e.state === 'warn', hang = e.stun > 0 ? 0 : Math.round(Math.sin(e.t / 13) * 2);
    if (warn) M8.ring(e.x, groundAt(e.x) + 1, BOB.RING, e.st > BOB.WARN - 18);
    FLASH = e.hitT > 0;
    put(S.bobble(warn ? 1 : e.has || e.state === 'load' && e.st > BOB.LOAD / 2 ? 0 : 2, Math.floor(e.t / 3) % 2), e.x + (warn && e.st % 6 < 3 ? 1 : 0), e.y + 1 + hang, e.facing);
    FLASH = false;
    if (warn) bang(e, 50);
    stars(e, 46);
  },
  box: e => ({ x: e.x - 16, y: e.y - 40, w: 32, h: e.has ? 40 : 26 }),
  onKill(e, cx, cy, b) {
    scrap(e, cx, cy, b, 150, ['#b82a34', '#f8e4bc']);
    if (e.has) dropItem('coin', e.x, e.y - 6, 0);                // its parcel falls and bursts open
  }
};
EB_TYPES.parcel10 = {
  r: 6, shootable: true,
  draw(b) { M8.ring(b.tx, groundAt(b.tx) + 1, BOB.RING, true); blit(S.bobParcel(b.v || 0), b.x, b.y + 5); },
  onGround: burst,
  onHit: burst
};

// ---------------------------------------------------------------------------------------------------------------------
// The sled run's two. Both stand on the moving slope (their y follows the ground every frame) and both are gone as soon
// as the sled has passed them: nothing may wait behind a sled that cannot turn round.
function passed(e) { const p = G.p; return !!p && !p.dead && e.x < p.x - 34; }
ENEMY_TYPES.skitock = {
  hp: 2, contact: 'hurt', activateMargin: 30,
  make(e) { e.facing = 1; },
  update(e) {
    e.facing = 1;
    e.x += 1.6; e.y = groundAt(e.x);
    if (e.t % 6 === 0) G.parts.push({ type: 'spark', x: e.x - 12, y: e.y - 1, vx: -0.8, vy: -0.5, g: 0.1, life: 10, max: 10, size: 1, c: '#ffffff' });
    if (passed(e) || e.x > L10.S1 - 30) { snowPuff(e.x, e.y - 10, 8); e.dead = true; }
  },
  draw(e) { FLASH = e.hitT > 0; put(S.tick(false, Math.floor(e.t / 20) % 2, true), e.x, e.y + 1, 1); FLASH = false; },
  box: e => ({ x: e.x - 8, y: e.y - 28, w: 16, h: 28 }),
  onKill(e, cx, cy, b) { scrap(e, cx, cy, b, 100, ['#b82a34', '#78a4ec']); }
};
ENEMY_TYPES.snowman10 = {
  hp: 2, contact: 'none', activateMargin: 30,
  update(e) { e.y = groundAt(e.x); if (passed(e)) e.dead = true; },
  draw(e) { FLASH = e.hitT > 0; blit(S.snowman(), e.x, e.y + 2); FLASH = false; },
  box: e => ({ x: e.x - 10, y: e.y - 38, w: 20, h: 38 }),
  onKill(e, cx, cy, b) { snowPuff(cx, cy, 16); snowPuff(cx, cy + 10, 10); SFX.puff(); addScore(50, cx, b.y); }
};

// ---------------------------------------------------------------------------------------------------------------------
// The pets. Tied: the present with the pet looking out (it wriggles). Freed: the wrapping flies off, the pet hops for
// joy, then runs home to the left (or into the toy train's wagon while the hero rides the train: level10_rides.js).
// ---------------------------------------------------------------------------------------------------------------------
const THANKS = ['WOOF!', 'MEOW!', 'HOP HOP!'];
POW_KINDS.giftpet = {
  thanks: 'THANK YOU!',
  draw(o) {
    const k = o.id % 3, x = Math.round(o.x), y = Math.round(o.y);
    if (o.state === 'tied') {
      const wr = o.t % 130 < 16 ? (o.t % 4 < 2 ? -1 : 1) : 0;
      blit(S.gift(k, false), x + wr, y + 1);
      if (o.t % 260 < 110 && x > G.cam.x + 20 && x < G.cam.x + W - 20) M8.bubble(x, y - 40, 'HELP!');
    } else if (o.state === 'run') put(S.pet(k, Math.floor(o.t / 5) % 2), x, y + 1, -1);
    else { blit(S.gift(k, true), x + 14, y + 1); put(S.pet(k, 0), x - 2, y + 1 - Math.round(Math.abs(Math.sin(o.t * 0.26)) * 9), o.t % 40 < 20 ? -1 : 1); }
  },
  box: o => ({ x: o.x - 11, y: o.y - 26, w: 22, h: 26 }),
  onFree(o) {
    const k = o.id % 3, t = G.texts.find(q => q.s === 'THANK YOU!' && q.x === o.x);
    if (t) t.s = THANKS[k];
    debris(o.x, o.y - 12, 6, ['#e24a40', '#4470d0', '#6e42b0'][k]); sparks(o.x, o.y - 18, 6, '#ffe066');
    if (k === 0) { Snd.tone('square', 520, 760, 0.07, 0.08); Snd.tone('square', 520, 760, 0.07, 0.08, 0.12); }
    else if (k === 1) Snd.tone('triangle', 900, 1300, 0.22, 0.07);
    else { Snd.tone('sine', 700, 1000, 0.06, 0.07); Snd.tone('sine', 800, 1100, 0.06, 0.07, 0.1); Snd.tone('sine', 900, 1200, 0.06, 0.07, 0.2); }
  },
  run(o) { if (!(L10.rail && L10.rail.petRun(o))) { o.x -= 2.2; o.y = groundAt(o.x); } }
};

// A parcel with something in it (two pistol shots, a knife's worth, or a blast)
PROP_TYPES.giftbox10 = {
  make(o) { o.hp = 2; o.v = Math.round(o.x / 7) % 5; },
  box: o => ({ x: o.x - 9, y: o.y - 22, w: 18, h: 22 }),
  hit(o, d) {
    if (!propHurt(o, d)) return;
    o.dead = true;
    debris(o.x, o.y - 10, 7, ['#e24a40', '#30a09c', '#4470d0', '#e8b830', '#6e42b0'][o.v]); sparks(o.x, o.y - 12, 5, '#fff3d6');
    SFX.pop(); addScore(50, o.x, o.y - 24);
    if (o.item) dropItem(o.item, o.x, o.y - 12, 0);
  },
  draw(o) { blit(S.present(o.v), o.x, o.y + 1); }
};
}
