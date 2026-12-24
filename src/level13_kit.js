'use strict';
// =====================================================================================================================
// Mission 13 (MIDNIGHT CLOCK TOWER) kit: the palettes, the scenery painters and the clock robots' pictures, all painted
// with Mission 8's pixel kit (M8.px) and baked once, when first needed. The look comes from proposals/level13/.
// Exports (global M13): C (palettes), cast (sprites; every robot faces LEFT, origin between its feet; pass true for the
// yellow "about to attack" eyes), and the painters listed at the end. Nothing here changes the game's state.
// =====================================================================================================================
var M13 = {};
{
const Math = globalThis.Math;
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

const C = M13.C = {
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
const CAST = M13.cast = {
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
function shot(x, y) { glow(x, y, 12, '#ff6a3c', 0.5); ctx.fillStyle = '#ff6a3c'; circ(x, y, 4); ctx.fillStyle = '#ffe9a0'; circ(x, y, 2); }

// ---- people of the town (stopped in time until a hero wakes them up); k: 0 baker, 1 lamplighter, 2 flower seller
const TOWN = [['#f4ecd8', '#c8b89a', '#f8f8f0'], ['#3c5a8c', '#24385c', '#2a2440'], ['#c8508c', '#84305c', '#e8c040']];
CAST.town = [0, 1, 2].map(k => memo(() => sprite(34, 50, 17, 42, b => {
  const [coat, dark, hat] = TOWN[k].map(I), skin = 0xf0bc90;
  rect(b, -5, -6, 4, 6, 0x3a2a30); rect(b, 1, -6, 4, 6, 0x2a1e26);
  poly(b, [[-6, -22], [6, -22], [8, -5], [-8, -5]], coat); poly(b, [[2, -22], [6, -22], [8, -5], [3, -5]], dark);
  line(b, -6, -20, -10, -12, coat, 3); line(b, 6, -20, 10, -13, dark, 3); oval(b, -10, -10, 1.8, 1.8, skin); oval(b, 10, -11, 1.8, 1.8, skin);
  oval(b, 0, -28, 5.5, 6, skin); rect(b, -4, -29, 2, 2, 0x2a1826); rect(b, 1, -29, 2, 2, 0x2a1826); rect(b, -2, -25, 4, 1, 0xa04a40);
  if (k === 0) { oval(b, 0, -36, 6, 4, hat); rect(b, -5, -35, 10, 3, hat); rect(b, -4, -18, 7, 11, 0xffffff); }
  if (k === 1) { rect(b, -7, -34, 14, 2, hat); rect(b, -4, -41, 9, 8, hat); rect(b, -4, -36, 9, 1, 0xd0a040); line(b, 11, -36, 11, -2, 0x7a5a34, 1); oval(b, 11, -38, 2.5, 3, 0xffe080); }
  if (k === 2) { oval(b, 0, -32, 6.5, 4, 0x6a3420); rect(b, -8, -33, 16, 2, hat); rect(b, -4, -37, 8, 4, hat); for (const [x, c] of [[-13, 0xff6a6a], [-10, 0xffe066], [-7, 0xc080ff]]) oval(b, x, -14, 2, 2, c); }
})));

// a ring of soft light on a flat glow: used by bells, clock faces and lamps
Object.assign(M13, { ramp, lit, sprite, layer, sky, gear, face, bricks, house, towerArt, floorArt, moteFrozen, ice, pl, arm, shot, ROMAN });
}
