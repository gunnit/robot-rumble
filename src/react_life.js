'use strict';
// The ground answers the hero (graphics polish round, 2026-12-21; notes tools/review3/notes.md). It only paints, right
// after a mission's ground and before everyone who plays. Per zone of a mission (ZONES below):
//   grass    tufts and flowers that bend away as a hero runs through them
//   birds    little birds pecking on the ground; they fly up when a hero comes close and come back later
//   litter   leaves, petals or confetti lying about; a running hero kicks them up
//   puddles  puddles that splash under running feet (splashOnly: the puddles are painted elsewhere)
//   snow     footprints that stay a while and snow kicked up behind running feet
// The world is not told: no dice (hsh and G.t only), no hit boxes. Two small lists live here, the scared birds and
// the footprints (pictures only; they empty when the mission restarts). Nothing flashes. dbg.noLife switches it off.
{
const Math = globalThis.Math;
const col = (c, a) => { ctx.fillStyle = 'rgba(' + c + ',' + clamp(a == null ? 1 : a, 0, 1).toFixed(2) + ')'; };
const dot = (x, y, w, h) => ctx.fillRect(Math.round(x), Math.round(y), w || 1, h || 1);
const heroes = () => [G.p, G.p2].filter(p => p && !p.dead && !p.hidden);
const top = x => { const y = groundAt(x); return y < H - 10 && Math.abs(groundAt(x + 6) - y) < 5 ? y : -1; };
const running = p => p.onGround && Math.abs(p.vx || 0) > 0.4 && !p.ride;
const edge = (x, z) => clamp(Math.min(x - z.a, z.b - x) / 60, 0, 1);

const ZONES = {
  0: [{ a: 20, b: 1560, grass: ['46,120,40', '120,200,70'], flowers: ['255,120,170', '255,230,90', '250,250,250'], birds: ['230,70,60', '60,150,230'] }],
  1: [{ a: 20, b: 1330, grass: ['60,130,50', '150,210,90'], flowers: ['255,230,90', '250,250,250', '240,130,200'], birds: ['150,110,80', '90,90,100'] },
      { a: 1380, b: 2820, litter: ['190,130,50', '150,96,40', '210,170,70'] },
      { a: 2880, b: 4380, puddles: true },
      { a: 4420, b: 6180, litter: ['255,170,200', '255,215,230', '255,240,245'], grass: ['70,150,60', '160,220,100'] }],
  2: [{ a: 2290, b: 3860, grass: ['40,120,50', '110,200,80'], flowers: ['255,90,70', '255,200,60'], birds: ['240,60,60', '250,200,40'] }],
  6: [{ a: 0, b: 6460, puddles: true, splashOnly: true }],
  7: [{ a: 20, b: 2860, grass: ['50,120,44', '140,200,80'], flowers: ['255,160,60', '240,240,250'] }],
  9: [{ a: 20, b: 2080, snow: true }],
  11: [{ a: 20, b: 6460, litter: ['240,70,70', '255,210,70', '90,200,230', '250,250,250', '255,140,190'] }],
};

// ---- grass ----------------------------------------------------------------------------------------------------------
function grass(cx, z, hs) {
  for (let k = Math.floor((cx - 10) / 17); k <= Math.floor((cx + W + 10) / 17); k++) {
    if (hsh(k * 4.7) < 0.3) continue;
    const x = k * 17 + Math.floor(hsh(k * 2.9) * 12), gy = top(x), a = edge(x, z); if (gy < 0 || a <= 0) continue;
    let bend = Math.sin(G.t / 40 + k * 0.8) * 1.2;
    for (const p of hs) { const d = x - p.x, n = clamp(1 - Math.hypot(d, (gy - p.y) * 2) / 24, 0, 1); bend += (d >= 0 ? 1 : -1) * n * 7; }
    const flower = z.flowers && hsh(k * 9.1) < 0.42, n = flower ? 3 : 4 + Math.floor(hsh(k * 1.3) * 2);
    for (let j = 0; j < n; j++) {
      const bx = x + (j - n / 2) * 3, hgt = 8 + Math.floor(hsh(k * 3 + j * 7.7) * 7) + (flower && j === 1 ? 4 : 0);
      for (let s = 0; s < hgt; s++) { const u = s / hgt, sx = bx + bend * u * u + (j - n / 2) * 0.8 * u; col('20,50,30', a * 0.8); dot(sx - 1, gy - 1 - s, 3, 1); col(s > hgt * 0.45 ? z.grass[1] : z.grass[0], a); dot(sx, gy - 1 - s, s > hgt - 3 ? 1 : 2, 1); }
      if (flower && j === 1) { const fx = bx + bend, fy = gy - 2 - hgt, c = z.flowers[k % z.flowers.length]; col('40,30,40', a * 0.7); dot(fx - 2, fy - 2, 5, 5); col(c, a); dot(fx - 1, fy - 2, 3, 1); dot(fx - 2, fy - 1, 5, 3); dot(fx - 1, fy + 2, 3, 1); col('255,200,60', a); dot(fx - 1, fy - 1, 2, 2); }
    }
  }
}

// ---- birds ----------------------------------------------------------------------------------------------------------
let scared = new Map(), lastT = -1, lastLv = -1;
function birds(cx, z, hs, play) {
  for (let k = Math.floor((cx - 80) / 230); k <= Math.floor((cx + W + 80) / 230); k++) {
    if (hsh(k * 6.3) < 0.25) continue;
    for (let i = 0; i < 1 + Math.floor(hsh(k * 2.2) * 3); i++) {
      const x = k * 230 + 40 + Math.floor(hsh(k * 3.1 + i * 5.3) * 150), gy = top(x), a = edge(x, z); if (gy < 0 || a <= 0) continue;
      const key = k * 8 + i, c = z.birds[(k + i) % z.birds.length];
      let dmin = 1e9, from = 1; for (const p of hs) { const d = Math.hypot(p.x - x, p.y - gy); if (d < dmin) { dmin = d; from = p.x < x ? 1 : -1; } }
      let s = scared.get(key);
      if (play && !s && dmin < 58) { s = { t0: G.t, dir: from }; scared.set(key, s); }
      if (play && s && G.t - s.t0 > 260 && dmin > 190) { scared.delete(key); s = null; }
      ctx.save();
      if (s) {
        const age = G.t - s.t0; if (age > 110) { ctx.restore(); continue; }   // up and away
        const up = Math.floor(age / 4) % 2, al = a * clamp((110 - age) / 30, 0, 1), d = s.dir;
        ctx.translate(Math.round(x + d * age * 1.7), Math.round(gy - 8 - age * 1.5 + Math.sin(age / 6) * 2));
        col('30,24,40', al); dot(-6, -4, 12, 8); dot(-8, up ? -9 : 0, 16, 5);
        col(c, al); dot(-5, -3, 10, 6); dot(-7, up ? -8 : 1, 6, 3); dot(1, up ? -8 : 1, 6, 3);
        col('250,246,230', al); dot(-3, 0, 6, 2); col('255,190,50', al); dot(d * 5 - (d < 0 ? 2 : 0), -2, 3, 2); col('20,16,30', al); dot(d * 3, -2, 1, 1);
      } else {
        const peck = Math.floor(G.t / 14 + key * 3) % 5 === 0 ? 3 : 0, hop = Math.floor(G.t / 50 + key) % 6 === 0 ? -2 : 0, d = hsh(key * 1.7) < 0.5 ? 1 : -1;
        ctx.translate(x, Math.round(gy) + hop);
        col('30,24,40', a); dot(-6, -10, 12, 9); dot(d * 2 - 3, -14 + peck, 7, 7); dot(-d * 9 - (d < 0 ? 0 : 0), -9, 4, 3);
        col(c, a); dot(-5, -9, 10, 7); dot(d * 2 - 2, -13 + peck, 5, 5); dot(-d * 8, -8, 3, 1);
        col('250,246,230', a); dot(-3, -5, 6, 3); col('255,190,50', a); dot(d * 5 - (d < 0 ? 2 : 0), -11 + peck, 3, 2);
        col('20,16,30', a); dot(d * 3, -12 + peck, 1, 1); dot(-2, -2, 1, 3); dot(1, -2, 1, 3);
      }
      ctx.restore();
    }
  }
}

// ---- litter ---------------------------------------------------------------------------------------------------------
function litter(cx, z, hs) {
  const run = hs.filter(running);
  for (let k = Math.floor((cx - 10) / 7); k <= Math.floor((cx + W + 10) / 7); k++) {
    if (hsh(k * 5.3) < 0.45) continue;
    let x = k * 7 + hsh(k * 2.3) * 6; const gy = top(x), a = edge(x, z); if (gy < 0 || a <= 0) continue;
    let y = gy - 1, lift = 0;
    for (const p of run) { const d = x - p.x, n = clamp(1 - Math.abs(d) / 40, 0, 1) * clamp(1 - Math.abs(gy - p.y) / 14, 0, 1); if (n > lift) { lift = n; x += (d >= 0 ? 1 : -1) * n * 7; } }
    y -= lift * (8 + 20 * (0.5 + 0.5 * Math.sin(G.t / 5 + k * 1.9)));
    const fl = lift > 0.05 ? Math.floor(G.t / 4 + k) % 2 : k % 2;
    col('30,24,40', a * 0.6); dot(x - 1, y - 2, fl ? 4 : 5, fl ? 5 : 4); col(z.litter[k % z.litter.length], a); dot(x, y - 1, fl ? 2 : 3, fl ? 3 : 2);
  }
}

// ---- puddles --------------------------------------------------------------------------------------------------------
function puddles(cx, z, hs) {
  for (let k = Math.floor((cx - 60) / 110); k <= Math.floor((cx + W + 60) / 110); k++) {
    const x = k * 110 + 10 + Math.floor(hsh(k * 5.1) * 60), w = 22 + Math.floor(hsh(k * 2.7) * 16), gy = top(x + w / 2);     // the same places as src/walkway_lights.js
    if (gy < 0 || Math.round(groundAt(x)) !== Math.round(gy) || Math.round(groundAt(x + w)) !== Math.round(gy) || x < z.a || x + w > z.b) continue;
    const y = Math.round(gy);
    if (!z.splashOnly) {
      col('30,44,70', 0.55); dot(x, y + 2, w, 3); dot(x + 3, y + 1, w - 6, 5);
      col('170,200,230', 0.7); dot(x + 3, y + 2, w - 6, 1); col('230,240,255', 0.8); dot(x + 4 + Math.round((Math.sin(G.t / 60 + k) * 0.5 + 0.5) * (w - 14)), y + 2, 5, 1);
    }
    for (const p of hs) {
      if (!running(p) || p.x < x - 2 || p.x > x + w + 2 || Math.abs(p.y - gy) > 6) continue;
      for (let j = 0; j < 7; j++) {                                    // drops thrown up behind the feet, again every 12 frames
        const u = ((G.t + j * 3) % 12) / 12, dx = (hsh(j * 3.3) - 0.3) * -Math.sign(p.vx) * 16 * u + (hsh(j * 7.1) - 0.5) * 8 * u, dy = -(8 + hsh(j * 1.9) * 9) * 4 * u * (1 - u);
        col('20,40,70', (1 - u) * 0.6); dot(p.x + dx - 1, y + dy - 1, 3, 3); col('210,236,255', 1 - u * 0.6); dot(p.x + dx, y + dy, 2, 1); dot(p.x + dx, y + dy, 1, 2);
      }
      col('230,244,255', 0.8); const rw = 4 + (G.t % 12); dot(p.x - rw, y + 3, 2, 1); dot(p.x + rw, y + 3, 2, 1);
    }
  }
}

// ---- snow -----------------------------------------------------------------------------------------------------------
let prints = [];
function snow(cx, z, hs, play) {
  if (play) for (const p of hs) if (running(p) && (G.t + (p === G.p2 ? 4 : 0)) % 8 === 0 && p.x > z.a && p.x < z.b && top(p.x) >= 0) { prints.push({ x: p.x - Math.sign(p.vx) * 3, y: groundAt(p.x), t0: G.t, d: Math.sign(p.vx) }); if (prints.length > 90) prints.shift(); }
  for (const f of prints) {
    const age = G.t - f.t0; if (age > 420 || f.x < cx - 10 || f.x > cx + W + 10) continue;
    const a = clamp((420 - age) / 120, 0, 1);
    col('70,100,160', a * 0.85); dot(f.x - 3, f.y + 1, 7, 3); col('40,64,120', a * 0.8); dot(f.x - 2, f.y + 2, 5, 2); col('255,255,255', a * 0.9); dot(f.x - 3 + f.d * 4, f.y, 5, 1);
  }
  for (const p of hs) {
    if (!running(p) || p.x < z.a || p.x > z.b) continue;
    for (let j = 0; j < 6; j++) {
      const u = ((G.t + j * 2) % 12) / 12, dx = -Math.sign(p.vx) * (4 + hsh(j * 3.3) * 14) * u, dy = -(5 + hsh(j * 1.9) * 8) * 4 * u * (1 - u);
      col('120,150,200', (1 - u) * 0.5); dot(p.x + dx - 1, p.y + dy - 1, 4, 4); col('255,255,255', 1 - u * 0.5); dot(p.x + dx, p.y + dy, 2, 2);
    }
  }
}

for (const i of Object.keys(ZONES)) {
  const lv = LEVELS[i], zones = ZONES[i]; if (!lv || !lv.drawGround) continue;
  const g0 = lv.drawGround;
  lv.drawGround = function (cx) {
    g0.call(this, cx);
    if ((G.state !== 'play' && G.state !== 'pause') || dbg.noLife || G.intro) return;
    const play = G.state === 'play', hs = heroes();
    if (G.t < lastT || G.level !== lastLv) { scared = new Map(); prints = []; }
    lastT = G.t; lastLv = G.level;
    for (const z of zones) {
      if (cx + W < z.a - 20 || cx > z.b + 20) continue;
      if (z.puddles) puddles(cx, z, hs);
      if (z.snow) snow(cx, z, hs, play);
      if (z.grass) grass(cx, z, hs);
      if (z.litter) litter(cx, z, hs);
      if (z.birds) birds(cx, z, hs, play);
    }
  };
}
}
