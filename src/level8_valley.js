'use strict';
// Mission 8 (DINOSAUR VALLEY) and the derby, which rides through the same pictures: life in the open-air backdrops
// (graphics polish round, 2026-12-19; notes tools/review3/notes.md). It only paints, behind the play lane:
//   - the jungle: sunbeams from the low sun and through the canopy, a far herd of long-necks walking behind the tree
//     line, pollen in the light, butterflies
//   - the lagoon: wavelets, dragonflies over the shore, a fish that jumps far out and leaves a ring
//   - the canyon: three gliders circling high up, cloud shadows on the mesas, a far dust devil, dust drifting low
//   - the lava field: the ground's glow on the air, ash falling
// Deterministic: hsh() and G.t only. Every light is faint and slow (nothing flashes).
{
const Math = globalThis.Math;
const A = L8.AREAS, md = L8.paint.md, LW = L8.paint.LW;
const X0 = [0, 1450, 2900, 4300];
const rgba = (r, g, b, a) => 'rgba(' + r + ',' + g + ',' + b + ',' + clamp(a, 0, 1).toFixed(3) + ')';
const wrap = (f, live) => function (cx, a) { if (live) live.call(this, cx, a); f(cx, a); };

// a far long-neck, about 30 px long (x, y: under its belly, on the ground); f: 1 walks right
function longNeck(g, x, y, f, step, col, s = 1) {
  const R = (dx, dy, w, h) => g.fillRect(Math.round(x + (f > 0 ? dx : -dx - w) * s), Math.round(y + dy * s), Math.ceil(w * s), Math.ceil(h * s));
  g.fillStyle = col;
  R(-7, -11, 14, 7); R(-6, -12, 12, 1); R(-5, -4, 10, 1);
  R(-6, -4, 2, 4 + (step ? 0 : -1)); R(-2, -4, 2, 4 + (step ? -1 : 0)); R(2, -4, 2, 4 + (step ? 0 : -1)); R(5, -4, 2, 4 + (step ? -1 : 0));
  R(-11, -10, 5, 3); R(-15, -8, 5, 2); R(-18, -7, 4, 1);
  for (let i = 0; i < 9; i++) R(6 + i * 0.8, -12 - i * 1.7, 3 - (i > 5 ? 1 : 0), 2);
  R(13, -28, 5, 2); R(14, -29, 3, 1);
}

// ---- the jungle ----------------------------------------------------------------------------------------------------
A[0].layers.splice(2, 0, { k: 0.2, long: true, draw(g, x0) {         // the herd: two grown ones and a small one, in the mist
  const w = G.t * 0.05;
  for (const [o, s, c] of [[0, 1.6, '#5a8896'], [78, 1.4, '#6a96a0'], [42, 0.9, '#7aa4a6']]) {
    const x = x0 + md(620 + o + w, LW);
    for (const xx of [x, x - LW]) if (xx > -40 && xx < W + 40) longNeck(g, xx, 196, 1, Math.floor((G.t + o * 3) / 22) % 2, c, s);
  }
} });
function jungle(cx, a) {
  // the low sun's rays, a fan that breathes
  for (let i = 0; i < 7; i++) {
    const an = 0.18 + i * 0.36 + Math.sin(G.t / 190 + i * 1.7) * 0.03, w = 0.05 + hsh(i * 3.7) * 0.05;
    ctx.fillStyle = rgba(255, 238, 170, (0.11 + 0.05 * Math.sin(G.t / 130 + i * 2.1)) * a);
    ctx.beginPath(); ctx.moveTo(108, 118);
    ctx.lineTo(108 + Math.cos(an) * 520, 118 + Math.sin(an) * 520 * 0.55); ctx.lineTo(108 + Math.cos(an + w) * 520, 118 + Math.sin(an + w) * 520 * 0.55);
    ctx.fill();
  }
  // shafts through the canopy, nearer by
  for (let i = 0; i < 5; i++) {
    const x = md(hsh(i * 5.3) * 900 - (cx - X0[0]) * 0.45, W + 220) - 110, w = 16 + hsh(i * 2.9) * 22;
    ctx.fillStyle = rgba(255, 244, 190, (0.10 + 0.04 * Math.sin(G.t / 160 + i * 1.3)) * a);
    ctx.beginPath(); ctx.moveTo(x, -10); ctx.lineTo(x + w, -10); ctx.lineTo(x + w - 78, 214); ctx.lineTo(x - 78 - w * 0.4, 214); ctx.fill();
  }
  // pollen in the light
  for (let i = 0; i < 26; i++) {
    const x = md(hsh(i * 7.1) * 620 + G.t * (0.08 + hsh(i) * 0.1) - cx * 0.3, W + 20) - 10, y = 40 + md(hsh(i * 3.3) * 170 + Math.sin(G.t / 70 + i) * 8 + G.t * 0.03, 170);
    ctx.fillStyle = rgba(255, 246, 190, (0.6 + 0.35 * Math.sin(G.t / 37 + i * 2.3)) * a);
    ctx.fillRect(Math.round(x), Math.round(y), 2, 1);
  }
  // butterflies
  for (let i = 0; i < 4; i++) {
    const x = Math.round(md(hsh(i * 11.3) * 700 + G.t * 0.22 * (i % 2 ? 1 : -1) - cx * 0.6, W + 40) - 20 + Math.sin(G.t / 31 + i * 2) * 9), y = Math.round(168 + hsh(i * 4.7) * 30 + Math.sin(G.t / 19 + i * 3) * 7), up = Math.floor(G.t / 6 + i) % 2;
    ctx.fillStyle = rgba(...[[255, 150, 60], [255, 240, 120], [140, 210, 255], [255, 170, 210]][i], a);
    ctx.fillRect(x - 2, y - (up ? 2 : 0), 2, 2); ctx.fillRect(x + 1, y - (up ? 2 : 0), 2, 2);
    ctx.fillStyle = rgba(40, 24, 40, a); ctx.fillRect(x, y - 1, 1, 3);
  }
}
A[0].live = wrap(jungle, A[0].live);

// ---- the lagoon ----------------------------------------------------------------------------------------------------
function lagoon(cx, a) {
  // a fish jumps far out, every six seconds, and leaves a ring
  const n = Math.floor(G.t / 360), ph = G.t % 360, fx = Math.round(md(hsh(n * 5.7) * 400 + 40 - (cx - X0[1]) * 0.12, W)), fy = 192 + Math.floor(hsh(n * 2.3) * 10);
  if (ph < 44) {
    const u = ph / 44, x = fx + Math.round(u * 16), y = fy - Math.round(Math.sin(u * Math.PI) * 13);
    ctx.fillStyle = rgba(214, 240, 250, a); ctx.fillRect(x - 2, y, 4, 2);
    ctx.fillStyle = rgba(120, 170, 200, a); ctx.fillRect(u < 0.5 ? x - 3 : x + 2, y + (u < 0.5 ? 1 : 1), 1, 1);
  }
  for (const [t0, x] of [[0, fx], [44, fx + 16]]) {
    const r = ph - t0; if (r < 0 || r > 70) continue;
    ctx.fillStyle = rgba(255, 255, 255, 0.8 * (1 - r / 70) * a);
    const w = 2 + Math.round(r / 5); ctx.fillRect(x - w, fy + 2, w * 2, 1); if (r > 16) ctx.fillRect(x - w + 3, fy + 3, w * 2 - 6, 1);
  }
  // wavelets on the lagoon: short bright dashes that slide and fade
  for (let i = 0; i < 44; i++) {
    const d = hsh(i * 2.7), y = 190 + Math.floor(d * d * 34), ph = (G.t * 0.02 + hsh(i * 9.3)) % 1, len = 4 + Math.floor(d * 9);
    const x = Math.round(md(hsh(i * 5.1) * 720 + G.t * (0.05 + d * 0.12) - cx * (0.12 + d * 0.2), W + 40) - 20);
    ctx.fillStyle = rgba(236, 252, 255, Math.sin(ph * Math.PI) * 0.55 * a);
    ctx.fillRect(x, y, len, 1);
  }
  // dragonflies over the shore
  for (let i = 0; i < 4; i++) {
    const hold = Math.floor(G.t / 50 + i * 0.37), u = (G.t / 50 + i * 0.37) % 1, e = u < 0.3 ? u / 0.3 : 1;
    const p = k => [hsh(k * 9.1 + i * 3) * (W + 60) - 30, 150 + hsh(k * 4.3 + i) * 40];
    const p0 = p(hold), p1 = p(hold + 1), x = Math.round(md(p0[0] + (p1[0] - p0[0]) * e - cx * 0.5, W + 60) - 30), y = Math.round(p0[1] + (p1[1] - p0[1]) * e);
    ctx.fillStyle = rgba(30, 150, 170, a); ctx.fillRect(x - 2, y, 5, 1);
    ctx.fillStyle = rgba(230, 250, 255, (Math.floor(G.t / 3 + i) % 2 ? 0.75 : 0.35) * a); ctx.fillRect(x - 1, y - 2, 3, 2); ctx.fillRect(x - 1, y + 1, 3, 1);
  }
}
A[1].live = wrap(lagoon, A[1].live);

// ---- the canyon ----------------------------------------------------------------------------------------------------
function canyon(cx, a) {
  // gliders circling high up
  for (let i = 0; i < 3; i++) {
    const an = G.t / 150 + i * 2.2, x = Math.round(md(250 - (cx - X0[2]) * 0.05, W + 200) - 100 + Math.cos(an) * (46 + i * 12)), y = Math.round(52 + i * 7 + Math.sin(an) * 12), f = Math.sin(an) > 0 ? -1 : 1, tilt = Math.round(Math.cos(an) * 2);
    ctx.fillStyle = rgba(86, 44, 46, 0.9 * a);
    ctx.fillRect(x - 2, y, 5, 2); ctx.fillRect(x + f * 3, y - 1, 3, 1); ctx.fillRect(x - f * 4, y, 2, 1);
    ctx.fillRect(x - 8, y - 1 - tilt, 6, 2); ctx.fillRect(x + 3, y - 1 + tilt, 6, 2); ctx.fillRect(x - 12, y - 2 - tilt * 2, 4, 1); ctx.fillRect(x + 9, y - 2 + tilt * 2, 4, 1);
  }
  // cloud shadows sliding over the mesas
  ctx.fillStyle = rgba(70, 20, 50, 0.13 * a);
  for (let i = 0; i < 3; i++) {
    const x = md(hsh(i * 4.9) * 900 + G.t * 0.12 - (cx - X0[2]) * 0.13, W + 400) - 200, w = 90 + hsh(i * 7.7) * 70, y = 128 + i * 22;
    for (let j = -3; j <= 3; j++) { const ww = w * Math.sqrt(1 - (j / 4) ** 2); ctx.fillRect(Math.round(x - ww), y + j * 4, Math.round(ww * 2), 4); }
  }
  // a dust devil far off, wandering
  const dx = Math.round(md(520 + Math.sin(G.t / 400) * 60 - (cx - X0[2]) * 0.13, W + 300) - 150);
  for (let j = 0; j < 14; j++) {
    const w = 3 + j * 0.9, sx = Math.sin(G.t / 9 + j * 0.9) * (1 + j * 0.25);
    ctx.fillStyle = rgba(236, 190, 140, (0.6 - j * 0.03) * a);
    ctx.fillRect(Math.round(dx + sx - w / 2), 172 - j * 3, Math.ceil(w), 2);
  }
  // dust drifting low over the ground
  for (let i = 0; i < 7; i++) {
    const x = md(hsh(i * 6.1) * 700 + G.t * (0.25 + hsh(i * 1.7) * 0.2) - cx * 0.4, W + 160) - 80, y = 176 + Math.floor(hsh(i * 3.9) * 28), w = 40 + hsh(i * 8.3) * 50;
    ctx.fillStyle = rgba(255, 220, 170, 0.24 * a);
    ctx.fillRect(Math.round(x), y, Math.round(w), 2); ctx.fillRect(Math.round(x + w * 0.2), y - 1, Math.round(w * 0.5), 1); ctx.fillRect(Math.round(x + w * 0.3), y + 2, Math.round(w * 0.6), 1);
  }
}
A[2].live = wrap(canyon, A[2].live);

// ---- the lava field ------------------------------------------------------------------------------------------------
function lava(cx, a) {
  // the ground's glow on the air: it breathes over nine seconds
  const pul = 0.8 + 0.2 * Math.sin(G.t / 90);
  for (let j = 0; j < 9; j++) { ctx.fillStyle = rgba(255, 96, 24, (0.034 * (j + 1)) * pul * a); ctx.fillRect(-10, 140 + j * 9, W + 20, 9 + (j === 8 ? 60 : 0)); }
  // ash falling
  for (let i = 0; i < 30; i++) {
    const y = md(hsh(i * 5.9) * 240 + G.t * (0.22 + hsh(i * 2.1) * 0.2), 230) - 10, x = md(hsh(i * 8.7) * 620 - G.t * 0.12 + Math.sin(G.t / 45 + i) * 6 - cx * 0.35, W + 20) - 10;
    ctx.fillStyle = rgba(200, 180, 190, (0.3 + hsh(i) * 0.4) * a);
    ctx.fillRect(Math.round(x), Math.round(y), 1 + (i % 5 === 0 ? 1 : 0), 1);
  }
}
A[3].live = wrap(lava, A[3].live);
}
