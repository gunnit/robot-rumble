'use strict';
// Mission 11 (PREHISTORIC SEAS): weather for the two emptiest pictures (graphics polish round, 2026-12-21; notes
// tools/review3/notes.md). It only paints, in the far picture, behind everything that plays:
//   - the storm (before the cave, and the boss's third act): low scud racing under the clouds, dark swells with white
//     crests rolling in, sheets of far rain, a waterspout on the horizon, two long necks riding it out far off
//   - dusk at the lagoon: the sun's path glittering on the water, slow bars of cloud across the sun, a flock going home
// Plugged in through L11.weather(cx, storm, dusk) (src/level11_scenery.js, outdoor()); storm and dusk are 0..1.
// Deterministic: hsh() and G.t only. Nothing here flashes: the far lightning is the scenery's own.
{
const Math = globalThis.Math;
const HZ = 140;
const md = (a, n) => ((a % n) + n) % n;
const rgba = (r, g, b, a) => 'rgba(' + r + ',' + g + ',' + b + ',' + clamp(a, 0, 1).toFixed(3) + ')';
const px = (x, y, w, h) => ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), h);

function storm(cx, k) {
  // sheets of far rain, slanting, drifting with the wind
  for (let i = 0; i < 5; i++) {
    const x = md(hsh(i * 4.3) * 700 - G.t * 0.35 - cx * 0.08, W + 240) - 120, w = 50 + hsh(i * 2.9) * 60;
    ctx.fillStyle = rgba(170, 190, 220, 0.16 * k);
    ctx.beginPath(); ctx.moveTo(x, 44); ctx.lineTo(x + w, 44); ctx.lineTo(x + w - 46, HZ + 2); ctx.lineTo(x - 46, HZ + 2); ctx.fill();
  }
  // a waterspout on the horizon: it leans and twists
  const sx = md(300 - cx * 0.02 + Math.sin(G.t / 500) * 40, W + 120) - 60;
  for (let j = 0; j < 24; j++) {
    const u = j / 23, y = HZ - 2 - j * 4, w = 3 + u * u * 16, wob = Math.sin(G.t / 14 + j * 0.7) * (1 + u * 2) + u * u * 22;
    ctx.fillStyle = rgba(96, 108, 132, (0.75 - u * 0.3) * k); px(sx + wob - w / 2, y, w, 4);
    ctx.fillStyle = rgba(150, 162, 186, (0.55 - u * 0.2) * k); px(sx + wob - w / 2 + ((G.t / 5 + j * 3) % Math.max(1, w)), y + (j % 2), Math.max(1, w * 0.25), 1);
  }
  ctx.fillStyle = rgba(214, 226, 240, 0.6 * k);
  for (let i = 0; i < 7; i++) px(sx - 12 + i * 4 + Math.sin(G.t / 9 + i) * 2, HZ - 1 - (i % 3), 3, 2);
  // two long necks far off, riding the swell
  for (let i = 0; i < 2; i++) {
    const x = md(150 + i * 210 - cx * 0.1 + G.t * 0.02, W + 100) - 50, bob = Math.round(Math.sin(G.t / 37 + i * 2) * 2), y = HZ + 9 + i * 5 + bob;
    ctx.fillStyle = rgba(22, 30, 46, 0.9 * k);
    px(x - 7, y - 2, 13, 3); px(x + 4, y - 9, 2, 8); px(x + 5, y - 11, 2, 3); px(x + 6, y - 12, 4, 2);
    ctx.fillStyle = rgba(190, 206, 226, 0.5 * k); px(x - 10, y + 1, 19, 1);
  }
  // swells rolling in: dark troughs with white crests, bigger towards the front
  for (let r = 0; r < 6; r++) {
    const y0 = HZ + 6 + r * r * 2.1 + r * 3, sp = 0.25 + r * 0.14, len = 26 + r * 12;
    for (let i = 0; i < 9; i++) {
      const x = md(hsh(i * 3.7 + r * 11) * 900 - G.t * sp - cx * (0.1 + r * 0.03), W + len * 2) - len, hv = Math.sin(G.t / 28 + i * 1.9 + r) * (1 + r * 0.4), y = y0 + hv;
      ctx.fillStyle = rgba(8, 12, 26, 0.5 * k); px(x, y + 2, len, 2 + (r > 3 ? 1 : 0)); px(x + len * 0.15, y + 4 + (r > 3 ? 1 : 0), len * 0.7, 1);
      ctx.fillStyle = rgba(226, 236, 250, (0.5 + r * 0.08) * k); px(x + len * 0.1, y, len * 0.55, 1); px(x + len * 0.2, y - 1, len * 0.25, 1);
      if (r > 2) { ctx.fillStyle = rgba(240, 246, 255, 0.5 * k); px(x + len * 0.25 + Math.sin(G.t / 6 + i) * 2, y - 2, 3, 1); }
    }
  }
  // scud: low rags of cloud racing under the overcast
  for (let i = 0; i < 8; i++) {
    const x = md(hsh(i * 6.1) * 900 - G.t * (0.5 + hsh(i * 1.9) * 0.4) - cx * 0.12, W + 300) - 150, y = 22 + hsh(i * 8.3) * 58, w = 46 + hsh(i * 3.1) * 70;
    for (let j = -2; j <= 2; j++) {
      const ww = w * (1 - Math.abs(j) * 0.26), o = Math.sin(i * 3 + j * 1.7) * 9;
      ctx.fillStyle = j < 0 ? rgba(70, 80, 100, 0.34 * k) : rgba(16, 20, 34, 0.42 * k);
      px(x - ww / 2 + o, y + j * 3, ww, 3);
    }
  }
}
function dusk(cx, a) {
  const sunX = 400;
  // slow bars of cloud across the sun
  for (let i = 0; i < 3; i++) {
    const x = md(hsh(i * 5.7) * 300 + G.t * 0.03, 220) - 110 + sunX, y = 118 + i * 9, w = 44 + i * 16;
    ctx.fillStyle = rgba(150, 60, 90, 0.5 * a); px(x - w / 2, y, w, 2); ctx.fillStyle = rgba(255, 190, 120, 0.55 * a); px(x - w / 2 + 4, y - 1, w - 12, 1);
  }
  // the sun's path on the water: dashes that widen towards the shore and twinkle slowly
  for (let i = 0; i < 46; i++) {
    const d = hsh(i * 2.3), y = HZ + 3 + Math.floor(d * 62), spread = 6 + d * 54, ph = (G.t * 0.012 + hsh(i * 7.9)) % 1;
    const x = sunX + (hsh(i * 4.1) - 0.5) * spread * 2 + Math.sin(G.t / 50 + i) * 2, len = 3 + Math.floor(d * 10);
    ctx.fillStyle = rgba(255, 150, 60, Math.sin(ph * Math.PI) * 0.5 * a); px(x - len / 2 - 2, y + 1, len + 4, 1);
    ctx.fillStyle = rgba(255, 250, 214, Math.sin(ph * Math.PI) * a); px(x - len / 2, y, len, d > 0.6 ? 2 : 1);
  }
  // a flock going home across the sun
  ctx.fillStyle = rgba(70, 24, 50, 0.85 * a);
  for (let i = 0; i < 6; i++) {
    const x = md(G.t * 0.18 + i * 13 - (i > 3 ? 40 : 0), W + 120) - 60, y = 92 + (i % 3) * 6 + (i > 3 ? 14 : 0) + Math.sin(G.t / 34 + i) * 2, up = Math.floor(G.t / 10 + i) % 2;
    px(x, y, 2, 1); px(x - 3, y - up, 3, 1); px(x + 2, y - up, 3, 1);
  }
}
L11.weather = function (cx, st, dk) {
  if (dk > 0.02) dusk(cx, dk);
  if (st > 0.02) storm(cx, st);
};
}
