'use strict';
var L11 = L11 || {};
// =====================================================================================================================
// Mission 11 (PREHISTORIC SEAS): the picture. TURTLE BEACH at dawn, the open sea in the morning, the dark SEA CAVE
// with its glowing algae and the tide, MEGALODON LAGOON at sunset with the old Oggle lab on its stilts.
// Pictures are painted with Mission 8's pixel kit into buffers and baked once (a few a frame from the queue, or when
// first needed). Nothing random: noise tables and G.t only.
// Hooks (level11.js calls them): L11.drawBG, drawBehind, drawGround, drawFront, drawOverlay, menuBG, card, bakeSome.
// =====================================================================================================================
{
const Math = globalThis.Math;
const { buf, put, rect, shape, oval, poly, line, capsule, tube, bez, bake, blit } = M8.px;
const I = M8.I, P = M8.P, fbm = M8.fbm, nz = M8.nz, mixI = M8.mixI, glow = M8.glow;
const { PAL, ramp, lit, sprite, layer } = M11;
const { SEA0, SEA1, SEA_Y, CAVE0, CAVE1, LAGOON, BOSS_AT, END } = L11;
const SAND = PAL.SAND, SEA = PAL.SEA;

const QUEUE = [];
function job(f) { let v, done = false; const g = () => { if (!done) { done = true; v = f(); } return v; }; QUEUE.push(g); return g; }
let qi = 0;
L11.bakeSome = function (ms) { const t0 = performance.now(); while (qi < QUEUE.length) { QUEUE[qi++](); if (performance.now() - t0 >= ms) break; } };
L11.sceneWarm = function () {};
const img = (s, x, y) => ctx.drawImage(s.img, Math.round(x) - s.ox, Math.round(y) - s.oy);

// ---------------------------------------------------------------------------------------------------------- painters
const HZ = 150;                                                    // the horizon
function sky(b, h, cols, seed, clouds = 6) {
  shape(b, 0, 0, W, h, () => true, (x, y) => ramp(cols, y / h + (fbm(x / 80, y / 30, seed) - 0.5) * 0.12, x, y));
  for (let i = 0; i < clouds; i++) {
    const cx = 20 + nz(i, seed) * 440, cy = 24 + nz(i, seed + 1) * 60, rx = 20 + nz(i, seed + 2) * 34;
    shape(b, cx - rx, cy - 9, cx + rx, cy + 7, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / 6) ** 2 + (fbm(x / 9, y / 5, i + seed) - 0.5) * 1.1 < 1, (x, y) => y < cy - 1 ? mixI(cols[cols.length - 1], 0xffffff, 0.6) : mixI(cols[Math.floor(cols.length / 2)], 0xffffff, 0.35));
  }
}
function seaBand(b, y0, y1, seed, cols) {
  shape(b, 0, y0, W, y1, () => true, (x, y) => {
    const d = (y - y0) / Math.max(1, y1 - y0);
    let c = ramp(cols, 0.85 - d * 0.55 + (fbm(x / 40, y / 6, seed) - 0.5) * 0.2, x, y);
    if (Math.sin(x / (6 + d * 14) + y * 1.7 + fbm(x / 30, y, seed + 1) * 6) > 0.93) c = mixI(c, 0xffffff, 0.4);
    return c;
  });
  for (let x = 0; x < W; x++) put(b, x, y0, mixI(cols[cols.length - 1], 0xffffff, 0.5));
}
function island(b, cx, base, w, h, col, seed, volcano) {
  shape(b, cx - w, base - h - 4, cx + w, base, (x, y) => {
    const k = (x - cx) / w, top = volcano ? h * Math.max(0, 1 - Math.abs(k) * 1.25) + (Math.abs(k) < 0.14 ? -h * 0.12 : 0) : h * Math.max(0, 1 - k * k);
    return y > base - top - 2 * fbm(x / 6, 0, seed);
  }, (x, y) => mixI(col, 0x000000, (x - cx) / w * 0.12 + 0.06));
}
function fern(b, x, base, h, s, col = I('#1d3a26'), trunk = I('#2a2a1c')) {          // a cycad of the age of reptiles
  line(b, x, base, x + 1, base - h, trunk, 2);
  for (let k = 0; k < 9; k++) {
    const a = -Math.PI / 2 + (k - 4) * 0.36, L = 18 * s + nz(k, x) * 6;
    tube(b, bez([[x, base - h], [x + Math.cos(a) * L * 0.6, base - h + Math.sin(a) * L * 0.6 - 4], [x + Math.cos(a) * L, base - h + Math.sin(a) * L + 8]], 8), 2, 1, col);
  }
}
function oggleLab(b, x, base) {                                    // the old Oggle lab on its stilts
  const G3 = PAL.GUN;
  for (const dx of [-30, -10, 10, 30]) rect(b, x + dx, base - 40, 3, 40, G3[1]);
  lit(b, G3, 4, m => { rect(b, x - 40, base - 52, 80, 14, m); oval(b, x, base - 52, 30, 20, m); });
  shape(b, x - 30, base - 72, x + 30, base - 52, (px, py) => ((px - x) / 22) ** 2 + ((py - base + 52) / 16) ** 2 <= 1 && py < base - 54, (px, py) => ramp(P('#1c5a6a', '#3a9aaa', '#8ae0e8'), 0.4 + (px - x) * -0.02 + (py - base + 60) * -0.04, px, py));
  for (let i = 0; i < 6; i++) rect(b, x - 34 + i * 12, base - 46, 6, 4, I('#ffd060'));
  rect(b, x + 18, base - 96, 2, 26, G3[3]); rect(b, x + 14, base - 98, 10, 3, I('#ff3b30'));
}

// ------------------------------------------------------------------------------------------------- the far pictures
const DAWN = P('#2e2c6a', '#4a3a86', '#7a4c96', '#b45e92', '#e88488', '#ffb890', '#ffe0a8');
const MORN = P('#2a5a9c', '#3c78b8', '#5a98cc', '#86b8dc', '#b8d8ea', '#f2ecd0');
const DUSK = P('#2c1a48', '#4e2258', '#80305e', '#b8445a', '#e2683e', '#f8a040', '#ffd070');
const BEACH_BG = job(() => layer(W, H, b => {
  sky(b, HZ, DAWN, 3);
  island(b, 400, HZ, 80, 52, I('#4a3a6c'), 8, true);
  oggleLab(b, 250, HZ + 6);
  island(b, 90, HZ, 60, 16, I('#3a2e5c'), 9, false);
  seaBand(b, HZ, H, 12, P('#1a2a5a', '#24427a', '#2e6090', '#4a86a8', '#86b8c0', '#f0c8a0'));
}));
const SEA_BG = job(() => layer(W, H, b => {
  sky(b, 138, MORN, 5);
  island(b, 392, 138, 86, 56, I('#4c5e80'), 8, true);
  island(b, 60, 138, 70, 22, I('#3e5a5a'), 9, false);
  for (const [x, h] of [[30, 30], [52, 38], [80, 26], [104, 20]]) fern(b, x, 126, h, 0.7, I('#2e4a44'), I('#2e4a44'));
  seaBand(b, 138, H, 22, SEA);
}));
const DUSK_BG = job(() => layer(W, H, b => {
  sky(b, HZ, DUSK, 9, 4);
  shape(b, 360, 100, 440, HZ, (x, y) => (x - 400) ** 2 + (y - 140) ** 2 < 30 * 30, I('#ffe8a0'));
  island(b, 140, HZ, 60, 26, I('#3a2040'), 11, false);
  seaBand(b, HZ, H, 32, P('#1a1030', '#2a1a48', '#3e2a60', '#6a3c6a', '#b0586a', '#f0a070'));
}));
// the lab on its stilts stands in the lagoon, nearer than the sky: a picture of its own (parallax 0.25)
const LAB = job(() => sprite(110, 110, 55, 104, b => oggleLab(b, 0, 0), { noOut: true }));
const CAVE = P('#0a0e1a', '#121a2a', '#1c283c', '#283a50', '#36506a');
const CAVE_BG = job(() => layer(W, H, b => {
  shape(b, 0, 0, W, H, () => true, (x, y) => ramp(CAVE, 0.3 + (fbm(x / 30, y / 20, 71) - 0.5) * 0.6 + (y / H) * 0.2, x, y));
  for (let i = 0; i < 22; i++) { const x = nz(i, 73) * W, L = 14 + nz(i, 74) * 40; shape(b, x - 7, 0, x + 7, L, (px, py) => Math.abs(px - x) < 7 * (1 - py / L), (px, py) => ramp(CAVE, 0.5 + (px - x) * -0.06, px, py)); }
  for (let i = 0; i < 80; i++) { const x = nz(i, 75) * W, y = 16 + nz(i, 76) * 170; rect(b, x, y, 2, 2, nz(i, 77) > 0.5 ? I('#5af0c8') : I('#4ab8ff')); }
  // the edge of a picture that is tiled: its two ends must meet (they do: everything above wraps by x mod W)
}));

// --------------------------------------------------------------------------------------------- ground tiles (W x 60)
const TILE_H = 60;
const SAND_T = job(() => layer(W, TILE_H, b => {
  shape(b, 0, 0, W, TILE_H, () => true, (x, y) => {
    let c = ramp(SAND, 0.8 - y * 0.009 + (fbm(x / 14, y / 4, 51) - 0.5) * 0.3, x, y);
    if (y < 2) c = SAND[5]; else if (y < 4 && (x + y) % 5 === 0) c = I('#fff6e0');
    return c;
  });
  for (let i = 0; i < 40; i++) { const x = nz(i, 9) * W, y = 6 + nz(i, 10) * 40; rect(b, x, y, 2, 1, SAND[5]); put(b, x + 1, y - 1, SAND[1]); }
  for (let i = 0; i < 8; i++) { const x = nz(i, 19) * (W - 10) + 5, y = 10 + nz(i, 20) * 30; oval(b, x, y, 2, 1, i % 2 ? I('#f4c48e') : I('#fff0d0')); }   // shells
}));
const ROCK = P('#2a2034', '#3e3048', '#5a4660', '#7a6478', '#a08898', '#c8b0b0');
const rockTile = (cols, seed, moss) => job(() => layer(W, TILE_H, b => {
  shape(b, 0, 0, W, TILE_H, () => true, (x, y) => {
    let c = ramp(cols, (y < 3 ? 0.95 : 0.62 - y * 0.008) + (fbm(x / 7, y / 4, seed) - 0.5) * 0.45, x, y);
    if (moss && y < 3 && fbm(x / 10, 0, seed + 3) > 0.5) c = moss;
    return c;
  });
  for (let i = 0; i < 30; i++) { const x = nz(i, seed + 4) * W, y = 8 + nz(i, seed + 5) * 44; line(b, x, y, x + 6 + nz(i, seed + 6) * 10, y + 2, cols[0]); }
}));
const ROCK_T = rockTile(ROCK, 81, I('#4a7a4a'));
const CAVE_T = rockTile(P('#121a2a', '#1c283c', '#283a50', '#36506a', '#4a6884', '#6a8aa4'), 85, I('#2a8a78'));
const WATER_T = job(() => layer(W, TILE_H, b => {
  shape(b, 0, 0, W, TILE_H, () => true, (x, y) => {
    let c = ramp(SEA, 0.8 - y / 70 + (fbm(x / 14, y / 4, 31) - 0.5) * 0.3, x, y, 0.7);
    if (y > 3 && Math.sin(x / 9 + y * 1.3 + fbm(x / 20, y / 3, 33) * 5) > 0.94) c = mixI(c, I('#6ccac8'), 0.6);
    return c;
  });
}));
// which ground is where
const JETTY0 = 1830;
const matAt = x => x < JETTY0 ? 0 : x < SEA0 ? 1 : x < SEA1 ? 2 : x < CAVE1 - 30 ? 3 : 1;

// ---------------------------------------------------------------------------------------------------- small pictures
const CYCADS = [0, 1, 2].map(k => job(() => sprite(70, 110, 35, 106, b => fern(b, 0, 0, 50 + k * 18, 1.1 + k * 0.15, [I('#1d3a26'), I('#24462c'), I('#2a5032')][k], I('#3a2a1c')), { noOut: true })));
const STALAG = [0, 1].map(k => job(() => sprite(40, 80, 20, 76, b => {
  const h = 40 + k * 26;
  shape(b, -14, -h, 14, 0, (x, y) => Math.abs(x) < 14 * (y + h) / h * (0.6 + 0.4 * fbm(y / 6, k, 90)), (x, y) => ramp(CAVE.concat([I('#4a6884')]), 0.6 + x * -0.05 + (fbm(x / 4, y / 6, 91) - 0.5) * 0.4, x, y));
  for (let i = 0; i < 3; i++) rect(b, -6 + i * 5, -h * (0.3 + 0.2 * i), 2, 2, i % 2 ? I('#5af0c8') : I('#4ab8ff'));
}, { noOut: true })));
const DRIP = [0, 1, 2].map(k => job(() => sprite(30, 70, 15, 0, b => {
  const h = 26 + k * 18;
  shape(b, -12, 0, 12, h, (x, y) => Math.abs(x) < 12 * (1 - y / h) * (0.6 + 0.4 * fbm(y / 6, k, 92)), (x, y) => ramp(CAVE, 0.45 + x * -0.05, x, y));
}, { noOut: true })));
const BUOY = job(() => sprite(24, 40, 12, 36, b => {
  lit(b, PAL.RED, 3, m => { oval(b, 0, -6, 7, 6, m); rect(b, -2, -20, 4, 14, m); });
  rect(b, -6, -8, 12, 2, I('#fff6de')); rect(b, 2, -32, 1, 12, PAL.GUN[3]); poly(b, [[3, -32], [11, -29], [3, -26]], I('#ffe066'));
}));
const SHELL = job(() => sprite(34, 28, 17, 24, b => {
  lit(b, PAL.SHELL, 4, m => shape(b, -14, -20, 14, 0, (x, y) => (x / 14) ** 2 + ((y + 2) / 18) ** 2 <= 1 && y < 0, m));
  for (let j = -3; j <= 3; j++) line(b, j * 1.5, -1, j * 4.5, -18 + Math.abs(j) * 1.6, PAL.SHELL[1]);
  rect(b, -15, -2, 30, 3, PAL.SHELL[2]); rect(b, -15, -2, 30, 1, PAL.SHELL[4]);
}));
const BARREL = job(() => sprite(26, 30, 13, 26, b => {
  lit(b, PAL.BRONZE, 4, m => rect(b, -8, -22, 16, 22, m));
  for (const y of [-19, -11, -3]) rect(b, -9, y, 18, 2, PAL.GUN[2]);
  rect(b, -3, -16, 6, 6, I('#e24a40')); rect(b, -1, -15, 2, 4, 0xffffff); rect(b, -2, -13, 4, 1, 0xffffff);
}));
L11.shellSpr = () => SHELL(); L11.barrelSpr = () => BARREL();
const ROCKFACE = job(() => sprite(150, H + 10, 20, H, b => {           // the cave's mouth: a cliff with the arch cut in
  shape(b, -20, -H, 130, 0, (x, y) => {
    const arch = ((x - 70) / 70) ** 2 + ((y + 30) / 96) ** 2 < 1 && y > -126;
    return !arch && (x > -10 + 10 * fbm(y / 20, 0, 95) || y < -150);
  }, (x, y) => ramp(ROCK, 0.5 + (fbm(x / 9, y / 7, 96) - 0.5) * 0.6 - (x > 0 ? 0.1 : 0), x, y));
  for (let i = 0; i < 14; i++) { const x = nz(i, 97) * 120, y = -H + 10 + nz(i, 98) * 120; rect(b, x, y, 3, 2, I('#4a7a4a')); }
}, { noOut: true }));

// -------------------------------------------------------------------------------------------------------- the hooks
// the outdoor picture for the camera: dawn on the beach, morning at sea, sunset at the lagoon; cross-fades between
function outdoor(cx) {
  const mid = cx + W / 2;
  if (mid < SEA0 - 200) { img(BEACH_BG(), 0, 0); return; }
  if (mid < SEA0 + 200) { img(BEACH_BG(), 0, 0); ctx.save(); ctx.globalAlpha = clamp((mid - SEA0 + 200) / 400, 0, 1); img(SEA_BG(), 0, 0); ctx.restore(); return; }
  if (mid < CAVE1) { img(SEA_BG(), 0, 0); return; }
  img(DUSK_BG(), 0, 0);
  glow(400, 140, 60, '#ffb060', 0.35);
  img(LAB(), 260 - (cx - BOSS_AT) * 0.25, 214);                    // the lab drifts slowly: x 260 on the screen at the boss
}
L11.drawBG = function (cx) {
  outdoor(cx);
  // inside the cave: its dark wall from the mouth to the way out
  const a = Math.max(0, Math.round(CAVE0 + 60 - cx)), z = Math.min(W, Math.round(CAVE1 - 20 - cx));
  if (z > a) {
    ctx.save(); ctx.beginPath(); ctx.rect(a, 0, z - a, H); ctx.clip();
    const off = ((cx * 0.3) % W + W) % W, t = CAVE_BG().img;
    ctx.drawImage(t, -Math.round(off), 0); ctx.drawImage(t, W - Math.round(off), 0);
    // daylight at the mouth behind
    glow(CAVE0 + 60 - cx + 20, 150, 80, '#bfe8ff', 0.18);
    ctx.restore();
  }
};

L11.drawBehind = function (cx) {
  const on = (x, m = 80) => x > cx - m && x < cx + W + m;
  // the beach and the lagoon's shore: cycads
  for (let i = 0; i < 40; i++) {
    const x = 60 + i * 150 + Math.floor(nz(i, 40) * 80);
    if (x > JETTY0 - 40 && x < LAGOON + 40 || x > END || !on(x, 60) || nz(i, 41) < 0.25) continue;
    img(CYCADS[i % 3](), x, groundAt(x) + 3);
  }
  // the jetty's posts and the rope
  if (on(1900, 120)) { for (const x of [1852, 1900, 1948]) { R(x, 200, 4, 16, '#5c3a18'); R(x, 200, 1, 16, '#86561e'); } R(1852, 202, 100, 1, '#c09a70'); }
  // buoys and floating weed at sea
  if (cx + W > SEA0 && cx < SEA1) {
    for (let i = Math.floor((cx - 40) / 330); i * 330 < cx + W + 40; i++) {
      const x = i * 330 + 120;
      if (x < SEA0 + 100 || x > SEA1 - 60) continue;
      if (i % 2) img(BUOY(), x, SEA_Y + 2 + Math.round(Math.sin(G.t / 18 + i) * 1.5));
      else for (let k = 0; k < 5; k++) { ctx.fillStyle = k % 2 ? '#2a7c68' : '#46a07c'; ctx.fillRect(x + k * 5 - 12, SEA_Y - 1 + (k % 2), 6, 2); }
    }
  }
  // the cave: stalagmites by the ledges, the mouth's cliff
  if (cx + W > CAVE0 && cx < CAVE1) {
    for (let i = Math.floor((cx - 40) / 210); i * 210 < cx + W + 40; i++) {
      const x = i * 210 + 50 + Math.floor(nz(i, 50) * 60);
      if (x < CAVE0 + 120 || x > CAVE1 - 120 || nz(i, 51) < 0.35) continue;
      img(STALAG[i % 2](), x, groundAt(x) + 3);
    }
  }
  if (on(CAVE0 + 60, 200)) img(ROCKFACE(), CAVE0 + 40, H + 4);
  if (on(CAVE1 - 30, 200)) { ctx.save(); ctx.translate(Math.round(CAVE1 - 10), 0); ctx.scale(-1, 1); img(ROCKFACE(), 0, H + 4); ctx.restore(); }
  if (L11.sea) L11.sea.drawBehind(cx);
};

L11.drawGround = function (cx) {
  const x0 = Math.floor(cx / 4) * 4 - 4, tiles = [SAND_T().img, ROCK_T().img, WATER_T().img, CAVE_T().img];
  const fills = ['#6a3a1c', '#2a2034', '#06223c', '#0a0e1a'];
  for (let x = x0; x < cx + W + 4; x += 4) {
    const m = matAt(x), gy = Math.round(groundAt(x + 2)), sx = m === 2 ? (((x + Math.floor(G.t * 0.3)) % W) + W) % W : ((x % W) + W) % W;
    ctx.drawImage(tiles[m], sx, 0, 4, TILE_H, x, gy, 4, TILE_H);
    if (gy + TILE_H < H) { ctx.fillStyle = fills[m]; ctx.fillRect(x, gy + TILE_H, 4, H - gy - TILE_H); }
  }
  // the sea's surface: a bright line, little waves running along it
  if (cx + W > SEA0 && cx < SEA1) {
    const a = Math.max(cx - 4, SEA0), z = Math.min(cx + W + 4, SEA1);
    ctx.fillStyle = '#d8f6f4'; ctx.fillRect(Math.round(a), SEA_Y, Math.round(z - a), 1);
    ctx.fillStyle = 'rgba(216,246,244,0.55)';
    for (let i = Math.floor(a / 22); i * 22 < z; i++) { const x = i * 22 + ((G.t * 0.5 + nz(i, 60) * 22) % 22); ctx.fillRect(Math.round(x), SEA_Y - 1, 6, 1); ctx.fillRect(Math.round(x) + 9, SEA_Y + 3 + (i % 3), 5, 1); }
  }
};

// ring painting (over everybody), as Mission 8's
function paintRing(x, y, r, fast) {
  const on = Math.floor(G.t / (fast ? 3 : 5)) % 2 === 0, n = Math.max(12, Math.round(r * 1.6));
  ctx.fillStyle = 'rgba(20,8,14,0.4)'; ctx.fillRect(x - Math.round(r * 0.6), y - 1, Math.round(r * 0.6) * 2 + 1, 2);
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, px = Math.round(x + Math.cos(a) * r), py = Math.round(y - 1 + Math.sin(a) * r * 0.3);
    ctx.fillStyle = (i % 2 === 0) === on ? '#ff3b30' : '#ffe066'; ctx.fillRect(px, py - 1, 2, 2);
  }
}
L11.drawFront = function (cx) {
  // the cave's ceiling hanging in front, and its tide
  const a = Math.max(0, Math.round(CAVE0 + 70 - cx)), z = Math.min(W, Math.round(CAVE1 - 30 - cx));
  if (z > a) {
    ctx.save(); ctx.beginPath(); ctx.rect(a, 0, z - a, H); ctx.clip();
    const off = cx * 1.15;
    for (let i = Math.floor((off - 40) / 90); i * 90 < off + W + 40; i++) { if (nz(i, 61) < 0.3) continue; img(DRIP[((i % 3) + 3) % 3](), i * 90 + Math.floor(nz(i, 62) * 50) - off, -2); }
    const ty = Math.round(L11.tideY ? L11.tideY() : 268);
    if (ty < H) {
      ctx.fillStyle = 'rgba(20,90,100,0.72)'; ctx.fillRect(0, ty, W, H - ty);
      ctx.fillStyle = '#b8f0dc'; for (let x = 0; x < W; x += 4) ctx.fillRect(x, ty + Math.round(Math.sin((x + cx) / 7 + G.t / 9) * 1.2), 4, 1);
      ctx.fillStyle = 'rgba(184,240,220,0.35)'; for (let i = 0; i < 12; i++) ctx.fillRect(Math.round(((i * 53 + G.t * 0.4 + cx * 0.2) % (W + 20)) - 10), ty + 5 + (i % 4) * 4, 10, 1);
    }
    ctx.restore();
  }
  // the lagoon's water in front of its rocks
  if (cx + W > LAGOON - 40) {
    const x0 = Math.max(0, Math.round(LAGOON - 40 - cx)), y = L11.LAGOON_WATER || 250;
    ctx.fillStyle = 'rgba(58,26,72,0.78)'; ctx.fillRect(x0, y, W - x0, H - y);
    ctx.fillStyle = '#ffe0c0'; for (let x = x0; x < W; x += 4) ctx.fillRect(x, y + Math.round(Math.sin((x + cx) / 8 + G.t / 10) * 1.2), 4, 1);
    ctx.fillStyle = 'rgba(255,208,160,0.4)'; for (let i = 0; i < 10; i++) { const x = Math.round(((i * 61 + G.t * 0.3) % (W + 20)) - 10); if (x > x0) ctx.fillRect(x, y + 6 + (i % 3) * 5, 12, 1); }
  }
  // the beach's ferns in front
  if (cx < JETTY0) {
    const off = cx * 1.3;
    for (let i = Math.floor((off - 60) / 190); i * 190 < off + W + 60; i++) { if (nz(i, 70) < 0.35) continue; const sx = i * 190 + Math.floor(nz(i, 71) * 90) - off; if (cx + sx > JETTY0 - 100) continue; img(CYCADS[((i % 3) + 3) % 3](), sx, H + 40); }
  }
  // the landing rings, over everybody
  const rings = L11.takeRings();
  if (rings.length) { ctx.save(); ctx.translate(-Math.round(cx), 0); for (const q of rings) paintRing(q[0], q[1], q[2], q[3]); ctx.restore(); }
};

L11.drawOverlay = function (cx) {
  const mid = cx + W / 2;
  if (mid > SEA0 && mid < CAVE0) {
    // sun glints on the water
    for (let i = 0; i < 14; i++) { const x = (hsh(i * 3.7) * W + G.t * 0.2 * (1 + i % 3)) % W, y = 150 + hsh(i * 9.1) * 60; if (Math.floor(G.t / 10 + i) % 4 === 0) { ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(Math.round(x), Math.round(y), 2, 1); } }
  } else if (mid >= CAVE0 && mid < CAVE1) {
    // drips falling from the ceiling
    for (let i = 0; i < 6; i++) { const u = ((G.t + i * 53) % 120) / 120, x = Math.round(hsh(i * 7.7 + Math.floor((G.t + i * 53) / 120)) * W), y = Math.round(20 + u * 200); ctx.fillStyle = 'rgba(184,240,220,0.7)'; ctx.fillRect(x, y, 1, 3); }
  }
  if (L11.paintTip) L11.paintTip(cx);
};

// ---------------------------------------------------------------------------------------------------------------------
// The mission card and the hero select backdrop (no G.p, no LV, no groundAt)
// ---------------------------------------------------------------------------------------------------------------------
function still(t) {
  img(BEACH_BG(), 0, 0);
  ctx.drawImage(SAND_T().img, 0, GROUND - 6);
  ctx.fillStyle = '#6a3a1c'; ctx.fillRect(0, GROUND - 6 + TILE_H, W, H);
  img(CYCADS[2](), 30, GROUND + 3); img(CYCADS[0](), 450, GROUND + 3);
  L11.drawPaddles(360, 206 + Math.round(Math.sin(t / 16) * 1.5), -1, Math.floor(t / 30) % 2, 0);
}
L11.menuBG = function () { still(G.t || 0); L11.bakeSome(4); };
L11.card = function (x, y, w, h) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.translate(x - 150, y + h - 12 - GROUND);
  const F = FLASH, t = G.t || 0; FLASH = false;
  ctx.fillStyle = '#2e2c6a'; ctx.fillRect(150, -200, w, 200);
  still(t);
  M11.put(M11.spr.clawbot(Math.floor(t / 50) % 3 === 2, false, Math.floor(t / 12) % 2), 268, GROUND - 5, -1);
  blit(M11.spr.baby(0, 0), 226, GROUND - 7); blit(M11.spr.cage(false), 228, GROUND - 5);
  drawHero(HEROES[G.hero || 0], 188, GROUND - 6, 1, { pose: 'idle', aim: 'fwd', t });
  FLASH = F;
  ctx.restore();
  L11.bakeSome(typeof STORY !== 'undefined' && STORY.briefing && STORY.briefing() ? 10 : 5);
};
}
