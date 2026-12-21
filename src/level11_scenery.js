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
function seaBand(b, y0, y1, seed, cols, w = W) {
  shape(b, 0, y0, w, y1, () => true, (x, y) => {
    const d = (y - y0) / Math.max(1, y1 - y0);
    let c = ramp(cols, 0.85 - d * 0.55 + (fbm(x / 40, y / 6, seed) - 0.5) * 0.2, x, y);
    if (Math.sin(x / (6 + d * 14) + y * 1.7 + fbm(x / 30, y, seed + 1) * 6) > 0.93) c = mixI(c, 0xffffff, 0.4);
    return c;
  });
  for (let x = 0; x < w; x++) put(b, x, y0, mixI(cols[cols.length - 1], 0xffffff, 0.5));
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
// every outdoor picture is three layers: the sky (still), the far islands (parallax 0.08, two screens wide, tiled) and
// the near sea with its islands and rocks (parallax 0.22, two screens wide, tiled)
const W2 = W * 2;
function seaStack(b, x, base, w, h, cols, seed, arch) {           // a sea stack: a tall rock, maybe with an arch
  shape(b, x - w, base - h, x + w, base, (px, py) => {
    const k = (py - (base - h)) / h, half = w * (0.55 + 0.45 * k) + (fbm(px / 5, py / 7, seed) - 0.5) * 6;
    const hole = arch && ((px - x) / (w * 0.45)) ** 2 + ((py - base) / (h * 0.42)) ** 2 < 1;
    return Math.abs(px - x) < half && !hole;
  }, (px, py) => ramp(cols, 0.62 - (px - x) / (w * 2.2) + (fbm(px / 4, py / 3, seed + 1) - 0.5) * 0.35, px, py));
  for (let i = 0; i < 4; i++) rect(b, x - w * 0.5 + nz(i, seed) * w, base - h + 4 + i * 5, 4, 1, cols[cols.length - 1]);
  for (let i = 0; i < 3; i++) { const fx = x - w * 0.3 + i * w * 0.3; fern(b, fx, base - h + 2, 6 + i * 2, 0.45, I('#2e4a3a'), I('#2e3a2a')); }
}
function farIsles(b, cols, volcanoCol, hz, seed) {
  island(b, 160, hz, 120, 60, volcanoCol, seed, true);
  island(b, 620, hz, 90, 26, cols[0], seed + 1, false);
  island(b, 820, hz, 60, 14, cols[1], seed + 2, false);
  island(b, 360, hz, 50, 12, cols[1], seed + 3, false);
}
const STORM = P('#141826', '#1e2434', '#2a3246', '#3a4458', '#525c70', '#747e90');
const SKIES = {
  beach: job(() => layer(W, H, b => { sky(b, HZ, DAWN, 3, 7); shape(b, 300, 92, 360, HZ, (x, y) => (x - 330) ** 2 + (y - 128) ** 2 < 22 * 22, I('#ffe8b8')); })),
  sea: job(() => layer(W, H, b => { sky(b, 138, MORN, 5, 8); })),
  storm: job(() => layer(W, H, b => {
    sky(b, 140, STORM, 41, 0);
    for (let i = 0; i < 9; i++) { const cx = nz(i, 42) * W, cy = 20 + nz(i, 43) * 70, rx = 40 + nz(i, 44) * 60; shape(b, cx - rx, cy - 16, cx + rx, cy + 14, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / 12) ** 2 + (fbm(x / 14, y / 6, i + 45) - 0.5) * 1.2 < 1, (x, y) => ramp(STORM, 0.25 + (cy - y) * 0.02 + (fbm(x / 9, y / 4, i) - 0.5) * 0.3, x, y)); }
  })),
  dusk: job(() => layer(W, H, b => { sky(b, HZ, DUSK, 9, 4); shape(b, 360, 100, 440, HZ, (x, y) => (x - 400) ** 2 + (y - 140) ** 2 < 30 * 30, I('#ffe8a0')); }))
};
const FARS = {
  beach: job(() => layer(W2, H, b => farIsles(b, P('#3a2e5c', '#4a3c6c'), I('#4a3a6c'), HZ, 8))),
  sea: job(() => layer(W2, H, b => farIsles(b, P('#3e5a5a', '#5a7286'), I('#4c5e80'), 138, 18))),
  storm: job(() => layer(W2, H, b => farIsles(b, P('#1e2636', '#2a3446'), I('#262e40'), 140, 28))),
  dusk: job(() => layer(W2, H, b => farIsles(b, P('#3a2040', '#4a2a52'), I('#3a2040'), HZ, 38)))
};
const NEARS = {
  beach: job(() => layer(W2, H - HZ, b => {
    b.oy = -HZ;
    seaBand(b, HZ, H, 12, P('#1a2a5a', '#24427a', '#2e6090', '#4a86a8', '#86b8c0', '#f0c8a0'), W2);
    seaStack(b, 120, HZ + 12, 16, 40, P('#2a2440', '#3c3256', '#584a70', '#7a6a8c'), 51, true);
    seaStack(b, 700, HZ + 8, 10, 26, P('#2a2440', '#3c3256', '#584a70', '#7a6a8c'), 52, false);
  })),
  sea: job(() => layer(W2, H - 138, b => {
    b.oy = -138;
    seaBand(b, 138, H, 22, SEA, W2);
    seaStack(b, 240, 150, 18, 50, P('#24404a', '#34606a', '#4c808a', '#78a8aa'), 53, true);
    seaStack(b, 300, 146, 8, 24, P('#24404a', '#34606a', '#4c808a', '#78a8aa'), 54, false);
    seaStack(b, 760, 148, 12, 34, P('#24404a', '#34606a', '#4c808a', '#78a8aa'), 55, false);
  })),
  storm: job(() => layer(W2, H - 140, b => {
    b.oy = -140;
    seaBand(b, 140, H, 32, P('#0c1420', '#14202e', '#1e3040', '#2e4656', '#4a6676', '#8aa4b0'), W2);
    seaStack(b, 420, 152, 16, 44, P('#141a26', '#202838', '#2e3a4c', '#465468'), 56, true);
  })),
  dusk: job(() => layer(W2, H - HZ, b => {
    b.oy = -HZ;
    seaBand(b, HZ, H, 32, P('#1a1030', '#2a1a48', '#3e2a60', '#6a3c6a', '#b0586a', '#f0a070'), W2);
    seaStack(b, 560, HZ + 10, 14, 36, P('#20142c', '#301e3e', '#462c54', '#6a4470'), 57, false);
  }))
};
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
// far lightning in a storm: a thin bolt down to the sea and a faint lift of the sky (15 %), about once in four
// seconds, 6 frames: far under the limit for flashing pictures
function skyBolt(k) {
  if (k < 0.5) return;
  const n = Math.floor(G.t / 240), t = G.t % 240;
  if (t > 6) return;
  const x0 = 60 + hsh(n * 3.1) * 360;
  ctx.save(); ctx.globalAlpha = 0.15 * k; ctx.fillStyle = '#e8f0ff'; ctx.fillRect(0, 0, W, 140); ctx.restore();
  ctx.fillStyle = '#f4f8ff'; let x = x0;
  for (let y = 20; y < 140; y += 6) { const nx = x + (hsh(n * 7 + y) - 0.5) * 10; ctx.fillRect(Math.round(Math.min(x, nx)), y, Math.max(1, Math.round(Math.abs(nx - x))), 1); ctx.fillRect(Math.round(nx), y, 1, 6); x = nx; }
}
// the outdoor picture for the camera: dawn on the beach, morning at sea, sunset at the lagoon; cross-fades between
const NEAR_Y = { beach: HZ, sea: 138, storm: 140, dusk: HZ };
function tiled(t, off, y) { const o = ((off % t.w) + t.w) % t.w; ctx.drawImage(t.img, -Math.round(o), y); if (t.w - o < W) ctx.drawImage(t.img, Math.round(t.w - o), y); }
// the volcano's smoke, slow puffs rising from its crater (far layer, x 160 in it)
function smoke(off, hz, col) {
  const vx = ((160 - off) % W2 + W2) % W2, x0 = vx > W + 60 ? vx - W2 : vx;
  for (let i = 0; i < 9; i++) {
    const u = ((G.t * 0.35 + i * 40) % 360) / 360, r = 5 + u * 22, x = x0 + u * 46 + Math.sin(u * 5 + i) * 4, y = hz - 62 - u * 70;
    ctx.globalAlpha = 0.5 * (1 - u); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(Math.round(x), Math.round(y), r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  glow(x0, hz - 58, 14, '#ff7a3a', 0.45 + 0.1 * Math.sin(G.t / 13));
}
// a flock of pterosaurs far away: little V wings, flapping
function flock(cx, y0, n, col) {
  ctx.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const x = ((i * 37 + G.t * (0.25 + (i % 3) * 0.05) - cx * 0.05) % (W + 80) + W + 80) % (W + 80) - 40, y = y0 + (i % 4) * 9 + Math.sin(G.t / 40 + i) * 3;
    const up = Math.floor(G.t / 9 + i) % 2;
    ctx.fillRect(Math.round(x) - 3, Math.round(y) - up, 3, 1); ctx.fillRect(Math.round(x) + 1, Math.round(y) - up, 3, 1); ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
}
function scene(key, cx, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  img(SKIES[key](), 0, 0);
  const fo = cx * 0.08;
  tiled(FARS[key](), fo, 0);
  if (key === 'beach' || key === 'sea') smoke(fo, NEAR_Y[key], key === 'beach' ? '#6a5a7a' : '#8a96a8');
  if (key === 'beach' || key === 'sea') flock(cx, key === 'beach' ? 54 : 40, 7, key === 'beach' ? '#3a2a4a' : '#3a4a60');
  const no = cx * 0.22;
  tiled(NEARS[key](), no, NEAR_Y[key]);
  if (key === 'beach') {                                           // the Oggle lab on its stilts, on the near rocks
    const lx = ((330 - no) % W2 + W2) % W2, x = lx > W + 80 ? lx - W2 : lx;
    img(LAB(), x, HZ + 8);
    if (Math.floor(G.t / 6) % 23 === 0) { ctx.fillStyle = '#e8fcff'; ctx.fillRect(Math.round(x) + 19, HZ - 100, 1, 6); ctx.fillRect(Math.round(x) + 17, HZ - 96, 1, 3); }
  }
  ctx.restore();
}
// the outdoor picture for the camera: dawn on the beach, morning at sea, a storm before the cave, dusk (or the
// boss's storm) at the lagoon; cross-fades between
let STORMNOW = 0;
function outdoor(cx) {
  const mid = cx + W / 2, fade = (x, w) => clamp((mid - x) / w + 0.5, 0, 1);
  STORMNOW = 0;
  if (mid < SEA0 + 200) { scene('beach', cx, 1); scene('sea', cx, fade(SEA0, 400)); return; }
  if (mid < CAVE1 - 400) { const k = fade(SEA1 - 700, 500); STORMNOW = mid < CAVE0 ? k : 0; scene('sea', cx, 1); scene('storm', cx, k); skyBolt(k); if (L11.weather) L11.weather(cx, k, 0); return; }
  const st = L11.stormK ? L11.stormK() : 0;
  STORMNOW = st; skyBolt(st);
  scene('dusk', cx, 1); scene('storm', cx, st);
  glow(400, 140, 60, '#ffb060', 0.35 * (1 - st));
  img(LAB(), 260 - (cx - BOSS_AT) * 0.25, 214);                    // the lab drifts slowly: x 260 on the screen at the boss
  if (L11.weather) L11.weather(cx, st, 1 - st);                    // scud, swells, a waterspout; the sun's path at dusk (src/level11_weather.js)
}
L11.drawBG = function (cx) {
  L11.markRings();
  outdoor(cx);
  // inside the cave: its dark wall from the mouth to the way out
  const a = Math.max(0, Math.round(CAVE0 + 60 - cx)), z = Math.min(W, Math.round(CAVE1 - 20 - cx));
  if (z > a) {
    ctx.save(); ctx.beginPath(); ctx.rect(a, 0, z - a, H); ctx.clip();
    const off = ((cx * 0.3) % W + W) % W, t = CAVE_BG().img;
    ctx.drawImage(t, -Math.round(off), 0); ctx.drawImage(t, W - Math.round(off), 0);
    { const pt = PIPE().img, po = ((cx * 0.6) % W + W) % W; ctx.drawImage(pt, -Math.round(po), 8); ctx.drawImage(pt, W - Math.round(po), 8);
      for (let i = 0; i < 4; i++) { const lx = ((90 + i * 160 - cx * 0.6) % (W * 1) + W) % W; glow(lx, 34, 10, Math.floor(G.t / 30 + i) % 2 ? '#ff5a3a' : '#ffb060', 0.5); } }
    // daylight at the mouth behind
    glow(CAVE0 + 60 - cx + 20, 150, 80, '#bfe8ff', 0.18);
    ctx.restore();
  }
};

// ---------------------------------------------------------------------------------------------- the richer props
const WOOD = P('#2a160c', '#43240f', '#643818', '#8a5426', '#b07a3c', '#d4a464');
const WRECK = job(() => sprite(210, 120, 105, 112, b => {        // an old ship on its side in the sand, mast broken
  shape(b, -96, -70, 92, 0, (x, y) => { const k = x / 96; return y > -62 + 30 * k * k - (x > 60 ? (x - 60) * 0.8 : 0) && y > -70 + (x < -80 ? (-80 - x) * 2 : 0); },
    (x, y) => { const plank = Math.floor((y + 70) / 7); let c = ramp(WOOD, 0.35 + (plank % 2) * 0.1 + (nz(Math.floor(x / 23), plank) - 0.5) * 0.25 - (y + 62) * -0.004, x, y); if ((y + 70) % 7 === 0) c = WOOD[0]; return c; });
  for (let i = 0; i < 7; i++) { const x = -70 + i * 22; rect(b, x, -48 + (x / 96) ** 2 * 30, 2, 40, WOOD[1]); }
  shape(b, -40, -44, 10, -14, (x, y) => ((x + 15) / 22) ** 2 + ((y + 28) / 12) ** 2 < 1, WOOD[0]);   // a hole in the hull
  for (let i = 0; i < 5; i++) rect(b, -36 + i * 9, -40 + (i % 2) * 6, 7, 2, WOOD[2]);
  line(b, 20, -56, 70, -108, WOOD[2], 4); line(b, 20, -56, 70, -108, WOOD[4], 1);                      // the mast
  shape(b, 40, -104, 100, -64, (x, y) => y > -104 + (x - 40) * 0.2 && x < 96 - (y + 104) * 0.3 && nz(Math.floor(x / 5), Math.floor(y / 6)) > 0.18, (x, y) => ramp(CREAMS, 0.4 + (fbm(x / 8, y / 8, 77) - 0.5) * 0.6, x, y));
  for (let i = 0; i < 12; i++) { const x = -90 + nz(i, 78) * 170, y = -10 - nz(i, 79) * 40; oval(b, x, y, 2, 1, I('#3a6a3a')); }   // weed
  for (let i = 0; i < 8; i++) { const x = -80 + nz(i, 80) * 150; rect(b, x, -3 - nz(i, 81) * 4, 5, 2, PAL.CREAM[3]); }   // barnacles
}, { noOut: false }));
const CREAMS = P('#7a6a50', '#a8946e', '#d4c09a', '#f0e4c4');
const BEACHROCK = [0, 1, 2].map(k => job(() => sprite(90, 60, 45, 56, b => {
  const w = [34, 26, 40][k], h = [30, 22, 18][k];
  shape(b, -w, -h, w, 0, (x, y) => ((x / w) ** 2 + ((y + h * 0.1) / h) ** 2) + (fbm(x / 7, y / 6, 90 + k) - 0.5) * 0.5 < 1, (x, y) => ramp(ROCK, 0.6 - (x + y) / (w * 3) + (fbm(x / 5, y / 4, 93 + k) - 0.5) * 0.4, x, y));
  for (let i = 0; i < 9; i++) { const x = -w * 0.8 + nz(i, 94 + k) * w * 1.6, y = -h * 0.3 - nz(i, 97 + k) * h * 0.5; rect(b, x, y, 2, 2, PAL.CREAM[3]); }
  for (let x = -w; x < w; x += 2) { const y = -3 - Math.abs(Math.sin(x * 0.4)) * 3; rect(b, x, y, 2, 4, I('#2e6a40')); }          // weed at its foot
  if (k === 2) { oval(b, w * 0.4, -h + 4, 8, 3, I('#3a8ab0')); rect(b, w * 0.3, -h + 3, 3, 1, I('#ff7a5a')); rect(b, w * 0.3 + 1, -h + 2, 1, 3, I('#ff7a5a')); }   // a tide pool, a starfish
}, { noOut: false })));
const TREEFERN = [0, 1].map(k => job(() => sprite(110, 170, 55, 166, b => {   // a tree fern, older than the dinosaurs
  const h = [120, 150][k];
  for (let y = 0; y < h; y += 1) { const x = Math.sin(y / 40 + k) * 4; rect(b, x - 3, -y, 6, 1, (y % 6 < 2) ? I('#3a2416') : I('#5a3a22')); }
  const tx = Math.sin(h / 40 + k) * 4;
  for (let i = 0; i < 12; i++) {
    const a = -Math.PI / 2 + (i - 5.5) * 0.3, L = 34 + nz(i, k) * 14;
    const pts = bez([[tx, -h], [tx + Math.cos(a) * L * 0.5, -h + Math.sin(a) * L * 0.5 - 8], [tx + Math.cos(a) * L, -h + Math.sin(a) * L + 18]], 12);
    for (let j = 0; j < pts.length - 1; j++) { line(b, pts[j][0], pts[j][1], pts[j + 1][0], pts[j + 1][1], I('#1f4a24')); if (j > 1) { line(b, pts[j][0], pts[j][1], pts[j][0] - 4, pts[j][1] + 4, I(j % 2 ? '#2e6a30' : '#3e8a3a')); line(b, pts[j][0], pts[j][1], pts[j][0] + 4, pts[j][1] + 4, I(j % 2 ? '#2e6a30' : '#3e8a3a')); } }
  }
  oval(b, tx, -h, 5, 4, I('#3a2416'));
}, { noOut: true })));
const CRATE = job(() => sprite(36, 36, 18, 32, b => {             // an Oggle supply crate, its lamp blinks (drawn live)
  lit(b, PAL.GUN, 4, m => rect(b, -14, -24, 28, 24, m));
  rect(b, -14, -24, 28, 3, PAL.GUN[4]); for (const x of [-12, 10]) rect(b, x, -21, 2, 21, PAL.GUN[1]);
  rect(b, -6, -16, 12, 8, I('#ffd060')); rect(b, -5, -15, 10, 6, I('#c08a00')); rect(b, -3, -14, 6, 4, I('#2a1a0a'));   // the Oggle eye
}, { noOut: false }));
const CRYSTAL = [0, 1, 2].map(k => job(() => sprite(60, 60, 30, 56, b => {   // a cluster of glowing crystals
  const cols = k === 1 ? P('#3a1a6a', '#6a34b0', '#a070f0', '#e0c8ff') : P('#0e3a5a', '#1a6a9a', '#3ab0e0', '#b8f4ff');
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.32, L = 14 + nz(i, 110 + k) * 24, x0 = (i - 2.5) * 5, w = 4 + nz(i, 113) * 3;
    const tx = x0 + Math.cos(a) * L, ty = Math.sin(a) * L;
    poly(b, [[x0 - w, 0], [tx - w * 0.6, ty + 4], [tx, ty], [tx + w * 0.6, ty + 4], [x0 + w, 0]], cols[1]);
    poly(b, [[x0 - w * 0.2, 0], [tx - w * 0.2, ty + 4], [tx, ty], [x0 + w * 0.6, 0]], cols[2]);
    line(b, x0 - w * 0.5, -1, tx - w * 0.3, ty + 4, cols[3]);
  }
}, { noOut: false })));
const FOSSIL = [0, 1].map(k => job(() => sprite(120, 70, 60, 35, b => {   // fossils in the cave wall: an ammonite, an ichthyosaur
  const bone = P('#4a5a70', '#6a7c92', '#94a6b8'), stone = P('#1c283c', '#22304a');
  oval(b, 0, 0, k ? 56 : 26, k ? 22 : 24, stone[1]);
  if (!k) { for (let a = 0; a < 16; a += 0.04) { const r = 22 - a * 1.4; if (r < 1) break; put(b, Math.cos(a) * r, Math.sin(a) * r, bone[1]); } for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; line(b, Math.cos(a) * 14, Math.sin(a) * 14, Math.cos(a) * 21, Math.sin(a) * 21, bone[0]); } }
  else {
    for (let i = 0; i < 26; i++) { const x = -38 + i * 3.2, y = Math.sin(i / 5) * 3; rect(b, x, y - 2, 2, 4, bone[1]); if (i > 3 && i < 18) { line(b, x, y - 2, x + 1, y - 9, bone[0]); line(b, x, y + 2, x + 1, y + 8, bone[0]); } }
    poly(b, [[-38, -3], [-54, 0], [-38, 3]], bone[2]); oval(b, -42, -1, 3, 3, stone[0]);       // the long skull, its big eye
    for (const [x, y] of [[-20, 10], [6, 10]]) { oval(b, x, y + 4, 5, 3, bone[1]); }       // flippers
    poly(b, [[44, 0], [54, -12], [52, 0], [54, 10]], bone[1]);
  }
}, { noOut: true })));
const PIPE = job(() => layer(W, 26, b => {                       // Oggle pipes along the cave's ceiling (tiled)
  for (const [y, r] of [[6, 4], [16, 3]]) shape(b, 0, y - r, W, y + r, () => true, (x, py) => ramp(PAL.GUN, 0.7 - Math.abs(py - y + 1) / r * 0.5, x, py));
  for (let x = 30; x < W; x += 120) { rect(b, x, 0, 6, 22, PAL.GUN[1]); rect(b, x + 1, 0, 1, 22, PAL.GUN[3]); }
  for (let x = 90; x < W; x += 160) { rect(b, x - 4, 20, 9, 5, PAL.GUN[2]); }
}));
L11.drawBehind = function (cx) {
  const on = (x, m = 80) => x > cx - m && x < cx + W + m;
  // the beach: tree ferns at the back, the wreck, rocks with tide pools, Oggle crates with a blinking eye
  if (cx < JETTY0 + 40) {
    for (const [x, k] of [[180, 0], [520, 1], [980, 0], [1380, 1], [1700, 0]]) if (on(x, 70)) img(TREEFERN[k](), x, groundAt(x) + 4);
    if (on(1130, 120)) img(WRECK(), 1130, groundAt(1130) + 6);
    for (const [x, k] of [[420, 0], [860, 2], [1560, 1], [1790, 2]]) if (on(x, 50)) img(BEACHROCK[k](), x, groundAt(x) + 5);
    for (const x of [640, 1480]) if (on(x, 30)) { img(CRATE(), x, groundAt(x) + 1); if (Math.floor(G.t / 20) % 3 === 0) glow(x, groundAt(x) - 13, 8, '#ffd060', 0.5); }
  }
  // the lagoon's shore: rocks and a tree fern
  if (cx + W > LAGOON) for (const [x, k] of [[6420, 0], [6600, 2], [7060, 1]]) if (on(x, 50)) img(BEACHROCK[k](), x, groundAt(x) + 5);
  // the cave: fossils in the wall behind, crystals on the ledges glowing
  if (cx + W > CAVE0 && cx < CAVE1) {
    // (x 5150 is the mosasaur's rock face now, src/level11_detail.js)
    for (const [x, y, k] of [[4760, 120, 0], [5620, 90, 0], [5980, 96, 1]]) if (on(x, 80)) img(FOSSIL[k](), x, y);
    for (const [x, k] of [[4620, 0], [4990, 1], [5260, 2], [5480, 0], [5810, 1], [6060, 2]]) if (on(x, 40)) {
      const gy = groundAt(x) + 3; img(CRYSTAL[k](), x, gy);
      glow(x, gy - 18, 26, k === 1 ? '#a070f0' : '#3ab0e0', 0.35 + 0.08 * Math.sin(G.t / 20 + x));
    }
  }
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
    // a 4 px column of the tile; never past its right edge (a column cut there left a dark seam in the water)
    const m = matAt(x), gy = Math.round(groundAt(x + 2)), sx = Math.min(W - 4, m === 2 ? (((x + Math.floor(G.t * 0.3)) % W) + W) % W : ((x % W) + W) % W);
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
  const rings = L11.paintRings();
  if (rings.length) { ctx.save(); ctx.translate(-Math.round(cx), 0); for (const q of rings) paintRing(q[0], q[1], q[2], q[3]); ctx.restore(); }
};

L11.drawOverlay = function (cx) {
  const mid = cx + W / 2;
  if (STORMNOW > 0.05) {
    ctx.fillStyle = 'rgba(200,220,255,' + (0.35 * STORMNOW).toFixed(2) + ')';
    for (let i = 0; i < 70; i++) { const x = ((hsh(i * 2.3) * (W + 60) - G.t * 3 - cx * 0.5) % (W + 60) + W + 60) % (W + 60) - 30, y = ((hsh(i * 5.7) * H + G.t * 9) % H); ctx.fillRect(Math.round(x), Math.round(y), 1, 7); ctx.fillRect(Math.round(x) - 1, Math.round(y) + 6, 1, 2); }
  }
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
  scene('beach', 0, 1);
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
