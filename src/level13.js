'use strict';
// =====================================================================================================================
// MISSION 13: MIDNIGHT CLOCK TOWER, the last mission of the story (owner's pick 2026-12-24, proposals/level13/).
// Count Clockfang winds the town's great clock with his golden key; if it strikes thirteen, time stops for ever.
//   0 SQUARE  bells that stop time   1 SHAFT  a climb straight up   2 ROW  pendulums and cuckoos
//   3 HALL    doors into old missions (level13_rooms.js)   4 FLIGHT  the parade dragon (level13_flight.js)
//   5 CLOCK   the Count (level13_boss.js, level13_ending.js)
// This file holds the level's data and rules: stopping time, the climb, the pendulums, saving.
//   L13.s               the mission's own state, rebuilt by load()
//   L13.frozen()        time stands still for the robots (a bell was hit)
//   L13.tip(s, frames)  one line of help at the bottom
// THE CLIMB needs no camera of its own: the shaft is one locked screen wide, and S.up says how many pixels of it have
// gone by. When S.up changes everything on the screen moves with it (scroll()), so the engine never notices.
// Notes, numbers and checks: tools/m13/notes.md.
// =====================================================================================================================
var L13 = {};
{
const Math = globalThis.Math;
const { abs, min, max, sin, cos, round, hypot, PI } = Math;
const SHAFT = 1560, ROW = 2040, HALL = 3360, FLIGHT = 4560, CLOCK = 6240, END = 6720, FLOOR = 226;
const S = L13.s = {};
const STOP = 190, REST = 480;                       // a bell: how long time stands still, how long until it rings again

// ---- the ground: flat streets, pits full of cogs in the row, nothing under the dragon -------------------------------
const PITS = [[2290, 2440], [2680, 2830], [3040, 3200]];
const shaftL = [SHAFT, FLOOR], shaftR = [ROW - 0.1, FLOOR];
const terrain = [[0, FLOOR], [SHAFT - 1, FLOOR], shaftL, shaftR, [ROW, FLOOR]];
for (const [a, b] of PITS) terrain.push([a, FLOOR], [a + 1, 330], [b - 1, 330], [b, FLOOR]);
terrain.push([FLIGHT + 150, FLOOR], [FLIGHT + 151, 330], [CLOCK - 61, 330], [CLOCK - 60, 238], [END, 238]);
const pit = x => PITS.find(([a, b]) => x > a && x < b);

// ---- the shaft: ledges { x, w, h } (h = height over its floor), turning wheels with four steps, falling weights ------
const TOP = 880, MID = 440;                          // the second floor is a landing: nobody falls below it again
const LEDGES = [
  { x: 60, w: 96, h: 42 }, { x: 176, w: 66, h: 80 },
  { x: 100, w: 124, h: 206 }, { x: 384, w: 62, h: 196, item: 'heart' }, { x: 36, w: 84, h: 246 }, { x: 150, w: 92, h: 284 },
  { x: 34, w: 412, h: MID, floor: true },
  { x: 330, w: 100, h: 482 }, { x: 214, w: 84, h: 520 },
  { x: 222, w: 148, h: 644 }, { x: 36, w: 60, h: 640, item: 'heart' }, { x: 372, w: 74, h: 682 }, { x: 262, w: 84, h: 720 },
  { x: 268, w: 130, h: 842 },
  { x: 0, w: 480, h: TOP, floor: true }
];
const WHEELS = [
  { x: 320, h: 122, r: 62, w: 46, dir: 1 }, { x: 262, h: 362, r: 60, w: 46, dir: -1 },
  { x: 150, h: 560, r: 62, w: 46, dir: 1 }, { x: 178, h: 782, r: 60, w: 46, dir: 1 }
];
const WEIGHTS = [{ x: 268, h: 190 }, { x: 84, h: 330 }, { x: 390, h: 560 }, { x: 226, h: 700 }];   // each falls past its own part of the climb
const DWELLERS = [                                   // who waits on which ledge, by index in LEDGES
  { t: 'penny13', l: 2 }, { t: 'sandy13', l: 5 }, { t: 'alarmo13', l: 6 }, { t: 'penny13', l: 9 }, { t: 'sandy13', l: 11 }, { t: 'alarmo13', l: 13 }
];
const plats = [], ledges = LEDGES.map(l => ({ x: SHAFT + l.x, y: FLOOR - l.h, w: l.w, t: l.floor ? 'floor' : 'ledge', l }));
const steps = [];
WHEELS.forEach((q, i) => { for (let k = 0; k < 4; k++) steps.push({ x: 0, y: 400, w: q.w, t: 'step', q, i, k }); });
const ROWPLATS = [{ x: 2520, y: 180, w: 90, t: 'shelf' }, { x: 2890, y: 180, w: 100, t: 'shelf' }];
const inShaft = () => G.cam.x === SHAFT && !S.climbed;
const stepAt = (s, t) => { const a = s.k * PI / 2 + s.q.dir * t * 0.0125; return [SHAFT + s.q.x - s.w / 2 + sin(a) * s.q.r, FLOOR - s.q.h + S.up - cos(a) * s.q.r]; };

function ground() { shaftL[1] = shaftR[1] = S.climbed ? FLOOR : FLOOR + S.up; }
function setPlats() {
  plats.length = 0;
  if (!S.climbed) {
    for (const p of ledges) { p.y = FLOOR - p.l.h + S.up; plats.push(p); }
    for (const s of steps) { [s.x, s.y] = stepAt(s, S.turn); plats.push(s); }
  }
  plats.push(...ROWPLATS);
}
// everything on the screen goes down by d as the hero climbs
function scroll(d) {
  if (!d) return;
  S.up += d; G.p.y += d;
  for (const list of [G.enemies.filter(e => e.active && e.pl), G.items, G.pb, G.eb, G.grenades, G.parts, G.rings, G.texts]) for (const o of list) o.y += d;
  for (const w of S.weights) if (w.y != null) w.y += d;
  ground(); setPlats();
}
function climb() {
  const p = G.p;
  if (!S.climbed && p.x > SHAFT + 30 && G.cam.x < SHAFT && G.cam.x > SHAFT - 300) G.cam.x = min(SHAFT, G.cam.x + 5);   // the door shuts behind him
  if (!inShaft()) return;
  const lock = G.locks.find(l => l.at === SHAFT);
  if (!L13.frozen()) S.turn++;
  // the wheels carry whoever stands on a step
  const on = p.onPlat && p.onPlat.t === 'step' ? p.onPlat : null, ox = on && on.x;
  const was = steps.map(s => s.y);
  setPlats();
  if (on && !p.dead) { p.x += on.x - ox; p.y = on.y; }
  else if (!p.dead && p.vy >= 0 && !(p.dropT > 0)) steps.forEach((s, i) => { if (p.y <= was[i] + 0.01 && p.y > s.y && p.x > s.x - 3 && p.x < s.x + s.w + 3) p.y = s.y; });
  p.x = clamp(p.x, SHAFT + 40, ROW - 40);
  // follow him up and, if he falls, down again as far as the last landing
  if (!p.dead) {
    const want = clamp(S.up + (138 - p.y), S.base, TOP);
    if (p.y < 138 || p.y > 188) scroll(clamp((p.y < 138 ? want - S.up : clamp(S.up + (188 - p.y), S.base, TOP) - S.up) * 0.16, -7, 5));
    if (abs(S.up - clamp(S.up, S.base, TOP)) > 0) scroll(clamp(S.up, S.base, TOP) - S.up);
  }
  if (S.base < MID && p.onPlat && p.onPlat.l && p.onPlat.l.h === MID) {
    S.base = MID; S.keep.base = MID; heart(); L13.tip('A SAFE LANDING! HALF WAY UP!', 170); Snd.freed();
  }
  // the dwellers wake up when their ledge comes into view
  for (const d of S.dwell) if (!d.done && ledges[d.l].y > 34 && ledges[d.l].y < 200) {
    d.done = true;
    const pl = ledges[d.l], e = makeEnemy({ t: d.t, x: pl.x + pl.w * (p.x < pl.x + pl.w / 2 ? 0.75 : 0.25), pl });
    e.active = true; e.y = pl.y; G.enemies.push(e);
  }
  for (const w of S.weights) weight(w);
  if (p.onPlat && p.onPlat.l && p.onPlat.l.h === TOP && !p.dead) S.top = true;
  if (S.top) {
    scroll(min(5, TOP - S.up));
    if (S.up >= TOP) {
      S.climbed = true; S.keep.climbed = true; ground(); setPlats();
      p.y = FLOOR; p.onPlat = null; p.onGround = true;
      G.enemies = G.enemies.filter(e => e.x > ROW); S.weights = [];
      for (const it of G.items) if (it.y > FLOOR) it.gone = true;
      if (lock) lock.queue = [];
      heart(); Snd.freed();
    }
  }
}
// A weight hangs over its part of the climb. It shakes for 54 frames over a red mark, then drops past the screen.
function weight(w) {
  const near = S.up > w.h - 190 && S.up < w.h + 90;
  if (L13.frozen()) return;
  if (w.y == null) { if (near && ++w.cd > 150 && !G.p.dead) { w.y = 62; w.t = 0; w.cd = 0; L13.once('weight', 'STEP AWAY FROM THE RED MARK!'); } return; }
  w.t++;
  if (w.t < 54) { w.y = 62; if (w.t % 18 === 1) Snd.tone('triangle', 700, 520, 0.08, 0.1); return; }
  w.y += min(6, (w.t - 54) * 0.4);
  if (!G.p.dead && overlap(pbox(G.p), { x: SHAFT + w.x - 11, y: w.y - 30, w: 22, h: 30 })) hurtPlayer();
  if (w.y > H + 50) { w.y = null; w.cd = 0; }
}

// ---- time stands still ----------------------------------------------------------------------------------------------
L13.frozen = () => S.stop > 0;
L13.stopTime = (n = STOP) => { S.stop = max(S.stop, n); for (const b of G.eb) hold(b); };
function hold(b) { if (b.still) return; b.still = { vx: b.vx, vy: b.vy, g: b.g, r: b.r }; b.vx = b.vy = 0; b.g = 0; b.r = -1; }
function time() {
  if (S.stop <= 0) return;
  S.stop--;
  for (const b of G.eb) { hold(b); if (S.stop > 0) b.life++; }
  if (S.stop === 40) Snd.tone('sine', 520, 700, 0.3, 0.08);
  if (S.stop <= 0) for (const b of G.eb) if (b.still) { b.vx = b.still.vx; b.vy = b.still.vy; b.g = b.still.g; b.r = b.still.r; b.still = null; }
}
PROP_TYPES.bell13 = {
  make(o) { o.cd = 0; o.ring = 0; },
  box: o => o.cd > 0 ? null : { x: o.x - 14, y: o.y - 57, w: 28, h: 42 },
  hit(o) {
    if (o.cd > 0) return;
    o.cd = REST; o.ring = 60; L13.stopTime();
    Snd.tone('sine', 784, 780, 1.4, 0.2); Snd.tone('sine', 1568, 1560, 0.9, 0.09); Snd.tone('triangle', 392, 390, 1.2, 0.12);
    L13.once('bell', 'TIME STANDS STILL FOR THE ROBOTS!');
  },
  update(o) { if (o.cd > 0) o.cd--; if (o.ring > 0) o.ring--; },
  draw(o) { FLASH = false; L13.drawBell(o); }
};

// ---- the pendulums --------------------------------------------------------------------------------------------------
const SWINGS = PITS.map(([a, b], i) => ({ x: (a + b) / 2, L: 212, y: -44, sw: 0.36, w: 0.034, ph: i * 1.3, i }));
const bob = (q, t = S.beat) => { const a = q.sw * sin(t * q.w + q.ph); return { x: q.x + sin(a) * q.L, y: q.y + cos(a) * q.L, dir: cos(t * q.w + q.ph) >= 0 ? 1 : -1 }; };
function swing() {
  const p = G.p;
  if (!L13.frozen()) S.beat++;
  if (p.dead || p.kb || G.winT || G.section !== 2) { S.grab = null; S.fling = 0; return; }
  if (S.fling > 0) { S.fling--; p.x += S.dir * 1.5; if (p.onGround) S.fling = 0; }
  S.held = ctl('jump') ? S.held + 1 : 0;
  if (S.grab) {
    const b = bob(S.grab);
    if (!S.held) {                                    // let go: fly on the way the pendulum moves, or the way he leans
      S.dir = ctl('right') ? 1 : ctl('left') ? -1 : b.dir; S.fling = 22; S.grab = null; S.wait = 24; p.vy = -3.9;
      Snd.tone('sine', 820, 420, 0.18, 0.1); return;
    }
    p.x += clamp(b.x - p.x, -9, 9); p.y += clamp(b.y + 62 - p.y, -9, 9);
    p.vy = -0.26; p.onGround = false; p.onPlat = null;
    return;
  }
  if (S.wait > 0) { S.wait--; return; }
  if (S.held < 6 || p.onGround) return;
  for (const q of SWINGS) {
    const b = bob(q);
    if (abs(b.x - p.x) < 34 && abs(b.y + 62 - p.y) < 40) { S.grab = q; Snd.tone('triangle', 500, 960, 0.2, 0.17); return; }
  }
}
// The cogs cost a heart and throw him back to the edge he came from; the third time across the pit.
function pits() {
  const p = G.p;
  if (p.dead) return;
  const q = pit(p.x);
  if (!q) { if (p.onGround && p.x < 3300) S.edge = p.x; return; }
  if (p.y < 262) return;
  const i = PITS.indexOf(q), n = S.falls[i] = (S.falls[i] || 0) + 1, over = n >= 3;
  hurtPlayer(); Snd.clank(); sparks(p.x, 236, 12);
  S.grab = null; S.fling = 0;
  if (p.dead) { p.y = 250; return; }
  p.kb = 0; p.x = over ? q[1] + 22 : q[0] - 22; p.y = FLOOR - 30; p.vy = -3; p.onGround = false;
  L13.tip(over ? 'THE COGS THREW YOU ACROSS!' : 'HOLD Z IN THE AIR TO GRAB THE PENDULUM!', 200);
}

// ---- help, hearts, saving -------------------------------------------------------------------------------------------
L13.tip = (s, n = 200) => { S.tip = s; S.tt = n; };
L13.once = (id, s, n) => { if (S.said.has(id)) return; S.said.add(id); L13.tip(s, n); };
const heart = L13.heart = (x = G.p.x + 20) => { const u = clamp(x, G.cam.x + 30, G.cam.x + W - 30); dropItem('heart', u, inShaft() ? G.p.y - 40 : groundAt(u) - 50, 0); };
// one helping heart for a hero who is down to his last, from a beaten robot, at most every 14 seconds
L13.mercy = x => { if (G.p.dead || !DIFF.low(G.p) || G.time - S.mercy < DIFF.gap(840)) return; S.mercy = G.time; heart(x); };
const TIPS = ['SHOOT A BELL TO STOP TIME!', 'CLIMB! THE WHEELS CARRY YOU UP!', 'JUMP AND HOLD Z TO GRAB THE PENDULUM!',
  'PRESS ENTER AT A DOOR TO HELP A FRIEND!', 'ARROWS: FLY   X: FIRE', 'JUMP ON THE CLOCK HAND!'];

function load(cp) {
  // what lasts over a GAME OVER: the landing reached, the falls (beginMission makes a new freed set, a continue keeps it)
  if (S.run !== G.freed) { S.run = G.freed; S.keep = { base: 0, climbed: false, boss: 0 }; }
  const k = S.keep;
  Object.assign(S, {
    stop: 0, turn: 0, beat: 0, up: cp === SHAFT ? k.base : 0, base: cp === SHAFT ? k.base : 0, top: false, climbed: cp > SHAFT,
    dwell: DWELLERS.filter(d => cp !== SHAFT || LEDGES[d.l].h >= k.base).map(d => ({ ...d })), weights: WEIGHTS.map(w => ({ ...w, y: null, cd: 60 })),
    grab: null, fling: 0, held: 0, wait: 0, falls: [], edge: 0, tip: '', tt: 0, said: new Set(), mercy: -999, seen: -1, next: 0,
    room: null, near: null, scene: null, chains: 0, hand: 0, onHand: null, clock: 0, act: 0
  });
  if (cp !== SHAFT) { k.base = 0; }
  ground(); setPlats();
  G.pows = G.pows.filter(o => o.kind === 'town13' && !G.freed.has(o.id));
  if (cp === SHAFT) { G.p.y = FLOOR - S.base + S.up; }
  else G.p.y = min(FLOOR, groundAt(G.p.x));
  if (cp === FLIGHT) { G.p.x = FLIGHT + 60; }
  if (L13.loadRest) L13.loadRest(cp);
}
function before() {
  time();
  if (!G.intro) { climb(); swing(); }
  if (L13.beforeRest) L13.beforeRest();
}
function tick() {
  if (S.seen !== G.section) { S.seen = G.section; L13.tip(TIPS[G.section], 300); }
  if (S.tt > 0) S.tt--;
  if (G.section === 2) pits();
  // ledge items lie where the level puts them
  if (inShaft()) for (const l of ledges) if (l.l.item && !S.said.has(l) && l.y > 40 && l.y < 230) { S.said.add(l); G.items.push({ k: l.l.item, x: l.x + l.w / 2, y: l.y - 4, vx: 0, vy: 0, onGround: false, t: 0 }); }
  if (L13.tickRest) L13.tickRest();
  if (L13.music) L13.music();
}

POW_KINDS.town13 = {
  thanks: 'I CAN MOVE AGAIN!',
  box: o => ({ x: o.x - 11, y: o.y - 38, w: 22, h: 38 }),
  onFree(o) { sparks(o.x, o.y - 20, 12, '#7ae4ff'); say('Thank you!', 1.3, 1.1); },
  draw(o) {
    const s = M13.cast.town[o.id % 3]();
    if (o.state === 'tied') { M13.ice(s, o.x, o.y); M13.moteFrozen(o.x, o.y - 22, G.t); }
    else M8.px.blitF(s, o.x, o.y - (o.state === 'run' ? abs(round(sin(o.t * 0.4) * 2)) : 0), 1);
  }
};
POW_KINDS.friend13 = { thanks: 'A FRIEND IS FREE!', draw() {}, onFree() {} };

const A = 'alarmo13', Y = 'sandy13', M = 'minute13', N = 'penny13', K = 'cuckoo13';
const level = {
  mission: 'MISSION 13', title: 'MIDNIGHT CLOCK TOWER', end: END, heroStart: 90, freedLabel: 'FRIENDS FREED',
  briefFrom: 'THE TOWN CLOCK', briefNote: 'THE LAST MISSION', briefGuide: ['TOWER GUIDE', 'SHOOT A BELL: TIME STOPS', 'HOLD Z: GRAB A PENDULUM'],
  pauseHint: 'SHOOT BELLS TO STOP TIME. Z TO SWING. ENTER AT DOORS.',
  startText: 'MISSION 13 START!', startSay: 'Mission thirteen. Stop the clock!', music: 'tower13', bossMusic: 'count13', clearMusic: 'victory',
  terrain, plats, load, beforePlayerUpdate: before, update: tick,
  sections: ['THE SQUARE THAT STOPPED', 'THE GEAR SHAFT', 'CUCKOO ROW', 'THE HALL OF HOURS', "THE DRAGON'S CLIMB", 'BEFORE THE THIRTEENTH STROKE']
    .map((name, i) => ({ x: [0, SHAFT, ROW, HALL, FLIGHT, CLOCK][i], name: (i < 5 ? 'AREA ' + (i + 1) : 'FINAL') + ': ' + name })),
  spawns: [
    { t: A, x: 430 }, { t: N, x: 480 }, { t: Y, x: 880 }, { t: N, x: 1200 }, { t: M, x: 1400 }, { t: A, x: 1450 }, { t: Y, x: 1500 },
    { t: K, x: 2230, y: 150 }, { t: A, x: 2235 }, { t: N, x: 2275 }, { t: M, x: 2540 }, { t: K, x: 2610, y: 146 }, { t: Y, x: 2650 }, { t: K, x: 2880, y: 150 }, { t: A, x: 2920 }, { t: Y, x: 2970 },
    { t: N, x: 3020 }, { t: K, x: 3270, y: 150 }, { t: M, x: 3300 }, { t: N, x: 3345 },
    { t: Y, x: 3620 }, { t: N, x: 3680 }, { t: N, x: 3860 }, { t: M, x: 3960 }, { t: A, x: 4020 }, { t: A, x: 4180 }, { t: K, x: 4300, y: 150 }, { t: Y, x: 4350 }, { t: M, x: 4400 }
  ],
  pows: [{ x: 560, item: 'heart', kind: 'town13' }, { x: 1180, item: 'H', kind: 'town13' }, { x: 2580, item: 'S', kind: 'town13' },
    ...[0, 1, 2, 3].map(i => ({ x: HALL + 170 + i * 260, kind: 'friend13' }))],
  props: [
    { k: 'bell13', x: 350 }, { k: 'bell13', x: 820 }, { k: 'bell13', x: 1270 }, { k: 'bell13', x: 2170 }, { k: 'bell13', x: 2640 }, { k: 'bell13', x: 3760 }, { k: 'bell13', x: 4290 },
    { k: 'crate', x: 255, item: 'coin' }, { k: 'crate', x: 700, item: 'B' }, { k: 'crate', x: 1100, item: 'coin' }, { k: 'crate', x: 1490, item: 'heart' },
    { k: 'crate', x: 2100, item: 'H' }, { k: 'crate', x: 2470, item: 'heart' }, { k: 'crate', x: 2985, item: 'coin' }, { k: 'crate', x: 3340, item: 'heart' }, { k: 'crate', x: 3570, item: 'B' }, { k: 'crate', x: 4090, item: 'coin' }, { k: 'crate', x: 4480, item: 'heart' }
  ],
  locks: [
{ at: 400, waves: [{ t: A, side: 1, d: 20 }, { t: N, side: -1, d: 30 }, { t: N, side: 1, d: 70 }, { t: Y, side: -1, d: 100 }, { t: A, side: -1, d: 130 }, { t: Y, side: 1, d: 130 }] },
    { at: 900, waves: [{ t: N, side: 1, d: 20 }, { t: A, side: -1, d: 30 }, { t: M, side: 1, d: 80 }, { t: N, side: -1, d: 130 }, { t: Y, side: 1, d: 160 }, { t: Y, side: -1, d: 200 }, { t: M, side: -1, d: 250 }, { t: A, side: 1, d: 280 }] },
    { at: SHAFT, waves: [{ t: A, side: 1, d: Infinity }] },       // never sent: the climb itself opens this lock (climb())
  ],
  saveProgress: () => ({ friends: [...G.freed], base: S.keep.base }),
  restoreProgress(d) {
    if (d && Array.isArray(d.friends)) for (const i of d.friends) if (Number.isInteger(i) && i >= 0 && i < level.pows.length) G.freed.add(i);
    if (d && d.base === MID) S.keep.base = MID;
    load(G.cam.x);
  }
};
Object.assign(L13, { level, SHAFT, ROW, HALL, FLIGHT, CLOCK, END, FLOOR, TOP, MID, PITS, SWINGS, WHEELS, ledges, steps, bob, pit, inShaft, setPlats, scroll, plats });
LEVELS.push(level);
}
