'use strict';
// Mission 4 (CORAL KINGDOM): sea life that answers the hero (graphics polish round, 2026-12-21; notes
// tools/review3/notes.md). It only paints: the school, the kelp, the deep's lights and the trails after the sea floor and before everyone who
// plays; the low things on the floor (ripples, anemones, the octopus) with the front scenery:
//   everywhere      a trail of bubbles from the diver's flippers or the mini-sub's propeller
//   CORAL GARDEN    light ripples on the sand; anemones that sway and pull in when the hero comes close; a school of
//                   little fish that parts around the hero
//   KELP FOREST     young kelp that bends away from the hero; seahorses holding on to it; an octopus on a rock that
//                   changes colour when the hero is near
//   GLOWING DEEP    sea sparkle that lights up near the hero; a glowing trail behind the hero (the deep has its own
//                   anglerfish already)
// The world is not told: no dice, no hit boxes. The trails are a small list kept here from G.t and the hero's place
// (pictures only; it empties when the mission restarts). Nothing flashes.
{
const Math = globalThis.Math;
const col = (c, a) => { ctx.fillStyle = 'rgba(' + c + ',' + clamp(a, 0, 1).toFixed(2) + ')'; };
const dot = (x, y, w, h) => ctx.fillRect(Math.round(x), Math.round(y), w || 1, h || 1);
const A = [0, 1700, 3400, 5000, 6400];
const inArea = (cx, i) => { const m = cx + W / 2; return clamp(Math.min(m - A[i] + 150, A[i + 1] + 150 - m) / 200, 0, 1); };
const hero = () => { const p = G.p; return p && !p.dead ? { x: p.x, y: p.y - 13, sub: !!(p.ride && p.ride.type === 'minisub'), f: p.facing || 1 } : { x: -9999, y: -9999, sub: false, f: 1 }; };
const near = (h, x, y, r) => clamp(1 - Math.hypot(h.x - x, h.y - y) / r, 0, 1);

// ---- the trails ---------------------------------------------------------------------------------------------------
let trail = [], lastT = -1, px0 = 0, py0 = 0;
function track(h) {
  if (G.t < lastT || G.t > lastT + 30) trail = [];                      // a restart or a long pause
  if (G.t === lastT) return;
  lastT = G.t;
  const moved = Math.hypot(h.x - px0, h.y - py0); px0 = h.x; py0 = h.y;
  if (h.x > -999 && moved > 0.6 && moved < 20 && G.t % (h.sub ? 2 : 4) === 0)
    trail.push({ x: h.x - h.f * (h.sub ? 22 : 12) + hsh(G.t * 1.3) * 4 - 2, y: h.y + (h.sub ? 2 : 4) + hsh(G.t * 2.9) * 6 - 3, t0: G.t, r: hsh(G.t * 0.7) < 0.3 ? 3 : 2, gx: h.x, gy: h.y });
  if (trail.length > 70) trail.shift();
}
function drawTrail(deep) {
  for (const b of trail) {
    const age = G.t - b.t0, u = age / 70;
    if (u >= 1) continue;
    if (deep > 0 && u < 0.6) { const g = (1 - u / 0.6) * deep; col('120,255,230', g * 0.34); dot(b.gx - 6, b.gy - 6, 12, 12); col('200,255,245', g * 0.7); dot(b.gx - 1, b.gy - 1, 3, 3); }
    const x = b.x + Math.sin(age / 7 + b.t0) * 2, y = b.y - age * 0.55, a = 1 - u;
    col('40,110,150', a * 0.5); dot(x - 1, y - 1, b.r + 2, b.r + 2); col('220,246,255', a * 0.9); dot(x, y, b.r, b.r); col('255,255,255', a); dot(x, y);
  }
}

// ---- CORAL GARDEN ---------------------------------------------------------------------------------------------------
function ripples(cx, a) {                                              // nets of light sliding over the sand
  for (let x = Math.floor(cx / 6) * 6; x < cx + W + 6; x += 6) {
    const y = groundAt(x); if (y > H - 6) continue;
    const v = Math.sin(x / 19 + G.t / 37) + Math.sin(x / 7.3 - G.t / 23) * 0.6;
    if (v > 0.9) { col('235,255,250', a * 0.5 * Math.min(1, v - 0.9 + 0.4)); dot(x, y - 6 + ((x / 6) % 3) * 2, 6, 1); if (v > 1.2) dot(x + 1, y + 2, 4, 1); if (v > 1.4) dot(x - 1, y + 9, 5, 1); }
  }
}
const ANEM = ['255,120,170', '255,170,90', '190,130,255', '120,230,200'];
function anemones(cx, a, h) {
  for (let k = Math.floor((cx - 30) / 74); k <= Math.floor((cx + W + 30) / 74); k++) {
    if (hsh(k * 4.1) < 0.35) continue;
    const x = k * 74 + 12 + Math.floor(hsh(k * 2.3) * 50), gy = groundAt(x); if (gy > H - 8 || x < 40 || x > A[1] + 100) continue;
    const shy = Math.min(1, near(h, x, gy - 8, 60) * 1.6), len = (14 + hsh(k * 6.7) * 8) * (1 - shy * 0.75), c = ANEM[k % 4];
    col('40,20,60', a); dot(x - 6, gy - 5, 12, 6); col(c, a * 0.8); dot(x - 5, gy - 5, 10, 4);
    for (let j = -3; j <= 3; j++) {                                   // seven arms; they pull in and close when the hero is close
      const lean = Math.sin(G.t / 34 + k + j * 0.5) * 3 * (1 - shy) + j * (1.6 - shy * 1.2);
      for (let s = 0; s < len; s += 2) { const u = s / len, ax = x + j * 1.5 + lean * u * u * 1.6; col('40,20,60', a * 0.8); dot(ax - 1, gy - 5 - s, 3, 2); col(c, a); dot(ax, gy - 5 - s, 1, 2); }
      col('255,250,220', a); dot(x + j * 1.5 + lean * 1.6 - 1, gy - 7 - len, 2, 2);
    }
  }
}
function school(cx, a, h) {                                            // a school that drifts and parts around the hero
  for (let s = Math.floor((cx - 200) / 620); s <= Math.floor((cx + W + 200) / 620); s++) {
    const sx = s * 620 + 260 + Math.sin(G.t / 260 + s) * 110, sy = 120 + Math.sin(G.t / 190 + s * 2) * 30, dir = Math.cos(G.t / 260 + s) >= 0 ? 1 : -1;
    if (sx < 80 || sx > A[1]) continue;
    for (let i = 0; i < 22; i++) {
      let x = sx + (hsh(i * 3.3 + s) - 0.5) * 120 + Math.sin(G.t / 40 + i) * 5, y = sy + (hsh(i * 7.7 + s) - 0.5) * 56 + Math.sin(G.t / 31 + i * 2) * 3;
      const dx = x - h.x, dy = y - h.y, d = Math.hypot(dx, dy) || 1, R0 = h.sub ? 54 : 40;
      if (d < R0) { const push = (R0 - d) * 0.9; x += dx / d * push; y += dy / d * push; }
      col('20,60,90', a * 0.7); dot(x - 3, y - 1, 7, 4);
      col(i % 3 ? '255,214,90' : '255,150,70', a); dot(x - 2, y, 4, 2); dot(x - 2 - dir * 2 + (dir > 0 ? 0 : 3), y - 1, 1, 4);
      col('20,30,50', a); dot(x + dir * 1, y, 1, 1);
    }
  }
}

// ---- KELP FOREST ----------------------------------------------------------------------------------------------------
function kelp(cx, a, h) {
  for (let k = Math.floor((cx - 40) / 58); k <= Math.floor((cx + W + 40) / 58); k++) {
    if (hsh(k * 5.9) < 0.3) continue;
    const x = k * 58 + Math.floor(hsh(k * 3.7) * 44), gy = groundAt(x); if (gy > H - 8 || x < A[1] + 60 || x > A[2] - 40) continue;
    const tall = 46 + hsh(k * 8.3) * 44;
    let px = x, lastx = x;
    for (let s = 0; s < tall; s += 3) {
      const u = s / tall, y = gy - s, bend = near(h, x, y, 60) * 16 * u * (h.x < x ? 1 : -1), sway = Math.sin(G.t / 44 + k + u * 3) * 5 * u;
      px = x + sway + bend;
      col('16,50,40', a); dot(px - 2, y - 3, 5, 3); col(u > 0.6 ? '170,220,100' : '110,180,84', a); dot(px - 1, y - 3, 3, 3); col('210,240,140', a); dot(px - 1, y - 3, 1, 3);
      if (s % 9 === 6) { const side = (s / 9) % 2 ? 1 : -1; col('16,50,40', a); dot(px + (side > 0 ? 1 : -8), y - 4, 7, 4); col('130,200,90', a); dot(px + (side > 0 ? 2 : -7), y - 3, 5, 2); col('200,236,130', a); dot(px + (side > 0 ? 5 : -7), y - 3, 2, 1); }
      lastx = px;
    }
    if (hsh(k * 1.9) < 0.42) {                                         // a seahorse holding on, bobbing; it turns to look at the hero
      const y = gy - tall * 0.55 + Math.sin(G.t / 26 + k) * 2, u = 0.55, sx = x + Math.sin(G.t / 44 + k + u * 3) * 5 * u + near(h, x, y, 60) * 16 * u * (h.x < x ? 1 : -1), d = h.x < sx ? -1 : 1;
      const c = k % 2 ? '255,190,80' : '255,130,150';
      col('50,30,50', a); dot(sx - 3, y - 7, 7, 14); col(c, a); dot(sx - 1, y - 6, 3, 4); dot(sx + d * 2, y - 5, 2, 1); dot(sx - 1, y - 2, 4, 5); dot(sx, y + 3, 2, 2); dot(sx - d, y + 5, 2, 1);
      col('30,20,40', a); dot(sx + (d > 0 ? 1 : -1), y - 5, 1, 1); col('255,240,200', a); dot(sx - d * 2, y - 1, 1, 3);
    }
  }
}
const OCT = [[230, 96, 110], [240, 170, 70], [110, 190, 230], [170, 120, 230]];
function octopus(cx, a, h) {
  for (const ox of [2180, 2760, 3220]) {
    if (ox < cx - 30 || ox > cx + W + 30) continue;
    const gy = groundAt(ox); if (gy > H - 8) continue;
    const n = near(h, ox, gy - 12, 90), ph = (G.t / 300 + ox) % 4, i0 = Math.floor(ph), f = ph - i0, m = Math.min(1, f * 3);
    const c0 = OCT[i0 % 4], c1 = OCT[(i0 + 1) % 4], mix = j => Math.round(c0[j] + (c1[j] - c0[j]) * (n > 0.15 ? m : 0)), c = mix(0) + ',' + mix(1) + ',' + mix(2);
    col('70,80,96', a); dot(ox - 13, gy - 6, 26, 7); col('104,116,130', a); dot(ox - 11, gy - 8, 20, 3);          // its rock
    const bob = Math.sin(G.t / 30 + ox) * 1.5, by = gy - 9 + bob, dk = '40,24,50', hi = Math.min(255, mix(0) + 40) + ',' + Math.min(255, mix(1) + 40) + ',' + Math.min(255, mix(2) + 40);
    for (let j = 0; j < 6; j++) {                                      // six arms curling over the rock
      const side = j < 3 ? -1 : 1, n2 = j % 3, w = Math.sin(G.t / 24 + j * 1.7) * 2;
      for (let q = 0; q < 9; q++) { const u = q / 8, ax = ox + side * (5 + n2 * 2 + u * (7 + n2 * 4)) + w * u, ay = by + 1 + u * u * (5 - n2) + Math.sin(u * 3 + j) * 1.5; col(dk, a); dot(ax - 1, ay - 1, 4, 4); col(c, a); dot(ax, ay, 2, 2); }
    }
    for (let r = -9; r <= 5; r++) { const w = Math.round(Math.sqrt(Math.max(0, 81 - r * r * (r > 0 ? 2.6 : 1)))); col(dk, a); dot(ox - w - 1, by - 8 + r, w * 2 + 2, 1); }      // a round head
    for (let r = -8; r <= 4; r++) { const w = Math.round(Math.sqrt(Math.max(0, 64 - r * r * (r > 0 ? 2.6 : 1)))); col(c, a); dot(ox - w, by - 8 + r, w * 2, 1); }
    col(hi, a); dot(ox - 5, by - 14, 4, 2); dot(ox - 6, by - 12, 2, 2);
    for (const [sx2, sy2] of [[3, -13], [-2, -6], [5, -8]]) { col(hi, a * 0.7); dot(ox + sx2, by + sy2, 2, 2); }
    const lk = clamp((h.x - ox) / 60, -1, 1) * 1.5;
    col('255,255,255', a); dot(ox - 5, by - 9, 4, 4); dot(ox + 2, by - 9, 4, 4); col('20,16,30', a); dot(ox - 4 + lk, by - 8, 2, 3); dot(ox + 3 + lk, by - 8, 2, 3);
    col(dk, a); dot(ox - 2, by - 3, 4, 1); if (n > 0.3) dot(ox - 3, by - 4, 1, 1), dot(ox + 2, by - 4, 1, 1);                    // it smiles when the hero is near
  }
}

// ---- GLOWING DEEP ---------------------------------------------------------------------------------------------------
function sparkle(cx, a, h) {                                           // sea sparkle: dim until the hero comes near
  for (let k = Math.floor((cx - 10) / 13); k <= Math.floor((cx + W + 10) / 13); k++) {
    const x = k * 13 + hsh(k * 2.1) * 12 + Math.sin(G.t / 70 + k) * 3, y = 44 + hsh(k * 9.7) * 170 + Math.sin(G.t / 55 + k * 2) * 4;
    if (x < A[3] - 60) continue;
    const n = near(h, x, y, h.sub ? 86 : 70), g = 0.12 + n * 0.88, c = k % 3 ? '110,255,225' : '200,150,255';
    if (n > 0.2) { col(c, a * n * 0.3); dot(x - 2, y - 2, 6, 6); }
    col(c, a * g); dot(x, y, n > 0.5 ? 2 : 1, n > 0.5 ? 2 : 1);
  }
}
const lv = LEVELS[3];
if (lv && lv.drawGround) {
  const g0 = lv.drawGround, f0 = lv.drawFront;
  const on = () => (G.state === 'play' || G.state === 'pause') && !dbg.noLife;
  lv.drawGround = function (cx) {                                       // behind everyone who plays
    g0.call(this, cx);
    if (!on()) return;
    const h = hero(); if (G.state === 'play') track(h);
    let a = inArea(cx, 0); if (a > 0) school(cx, a, h);
    a = inArea(cx, 1); if (a > 0) kelp(cx, a, h);
    const deep = inArea(cx, 3); if (deep > 0) sparkle(cx, deep, h);
    drawTrail(deep);
  };
  lv.drawFront = function (cx) {                                        // on the sea floor, in front of the reef's own floor art
    if (f0) f0.call(this, cx);
    if (!on()) return;
    const h = hero();
    ctx.save(); ctx.translate(-Math.round(cx), 0);
    let a = inArea(cx, 0); if (a > 0) { ripples(cx, a); anemones(cx, a, h); }
    a = inArea(cx, 1); if (a > 0) octopus(cx, a, h);
    ctx.restore();
  };
}
}
