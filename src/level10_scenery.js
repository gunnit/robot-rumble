'use strict';
var L10 = L10 || {};
// =====================================================================================================================
// Mission 10 (WINTER TOY WORKS): the picture. Three places follow each other along the level:
//   outdoors (x < L10.ROOM_X): a night sky, far mountains, the valley with the Toy Works, pines, the village, snow
//   the playroom (ROOM_X .. HALL_X): everything giant, because the hero is toy-sized: wallpaper, a window, shelves,
//     a teddy bear, a wooden floor, the toy rail
//   the Music Box Hall (from HALL_X): brick, big clockwork gears, tall windows, the belt of stolen presents
// Everything is painted once into canvases, a piece at a time (L10.bakeSome), long before it shows. Wide layers are
// strips of 240 px pieces. Per frame only blits, a few rects and the snow.
//   L10.drawBG / drawBehind / drawGround / drawPlat / drawFront / drawOverlay (cx), L10.card(x, y, w, h), L10.menuBG()
//   L10.bakeSome(ms), L10.sceneWarm()
// No Math.random: noise tables, hsh and G.t only.
// =====================================================================================================================
{
const Math = globalThis.Math;
const { NONE, buf, put, rect, shape, oval, poly, line, capsule, bake, blit } = M8.px;
const I = M8.I, P = M8.P, fbm = M8.fbm, nz = M8.nz, mixI = M8.mixI, glow = M8.glow, OUTI = M8.OUTI;
const { PAL, ramp, lit, sprite, layer, bay, SNB } = M10;
const SN = PAL.SNOW, FLOOR = GROUND;
const S0 = L10.S0, S1 = L10.S1, ROOM_X = L10.ROOM_X, HALL_X = L10.HALL_X, ARCH_X = L10.ARCH_X, RAIL0 = L10.RAIL0, RAIL1 = L10.RAIL1;

// ---------------------------------------------------------------------------------------------------------------------
// The warm queue: every picture is a job; a job runs when the picture is first needed, or earlier from the queue
// ---------------------------------------------------------------------------------------------------------------------
const QUEUE = [];
function job(f) { let v, done = false; const g = () => { if (!done) { done = true; v = f(); } return v; }; QUEUE.push(g); return g; }
let qi = 0;
L10.bakeSome = function (ms) {
  const t0 = performance.now();
  while (qi < QUEUE.length) { QUEUE[qi++](); if (performance.now() - t0 >= ms) break; }
};
L10.sceneWarm = function () {};
// a wide layer in pieces of CW px: paint(b, x0, x1) paints layer columns x0..x1 (layer coordinates)
const CW = 240;
function strip(w, h, paint) {
  const n = Math.ceil(w / CW), jobs = [];
  for (let i = 0; i < n; i++) jobs.push(job(() => { const b = buf(CW, h, -i * CW, 0); paint(b, i * CW, (i + 1) * CW); return bake(b); }));
  return { w, h, draw(off, y) { for (let i = Math.max(0, Math.floor(off / CW)); i < n && i * CW < off + W; i++) ctx.drawImage(jobs[i](), Math.round(i * CW - off), Math.round(y)); } };
}

// ---------------------------------------------------------------------------------------------------------------------
// Painters (into pixel buffers)
// ---------------------------------------------------------------------------------------------------------------------
function moon(b, cx, cy, r) {
  shape(b, cx - r, cy - r, cx + r, cy + r, (x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r, (x, y) => fbm(x / 6, y / 6, 31) > 0.62 ? 0xd4dcf0 : (x - cx) + (y - cy) > r * 0.9 ? 0xdfe6f6 : 0xfbfdff);
}
function pine(b, x, base, h, w, dark = 0) {
  const tiers = Math.max(3, Math.round(h / 10));
  rect(b, x - 1, base - 5, 3, 5, PAL.WOOD[dark ? 0 : 1]);
  for (let i = 0; i < tiers; i++) {
    const ty = base - 3 - h + i * (h / tiers) * 0.86, th = (h / tiers) * 1.7, tw = w * (0.3 + 0.7 * (i + 1) / tiers);
    shape(b, x - tw / 2, ty, x + tw / 2, ty + th, (px, py) => Math.abs(px - x) <= (py - ty) / th * tw / 2 + (nz(px | 0, i) > 0.6 ? 1 : 0), (px, py) => {
      const v = (py - ty) / th, e = Math.abs(px - x) / ((py - ty) / th * tw / 2 + 0.01);
      if (v < 0.5 + 0.25 * nz((px / 2) | 0, i + 7) - (px > x ? 0.18 : 0) && !dark) return px < x + 1 ? (v < 0.2 ? SN[5] : SN[4]) : SN[2];
      if (dark) return v < 0.35 && px < x ? SN[dark > 1 ? 0 : 1] : PAL.PINE[dark > 1 ? 0 : 1];
      return ramp(PAL.PINE, (px < x ? 0.75 : 0.35) - v * 0.2 + (e > 0.85 ? -0.1 : 0), px, py);
    });
  }
}
// the Toy Works far away: lit windows, sawtooth roofs, chimneys, the clock, a giant wind-up key on the roof
function factory(b, x, base, s = 1) {
  const D = PAL.NIGHT[1], M = PAL.NIGHT[3], R = (px, py, w, h, c) => rect(b, x + px * s, base - py * s - h * s, w * s, h * s, c);
  R(-30, 0, 60, 26, M); R(-30, 0, 20, 26, D); R(-44, 0, 16, 16, D); R(30, 0, 18, 20, M);
  for (let i = 0; i < 4; i++) poly(b, [[x + (-30 + i * 15) * s, base - 26 * s], [x + (-30 + i * 15) * s, base - 36 * s], [x + (-15 + i * 15) * s, base - 26 * s]], i % 2 ? M : D);
  for (let i = 0; i < 4; i++) line(b, x + (-30 + i * 15) * s, base - 36 * s, x + (-16 + i * 15) * s, base - 27 * s, SN[3], Math.max(1, s));
  R(34, 20, 5, 22, D); R(42, 20, 4, 14, D); R(33, 42, 7, 2, SN[3]); R(41, 34, 6, 2, SN[3]); R(-44, 16, 16, 2, SN[3]); R(30, 20, 18, 1, SN[2]);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 7; i++) if ((i + j * 3) % 4 !== 1) R(-26 + i * 8, 5 + j * 10, 3, 4, I(PAL.WARM));
  for (let i = 0; i < 2; i++) R(-40 + i * 7, 6, 3, 4, I(PAL.WARM));
  const cx = x + 2 * s, cy = base - 44 * s, r = 7 * s;
  R(-6, 26, 16, 22, M); poly(b, [[x - 8 * s, base - 48 * s], [x + 2 * s, base - 62 * s], [x + 12 * s, base - 48 * s]], D); line(b, x - 8 * s, base - 48 * s, x + 2 * s, base - 62 * s, SN[4], Math.max(1, s));
  oval(b, cx, cy + 6 * s, r, r, I(PAL.WARML)); line(b, cx, cy + 6 * s, cx, cy + 1 * s, D, 1); line(b, cx, cy + 6 * s, cx + 4 * s, cy + 6 * s, D, 1);
  R(48, 8, 8, 2, PAL.GOLD[3]); oval(b, x + 60 * s, base - 13 * s, 4 * s, 4 * s, PAL.GOLD[3]); oval(b, x + 60 * s, base - 13 * s, 2 * s, 2 * s, M); oval(b, x + 60 * s, base - 5 * s, 4 * s, 4 * s, PAL.GOLD[2]); oval(b, x + 60 * s, base - 5 * s, 2 * s, 2 * s, M);
}
// a cottage (its left wall at x, its floor at base): timber wall, a thick snow roof with icicles, warm windows
function cottage(b, x, base, w, h, o = {}) {
  const wallc = o.wall || PAL.WOOD, rh = o.rh || 26, seed = o.seed || 0;
  shape(b, x, base - h, x + w, base, () => true, (px, py) => ramp(wallc, 0.42 + ((py - base) % 6 === 0 ? -0.3 : 0) + (nz(px / 14 | 0, py / 6 | 0) - 0.5) * 0.12 - (px - x) / w * 0.12, px, py, 0.4));
  rect(b, x, base - h, 2, h, wallc[4]); rect(b, x + w - 2, base - h, 2, h, wallc[0]);
  if (o.chim != null) { rect(b, x + o.chim, base - h - rh - 6, 10, rh, I('#6a3a34')); for (let j = 0; j < rh; j += 4) rect(b, x + o.chim, base - h - rh - 6 + j, 10, 1, I('#4a2428')); oval(b, x + o.chim + 5, base - h - rh - 7, 7, 3, SN[5]); rect(b, x + o.chim - 2, base - h - rh - 6, 14, 2, SN[3]); }
  const ax = x + w / 2, ay = base - h - rh, edge = px => ay + Math.abs(px - ax) / (w / 2 + 8) * (rh + 2);
  poly(b, [[x - 8, base - h + 2], [ax, ay], [x + w + 8, base - h + 2]], wallc[1]);
  shape(b, x - 10, ay - 8, x + w + 10, base - h + 6, (px, py) => { const e = edge(px), th = 7 + 3 * fbm(px / 9, 1, 11 + seed); return py >= e - th && py <= e + 1 + (nz(px | 0, 3) > 0.7 ? 2 : 0) && Math.abs(px - ax) <= w / 2 + 9; },
    (px, py) => { const d = edge(px) - py; return d < 1 ? SN[1] : d < 3 ? (px < ax ? SN[3] : SN[2]) : px < ax ? ramp([SN[4], SN[5]], 0.6, px, py) : ramp([SN[2], SN[3]], 0.5, px, py); });
  for (let px = x - 6; px < x + w + 6; px += 5) if (nz(px, 77 + seed) > 0.45) { const n = 2 + Math.floor(nz(px, 5) * 4); for (let k = 0; k < n; k++) put(b, px, edge(px) + 2 + k, k < n - 1 ? SN[4] : SN[2]); }
  for (const [wx, wy, ww, wh] of o.win || []) {
    rect(b, x + wx - 1, base - wy - wh - 1, ww + 2, wh + 2, wallc[0]);
    shape(b, x + wx, base - wy - wh, x + wx + ww, base - wy, () => true, (px, py) => ramp(P('#f0a030', '#ffd060', '#fff0b0'), 0.75 - (py - (base - wy - wh)) / wh * 0.5, px, py));
    rect(b, x + wx + (ww >> 1), base - wy - wh, 1, wh, wallc[0]); rect(b, x + wx, base - wy - (wh >> 1), ww, 1, wallc[0]);
    rect(b, x + wx - 2, base - wy, ww + 4, 2, SN[4]);
  }
  if (o.door != null) { rect(b, x + o.door - 1, base - 23, 14, 23, wallc[0]); rect(b, x + o.door, base - 22, 12, 22, PAL.RED[2]); rect(b, x + o.door, base - 22, 2, 22, PAL.RED[3]); rect(b, x + o.door + 9, base - 11, 2, 2, PAL.GOLD[4]); oval(b, x + o.door + 6, base - 17, 3.5, 3.5, PAL.PINE[3]); oval(b, x + o.door + 6, base - 17, 1.5, 1.5, PAL.RED[2]); put(b, x + o.door + 6, base - 14, PAL.RED[4]); }
}
// a giant alphabet block, top left (x, y), side s
const GLYPH = { A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110', C: '01110 10001 10000 10000 10000 10001 01110', T: '11111 00100 00100 00100 00100 00100 00100', O: '01110 10001 10001 10001 10001 10001 01110', Y: '10001 10001 01010 00100 00100 00100 00100', S: '01111 10000 10000 01110 00001 00001 11110' };
function block(b, x, y, s, ch, col, dim = 0) {
  const dk = c => dim ? mixI(c, PAL.PURP[0], dim) : c;
  shape(b, x, y, x + s, y + s, () => true, (px, py) => { const e = Math.min(px - x, py - y, x + s - px, y + s - py); return dk(e < 3 ? (px - x < 3 || py - y < 3 ? col[4] : col[1]) : e < 5 ? col[2] : ramp([PAL.CREAM[3], PAL.CREAM[4]], 0.5 + (nz(px >> 1, py >> 2) - 0.5), px, py)); });
  const G5 = GLYPH[ch].split(' '), k = Math.max(1, Math.floor((s - 12) / 7)), ox = x + Math.floor((s - 5 * k) / 2), oy = y + Math.floor((s - 7 * k) / 2);
  G5.forEach((row, r) => { for (let c = 0; c < 5; c++) if (row[c] === '1') { rect(b, ox + c * k, oy + r * k, k, k, dk(col[3])); rect(b, ox + c * k, oy + r * k, k, 1, dk(col[4])); } });
  rect(b, x - 1, y - 1, s + 2, 1, OUTI); rect(b, x - 1, y + s, s + 2, 1, OUTI); rect(b, x - 1, y, 1, s, OUTI); rect(b, x + s, y, 1, s, OUTI);
}
function gear(b, cx, cy, R, n, cols, rot = 0) {
  shape(b, cx - R - 5, cy - R - 5, cx + R + 5, cy + R + 5, (x, y) => { const d = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx) + rot; return d <= R + (Math.sin(a * n) > 0.1 ? 4 : 0) && d > R * 0.22 && !(d > R * 0.42 && d < R * 0.74 && Math.sin(a * 5) > 0.25); },
    (x, y) => { const d = Math.hypot(x - cx, y - cy); return ramp(cols, 0.55 - ((x - cx) + (y - cy)) / (R * 3.2) + (d > R * 0.9 ? -0.12 : 0), x, y, 0.6); });
}

// ---------------------------------------------------------------------------------------------------------------------
// Outdoors
// ---------------------------------------------------------------------------------------------------------------------
const SKYH = 236;
const SKY = job(() => layer(W, SKYH, b => {
  const cols = PAL.NIGHT.concat(PAL.SKY.slice(2, 7));
  shape(b, 0, 0, W, SKYH, () => true, (x, y) => ramp(cols, y / SKYH * 0.95 + (fbm(x / 90, y / 30, 3) - 0.5) * 0.12, x, y));
  for (let i = 0; i < 80; i++) { const x = Math.floor(nz(i, 3) * W), y = Math.floor(nz(i, 12) * SKYH * 0.62), c = nz(i, 8) > 0.7 ? 0xffffff : 0xa8bee4; put(b, x, y, c); if (nz(i, 5) > 0.9) { put(b, x - 1, y, c); put(b, x + 1, y, c); put(b, x, y - 1, c); put(b, x, y + 1, c); } }
  moon(b, 96, 58, 17);
}));
// far mountains (parallax 0.08): base line 176, the snow line, lit from the left
const RIDGE_W = W + Math.ceil(ROOM_X * 0.08) + 40, RH = 270;
const RIDGE = strip(RIDGE_W, RH, (b, x0, x1) => {
  const y0 = 180, amp = 100, seed = 21, hh = x => y0 - amp * (0.25 + 0.75 * fbm(x / 80, 0, seed, 4));
  for (let x = x0; x < x1; x++) {
    const h = hh(x) - 5 * fbm(x / 7, 3, seed + 1, 2), k = clamp(0.5 + (hh(x - 5) - hh(x + 5)) * 0.1, 0, 1);
    for (let y = Math.floor(h); y < RH; y++) {
      const d = y - h, facet = fbm((x + y * 0.7) / 15, (y - x * 0.35) / 24, seed + 4), l = k * 0.7 + 0.15 + (facet - 0.5) * 0.8;
      const sn = d < amp * 0.5 * (0.45 + 1.1 * fbm(x / 26, y / 12, seed + 5));
      put(b, x, y, sn ? ramp(SNB, l, x, y, 0.6) : ramp(PAL.MTN, l * 0.9 + d / 400, x, y, 0.6));
    }
  }
});
// the valley (parallax 0.22): a dark snow hill line with small pines; the Toy Works twice: far off above the village,
// and big where the sled run ends
const HILL_P = 0.22, HILL_W = W + Math.ceil(ROOM_X * HILL_P) + 40, HH = 300;
const WORKS_A = 372, WORKS_B = Math.round((S1 - 200) * HILL_P) + 300;
const HILL = strip(HILL_W, HH, (b, x0, x1) => {
  const top = x => 182 - 44 * Math.exp(-(((x - WORKS_A) / 86) ** 2)) - 70 * Math.exp(-(((x - WORKS_B) / 150) ** 2)) - 7 * fbm(x / 30, 0, 9);
  for (let x = x0; x < x1; x++) { const t = top(x); for (let y = Math.floor(t); y < HH; y++) put(b, x, y, ramp([SN[0], SN[1], SN[2]], 0.9 - (y - 130) / 110 + (fbm(x / 40, y / 20, 14) - 0.5) * 0.3, x, y)); }
  if (WORKS_A + 80 > x0 && WORKS_A - 60 < x1) factory(b, WORKS_A, 137, 1);
  if (WORKS_B + 160 > x0 && WORKS_B - 120 < x1) factory(b, WORKS_B, 113, 2);
  for (let i = Math.floor((x0 - 30) / 18); i < (x1 + 30) / 18; i++) {
    if (nz(i, 40) < 0.35) continue;
    const x = i * 18 + Math.floor(nz(i, 44) * 12);
    if (Math.abs(x - WORKS_A) < 60 || Math.abs(x - WORKS_B) < 120) continue;
    pine(b, x, top(x) + 8 + Math.floor(nz(i, 41) * 10), 20 + nz(i, 42) * 16, 14 + nz(i, 43) * 6, 2);
  }
});
// mid pines (parallax 0.5): five kinds, placed by a hash; they stand a little above the ground line of their column
const PINES = [0, 1, 2, 3, 4].map(k => job(() => sprite(60, 96, 30, 92, b => pine(b, 0, 0, 46 + k * 9, 26 + (k % 3) * 5, 1), { noOut: true })));
const BIGPINE = job(() => sprite(64, 110, 32, 104, b => pine(b, 0, 0, 84, 46), { noOut: true }));
const SMALLPINE = job(() => sprite(40, 60, 20, 56, b => pine(b, 0, 0, 40, 26), { noOut: true }));
// the village: three cottages, a lamp post, a snowman, a fence, the sled run's sign
const HOUSES = [
  job(() => sprite(124, 120, 12, 116, b => cottage(b, 0, 0, 92, 46, { win: [[10, 14, 16, 16], [66, 14, 16, 16]], door: 38, chim: 60, rh: 30, seed: 1 }), { noOut: true })),
  job(() => sprite(112, 110, 12, 106, b => cottage(b, 0, 0, 80, 40, { wall: P('#3a2030', '#5a3040', '#7a4450', '#a05e60', '#c88470', '#e8b090'), win: [[12, 12, 16, 16]], door: 46, chim: 10, rh: 26, seed: 2 }), { noOut: true })),
  job(() => sprite(132, 126, 12, 122, b => cottage(b, 0, 0, 104, 52, { wall: P('#1e2a3a', '#2e4254', '#40586c', '#587488', '#7894a4', '#a0b8c4'), win: [[12, 16, 18, 18], [44, 16, 18, 18], [78, 16, 16, 18]], chim: 74, rh: 32, seed: 3 }), { noOut: true }))
];
const LAMP = job(() => sprite(20, 70, 10, 64, b => {
  rect(b, -1, -56, 3, 56, PAL.NIGHT[2]); rect(b, -1, -56, 1, 56, PAL.TIN[1]); rect(b, -5, -62, 11, 2, PAL.NIGHT[1]); rect(b, -4, -60, 9, 8, I('#fff0b0')); rect(b, -4, -60, 9, 1, 0xffffff); rect(b, -6, -52, 13, 2, PAL.NIGHT[1]); rect(b, -6, -64, 13, 2, SN[5]); rect(b, -4, -4, 9, 4, PAL.NIGHT[1]);
}, { noOut: true }));
const FENCE = job(() => sprite(64, 24, 0, 20, b => { for (let i = 0; i < 6; i++) { rect(b, 2 + i * 10, -16, 4, 16, PAL.WOOD[3]); rect(b, 2 + i * 10, -16, 1, 16, PAL.WOOD[5]); rect(b, 1 + i * 10, -18, 6, 2, SN[5]); } rect(b, 0, -12, 60, 2, PAL.WOOD[2]); rect(b, 0, -6, 60, 2, PAL.WOOD[2]); }, { noOut: true }));
const SIGN = job(() => sprite(64, 50, 32, 46, b => {
  rect(b, -2, -30, 4, 30, PAL.WOOD[2]); rect(b, -2, -30, 1, 30, PAL.WOOD[4]);
  poly(b, [[-26, -44], [18, -44], [28, -36], [18, -28], [-26, -28]], PAL.WOOD[4]); rect(b, -26, -44, 44, 1, PAL.WOOD[5]); rect(b, -26, -29, 44, 1, PAL.WOOD[1]); rect(b, -27, -46, 46, 2, SN[5]);
}));
// decoration in world space: [x, kind, option]
const TOWN = [
  [40, 'house', 0], [176, 'lamp'], [236, 'fence'], [318, 'house', 1], [452, 'bigpine'], [540, 'lamp'], [596, 'house', 2], [760, 'fence'], [836, 'smallpine'],
  [900, 'house', 0], [1010, 'lamp'], [1096, 'house', 1], [1230, 'bigpine'], [1290, 'fence'], [1378, 'house', 2], [1540, 'lamp'], [1596, 'house', 0], [1716, 'smallpine'],
  [1790, 'bigpine'], [1876, 'smallpine'], [2040, 'sign']
];
const LIGHTS = [[132, 318, 172], [688, 900, 170], [1188, 1378, 172]];        // strings of fairy lights: x0, x1, y
const SNOWTILE = job(() => layer(W, 48, b => {
  const n = (x, y) => { const v = fbm(x / 22, y / 7, 5); return x < W - 60 ? v : v + (fbm((x - W) / 22, y / 7, 5) - v) * (x - (W - 60)) / 60; };
  for (let x = 0; x < W; x++) {
    for (let y = 0; y < 48; y++) put(b, x, y, y < 1 ? SN[5] : y < 3 ? SN[4] : ramp([SN[1], SN[2], SN[3], SN[4]], 0.86 - y / 46 + (n(x, y) - 0.5) * 0.5, x, y, 0.7));
    if (nz(x, 8) > 0.93) put(b, x, 2 + Math.floor(nz(x, 2) * 5), 0xffffff);
  }
}));
const MOUNDS = [0, 1].map(k => job(() => sprite(110, 44, 55, 40, b => { lit(b, [SN[2], SN[3], SN[4], SN[5], 0xffffff], 7, m => oval(b, 0, 0, 44 - k * 14, 26 - k * 8, m)); }, { noOut: true })));
// the avalanche's face: a rolling wall of snow 150 px wide, its front edge on the right (origin: the top left)
const AVAL_W = 170;
L10.avalImg = job(() => layer(AVAL_W, H, b => {
  const edge = y => 126 - (y - 150) * 0.2 + 12 * fbm(y / 22, 1, 95), T = [SN[0], SN[1], SN[2], SN[3], SN[4], SN[5]];
  shape(b, 0, 0, AVAL_W, H, (x, y) => x < edge(y) - 8, (x, y) => ramp(T, 0.45 + (fbm(x / 12, y / 12, 97) - 0.5) * 0.7, x, y, 0.8));
  const balls = [];
  for (let i = 0; i < 90; i++) { const cy = 4 + nz(i, 91) * 266, r = 9 + nz(i, 92) * 15, back = nz(i, 90); balls.push([edge(cy) - 4 - back * back * 80, cy, r]); }
  balls.sort((p, q) => p[0] - q[0]);
  for (const [cx, cy, r] of balls) shape(b, cx - r, cy - r, cx + r, cy + r, (x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r, (x, y) => { const l = ((x - cx) * 0.25 + (y - cy) * -0.85) / r, rim = Math.hypot(x - cx, y - cy) / r; return ramp(T, 0.56 + l * 0.42 - (rim > 0.86 && l < 0.2 ? 0.22 : 0), x, y, 0.7); });
  for (let i = 0; i < 9; i++) { const y = 60 + nz(i, 99) * 190, x = edge(y) - 12 - nz(i, 98) * 50; lit(b, PAL.TIN.slice(0, 4), 3, m => oval(b, x, y, 3 + nz(i, 3) * 4, 3 + nz(i, 4) * 3, m)); }
}));
L10.AVAL_W = AVAL_W;
// the Toy Works' front (world x 5290 .. ROOM_X): brick, warm windows, the sign, and the gate with the shrink arch
const FRONT_X = 5290, FRONT_W = ROOM_X - FRONT_X;
const FRONT = job(() => layer(FRONT_W, FLOOR, b => {
  const BR = P('#1c1640', '#281e54', '#342868', '#40327c');
  shape(b, 14, 26, FRONT_W, FLOOR, () => true, (x, y) => { const row = Math.floor(y / 8), bx = (x + (row % 2) * 9) % 18; return bx < 1 || y % 8 < 1 ? PAL.NIGHT[0] : ramp(BR, 0.5 + (nz((x + (row % 2) * 9) / 18 | 0, row) - 0.5) * 0.5 - (x < 20 ? 0.25 : 0), x, y, 0.5); });
  for (let i = 0; i < 4; i++) { const x = 14 + i * 42; poly(b, [[x, 26], [x, 4], [x + 42, 26]], i % 2 ? BR[2] : BR[1]); line(b, x, 4, x + 41, 25, SN[4], 2); line(b, x, 6, x + 38, 26, SN[2], 1); }
  rect(b, 10, 24, FRONT_W - 10, 4, SN[5]); rect(b, 10, 28, FRONT_W - 10, 1, SN[2]);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { const x = 26 + i * 26, y = 44 + j * 38; if (j === 1 && i > 1) continue; rect(b, x - 1, y - 1, 16, 22, PAL.NIGHT[0]); shape(b, x, y, x + 14, y + 20, () => true, (px, py) => ramp(P('#f0a030', '#ffd060', '#fff0b0'), 0.8 - (py - y) / 30, px, py)); rect(b, x + 6, y, 1, 20, PAL.NIGHT[0]); rect(b, x, y + 9, 14, 1, PAL.NIGHT[0]); rect(b, x - 2, y + 20, 18, 2, SN[4]); }
  // the gate: an arch of light, the hall beyond
  const gx = ARCH_X - FRONT_X - 6, gw = 64, gy = FLOOR - 62;
  shape(b, gx - 5, gy - 26, gx + gw + 5, FLOOR, (x, y) => y > gy ? x >= gx - 5 && x < gx + gw + 5 : ((x - gx - gw / 2) / (gw / 2 + 5)) ** 2 + ((y - gy) / 26) ** 2 <= 1, PAL.GOLD[2]);
  shape(b, gx, gy - 21, gx + gw, FLOOR, (x, y) => y > gy ? x >= gx && x < gx + gw : ((x - gx - gw / 2) / (gw / 2)) ** 2 + ((y - gy) / 21) ** 2 <= 1, (x, y) => ramp(P('#2a1830', '#4a2440', '#7a3c48', '#b86a48', '#f0a850'), 0.25 + (y - gy + 20) / 110 + (fbm(x / 9, y / 9, 71) - 0.5) * 0.2, x, y));
  rect(b, gx - 5, gy - 28, gw + 10, 2, SN[5]);
  // the sign over the gate
  rect(b, gx - 14, gy - 50, gw + 28, 17, PAL.RED[1]); rect(b, gx - 12, gy - 48, gw + 24, 13, PAL.RED[3]); rect(b, gx - 12, gy - 48, gw + 24, 1, PAL.RED[5]); rect(b, gx - 15, gy - 52, gw + 30, 2, SN[5]);
  // the wall's thickness, seen from the room side
  rect(b, FRONT_W - 8, 0, 8, FLOOR, PAL.NIGHT[0]); rect(b, FRONT_W - 8, 0, 1, FLOOR, BR[3]);
}));

// ---------------------------------------------------------------------------------------------------------------------
// The playroom
// ---------------------------------------------------------------------------------------------------------------------
const ROOM_P = 0.5;
const WALL = job(() => layer(W, FLOOR, b => {
  shape(b, 0, 0, W, FLOOR, () => true, (x, y) => { const s = Math.floor(x / 24) % 2, base = s ? P('#3a2a5a', '#4a3470', '#5a3e82') : P('#42305f', '#54397a', '#66468e'); return ramp(base, 0.75 - y / 420 + (nz(x >> 1, y >> 1) - 0.5) * 0.2, x, y); });
  for (let j = 0; j < 7; j++) for (let i = 0; i < 20; i++) { const x = 12 + i * 24, y = 14 + j * 30 + (i % 2) * 15; put(b, x, y, PAL.GOLD[3]); put(b, x - 1, y, PAL.GOLD[2]); put(b, x + 1, y, PAL.GOLD[2]); put(b, x, y - 1, PAL.GOLD[2]); put(b, x, y + 1, PAL.GOLD[2]); }
  shape(b, 0, FLOOR - 16, W, FLOOR, () => true, (x, y) => ramp(PAL.CREAM, 0.75 - (y - FLOOR + 16) / 30, x, y)); rect(b, 0, FLOOR - 17, W, 1, PAL.CREAM[4]); rect(b, 0, FLOOR - 13, W, 1, PAL.CREAM[1]);
}));
const WINDOW = job(() => sprite(160, 180, 6, 6, b => {
  const ww = 132, wh = 150;
  shape(b, 0, 0, ww, wh, () => true, (x, y) => ramp(PAL.NIGHT.concat([PAL.SKY[3]]), 0.2 + y / wh * 0.8, x, y));
  for (let i = 0; i < 40; i++) { const x = nz(i, 110) * ww, y = nz(i, 111) * wh; put(b, x, y, 0xffffff); if (i % 4 === 0) put(b, x + 1, y, SN[3]); }
  moon(b, 100, 34, 13);
  shape(b, 0, wh - 40, ww, wh, (x, y) => y > wh - 22 - 12 * fbm(x / 30, 0, 113), (x, y) => ramp([SN[0], SN[1], SN[2]], 0.6, x, y));
  for (let i = 0; i < 5; i++) pine(b, 10 + i * 27, wh - 12 - (i % 2) * 6, 26 + (i % 3) * 8, 16, 2);
  shape(b, 0, wh - 16, ww, wh, (x, y) => y > wh - 9 - 5 * fbm(x / 14, 2, 114), () => SN[4]);
  for (const [x, y, w, h] of [[-6, -6, ww + 12, 6], [-6, wh, ww + 12, 8], [-6, 0, 6, wh], [ww, 0, 6, wh], [ww / 2 - 2, 0, 4, wh], [0, wh / 2 - 2, ww, 4]])
    shape(b, x, y, x + w, y + h, () => true, (px, py) => ramp(PAL.CREAM, 0.7 - (py - y) / (h + 20) - (px - x > w - 2 ? 0.4 : 0), px, py));
  rect(b, -6, wh + 8, ww + 12, 3, PAL.CREAM[1]);
}, { noOut: true }));
const SHELF = job(() => sprite(300, 150, 0, 0, b => {
  shape(b, 0, 96, 290, 107, () => true, (x, y) => ramp(PAL.WOOD, y < 98 ? 0.95 : 0.55 - (y - 98) / 30 + (nz(x >> 3, 5) - 0.5) * 0.15, x, y, 0.4));
  rect(b, 0, 107, 290, 2, PAL.WOOD[0]); shape(b, 0, 109, 290, 126, () => true, (x, y) => (y - 109) < 14 - (x % 3) && bay(x, y) > (y - 109) / 16 ? PAL.PURP[0] : NONE);
  let bx = 110; for (const [w, h, col] of [[20, 78, PAL.RED], [16, 66, PAL.TEAL], [24, 84, PAL.BLUE], [18, 70, PAL.GOLD], [22, 76, PAL.PURP], [18, 62, PAL.RED], [26, 80, PAL.TEAL], [20, 72, PAL.BLUE]]) {
    shape(b, bx, 96 - h, bx + w, 96, () => true, (x, y) => ramp(col, 0.25 + (x - bx) / w * 0.35 + (x - bx < 2 ? 0.3 : 0), x, y, 0.5));
    rect(b, bx + 2, 96 - h + 8, w - 4, 3, PAL.GOLD[3]); rect(b, bx + 2, 96 - 14, w - 4, 2, PAL.GOLD[3]); rect(b, bx + (w >> 1) - 1, 96 - h + 18, 3, h - 42, mixI(col[4], 0xffffff, 0.3)); rect(b, bx + w - 1, 96 - h, 1, h, col[0]);
    bx += w + 1;
  }
  lit(b, PAL.RED, 12, m => oval(b, 50, 71, 26, 25, m), { amb: 0.6 }); shape(b, 24, 46, 76, 96, (x, y) => (x - 50) ** 2 / 676 + (y - 71) ** 2 / 625 <= 1 && Math.abs(y - 71 + (x - 50) * 0.2) < 5, (x, y) => ramp([PAL.GOLD[2], PAL.GOLD[4], PAL.GOLD[5]], 0.75 - (x - 24) / 70, x, y));
  rect(b, 6, 109, 5, 20, PAL.WOOD[1]); rect(b, 240, 109, 5, 20, PAL.WOOD[1]);
}, { noOut: true }));
const BEAR = job(() => sprite(170, 160, 0, 0, b => {
  const F = PAL.FUR, g = { depth: 16, amb: 0.5, gain: 0.8, dither: 1, grain: (x, y) => (fbm(x / 3, y / 3, 121) - 0.5) * 0.35 }, X = -308, Y = -112;
  const O = (x, y, rx, ry, m) => oval(b, x + X, y + Y, rx, ry, m);
  lit(b, F, 16, m => { O(338, 250, 24, 16, m); O(446, 250, 24, 16, m); }, g);
  lit(b, F, 16, m => O(392, 212, 50, 46, m), g);
  lit(b, F, 12, m => { O(344, 200, 13, 24, m); O(440, 200, 13, 24, m); }, g);
  lit(b, F, 8, m => { O(362, 126, 11, 11, m); O(422, 126, 11, 11, m); }, g);
  lit(b, F, 16, m => O(392, 152, 35, 31, m), g);
  O(362, 126, 5, 5, F[5]); O(422, 126, 5, 5, F[5]);
  const C = [F[3], F[4], F[5], PAL.CREAM[3], PAL.CREAM[4]];
  lit(b, C, 8, m => O(386, 163, 15, 11, m)); O(384, 158, 4, 3, OUTI); put(b, 383 + X, 157 + Y, 0xffffff);
  for (const [a, c, d, e] of [[384, 161, 384, 166], [377, 164, 380, 167], [380, 167, 384, 166], [384, 166, 388, 167], [388, 167, 391, 164]]) line(b, a + X, c + Y, d + X, e + Y, OUTI);
  for (const ex of [374, 400]) { O(ex, 146, 3.5, 3.5, OUTI); put(b, ex - 1 + X, 145 + Y, 0xffffff); put(b, ex - 2 + X, 145 + Y, 0xffffff); }
  lit(b, C, 8, m => O(386, 220, 24, 22, m));
  lit(b, PAL.RED, 4, m => { shape(b, 356 + X, 176 + Y, 428 + X, 192 + Y, (x, y) => Math.abs(y - Y - 183 - Math.sin((x - X - 356) / 23) * 2) < 6, m); rect(b, 410 + X, 186 + Y, 13, 34, m); });
  for (let i = 0; i < 6; i++) rect(b, 360 + i * 12 + X, 178 + Y, 5, 12, PAL.CREAM[4]); rect(b, 410 + X, 216 + Y, 13, 2, PAL.CREAM[4]);
  for (const fx of [338, 446]) lit(b, C, 5, m => O(fx, 252, 12, 9, m));
}, { noOut: true }));
const TOWER = job(() => sprite(130, 130, 0, 126, b => { block(b, 2, -40, 40, 'A', PAL.TEAL, 0.6); block(b, 44, -40, 40, 'B', PAL.RED, 0.6); block(b, 86, -40, 40, 'C', PAL.GOLD, 0.6); block(b, 23, -80, 40, 'S', PAL.BLUE, 0.6); block(b, 65, -80, 40, 'A', PAL.PURP, 0.6); block(b, 44, -120, 40, 'B', PAL.RED, 0.6); }, { noOut: true }));
// the room's furniture stands far back (parallax 0.5): [room x, picture, y of its top left on the screen]
const ROOMW = Math.ceil((HALL_X - ROOM_X) * ROOM_P) + W;
const FURN = [[40, WINDOW, 44], [230, SHELF, 26], [600, BEAR, 60], [830, TOWER, FLOOR - 16], [1010, WINDOW, 44], [1200, SHELF, 26], [1560, BEAR, 60], [1790, TOWER, FLOOR - 16]];
const BOARDS = job(() => layer(W, H - FLOOR, b => {
  shape(b, 0, 0, W, H - FLOOR, () => true, (x, y) => y < 2 ? PAL.WOOD[5] : y < 4 ? PAL.WOOD[4] : y > 30 ? ramp(PAL.WOOD, 0.12, x, y) : ramp(PAL.WOOD, 0.62 - y / 70 + (fbm(x / 40, y / 2.5, 131) - 0.5) * 0.4 - (x % 96 < 1 ? 0.3 : 0), x, y, 0.5));
  rect(b, 0, 30, W, 1, PAL.WOOD[0]);
}));
const BLOCKS = {};
const blockImg = (ch, col) => BLOCKS[ch] || (BLOCKS[ch] = sprite(44, 44, 1, 1, b => block(b, 0, 0, 40, ch, col), { noOut: true }));
const BUFFER = job(() => sprite(40, 40, 6, 34, b => { rect(b, 0, -22, 6, 22, PAL.RED[2]); rect(b, 0, -22, 2, 22, PAL.RED[4]); rect(b, -4, -26, 14, 6, PAL.RED[3]); rect(b, -4, -26, 14, 1, PAL.RED[5]); line(b, 6, -20, 20, 0, PAL.WOOD[3], 3); rect(b, -6, -20, 3, 8, PAL.TIN[4]); }));
const PENCIL = job(() => sprite(70, 110, 60, 104, b => {
  const x0 = 0, y0 = 0, x1 = -38, y1 = -98, L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
  shape(b, -60, -104, 10, 4, (x, y) => { const t = (x - x0) * ux + (y - y0) * uy, n = (x - x0) * -uy + (y - y0) * ux; return t >= 0 && t <= L && Math.abs(n) <= (t < 12 ? t * 0.5 : 6); },
    (x, y) => { const t = (x - x0) * ux + (y - y0) * uy, n = (x - x0) * -uy + (y - y0) * ux; return t < 4 ? OUTI : t < 12 ? PAL.CREAM[n < 0 ? 4 : 2] : t > L - 9 ? (n < -1 ? I('#ffb0c4') : I('#e07a98')) : t > L - 14 ? PAL.TIN[n < 0 ? 4 : 2] : n < -2 ? PAL.GOLD[5] : n < 2 ? PAL.GOLD[4] : PAL.GOLD[2]; });
}));
const MARBLES = [[13, PAL.TEAL], [9, PAL.RED], [14, PAL.PURP], [8, PAL.GOLD]].map(([r, col]) => job(() => sprite(34, 34, 17, 30, b => { lit(b, col, r, m => oval(b, 0, -r, r, r, m), { amb: 0.55 }); put(b, -r / 2.4, -r - r / 2.4, 0xffffff); put(b, -r / 2.4 + 1, -r - r / 2.4, 0xffffff); })));

// ---------------------------------------------------------------------------------------------------------------------
// The Music Box Hall (world space, one screen wide, repeated)
// ---------------------------------------------------------------------------------------------------------------------
const HALL = job(() => layer(W, FLOOR, b => {
  shape(b, 0, 0, W, FLOOR, () => true, (x, y) => { const row = Math.floor(y / 8), bx = (x + (row % 2) * 9) % 18; return bx < 1 || y % 8 < 1 ? PAL.NIGHT[0] : ramp(P('#1c1640', '#281e54', '#342868', '#40327c'), 0.42 + (nz((x + (row % 2) * 9) / 18 | 0, row) - 0.5) * 0.5 - y / 900, x, y, 0.5); });
  const GC = P('#3a2412', '#5a3a16', '#80581c', '#a87c26', '#c8a03a');
  gear(b, 60, 96, 46, 14, GC, 0.2); gear(b, 132, 62, 26, 9, GC, 0.5); gear(b, 430, 80, 38, 12, GC, 0.1); gear(b, 366, 44, 20, 8, GC, 0.9);
  for (const wx of [184, 244, 304]) {
    shape(b, wx - 3, 44, wx + 37, 152, (x, y) => y > 64 || (x - wx - 17) ** 2 + (y - 64) ** 2 <= 400, PAL.NIGHT[0]);
    shape(b, wx, 47, wx + 34, 149, (x, y) => y > 64 || (x - wx - 17) ** 2 + (y - 64) ** 2 <= 289, (x, y) => y > 132 - 6 * fbm(x / 9, 0, wx) ? SN[1 + (y > 138 ? 1 : 0)] : ramp(PAL.NIGHT.concat([PAL.SKY[3], PAL.SKY[4]]), (y - 40) / 110, x, y));
    for (let i = 0; i < 9; i++) put(b, wx + 2 + nz(i, wx) * 30, 52 + nz(i, wx + 1) * 70, 0xffffff);
    rect(b, wx + 16, 47, 2, 102, PAL.NIGHT[0]); rect(b, wx, 96, 34, 2, PAL.NIGHT[0]); rect(b, wx - 5, 149, 44, 4, SN[4]);
  }
  rect(b, 0, 172, W, 6, PAL.TIN[1]); rect(b, 0, 172, W, 1, PAL.TIN[3]); for (let x = 4; x < W; x += 12) rect(b, x, 174, 6, 2, PAL.TIN[0]);
  for (let x = 20; x < W; x += 86) { rect(b, x, 178, 4, 54, PAL.NIGHT[1]); rect(b, x, 178, 1, 54, PAL.TIN[1]); }
  for (let x = 0; x < W; x += 16) { const y = 40 - Math.round(Math.sin(x / 480 * Math.PI) * 10); poly(b, [[x, y], [x + 14, y], [x + 7, y + 11]], [PAL.RED[3], PAL.GOLD[4], PAL.TEAL[3], PAL.CREAM[4]][(x / 16) % 4]); rect(b, x, y - 1, 16, 1, PAL.NIGHT[0]); }
}));
const CHECK = job(() => layer(W, H - FLOOR, b => {
  shape(b, 0, 0, W, H - FLOOR, () => true, (x, y) => { if (y < 2) return PAL.CREAM[4]; if (y < 4) return PAL.CREAM[1]; const v = y < 10 ? 0 : y < 19 ? 1 : y < 30 ? 2 : 3, u = Math.floor(x / 24); return ramp((u + v) % 2 ? P('#4a1626', '#6a2030', '#8a2c3c') : P('#a88860', '#c8a878', '#e4c898'), 0.85 - y / 50, x, y, 0.5); });
}));
const DOORWAY = job(() => sprite(60, FLOOR + 4, 20, FLOOR, b => {                // the wall between the room and the hall
  shape(b, -20, -FLOOR, 24, 0, (x, y) => !(y > -64 && x > -14 && x < 18) , (x, y) => x < -16 || x > 20 ? PAL.NIGHT[0] : ramp(P('#1c1640', '#281e54', '#342868'), 0.5 + (nz(x >> 2, y >> 3) - 0.5) * 0.4, x, y, 0.5));
  rect(b, -16, -68, 36, 4, PAL.GOLD[3]); rect(b, -16, -68, 36, 1, PAL.GOLD[5]); rect(b, -16, -64, 3, 64, PAL.GOLD[2]); rect(b, 17, -64, 3, 64, PAL.GOLD[2]);
}, { noOut: true }));

// ---------------------------------------------------------------------------------------------------------------------
// Per frame
// ---------------------------------------------------------------------------------------------------------------------
const img = (s, x, y) => ctx.drawImage(s.img, Math.round(x) - s.ox, Math.round(y) - s.oy);
// how far down the sled run the camera is, 0..1 (the far layers rise with it: the valley comes up to meet the sled)
const descent = cx => clamp((cx - S0) / (S1 - S0 - W), 0, 1);
function outdoors(cx) {
  const d = descent(cx);
  img(SKY(), 0, 0);
  if (L10.afterSky) L10.afterSky(cx);                     // the aurora (src/level10_detail.js)
  glow(96, 58, 40, '#c8dcff', 0.35);
  RIDGE.draw(cx * 0.08, -8 - d * 16);
  HILL.draw(cx * HILL_P, 4 - d * 34);
  for (const [wx, wy, r] of [[WORKS_A, 87, 16], [WORKS_B, 17, 30]]) { const sx = wx - cx * HILL_P; if (sx > -60 && sx < W + 60) { glow(sx + 2, wy + 4 - d * 34 + (wx === WORKS_B ? 10 : 0), r, '#ffd060', 0.5); } }
  // chimney smoke of the near Works
  { const sx = WORKS_A - cx * HILL_P; if (sx > -80 && sx < W + 40) for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) { const u = (G.t / 240 + i / 6) % 1, r = 2 + u * 5; ctx.fillStyle = 'rgba(200,210,240,' + (0.45 * (1 - u)).toFixed(2) + ')'; ctx.fillRect(Math.round(sx + 35 + k * 8 + u * 22 - r), Math.round(97 + k * 8 - u * 34 - r - d * 34), Math.round(r * 2), Math.round(r * 1.4)); } }
  // mid pines
  const off = cx * 0.5;
  for (let i = Math.floor((off - 40) / 46); i < (off + W + 40) / 46; i++) {
    if (nz(i, 60) < 0.3) continue;
    const sx = i * 46 + Math.floor(nz(i, 61) * 30) - off, wx = cx + sx;
    if (wx > ROOM_X - 40 || (L10.pineHidden && L10.pineHidden(sx, cx))) continue;
    img(PINES[Math.floor(nz(i, 62) * 5)](), sx, Math.min(224, groundAt(wx)) - 6 + Math.floor(nz(i, 63) * 6));
  }
}
function room(cx) {
  const x0 = Math.max(0, Math.round(ROOM_X - cx)), off = (cx - ROOM_X) * ROOM_P;
  ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, W - x0, H); ctx.clip();
  const o = ((off % W) + W) % W, wall = WALL().img;
  ctx.drawImage(wall, -Math.round(o), 0); ctx.drawImage(wall, W - Math.round(o), 0);
  for (const [rx, pic, y] of FURN) { const sx = rx - off; if (sx > -320 && sx < W + 20) { const s = pic(); if (pic === WINDOW) glow(sx + 100, y + 34, 40, '#c8dcff', 0.25); img(s, sx, y); } }
  if (L10.roomLive) L10.roomLive(off);                    // bunting, lamps, pictures, a mobile (src/level10_room.js)
  ctx.restore();
}
function hall(cx) {
  const x0 = Math.max(0, Math.round(HALL_X - cx));
  ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, W - x0, H); ctx.clip();
  const wall = HALL().img, first = HALL_X + Math.floor((cx - HALL_X) / W) * W;
  for (let wx = first; wx < cx + W; wx += W) {
    ctx.drawImage(L10.hallWall ? L10.hallWall() : wall, Math.round(wx - cx), 0);
    if (L10.hallLive) L10.hallLive(Math.round(wx - cx));   // the music box, gears, clock (src/level10_detail.js)
    for (const lx of [112, 240, 404]) {                                                        // hanging lamps
      const sx = Math.round(wx - cx + lx);
      if (sx < -80 || sx > W + 80) continue;
      ctx.fillStyle = '#0a0e28'; ctx.fillRect(sx, 0, 1, 22); ctx.fillRect(sx - 7, 22, 15, 5); ctx.fillStyle = '#fff0b0'; ctx.fillRect(sx - 5, 27, 11, 2);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,220,130,0.06)'; ctx.beginPath(); ctx.moveTo(sx - 6, 28); ctx.lineTo(sx + 6, 28); ctx.lineTo(sx + 80, GROUND); ctx.lineTo(sx - 80, GROUND); ctx.closePath(); ctx.fill(); ctx.restore();
      glow(sx, 30, 24, '#ffd880', 0.5);
    }
    // the belt of stolen presents moves along
    for (let i = 0; i < 6; i++) { const bx = ((i * 86 + G.t * 0.25) % (W + 40)) - 20; blit(M10.spr.parcel(i), Math.round(wx - cx + bx), 172); }
  }
  ctx.restore();
}
L10.drawBG = function (cx) {
  if (cx < ROOM_X) outdoors(cx); else { ctx.fillStyle = '#0a0e28'; ctx.fillRect(-10, -10, W + 20, H + 20); }
  if (cx + W > ROOM_X && cx < HALL_X) room(cx);
  if (cx + W > HALL_X) hall(cx);
};

L10.drawBehind = function (cx) {
  const on = (x, m = 80) => x > cx - m && x < cx + W + m;
  for (const [x, k, o] of TOWN) {
    if (!on(x, 140)) continue;
    const gy = groundAt(x);
    if (k === 'house') { const s = HOUSES[o](), w = [92, 80, 104][o]; img(s, x, groundAt(x + w / 2) + 3); for (const wx of (o === 0 ? [18, 74] : o === 1 ? [20] : [21, 53, 86])) glow(x + wx, groundAt(x + w / 2) - 22, 24, '#ffb040', 0.35); }
    else if (k === 'lamp') { img(LAMP(), x, gy + 1); glow(x, gy - 56, 30, '#ffd880', 0.5); glow(x, gy - 4, 26, '#ffd880', 0.13); }
    else if (k === 'fence') img(FENCE(), x, gy + 2);
    else if (k === 'bigpine') img(BIGPINE(), x, gy + 3);
    else if (k === 'smallpine') img(SMALLPINE(), x, gy + 2);
    else if (k === 'sign') { img(SIGN(), x, gy + 1); text('SLED RUN', x - 3, gy - 40, '#2e1a14', 1, 'center', null); }
  }
  const cols = ['#ff5a4a', '#ffe066', '#5ad0ff', '#8be0a8', '#ff8ad0'];
  for (const [x0, x1, y] of LIGHTS) {
    if (x1 < cx - 10 || x0 > cx + W + 10) continue;
    const n = Math.round((x1 - x0) / 6);
    for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + u * (x1 - x0), yy = y + Math.sin(u * Math.PI) * 14; ctx.fillStyle = '#1a1a26'; ctx.fillRect(Math.round(x), Math.round(yy), 6, 1); if (i % 2 === 0) { const c = cols[(i / 2) % 5 | 0], lit2 = (Math.floor(G.t / 40) + i) % 5 !== 0; if (lit2) glow(x, yy + 3, 6, c, 0.5); ctx.fillStyle = lit2 ? c : '#5a5a6a'; ctx.fillRect(Math.round(x), Math.round(yy + 1), 2, 3); } }
  }
  // the sled run: slalom flags and small pines beside the track (they stand on the moving slope)
  if (cx + W > S0 && cx < S1 + 40) {
    for (let i = Math.ceil((Math.max(cx, S0 + 60) - 20) / 150); i * 150 < Math.min(cx + W + 20, S1 - 60); i++) {
      const x = i * 150, gy = groundAt(x);
      if (i % 2) blit(M10.spr.flag(i % 4 === 1 ? 0 : 1), x, gy - 26); else img(SMALLPINE(), x + 40, gy - 30);
    }
  }
  // the Toy Works' front and its gate
  if (on(FRONT_X + FRONT_W / 2, FRONT_W)) {
    img(FRONT(), FRONT_X, 0);
    text('TOY WORKS', ARCH_X + 26, FLOOR - 108, '#fff6c0', 1, 'center', '#4c101c');
    glow(ARCH_X + 26, FLOOR - 30, 46, '#ffb040', 0.3);
    // the shrink arch: two coils and the beam between them
    for (const ax of [ARCH_X - 2, ARCH_X + 54]) { R(ax, FLOOR - 58, 4, 58, '#1c747c'); for (let j = 0; j < 7; j++) R(ax - 1, FLOOR - 54 + j * 8, 6, 2, (j + Math.floor(G.t / 6)) % 3 ? '#30a09c' : '#b8f0dc'); R(ax - 2, FLOOR - 62, 8, 5, '#e8b830'); }
    for (let i = 0; i < 12; i++) { const u = hsh(i * 7.3 + Math.floor(G.t / 5)), v = hsh(i * 3.1 + Math.floor(G.t / 7)); ctx.fillStyle = i % 2 ? 'rgba(139,224,240,0.7)' : 'rgba(255,255,255,0.7)'; ctx.fillRect(Math.round(ARCH_X + 4 + u * 48), Math.round(FLOOR - 56 + v * 54), 1, 2); }
    glow(ARCH_X + 28, FLOOR - 60, 30, '#8be0f0', 0.25 + 0.1 * Math.sin(G.t / 9));
  }
  // the playroom: the toy rail, the pencil by the block stairs, the buffer at the end of the line
  if (cx + W > RAIL0 - 60 && cx < RAIL1 + 60) {
    const a = Math.max(RAIL0 - 46, Math.floor(cx / 10) * 10 - 10), z = Math.min(RAIL1 + 12, cx + W + 10);
    for (let x = a; x < z; x += 10) R(x, FLOOR - 1, 4, 3, '#8c562e');
    R(a, FLOOR - 3, z - a, 2, '#d8a45c'); R(a, FLOOR - 1, z - a, 1, '#683c22');
    if (on(RAIL1 + 20)) img(BUFFER(), RAIL1 + 16, FLOOR);
  }
  if (on(6860, 120)) img(PENCIL(), 6866, FLOOR - 1);
  if (on(HALL_X, 60)) img(DOORWAY(), HALL_X, FLOOR);
  if (L10.run) L10.run.drawBehind(cx);
  if (L10.rail) L10.rail.drawBehind(cx);
};

L10.drawGround = function (cx) {
  const x0 = Math.floor(cx / 4) * 4 - 4;
  if (cx < ROOM_X) {
    const tile = SNOWTILE().img;
    for (let x = x0; x < Math.min(cx + W + 4, ROOM_X); x += 4) {
      const gy = Math.round(groundAt(x + 2));
      ctx.drawImage(tile, ((x % W) + W) % W, 0, 4, 48, x, gy, 4, 48);
      if (gy + 48 < H) { ctx.fillStyle = '#8098cc'; ctx.fillRect(x, gy + 48, 4, H - gy - 48); }
    }
    for (const n of L10.ICE) {
      if (n.x1 < cx || n.x0 > cx + W) continue;
      for (let x = Math.max(n.x0, x0); x < Math.min(n.x1, cx + W + 4); x += 4) {
        const gy = Math.round(groundAt(x + 2)), e = Math.min(x - n.x0, n.x1 - x - 4), h = e < 8 ? 2 : e < 20 ? 4 : 6;
        ctx.fillStyle = '#a8e0f4'; ctx.fillRect(x, gy, 4, h); ctx.fillStyle = '#d0f2fc'; ctx.fillRect(x, gy, 4, 1); ctx.fillStyle = '#7ec8ea'; ctx.fillRect(x, gy + h - 1, 4, 1);
        if ((x * 7 + 3) % 44 < 4) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x, gy + 1, 3, 1); ctx.fillRect(x + 2, gy + 2, 3, 1); }
      }
    }
  }
  if (cx + W > ROOM_X && cx < HALL_X) {
    const t = BOARDS().img, a = Math.max(cx, ROOM_X), z = Math.min(cx + W, HALL_X);
    for (let wx = Math.floor(a / W) * W; wx < z; wx += W) { const sa = Math.max(a, wx), sz = Math.min(z, wx + W); ctx.drawImage(t, sa - wx, 0, sz - sa, H - FLOOR, sa, FLOOR, sz - sa, H - FLOOR); }
  }
  if (cx + W > HALL_X) {
    const t = CHECK().img, a = Math.max(cx, HALL_X), z = cx + W;
    for (let wx = Math.floor(a / W) * W; wx < z; wx += W) { const sa = Math.max(a, wx), sz = Math.min(z, wx + W); ctx.drawImage(t, sa - wx, 0, sz - sa, H - FLOOR, sa, FLOOR, sz - sa, H - FLOOR); }
  }
};

L10.drawPlat = function (pl) {
  if (pl.t === 'shelf') {
    R(pl.x - 4, pl.y, pl.w + 8, 5, '#b47a40'); R(pl.x - 4, pl.y, pl.w + 8, 1, '#d8a45c'); R(pl.x - 4, pl.y + 5, pl.w + 8, 2, '#2e1a14');
    for (const bx of [pl.x + 20, pl.x + pl.w - 26]) { R(bx, pl.y + 7, 5, 26, '#683c22'); R(bx, pl.y + 7, 1, 26, '#8c562e'); }
    return;
  }
  const cols = { T: PAL.RED, O: PAL.BLUE, Y: PAL.GOLD, A: PAL.TEAL, B: PAL.PURP, C: PAL.RED, S: PAL.TEAL }, order = 'TOYABCS';
  for (let y = pl.y, k = 0; y < FLOOR - 4; y += 40, k++) { const ch = k ? order[(order.indexOf(pl.t) + k * 2) % 7] : pl.t; img(blockImg(ch, cols[ch]), pl.x, y); }
};

L10.drawFront = function (cx) {
  if (L10.run) L10.run.drawFront(cx);
  if (cx < ROOM_X - 60) {
    const off = cx * 1.35;
    for (let i = Math.floor((off - 60) / 170); i < (off + W + 60) / 170; i++) { if (nz(i, 70) < 0.25) continue; const sx = i * 170 + Math.floor(nz(i, 71) * 90) - off; if (cx + sx > ROOM_X - 180) continue; img(MOUNDS[i & 1](), sx, H + 8 + Math.floor(nz(i, 72) * 8)); }
  } else if (cx < HALL_X - W) {
    const off = cx * 1.35;
    for (let i = Math.floor((off - 40) / 210); i < (off + W + 40) / 210; i++) { if (nz(i, 80) < 0.3) continue; const sx = i * 210 + Math.floor(nz(i, 81) * 120) - off; img(MARBLES[Math.floor(nz(i, 82) * 4)](), sx, H + 2); }
  }
  if (cx > HALL_X - 60) { const o = L10.BOSS_AT - cx; blit(M10.spr.parcel(2), o + 6, H + 2); blit(M10.spr.parcel(4), o + 30, H + 4); blit(M10.spr.parcel(1), o + W - 26, H + 2); blit(M10.spr.parcel(3), o + W - 6, H + 6); }
};

function snow(n, wind) {
  const t = G.t;
  for (let i = 0; i < n; i++) {
    const sp = 0.35 + hsh(i * 3.3) * 0.7, x = ((hsh(i * 7.1) * (W + 60) - t * sp * wind * 2 + Math.sin(t * 0.02 + i) * 6) % (W + 60) + (W + 60)) % (W + 60) - 30, y = (hsh(i * 1.7) * H + t * sp) % H;
    ctx.fillStyle = i % 3 ? 'rgba(255,255,255,0.9)' : 'rgba(200,220,255,0.8)';
    const s = i % 5 === 0 ? 2 : 1; ctx.fillRect(Math.round(x), Math.round(y), s, s);
  }
}
L10.drawOverlay = function (cx) {
  if (cx < ROOM_X - W * 0.5) snow(80, L10.run && L10.run.active() ? 1.6 : 0.3);
  else if (cx < HALL_X - 100) for (let i = 0; i < 24; i++) { const t = G.t + i * 97, x = (hsh(i * 3.7) * W + t * 0.05) % W, y = 40 + hsh(i * 9.1) * 170 + Math.sin(t * 0.02 + i) * 6; ctx.fillStyle = 'rgba(255,236,180,0.45)'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); }
  if (L10.run) L10.run.drawOverlay(cx);
  if (L10.paintTip) L10.paintTip(cx);
  if (L10.kingHud) L10.kingHud();
};

// ---------------------------------------------------------------------------------------------------------------------
// The mission card and the hero select backdrop (no G.p, no LV, no groundAt)
// ---------------------------------------------------------------------------------------------------------------------
function still(snowy, far = 0) {
  img(SKY(), 0, 0); glow(96, 58, 40, '#c8dcff', 0.35);
  RIDGE.draw(0, -8 + far); HILL.draw(0, 4 + far); glow(WORKS_A + 2, 91 + far, 16, '#ffd060', 0.5);
  for (let i = 0; i < 12; i++) if (nz(i, 60) >= 0.3) img(PINES[Math.floor(nz(i, 62) * 5)](), i * 46 + Math.floor(nz(i, 61) * 30), 218 + Math.floor(nz(i, 63) * 6));
  img(HOUSES[0](), 40, GROUND + 3); glow(58, GROUND - 22, 24, '#ffb040', 0.35); glow(114, GROUND - 22, 24, '#ffb040', 0.35);
  img(LAMP(), 176, GROUND + 1); glow(176, GROUND - 56, 30, '#ffd880', 0.5);
  img(HOUSES[1](), 318, GROUND + 3); glow(338, GROUND - 22, 24, '#ffb040', 0.35); img(BIGPINE(), 452, GROUND + 3);
  ctx.drawImage(SNOWTILE().img, 0, GROUND);
  if (snowy) snow(70, 0.3);
}
L10.menuBG = function () { still(true); L10.bakeSome(4); };
// the card shows the columns 150..150+w of that picture, the ground 12 px above its lower edge; the far layers are
// moved down so that the Toy Works on its hill is in it
L10.card = function (x, y, w, h) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.translate(x - 150, y + h - 12 - GROUND);
  const F = FLASH; FLASH = false;
  ctx.fillStyle = '#10143a'; ctx.fillRect(150, -200, w, 200);
  still(false, 44);
  M10.put(M10.spr.tick(false, Math.floor(G.t / 14) % 2), 262, GROUND + 1, -1);
  M10.put(M10.spr.flurry(Math.floor(G.t / 60) % 3 === 2 ? 1 : 0), 304, GROUND + 1, -1);
  blit(M10.spr.gift(0), 226, GROUND + 1);
  drawHero(HEROES[G.hero || 0], 188, GROUND, 1, { pose: 'idle', aim: 'fwd', t: G.t || 0 });
  FLASH = F;
  ctx.restore();
  L10.bakeSome(typeof STORY !== 'undefined' && STORY.briefing && STORY.briefing() ? 10 : 5);
};
}
