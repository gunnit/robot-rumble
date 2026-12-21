'use strict';
// Mission 10 (WINTER TOY WORKS): the playroom's wall is dressed (graphics polish round, 2026-12-21; notes
// tools/review3/notes.md). It only paints, on the far wall (parallax 0.5), behind everything that plays:
//   - paper bunting along the top of the wall, swaying a little
//   - moonlight falling from each window to the floor, with dust in it
//   - a wall lamp with a warm pool of light between the shelf and the bear
//   - a framed picture over the bear, three crayon drawings taped under the shelf
//   - a mobile of stars and a moon hanging over the block tower
// Plugged in through L10.roomLive(off) (src/level10_scenery.js, room()); off: how far the wall has scrolled.
// Deterministic: hsh() and G.t only. The lights are steady or breathe slowly (nothing flashes).
{
const Math = globalThis.Math;
const glow = M8.glow, FLOOR = GROUND, PERIOD = 970;
const px = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
const FLAGS = ['#e2504a', '#f2c84a', '#4ab8a8', '#5a8ae0', '#e88ac0', '#f4efe0'];
const FLAGD = ['#a8322e', '#c0962a', '#2e8a7c', '#3a62b0', '#b85e94', '#c8c0aa'];

function bunting(off) {
  const o = ((off % 96) + 96) % 96;
  for (let x0 = -o - 96; x0 < W + 96; x0 += 96) {
    const k = Math.round((x0 + off) / 96);
    for (let i = 0; i < 96; i += 2) px(x0 + i, 3 + Math.round(Math.sin(i / 96 * Math.PI) * 7), 2, 1, '#2a1c40');   // the string sags between its pegs
    px(x0 - 1, 1, 3, 4, '#c8a04a');
    for (let j = 0; j < 6; j++) {
      const fx = x0 + 8 + j * 15, fy = 4 + Math.round(Math.sin((8 + j * 15) / 96 * Math.PI) * 7), sw = Math.round(Math.sin(G.t / 50 + k * 1.7 + j * 0.8) * 1.2), c = ((k * 6 + j) % 6 + 6) % 6;
      for (let r = 0; r < 9; r++) { const w = 9 - r; px(fx + (9 - w) / 2 + sw * r / 9, fy + r, w, 1, r < 1 ? FLAGD[c] : FLAGS[c]); }
      px(fx + 7 + sw * 0.5, fy + 1, 1, 5, FLAGD[c]);
    }
  }
}
// the moonlight of a window (its picture's left at sx): a pale shaft to the floor, dust turning in it
function moonlight(sx, id) {
  ctx.fillStyle = 'rgba(190,214,255,0.07)';
  for (const [a, b] of [[6, 70], [72, 138]]) { ctx.beginPath(); ctx.moveTo(sx + a, 196); ctx.lineTo(sx + b, 196); ctx.lineTo(sx + b + 74, FLOOR - 16); ctx.lineTo(sx + a + 74, FLOOR - 16); ctx.fill(); }
  for (let i = 0; i < 14; i++) {
    const u = (hsh(i * 3.7 + id) + G.t * 0.0012 * (0.5 + hsh(i * 1.3))) % 1, x = sx + 20 + hsh(i * 7.1 + id) * 150 + Math.sin(G.t / 60 + i) * 4, y = 60 + u * (FLOOR - 80);
    ctx.fillStyle = 'rgba(226,238,255,' + (0.25 + 0.3 * Math.sin(G.t / 40 + i * 2.1) ** 2).toFixed(2) + ')';
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
}
function lamp(x, y) {
  glow(x, y + 6, 46 + Math.sin(G.t / 70) * 2, '#ffd890', 0.3);
  px(x - 2, y + 12, 4, 14, '#8a6a2a'); px(x - 1, y + 12, 1, 14, '#d8b458'); px(x - 5, y + 24, 10, 3, '#8a6a2a'); px(x - 5, y + 24, 10, 1, '#d8b458');
  for (let r = 0; r < 12; r++) { const w = 8 + r; px(x - w / 2, y + r, w, 1, r === 0 ? '#fff6d8' : r > 9 ? '#e8b860' : '#ffe6a8'); }
  px(x - 10, y + 11, 20, 1, '#b88a3a'); px(x - 4, y, 8, 1, '#b88a3a');
}
function frame(x, y, w, h) { px(x - 3, y - 3, w + 6, h + 6, '#2a1c40'); px(x - 2, y - 2, w + 4, h + 4, '#c8a04a'); px(x - 2, y - 2, w + 4, 1, '#f2d078'); px(x, y, w, h, '#f4efe0'); px(x + w / 2 - 1, y - 7, 2, 4, '#2a1c40'); }
// the framed picture: a rocket over the mountains at night
function rocketPic(x, y) {
  frame(x, y, 46, 34);
  px(x, y, 46, 34, '#26306a'); px(x, y + 24, 46, 10, '#3a4a8a');
  for (let i = 0; i < 9; i++) px(x + 3 + hsh(i * 2.9) * 40, y + 2 + hsh(i * 5.3) * 16, 1, 1, '#ffffff');
  for (let i = 0; i < 46; i++) { const hgt = 4 + Math.round(Math.abs(Math.sin(i / 7)) * 7); px(x + i, y + 34 - hgt, 1, hgt, '#e8eefc'); }
  px(x + 20, y + 8, 6, 12, '#f4efe0'); px(x + 21, y + 5, 4, 3, '#e2504a'); px(x + 22, y + 3, 2, 2, '#e2504a'); px(x + 22, y + 11, 2, 2, '#5a8ae0');
  px(x + 18, y + 16, 2, 5, '#e2504a'); px(x + 26, y + 16, 2, 5, '#e2504a'); px(x + 21, y + 20, 4, 3, '#f2c84a'); px(x + 22, y + 23, 2, 2, '#e88a3a');
}
// a crayon drawing on a sheet of paper, held by two strips of tape
function paper(x, y, kind) {
  px(x + 1, y + 1, 30, 24, 'rgba(20,12,36,0.35)'); px(x, y, 30, 24, '#f4efe0'); px(x, y + 23, 30, 1, '#c8c0aa');
  px(x + 3, y - 2, 6, 4, 'rgba(250,236,170,0.85)'); px(x + 21, y - 2, 6, 4, 'rgba(250,236,170,0.85)');
  if (kind === 0) {            // a sun over a house
    px(x + 21, y + 3, 5, 5, '#f2c84a'); px(x + 19, y + 5, 9, 1, '#f2c84a'); px(x + 23, y + 1, 1, 9, '#f2c84a');
    px(x + 5, y + 12, 12, 9, '#e2504a'); for (let r = 0; r < 5; r++) px(x + 4 + r, y + 11 - r, 14 - r * 2, 1, '#5a8ae0'); px(x + 9, y + 16, 3, 5, '#8a5a2a'); px(x + 2, y + 21, 26, 1, '#4ab8a8');
  } else if (kind === 1) {     // a robot, smiling
    px(x + 9, y + 4, 12, 9, '#8a94a8'); px(x + 11, y + 6, 2, 2, '#e2504a'); px(x + 17, y + 6, 2, 2, '#e2504a'); px(x + 12, y + 10, 6, 1, '#2a1c40'); px(x + 14, y + 1, 1, 3, '#2a1c40'); px(x + 13, y, 3, 1, '#f2c84a');
    px(x + 10, y + 14, 10, 6, '#5a8ae0'); px(x + 6, y + 15, 4, 2, '#8a94a8'); px(x + 20, y + 15, 4, 2, '#8a94a8'); px(x + 11, y + 20, 3, 2, '#2a1c40'); px(x + 16, y + 20, 3, 2, '#2a1c40');
  } else {                     // a long-neck by a palm
    px(x + 5, y + 14, 12, 5, '#4ab8a8'); px(x + 15, y + 6, 3, 9, '#4ab8a8'); px(x + 16, y + 4, 5, 3, '#4ab8a8'); px(x + 19, y + 5, 1, 1, '#2a1c40'); px(x + 6, y + 19, 2, 3, '#4ab8a8'); px(x + 13, y + 19, 2, 3, '#4ab8a8'); px(x + 2, y + 15, 4, 2, '#4ab8a8');
    px(x + 25, y + 9, 2, 13, '#8a5a2a'); px(x + 21, y + 7, 10, 2, '#3a9a4a'); px(x + 23, y + 5, 6, 2, '#3a9a4a');
  }
}
// the mobile: a bar on a thread, a moon and four stars turning slowly
function mobile(x) {
  const sway = Math.sin(G.t / 90) * 3;
  px(x, 0, 1, 16, '#d8d0e8'); px(x - 30 + sway, 16, 61, 1, '#c8a04a'); px(x - 30 + sway, 17, 61, 1, '#8a6a2a');
  const items = [[-28, 26, 0], [-14, 40, 1], [0, 30, 2], [14, 44, 1], [28, 24, 0]];
  for (let i = 0; i < 5; i++) {
    const [dx, len, kind] = items[i], hx = x + dx + sway, sw = Math.sin(G.t / 55 + i * 1.4) * 2, ty = 18 + len;
    for (let j = 0; j < len; j += 2) px(hx + sw * j / len, 18 + j, 1, 1, '#d8d0e8');
    const cx = Math.round(hx + sw), c = kind === 2 ? '#f4efc8' : i % 2 ? '#f2c84a' : '#8ad0e8';
    if (kind === 2) { for (let r = -6; r <= 6; r++) { const w = Math.round(Math.sqrt(36 - r * r)); px(cx - w, ty + 6 + r, w * 2, 1, c); } for (let r = -5; r <= 4; r++) { const w = Math.round(Math.sqrt(25 - r * r)); px(cx - w + 4, ty + 5 + r, w * 2, 1, '#54397a'); } }
    else { const s = kind ? 5 : 4; px(cx - 1, ty, 3, s * 2 + 1, c); px(cx - s, ty + s - 1, s * 2 + 1, 3, c); px(cx - 2, ty + s - 2, 5, 5, c); px(cx - 1, ty + s - 1, 1, 1, '#ffffff'); }
  }
}
L10.roomLive = function (off) {
  bunting(off);
  const k0 = Math.floor((off - 400) / PERIOD);
  for (let k = k0; k <= k0 + 2; k++) {
    const B = k * PERIOD - off;
    if (B > W + 40 || B < -PERIOD - 40) continue;
    const half = ((k % 2) + 2) % 2;
    if (B + 40 > -260 && B + 40 < W + 20) moonlight(B + 40, k * 13);
    if (B + 560 > -60 && B + 560 < W + 60) lamp(B + 560, 62);
    if (B + 662 > -60 && B + 662 < W + 10) rocketPic(B + 662, 20);
    for (let i = 0; i < 3; i++) { const x = B + 262 + i * 86 + (i === 1 ? 6 : 0); if (x > -40 && x < W + 10) paper(x, 150 + (i === 1 ? 8 : 0) + half * 2, (i + half) % 3); }
    if (B + 895 > -50 && B + 895 < W + 50) mobile(B + 895);
  }
};
}
