'use strict';
// =====================================================================================================================
// PROPOSAL PICTURE for Mission 9 (GREAT EGGCUP DERBY): "more detail". NOT game content: nothing here is in
// src/manifest.json. It only paints, inside the real mission, what a scenery pass could add:
//   START (x 150-500)    a timber grandstand full of cheering hatchlings behind the track (near: scrolls with the
//                        ground, painted behind the valley's own trunks and the crashed pod), a second string of
//                        bunting, balloons on the stand, a 1/7 section board, and far off an egg-shaped hot-air balloon (far: scrolls at a
//                        third of the ground's speed)
//   TUNNEL MOUTH (5100)  DerbyArt.portal painted again as real rock: tilted strata, ledges, cracks with lava in them, a
//                        rim of lava light, ferns on the ledges, a timber portal frame with a steam whistle and two lanterns, a ledge with
//                        two spectators, and lanterns on poles along the trestle of the inside lane
//   node tools/harness/harness.mjs render --level 9 --x 330 --frames 240 --god --scale 2 \
//     --extra proposals/next-steps/detail/clean.js --extra proposals/next-steps/detail/m9.js --out ...
// Deterministic: hsh, the stable noise of Mission 8's kit and G.t only.
// =====================================================================================================================
{
const Math = globalThis.Math;
const A = DerbyArt, px = M8.px, I = M8.I, P = M8.P, nz = M8.nz, vn = M8.vn, memo = M8.memo, mixI = M8.mixI;
const DERBY = LEVELS[8], on = () => LV === DERBY;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
const WOOD = P('#38232c', '#4a2f36', '#663e35', '#8a5640', '#b87a4c', '#da9a54');
const INK = I(A.ink), CREAM = I(A.cream), RED = I(A.red), TEAL = I(A.teal), MINT = I(A.mint), BRASS = I(A.brass);

// ---------------------------------------------------------------------------------------------------------------------
// 1. THE START: a grandstand
// ---------------------------------------------------------------------------------------------------------------------
const STAND = { x: 292, w: 160 }, ROW = r => -34 - 16 * r;
// what is behind the crowd: back wall, posts, the two upper tiers, the striped awning, the board on the roof
const standBack = memo(() => {
  const w = STAND.w, b = px.buf(w + 28, 140, 14, 134);
  for (let x = 3; x < w - 3; x++) for (let y = -94; y < 0; y++) {
    const gap = x % 9 === 0, plank = Math.floor(x / 9);
    let t = gap ? 0 : 1 + (nz(plank, 3) > 0.62 ? 1 : 0);
    if (!gap && nz(x, y >> 2) > 0.9) t++;
    if (y < -89) t = Math.max(0, t - 1);                      // the awning's shadow
    px.put(b, x, y, WOOD[t]);
  }
  // tiers: a teal riser with a cream edge under each row of seats (the house colours of the course's benches)
  for (const r of [1, 2]) {
    const y = ROW(r);
    px.rect(b, 2, y, w - 4, 6, TEAL); px.rect(b, 2, y, w - 4, 2, CREAM); px.rect(b, 2, y + 5, w - 4, 1, I('#184f56'));
    for (let x = 14; x < w - 6; x += 22) px.rect(b, x, y + 2, 1, 3, I('#184f56'));
  }
  for (const x of [0, 77, w - 6]) { px.rect(b, x, -98, 6, 98, WOOD[2]); px.rect(b, x + 1, -98, 2, 98, WOOD[4]); px.rect(b, x + 5, -98, 1, 98, WOOD[1]); }
  // the awning: red and cream stripes, a scalloped edge
  for (let x = -10; x < w + 10; x++) {
    const stripe = Math.floor((x + 10) / 11) % 2, lit = stripe ? CREAM : RED, dark = stripe ? I('#d9c08e') : I('#a23745');
    const inset = 6;
    for (let y = -110; y < -98; y++) {
      const k = (y + 110) / 12, lim = -10 + inset * (1 - k);
      if (x < lim || x >= w + 10 - inset * (1 - k)) continue;
      px.put(b, x, y, y < -108 ? (stripe ? I('#fffbe6') : I('#e8685c')) : y > -101 ? dark : lit);
    }
    const u = ((x + 10) % 11) - 5, drop = Math.round(Math.sqrt(Math.max(0, 30 - u * u)) * 0.9);
    for (let y = -98; y < -98 + drop; y++) px.put(b, x, y, y === -98 ? dark : lit);
  }
  px.rect(b, -10, -99, w + 20, 1, I('#7a2a3a'));
  // the board on the roof (its words are painted each frame with the game's font)
  px.rect(b, w / 2 - 4, -113, 3, 4, WOOD[2]); px.rect(b, w / 2 + 17, -113, 3, 4, WOOD[2]);
  px.rect(b, w / 2 - 35, -125, 86, 14, INK); px.rect(b, w / 2 - 33, -123, 82, 1, BRASS); px.rect(b, w / 2 - 33, -114, 82, 1, BRASS);
  px.outline(b, INK);
  return px.mk(b, false);
});
// what is in front of the crowd: the plank wall under the first row, its rail and a swag of small flags
const standFront = memo(() => {
  const w = STAND.w, b = px.buf(w + 8, 44, 4, 40);
  for (let x = 0; x < w; x++) for (let y = -33; y < 2; y++) {
    const gap = x % 8 === 0;
    let t = gap ? 1 : 2 + (nz(Math.floor(x / 8), 9) > 0.55 ? 1 : 0);
    if (!gap && nz(x, y >> 2) > 0.9) t++;
    if (y > -6) t = Math.max(1, t - 1);
    px.put(b, x, y, WOOD[t]);
  }
  for (let x = 2; x < w - 2; x += 44) { px.line(b, x, -3, x + 22, -31, WOOD[4], 2); px.line(b, x + 22, -31, x + 44, -3, WOOD[4], 2); }
  for (let i = 0; i < 13; i++) {
    const x = 8 + i * 12, y = -29 + Math.round(Math.sin(i / 13 * Math.PI) * 3), c = [RED, CREAM, TEAL][i % 3];
    px.poly(b, [[x - 4, y], [x + 4, y], [x, y + 8]], c); px.rect(b, x - 5, y - 1, 12, 1, INK);
  }
  px.rect(b, -2, -38, w + 4, 2, CREAM); px.rect(b, -2, -36, w + 4, 2, BRASS); px.rect(b, -2, -34, w + 4, 1, WOOD[0]);
  px.outline(b, INK);
  return px.mk(b, false);
});
// who sits where: three rows, the short ones (three-horn, plate-back) in front and the tall ones (long-neck, duck-bill)
// at the back, so that no neck hides a face in the row behind; no two neighbours of a kind
const KINDS = [[0, 2], [0, 3, 2], [1, 3]];
const CROWD = [];
for (let r = 0; r < 3; r++) {
  const n = r === 1 ? 6 : 7;
  for (let i = 0; i < n; i++) {
    const v = KINDS[r][(i + r) % KINDS[r].length];
    CROWD.push({ r, i, v, dx: 14 + (r === 1 ? 11 : 0) + i * 22, flag: (i + r * 2) % 4 === 1, n: CROWD.length });
  }
}
function pennant(x, y, c, k) {
  // a small flag on a stick, waved from side to side
  const sway = Math.sin(G.t / 13 + k) * 3;
  A.line(x, y, x + sway, y - 18, 1, '#d7cdb5');
  A.shape([[x + sway, y - 19], [x + sway + 11, y - 15 + Math.sin(G.t / 9 + k)], [x + sway * 0.85, y - 11]], A.ink);
  A.shape([[x + sway + 1, y - 18], [x + sway + 9, y - 15 + Math.sin(G.t / 9 + k)], [x + sway * 0.85 + 1, y - 12]], c);
}
function stand(cx) {
  const x0 = STAND.x, w = STAND.w;
  if (x0 + w + 40 < cx || x0 - 40 > cx + W) return;
  const g = Math.round(groundAt(x0 + w / 2));
  px.blit(standBack(), x0, g);
  text('EGGCUP DERBY', x0 + w / 2 + 8, g - 121, A.brass, 1, 'center', null);
  // two pennants on the roof
  for (const [dx, c, k] of [[8, A.teal, 0], [w - 9, A.red, 2]]) {
    R(x0 + dx, g - 124, 1, 14, A.ink);
    A.shape([[x0 + dx + 1, g - 124], [x0 + dx + 13, g - 121 + Math.sin(G.t / 14 + k) * 2], [x0 + dx + 1, g - 117]], c);
  }
  // the crowd, back row first: everybody hops, and the hop runs along the rows like a wave
  for (let r = 2; r >= 0; r--) for (const s of CROWD) {
    if (s.r !== r) continue;
    const x = x0 + s.dx, y = g + ROW(r);
    const hop = Math.round(Math.max(0, Math.sin((G.t - s.dx * 0.55) / 15 - r * 0.9)) * 4);
    if (s.flag) pennant(x + (G.p.x < x ? -8 : 8), y - 6 - hop, [A.red, A.cream, A.mint][s.n % 3], s.n);
    M8.hatchling(x, y - hop, G.p.x < x ? -1 : 1, { v: s.v, pose: 'hop', t: G.t + s.n * 5 });
  }
  px.blit(standFront(), x0, g);
  // the section board on the first post: which of the seven sections this is
  RO(x0 - 7, g - 72, 20, 13, A.ink); R(x0 - 6, g - 71, 18, 1, A.brass);
  text('1/7', x0 + 3, g - 69, A.mint, 1, 'center', null);
  R(x0 - 2, g - 76, 1, 4, A.ink); R(x0 + 8, g - 76, 1, 4, A.ink);
  // three balloons tied to the last post
  const bx = x0 + w - 3, by = g - 98;
  [[A.red, 8, -12], [A.mint, 14, -20], [A.brass, 6, -27]].forEach(([c, dx, dy], i) => {
    const sx = bx + dx + Math.sin(G.t / 34 + i * 2) * 2.5, sy = by + dy + Math.sin(G.t / 27 + i) * 1.5;
    A.line(bx, by, sx, sy + 6, 1, A.ink);
    ctx.fillStyle = A.ink; ctx.beginPath(); ctx.ellipse(Math.round(sx), Math.round(sy), 6, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(Math.round(sx), Math.round(sy), 5, 6, 0, 0, Math.PI * 2); ctx.fill();
    R(Math.round(sx) - 3, Math.round(sy) - 4, 2, 2, A.cream); R(Math.round(sx) - 1, Math.round(sy) + 6, 2, 2, A.ink);
  });
}
// a string of flags between two points at different heights (DerbyArt.flags hangs level)
function garland(x0, y0, x1, y1, n, sag) {
  for (let i = 0; i < n; i++) {
    const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n;
    const h = y0 + (y1 - y0) * i / n + Math.sin(i * Math.PI / n) * sag, k = y0 + (y1 - y0) * (i + 1) / n + Math.sin((i + 1) * Math.PI / n) * sag;
    A.line(a, h, b, k, 1, A.ink);
    A.shape([[a + 2, h + 1], [b - 2, k + 1], [(a + b) / 2 + Math.sin(G.t / 15 + i) * 2, (h + k) / 2 + 9]], [A.red, A.cream, A.teal][i % 3]);
  }
}
// far off: an egg with a basket under it drifts over the jungle (screen space, a third of the ground's speed)
const eggBalloon = memo(() => {
  const b = px.buf(30, 46, 15, 30);
  const SH = P('#8fae94', '#c9d7a0', '#efe2ac', '#fff6cf');
  px.shape(b, -12, -28, 12, 4, (x, y) => { const ry = y < -8 ? 20 : 11, v = (y + 8) / ry, wd = 11 * Math.sqrt(Math.max(0, 1 - v * v)); return Math.abs(x) <= wd; },
    (x, y) => { const l = (-x * 0.6 - (y + 10) * 0.35) / 12; return SH[clamp(Math.round(1.6 + l * 1.6 + (bay(x | 0, y | 0) - 0.5) * 0.9), 0, 3)]; });
  for (const [x, y, r] of [[-4, -16, 2.4], [4, -8, 2.8], [-5, -3, 2], [3, -21, 1.6], [7, -15, 1.4]]) px.oval(b, x, y, r, r, I('#3f8f88'));
  px.rect(b, -12, -1, 24, 1, I('#c8564c'));
  for (const x of [-6, 0, 5]) px.line(b, x, 4, x * 0.5, 9, I('#5a4458'));
  px.rect(b, -4, 9, 8, 5, WOOD[3]); px.rect(b, -4, 9, 8, 1, WOOD[5]); px.rect(b, -4, 12, 8, 1, WOOD[1]);
  px.outline(b, I('#4a3558'));
  return px.mk(b, false);
});
function farBalloon(cx) {
  const x = 344 - cx * 0.33 + G.t * 0.02, y = 76 + Math.sin(G.t / 55) * 3;
  if (cx > 1300 || x < -30 || x > W + 30) return;
  px.blit(eggBalloon(), x, y);
}

// ---------------------------------------------------------------------------------------------------------------------
// 2. THE TUNNEL MOUTHS: rock, not a grey wedge
// ---------------------------------------------------------------------------------------------------------------------
const RK = P('#1b1522', '#281e2e', '#342939', '#3f3243', '#4d3d50', '#5f4b5e', '#75606e');      // the mountain, in shade
const WARM = P('#35202c', '#4e2a33', '#6b3a38', '#8a4e3c', '#a86642', '#c88450');                  // lit by the lava
const LAVA = P('#d03a14', '#ff7a1e', '#ffc23a');
const G0 = 226, L0 = 113, LEDGE = 74;                       // ground and lintel at both mouths of the Whistle Works; the fans' ledge
// beds of rock: thin dark and pale ones, middling ones, a few massive ones that stand out as ledges
const BEDS = (() => { const o = []; for (let k = 0; k < 90; k++) { const h = hsh(k * 1.7 + 3), u = hsh(k * 2.9 + 1); o.push(h < 0.3 ? [0, 3 + Math.floor(u * 3)] : h < 0.8 ? [1, 8 + Math.floor(u * 6)] : [2, 17 + Math.floor(u * 9)]); } return o; })();
function bedAt(dx, y) {
  let s = y + 0.2 * dx + 10 * vn(dx / 60, y / 60, 7) + 2.5 * vn(dx / 13, y / 13, 5) + 80, k = 0;
  while (s >= BEDS[k][1]) { s -= BEDS[k][1]; k++; }
  return [k, s, BEDS[k][1], BEDS[k][0]];
}
function bedTone(dx, y, k, f, th, kind) {
  let t = kind === 0 ? (hsh(k * 3.1) > 0.5 ? 4 : 1) : kind === 1 ? 2 + (hsh(k * 3.1) > 0.55 ? 1 : 0) : 3;
  if (kind === 0) return t;
  if (f < 1) return t + (kind === 2 ? 2 : 1);                    // the lit top of a bed
  if (f > th - 1.2) return 0;                                    // the seam under it
  const cw = 24 + Math.floor(hsh(k * 5.7) * 26), u = (dx + Math.round(y * (hsh(k * 4.3) - 0.5) * 0.5) + Math.floor(hsh(k * 9.1) * 60) + 600) % cw;
  if (u === 0 && nz(Math.floor((dx + 600) / cw), k) > 0.4) return 0;           // beds break into blocks
  if (u === 1) t++;
  if (kind === 2 && Math.floor(f) % 7 === 4 && vn(dx / 18, k, 11) > 0.55) t--;  // hairlines in the massive beds
  return t + Math.round((nz(dx >> 1, y >> 1) - 0.5) * 0.9 + (vn(dx / 9, y / 4, 9) - 0.5) * 1.3);
}
const rockArt = memo(() => {
  const ox = 180, oy = 16, w = 320, h = 262, b = px.buf(w, h, ox, oy);
  const g = G0, l = L0;
  const Q = [[-170, g + 16], [-132, g - 42], [-108, 122], [-84, 62], [-74, -16], [136, -16], [128, 6], [92, 16], [62, 30],
    [42, l - 12], [30, l - 2], [12, l + 4], [-8, l + 4], [-26, l - 1], [-40, l + 12], [-46, g + 16]];
  const tn = new Int8Array(w * h).fill(-1), at = (dx, y) => (y + oy) * w + dx + ox;
  for (let y = -oy; y < h - oy; y++) for (let dx = -ox; dx < w - ox; dx++) {
    const [k, f, th, kind] = bedAt(dx, y);
    const e = (hsh(k * 7.3) - 0.5) * [4, 9, 17][kind] + (vn(dx / 7, y / 7, 3) - 0.5) * 3;
    let inside = px.inPoly(Q, dx + 0.5 + e, y + 0.5);
    // the fans' ledge: a notch in the slope with the rock hanging over it, and a slab for a floor
    if (y >= LEDGE - 30 && y <= LEDGE && dx < -53 - (LEDGE - y) * 0.5 + (nz(y, 77) - 0.5) * 3) inside = false;
    const slab = y > LEDGE && y <= LEDGE + 5 && dx >= -100 + (y - LEDGE) && dx < -55;
    if (slab) inside = true;
    if (!inside) {
      // the throat of the tunnel, between the two posts of the portal
      if (dx > -52 && dx < 8 && y > l - 2 && y <= g + 16) tn[at(dx, y)] = 100 + clamp(Math.round(1.2 + (dx + 50) / 40 + (nz(dx >> 1, y >> 1) - 0.5) * 1.2 + (f < 1.5 ? 1 : 0)), 0, 3);
      continue;
    }
    let t = slab ? (y < LEDGE + 3 ? 6 : 1) : bedTone(dx, y, k, f, th, kind);
    if (y > 172) t = Math.round(t * 0.5 + 1.3);                   // quiet behind the play lane
    tn[at(dx, y)] = clamp(t, 0, 6);
  }
  // the dressed stones over the portal's beam
  for (let i = 0; i < 8; i++) {
    const dx = -42 + i * 10, y = l - 10;
    for (let yy = 0; yy < 9; yy++) for (let xx = 0; xx < 10; xx++) { const j = at(dx + xx, y + yy); if (tn[j] >= 0 && tn[j] < 100) tn[j] = xx === 9 || yy === 8 ? 0 : yy < 1 ? 5 : 3 + (hsh(i * 3.3) > 0.5 ? 1 : 0); }
  }
  // cracks; the low ones have lava in them
  const lava = new Uint8Array(w * h), R0 = M8.rng(909);
  for (const [sx, sy, len, drift] of [[-66, -6, 46, -0.25], [-14, 2, 50, 0.3], [44, -10, 34, 0.5], [96, -12, 22, -0.3], [-92, 128, 60, -0.35], [-116, 176, 56, -0.5], [-68, 150, 20, -0.12], [-30, 40, 44, 0.1]]) {
    let x = sx;
    for (let y = sy; y < sy + len; y++) {
      x += (R0() - 0.5) * 1.7 + drift;
      const i = at(Math.round(x), y);
      if (tn[i] < 0 || tn[i] >= 100) continue;
      tn[i] = 0; if (tn[i + 1] >= 0 && tn[i + 1] < 100) tn[i + 1] = Math.min(6, tn[i + 1] + 1);
      if (y > g - 34 && sy > 100) { lava[i] = 1 + (R0() > 0.6 ? 1 : 0); if (R0() > 0.5) lava[i - 1] = 1; }
    }
  }
  // light: lava from the left and below, the cave's violet from the mouth
  for (let y = -oy; y < h - oy; y++) {
    let left = 1e9;
    for (let dx = -ox; dx < w - ox; dx++) {
      const i = at(dx, y), t = tn[i];
      if (t < 0) { if (dx < -40) left = 1e9; continue; }
      if (t >= 100) { px.put(b, dx, y, [I('#15101c'), I('#1b1522'), I('#241c2b'), I('#2e2436')][t - 100]); continue; }
      if (left === 1e9) left = dx;
      if (lava[i]) { px.put(b, dx, y, LAVA[lava[i]]); continue; }
      const d = dx - left, v = clamp(1 - d / 20, 0, 1) * (0.45 + 0.55 * clamp(y / 140, 0, 1)) + (bay(dx + ox, y + oy) - 0.5) * 0.4;
      let c = v > 0.7 ? WARM[clamp(t + 1, 0, 5)] : v > 0.36 ? WARM[clamp(t, 0, 5)] : v > 0.14 ? WARM[clamp(t - 1, 0, 5)] : RK[t];
      if (v <= 0.14 && t >= 4 && d < 64 && bay(dx + ox, y + oy) > 0.45) c = WARM[3];          // bed tops catch the glow further in
      if (dx > -62 && y < g - 14 && v <= 0.14 && !px.inPoly(Q, dx + 9.5, y + 8.5) && bay(dx + ox + 2, y + oy) > 0.3) c = mixI(c, I('#8672c4'), 0.3);
      px.put(b, dx, y, c);
    }
  }
  // ferns where the slope's beds stick out, and two on the fans' ledge: fronds arch out and down from a dark root
  const FERNC = P('#16261c', '#243f22', '#36602c', '#55843a', '#8aa84a');
  const fern = (x0, y0, s, side) => {
    const DX = [1, 0.75, 0.3, -0.25, -0.65], DY = [-0.25, -0.65, -0.95, -0.9, -0.55];
    for (let f = 0; f < 5; f++) {
      const len = Math.round(s * (0.7 + 0.3 * hsh(f * 3.7 + s)));
      for (let k = 1; k <= len; k++) {
        const u = k / len, nx = Math.round(x0 + DX[f] * side * k), ny = Math.round(y0 + DY[f] * k + u * u * s * 0.45);
        px.put(b, nx, ny, FERNC[clamp(4 - Math.floor(u * 2.5) - (f % 2), 1, 4)]);
        if (k % 2 === 0 && k < len) { px.put(b, nx, ny - 1, FERNC[3 - (f % 2)]); px.put(b, nx - side, ny + 1, FERNC[1]); }
      }
    }
    px.rect(b, x0 - 1, y0 - 1, 3, 2, FERNC[0]);
  };
  const edgeAt = y => { for (let dx = -ox; dx < 40; dx++) { const t = tn[at(dx, y)]; if (t >= 0 && t < 100) return dx; } return null; };
  for (const [y, s] of [[34, 11], [96, 14], [140, 12], [184, 15]]) { const dx = edgeAt(y); if (dx !== null) fern(dx + 3, y, s, -1); }
  fern(-99, LEDGE, 11, -1); fern(-57, LEDGE, 10, 1);
  // fallen blocks at the foot of the slope
  for (const [x, y, s] of [[-168, g + 12, 9], [-153, g + 13, 6], [-180, g + 14, 5]]) {
    px.poly(b, [[x - s, y], [x - s + 2, y - s * 0.9], [x + s * 0.5, y - s * 1.1], [x + s, y - s * 0.3], [x + s, y]], RK[2]);
    px.poly(b, [[x - s + 1, y - 1], [x - s + 3, y - s * 0.9 + 1], [x + s * 0.4, y - s * 1.1 + 1], [x, y - 1]], WARM[2]);
    px.line(b, x - s + 3, y - s * 0.9 + 1, x + s * 0.4, y - s * 1.1 + 1, WARM[4]);
  }
  return px.bake(b);
});
function lantern(x, y, k) {
  // brass and warm glass, hung on a short chain; the light breathes slowly
  x = Math.round(x + Math.sin(G.t / 38 + k) * 1.2); y = Math.round(y);
  R(x, y - 5, 1, 5, A.ink);
  RO(x - 3, y, 7, 9, '#7a4a2a'); R(x - 2, y + 2, 5, 5, '#ffd27a'); R(x - 1, y + 3, 3, 3, '#fff3c4'); R(x - 3, y, 7, 2, A.brass); R(x, y + 2, 1, 5, '#a66b3c');
  M8.glow(x + 0.5, y + 4, 17, '#ffb85c', 0.3 + 0.07 * Math.sin(G.t / 45 + k * 2));
}
const portal0 = A.portal;
A.portal = function (x, lintel, ground, dir) {
  if (!on() || lintel !== L0 || Math.round(ground) !== G0) return portal0(x, lintel, ground, dir);
  const X = d => Math.round(x + d * dir);
  const box = (d, y, w, h, c, o) => (o ? RO : R)(dir > 0 ? X(d) : X(d) - w + 1, y, w, h, c);
  ctx.save(); ctx.translate(Math.round(x), 0); ctx.scale(dir, 1); ctx.drawImage(rockArt(), -180, -16); ctx.restore();
  // lava light in the low cracks (slow)
  for (const [d, y, k] of [[-124, 214, 0], [-140, 224, 2]]) M8.glow(X(d), y, 15, '#ff5a1e', 0.2 + 0.09 * Math.sin(G.t / 26 + k));
  // the timber portal: two posts, a beam, knee braces, brass plates
  for (const d of [-54, 2]) { box(d, lintel + 4, 9, ground - lintel + 2, A.wood, true); box(d + 2, lintel + 6, 2, ground - lintel - 2, '#da9a54'); box(d + 6, lintel + 6, 1, ground - lintel - 2, '#38232c'); }
  A.line(X(-46), lintel + 27, X(-30), lintel + 9, 3, '#9b6946'); A.line(X(3), lintel + 27, X(-13), lintel + 9, 3, '#9b6946');
  box(-60, lintel - 2, 77, 10, A.wood, true); box(-58, lintel, 73, 2, '#b87a4c'); box(-58, lintel + 5, 73, 1, '#38232c');
  for (const d of [-52, 6]) { box(d, lintel + 1, 3, 3, A.brass); box(d + 1, lintel + 2, 1, 1, A.cream); }
  for (const d of [-36, -8]) lantern(X(d), lintel + 13, d);
  // the steam whistle that gives the Works its name, on the beam over the outer post
  const wy = lintel - 2;
  box(-54, wy - 8, 5, 8, '#a66b3c', true); box(-53, wy - 7, 1, 6, '#e4ad61');
  box(-58, wy - 25, 12, 18, A.ink); box(-57, wy - 24, 10, 16, '#e4ad61'); box(-56, wy - 23, 2, 14, '#ffe3a2'); box(-49, wy - 23, 2, 14, '#a66b3c');
  box(-56, wy - 17, 8, 3, A.ink); box(-55, wy - 16, 6, 1, '#5a3a2a');
  box(-57, wy - 28, 10, 3, A.ink); box(-56, wy - 28, 8, 1, '#ffe3a2'); box(-54, wy - 31, 4, 3, A.ink); box(-53, wy - 31, 2, 1, A.brass);
  for (let k = 0; k < 5; k++) {
    const f = (G.t * 0.55 + k * 15) % 75;
    ctx.globalAlpha = (1 - f / 75) * 0.55;
    A.disk(X(-52) + (Math.sin((f + k * 9) / 11) * 3 + f * 0.1) * dir, wy - 32 - f * 0.5, 2 + f * 0.075, '#cfede5');
  }
  ctx.globalAlpha = 1;
  // two fans watch from the ledge
  pennant(X(-81), LEDGE, A.red, 5);
  [[-91, 3], [-70, 1]].forEach(([d, v], j) => {
    const hx = X(d), hop = Math.round(Math.max(0, Math.sin((G.t - j * 22) / 15)) * 3);
    M8.hatchling(hx, LEDGE + 1 - hop, G.p.x < hx ? -1 : 1, { v, pose: 'hop', t: G.t + j * 9 });
  });
};
// lanterns on poles along the trestle of the inside lane (behind the rails and the egg cart)
const railY = x => Math.round(groundAt(x) - 8 - 53 * clamp((x - 3785) / 360, 0, 1) * clamp((6680 - x) / 300, 0, 1));
function laneLamps(cx) {
  for (let x = 4935 - 75 * 8; x <= 4935; x += 75) {
    if (x < cx - 30 || x > cx + W + 30) continue;
    const y = railY(x);
    R(x, y - 22, 2, 24, A.wood); R(x - 4, y - 23, 6, 2, A.wood);
    lantern(x - 4, y - 16, x);
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// Hooks. The derby paints Mission 8's valley (L8.vista) as its backdrop, so the stand goes in before the valley's own
// trunks and pod (L8.drawBehind), the far balloon after the valley's far picture (L8.drawBG).
// ---------------------------------------------------------------------------------------------------------------------
const bg0 = L8.drawBG, behind0 = L8.drawBehind, ground0 = DERBY.drawGround;
L8.drawBG = function (cx) { bg0.call(this, cx); if (on()) farBalloon(cx); };
L8.drawBehind = function (cx) { if (on() && cx < 700) stand(cx); behind0.call(this, cx); };
DERBY.drawGround = function (cx) {
  laneLamps(cx);
  ground0.call(this, cx);
  // the start's bunting goes on to the next giant tree
  if (cx < 620) { const y = groundAt(255); garland(345, y - 135, 498, y - 153, 12, 6); }
};
}
