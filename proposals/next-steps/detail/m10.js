'use strict';
// =====================================================================================================================
// MISSION 10 (WINTER TOY WORKS), "more detail" PROPOSAL PICTURES. NOT game content: nothing here is in
// src/manifest.json and nothing here plays. It only paints, inside the real mission, what two spots could look like:
//   the Sled Run (x 2120-5200): an aurora, a ski lift with toy gondolas, a log cabin with smoke, a frozen pond with
//     wind-up penguins skating under a string of fairy lights, sled ruts in the snow
//   the Music Box Hall (x 8300-8900): the four brass gears turn (they are baked into a still layer today), a
//     music-box cylinder with steel pins that pluck a comb, rising notes, a wind-up dancer turning on top, a wall
//     clock with a swinging pendulum and moving hands
//   node tools/harness/harness.mjs render --level 10 --x 3000 --frames 240 --god --scale 2 \
//     --extra proposals/next-steps/detail/clean.js --extra proposals/next-steps/detail/m10.js --out <file.png>
//   (the hall: --x 8660). Deterministic: noise tables, hsh and G.t only.
// How it gets between the mission's own layers: the scenery painter draws its far layers inside one function, so this
// file wraps LEVELS[9].drawBG and watches ctx.drawImage while it runs (the sky is its first picture: the aurora goes
// right after it, under the mountains; the hall's wall picture is swapped for one without gears). The real build
// needs none of that: see the notes at the end of each part.
// =====================================================================================================================
var M10D = {};
{
const Math = globalThis.Math;
const PX = M8.px, { NONE, buf, put, rect, shape, oval, poly, line, capsule, bake } = PX;
const I = M8.I, P = M8.P, fbm = M8.fbm, nz = M8.nz, mixI = M8.mixI, glow = M8.glow, OUTI = M8.OUTI, memo = M8.memo;
const { PAL, ramp, lit, sprite, layer, bay } = M10;
const SN = PAL.SNOW, TIN = PAL.TIN, NIGHT = PAL.NIGHT, WOOD = PAL.WOOD, GOLD = PAL.GOLD;
const S0 = L10.S0, S1 = L10.S1, ROOM_X = L10.ROOM_X, HALL_X = L10.HALL_X, FLOOR = GROUND;
const css = c => '#' + (c | 0).toString(16).padStart(6, '0');
const img = (s, x, y) => ctx.drawImage(s.img, Math.round(x) - s.ox, Math.round(y) - s.oy);
const R4 = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
const TAU = Math.PI * 2;

// =====================================================================================================================
// THE SLED RUN
// =====================================================================================================================
// --------------------------------------------------------------------------------------------------------- the aurora
// Two baked strips of dithered rays (teal at the foot, violet at the top), 960 px wide and seamless. Per frame they
// are blitted in 8 px slices that ride a slow wave, lighter over the sky, before the mountains are drawn.
const AW = 960, AH = 112;
function auroraStrip(seed, lean) {
  const per = (x, sc, s, o = 2) => { const v = fbm(x / sc, 0, s, o); return x < AW - 96 ? v : v + (fbm((x - AW) / sc, 0, s, o) - v) * (x - (AW - 96)) / 96; };
  const b = buf(AW + 8, AH, 0, 0);
  for (let X = 0; X < AW + 8; X++) {
    const x = X % AW;
    const foot = 92 - 16 * per(x, 70, seed) - 7 * Math.sin(x / AW * TAU * 5 + seed), tall = 30 + 58 * per(x, 23, seed + 1);
    const env = clamp((per(x, 120, seed + 2, 3) - 0.36) * 4.2, 0, 1), ray = 0.3 + 0.7 * clamp((per(x + lean, 5.5, seed + 3) - 0.25) * 1.9, 0, 1);
    for (let y = Math.max(0, Math.floor(foot - tall)); y <= foot; y++) {
      const u = (foot - y) / tall, v = env * ray * Math.pow(1 - u, 1.25) * (u < 0.07 ? 1.25 : 1), f = clamp(v, 0, 1) * 3, i = Math.floor(f);
      const lv = Math.min(3, i + (f - i > bay(X, y) ? 1 : 0));
      if (!lv) continue;
      const band = u + (bay(X + 2, y + 1) - 0.5) * 0.22;
      const tones = band < 0.34 ? [0, PAL.TEAL[2], PAL.TEAL[3], I('#7ae0b4')] : band < 0.62 ? [0, mixI(PAL.TEAL[1], PAL.PURP[2], 0.5), mixI(PAL.TEAL[3], PAL.PURP[3], 0.45), PAL.TEAL[3]] : [0, PAL.PURP[1], PAL.PURP[2], PAL.PURP[3]];
      put(b, X, y, tones[lv]);
    }
  }
  return bake(b);
}
const AUR = [memo(() => auroraStrip(301, 0)), memo(() => auroraStrip(331, 40))];
function aurora(cx) {
  const t = G.t, breathe = 0.86 + 0.14 * Math.sin(t / 150);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 2; k++) {
    const strip = AUR[k](), off = Math.floor((((cx - S0) * 0.03 + t * (k ? -0.035 : 0.05) + k * 380) % AW + AW) % AW);
    for (let sx = 136; sx < W; sx += 8) {
      const src = (sx + off) % AW, dy = Math.round(4 * Math.sin(t / 110 + sx / 64 + k * 2) + (k ? 10 : 0));
      ctx.globalAlpha = (k ? 0.34 : 0.6) * breathe * clamp((sx - 128) / 70, 0, 1);            // none over the moon
      ctx.drawImage(strip, src, 0, 8, AH, sx, 4 + dy, 8, AH);
    }
  }
  ctx.restore();
}

// ------------------------------------------------------------------------------------------------- the middle distance
// Everything here scrolls with the mid pines (parallax 0.5) and, like them, stands on the slope's line on the screen.
const MID_P = 0.5;
const gyM = (cx, sx) => cx >= S0 && cx <= S1 - W ? L10.TOP + L10.K * sx : Math.min(224, groundAt(cx + sx));
// a pine, as the scenery paints it (src/level10_scenery.js)
function pine(b, x, base, h, w, dark = 0) {
  const tiers = Math.max(3, Math.round(h / 10));
  rect(b, x - 1, base - 5, 3, 5, WOOD[dark ? 0 : 1]);
  for (let i = 0; i < tiers; i++) {
    const ty = base - 3 - h + i * (h / tiers) * 0.86, th = (h / tiers) * 1.7, tw = w * (0.3 + 0.7 * (i + 1) / tiers);
    shape(b, x - tw / 2, ty, x + tw / 2, ty + th, (px, py) => Math.abs(px - x) <= (py - ty) / th * tw / 2 + (nz(px | 0, i) > 0.6 ? 1 : 0), (px, py) => {
      const v = (py - ty) / th, e = Math.abs(px - x) / ((py - ty) / th * tw / 2 + 0.01);
      if (v < 0.5 + 0.25 * nz((px / 2) | 0, i + 7) - (px > x ? 0.18 : 0) && !dark) return px < x + 1 ? (v < 0.2 ? SN[5] : SN[4]) : SN[2];
      if (dark) return v < 0.35 && px < x ? SN[dark > 1 ? 0 : 1] : PAL.PINE[dark > 1 ? 0 : 1];
      return ramp(PAL.PINE, (px < x ? 0.75 : 0.35) - v * 0.2 + (e > 0.85 ? -0.1 : 0), px, py);
    });
  }
}
// THE SKI LIFT: a steel pylon (origin: its foot on the slope's line), 108 px to the arm
const PYL_H = 108, PYL_D = 260, PYL_0 = 1124, PYL_N = 7;
const PYLON = memo(() => sprite(44, 160, 22, 124, b => {
  const half = y => 2.2 + (y + PYL_H) / PYL_H * 5.2;
  for (let y = -PYL_H + 4; y < 34; y++) { const w = half(y); put(b, -w, y, TIN[2]); put(b, -w + 1, y, TIN[1]); put(b, w, y, TIN[0]); put(b, w - 1, y, TIN[1]); }
  for (let y = -PYL_H + 8; y < 30; y += 13) { const w0 = half(y), w1 = half(y + 13); line(b, -w0 + 1, y, w1 - 1, y + 13, TIN[0]); line(b, w0 - 1, y, -w1 + 1, y + 13, TIN[1]); rect(b, Math.round(-w0), y, Math.round(w0 * 2) + 1, 1, TIN[1]); }
  rect(b, -2, -PYL_H - 2, 5, 8, TIN[1]); rect(b, -2, -PYL_H - 2, 1, 8, TIN[3]);                  // the head
  line(b, -8, -PYL_H - 5, 8, -PYL_H + 3, TIN[0], 3); line(b, -8, -PYL_H - 6, 8, -PYL_H + 2, TIN[2], 1);   // the arm, far end up left
  for (const [ex, ey] of [[-8, -PYL_H - 3], [8, -PYL_H + 5]]) { rect(b, ex - 3, ey - 1, 7, 3, NIGHT[1]); put(b, ex - 2, ey, TIN[3]); put(b, ex + 2, ey, TIN[3]); }
  rect(b, -9, -PYL_H - 8, 8, 2, SN[5]); rect(b, -3, -PYL_H - 5, 7, 2, SN[5]); rect(b, 3, -PYL_H - 1, 7, 1, SN[4]); rect(b, -2, -PYL_H - 4, 5, 1, SN[4]);
  rect(b, -1, -PYL_H + 7, 3, 3, I('#fff0b0')); rect(b, -2, -PYL_H + 6, 5, 1, NIGHT[1]);                 // a small lamp
  for (let y = -PYL_H + 30; y < 20; y += 26) rect(b, -1, y, 3, 1, SN[4]);                             // snow on the braces
}, { noOut: true }));
// a toy gondola hanging from the cable (origin: the cable). dim = on the far cable
const GCOL = [PAL.RED, PAL.TEAL, PAL.GOLD];
const GONDOLA = [0, 1, 2, 3, 4, 5].map(k => memo(() => sprite(26, 30, 13, 3, b => {
  const dim = k >= 3, col = GCOL[k % 3].map(c => dim ? mixI(c, NIGHT[2], 0.5) : mixI(c, NIGHT[2], 0.12)), warm = dim ? I('#c89848') : I('#ffd060');
  rect(b, -3, -1, 7, 2, dim ? TIN[0] : TIN[1]); put(b, -2, -1, TIN[3]); put(b, 2, -1, TIN[3]);
  rect(b, 0, 1, 1, 6, dim ? TIN[0] : TIN[2]); rect(b, -4, 6, 9, 1, dim ? TIN[0] : TIN[2]);
  lit(b, col, 3, m => { rect(b, -7, 8, 15, 12, m); rect(b, -8, 10, 17, 8, m); }, { amb: 0.55 });
  rect(b, -6, 7, 13, 1, dim ? SN[2] : SN[5]); rect(b, -7, 8, 15, 1, dim ? SN[1] : SN[4]);
  rect(b, -6, 10, 13, 5, col[0]); rect(b, -5, 11, 5, 3, warm); rect(b, 1, 11, 5, 3, warm);
  if (!dim) { rect(b, -5, 11, 5, 1, I('#fff0b0')); rect(b, 1, 11, 5, 1, I('#fff0b0')); }
  rect(b, -8, 16, 17, 1, dim ? mixI(PAL.CREAM[3], NIGHT[2], 0.5) : PAL.CREAM[3]);
})));
function pylonTop(cx, k, far) { const sx = PYL_0 + k * PYL_D - cx * MID_P, y = gyM(cx, sx) - PYL_H; return far ? [sx - 8, y - 4] : [sx + 8, y + 4]; }
function cableAt(cx, lx, far) {                                   // the cable's point over layer x lx
  const k = Math.floor((lx - PYL_0) / PYL_D), u = (lx - PYL_0) / PYL_D - k, a = pylonTop(cx, k, far), z = pylonTop(cx, k + 1, far);
  return [a[0] + (z[0] - a[0]) * u, a[1] + (z[1] - a[1]) * u + 9 * 4 * u * (1 - u)];
}
function liftCable(cx, far) {
  const off = cx * MID_P, a = Math.max(PYL_0, off - 20), z = Math.min(PYL_0 + PYL_N * PYL_D - 1, off + W + 20);
  ctx.fillStyle = far ? '#46507a' : '#1c2444';
  for (let lx = Math.floor(a / 2) * 2; lx < z; lx += 2) { const q = cableAt(cx, lx, far); ctx.fillRect(Math.round(q[0]), Math.round(q[1]), 2, 1); }
  const gap = 104, v = far ? -0.42 : 0.42, first = Math.floor((a - 40 - G.t * v) / gap);
  for (let j = first; j * gap + G.t * v < z + 40; j++) {
    const lx = j * gap + G.t * v + (far ? 52 : 0);
    if (lx < PYL_0 + 6 || lx > PYL_0 + PYL_N * PYL_D - 6) continue;
    const q = cableAt(cx, lx, far), sway = Math.round(Math.sin(G.t / 34 + j * 1.9) * 1.2), kind = ((j % 3) + 3) % 3 + (far ? 3 : 0);
    img(GONDOLA[kind](), q[0] + sway, q[1]);
    if (!far) glow(q[0] + sway, q[1] + 13, 11, '#ffd060', 0.28);
  }
}
function liftPylons(cx) {
  const off = cx * MID_P;
  for (let k = 0; k <= PYL_N; k++) { const sx = PYL_0 + k * PYL_D - off; if (sx < -30 || sx > W + 30) continue; const y = gyM(cx, sx); img(PYLON(), sx, y); glow(sx, y - PYL_H + 9, 9, '#ffd880', 0.4); }
}

// THE SKATERS' POND: a snow shelf behind the track (origin: the middle of the pond), a log cabin on its knoll
const ICE = P('#35588e', '#4672aa', '#5c8cc2', '#7eb4de', '#a8dcf4');
const POND = { rx: 58, ry: 9, x: 12, y: 1 }, CABIN_X = -104;
const rim = x => -13 - 9 * Math.exp(-(((x - CABIN_X) / 36) ** 2)) + 3 * fbm(x / 13, 0, 411) + Math.max(0, Math.abs(x + 12) - 122) ** 2 / 26 + Math.max(0, x - 84) * L10.K;   // downhill on the right, as the slope
const SHELF = memo(() => sprite(330, 130, 170, 64, b => {
  for (const [px, ph, pw] of [[-150, 30, 17], [-62, 34, 18], [-38, 24, 15], [34, 30, 17], [58, 22, 14], [96, 36, 19], [118, 24, 15]]) pine(b, px, rim(px) + 4, ph, pw, 1);
  // the terrace fades into the hillside at both ends (dithered), so it never ends in a cliff
  const fade = x => clamp(Math.min((x + 168) / 46, (158 - x) / 46), 0, 1);
  shape(b, -168, -40, 158, 64, (x, y) => y >= rim(x) && bay(x, y) < Math.min(fade(x) * 1.05, (rim(x) + 40 - y) / 16), (x, y) => { const d = y - rim(x), e = fade(x) > 0.75; return d < 1 && e ? SN[4] : d < 2.5 && e ? SN[3] : ramp([SN[1], SN[2], SN[3]], 0.2 + d / 90 + (fbm(x / 17, y / 5, 412) - 0.5) * 0.55, x, y, 0.8); });
  // the ice: dark and glassy, its far edge in the bank's shadow, a snow lip in front, the moon's streak, skate tracks
  const inP = (x, y, g = 0) => ((x - POND.x) / (POND.rx + g)) ** 2 + ((y - POND.y) / (POND.ry + g * 0.5)) ** 2 <= 1;
  shape(b, -60, -12, 84, 14, (x, y) => inP(x, y, 2), (x, y) => y < POND.y ? SN[1] : SN[4]);
  shape(b, -60, -12, 84, 14, (x, y) => inP(x, y), (x, y) => {
    const v = (y - POND.y) / POND.ry, far = !inP(x, y - 1.6), streak = fbm(x / 9, y * 1.7, 413) > 0.62;
    if (far) return ICE[0];
    if (Math.abs(x - 40 - v * 3) < 2.2 + v * 0.8 && bay(x, y * 2) > 0.3) return ICE[4];
    return ramp(ICE, 0.3 + v * 0.16 + (streak ? 0.22 : 0), x, y, 0.7);
  });
  for (let a = 0; a < 200; a++) { const th = a / 200 * TAU, x = POND.x + Math.cos(th) * 40, y = POND.y + 0.5 + Math.sin(th) * 5; if (nz(a >> 2, 414) > 0.3) put(b, x, y, ICE[3]); }
  for (let a = 0; a < 90; a++) { const th = a / 90 * TAU, x = POND.x - 6 + Math.sin(th) * 22, y = POND.y + Math.sin(th * 2) * 3.2; if (nz(a >> 1, 415) > 0.35) put(b, x, y, ICE[3]); }
  // two posts for the fairy lights, a bench, a pair of rocks under snow
  for (const px of [-46, 74]) { const y = rim(px); rect(b, px, y - 17, 2, 19, WOOD[2]); rect(b, px, y - 17, 1, 19, WOOD[4]); rect(b, px - 1, y - 19, 4, 2, SN[5]); }
  { const y = rim(-30) + 5; rect(b, -37, y - 4, 12, 2, WOOD[3]); rect(b, -37, y - 5, 12, 1, SN[5]); rect(b, -36, y - 2, 2, 3, WOOD[1]); rect(b, -28, y - 2, 2, 3, WOOD[1]); }
  for (const [rx, ry, rr] of [[86, 6, 5], [94, 9, 3]]) { lit(b, PAL.ROCK, 3, m => oval(b, rx, ry, rr, rr * 0.7, m)); oval(b, rx - 1, ry - rr * 0.5, rr * 0.8, 1.5, SN[4]); }
}, { noOut: true }));
// the log cabin (origin: the middle of its floor): logs, a thick snow roof with icicles, a warm window, a red door
const CABIN = memo(() => sprite(84, 70, 40, 60, b => {
  const w = 46, h = 21, x0 = -23, rh = 17, ax = 0, ay = -h - rh, edge = px => ay + Math.abs(px - ax) / (w / 2 + 7) * (rh + 2);
  rect(b, 12, -h - rh - 3, 7, 16, I('#6a3a34')); for (let j = 0; j < 16; j += 4) rect(b, 12, -h - rh - 3 + j, 7, 1, I('#4a2428')); rect(b, 11, -h - rh - 5, 9, 2, SN[5]); rect(b, 12, -h - rh - 6, 6, 1, SN[5]);
  shape(b, x0, -h, x0 + w, 0, () => true, (px, py) => { const r = ((py % 4) + 4) % 4; return r === 0 ? WOOD[0] : ramp(WOOD, (r === 1 ? 0.62 : r === 2 ? 0.46 : 0.3) - (px - x0) / w * 0.14 + (nz(px / 9 | 0, py / 4 | 0) - 0.5) * 0.1, px, py, 0.5); });
  for (let y = -h; y < 0; y += 4) { rect(b, x0 - 2, y + 1, 2, 2, WOOD[4]); put(b, x0 - 2, y + 2, WOOD[2]); rect(b, x0 + w, y + 1, 2, 2, WOOD[2]); put(b, x0 + w + 1, y + 2, WOOD[0]); }
  poly(b, [[x0 - 6, -h + 2], [ax, ay], [x0 + w + 6, -h + 2]], WOOD[1]);
  for (let y = -h - 9; y < -h + 1; y += 3) rect(b, x0 + 4, y, w - 8, 1, WOOD[0]);
  oval(b, 0, -h - 6, 3, 3, WOOD[0]); oval(b, 0, -h - 6, 2, 2, I('#ffd060')); put(b, 0, -h - 7, I('#fff0b0'));       // the loft's round window
  shape(b, x0 - 9, ay - 8, x0 + w + 9, -h + 6, (px, py) => { const e = edge(px), th = 6 + 2.5 * fbm(px / 8, 1, 421); return py >= e - th && py <= e + 1 + (nz(px | 0, 3) > 0.7 ? 1 : 0) && Math.abs(px - ax) <= w / 2 + 8; },
    (px, py) => { const d = edge(px) - py; return d < 1 ? SN[1] : d < 2.5 ? (px < ax ? SN[3] : SN[2]) : px < ax ? ramp([SN[4], SN[5]], 0.6, px, py) : ramp([SN[2], SN[3]], 0.5, px, py); });
  for (let px = x0 - 6; px < x0 + w + 6; px += 4) if (nz(px, 422) > 0.4) { const n = 1 + Math.floor(nz(px, 5) * 3); for (let k = 0; k < n; k++) put(b, px, edge(px) + 2 + k, k < n - 1 ? SN[4] : SN[2]); }
  rect(b, x0 + 5, -16, 11, 11, WOOD[0]); shape(b, x0 + 6, -15, x0 + 14, -7, () => true, (px, py) => ramp(P('#f0a030', '#ffd060', '#fff0b0'), 0.85 - (py + 15) / 14, px, py)); rect(b, x0 + 10, -15, 1, 9, WOOD[0]); rect(b, x0 + 6, -11, 9, 1, WOOD[0]); rect(b, x0 + 4, -5, 13, 1, SN[4]);
  rect(b, 1, -16, 10, 16, WOOD[0]); rect(b, 2, -15, 8, 15, PAL.RED[2]); rect(b, 2, -15, 2, 15, PAL.RED[3]); put(b, 8, -8, GOLD[4]); oval(b, 6, -12, 2, 2, PAL.PINE[3]); put(b, 6, -12, PAL.RED[4]);
  rect(b, 14, -13, 2, 3, I('#fff0b0')); rect(b, 13, -14, 4, 1, NIGHT[1]); rect(b, 14, -10, 2, 1, NIGHT[1]);       // the porch lantern
  line(b, 17, -1, 20, -17, PAL.TEAL[3]); line(b, 19, -1, 22, -16, PAL.RED[3]); put(b, 20, -18, PAL.TEAL[4]); put(b, 22, -17, PAL.RED[4]);   // skis against the wall
  for (let j = 0; j < 2; j++) for (let i = 0; i < 4 - j; i++) { const lx2 = x0 + w + 4 + i * 4 + j * 2, ly = -3 - j * 3; rect(b, lx2, ly, 3, 3, WOOD[3]); put(b, lx2 + 1, ly + 1, WOOD[1]); }
  rect(b, x0 + w + 5, -8, 11, 2, SN[5]); rect(b, x0 + w + 3, -5, 2, 1, SN[5]);                                       // firewood under snow
  rect(b, x0 - 4, -1, w + 24, 2, SN[4]);
}, { noOut: true }));
// a wind-up skater penguin, about a third of SKID's size (painted facing left, origin between its skates)
const SCARF = [PAL.RED, PAL.GOLD, PAL.TEAL];
const SKATER = [0, 1, 2].map(c => [0, 1, 2].map(pose => memo(() => sprite(18, 18, 9, 15, b => {
  const lean = pose === 2 ? 0 : -1;
  lit(b, PAL.BLUE, 2, m => { oval(b, 0, -6, 3.6, 4.6, m); oval(b, lean, -11, 2.8, 2.6, m); }, { amb: 0.6 });
  oval(b, -1, -5.5, 2, 3.2, PAL.CREAM[4]); rect(b, lean - 2, -12, 3, 2, PAL.CREAM[4]); put(b, lean - 2, -12, I('#6fe8ff'));
  rect(b, lean - 4, -11, 2, 1, GOLD[3]);
  rect(b, -3, -9, 6, 1, SCARF[c][3]); rect(b, 2, -8, 1, 3, SCARF[c][2]);
  rect(b, 4, -7, 2, 1, GOLD[3]); rect(b, 5, -8, 1, 3, GOLD[4]);                                  // the key
  if (pose === 0) { rect(b, -4, -1, 4, 1, TIN[4]); rect(b, 1, -2, 4, 1, TIN[4]); put(b, 3, -8, PAL.BLUE[1]); put(b, 4, -9, PAL.BLUE[1]); }
  else if (pose === 1) { rect(b, -3, -2, 4, 1, TIN[4]); rect(b, 0, -1, 4, 1, TIN[4]); put(b, -4, -7, PAL.BLUE[2]); put(b, -5, -8, PAL.BLUE[2]); }
  else { rect(b, -3, -1, 6, 1, TIN[4]); put(b, -4, -9, PAL.BLUE[2]); put(b, -5, -10, PAL.BLUE[2]); put(b, 4, -9, PAL.BLUE[1]); put(b, 5, -10, PAL.BLUE[1]); }
}))));
const BULB = ['#ff5a4a', '#ffe066', '#5ad0ff', '#8be0a8', '#ff8ad0'];
const POND_LX = 2147;                                           // the pond's middle in the mid layer (one landmark of several)
function pondScene(cx) {
  const sx = POND_LX - cx * MID_P;
  if (sx < -190 || sx > W + 190) return;
  const t = G.t, oy = Math.round(gyM(cx, sx) - 21), ox = Math.round(sx);
  img(SHELF(), ox, oy);
  // the cabin: smoke first (it drifts with the run's wind), then the house and its lights
  const kx = ox + CABIN_X, ky = oy + Math.round(rim(CABIN_X)) + 4;
  for (let i = 0; i < 7; i++) { const u = (t / 210 + i / 7) % 1, r = 1.5 + u * 4, x = kx + 15 - u * 24 - Math.sin(u * 5 + i) * 2, y = ky - 44 - u * 30; ctx.fillStyle = 'rgba(206,216,244,' + (0.5 * (1 - u)).toFixed(2) + ')'; ctx.fillRect(Math.round(x - r), Math.round(y - r + 1), Math.round(r * 2), Math.round(r * 2 - 2)); ctx.fillRect(Math.round(x - r + 1), Math.round(y - r), Math.round(r * 2 - 2), Math.round(r * 2)); }
  img(CABIN(), kx, ky);
  glow(kx - 13, ky - 11, 15, '#ffb040', 0.4); glow(kx + 15, ky - 12, 8, '#ffd880', 0.45); glow(kx, ky - 27, 6, '#ffd060', 0.3);
  for (let i = 0; i < 10; i++) R4(kx - 20 + hsh(i * 3.1) * 16 - i * 0.6, ky + 2 + i % 5, 2, 1, 'rgba(255,196,110,0.33)');     // the window's light on the snow
  // fairy lights between the two posts, and their colours on the ice
  { const x0 = ox - 45, x1 = ox + 75, y0 = oy + Math.round(rim(-46)) - 16, y1 = oy + Math.round(rim(74)) - 16, n = 20;
    for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + u * (x1 - x0), y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * 7; R4(x, y, 6, 1, '#1a1a26'); if (i % 2 === 0 && i > 0 && i < n) { const c = BULB[(i / 2) % 5 | 0], on = (Math.floor(t / 40) + i) % 5 !== 0; if (on) { glow(x + 1, y + 2, 5, c, 0.45); ctx.globalAlpha = 0.4; R4(x, oy + POND.y - 5 + (i % 4), 2, 2, c); ctx.globalAlpha = 1; } R4(x, y + 1, 2, 2, on ? c : '#5a5a6a'); } } }
  // three skaters: two go round the pond, one draws an eight in the middle; the nearer one is painted last
  const sk = [];
  for (let i = 0; i < 2; i++) { const a = t / 150 * TAU / 2.2 + i * Math.PI * 0.94; sk.push([POND.x + Math.cos(a) * 42, POND.y + 0.5 + Math.sin(a) * 5.2, -Math.sin(a) < 0 ? -1 : 1, i, Math.floor(t / 22 + i * 1.5) % 2]); }
  { const a = t / 170 * TAU / 2; sk.push([POND.x - 6 + Math.sin(a) * 22, POND.y + Math.sin(a * 2) * 3.2, Math.cos(a) < 0 ? -1 : 1, 2, Math.abs(Math.cos(a)) < 0.2 ? 2 : Math.floor(t / 26) % 2]); }
  sk.sort((p, q) => p[1] - q[1]);
  for (const [x, y, f, c, pose] of sk) {
    R4(ox + x - 4, oy + y + 1, 8, 1, 'rgba(20,34,80,0.5)');
    for (let k = 1; k < 5; k++) R4(ox + x - f * (4 + k * 3), oy + y + 1, 2, 1, 'rgba(200,236,255,' + (0.5 - k * 0.1).toFixed(2) + ')');
    M10.put(SKATER[c][pose](), ox + x, oy + y + 1, f);
  }
}
function sledMid(cx) {
  if (cx + W < S0 - 200 || cx > S1 + 200) return;
  liftCable(cx, true); liftPylons(cx); pondScene(cx); liftCable(cx, false);
}
// ruts of earlier sleds in the track's snow (world space, on the ground, under everybody)
function ruts(cx) {
  const a = Math.max(S0 + 80, Math.floor(cx / 4) * 4 - 4), z = Math.min(S1 - 40, cx + W + 4);
  for (let x = a; x < z; x += 4) {
    const gy = Math.round(groundAt(x + 2));
    for (let k = 0; k < 2; k++) { if (nz(x >> 5, 430 + k) < 0.22) continue; const y = gy + 6 + k * 6 + Math.round(Math.sin(x / 130 + k * 2) * 1.2); R4(x, y, 4, 1, '#a8bee4'); R4(x, y + 1, 4, 1, '#f4f9ff'); }
  }
}

// =====================================================================================================================
// THE MUSIC BOX HALL (tile coordinates: one screen wide, repeated from HALL_X, as the game's own wall picture)
// =====================================================================================================================
const GC = P('#3a2412', '#5a3a16', '#80581c', '#a87c26', '#c8a03a');
// the gears: [tile x, y, radius, teeth, windows, turn per frame (radians), the angle at frame 0]
const SPIN = TAU / 720;                                                        // the big gear: one turn in 12 seconds
const GEARS = [
  [60, 96, 46, 15, 5, SPIN, 0.2], [132, 62, 26, 9, 3, -SPIN * 15 / 9, 0],        // a pair in mesh: 15 teeth drive 9
  [430, 66, 38, 12, 4, -SPIN * 1.2, 0.1], [376, 36, 20, 8, 4, SPIN * 1.2 * 12 / 8, 0]
];
// the small gear of each pair starts where its teeth sit in the big one's gaps
for (const [a, bq] of [[0, 1], [2, 3]]) { const A = GEARS[a], B = GEARS[bq], phi = Math.atan2(B[1] - A[1], B[0] - A[0]); B[6] = (Math.PI - A[3] * (phi + A[6]) - B[3] * (phi + Math.PI)) / B[3]; }
const gearPics = {};
function gearPic(g, step, steps) {                                           // `steps` pictures cover one window-to-window turn
  const key = g[0] + ':' + step;
  if (gearPics[key]) return gearPics[key];
  const R = g[2], n = g[3], k = g[4], rot = step / steps * TAU / k;
  return gearPics[key] = sprite(R * 2 + 14, R * 2 + 14, R + 7, R + 7, b => {
    shape(b, -R - 5, -R - 5, R + 5, R + 5, (x, y) => { const d = Math.hypot(x, y), a = Math.atan2(y, x) + rot; return d <= R + (Math.sin(a * n) > 0.1 ? 4 : 0) && d > R * 0.2 && !(d > R * 0.42 && d < R * 0.74 && Math.sin(a * k) > 0.25); },
      (x, y) => { const d = Math.hypot(x, y); return ramp(GC, 0.55 - (x + y) / (R * 3.2) + (d > R * 0.9 ? -0.12 : 0) + (d > R * 0.78 && d < R * 0.82 ? -0.14 : 0) + (d < R * 0.3 ? 0.12 : 0), x, y, 0.6); });
  }, { noOut: true });
}
const STEPS = 24;
function gearAngle(g, t) { return g[6] + g[5] * t; }
function drawGear(g, dx) {
  const per = TAU / g[4], a = ((gearAngle(g, G.t) % per) + per) % per, step = Math.floor(a / per * STEPS) % STEPS;
  img(gearPic(g, step, STEPS), dx + g[0], g[1]);
}
// the wall without its gears: the game's own brick, windows, belt and posts (src/level10_scenery.js), then what is new
const CYL = { x: 352, y: 130, L: 118, R: 13 }, PEND = { x: 160, y: 96, L: 28 }, NTOOTH = 30;
const WALL2 = memo(() => layer(W, FLOOR, b => {
  shape(b, 0, 0, W, FLOOR, () => true, (x, y) => { const row = Math.floor(y / 8), bx = (x + (row % 2) * 9) % 18; return bx < 1 || y % 8 < 1 ? NIGHT[0] : ramp(P('#1c1640', '#281e54', '#342868', '#40327c'), 0.42 + (nz((x + (row % 2) * 9) / 18 | 0, row) - 0.5) * 0.5 - y / 900, x, y, 0.5); });
  // each gear throws a shadow on the brick and turns on an iron axle
  for (const o of [0, -W, W]) for (const g of GEARS) {
    const gx = g[0] + o, gy = g[1], R = g[2];
    shape(b, gx - R - 4, gy - R - 4, gx + R + 12, gy + R + 12, (x, y) => { const d = Math.hypot(x - gx - 4, y - gy - 5); return (d < R + 3 && d > R * 0.72 || d < R * 0.42) && bay(x, y) < 0.56; }, NIGHT[0]);
    oval(b, gx, gy, R * 0.2 + 1.5, R * 0.2 + 1.5, NIGHT[1]); oval(b, gx, gy, R * 0.2 - 0.5, R * 0.2 - 0.5, TIN[0]); oval(b, gx - 1, gy - 1, Math.max(1.5, R * 0.09), Math.max(1.5, R * 0.09), TIN[2]); put(b, gx - 1, gy - 2, TIN[4]);
  }
  for (const wx of [184, 244, 304]) {
    shape(b, wx - 3, 44, wx + 37, 152, (x, y) => y > 64 || (x - wx - 17) ** 2 + (y - 64) ** 2 <= 400, NIGHT[0]);
    shape(b, wx, 47, wx + 34, 149, (x, y) => y > 64 || (x - wx - 17) ** 2 + (y - 64) ** 2 <= 289, (x, y) => y > 132 - 6 * fbm(x / 9, 0, wx) ? SN[1 + (y > 138 ? 1 : 0)] : ramp(NIGHT.concat([PAL.SKY[3], PAL.SKY[4]]), (y - 40) / 110, x, y));
    for (let i = 0; i < 9; i++) put(b, wx + 2 + nz(i, wx) * 30, 52 + nz(i, wx + 1) * 70, 0xffffff);
    rect(b, wx + 16, 47, 2, 102, NIGHT[0]); rect(b, wx, 96, 34, 2, NIGHT[0]); rect(b, wx - 5, 149, 44, 4, SN[4]);
  }
  rect(b, 0, 172, W, 6, TIN[1]); rect(b, 0, 172, W, 1, TIN[3]); for (let x = 4; x < W; x += 12) rect(b, x, 174, 6, 2, TIN[0]);
  for (let x = 20; x < W; x += 86) { rect(b, x, 178, 4, 54, NIGHT[1]); rect(b, x, 178, 1, 54, TIN[1]); }
  // the music box: the cylinder's shadow, its two iron stands on the belt's rail, the comb's back plate
  const c = CYL;
  shape(b, c.x - 4, c.y - c.R + 3, c.x + c.L + 10, c.y + c.R + 5, (x, y) => bay(x, y) < 0.6, NIGHT[0]);
  for (const ex of [c.x - 7, c.x + c.L + 2]) { rect(b, ex, c.y - 5, 6, 172 - c.y + 5, NIGHT[1]); rect(b, ex, c.y - 5, 1, 172 - c.y + 5, TIN[1]); rect(b, ex - 2, 169, 10, 3, TIN[0]); rect(b, ex - 2, 169, 10, 1, TIN[2]); rect(b, ex - 1, c.y - 28, 2, 24, NIGHT[1]); }
  rect(b, c.x - 8, c.y - c.R - 15, c.L + 17, 3, NIGHT[1]); rect(b, c.x - 8, c.y - c.R - 15, c.L + 17, 1, TIN[1]);
  // the wall clock: a brass case with a cream face (the hands and the pendulum are painted per frame)
  { const x = PEND.x, y = PEND.y;
    shape(b, x - 10, y + 6, x + 14, y + PEND.L + 14, (px, py) => bay(px, py) < 0.5 && Math.abs(px - x - 3) < 9 && py > y + 10, NIGHT[0]);   // the case's shadow
    rect(b, x - 8, y + 8, 16, PEND.L + 2, GC[0]); rect(b, x - 7, y + 9, 14, PEND.L, NIGHT[1]); rect(b, x - 8, y + 8, 1, PEND.L + 2, GC[2]); rect(b, x + 7, y + 8, 1, PEND.L + 2, GC[1]);
    rect(b, x - 9, y + PEND.L + 9, 18, 3, GC[2]); rect(b, x - 9, y + PEND.L + 9, 18, 1, GC[4]);
    oval(b, x + 2, y + 3, 14, 14, NIGHT[0]); oval(b, x, y, 13, 13, GC[1]);
    shape(b, x - 13, y - 13, x + 13, y + 13, (px, py) => Math.hypot(px - x, py - y) <= 12, (px, py) => ramp(GC, 0.75 - (px - x + py - y) / 30, px, py, 0.6));
    shape(b, x - 10, y - 10, x + 10, y + 10, (px, py) => Math.hypot(px - x, py - y) <= 9.5, (px, py) => ramp(PAL.CREAM, 0.95 - Math.max(0, px - x + py - y) / 26, px, py, 0.5));
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = i % 3 ? 8 : 7.5; put(b, x + Math.cos(a) * r, y + Math.sin(a) * r, i % 3 ? PAL.CREAM[0] : NIGHT[1]); if (!(i % 3)) put(b, x + Math.cos(a) * (r - 1), y + Math.sin(a) * (r - 1), NIGHT[1]); }
    rect(b, x - 2, y - 15, 5, 2, GC[3]); put(b, x, y - 16, GC[4]); }
}));
const BUNT = memo(() => layer(W, 56, b => { for (let x = 0; x < W; x += 16) { const y = 40 - Math.round(Math.sin(x / 480 * Math.PI) * 10); poly(b, [[x, y], [x + 14, y], [x + 7, y + 11]], [PAL.RED[3], GOLD[4], PAL.TEAL[3], PAL.CREAM[4]][(x / 16) % 4]); rect(b, x, y - 1, 16, 1, NIGHT[0]); } }));
// the cylinder (origin: its left end on the axis): brass, lit from above, a ring at each end
const GCY = GC.concat([GOLD[4]]);
const CYLPIC = memo(() => sprite(CYL.L + 16, CYL.R * 2 + 12, 8, CYL.R + 6, b => {
  const R = CYL.R, L = CYL.L;
  shape(b, 0, -R, L, R, () => true, (x, y) => { const v = y / R; return ramp(GCY, 0.86 - Math.abs(v + 0.42) * 0.78 - (x < 3 || x > L - 4 ? 0.2 : 0) + (v > 0.82 ? 0.14 : 0), x, y, 0.7); });
  for (const ex of [-5, L]) { shape(b, ex, -R - 3, ex + 5, R + 3, () => true, (x, y) => ramp(GC, 0.7 - Math.abs(y / (R + 3) + 0.4) * 0.7, x, y, 0.6)); rect(b, ex, -R - 3, 1, R * 2 + 6, GC[4]); rect(b, ex + 4, -R - 3, 1, R * 2 + 6, GC[0]); }
  rect(b, -8, -2, 3, 4, TIN[1]); rect(b, L + 5, -2, 3, 4, TIN[1]);
}, { noOut: true }));
// the comb: a steel bar, thicker where the teeth are short (high notes on the right), the teeth are painted per frame
const COMB = memo(() => sprite(CYL.L + 16, 20, 8, 0, b => {
  for (let x = -6; x < CYL.L + 7; x++) { const th = 4 + Math.round((x + 6) / (CYL.L + 12) * 5); for (let y = 0; y < th; y++) put(b, x, y, y === 0 ? TIN[4] : y === th - 1 ? TIN[0] : ramp([TIN[1], TIN[2], TIN[3]], 0.7 - y / 9, x, y)); }
  for (let x = 2; x < CYL.L; x += 22) { put(b, x, 2, NIGHT[1]); put(b, x + 1, 2, TIN[5]); }
}, { noOut: true }));
const BOB = memo(() => sprite(16, 16, 8, 8, b => { lit(b, GC.concat([GOLD[4], GOLD[5]]), 4, m => oval(b, 0, 0, 5, 5, m), { amb: 0.55 }); oval(b, 0, 0, 1.6, 1.6, GC[1]); }));
// pins: three or four round every tooth's ring, a pin plucks its tooth when it comes over the top
const CYL_W = TAU / 420;                                                       // one turn in 7 seconds
const PINS = [];
for (let c = 0; c < NTOOTH; c++) { const m = 2 + (nz(c, 500) > 0.45 ? 1 : 0) + (nz(c, 503) > 0.8 ? 1 : 0); for (let j = 0; j < m; j++) PINS.push({ c, ph: Math.floor((j + nz(c * 7 + j, 501)) / m * 28) / 28 * TAU, note: nz(c * 7 + j, 502) > 0.74 }); }
const NOTE = ['..##.', '..#.#', '..#..', '..#..', '###..', '###..'];
function musicBox(dx) {
  const t = G.t, c = CYL, x0 = dx + c.x, top = c.y - c.R, pluck = new Array(NTOOTH).fill(99);
  img(CYLPIC(), x0, c.y);
  // seams turning with the barrel, the end rings' teeth
  for (let i = 0; i < 2; i++) { const ps = ((t * CYL_W + i * Math.PI) % TAU + TAU) % TAU; if (ps < Math.PI) R4(x0 + 3, c.y - (c.R - 1) * Math.cos(ps), c.L - 6, 1, 'rgba(58,36,18,0.55)'); }
  for (let i = 0; i < 10; i++) { const ps = ((t * CYL_W + i / 10 * TAU) % TAU + TAU) % TAU; if (ps < Math.PI) { const y = c.y - (c.R + 2) * Math.cos(ps); R4(x0 - 5, y, 5, 1, '#3a2412'); R4(x0 + c.L, y, 5, 1, '#3a2412'); } }
  const notes = [];
  for (const p of PINS) {
    const ps = ((t * CYL_W + p.ph) % TAU + TAU) % TAU, x = x0 + 4 + p.c * 3.9, age = ps / CYL_W;
    if (age < pluck[p.c]) pluck[p.c] = age;
    if (p.note && age < 96) notes.push([x, age, p.c]);
    if (ps >= Math.PI) continue;
    const y = c.y - (c.R - 1) * Math.cos(ps), mid = Math.sin(ps);
    R4(x, y, 2, mid > 0.5 ? 2 : 1, mid > 0.75 ? '#ffffff' : mid > 0.4 ? '#dce4ee' : '#8490a8');
    if (mid > 0.3) R4(x, y + (mid > 0.5 ? 2 : 1), 2, 1, '#3a2412');
  }
  // the comb and its teeth: a plucked tooth springs up and shines for a moment
  img(COMB(), x0, top - 13);
  for (let i = 0; i < NTOOTH; i++) {
    const x = x0 + 4 + i * 3.9, y0 = top - 13 + 4 + Math.round((i * 3.9 + 10) / (c.L + 12) * 5), a = pluck[i], up = a < 5 ? 2 : a < 10 ? 1 : 0;
    R4(x, y0, 2, top - y0 - up, a < 10 ? '#ffffff' : '#b0bccc'); R4(x, y0, 1, top - y0 - up, a < 10 ? '#ffffff' : '#dce4ee'); R4(x, top - 1 - up, 2, 1, '#5a6480');
  }
  // notes rise from the plucked teeth and fade
  for (const [x, age, col] of notes) {
    const nx = Math.round(x + Math.sin(age / 15 + col) * 3) - 2, ny = Math.round(top - 22 - age * 0.3), al = age < 56 ? 1 : age < 76 ? 0.62 : 0.3;
    ctx.globalAlpha = al;
    for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) if (NOTE[j][i] === '#') { R4(nx + i + 1, ny + j + 1, 1, 1, '#1e1040'); }
    for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) if (NOTE[j][i] === '#') R4(nx + i, ny + j, 1, 1, col % 3 === 0 ? '#fff6c0' : col % 3 === 1 ? '#b8f0dc' : '#ffc2a4');
    ctx.globalAlpha = 1;
  }
}
function pendulum(dx) {
  const t = G.t, T = 144, a = 0.3 * Math.sin(t / T * TAU), px = dx + PEND.x, py = PEND.y;
  // the pendulum swings in the case (one swing in 1.2 s) ...
  const qy = py + 10, bx = px + Math.sin(a) * PEND.L * 0.85, by = qy + Math.cos(a) * (PEND.L - 4);
  M10.pxLine(px, qy, bx, by, 1, '#c8a03a');
  img(BOB(), bx, by); glow(bx - 1, by - 1, 6, '#ffe066', 0.2);
  // ... and the hands go round the face (the long one in 20 s, the short one in 4 min)
  const m = t / 1200 * TAU - Math.PI / 2, h = t / 14400 * TAU + 1.9;
  M10.pxLine(px, py, px + Math.cos(h) * 4.5, py + Math.sin(h) * 4.5, 2, '#10163a');
  M10.pxLine(px, py, px + Math.cos(m) * 7, py + Math.sin(m) * 7, 1, '#10163a');
  R4(px, py, 1, 1, '#b82a34');
}
// a wind-up dancer on a turntable at the music box's left end: four views (front, side, back, side) as she turns
const SKIN = PAL.CREAM[4], TUTU = [PAL.RED[4], PAL.RED[5]];
const DANCER = [0, 1, 2, 3].map(v => memo(() => sprite(24, 30, 12, 27, b => {
  const side = v % 2 === 1, back = v === 2;
  rect(b, 0, -9, 2, 9, SKIN); rect(b, 1, -9, 1, 9, PAL.CREAM[2]); rect(b, 0, -1, 2, 1, PAL.RED[3]);             // the leg on its toe
  if (side) { line(b, 0, -9, -6, -13, SKIN); line(b, 0, -8, -6, -12, PAL.CREAM[2]); put(b, -7, -13, PAL.RED[3]); }   // the other leg back
  oval(b, 0.5, -10, side ? 5 : 6.5, 2.2, TUTU[0]); rect(b, side ? -4 : -5, -12, side ? 10 : 12, 1, TUTU[1]); rect(b, side ? -3 : -4, -9, side ? 8 : 10, 1, PAL.RED[3]);
  rect(b, -1, -16, 4, 5, PAL.RED[3]); rect(b, back ? 1 : -1, -16, 1, 5, PAL.RED[4]);
  rect(b, 0, -17, 2, 1, SKIN); oval(b, 0.5, -19.5, 2.4, 2.4, back ? PAL.WOOD[2] : SKIN);
  rect(b, -1, -22, 4, 1, PAL.WOOD[2]); if (!back) { put(b, side ? 2 : 1, -19, PAL.RED[2]); put(b, -2, -20, PAL.WOOD[2]); put(b, 3, -20, PAL.WOOD[2]); }
  oval(b, side ? -1.5 : 0.5, -23, 1.4, 1.4, PAL.WOOD[3]);
  if (side) { line(b, 2, -15, 7, -17, SKIN); line(b, -1, -15, -5, -17, SKIN); }
  else for (const [x, y] of [[-2, -15], [-3, -16], [-4, -18], [-4, -20], [-3, -22], [-2, -23], [-1, -24], [2, -24], [3, -23], [4, -22], [5, -20], [5, -18], [4, -16], [3, -15]]) put(b, x, y, SKIN);
}, { noOut: true })));
function dancer(dx) {
  const x = dx + CYL.x + 12, y = CYL.y - CYL.R - 16, v = Math.floor(G.t / 15) % 4;
  R4(x - 8, y, 17, 3, '#80581c'); R4(x - 8, y, 17, 1, '#c8a03a'); R4(x - 7 + (Math.floor(G.t / 15) * 4) % 15, y + 1, 2, 1, '#fff6c0'); R4(x - 1, y + 3, 3, 1, '#3a2412');
  M10.put(DANCER[v](), x, y, v === 3 ? 1 : -1);
  glow(x, y - 12, 14, '#ffd880', 0.2);
}
function hallLive(dx) {
  for (const g of GEARS) { const sx = dx + g[0]; if (sx > -60 && sx < W + 60) drawGear(g, dx); }
  if (dx + PEND.x > -40 && dx + PEND.x < W + 40) pendulum(dx);
  if (dx + CYL.x < W + 20 && dx + CYL.x + CYL.L > -20) { musicBox(dx); dancer(dx); }
  ctx.drawImage(BUNT().img, dx, 0);
}

// =====================================================================================================================
// Into the mission's layers
// =====================================================================================================================
const LV10 = LEVELS[9];
const isHallWall = (() => {                                     // the hall's wall picture has the belt's bright line at y 172
  const seen = new Map(), c = PX.canvasOf(1, 1), g = c.getContext('2d');
  return im => { if (!seen.has(im)) { g.clearRect(0, 0, 1, 1); g.drawImage(im, 30, 172, 1, 1, 0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; seen.set(im, d[0] > 150 && d[1] > 150 && d[2] > 170); } return seen.get(im); };
})();
const bg0 = LV10.drawBG;
LV10.drawBG = function (cx) {
  const d0 = ctx.drawImage, outdoor = cx < ROOM_X, hallOn = cx + W > HALL_X;
  let n = 0, busy = false;
  ctx.drawImage = function (im, ...a) {
    if (busy) return d0.call(ctx, im, ...a);
    n++;
    if (hallOn && a.length === 2 && im.width === W && im.height === FLOOR && isHallWall(im)) {
      busy = true; d0.call(ctx, WALL2().img, a[0], a[1]); hallLive(a[0]); busy = false; return;
    }
    // the game's mid pines that would stand inside the skaters' terrace are left out (the terrace has its own row)
    if (outdoor && a.length === 2 && im.width <= 40 && im.height >= 44 && im.height <= 90) { const mx = a[0] + im.width / 2 - (POND_LX - cx * MID_P); if (mx > -176 && mx < 166) return; }
    d0.call(ctx, im, ...a);
    if (n === 1 && outdoor) { busy = true; aurora(cx); busy = false; }
  };
  try { bg0(cx); } finally { delete ctx.drawImage; if (ctx.drawImage !== d0) ctx.drawImage = d0; }
  if (outdoor) sledMid(cx);
};
const gr0 = LV10.drawGround;
LV10.drawGround = function (cx) { gr0(cx); if (cx + W > S0 && cx < S1) ruts(cx); };
M10D.ready = true;
}
