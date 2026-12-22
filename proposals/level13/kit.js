'use strict';
// =====================================================================================================================
// MISSION 13 proposal: MIDNIGHT CLOCK TOWER. Mock frames painted by the real engine, NOT game content.
//   RR_GAME=$PWD node proposals/level13/render.mjs [scene ...]      then  node proposals/level13/sheet.mjs
// Borrows Mission 8's pixel kit (M8.px), the Count of Mission 6, the parade dragon of Mission 12 and the scenery of old
// missions; changes nothing in the game. Deterministic: noise tables, hsh() and G.t only.
// =====================================================================================================================
var M13P = {};
{
const { NONE, buf, put, rect, shape, oval, poly, line, capsule, tube, outline, form, mk, blit, blitF } = M8.px;
const { I, P, fbm, nz, mixI, glow, memo } = M8;
const TAU = Math.PI * 2, { sin, cos, floor, round, hypot, atan2, abs, min, max } = Math;
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
function ramp(cols, v, x, y, wd = 1) {
  const f = clamp(v, 0, 1) * (cols.length - 1), i = floor(f), k = (f - i - (0.5 - wd / 2)) / wd;
  return cols[min(cols.length - 1, i + (k > bay(x | 0, y | 0) ? 1 : 0))];
}
const MK = 0x010203;
function lit(b, cols, depth, paint, o) { paint(MK); form(b, MK, cols, Object.assign({ depth }, o || {})); }
function sprite(w, h, ox, oy, paint) { const b = buf(w, h, ox, oy); paint(b); outline(b); return mk(b, false); }
const layer = paint => { const b = buf(W, H, 0, 0); paint(b); return mk(b, false); };
const scr = s => ctx.drawImage(s.img, -s.ox, -s.oy);

const C = M13P.C = {
  SKY: P('#0a0c26', '#121540', '#1d1d58', '#33276e', '#54347c', '#7f4482'),
  STONE: P('#17142e', '#241f44', '#342d5c', '#483f76', '#625a94', '#8a84b8'),
  BRICK: P('#1a1230', '#2a1c42', '#3c2a56', '#51396a', '#6c5082'),
  GOLD: P('#4a2c0a', '#7c5010', '#b07c1a', '#dba62e', '#ffd95e', '#fff4b8'),
  BRASS: P('#2c1a12', '#4c3018', '#74501e', '#9c7228', '#c49a3e', '#ecca72'),
  DIM: P('#1e1634', '#2e2244', '#42304e', '#5a4454', '#765c58'),
  STEEL: P('#2a3050', '#46507a', '#6c7ba4', '#9cacc8', '#d0dcec', '#ffffff'),
  RED: P('#3e0c1e', '#6e1628', '#a42434', '#d8413e', '#f87c5e', '#ffc09c'),
  TEAL: P('#08303c', '#0e5260', '#178088', '#30b4ac', '#7ae4d0', '#d4fff0'),
  WOOD: P('#28140e', '#442414', '#663a1c', '#8c5628', '#b47c3c', '#dcaa60'),
  CREAM: P('#8c7048', '#c0a26c', '#e8d29c', '#fbeec8', '#fffdf0'),
  PURP: P('#1a0e38', '#301a5c', '#4c2c86', '#7046b0', '#9c74d8'),
  ICE: ['#7ae4ff', '#d4fbff']
};
const { SKY, STONE, BRICK, GOLD, BRASS, DIM, STEEL, RED, TEAL, WOOD, CREAM, PURP } = C;

// ---------------------------------------------------------------------------------------------------------- scenery
function sky(b, moon) {
  shape(b, 0, 0, W, H, () => true, (x, y) => ramp(SKY, y / 215 + (fbm(x / 60, y / 26, 3) - 0.5) * 0.25, x, y));
  for (let i = 0; i < 110; i++) { const y = nz(i, 5) * 150; put(b, nz(i, 4) * W, y, nz(i, 6) > 0.8 ? 0xffffff : 0x9aa0e0); }
  if (moon) { const [x, y, r] = moon; oval(b, x, y, r + 9, r + 9, (a, c) => bay(a | 0, c | 0) > 0.72 ? 0x6c62a8 : NONE); oval(b, x, y, r, r, (a, c) => fbm(a / 9, c / 9, 9) > 0.6 ? 0xd8dcc0 : 0xf4f4d8); }
}
function gear(b, cx, cy, R, n, cols, rot = 0, tooth = 5) {
  shape(b, cx - R - tooth, cy - R - tooth, cx + R + tooth, cy + R + tooth, (x, y) => {
    const d = hypot(x - cx, y - cy), a = atan2(y - cy, x - cx) + rot;
    return d <= R + (sin(a * n) > 0.05 ? tooth : 0) && d > R * 0.16 && !(d > R * 0.4 && d < R * 0.76 && sin(a * 5) > 0.1);
  }, (x, y) => {
    const d = hypot(x - cx, y - cy), k = 0.52 - ((x - cx) + (y - cy)) / (R * 3) + (d > R - 1 ? -0.1 : abs(d - R * 0.84) < 1 ? -0.22 : d < R * 0.4 && d > R * 0.34 ? 0.2 : 0);
    return ramp(cols, k, x, y, 0.6);
  });
  for (let i = 0; i < 5; i++) { const a = -rot + i * TAU / 5 - 0.3; oval(b, cx + cos(a) * R * 0.87, cy + sin(a) * R * 0.87, 1.5, 1.5, cols[cols.length - 1]); }
}
const ROMAN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
function face(b, cx, cy, R, o = {}) {                 // a clock face: gold rim, cream dial, marks, hands (o.h, o.m in turns)
  const rim = max(2, R * 0.1);
  oval(b, cx, cy, R + rim + 1, R + rim + 1, I(OUT));
  oval(b, cx, cy, R + rim, R + rim, (x, y) => ramp(GOLD, 0.55 - ((x - cx) + (y - cy)) / (R * 3), x, y, 0.5));
  oval(b, cx, cy, R, R, (x, y) => { const d = hypot(x - cx, y - cy) / R; return ramp(o.dark ? P('#2a1c4c', '#3c2a68', '#543c88', '#6c52a4') : CREAM, 0.95 - d * d * 0.55 - ((x - cx) + (y - cy)) / (R * 9), x, y); });
  for (let i = 0; i < 60; i++) { if (R < 30 && i % 5) continue; const a = i * TAU / 60, q = i % 5 ? 0.95 : 0.9, w = i % 5 ? 1 : max(1, round(R / 28)); rect(b, cx + sin(a) * R * q - w / 2, cy - cos(a) * R * q - w / 2, w, w, o.dark ? GOLD[4] : 0x3a2440); }
  if (o.h == null) return;
  const hand = (t, L, w, c) => { const a = t * TAU, x = cx + sin(a) * L, y = cy - cos(a) * L; line(b, cx - sin(a) * L * 0.18, cy + cos(a) * L * 0.18, x, y, c, w); };
  hand(o.h, R * 0.5, max(1, round(R / 12)), 0x2a1638); hand(o.m, R * 0.8, max(1, round(R / 18)), 0x2a1638); oval(b, cx, cy, max(1.5, R * 0.07), max(1.5, R * 0.07), GOLD[3]);
}
function bricks(b, x0, y0, x1, y1, cols, bw = 16, bh = 8, base = 0.42, f) {
  shape(b, x0, y0, x1, y1, f || (() => true), (x, y) => {
    const r = floor(y / bh), q = x + (r % 2) * bw / 2, u = ((q % bw) + bw) % bw;
    return u < 1 || y % bh < 1 ? cols[0] : ramp(cols, base + (nz(floor(q / bw), r) - 0.5) * 0.4 + (u < 2 || y % bh < 2 ? 0.14 : 0), x, y, 0.5);
  });
}
function house(b, x, gy, w, h, seed, lamp = true) {
  bricks(b, x, gy - h, x + w, gy, BRICK, 12, 6, 0.35);
  poly(b, [[x - 5, gy - h + 1], [x + w / 2, gy - h - w * 0.55], [x + w + 5, gy - h + 1]], (a, c) => ramp(P('#160e2c', '#28183f', '#3e2450', '#54305c'), 0.5 + (floor(c) % 4 === 0 ? -0.35 : 0) - (a - x - w / 2) / w * 0.5, a, c));
  for (let j = 0; j < floor(h / 24); j++) for (let i = 0; i < floor(w / 20); i++) {
    const wx = x + 7 + i * 20, wy = gy - h + 9 + j * 24, on = lamp && nz(i + seed * 7, j + seed) > 0.4;
    rect(b, wx - 1, wy - 1, 9, 13, 0x120a22); rect(b, wx, wy, 7, 11, on ? 0xffc04a : 0x241a40); if (on) { rect(b, wx, wy, 7, 3, 0xffe8a0); } rect(b, wx + 3, wy, 1, 11, 0x4a2a20); rect(b, wx, wy + 5, 7, 1, 0x4a2a20);
  }
}
function towerArt(b, cx, gy, w, top, R, o) {          // the clock tower from outside
  const x = cx - w / 2;
  bricks(b, x, top, x + w, gy, STONE, 14, 8, 0.4);
  shape(b, x, top, x + w, gy, (a) => a < x + 5 || a > x + w - 5, (a, c) => ramp(STONE, (a < cx ? 0.8 : 0.25) + (floor(c / 10) % 2 ? 0.08 : -0.06), a, c));
  for (const y of [top, top + R * 2 + 28]) { rect(b, x - 5, y, w + 10, 6, STONE[4]); rect(b, x - 5, y, w + 10, 1, STONE[5]); rect(b, x - 5, y + 5, w + 10, 2, STONE[0]); }
  poly(b, [[x - 7, top], [cx, top - w * 1.05], [x + w + 7, top]], (a, c) => ramp(PURP, 0.5 - (a - cx) / w * 0.8 + (floor(c) % 5 === 0 ? -0.3 : 0), a, c));
  line(b, cx, top - w * 1.05 - 14, cx, top - w * 1.05, GOLD[3], 2); oval(b, cx, top - w * 1.05 - 5, 3, 3, GOLD[4]);
  face(b, cx, top + R + 17, R, o);
}
function floorArt(b, y0, cols, tile) {
  shape(b, 0, y0, W, H, () => true, (x, y) => { const k = (y - y0) / (H - y0); return y < y0 + 2 ? cols[cols.length - 1] : ramp(cols, 0.62 - k * 0.45 + (((floor((x + (y - y0) * 0.6) / tile) + floor((y - y0) / 9)) & 1) ? 0.14 : -0.06), x, y, 0.6); });
}
function ice(s, x, y) {                               // a robot that time has stopped: the same picture, washed ice blue
  const c = s.iced || (s.iced = (() => { const k = M8.px.canvasOf(s.img.width, s.img.height), g = k.getContext('2d'); g.drawImage(s.img, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(122,214,255,0.55)'; g.fillRect(0, 0, k.width, k.height); return k; })());
  ctx.drawImage(c, x - s.ox, y - s.oy);
}
function moteFrozen(x, y, t) {                        // the sparkle round anything time has stopped
  for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + t * 0.01, r = 13 + 2 * sin(t * 0.05 + i); R(round(x + cos(a) * r), round(y + sin(a) * r * 0.8), 1, 1, C.ICE[i % 2]); }
}

// ------------------------------------------------------------------------------------------------------------- cast
// Every clock robot is painted facing LEFT, its origin between its feet. Round red eyes; yellow = about to attack.
function eye(b, x, y, warn, r = 2) { oval(b, x, y, r + 1, r + 1, 0x180c20); oval(b, x, y, r, r, warn ? 0xffe063 : 0xff4a3c); put(b, x - 1, y - 1, 0xffffff); }
const CAST = M13P.cast = {
  // ALARMO: an alarm clock on legs with two bells
  alarmo: warn => sprite(60, 60, 30, 52, b => {
    for (const s of [-1, 1]) { line(b, s * 6, -10, s * 9, -2, STEEL[2], 3); rect(b, s * 9 - 5, -3, 9, 3, STEEL[1]); }
    lit(b, RED, 7, m => oval(b, 0, -22, 15, 15, m)); oval(b, 0, -22, 11, 11, CREAM[3]); oval(b, -1, -23, 9, 9, CREAM[4]);
    eye(b, -5, -25, warn); eye(b, 3, -25, warn); line(b, -5, -17, 3, warn ? -18 : -17, 0x3a1630); if (warn) rect(b, -4, -18, 6, 3, 0x3a1630);
    for (const s of [-1, 1]) { lit(b, GOLD, 4, m => shape(b, s * 10 - 7, -47, s * 10 + 7, -36, (x, y) => ((x - s * 10) / 7) ** 2 + ((y + 36) / 9) ** 2 <= 1, m)); }
    rect(b, -1, -43, 2, 6, STEEL[2]); rect(b, warn ? -6 : -3, -45, 6, 3, STEEL[4]);
  }),
  // SANDY: an hourglass that flips over; when the sand has run down it fires
  sandy: warn => sprite(56, 64, 28, 56, b => {
    for (const s of [-1, 1]) rect(b, s * 7 - 2, -4, 5, 4, STEEL[1]);
    shape(b, -11, -45, 11, -9, (x, y) => abs(x) <= 2 + 8 * Math.pow(abs(y + 27) / 18, 0.7), (x, y) => (y > -15 - (8 - abs(x)) * 0.7 || (y < -29 && y > -36)) ? (bay(x | 0, y | 0) > 0.5 ? 0xffc860 : 0xe89c38) : ramp(TEAL, 0.72 - x / 30, x, y));
    line(b, 0, -27, 0, -13, 0xffd880); lit(b, BRASS, 3, m => { rect(b, -14, -50, 28, 6, m); rect(b, -14, -10, 28, 6, m); });
    for (const s of [-1, 1]) rect(b, s * 12 - 1, -45, 2, 36, BRASS[3]);
    eye(b, -5, -39, warn); eye(b, 3, -39, warn); capsule(b, -12, -27, -21, -25, 2, 2, STEEL[2]); rect(b, -26, -28, 7, 5, STEEL[3]);
  }),
  // SIR MINUTE: a fencer with a clock hand for a sword
  minute: warn => sprite(84, 70, 48, 60, b => {
    line(b, 4, -18, 9, -1, STEEL[1], 4); line(b, -2, -18, -8, -1, STEEL[2], 4); rect(b, -13, -3, 9, 3, STEEL[3]); rect(b, 5, -3, 9, 3, STEEL[1]);
    poly(b, [[4, -38], [19, -10], [5, -13]], PURP[2]); poly(b, [[4, -38], [13, -12], [5, -14]], PURP[3]);
    lit(b, STEEL, 5, m => poly(b, [[-7, -37], [7, -37], [5, -15], [-5, -15]], m)); oval(b, 0, -28, 4, 4, GOLD[4]); oval(b, 0, -28, 2.6, 2.6, CREAM[4]); line(b, 0, -28, 1, -30, 0x3a1630);
    lit(b, STEEL, 5, m => oval(b, -1, -45, 8, 8, m)); rect(b, -8, -47, 9, 4, 0x180c20); eye(b, -5, -45, warn, 1); poly(b, [[1, -53], [6, -61], [12, -58], [7, -51]], RED[3]);
    const a = warn ? [-8, -34, -20, -56] : [-8, -31, -40, -33];
    capsule(b, -5, -33, a[0] - 3, a[1], 2.5, 2.5, STEEL[2]); line(b, a[0], a[1], a[2], a[3], GOLD[4], 2); oval(b, a[0] + (a[2] - a[0]) * 0.55, a[1] + (a[3] - a[1]) * 0.55, 3, 3, GOLD[3]); oval(b, a[0], a[1], 3, 3, GOLD[2]);
  }),
  // PENNY: a pocket watch rolling on its rim, its chain whipping behind
  penny: warn => sprite(70, 50, 22, 40, b => {
    tube(b, [[8, -30], [20, -34], [30, -26], [42, -30]], 1.4, 1, GOLD[2]); for (let i = 0; i < 6; i++) oval(b, 14 + i * 5, -31 + sin(i * 1.4) * 3, 2, 1.6, GOLD[4]);
    rect(b, 2, -34, 6, 5, GOLD[3]); lit(b, GOLD, 5, m => oval(b, 0, -16, 15, 15, m)); oval(b, 0, -16, 10.5, 10.5, CREAM[4]);
    for (let i = 0; i < 12; i++) rect(b, sin(i * TAU / 12) * 9 - 0.5, -16 - cos(i * TAU / 12) * 9 - 0.5, 1, 1, 0x3a1630);
    eye(b, -4, -19, warn); eye(b, 4, -19, warn); line(b, -4, -11, 4, -11, 0x3a1630);
  }),
  // the CUCKOO CLOCK on the wall (origin: middle of its door); out: 0..1 the bird on its lattice arm
  cuckoo: open => sprite(70, 104, 35, 44, b => {
    lit(b, WOOD, 5, m => rect(b, -19, -14, 38, 38, m)); for (let y = -10; y < 24; y += 6) rect(b, -18, y, 36, 1, WOOD[1]);
    poly(b, [[-29, -10], [0, -38], [29, -10], [22, -8], [0, -28], [-22, -8]], (x, y) => ramp(RED, 0.6 - x / 60, x, y)); rect(b, -2, -42, 4, 5, GOLD[4]);
    rect(b, -8, -12, 16, 16, 0x120a1c); if (!open) { lit(b, WOOD, 3, m => rect(b, -7, -11, 14, 14, m)); rect(b, 0, -11, 1, 14, WOOD[0]); } else { rect(b, -13, -12, 5, 16, WOOD[4]); rect(b, 8, -12, 5, 16, WOOD[2]); }
    oval(b, 0, 14, 8, 8, GOLD[2]); oval(b, 0, 14, 6.5, 6.5, CREAM[4]); line(b, 0, 14, 0, 9, 0x3a1630); line(b, 0, 14, 3, 15, 0x3a1630);
    for (const [x, l] of [[-9, 20], [9, 30]]) { line(b, x, 24, x, 24 + l, GOLD[2]); oval(b, x, 28 + l, 2.6, 5, WOOD[3]); }
  }),
  bird: warn => sprite(34, 30, 17, 15, b => {
    lit(b, TEAL, 5, m => { oval(b, 2, 0, 9, 7, m); oval(b, -5, -4, 6, 6, m); poly(b, [[9, -2], [16, -6], [14, 3]], m); }); poly(b, [[-10, -5], [-16, -2], [-10, -1]], GOLD[4]); eye(b, -6, -5, warn); poly(b, [[0, -1], [9, -2], [6, 4], [1, 4]], TEAL[2]);
  }),
  bell: memo(() => sprite(40, 44, 20, 8, b => { rect(b, -1, -8, 3, 8, STEEL[2]); lit(b, GOLD, 6, m => poly(b, [[-5, 0], [5, 0], [9, 8], [10, 20], [15, 27], [-15, 27], [-10, 20], [-9, 8]], m)); rect(b, -14, 23, 28, 2, GOLD[1]); oval(b, 0, 30, 3.5, 3.5, GOLD[1]); })),
  pigeon: memo(() => sprite(26, 20, 13, 10, b => { lit(b, STEEL, 4, m => { oval(b, 1, 1, 7, 4, m); oval(b, -6, -3, 3.4, 3.4, m); poly(b, [[-2, 0], [3, -9], [6, 0]], m); poly(b, [[7, 0], [12, 1], [7, 4]], m); }); put(b, -7, -4, 0x201030); rect(b, -11, -3, 2, 1, GOLD[4]); })),
};
for (const k of ['alarmo', 'sandy', 'minute', 'penny', 'cuckoo', 'bird']) { const f = CAST[k], a = {}; CAST[k] = w => a[+!!w] || (a[+!!w] = f(!!w)); }
function arm(x0, y0, x1, y1) {                        // the cuckoo's lattice arm
  const n = 6; for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * i / n, c = x0 + (x1 - x0) * (i + 1) / n, y = y0 + (y1 - y0) * i / n, z = y0 + (y1 - y0) * (i + 1) / n; pl(a, y - 4, c, z + 4, '#d0dcec'); pl(a, y + 4, c, z - 4, '#9cacc8'); }
}
function pl(x0, y0, x1, y1, c, w = 1) { const n = max(abs(x1 - x0), abs(y1 - y0), 1); for (let i = 0; i <= n; i++) R(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n), w, w, c); }
function shots(list) { for (const [x, y] of list) { R(x - 5, y - 1, 9, 3, '#ffe066'); R(x - 1, y, 5, 1, '#ffffff'); } }
function shot(x, y) { glow(x, y, 12, '#ff6a3c', 0.5); ctx.fillStyle = '#ff6a3c'; circ(x, y, 4); ctx.fillStyle = '#ffe9a0'; circ(x, y, 2); }
function bossBar(name, k) { R(130, 35, 220, 16, 'rgba(10,8,28,0.75)'); text(name, 136, 38, '#ff9a7a', 1, 'left'); text(round(k * 100) + '%', 344, 38, '#ffffff', 1, 'right'); R(136, 47, 208, 2, '#3a1c30'); R(136, 47, round(208 * k), 2, '#ff8a3c'); }
const hint = s => { const w = s.length * 6 + 16; R(round(240 - w / 2), 249, w, 15, 'rgba(10,8,28,0.82)'); text(s, 240, 253, '#ffe066', 1, 'center'); };
function count(x, y, sc, f = -1, state = 'rest') { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ENEMY_TYPES.countClockfang.draw({ x: 0, y: 0, t: G.t, timer: 20, state, facing: f, hp: 80, max: 86, hitT: 0, turn: 0, attack: 'fan' }); ctx.restore(); }

// ----------------------------------------------------------------------------------------------------------- scenes
const S = M13P.scenes = {};
// 1: THE SQUARE THAT STOPPED
S.square = {
  name: 'AREA 1: THE SQUARE THAT STOPPED', hero: 0, x: 120, y: 226, muzzle: 3, score: 1850, hint: 'SHOOT THE BELL! TIME STOPS FOR THE ROBOTS',
  build: memo(() => ({ bg: layer(b => {
    sky(b, [70, 88, 21]);
    for (let i = 0; i < 9; i++) house(b, -20 + i * 58, 206, 34 + nz(i, 31) * 16, 34 + nz(i, 32) * 38, i, nz(i, 33) > 0.2);
    towerArt(b, 356, 226, 88, 84, 33, { h: 0.985, m: 0.93 });
    shape(b, 338, 186, 374, 226, (x, y) => y > 202 || (x - 356) ** 2 + (y - 202) ** 2 < 17 * 17, (x, y) => ramp(P('#100820', '#ff9c3a', '#ffd880'), 0.2 + (y - 186) / 60, x, y));
    house(b, -14, 226, 62, 74, 21); house(b, 424, 226, 70, 92, 24);
    floorArt(b, 226, P('#1c1838', '#2c264e', '#3e3666', '#544a80', '#7a72aa'), 22);
    // the fountain, its water stopped in the air
    lit(b, STONE, 5, m => { rect(b, 196, 214, 74, 12, m); rect(b, 228, 186, 10, 30, m); oval(b, 233, 188, 20, 5, m); });
    rect(b, 192, 211, 82, 4, STONE[5]);
  }) })),
  draw(s) {
    scr(s.bg); const t = G.t; glow(356, 134, 58, '#ffe9a0', 0.34); glow(356, 214, 26, '#ffb040', 0.4);
    for (const d of [-1, 1]) for (let j = 0; j < 3; j++) for (let i = 0; i < 15; i++) { const u = i / 14, x = 233 + d * u * (12 + j * 9), y = 184 - sin(u * 2.5) * (26 - j * 4) + u * u * 34; R(round(x), round(y), 2, 2, i % 3 ? '#7ae4ff' : '#ffffff'); }
    for (const [x, y, f] of [[176, 120, 1], [205, 98, -1], [282, 128, 1]]) { blitF(CAST.pigeon(), x, y, f); moteFrozen(x, y, t); }
    for (let i = 0; i < 16; i++) R(round(hsh(i + 40) * 480), round(70 + hsh(i + 60) * 140), 2, 1, i % 2 ? '#c8763a' : '#e8a24a');
    // the bell on its post, just hit
    R(158, 146, 3, 80, '#46507a'); R(142, 144, 20, 3, '#6c7ba4'); 
    blit(CAST.bell(), 146, 152); for (const r of [24, 36, 48]) { ctx.strokeStyle = 'rgba(122,228,255,' + (0.95 - r / 70) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(146, 166, r, 0, TAU); ctx.stroke(); }
    for (const [k, x] of [['alarmo', 300], ['penny', 412]]) { blit(CAST[k](0), x, 226); ice(CAST[k](0), x, 226); moteFrozen(x, 204, t); }
    shot(262, 200); moteFrozen(262, 200, t);
  }
};
// 2: THE GEAR SHAFT, the first climb straight up
S.gears = {
  name: 'AREA 2: THE GEAR SHAFT', hero: 1, x: 196, y: 150, aim: 'up', muzzle: 3, score: 7400, hint: 'RIDE THE GEARS UP! WATCH THE FALLING WEIGHTS',
  build: memo(() => ({ bg: layer(b => {
    bricks(b, 0, 0, W, H, STONE, 20, 10, 0.24);
    shape(b, 0, 0, W, H, () => true, (x, y) => { const e = min(x, W - x); return e < 26 ? ramp(STONE, 0.3 + (e / 26) * 0.5 + (floor(y / 14) % 2 ? 0.06 : -0.06), x, y) : NONE; });
    for (const [x, y, r, n, o] of [[110, 60, 40, 14, 0.1], [330, 46, 52, 18, 0.4], [420, 170, 46, 16, 0.2], [70, 196, 50, 16, 0.6], [262, 226, 44, 15, 0]]) gear(b, x, y, r, n, DIM, o);
    // tall windows with the night outside
    for (const wx of [226, 268]) shape(b, wx, 74, wx + 24, 136, (x, y) => y > 86 || (x - wx - 12) ** 2 + (y - 86) ** 2 < 144, (x, y) => abs(x - wx - 12) < 1 || abs(y - 106) < 1 ? 0x120a22 : ramp(SKY, y / 170 + 0.15, x, y));
  }), g1: sprite(190, 190, 95, 95, b => gear(b, 0, 0, 62, 16, BRASS, 0.1, 8)), g2: sprite(150, 150, 75, 75, b => gear(b, 0, 0, 44, 12, GOLD, 0.35, 8)), g3: sprite(130, 130, 65, 65, b => gear(b, 0, 0, 36, 10, BRASS, 0.2, 7)),
    wt: sprite(40, 60, 20, 52, b => { lit(b, STEEL, 5, m => poly(b, [[-9, -34], [9, -34], [14, 0], [-14, 0]], m)); rect(b, -11, -10, 22, 3, RED[3]); rect(b, -2, -42, 4, 8, STEEL[2]); }) })),
  draw(s) {
    scr(s.bg); const t = G.t, spin = (g, x, y, a) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.drawImage(g.img, -g.ox, -g.oy); ctx.restore(); };
    spin(s.g1, 196, 221, 0); spin(s.g2, 316, 158, 0); spin(s.g3, 398, 88, 0); spin(s.g3, 66, 118, 0);
    for (const [x, y, w] of [[26, 176, 54], [386, 214, 70], [232, 66, 56]]) { RO(x, y, w, 7, '#9c7228'); R(x, y, w, 2, '#ecca72'); for (let i = 5; i < w; i += 12) R(x + i, y + 4, 2, 2, '#4c3018'); }
    // a weight coming down on its chain, its shadow and warning below
    for (let y = 0; y < 52; y += 5) R(128 - (y % 2), y, 3, 3, '#6c7ba4'); blit(s.wt, 128, 96); M8.bang(128, 116, 0); for (let i = 0; i < 9; i++) R(112 + i * 4, 144, 2, 1, '#ff6a4a');
    blit(CAST.sandy(1), 420, 214); M8.bang(420, 156, 0); shot(366, 188); blit(CAST.penny(0), 60, 176); blit(CAST.alarmo(0), 318, 107);
    // up!
    for (let i = 0; i < 3; i++) { const y = 92 - i * 9 - (t % 20) / 5; for (let j = 0; j < 5; j++) { R(196 - j, round(y) + j, 2, 2, '#8be0a8'); R(196 + j, round(y) + j, 2, 2, '#8be0a8'); } }
    
  }
};
// 3: CUCKOO ROW
S.cuckoo = {
  name: 'AREA 3: CUCKOO ROW', hero: 0, x: 240, y: 204, air: true, swing: true, score: 13250, hint: 'HOLD Z TO SWING ON THE PENDULUM',
  build: memo(() => ({ bg: layer(b => {
    shape(b, 0, 0, W, 226, () => true, (x, y) => { const d = x % 40, m = ((floor(x / 20) + floor(y / 20)) & 1) && hypot(x % 20 - 10, y % 20 - 10) < 2.4; return y > 176 ? (d < 2 ? WOOD[0] : ramp(WOOD, 0.36 + (y < 180 ? 0.4 : 0) + (d < 4 ? 0.12 : 0) + (fbm(x / 3, y / 30, 4) - 0.5) * 0.3, x, y)) : m ? 0x7c4a86 : ramp(P('#22123c', '#341c50', '#472862'), 0.55 - y / 500 + (d < 20 ? 0.12 : 0), x, y); });
    floorArt(b, 226, WOOD.slice(0, 5), 34); rect(b, 0, 226, W, 2, WOOD[5]);
    // small clocks between the big ones, a grandfather clock at the right
    for (const [x, y, r] of [[34, 74, 13], [166, 78, 10], [322, 74, 12], [330, 128, 9], [30, 142, 9]]) face(b, x, y, r, { h: 0.98, m: 0.9 });
    lit(b, WOOD, 6, m => { rect(b, 420, 84, 46, 142, m); poly(b, [[414, 86], [443, 62], [472, 86]], m); }); rect(b, 428, 136, 30, 78, 0x180c18); face(b, 443, 108, 16, { h: 0.98, m: 0.9 });
    // a pit of cogs under the pendulum
    rect(b, 168, 226, 150, 44, 0x0c0818); for (const [x, r] of [[190, 20], [236, 24], [286, 21]]) gear(b, x, 262, r, 10, DIM, x);
  }) })),
  draw(s) {
    scr(s.bg); const t = G.t;
    pl(443, 138, 449, 188, '#b07c1a', 2); ctx.fillStyle = '#dba62e'; circ(450, 192, 7); ctx.fillStyle = '#ffd95e'; circ(448, 190, 4);
    // the cuckoo clocks: one shut, one with the bird out on its arm, one about to pop
    arm(96, 112, 158, 148); blit(CAST.cuckoo(1), 90, 108); blitF(CAST.bird(0), 164, 150, -1);
    blit(CAST.cuckoo(0), 372, 92); M8.bang(372, 40, 0); 
    // the great pendulum the hero hangs from
    pl(268, 0, 244, 128, '#7c5010', 5); pl(269, 0, 245, 128, '#ffd95e', 2); ctx.fillStyle = '#1a1826'; circ(240, 142, 21); ctx.fillStyle = '#b07c1a'; circ(240, 142, 20); ctx.fillStyle = '#ffd95e'; circ(236, 138, 14); ctx.fillStyle = '#fff4b8'; circ(232, 134, 5);
    for (const [w, c] of [[4, '#151226'], [2, '#ffdb51']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(240, 162); ctx.lineTo(235, 184); ctx.stroke(); }   // the strap, as on Mission 12's lanterns
    for (let i = 0; i < 14; i++) { const a = 1.9 - i * 0.055; R(round(268 + cos(a + 0.2) * 178), round(sin(a + 0.2) * 178), 2, 2, 'rgba(255,233,160,' + (0.7 - i * 0.05) + ')'); }
    blit(CAST.minute(1), 372, 226); blit(CAST.alarmo(0), 60, 226);
  }
};
// 4: THE HALL OF HOURS: doors into old missions
S.hours = {
  name: 'AREA 4: THE HALL OF HOURS', hero: 1, x: 214, y: 226, muzzle: 3, score: 21900, hint: 'FREE A FRIEND FROM EACH DOOR',
  build: memo(() => {
    const pics = [1, 4, 8, 12].map(m => { const c = M8.px.canvasOf(W, H), g = c.getContext('2d'), L = LEVELS[m - 1], keep = G.t; G.t = 20; try { if (m === 12) L12.cast.sky(2); else if (L.menuBG) L.menuBG(); else { L.drawBG(300); ctx.save(); ctx.translate(-300, 0); L.drawBehind(300); L.drawGround(300); ctx.restore(); } } finally { G.t = keep; } g.drawImage(ctx.canvas, 0, 0, ctx.canvas.width, ctx.canvas.height, 0, 0, W, H); return c; });
    return { pics, bg: layer(b => {
      bricks(b, 0, 0, W, 226, BRICK, 24, 12, 0.36); floorArt(b, 226, P('#1a1030', '#301a4a', '#4a2a62', '#6c4480', '#a07cb4'), 30);
      for (let i = 0; i < 5; i++) { const x = 6 + i * 117; lit(b, STONE, 6, m => rect(b, x - 7, 40, 14, 186, m)); rect(b, x - 11, 36, 22, 7, STONE[5]); rect(b, x - 11, 219, 22, 7, STONE[4]); }
      rect(b, 0, 28, W, 8, STONE[4]); rect(b, 0, 28, W, 1, STONE[5]);
      for (let i = 0; i < 4; i++) { const cx = 64.5 + i * 117; shape(b, cx - 42, 72, cx + 42, 226, (x, y) => y > 114 || (x - cx) ** 2 + (y - 114) ** 2 < 42 * 42, (x, y) => ramp(GOLD, 0.55 - (x - cx) / 110 - (y - 114) / 420, x, y)); face(b, cx, 67, 9, { h: [1, 4, 8, 12][i] / 12, m: 0 }); }
    }) };
  }),
  draw(s) {
    scr(s.bg);
    s.pics.forEach((c, i) => { const cx = 64.5 + i * 117; ctx.save(); ctx.beginPath(); ctx.arc(cx, 114, 37, Math.PI, 0); ctx.lineTo(cx + 37, 226); ctx.lineTo(cx - 37, 226); ctx.closePath(); ctx.clip(); ctx.drawImage(c, [170, 180, 150, 180][i], 60, 111, 200, cx - 37, 77, 74, 149); ctx.restore(); glow(cx, 150, 50, ['#9ee06a', '#5ce0ff', '#ffc070', '#c890ff'][i], 0.16); });
    // the friends: a freed diver's fish, Wick and the dino baby come through; the door guards fight
    L12.cast.wick(412, 152); M8.bubble(412, 132, 'HELLO!');
    const T = PROP_TYPES.tops; if (T) { ctx.save(); try { T.draw({ k: 'tops', x: 306, y: 226, t: G.t, facing: 1, s: 0, hop: 0 }); } catch (e) { M13P.err = String(e); } ctx.restore(); }
    blit(CAST.minute(0), 392, 226); blit(CAST.sandy(1), 98, 226); M8.bang(98, 168, 0);
    shots([[262, 206], [300, 206]].slice(0, 1));
  }
};
// 5: THE DRAGON'S CLIMB round the outside of the tower
S.dragon = {
  name: "AREA 5: THE DRAGON'S CLIMB", hero: 0, x: 172, y: 141, muzzle: 3, score: 32600, hint: 'FLY ROUND THE TOWER! SMASH THE FOUR CHAINS',
  build: memo(() => ({ bg: layer(b => {
    sky(b, [404, 78, 30]);
    for (let i = 0; i < 14; i++) house(b, -10 + i * 38, 276, 24 + nz(i, 41) * 10, 24 + nz(i, 42) * 30, i + 50);
    for (let i = 0; i < 60; i++) { const x = nz(i, 71) * W, y = 214 + nz(i, 72) * 14, r = 10 + nz(i, 73) * 12; oval(b, x, y, r * 1.8, r * 0.6, (a, c) => ramp(P('#3a3078', '#54448e', '#7a62a4'), 0.7 - (c - y) / r, a, c)); }
    bricks(b, 262, 0, 366, H, STONE, 14, 8, 0.44); shape(b, 262, 0, 366, H, x => x < 270 || x > 358, (x, y) => ramp(STONE, (x < 300 ? 0.85 : 0.2) + (floor(y / 12) % 2 ? 0.08 : -0.06), x, y));
    face(b, 314, 118, 40, { h: 0.99, m: 0.96 }); for (const y of [58, 172]) { rect(b, 256, y, 116, 7, STONE[4]); rect(b, 256, y, 116, 1, STONE[5]); rect(b, 256, y + 7, 116, 2, STONE[0]); }
  }) })),
  draw(s) {
    scr(s.bg); const t = G.t; glow(314, 118, 66, '#ffe9a0', 0.3);
    for (const [x0, y0, x1, y1] of [[272, 66, 236, 30], [356, 66, 400, 34], [356, 172, 420, 212], [272, 172, 226, 214]]) for (let i = 0; i < 12; i++) { const u = i / 11, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + sin(u * 3.1) * 6; RO(round(x) - 2, round(y) - 1, 5, 3, i % 2 ? '#dba62e' : '#9c7228'); }
    // the dragon flies right (painted facing left)
    ctx.save(); ctx.translate(382, 0); ctx.scale(-1, 1); L12.cast.dragon(188, 158, t); ctx.restore();
    for (const [x, y, w] of [[410, 128, 0], [440, 176, 1], [392, 200, 0]]) { ENEMY_TYPES.caveRobotBat.draw({ x, y, facing: -1, t: t + x, state: 'roam' }); if (w) M8.bang(x, y - 26, 0); }
    shot(386, 146); shots([[204, 121]]);
    for (let i = 0; i < 12; i++) R(round(hsh(i + 90) * 480), round(40 + hsh(i + 120) * 190), 16, 1, 'rgba(220,225,255,0.35)');
  }
};
// 6: THE FINAL FIGHT on the great clock face
S.boss = {
  name: 'FINAL: BEFORE THE THIRTEENTH STROKE', noBanner: true, hero: 1, x: 126, y: 183, muzzle: 3, aim: 'fwd', score: 48800, hint: 'JUMP ON THE HANDS! STOP THEM BEFORE THIRTEEN',
  build: memo(() => ({ bg: layer(b => {
    bricks(b, 0, 0, W, H, BRICK, 22, 11, 0.2); for (const [x, y, r, n, o] of [[18, 70, 40, 14, 0], [464, 60, 44, 15, 0.3], [470, 200, 34, 12, 0.1], [12, 190, 36, 12, 0.5]]) gear(b, x, y, r, n, DIM, o);
    face(b, 240, 138, 124, { dark: true });
    for (const r of [84, 82, 40]) for (let i = 0; i < 720; i++) put(b, 240 + sin(i * TAU / 720) * r, 138 - cos(i * TAU / 720) * r, r === 82 ? GOLD[1] : GOLD[2]);
    rect(b, 0, 238, W, 32, STONE[1]); shape(b, 0, 238, W, H, () => true, (x, y) => ramp(STONE, 0.7 - (y - 238) / 40 + (floor(x / 24) % 2 ? 0.08 : -0.04), x, y)); rect(b, 0, 238, W, 2, STONE[5]);
  }) })),
  draw(s) {
    scr(s.bg); const t = G.t;
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; if (i === 0) continue; text(ROMAN[i], round(240 + sin(a) * 101), round(138 - cos(a) * 101) - 3, '#ffd95e', 1, 'center'); }
    text('XIII', 240, 58, '#ff6a4a', 2, 'center'); glow(240, 64, 30, '#ff5a3c', 0.4);
    // the hands are the platforms
    const hand = (x0, y0, x1, y1, w) => { pl(x0, y0, x1, y1, '#1a1826', w + 4); pl(x0 + 1, y0 + 1, x1 + 1, y1 + 1, '#b07c1a', w + 2); pl(x0 + 1, y0 + 1, x1 + 1, y1 + 1, '#ffd95e', 2); };
    hand(240, 184, 78, 184, 5); for (let i = 0; i < 10; i++) R(72 - i, 180 + i, 6 + i, 1 + (i < 9 ? 1 : 0), '#ffd95e'); 
    hand(240, 184, 206, 92, 6);
    ctx.fillStyle = '#1a1826'; circ(240, 186, 13); ctx.fillStyle = '#dba62e'; circ(240, 186, 11); ctx.fillStyle = '#fff4b8'; circ(237, 183, 4);
    glow(322, 150, 80, '#ff5a6a', 0.2); count(336, 230, 1.3);
    ctx.save(); ctx.translate(240, 186); ctx.rotate(Math.PI / 2); COUNT.key(0, 0, 0.8, COUNT.all()); ctx.restore();
    // his cog discs with their dotted paths
    for (const [x, y] of [[238, 142], [204, 156]]) { for (let i = 1; i < 9; i++) R(x - i * 8, round(y + i * 3.2), 2, 2, '#ff9a7a'); ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.1); for (let i = 0; i < 6; i++) { ctx.rotate(TAU / 6); R(-2, -9, 4, 5, '#ff8a3c'); } ctx.fillStyle = '#d8413e'; circ(0, 0, 6); ctx.fillStyle = '#ffe9a0'; circ(0, 0, 2.5); ctx.restore(); }
    shots([[170, 163]]); blit(CAST.alarmo(1), 430, 238); M8.bang(430, 182, 0);
    bossBar('COUNT CLOCKFANG', 0.38);
  }
};
// the cast
S.cast = {
  name: '', noBanner: true, hide: true, hero: 0, x: 40, y: 226, score: 0,
  build: memo(() => ({ bg: layer(b => { shape(b, 0, 0, W, H, () => true, (x, y) => ramp(SKY, 0.05 + y / 420, x, y)); floorArt(b, 216, P('#1c1838', '#2c264e', '#3e3666', '#544a80', '#7a72aa'), 26); }) })),
  draw(s) {
    scr(s.bg); text('THE CLOCK ROBOTS', 12, 46, '#ffe066', 2, 'left'); text('YELLOW EYES AND A RED ! MEAN: WATCH OUT!', 12, 68, '#ffffff', 1, 'left');
    [['alarmo', 'ALARMO', 40, '#f87c5e'], ['sandy', 'SANDY', 108, '#7ae4d0'], ['minute', 'SIR MINUTE', 188, '#d0dcec'], ['penny', 'PENNY', 252, '#ffd95e']].forEach(([k, n, x, c], i) => { blit(CAST[k](i === 1), x, 216); if (i === 1) M8.bang(x, 154, 0); text(n, x - (k === 'minute' ? 6 : 0), 226, c, 1, 'center'); });
    arm(154, 118, 212, 124); blit(CAST.cuckoo(1), 148, 116); blitF(CAST.bird(1), 220, 126, -1); text('CUCKOO', 214, 140, '#7ae4d0', 1, 'center');
    count(396, 214, 1.4); text('COUNT CLOCKFANG', 396, 226, '#ff9a7a', 1, 'center'); COUNT.key(28, 118, 0.7, COUNT.all()); text('GOLDEN KEY', 42, 134, '#ffd95e', 1, 'center');
  }
};

M13P.stage = key => {
  const s = S[key];
  LEVELS.push({
    mission: 'MISSION 13', title: 'MIDNIGHT CLOCK TOWER', end: 6400, heroStart: 120, freedLabel: 'FRIENDS', sections: [{ x: 0, name: s.name }],
    terrain: null, plats: [], spawns: [], pows: [], props: [], locks: [], music: 'main', bossMusic: 'boss', load() { G.big = null; },
    update() {
      Object.assign(G.p, { x: s.x, y: s.y, vx: 0, vy: 0, onGround: !s.air, onPlat: null, facing: 1, aim: s.aim || 'fwd', crouch: false, knife: 0, muzzle: s.muzzle || 0, weapon: 'hmg', ammo: 96, bombs: 10, hearts: 3, inv: 0, dead: 0, kb: 0, ride: null, hidden: !!s.hide });
      G.cam.x = 0; G.lives = 3; G.score = s.score; G.big = null; G.banner = s.name && !s.noBanner ? { s: s.name, t: 100 } : null;
      G.pb = []; G.eb = []; G.items = []; G.grenades = []; G.rings = []; G.shake = 0; G.texts = []; G.parts = [];
    },
    drawBG() { s.draw(s.build()); }, drawBehind() {}, drawGround() {}, drawFront() { if (s.hint) hint(s.hint); }, drawOverlay() {}
  });
};
}
