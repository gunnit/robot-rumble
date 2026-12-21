'use strict';
// Missions 1 to 5: small living things in the air of each area (graphics polish round, 2026-12-21; notes
// tools/review3/notes.md). It only paints, after the level's scenery behind the play (drawBehind) and before the ground and everyone on it:
//   1 ROBOT JUNGLE     butterflies and falling leaves in the jungle, dust in the camp, fireflies over the bridge at
//                      dusk, embers over the base
//   2 VIGO HILLS       butterflies and petals at home, falling leaves and sun motes in the woods, petals in the orchards
//   3 VOLCANO ISLAND   gulls over the bay, butterflies and leaves in the jungle, embers and ash by the lava
//   4 CORAL KINGDOM    plankton everywhere, small chains of bubbles from the sea floor
//   5 ALIEN MOTHERSHIP dust in the corridor lights, glowing spores in the garden, shooting stars on the space walk
// Each kind fades in and out with its area. Deterministic: hsh() and G.t only. Nothing flashes.
{
const Math = globalThis.Math;
const md = (a, n) => ((a % n) + n) % n;
const col = (c, a) => { ctx.fillStyle = 'rgba(' + c + ',' + clamp(a, 0, 1).toFixed(2) + ')'; };
const dot = (x, y, w, h) => ctx.fillRect(Math.round(x), Math.round(y), w || 1, h || 1);
// how much of an area [a, b] is on screen: 1 inside it, fading over 200 px at its ends
const inArea = (cx, a, b) => { const m = cx + W / 2; return clamp(Math.min(m - a, b - m) / 200 + 0.5, 0, 1); };
const WING = ['255,170,60', '110,190,255', '255,240,120', '255,130,170', '250,250,250'];

function butterflies(cx, n, a, id) {
  for (let i = 0; i < n; i++) {
    const k = i + id * 17, x = md(hsh(k * 3.1) * 900 + Math.sin(G.t / 90 + k) * 40 + G.t * 0.12 * (i % 2 ? 1 : -1) - cx * 0.6, W + 60) - 30;
    const y = 70 + hsh(k * 5.3) * 110 + Math.sin(G.t / 37 + k * 2) * 12, up = Math.floor(G.t / 6 + k) % 2;
    col('30,24,40', a * 0.8); dot(x - 4, y - (up ? 3 : 0), 9, up ? 5 : 3);                       // a dark rim, so it reads on bright leaves
    col(WING[k % 5], a); dot(x - 3, y - (up ? 2 : 0), 3, up ? 3 : 2); dot(x + 1, y - (up ? 2 : 0), 3, up ? 3 : 2);
    col('30,24,40', a); dot(x, y - 1, 1, 3);
  }
}
function falling(cx, n, a, id, cols, speed) {
  for (let i = 0; i < n; i++) {
    const k = i + id * 31, u = md(hsh(k * 2.7) + G.t * speed * (0.6 + hsh(k) * 0.8) / 1000, 1), y = -6 + u * 216;
    const x = md(hsh(k * 6.3) * 1200 + Math.sin(G.t / 28 + k) * 14 - u * 30 - cx * 0.7, W + 40) - 20, fl = Math.floor(G.t / 9 + k) % 3;
    const al = a * (u > 0.9 ? (1 - u) * 10 : 1);
    col('30,24,40', al * 0.6); dot(x - 1, y - 1, fl === 0 ? 7 : 5, fl === 1 ? 5 : 4); col(cols[k % cols.length], al); dot(x, y, fl === 0 ? 5 : 3, fl === 1 ? 3 : 2);
  }
}
function motes(cx, n, a, id, c, rise, y0, y1) {
  for (let i = 0; i < n; i++) {
    const k = i + id * 13, u = md(hsh(k * 4.9) + G.t * rise * (0.5 + hsh(k * 1.7)) / 1000, 1), y = rise >= 0 ? y1 - u * (y1 - y0) : y0 + u * (y1 - y0);
    const x = md(hsh(k * 8.1) * 1100 + Math.sin(G.t / 55 + k) * 10 - cx * 0.5, W + 20) - 10;
    const al = a * Math.min(1, Math.sin(u * Math.PI) * 2) * (0.7 + 0.3 * Math.sin(G.t / 31 + k) ** 2), sz = k % 3 ? 2 : 3;
    col(c, al * 0.25); dot(x - 2, y - 2, sz + 4, sz + 4); col(c, al); dot(x, y, sz, sz);
  }
}
function fireflies(cx, n, a, id, c) {
  for (let i = 0; i < n; i++) {
    const k = i + id * 7, x = md(hsh(k * 3.7) * 1000 + Math.sin(G.t / 80 + k * 1.3) * 30 - cx * 0.6, W + 20) - 10, y = 120 + hsh(k * 9.1) * 80 + Math.sin(G.t / 60 + k) * 10;
    const g = Math.sin(G.t / 50 + k * 2.3) ** 2;
    col(c, a * g * 0.3); dot(x - 3, y - 3, 9, 9); col(c, a * g * 0.5); dot(x - 1, y - 1, 5, 5); col('255,255,255', a * g); dot(x, y, 3, 3);
  }
}
function gulls(cx, n, a) {
  col('250,250,255', a);
  for (let i = 0; i < n; i++) {
    const x = md(hsh(i * 4.7) * 800 + G.t * (0.22 + i * 0.04) - cx * 0.15, W + 80) - 40, y = 36 + hsh(i * 2.9) * 50 + Math.sin(G.t / 44 + i) * 5, up = Math.floor(G.t / 14 + i) % 2;
    dot(x - 6, y - (up ? 2 : -1), 3, 1); dot(x - 4, y - (up ? 1 : 0), 3, 1); dot(x - 1, y, 3, 2); dot(x + 2, y - (up ? 1 : 0), 3, 1); dot(x + 4, y - (up ? 2 : -1), 3, 1);
  }
}
function bubbles(cx, n, a) {
  for (let i = 0; i < n; i++) {
    const x0 = md(hsh(i * 5.9) * 1300 - cx * 0.8, W + 40) - 20;
    for (let j = 0; j < 5; j++) {
      const u = md(G.t / 260 + j / 5 + hsh(i), 1), y = 232 - u * 190, x = x0 + Math.sin(u * 9 + i) * 4;
      col('220,246,255', a * (1 - u) * 0.8); dot(x - 1, y - 1, 4, 4); col('40,110,150', a * (1 - u) * 0.6); dot(x, y, 2, 2); col('255,255,255', a * (1 - u)); dot(x - 1, y - 1);
    }
  }
}
function shootingStars(a) {
  const n = Math.floor(G.t / 200), t = G.t % 200;
  if (t > 40) return;                            // one in a while, 40 frames across the sky
  const x = 60 + hsh(n * 3.3) * 300 + t * 3.2, y = 20 + hsh(n * 7.1) * 70 + t * 1.1, f = Math.sin(t / 40 * Math.PI);
  for (let j = 0; j < 18; j++) { col('235,245,255', a * f * (1 - j / 18)); dot(x - j * 2.4, y - j * 0.8, 3, j < 4 ? 2 : 1); }
}

const PAINT = [
  cx => {                                                              // 1 ROBOT JUNGLE
    let a = inArea(cx, -400, 1600); if (a > 0) { butterflies(cx, 8, a, 1); falling(cx, 14, a * 0.9, 1, ['120,190,70', '70,150,60', '210,200,90'], 5); }
    a = inArea(cx, 1600, 3000); if (a > 0) motes(cx, 40, a * 0.9, 2, '250,230,180', 3, 150, 215);
    a = inArea(cx, 3000, 4400); if (a > 0) fireflies(cx, 14, a, 3, '255,240,150');
    a = inArea(cx, 4400, 5600); if (a > 0) motes(cx, 44, a, 4, '255,150,70', 9, 30, 200);
  },
  cx => {                                                              // 2 VIGO HILLS
    let a = inArea(cx, -400, 1350); if (a > 0) { butterflies(cx, 5, a, 5); falling(cx, 7, a * 0.8, 5, ['255,190,210', '255,225,235'], 4); }
    a = inArea(cx, 1350, 2850); if (a > 0) { falling(cx, 12, a, 6, ['200,150,60', '160,110,50', '120,160,70'], 6); motes(cx, 18, a * 0.8, 6, '255,250,210', 2, 40, 200); }
    a = inArea(cx, 4400, 6600); if (a > 0) falling(cx, 22, a, 7, ['255,170,200', '255,215,230', '255,240,245'], 5);
  },
  cx => {                                                              // 3 VOLCANO ISLAND
    let a = inArea(cx, -400, 2250); if (a > 0) gulls(cx, 5, a * 0.9);
    a = inArea(cx, 2250, 3900); if (a > 0) { butterflies(cx, 7, a, 8); falling(cx, 8, a * 0.9, 8, ['110,180,70', '230,90,60', '70,140,60'], 5); }
    a = inArea(cx, 3900, 6600); if (a > 0) { motes(cx, 30, a, 9, '255,160,60', 11, 20, 215); falling(cx, 14, a * 0.6, 9, ['90,80,90', '60,54,64'], 3); }
  },
  cx => { motes(cx, 46, 0.55, 10, '210,240,255', 1.5, 30, 235); bubbles(cx, 5, 0.8); },   // 4 CORAL KINGDOM
  cx => {                                                              // 5 ALIEN MOTHERSHIP
    let a = Math.max(inArea(cx, -400, 1600), inArea(cx, 5000, 6800)); if (a > 0) motes(cx, 44, a * 0.9, 11, '170,220,255', 1.5, 40, 200);
    a = inArea(cx, 1600, 3300); if (a > 0) { fireflies(cx, 10, a * 0.9, 12, '255,150,230'); motes(cx, 20, a * 0.8, 12, '170,255,220', 4, 30, 200); }
    a = inArea(cx, 3300, 5000); if (a > 0) shootingStars(a);
  },
];
PAINT.forEach((paint, i) => {
  const lv = LEVELS[i]; if (!lv) return;
  const b0 = lv.drawBehind;                                             // after the scenery behind the play, before the ground
  lv.drawBehind = function (cx) {
    if (b0) b0.call(this, cx);
    if ((G.state !== 'play' && G.state !== 'pause') || dbg.noLife) return;
    ctx.save(); ctx.translate(Math.round(cx), 0); paint(cx); ctx.restore();
  };
});
}
