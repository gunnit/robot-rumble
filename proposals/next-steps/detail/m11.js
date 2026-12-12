'use strict';
// =====================================================================================================================
// "MORE DETAIL" mock for Mission 11 (PREHISTORIC SEAS): a harness extra, NOT game content. It wraps the mission's
// scenery hooks (L11.drawBG / drawBehind / drawGround) and paints what the two art directors asked for, in the
// mission's own way (Mission 8's pixel kit, dithered ramps, pictures baked once, nothing random: nz / hsh / G.t only).
//   node tools/harness/harness.mjs render --level 11 --x 2700 --frames 240 --god --scale 2 \
//     --extra proposals/next-steps/detail/clean.js --extra proposals/next-steps/detail/m11.js --out after.png
//
// THE SEA RIDE (x 1992-4440). Depth is read from the waterline: the higher it sits in the sea band, the slower it goes.
//   0.22  a far herd of long-necks by the horizon (with the near sea band): their necks dip in turn
//   0.40  a pod of ichthyosaurs leaping in a row
//   0.45  an arched sea stack 92 px tall with pterosaur nests; pterosaurs circle it, behind and in front
//   0.70  just behind the ride: a reef breaking the surface with foam, a giant old ammonite shell afloat
//   0.80  under the surface (bottom band): a reef with fans and kelp, a fish school, a giant turtle's shadow
// THE SEA CAVE (x 4456-6300):
//   0.50  a middle layer: a rock roof with a row of stalactites down to y 40-95, pillars, a roof hole with sky,
//         a light shaft with drifting motes, a thin waterfall pouring over the first hole's near rim
//   1.00  a hanging rock face with a 280 px mosasaur skeleton (in place of the small fossil at x 5150), glow-worm
//         threads under it, tide pools with glowing anemones, small fossils in the floor's face
// Nothing is painted in front of the play lane; nothing has an outline (robots do), so scenery never reads as a robot.
// =====================================================================================================================
{
const Math = globalThis.Math;
const { buf, put, rect, shape, oval, poly, line, capsule, tube, bez } = M8.px;
const I = M8.I, P = M8.P, fbm = M8.fbm, nz = M8.nz, mixI = M8.mixI, glow = M8.glow, memo = M8.memo;
const { PAL, ramp, sprite, layer } = M11;
const { SEA0, SEA1, SEA_Y, CAVE0, CAVE1 } = L11;
const NO = { noOut: true };
const img = (s, x, y) => ctx.drawImage(s.img, Math.round(x) - s.ox, Math.round(y) - s.oy);
const imgF = (s, x, y, f) => { if (f >= 0) { img(s, x, y); return; } ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(-1, 1); ctx.drawImage(s.img, -s.ox, -s.oy); ctx.restore(); };
const F = (x, y, w, h) => ctx.fillRect(Math.round(x), Math.round(y), w, h);
// where a piece of a slow layer is on the screen: it is in the middle of the screen when the camera's middle is at `at`
const lay = (cx, at, par) => W / 2 + (at - cx - W / 2) * par;
const ease = k => k * k * (3 - 2 * k);

// =====================================================================================================================
// THE SEA
// =====================================================================================================================
// ------------------------------------------------------------------------------------------- the far herd (live)
const HERD = '#2c4862', HERD_HI = '#7ea2b6';
function longNeck(x, wy, s, dip, f) {
  x = Math.round(x);
  const bw = Math.round(12 * s), bh = Math.round(5 * s), e = ease(dip);
  ctx.fillStyle = 'rgba(22,72,98,0.5)';                             // its reflection
  for (let j = 0; j < 3; j++) F(x - bw + 2 + j * 2 + Math.sin(G.t / 16 + j + x) * 1.2, wy + 2 + j * 2, bw * 2 - 4 - j * 5, 1);
  ctx.fillStyle = HERD;
  for (let i = -bw; i <= bw; i++) { const h = Math.round(bh * Math.sqrt(Math.max(0, 1 - (i / bw) ** 2))); if (h > 0) F(x + i, wy - h, 1, h + 1); }
  F(x - f * (bw + 5) - 1, wy - 1, 4, 1);                            // the tail's tip
  ctx.fillStyle = HERD_HI; F(x - bw * 0.5, wy - bh, Math.round(bw * 0.8), 1);
  const x0 = x + f * bw * 0.55, y0 = wy - bh * 0.8, L = 27 * s;
  const hx = x0 + f * (6 + 13 * e) * s, hy = wy - L + (L - 3) * e;
  const mx = x0 + f * (1 + 11 * e) * s, my = wy - L * (0.55 + 0.5 * e);
  const n = 30, th = s > 0.8 ? 3 : 2;
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t, px = u * u * x0 + 2 * u * t * mx + t * t * hx, py = u * u * y0 + 2 * u * t * my + t * t * hy, w = t < 0.22 ? th + 1 : t < 0.55 ? th : th - 1;
    ctx.fillStyle = HERD; F(px - (f > 0 ? w - 1 : 0), py, w, 2);
    if (i % 2 === 0) { ctx.fillStyle = HERD_HI; F(px - (f > 0 ? w - 1 : 0), py, 1, 1); }
  }
  ctx.fillStyle = HERD;                                              // the small head
  const hw = s > 0.8 ? 6 : 4;
  F(hx - (f > 0 ? 1 : hw - 1), hy - 1 + Math.round(e), hw, 2); F(hx - (f > 0 ? 1 : hw - 1), hy - 2 + Math.round(e), 3, 1); F(hx + (f > 0 ? hw - 2 : -hw + 1), hy + Math.round(e), 2, 1);
  if (e > 0.85) {                                                    // it drinks: rings on the water
    ctx.fillStyle = 'rgba(226,246,244,0.8)';
    const r = 2 + (G.t >> 3) % 5; F(hx + f * 3 - r, wy + 1, 2, 1); F(hx + f * 3 + r, wy + 1, 2, 1); F(hx + f * 3 - 1, wy + 2 + (r >> 1), 3, 1);
  }
}
function herd(x, wy) {
  // one at a time lowers its head to drink, the others keep watch
  const dipOf = i => { const ph = (G.t + i * 173) % 520; return clamp((ph - 300) / 60, 0, 1) - clamp((ph - 420) / 60, 0, 1); };
  longNeck(x - 36, wy - 1, 0.86, dipOf(1), 1);
  longNeck(x, wy, 1, dipOf(0), 1);
  longNeck(x + 30, wy + 1, 0.58, dipOf(2), 1);                       // the little one
}

// -------------------------------------------------------------------------------------- pterosaurs (three wing beats)
const PT_D = I('#26344c'), PT_M = I('#51688a'), PT_L = I('#8098b4'), PT_C = I('#c0541c');
const PTERO = [0, 1, 2].map(k => memo(() => sprite(26, 22, 12, 11, b => {
  if (k === 0) { poly(b, [[-2, 0], [-7, -8], [-3, -8], [4, 0]], PT_M); line(b, -2, 0, -7, -8, PT_D); line(b, -6, -8, -3, -8, PT_L); }
  else if (k === 1) { poly(b, [[-3, 0], [-10, -3], [-6, 1], [4, 1]], PT_M); line(b, -3, 0, -10, -3, PT_D); }
  else { poly(b, [[-2, 1], [-6, 7], [-3, 7], [4, 1]], PT_M); line(b, -2, 1, -6, 7, PT_D); }
  rect(b, -4, 0, 8, 2, PT_D); rect(b, 4, -1, 3, 2, PT_D); line(b, 7, 0, 10, 1, PT_D);       // body, head, beak
  put(b, 4, -2, PT_C); put(b, 3, -3, PT_C); put(b, -5, 1, PT_D);                              // the crest
}, NO)));
const PERCH = memo(() => sprite(14, 14, 6, 12, b => {               // one that sits: wings folded, looking right
  poly(b, [[-2, 0], [-3, -6], [0, -8], [2, -5], [1, 0]], PT_M); line(b, -3, -6, -2, 0, PT_D);
  rect(b, 0, -10, 3, 2, PT_D); line(b, 3, -9, 6, -8, PT_D); put(b, 0, -11, PT_C); put(b, -1, -12, PT_C);
  put(b, -1, 0, PT_D); put(b, 1, 0, PT_D);
}, NO));
function ptero(x, y, f, i) { const q = (Math.floor(G.t / 7) + i * 2) % 6; imgF(PTERO[[0, 1, 2, 2, 1, 0][q]](), x, y, f); }

// ------------------------------------------------------------------------------------------- the arched sea stack
const STK = P('#1a323c', '#2a4e58', '#42707a', '#669698', '#98c0b8', '#d2e6d2');
function fernTuft(b, x, y, s, seed) {
  for (let k = 0; k < 7; k++) {
    const a = -Math.PI / 2 + (k - 3) * 0.42, L = (5 + nz(k, seed) * 4) * s;
    tube(b, bez([[x, y], [x + Math.cos(a) * L * 0.6, y + Math.sin(a) * L * 0.6 - 2], [x + Math.cos(a) * L, y + Math.sin(a) * L + 3 * s]], 6), 0.8, 0.5, k % 2 ? I('#2e5e3c') : I('#3f7c48'));
  }
}
function nest(b, x, y) {
  oval(b, x, y - 1, 5, 2, PAL.BRONZE[1]); rect(b, x - 5, y - 2, 10, 1, PAL.BRONZE[3]); put(b, x - 6, y - 3, PAL.BRONZE[2]); put(b, x + 5, y - 3, PAL.BRONZE[2]);
  rect(b, x - 2, y - 4, 2, 2, PAL.CREAM[4]); rect(b, x + 1, y - 4, 2, 2, PAL.CREAM[3]);
  rect(b, x - 1, y + 1, 1, 6, STK[5]); rect(b, x + 2, y + 1, 1, 4, STK[4]);                    // white streaks under it
}
const ARCH = memo(() => sprite(150, 124, 64, 106, b => {
  const seed = 153, H0 = 92, Wd = 40;
  const topAt = px => -H0 + 7 * fbm(px / 9, 0, seed + 2) + Math.max(0, px - 12) * 0.5 + Math.max(0, -px - 20) * 1.1;
  const holeAt = (px, py) => ((px - 7) / 15) ** 2 + ((py - 4) / 52) ** 2 + (fbm(px / 5, py / 6, seed + 3) - 0.5) * 0.22;
  shape(b, -62, -H0 - 10, 60, 4, (px, py) => {
    if (py > 3 || py < topAt(px)) return false;
    const k = (py + H0) / H0, half = Wd * (0.74 + 0.26 * k * k) + (fbm(px / 5, py / 8, seed) - 0.5) * 7;
    return Math.abs(px - 2) < half && holeAt(px, py) >= 1;
  }, (px, py) => {
    const band = Math.floor((py + fbm(px / 26, 0, seed + 5) * 12) / 6);
    let v = 0.55 - (px - 2) / (Wd * 2.4) + (fbm(px / 4, py / 3, seed + 1) - 0.5) * 0.3 + (band % 2 ? 0.05 : -0.05);
    const d = holeAt(px, py);
    if (d < 1.45 && px > 7) v -= 0.2; else if (d < 1.3 && px <= 7) v += 0.1;                    // inside the arch
    if (py - topAt(px) < 3) v += 0.22;                                                        // the sunlit top
    if (py > -5) v -= 0.22;                                                                   // its wet foot
    return ramp(STK, v, px, py);
  });
  // a second, small stack beside it
  shape(b, 44, -40, 70, 4, (px, py) => py <= 3 && py > -36 + 3 * fbm(px / 5, 0, 91) && Math.abs(px - 57) < 6 + 4 * ((py + 36) / 36) + (fbm(px / 4, py / 6, 92) - 0.5) * 4,
    (px, py) => ramp(STK, 0.55 - (px - 57) / 22 + (fbm(px / 4, py / 3, 93) - 0.5) * 0.3 - (py > -5 ? 0.22 : 0) + (py < -31 ? 0.2 : 0), px, py));
  // ledges, nests, ferns
  for (const [x, y, w] of [[-34, -60, 11], [-22, -34, 12], [26, -48, 10], [-12, -72, 9], [30, -22, 9]]) { rect(b, x, y, w, 1, STK[5]); rect(b, x, y + 1, w, 1, STK[4]); rect(b, x + 1, y + 2, w, 2, STK[0]); }
  nest(b, -28, -61); nest(b, -16, -35); nest(b, 31, -49);
  fernTuft(b, -22, -90, 1, 1); fernTuft(b, 0, -88, 1.2, 2); fernTuft(b, 20, -83, 0.9, 3); fernTuft(b, 57, -36, 0.8, 4); fernTuft(b, -7, -73, 0.7, 5);
  for (let i = 0; i < 16; i++) { const x = -34 + nz(i, 161) * 70, y = -H0 + 12 + nz(i, 162) * 70; if (holeAt(x, y) > 1.5) rect(b, x, y, 2 + (i % 3), 1, STK[i % 2 ? 4 : 0]); }
  for (let i = 0; i < 9; i++) { const x = -36 + i * 9 + nz(i, 163) * 4; if (holeAt(x, 0) > 1.2) rect(b, x, -3 - (i % 2), 2, 2, I('#2a6a52')); }   // weed at the tide line
}, NO));
function archAt(x, wy) {
  const cy = wy - 86;
  const birds = [0, 1, 2, 3, 4].map(i => { const a = G.t / (96 + i * 9) + i * 1.9; return { i, x: x + 2 + Math.cos(a) * (40 + i * 5), y: cy - 6 + Math.sin(a) * (8 + i) - i * 5 + (i === 4 ? 26 : 0), back: Math.sin(a) < 0, f: -Math.sin(a) >= 0 ? 1 : -1 }; });
  for (const q of birds) if (q.back) ptero(q.x, q.y, q.f, q.i);
  ctx.fillStyle = 'rgba(16,58,72,0.4)';                             // its reflection
  for (let j = 0; j < 5; j++) { const o = Math.sin(G.t / 18 + j * 1.3) * 1.5; F(x - 36 + j * 2 + o, wy + 3 + j * 2, 28 - j * 3, 1); F(x + 23 + o, wy + 3 + j * 2, 20 - j * 3, 1); if (j < 3) F(x + 51 + o, wy + 3 + j * 2, 12 - j * 3, 1); }
  img(ARCH(), x, wy);
  img(PERCH(), x + 4, wy - 92); imgF(PERCH(), x - 30, wy - 62, -1);
  ctx.fillStyle = '#e8f8f4';                                        // foam round its feet
  for (const [a, z] of [[-40, -8], [22, 44], [49, 66]]) for (let xx = a; xx < z; xx += 5) { const o = Math.sin(G.t / 14 + xx * 0.7); F(x + xx + o * 1.5, wy + 1 + (o > 0.3 ? 1 : 0), 3, 1); }
  ctx.fillStyle = 'rgba(232,248,244,0.6)';
  for (let j = 0; j < 4; j++) { const u = ((G.t + j * 23) % 92) / 92; F(x - 44 - u * 8, wy + 2 + j, 4, 1); F(x + 68 + u * 8, wy + 2 + j, 4, 1); }
  for (const q of birds) if (!q.back) ptero(q.x, q.y, q.f, q.i);
}

// ---------------------------------------------------------------------------------------- the leaping ichthyosaurs
const ICH = PAL.ICHTHY;
const ICHS = [-3, -2, -1, 0, 1, 2, 3].map(k => memo(() => sprite(34, 34, 17, 17, b => {
  const a = k * 0.34, c = Math.cos(a), s = Math.sin(a), T = (u, v) => [u * c - v * s, u * s + v * c];
  const cap = (p, q, r0, r1, col) => capsule(b, p[0], p[1], q[0], q[1], r0, r1, col), ln = (p, q, col) => line(b, p[0], p[1], q[0], q[1], col);
  poly(b, [T(-2, -2), T(-4, -7), T(2, -3)], ICH[1]);                                    // the back fin
  cap(T(-10, 0), T(-5, 0), 1, 2.4, ICH[1]); ln(T(-10, 0), T(-14, -4), ICH[1]); ln(T(-10, 0), T(-13, 4), ICH[1]); ln(T(-11, 0), T(-14, -3), ICH[1]);
  cap(T(-5, 0), T(5, 0), 2.6, 3, ICH[1]); cap(T(5, 0), T(13, 1), 2, 0.6, ICH[1]);       // body, long snout
  ln(T(-6, 2), T(6, 2), ICH[4]); ln(T(-3, 3), T(4, 3), ICH[5]);                         // pale belly
  ln(T(-5, -2), T(5, -2), ICH[2]); ln(T(1, 3), T(-1, 6), ICH[1]);                       // back sheen, a flipper
  const e = T(6, -1); put(b, e[0], e[1], ICH[5]);
}, NO)));
function leaper(x0, wy, i, dir) {
  const ph = (G.t + 87 - i * 24) % 150, T = 54, span = 30, top = 15;
  const wx = x0 + i * 15 * dir;
  ctx.fillStyle = '#eefaf6';
  if (ph < T) {
    const u = ph / T, x = wx + dir * span * u, y = wy - top * 4 * u * (1 - u) + 2;
    const sl = Math.atan2(-top * 4 * (1 - 2 * u), span), k = clamp(Math.round(sl / 0.34), -3, 3);
    if (y < wy + 3) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, wy + 2); ctx.clip(); imgF(ICHS[k + 3](), x, y, dir); ctx.restore(); }
    if (ph < 14) for (let j = 0; j < 5; j++) F(wx + (nz(j, i) - 0.5) * 10, wy - (ph * (0.5 + nz(j, i + 9) * 0.7)) + ph * ph * 0.045, 1, 1);   // spray where it left the water
  }
  if (ph >= T - 6 && ph < T + 16) { const q = ph - T + 6; for (let j = 0; j < 6; j++) F(wx + dir * span + (nz(j, i + 3) - 0.5) * 12, wy - (q * (0.5 + nz(j, i + 5) * 0.8)) + q * q * 0.05, 1, 1); }
  if (ph < 40) { const r = 3 + ph * 0.25; ctx.fillStyle = 'rgba(232,248,244,' + (0.8 - ph / 50).toFixed(2) + ')'; F(wx - r, wy + 1, 3, 1); F(wx + r - 2, wy + 1, 3, 1); }
  if (ph >= T && ph < T + 40) { const q = ph - T, r = 3 + q * 0.25; ctx.fillStyle = 'rgba(232,248,244,' + (0.8 - q / 50).toFixed(2) + ')'; F(wx + dir * span - r, wy + 1, 3, 1); F(wx + dir * span + r - 2, wy + 1, 3, 1); }
}

// -------------------------------------------------------------------- just behind the ride: the reef, the old shell
const REEFC = P('#17343e', '#27525a', '#3f787c', '#6aa09a', '#a4cabc');
const CORAL = [mixI(PAL.SHELL[2], PAL.SEA[4], 0.25), mixI(PAL.SHELL[3], PAL.SEA[5], 0.2), mixI(PAL.SHELL[4], PAL.SEA[6], 0.15), mixI(PAL.CLAM[3], PAL.SEA[4], 0.2)];
const REEF = memo(() => sprite(150, 34, 72, 18, b => {
  // the shallows over it: paler water, dithered out
  shape(b, -70, -1, 72, 12, (x, y) => { const d = (x / 70) ** 2 + ((y - 4) / 8) ** 2; return y >= 1 && d < 1 && ((x | 0) + (y | 0) * 3) % 4 < (d < 0.45 ? 3 : d < 0.75 ? 2 : 1); }, (x, y) => (((x | 0) + (y | 0)) & 1) ? PAL.SEA[6] : PAL.SEA[5]);
  for (const [cx, w, h, sd] of [[-40, 15, 6, 1], [-12, 20, 11, 2], [18, 14, 7, 3], [42, 11, 5, 4], [-58, 6, 3, 5]])
    shape(b, cx - w, -h - 2, cx + w, 2, (x, y) => y < 2 && ((x - cx) / w) ** 2 + (y / h) ** 2 + (fbm(x / 4, y / 3, sd) - 0.5) * 0.7 < 1,
      (x, y) => ramp(REEFC, 0.62 - (x - cx) / (w * 2.4) - y / h * 0.1 + (fbm(x / 3, y / 2, sd + 9) - 0.5) * 0.4 - (y > -2 ? 0.25 : 0), x, y));
  for (let i = 0; i < 16; i++) {                                    // corals and sponges on top, small
    const x = -52 + nz(i, 171) * 104, cxs = [-40, -12, 18, 42], k = cxs.reduce((m, c, j) => Math.abs(x - c) < Math.abs(x - cxs[m]) ? j : m, 0), hs = [6, 11, 7, 5][k], ws = [15, 20, 14, 11][k];
    const y = -hs * Math.sqrt(Math.max(0, 1 - ((x - cxs[k]) / ws) ** 2)) + 1;
    if (y > -1) continue;
    const c = CORAL[i % 4];
    if (i % 3 === 0) { rect(b, x, y - 3, 1, 4, c); put(b, x - 1, y - 3, c); put(b, x + 1, y - 2, c); put(b, x - 2, y - 4, c); put(b, x + 2, y - 3, c); }
    else { rect(b, x, y - 1, 3, 2, c); put(b, x + 1, y - 2, mixI(c, 0xffffff, 0.35)); }
  }
}, NO));
function reefAt(x, wy) {
  img(REEF(), x, wy);
  ctx.fillStyle = '#eefaf6';
  for (let i = 0; i < 12; i++) { const xx = -56 + i * 10 + nz(i, 181) * 4, o = Math.sin(G.t / 12 + i * 1.7); F(x + xx + o * 2, wy + (o > 0 ? 0 : 1), o > 0.5 ? 5 : 3, 1); }
  ctx.fillStyle = 'rgba(238,250,246,0.55)';
  for (let i = 0; i < 6; i++) { const u = ((G.t + i * 31) % 120) / 120; F(x - 60 + i * 24 - u * 6, wy + 3 + (i % 3) * 2, 6 - Math.round(u * 3), 1); }
  const sp = (G.t + 20) % 160;                                       // now and then a wave breaks on its tallest rock
  if (sp < 26) for (let j = 0; j < 8; j++) F(x - 24 + (nz(j, 183) - 0.5) * 12 - sp * 0.2, wy - 6 - sp * (0.3 + nz(j, 184) * 0.6) + sp * sp * 0.035, 1 + (j % 2), 1);
}
const AMM = P('#54483f', '#7c6a56', '#a89270', '#ccb890', '#e8dab4', '#f8f0d4');
const OLDSHELL = memo(() => sprite(60, 46, 30, 34, b => {
  // stands on its rim, two thirds out of the water: whorls rounded like tubes, a dark seam between them, ribs across
  const R0 = 19, cy = -13, PITCH = 6.4;
  shape(b, -R0 - 1, cy - R0 - 1, R0 + 1, 2, (x, y) => y < 1 && x * x + (y - cy) ** 2 < R0 * R0, (x, y) => {
    const dx = x, dy = y - cy, r = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx);
    const w = (((r / PITCH - a / (Math.PI * 2)) % 1) + 1) % 1;                             // where across its whorl
    let v = 0.5 - (dx * 0.5 + dy * 0.8) / R0 * 0.24 + 0.34 * Math.sin(Math.PI * w) - 0.12 + (fbm(x / 3, y / 3, 191) - 0.5) * 0.12;
    if (r > 4) { const rib = Math.sin(a * (r > 12 ? 26 : 16) - r * 0.1); if (rib > 0.62) v += 0.12; else if (rib < -0.7) v -= 0.12; }
    if (w < 0.1 || w > 0.93) v -= 0.4;                                                        // the seam
    if (r < 2.2) v -= 0.35;
    if (r > R0 - 1.2) v -= 0.12;                                                              // the rim, in its own shade
    if (y > -2) return ((x | 0) & 1) ? I('#2a6a52') : I('#1f5444');                           // weed at its waterline
    return ramp(AMM, v, x, y);
  });
  shape(b, 9, -9, 20, 1, (x, y) => y < 0 && ((x - 14) / 5) ** 2 + ((y + 3) / 6) ** 2 < 1 && x * x + (y - cy) ** 2 < R0 * R0, AMM[0]);   // its dark mouth
  for (const [x, y] of [[-10, -26], [-15, -17], [-3, -29], [-12, -22]]) rect(b, x, y, 2, 1, AMM[5]);                                      // wet glints
  for (let i = 0; i < 7; i++) { const a = 2.4 + i * 0.32; rect(b, Math.cos(a) * (R0 - 1.5), cy + Math.sin(a) * (R0 - 1.5), 2, 2, I('#e8e0c8')); }   // barnacles on its rim
  rect(b, 4, -30, 3, 2, AMM[0]); put(b, 5, -31, AMM[0]);                                                                                    // a chip out of it
}, NO));
function shellAt(x, wy) {
  const bob = Math.round(Math.sin(G.t / 26) * 1.2);
  ctx.fillStyle = 'rgba(16,58,72,0.4)';
  for (let j = 0; j < 4; j++) F(x - 18 + j * 3 + Math.sin(G.t / 15 + j) * 1.5, wy + 2 + j * 2, 36 - j * 7, 1);
  img(OLDSHELL(), x, wy + bob);
  imgF(PERCH(), x - 3, wy + bob - 32, -1);
  ctx.fillStyle = '#eefaf6';
  for (let i = 0; i < 5; i++) { const o = Math.sin(G.t / 13 + i * 2.1); F(x - 22 + i * 10 + o * 1.5, wy + 1, 4, 1); }
}

// ---------------------------------------------------------------------------- under the surface (the bottom band)
const DEEP = P('#03182c', '#052038', '#082c48', '#0c3c5c', '#125072');
const UH = 46;
const uprof = x => 10 + 5 * Math.sin(x / W * Math.PI * 6 + 1) + 4 * Math.sin(x / W * Math.PI * 14) + 3 * Math.sin(x / W * Math.PI * 26 + 2) + 2 * Math.sin(x / W * Math.PI * 58 + 4);
const UREEF = memo(() => layer(W, UH, b => {
  shape(b, 0, 0, W, UH, (x, y) => y > UH - uprof(x), (x, y) => { const d = y - (UH - uprof(x)); return d < 1.5 ? PAL.SEA[3] : d < 3 && ((x | 0) & 1) ? PAL.SEA[2] : ramp(DEEP, 0.8 - d * 0.045 + (fbm(x / 6, y / 4, 201) - 0.5) * 0.4, x, y); });
  for (let i = 0; i < 13; i++) {                                    // sea fans and tube sponges
    const x = 10 + i * 36 + nz(i, 203) * 14, y = UH - uprof(x), c = [mixI(PAL.SHELL[2], PAL.SEA[1], 0.45), mixI(PAL.CLAM[2], PAL.SEA[2], 0.35), mixI(PAL.ORANGE[2], PAL.SEA[1], 0.5)][i % 3], c2 = mixI(c, PAL.SEA[5], 0.35);
    if (i % 2) { for (let k = -2; k <= 2; k++) { const L = 6 + nz(i, k + 9) * 5; line(b, x, y, x + k * 2.2, y - L, k % 2 ? c2 : c); } }
    else { rect(b, x - 2, y - 6, 2, 7, c); rect(b, x + 1, y - 4, 2, 5, c); put(b, x - 2, y - 7, c2); put(b, x + 1, y - 5, c2); }
  }
  for (const [x, r] of [[96, 5], [318, 6], [430, 4]]) {            // ammonite shells lying on it
    const y = UH - uprof(x) - r + 1;
    for (let a = 0; a < 12; a += 0.06) { const q = r - a * 0.5; if (q < 0.6) break; put(b, x + Math.cos(a) * q, y + Math.sin(a) * q, PAL.SEA[4]); }
  }
}));
function tileX(t, off, y) { const o = ((off % t.w) + t.w) % t.w; ctx.drawImage(t.img, -Math.round(o), y); if (t.w - o < W) ctx.drawImage(t.img, Math.round(t.w - o), y); }
function underSea(cx) {                                             // screen space
  const off = cx * 0.8, y0 = H - UH;
  ctx.save(); ctx.globalAlpha = 0.9; tileX(UREEF(), off, y0); ctx.restore();
  // kelp swaying up from the reef
  for (let i = Math.floor((off - 20) / 52); i * 52 < off + W + 20; i++) {
    if (nz(i, 211) < 0.3) continue;
    const lx = i * 52 + Math.floor(nz(i, 212) * 30), x = lx - off, base = H - uprof(((lx % W) + W) % W), n = 4 + Math.floor(nz(i, 213) * 4);
    for (let j = 0; j < n; j++) {
      const sx = x + Math.sin(G.t / 34 + j * 0.7 + i) * (1 + j * 0.5), sy = base - j * 4 - 3;
      if (sy < SEA_Y + 5) break;
      ctx.fillStyle = j % 2 ? '#1c6a58' : '#2a7c68'; F(sx, sy, 2, 4);
      if (j % 2) { ctx.fillStyle = '#3c9478'; F(sx + (j % 4 === 1 ? 2 : -2), sy + 1, 2, 1); }
    }
  }
  // a school of small fish, turning together
  const gx = (((900 - G.t * 0.35 - off) % (W + 160)) + W + 160) % (W + 160) - 80, gy = 244 + Math.sin(G.t / 60) * 3;
  for (let i = 0; i < 14; i++) {
    const x = gx + (nz(i, 221) - 0.5) * 54 + Math.sin(G.t / 40 + i) * 2, y = gy + (nz(i, 222) - 0.5) * 16 + Math.sin(G.t / 23 + i * 2) * 1.5;
    ctx.fillStyle = i % 3 ? 'rgba(150,226,220,0.8)' : 'rgba(214,246,240,0.9)'; F(x, y, 3, 1); F(x + 3, y - 1 + (Math.floor(G.t / 6 + i) % 2) * 2, 1, 1);
  }
  // a giant turtle gliding by, a dark shape
  const tx = (((520 + G.t * 0.12 - off) % (W + 200)) + W + 200) % (W + 200) - 100, ty = 242 + Math.round(Math.sin(G.t / 50) * 2), fl = Math.sin(G.t / 22);
  ctx.fillStyle = 'rgba(5,30,52,0.62)';
  for (let i = -13; i <= 13; i++) { const h = Math.round(5 * Math.sqrt(1 - (i / 13.5) ** 2)); F(tx + i, ty - h, 1, h * 2); }
  F(tx + 13, ty - 2, 5, 3); F(tx + 17, ty - 1, 2, 2); F(tx - 16, ty, 3, 1);
  for (let k = 0; k < 7; k++) { F(tx + 6 - k, ty + 3 + k * fl * 0.9 + (fl > 0 ? k * 0.4 : -k * 0.4) + 1, 3, 2); if (k < 4) F(tx - 9 - k, ty + 3 + k * 0.7, 2, 2); }
  ctx.fillStyle = 'rgba(58,168,184,0.5)'; F(tx - 8, ty - 5, 14, 1); F(tx - 3, ty - 3, 6, 1); F(tx + 4, ty - 2, 4, 1); F(tx - 9, ty - 2, 4, 1);
}

// -------------------------------------------------------------------------------------- where it all is at sea
// [kind, the world x it is abreast of, its waterline's y]; one near piece about every 500 px of the ride
const SEA_SET = [
  ['herd', 2200, 146], ['herd', 3900, 146],
  ['arch', 3030, 172], ['arch', 4120, 170],
  ['pod', 2550, 162], ['pod', 3560, 164],
  ['shell', 2462, 206], ['reef', 2950, 207], ['shell', 3420, 205], ['reef', 3880, 207], ['reef', 2130, 207]
];
const PAR = { herd: 0.22, pod: 0.4, arch: 0.45, shell: 0.7, reef: 0.7 };
function seaLife(cx) {
  const mid = cx + W / 2, a = clamp((mid - SEA0 - 60) / 240, 0, 1) * clamp((SEA1 - 450 - mid) / 400, 0, 1);
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  for (const k of ['herd', 'pod', 'arch', 'reef', 'shell']) for (const [kind, at, wy] of SEA_SET) {
    if (kind !== k) continue;
    const x = Math.round(lay(cx, at, PAR[k]));
    if (x < -120 || x > W + 120) continue;
    if (k === 'herd') herd(x, wy);
    else if (k === 'arch') archAt(x, wy);
    else if (k === 'pod') for (let i = 0; i < 3; i++) leaper(x, wy, i, 1);
    else if (k === 'reef') reefAt(x, wy);
    else shellAt(x, wy);
  }
  ctx.restore();
}

// =====================================================================================================================
// THE SEA CAVE
// =====================================================================================================================
const MIDC = P('#0e1626', '#141e32', '#1a2a40', '#223650', '#2c4662', '#3a5a78');
// ---------------------------------------------------------------------------- the middle layer (0.5): roof, pillars
const MROOF = memo(() => layer(W, 22, b => {
  shape(b, 0, 0, W, 22, (x, y) => y < 9 + 5 * Math.sin(x / W * Math.PI * 10) + 4 * Math.sin(x / W * Math.PI * 22 + 1) + 2 * Math.sin(x / W * Math.PI * 46), (x, y) => ramp(MIDC, 0.3 + y * 0.012 + (fbm(x / 6, y / 4, 231) - 0.5) * 0.4, x, y));
}));
const STAL = [26, 38, 52, 68, 86].map((h, k) => memo(() => sprite(26, 96, 13, 0, b => {
  const w = 5 + k * 1.3;
  shape(b, -12, 0, 12, h, (x, y) => Math.abs(x + Math.sin(y / 9 + k) * 1.2) < w * Math.pow(1 - y / h, 0.8) * (0.75 + 0.25 * fbm(y / 5, k, 233)) + 0.3,
    (x, y) => ramp(MIDC, 0.46 - x / w * 0.28 + (fbm(x / 3, y / 5, 234 + k) - 0.5) * 0.3 + (y > h - 5 ? 0.12 : 0), x, y));
  if (k % 2) put(b, 0, h - 1, I('#5af0c8'));
}, NO)));
const PILLAR = [0, 1].map(k => memo(() => sprite(84, 250, 42, 0, b => {
  const half = y => 9 + k * 3 + 24 * Math.pow(Math.abs(y - (112 + k * 16)) / 124, 2.2) + (fbm(y / 14, k, 241) - 0.5) * 6;
  shape(b, -42, 0, 42, 248, (x, y) => Math.abs(x - Math.sin(y / 50 + k * 2) * 3) < half(y), (x, y) => {
    const hw = half(y), u = (x - Math.sin(y / 50 + k * 2) * 3) / hw;
    let v = 0.5 - u * 0.3 + (fbm(x / 5, y / 9, 243 + k) - 0.5) * 0.34;
    if (u < -0.78) v += 0.16;                                        // a rim of light on the side of the roof hole
    if (Math.floor((y + fbm(x / 20, 0, 245) * 8) / 11) % 3 === 0) v -= 0.05;
    return ramp(MIDC, v, x, y);
  });
  for (let i = 0; i < 7; i++) { const y = 40 + nz(i, 247 + k) * 150, x = (nz(i, 249 + k) - 0.5) * half(y) * 1.2; rect(b, x, y, 2, 2, i % 2 ? I('#3ad0b0') : I('#3a9ae0')); }
}, NO)));
// the roof hole: sky, the lit inside of the hole, ferns and a vine over its edge
const SKYC = P('#4a88c0', '#6ea8d8', '#a0cce8', '#d8eef8');
const LITC = P('#1c2c42', '#2c4660', '#46688a', '#6a8eac', '#9cbcd0', '#d4e8ee');
const HOLE = memo(() => sprite(96, 84, 48, 30, b => {
  const edge = (x, y, rx, ry, sd) => (x / rx) ** 2 + (y / ry) ** 2 + (fbm(x / 6, y / 5, sd) - 0.5) * 0.3;
  shape(b, -42, -26, 42, 26, (x, y) => edge(x, y, 36, 21, 251) < 1, (x, y) => { const d = edge(x, y, 36, 21, 251); return ramp(LITC, 0.25 + (y < 0 ? -y / 21 * 0.5 : 0.05) + (d > 0.86 ? -0.18 : 0) + (fbm(x / 4, y / 3, 252) - 0.5) * 0.25, x, y); });
  // the sky, looked up at: palest in the middle of the hole, deeper blue at its edge
  shape(b, -34, -16, 34, 24, (x, y) => edge(x, y - 5, 29, 14.5, 253) < 1, (x, y) => ramp(SKYC, 0.78 - edge(x, y - 5, 29, 14.5, 253) * 0.62 + (fbm(x / 14, y / 5, 254) - 0.5) * 0.16, x, y));
  for (const [cx, cy, rx] of [[-11, 1, 8], [11, 9, 6]]) shape(b, cx - rx, cy - 3, cx + rx, cy + 3, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / 2.6) ** 2 < 1, (x, y) => y < cy ? 0xffffff : I('#dce8f0'));   // clouds
  // moss on the near rim, ferns spilling over it into the cave, vines hanging in
  for (let x = -30; x < 32; x += 3) { const y = 19.5 * Math.sqrt(Math.max(0, 1 - (x / 34) ** 2)) + 4; if (fbm(x / 5, 0, 257) > 0.42) rect(b, x, y - 1, 3, 2, (x & 2) ? I('#2a8a58') : I('#4aa860')); }
  for (const [x, s, sd] of [[-24, 0.9, 1], [-4, 1, 2], [17, 0.8, 3]]) {
    const y = 19.5 * Math.sqrt(Math.max(0, 1 - (x / 34) ** 2)) + 3;
    for (let k = 0; k < 6; k++) { const a = Math.PI / 2 + (k - 2.5) * 0.45, L = (6 + nz(k, sd + 255) * 4) * s; tube(b, bez([[x, y], [x + Math.cos(a) * L * 0.8, y - 2], [x + Math.cos(a) * L * 1.1, y + Math.sin(a) * L * 0.8]], 7), 0.9, 0.5, k % 2 ? I('#1f4a2c') : I('#3c8244')); }
  }
  for (const [x, y] of [[-30, -6], [-14, -15], [8, -16], [27, -8]]) { rect(b, x, y, 4, 1, I('#2a6a44')); rect(b, x + 1, y - 1, 2, 1, I('#4aa860')); }   // grass tufts on the far rim
  for (const [x, L] of [[-18, 24], [22, 30], [3, 16]]) for (let j = 0; j < L; j += 2) { const xx = x + Math.sin(j / 5 + x) * 1.6; rect(b, xx, 18 + j, 1, 2, j % 4 ? I('#2a7a48') : I('#1f5a3a')); if (j % 6 === 4) put(b, xx + (j % 12 ? 1 : -1), 18 + j, I('#58b464')); }
}, NO));
function shaft(x, y, gy) {                                           // the light that falls through the hole
  const g = (xa, xb, xc, xd, al) => { ctx.fillStyle = 'rgba(200,232,244,' + al + ')'; ctx.beginPath(); ctx.moveTo(x + xa, y + 16); ctx.lineTo(x + xb, y + 16); ctx.lineTo(x + xd, gy); ctx.lineTo(x + xc, gy); ctx.closePath(); ctx.fill(); };
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  g(-26, 26, 0, 96, 0.07); g(-18, 18, 14, 82, 0.07); g(-8, 10, 30, 64, 0.06);
  ctx.restore();
  glow(x + 48, gy - 2, 40, '#bfe8ff', 0.22);
  for (let i = 0; i < 16; i++) {                                    // motes drifting down in it
    const u = ((G.t * (0.0016 + nz(i, 261) * 0.0014) + nz(i, 262)) % 1), v = nz(i, 263) + Math.sin(G.t / 47 + i * 1.3) * 0.08;
    const yy = y + 18 + u * (gy - y - 22), xx = x + (-22 + 44 * v) + u * (48 + (v - 0.5) * 40);
    ctx.fillStyle = 'rgba(244,250,232,' + (0.35 + 0.5 * Math.abs(Math.sin(G.t / 31 + i))).toFixed(2) + ')'; F(xx, yy, 1, 1);
  }
}
// ----------------------------------------------------------------- the near rock face (1.0) with the mosasaur in it
const NEARC = P('#0e1626', '#131d30', '#1a273d', '#22334c', '#2c425e', '#3a5874');
const BONE = P('#3a4a62', '#5a6c84', '#8296ac', '#aabccc', '#d0dce4');
const FW = 330, FH = 150;
const faceBot = x => 44 - 150 * Math.pow(Math.max(0, (Math.abs(x) - 118) / 46), 2.2) + (fbm(x / 16, 0, 271) - 0.5) * 14 + Math.max(0, 7 - Math.abs((((x + 400) % 41) + 41) % 41 - 20) * 1.4) * (nz(Math.floor((x + 400) / 41), 272) > 0.4 ? 1.6 : 0.3);
const FACE = memo(() => sprite(FW + 10, FH + 12, FW / 2 + 5, 108, b => {
  shape(b, -FW / 2, -108, FW / 2, 60, (x, y) => y < faceBot(x), (x, y) => {
    const d = faceBot(x) - y, bed = (x / 152) ** 2 + ((y - 2) / 27) ** 2;
    let v = 0.4 + (fbm(x / 11, y / 7, 273) - 0.5) * 0.5 + (y < -70 ? (y + 70) * 0.004 : 0);
    if (Math.floor((y + fbm(x / 30, 0, 274) * 14) / 9) % 2) v -= 0.05;                    // strata
    if (d < 3) v += 0.3; else if (d < 7) v += 0.12;                                       // the under-edge catches the glow
    if (bed < 1) v += 0.1 * (1 - bed) + 0.06;                                              // the cleaned bed round the bones
    return ramp(NEARC, v, x, y);
  });
  for (let i = 0; i < 34; i++) { const x = -150 + nz(i, 275) * 300, y = -96 + nz(i, 276) * 120; if (y < faceBot(x) - 8 && (x / 150) ** 2 + ((y - 2) / 30) ** 2 > 1.1) line(b, x, y, x + 5 + nz(i, 277) * 9, y + 1 + (i % 3), NEARC[0]); }
  for (let i = 0; i < 12; i++) { const x = -140 + nz(i, 278) * 280, y = -90 + nz(i, 279) * 100; if (y < faceBot(x) - 6 && (x / 150) ** 2 + ((y - 2) / 30) ** 2 > 1.15) rect(b, x, y, 2, 2, i % 2 ? I('#5af0c8') : I('#4ab8ff')); }
  // small fossils in the rock round it: ammonites (a dark coil, lit on its lower lip) and a trilobite
  for (const [fx, fy, r] of [[-62, -42, 6], [74, -40, 5], [126, -30, 4], [-98, -38, 4]]) {
    for (let a = 0; a < 14; a += 0.05) { const q = r - a * r / 13; if (q < 0.7) break; put(b, fx + Math.cos(a) * q, fy + Math.sin(a) * q, NEARC[0]); if (Math.sin(a) > 0.4) put(b, fx + Math.cos(a) * q, fy + Math.sin(a) * q + 1, BONE[0]); }
  }
  for (const [fx, fy] of [[-128, -20], [30, -48]]) { oval(b, fx, fy, 4, 3, NEARC[0]); for (let x = -3; x <= 3; x += 2) { put(b, fx + x, fy - 2, BONE[0]); put(b, fx + x, fy + 3, NEARC[5]); } line(b, fx - 4, fy, fx + 4, fy, BONE[0]); line(b, fx, fy - 2, fx, fy + 2, NEARC[5]); }
  // ---- the mosasaur, its head to the left: skull 52 px, 60 vertebrae, ribs, four paddles, the tail's down-bent fin
  const B0 = BONE[0], B1 = BONE[1], B2 = BONE[2], B3 = BONE[3];
  const sy = x => Math.sin((x + 80) / 46) * 3 + (x > 96 ? ((x - 96) ** 2) / 70 : 0);
  // skull
  poly(b, [[-140, 0], [-120, -6], [-100, -9], [-90, -8], [-86, -2], [-90, 2], [-112, 2], [-138, 2]], B2);
  poly(b, [[-138, 5], [-112, 5], [-90, 4], [-85, 0], [-84, 6], [-92, 9], [-118, 9], [-136, 7]], B1);
  line(b, -138, 0, -102, -9, B3); line(b, -102, -9, -91, -8, B3);
  oval(b, -97, -4, 3, 2.5, NEARC[0]); put(b, -98, -5, B0); rect(b, -110, -5, 4, 2, NEARC[1]); rect(b, -128, -2, 2, 1, NEARC[1]);
  for (let x = -136; x < -92; x += 4) { rect(b, x, 2, 1, 2, B3); put(b, x + 2, 4, B3); rect(b, x + 2, 3, 1, 2, B2); }       // teeth
  // spine
  for (let i = 0; i < 60; i++) {
    const x = -82 + i * 3.7, y = sy(x), k = i / 60, hgt = k < 0.55 ? 4 : Math.max(2, 4 - (k - 0.55) * 5);
    rect(b, x, y - hgt / 2, 2, hgt, i % 2 ? B2 : B1); put(b, x, y - hgt / 2, B3);
    const sp = k < 0.6 ? 5 + Math.sin(k * 5) * 2 : 3 + (k > 0.82 ? (k - 0.82) * 20 : 0);                                   // the spines; taller on the tail fin
    line(b, x + 1, y - hgt / 2 - 1, x + 2 + (k > 0.6 ? 1 : 0), y - hgt / 2 - sp, B0);
    if (k > 0.72) line(b, x + 1, y + hgt / 2, x + 2, y + hgt / 2 + 2 + (k > 0.82 ? (k - 0.82) * 14 : 0), B0);
    if (i > 2 && i < 26 && i % 2 === 0) {                                                                                 // ribs
      const L = 20 - Math.abs(i - 12) * 0.9, pts = bez([[x + 1, y + 2], [x + 4, y + L * 0.6], [x + 8 + L * 0.25, y + L]], 9);
      for (let j = 0; j < pts.length - 1; j++) line(b, pts[j][0], pts[j][1], pts[j + 1][0], pts[j + 1][1], j < 5 ? B1 : B0);
    }
  }
  // paddles: an arm bone, then rows of small finger bones fanning back
  for (const [px, s] of [[-66, 1], [10, 0.72]]) {
    const py = sy(px) + 4;
    line(b, px, py, px + 3 * s, py + 9 * s, B2, 2);
    for (let f = 0; f < 5; f++) { const a = 1.05 - f * 0.2; for (let j = 0; j < 6 - (f === 0 || f === 4 ? 1 : 0); j++) { const d = (11 + j * 4) * s; rect(b, px + 3 * s + Math.cos(a) * d * 0.9 - 1, py + 3 * s + Math.sin(a) * d, 2, 2, j % 2 ? B1 : B2); } }
  }
}, NO));
function threads(x0, y0, n, seed) {                                  // glow-worm threads: beads of light, a slow wave
  for (let i = 0; i < n; i++) {
    const x = x0 + i * 7 + Math.floor(nz(i, seed) * 4), L = 8 + Math.floor(nz(i, seed + 1) * 15), top = y0 + Math.floor(nz(i, seed + 2) * 5);
    ctx.fillStyle = 'rgba(90,200,190,0.22)'; F(x, top, 1, L);
    for (let j = 2; j < L; j += 3) {
      const k = 0.5 + 0.5 * Math.sin(G.t / 26 - j * 0.35 + i * 1.7);
      ctx.fillStyle = k > 0.75 ? '#d8fff0' : k > 0.4 ? '#5af0c8' : '#2a8a78'; F(x, top + j, 1, 1);
    }
    const e = 0.5 + 0.5 * Math.sin(G.t / 26 - L * 0.35 + i * 1.7);
    ctx.fillStyle = e > 0.5 ? '#d8fff0' : '#5af0c8'; F(x, top + L, 1, 2); F(x - 1, top + L, 3, 1);
  }
  glow(x0 + n * 3.5, y0 + 18, 30, '#5af0c8', 0.13 + 0.04 * Math.sin(G.t / 26));
}
const FACE_AT = 5122, FACE_Y = 104, HOLES = [[4676, 64, 7], [5610, 62, 0]], PILLARS = [[4610, 0], [5460, 1], [6040, 0]];
function caveBack(cx) {                                              // screen space, over the cave's far wall
  const a = Math.max(0, Math.round(CAVE0 + 60 - cx)), z = Math.min(W, Math.round(CAVE1 - 20 - cx));
  if (z <= a) return;
  ctx.save(); ctx.beginPath(); ctx.rect(a, 0, z - a, H); ctx.clip();
  const off = cx * 0.5, holeLx = HOLES.map(h => h[0] * 0.5 + W / 4);
  tileX(MROOF(), off, 0);
  for (let i = Math.floor((off - 20) / 23); i * 23 < off + W + 20; i++) {
    if (nz(i, 281) < 0.22) continue;
    const lx = i * 23 + Math.floor(nz(i, 282) * 12);
    if (holeLx.some(h => Math.abs(lx - h) < 44)) continue;
    img(STAL[Math.floor(nz(i, 283) * nz(i, 284) * 5.4) % 5](), lx - off, 3);
  }
  for (const [at, y] of HOLES) {
    const x = lay(cx, at, 0.5);
    if (x < -160 || x > W + 60) continue;
    img(HOLE(), x, y);
    const u = ((G.t + at) % 420) / 420, bx = x - 34 + u * 68, by = y - 2 + Math.sin(u * 9) * 3;       // a pterosaur crossing the sky outside
    if (u > 0.08 && u < 0.92) { ctx.fillStyle = '#2c4460'; const up = Math.floor(G.t / 8) % 2; F(bx - 3, by - up, 3, 1); F(bx + 1, by - up, 3, 1); F(bx, by, 2, 1); }
  }
  for (const [at, k] of PILLARS) { const x = lay(cx, at, 0.5); if (x > -50 && x < W + 50) img(PILLAR[k](), x, 0); }
  for (const [at, y, fall] of HOLES) { const x = lay(cx, at, 0.5); if (x > -160 && x < W + 60) { shaft(x, y, 214); if (fall) waterfall(x + fall, y + 18, Math.round(groundAt(cx + x + fall))); } }
  // the near rock face and its skeleton, at the play plane's speed like the mission's other fossils
  const fx = FACE_AT - cx;
  if (fx > -FW && fx < W + FW) {
    img(FACE(), fx, FACE_Y);
    threads(fx - 2, FACE_Y + 40, 11, 291);
    threads(fx - 128, FACE_Y + 36, 5, 295);
  }
  ctx.restore();
}
// --------------------------------------------------------------------------- world space, behind the hero: waterfall
function waterfall(x, y0, gy) {                                      // pours over the roof hole's near rim (the middle layer)
  x = Math.round(x);
  ctx.fillStyle = 'rgba(96,180,200,0.30)'; ctx.fillRect(x - 2, y0, 5, gy - y0);
  ctx.fillStyle = 'rgba(150,220,226,0.35)'; ctx.fillRect(x - 1, y0, 2, gy - y0);
  ctx.fillStyle = 'rgba(216,246,244,0.8)'; ctx.fillRect(x - 3, y0, 7, 1);
  for (let j = 0; j < 26; j++) {
    const y = y0 + (j * 37 + G.t * (2.6 + (j % 3) * 0.5)) % (gy - y0 + 10) - 10, L = 5 + (j % 4) * 3;
    ctx.fillStyle = j % 3 ? 'rgba(216,246,244,0.75)' : 'rgba(255,255,255,0.9)'; ctx.fillRect(x - 2 + (j % 5), Math.round(y), 1, Math.max(0, Math.min(L, gy - Math.round(y), Math.round(y) + L - y0)));
  }
  ctx.fillStyle = 'rgba(226,248,244,0.8)';                           // spray where it lands
  for (let j = 0; j < 10; j++) { const q = (G.t + j * 5) % 24, dx = (nz(j, 301) - 0.5) * 2 * (3 + q * 0.5); ctx.fillRect(Math.round(x + dx), Math.round(gy - 1 - q * 0.9 + q * q * 0.04), 1, 1); }
  glow(x, gy - 4, 16, '#8ae0e8', 0.25);
}
// ------------------------------------------------------------ world space, on the floor: tide pools, floor fossils
const POOLS = [[4856, 17], [5066, 12], [5236, 9], [5540, 13], [5760, 17], [5900, 11]];
function pool(x, w, i) {
  const gy = Math.round(groundAt(x));
  ctx.fillStyle = '#0a1422'; ctx.fillRect(x - w - 1, gy, w * 2 + 2, 5);
  ctx.fillStyle = '#0e4a5c'; ctx.fillRect(x - w, gy, w * 2, 4);
  ctx.fillStyle = '#16788a'; ctx.fillRect(x - w + 1, gy + 1, w * 2 - 2, 2);
  ctx.fillStyle = '#8ae8e0';
  for (let k = 0; k < 3; k++) { const u = ((G.t * 0.25 + k * 9 + i * 5) % (w * 2 - 5)); ctx.fillRect(Math.round(x - w + 1 + u), gy + 1 + (k % 2), 3, 1); }
  for (let k = 0; k < 3; k++) {                                      // anemones glowing at its edge
    const ax = x - w + 3 + k * (w - 3), c = (k + i) % 2 ? '#ff8ac0' : '#7af0d0', up = Math.floor(G.t / 20 + k + i) % 2;
    ctx.fillStyle = c; ctx.fillRect(ax, gy - 1 - up, 1, 2 + up); ctx.fillRect(ax - 1, gy - 2 - up, 1, 1); ctx.fillRect(ax + 1, gy - 2 - up, 1, 1);
    glow(ax, gy - 1, 7, c, 0.3 + 0.1 * Math.sin(G.t / 24 + k + i));
  }
}
const FBONE = [I('#33475e'), I('#496078'), I('#647c94')];
const FLOORFOS = [
  memo(() => sprite(18, 12, 9, 6, b => { oval(b, 0, 0, 7, 4, FBONE[0]); for (let x = -5; x <= 5; x += 2) line(b, x, -3, x, 3, FBONE[1]); line(b, -6, 0, 6, 0, FBONE[2]); oval(b, -6, 0, 2, 3, FBONE[1]); }, NO)),   // a trilobite
  memo(() => sprite(16, 16, 8, 8, b => { for (let a = 0; a < 14; a += 0.05) { const r = 6.5 - a * 0.48; if (r < 0.8) break; put(b, Math.cos(a) * r, Math.sin(a) * r, a < 6.3 ? FBONE[2] : FBONE[1]); } for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; put(b, Math.cos(a) * 5, Math.sin(a) * 5, FBONE[0]); } }, NO)),   // an ammonite
  memo(() => sprite(16, 10, 8, 8, b => { for (let j = -3; j <= 3; j++) line(b, 0, 0, j * 2, -6 + Math.abs(j), j % 2 ? FBONE[1] : FBONE[2]); rect(b, -2, 0, 5, 1, FBONE[1]); }, NO)),   // a fan shell
  memo(() => sprite(22, 8, 11, 4, b => { for (let i = 0; i < 6; i++) { rect(b, -9 + i * 3, -1 + Math.round(Math.sin(i) * 1), 2, 3, i % 2 ? FBONE[1] : FBONE[2]); } poly(b, [[-10, -2], [-10, 2], [-6, 0]], FBONE[1]); }, NO))   // a row of backbones
];
function caveFloor(cx) {
  for (const [x, w] of POOLS) if (x > cx - 40 && x < cx + W + 40) pool(x, w, x % 7);
  for (let i = Math.floor((cx - 20) / 58); i * 58 < cx + W + 20; i++) {
    const x = i * 58 + Math.floor(nz(i, 311) * 30);
    if (x < CAVE0 + 80 || x > CAVE1 - 80 || nz(i, 312) < 0.25) continue;
    const gy = Math.max(groundAt(x - 8), groundAt(x + 8));
    img(FLOORFOS[Math.floor(nz(i, 313) * 4)](), x, Math.round(gy) + 13 + Math.floor(nz(i, 314) * 22));
  }
  // glowing algae where the tide wets the rock
  const ty = Math.round(L11.tideY ? L11.tideY() : 268);
  for (let i = Math.floor(cx / 9); i * 9 < cx + W; i++) {
    if (nz(i, 321) < 0.45) continue;
    const x = i * 9 + Math.floor(nz(i, 322) * 5), k = 0.5 + 0.5 * Math.sin(G.t / 30 + i);
    if (x < CAVE0 + 70 || x > CAVE1 - 40) continue;
    ctx.fillStyle = k > 0.6 ? '#5af0c8' : '#2a8a78'; ctx.fillRect(x, ty - 2 - Math.floor(nz(i, 323) * 7), 2, 1);
  }
}

// =====================================================================================================================
// the hooks
// =====================================================================================================================
const bg0 = L11.drawBG, behind0 = L11.drawBehind, ground0 = L11.drawGround;
L11.drawBG = function (cx) {
  bg0(cx);
  if (cx + W > SEA0 - 100 && cx < SEA1) seaLife(cx);
  if (cx + W > CAVE0 && cx < CAVE1) caveBack(cx);
};
L11.drawBehind = function (cx) {
  // the small fossil at x 5150 makes way for the mosasaur: its one picture is left out (the real build deletes its entry)
  const d0 = ctx.drawImage;
  ctx.drawImage = function (im, x, y) { if (arguments.length === 3 && im.width > 100 && im.width < 126 && im.height < 64 && x > 5040 && x < 5140 && y > 60 && y < 112) return; return d0.apply(ctx, arguments); };
  try { behind0(cx); } finally { delete ctx.drawImage; if (ctx.drawImage !== d0) ctx.drawImage = d0; }
};
L11.drawGround = function (cx) {
  ground0(cx);
  if (cx + W > CAVE0 && cx < CAVE1) caveFloor(cx);
  if (cx + W > SEA0 && cx < SEA1) {                                   // under the surface, only where the sea is
    const a = Math.max(0, Math.round(SEA0 + 20 - cx)), z = Math.min(W, Math.round(SEA1 - 10 - cx));
    if (z > a) { ctx.save(); ctx.translate(Math.round(cx), 0); ctx.beginPath(); ctx.rect(a, SEA_Y + 3, z - a, H - SEA_Y); ctx.clip(); underSea(cx); ctx.restore(); }
  }
};
}
