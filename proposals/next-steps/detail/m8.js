'use strict';
// =====================================================================================================================
// MISSION 8 (DINOSAUR VALLEY), "MORE DETAIL" PROPOSAL: the Robo Hatchery (x 5700-7100) and the launch pad (x 7100-7860).
// A harness extra that only PAINTS. NOT game content: nothing here is in src/manifest.json and nothing here plays.
//   export RR_GAME=$PWD
//   node tools/harness/harness.mjs render --level 8 --x 6400 --frames 240 --god --scale 2 \
//     --extra proposals/next-steps/detail/clean.js --extra proposals/next-steps/detail/m8.js --out <after.png>
// Where it plugs in (the real build would edit these places in src/level8_backdrops.js and src/level8_scenery.js):
//   - A5.live (the hatchery's back wall, parallax 0.5): the tubes are painted again with four sleepers that bob and
//     one cracked tube, the egg line under the pipes, the window onto the volcano, the OGGLE REX blueprint, eye signs
//     whose pupil follows the hero, cables
//   - A6.layers (the pad's far picture): two new layers, the far volcano (0.04) and a far searchlight (0.13)
//   - A6.live: real pterosaurs crossing the night sky
//   - L8.drawBehind (the world, behind the play): the fuel farm behind the fence, its searchlight, the fuel line and
//     hose, the gantry's lamps and floodlight, steam at the rocket's foot
//   - L8.drawGround: the pad's edge lights (they chase slowly), joints, stains and stencils on the slab's face
// Deterministic: hsh(), stable noise and G.t only. Nothing is painted in front of the play lane.
// =====================================================================================================================
{
const Math = globalThis.Math;
const { NONE, buf, put, get, rect, shape, oval, poly, line, capsule, tube, bez, outline, form, stamp, mk, blit } = M8.px;
const I = M8.I, P = M8.P, memo = M8.memo, fbm = M8.fbm, mixI = M8.mixI, K0 = M8.art.K0, K1 = M8.art.K1;
const { md, pick, rampOf, cloudPuff, halo, bay } = L8.paint;
const A5 = L8.AREAS[4], A6 = L8.AREAS[5], X4 = L8.GATE_X + 14, X5 = L8.EXIT_X + 14;
const WALLC = P('#141a30', '#1c2440', '#283252', '#364468', '#4c5c84', '#6c7ea8');
const GL = P('#0a2a1c', '#145a30', '#2c9a44', '#62d64f', '#b6ff9a');
const NSTEEL = P('#121a36', '#1c2748', '#2a3860', '#3e4e7c', '#5a6a9c', '#8292c0');
const CON = P('#22243a', '#30334a', '#44485e', '#5c6078', '#7c8198', '#a0a5b8', '#c8cdda');
const GRN = M8.PAL.GRN, HAZ = [I('#e2b21c'), I('#16141e')];
const px = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
const dawn = () => L8.dawnK ? L8.dawnK() : 0;

// =====================================================================================================================
// THE HATCHERY
// =====================================================================================================================
// a tube's glass, as the wall paints it (31 x 94, origin: its top middle)
const GLASS = [0, 1, 2].map(s => memo(() => {
  const b = buf(31, 94, 15, 0);
  for (let y = 0; y < 94; y++) for (let k = -15; k <= 15; k++) {
    const e = Math.abs(k) / 15, v = (1 - e * e) * 0.75 + (fbm(k * 0.2, (y + 66) * 0.07, 60 + s * 120) - 0.5) * 0.3 - y / 94 * 0.25;
    put(b, k, y, Math.abs(k) === 15 ? WALLC[5] : pick(GL, clamp(v, 0, 1), 60 + k, y + 66, 1));
  }
  rect(b, -11, 2, 2, 88, GL[4]); rect(b, 9, 6, 1, 60, GL[3]);
  return mk(b, false);
}));
// the sleepers: dark shapes curled up in the light, one bright eye each (origin: the middle of the body)
function sleeper(f) {
  return memo(() => {
    const b = buf(31, 52, 15, 26), D = GL[0];
    const eye = f(b, D);
    for (let y = -26; y < 26; y++) for (let x = -15; x <= 15; x++) if (get(b, x, y) === D && get(b, x - 1, y) === NONE && get(b, x, y - 1) === NONE) put(b, x, y, GL[1]);
    put(b, eye[0], eye[1], GL[4]); put(b, eye[0] + 1, eye[1], GL[4]);
    return mk(b, false);
  });
}
const SLEEP = {
  raptor: sleeper((b, D) => {                              // the one the wall has today
    oval(b, 0, 0, 7, 9, D); oval(b, 3, -10, 5, 4, D); tube(b, bez([[-4, 6], [-10, 12], [-3, 16]], 6), 2, 0.7, D);
    rect(b, 5, -10, 5, 2, D); rect(b, -2, 7, 2, 6, D); rect(b, 2, 7, 2, 5, D);
    return [4, -11];
  }),
  ptero: sleeper((b, D) => {                               // wings folded like a cloak, a long beak, a crest
    poly(b, [[-2, -8], [-10, -4], [-11, 6], [-6, 17], [-1, 9]], D); poly(b, [[2, -8], [9, -4], [10, 5], [6, 16], [1, 9]], D);
    oval(b, 0, 1, 5, 9, D);
    line(b, -10, -4, -12, -13, D); line(b, 9, -4, 11, -11, D);
    oval(b, 1, -12, 4.5, 3.6, D);
    poly(b, [[3, -15], [14, -7], [3, -9]], D); poly(b, [[0, -15], [-10, -22], [-3, -10]], D);
    rect(b, -3, 10, 2, 7, D); rect(b, 1, 10, 2, 7, D); rect(b, -4, 17, 3, 1, D); rect(b, 1, 17, 3, 1, D);
    return [3, -13];
  }),
  clubtail: sleeper((b, D) => {                            // a round armoured back with studs, the club over its head
    oval(b, 0, 4, 11, 7.5, D);
    for (let i = -8; i <= 8; i += 4) { const y = 4 - 7.5 * Math.sqrt(1 - (i / 11) ** 2); poly(b, [[i - 2.5, y + 2], [i, y - 3.5], [i + 2.5, y + 2]], D); }
    oval(b, 9.5, 8, 4, 3, D); rect(b, 11, 7, 3, 3, D);
    rect(b, -7, 10, 3, 5, D); rect(b, -2, 11, 3, 4, D); rect(b, 4, 11, 3, 4, D);
    tube(b, bez([[-8, 2], [-13, -7], [-6, -13]], 8), 3, 1.6, D);
    oval(b, -4, -14, 4.2, 3.4, D); rect(b, -1, -16, 2, 2, D); rect(b, -2, -12, 2, 2, D);
    return [10, 7];
  }),
  rex: sleeper((b, D) => {                                 // a head too big for it, two tiny arms
    tube(b, bez([[-4, 10], [-12, 14], [-3, 20]], 8), 3.2, 0.8, D);
    oval(b, -1, 6, 6.5, 9, D); oval(b, 0, -6, 4, 5, D);
    oval(b, 2, 12, 4.5, 4, D); rect(b, 3, 14, 2, 5, D); rect(b, 3, 18, 6, 2, D);
    poly(b, [[-4, -16], [7, -17], [12, -13], [12, -9], [2, -8], [-4, -10]], D);
    poly(b, [[0, -7], [10, -5], [8, -2], [0, -4]], D);
    line(b, 5, 1, 9, 3, D); line(b, 5, 4, 8, 6, D);
    return [5, -14];
  })
};
// which tube holds what (n = its number along the wall; its middle is at wall x 60 + 120 n)
const KINDS = ['raptor', 'raptor', 'clubtail', 'ptero', 'crack', 'rex', 'clubtail', 'raptor', 'ptero'];
const kindOf = n => KINDS[md(n, KINDS.length)];
// the cracked tube: the glass gone dark, a hole with bright edges, what is left of the green at the bottom
const CRACK = memo(() => {
  const b = buf(31, 94, 15, 0), DK = P('#06140e', '#0a2018', '#103024', '#18402c'), hole = [[-9, 16], [-3, 9], [2, 17], [7, 10], [12, 22], [9, 35], [13, 47], [5, 53], [0, 45], [-6, 57], [-12, 43], [-8, 31], [-13, 23]];
  for (let y = 0; y < 94; y++) for (let k = -15; k <= 15; k++) {
    const e = Math.abs(k) / 15, n = fbm(k * 0.2, y * 0.07, 17);
    let c = pick(DK, clamp((1 - e * e) * 0.6 + (n - 0.5) * 0.5, 0, 1), k + 60, y, 1);
    if (y > 70 + Math.round(Math.sin(k * 0.5) * 0.8)) c = pick(GL, clamp((1 - e * e) * 0.5 + (n - 0.5) * 0.3 - (y - 70) / 60, 0, 0.62), k + 60, y, 1);
    if (y === 70 || y === 71) c = y === 70 ? GL[3] : GL[2];
    if (Math.abs(k) === 15) c = WALLC[4];
    put(b, k, y, c);
  }
  rect(b, -11, 60, 2, 30, GL[2]); rect(b, -11, 2, 1, 6, WALLC[4]);
  poly(b, hole, I('#020806'));
  for (const x of [-5, 4]) { rect(b, x, 12, 2, 44, I('#0a1a14')); }                                   // the frame inside, seen through the hole
  for (let i = 0; i < hole.length; i++) { const p = hole[i], q = hole[(i + 1) % hole.length]; line(b, p[0], p[1], q[0], q[1], i % 3 === 0 ? I('#e6ffd8') : GL[4]); }
  // cracks running from the hole
  for (const [x0, y0, x1, y1, x2, y2] of [[5, 53, 9, 60, 7, 68], [-6, 57, -9, 63, -8, 69], [-9, 16, -12, 9, -10, 3], [7, 10, 9, 5, 12, 2], [13, 47, 14, 52, 13, 58]]) { line(b, x0, y0, x1, y1, GL[3]); line(b, x1, y1, x2, y2, GL[2]); }
  // green running down the glass from the hole's lowest tooth
  rect(b, -7, 57, 2, 13, GL[3]); rect(b, -7, 57, 1, 13, GL[4]); rect(b, 4, 53, 1, 9, GL[3]);
  return mk(b, false);
});
// what ran out of it: down the pedestal and the dark wall, to a little pool where the wall meets the floor
const GOO = memo(() => {
  const b = buf(40, 70, 20, 0);
  rect(b, -8, 0, 3, 16, GL[2]); rect(b, -8, 0, 1, 16, GL[4]); rect(b, -7, 16, 2, 30, GL[2]); rect(b, -7, 16, 1, 30, GL[3]);
  rect(b, 4, 0, 2, 9, GL[2]); rect(b, 4, 9, 1, 5, GL[3]); rect(b, -2, 0, 9, 2, GL[3]); rect(b, -10, 0, 6, 1, GL[4]);
  rect(b, -7, 46, 1, 6, GL[2]);
  return mk(b, false);
});
// the eye signs: the white and the pupil, so that the pupil can follow whoever walks by
const EYEW = memo(() => { const b = buf(18, 18, 9, 9); oval(b, 0, 0, 7.5, 7.5, I('#f6fbff')); return mk(b, false); });
const PUPIL = memo(() => { const b = buf(10, 10, 5, 5); oval(b, 0, 0, 3.6, 3.6, I('#e0302a')); oval(b, 0, 0, 1.6, 1.6, I('#1a0a12')); return mk(b, false); });
// the round window: a bolted steel ring, the volcano of REX RUN at dusk behind the glass
const WIN_R = 23;
const WINDOW = memo(() => {
  const b = buf(64, 64, 32, 32), SKY = rampOf(['#120f2a', '#2a1846', '#5a2250', '#a0323e', '#e2622e', '#ffa53a', '#ffc860'], 12);
  const VR = P('#170f28', '#24163a', '#3a1e4a', '#5e2850'), LAVA = P('#b02818', '#ff6a1e', '#ffb43a', '#fff0a0'), VX = 2;
  oval(b, 0, 0, 29.5, 29.5, WALLC[0]);
  shape(b, -29, -29, 29, 29, (x, y) => Math.hypot(x, y) <= 28.5, (x, y) => { const d = (x + y) / 40; return d < -0.3 ? WALLC[5] : d < 0.25 ? WALLC[4] : WALLC[2]; });
  shape(b, -29, -29, 29, 29, (x, y) => { const r = Math.hypot(x, y); return r <= 26.5 && r > 25.5; }, WALLC[3]);
  oval(b, 0, 0, WIN_R + 1.5, WIN_R + 1.5, WALLC[0]);
  for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * Math.PI * 2, x = Math.round(Math.cos(a) * 26.6 - 0.5), y = Math.round(Math.sin(a) * 26.6 - 0.5); put(b, x, y, I('#c8d4f0')); put(b, x + 1, y + 1, WALLC[0]); put(b, x, y + 1, WALLC[1]); }
  const topAt = x => { const d = Math.abs(x - VX) / 27; return Math.max(-9, 17 - 27 * Math.max(0, 1 - d) ** 1.7 - (fbm(x * 0.3, 2.5, 9) - 0.5) * 2); };
  shape(b, -WIN_R, -WIN_R, WIN_R, WIN_R, (x, y) => Math.hypot(x, y) <= WIN_R, (x, y) => pick(SKY, clamp((y + 30) / 50, 0, 1), Math.floor(x) + 64, Math.floor(y) + 64, 1.2));
  // smoke standing over the crater, lit from below
  const PL = rampOf(['#140c22', '#2a1638', '#4a1e44', '#8a2c40', '#e0562c'], 6), tmp = buf(64, 64, 32, 32);
  for (let i = 0; i < 7; i++) { const u = i / 6; cloudPuff(tmp, VX + 1 + u * u * 15 + Math.sin(i * 2.1) * 2, -11 - u * 12, 2.5 + u * 5.5, PL, 40 + i, { lx: -0.2, ly: 0.95, amb: 0.36 }); }
  for (let y = -WIN_R; y < WIN_R; y++) for (let x = -WIN_R; x < WIN_R; x++) { const c = get(tmp, x, y); if (c !== NONE && Math.hypot(x + 0.5, y + 0.5) <= WIN_R) put(b, x, y, c); }
  // the cone, lava down its sides, fire in the crater
  shape(b, -WIN_R, -WIN_R, WIN_R, WIN_R, (x, y) => Math.hypot(x, y) <= WIN_R && y >= topAt(Math.floor(x)), (x, y) => {
    const n = fbm(x * 0.22, y * 0.3, 31), side = x < VX ? 1 : 0;
    return VR[clamp(Math.round(side + n * 1.6 + (y < -4 ? 1 : 0) + (bay(Math.floor(x), Math.floor(y)) - 0.5) * 0.8), 0, 3)];
  });
  for (const [dx, y1, s] of [[-0.42, 15, 1], [0.1, 10, 2], [0.5, 17, 3]]) { let x = VX + dx * 3; for (let y = -8; y < y1; y++) { x += dx + (fbm(y * 0.3, s * 2.7, 5) - 0.5) * 1.1; if (Math.hypot(x, y) < WIN_R - 1) { put(b, x, y, y < -4 ? LAVA[3] : y < 3 ? LAVA[2] : y < 10 ? LAVA[1] : LAVA[0]); if (y < 0) put(b, x + 1, y, LAVA[1]); } } }
  rect(b, VX - 3, -10, 7, 2, LAVA[3]); rect(b, VX - 2, -11, 5, 1, LAVA[2]);
  // the black ridge and burnt trees in front
  shape(b, -WIN_R, 10, WIN_R, WIN_R, (x, y) => Math.hypot(x, y) <= WIN_R && y >= 17 - fbm(x * 0.2, 0.5, 77) * 4, I('#0c0814'));
  for (const [x, h] of [[-13, 9], [11, 7], [17, 10]]) { line(b, x, 17, x + 1, 17 - h, I('#0c0814')); line(b, x + 1, 17 - h * 0.6, x + 4, 14 - h * 0.7, I('#0c0814')); line(b, x, 17 - h * 0.4, x - 3, 14 - h * 0.6, I('#0c0814')); }
  // the glass: a cross bar and two streaks of light
  rect(b, -1, -WIN_R, 2, WIN_R * 2, WALLC[0]); rect(b, -WIN_R, -1, WIN_R * 2, 2, WALLC[0]);
  for (let y = -WIN_R; y < WIN_R; y++) if (Math.hypot(-1, y) < WIN_R) put(b, -1, y, WALLC[3]);
  for (let x = -WIN_R; x < WIN_R; x++) if (Math.hypot(x, -1) < WIN_R) put(b, x, -1, WALLC[3]);
  for (let i = 0; i < 26; i++) for (const o of [0, 5]) { const x = -18 + i + o, y = 6 - i - (o ? 1 : 0); if (Math.hypot(x, y) < WIN_R - 1 && (o === 0 || i % 2) && get(b, x, y) !== WALLC[0] && get(b, x, y) !== WALLC[3]) put(b, x, y, mixI(get(b, x, y), I('#ffffff'), 0.3)); }
  outline(b);
  return mk(b, false);
});
// the blueprint board: OGGLE REX drawn in light on a dark screen, a ring round its eye, READY underneath
const PLAN = memo(() => {
  const b = buf(66, 66, 33, 33), SCR = I('#071a36'), GRID = I('#0e2c54'), FILL = I('#0f3866'), CY = I('#6fe8ff'), DIM = I('#2f8ec8');
  rect(b, -31, -31, 62, 62, WALLC[1]); rect(b, -31, -31, 62, 1, WALLC[5]); rect(b, -31, -31, 1, 62, WALLC[4]); rect(b, 30, -31, 1, 62, WALLC[0]); rect(b, -31, 30, 62, 1, WALLC[0]);
  rect(b, -28, -28, 56, 50, WALLC[0]); rect(b, -27, -27, 54, 48, SCR);
  for (let y = -27; y < 21; y++) for (let x = -27; x < 27; x++) if (md(x + 27, 9) === 4 || md(y + 27, 9) === 4) put(b, x, y, GRID);
  rect(b, -27, -18, 54, 1, DIM);
  const r = buf(66, 50, 33, 25);
  tube(r, bez([[-10, 1], [-17, -1], [-25, -5]], 8), 3.4, 0.8, FILL);
  oval(r, -3, 3, 9, 6, FILL); capsule(r, 3, 0, 8, -6, 4, 3.5, FILL);
  poly(r, [[6, -13], [18, -13], [22, -10], [22, -7], [11, -6], [6, -8]], FILL); poly(r, [[9, -5], [20, -3], [18, 0], [9, -2]], FILL);
  capsule(r, -6, 6, -5, 12, 3, 2, FILL); capsule(r, -5, 12, -7, 16, 1.6, 1.2, FILL); rect(r, -8, 16, 6, 2, FILL);
  capsule(r, -1, 6, 1, 12, 3.5, 2.2, FILL); capsule(r, 1, 12, -1, 16, 1.8, 1.4, FILL); rect(r, -1, 16, 7, 2, FILL);
  capsule(r, 5, 3, 8, 6, 1.2, 1, FILL);
  outline(r, CY);
  for (let x = -6; x <= 4; x += 5) put(r, x, 3, CY);                                                  // rivets, a jaw hinge
  put(r, 10, -6, CY);
  stamp(b, r, -1, -1);
  // measuring lines
  rect(b, -26, 18, 49, 1, DIM); rect(b, -26, 16, 1, 4, DIM); rect(b, 22, 16, 1, 4, DIM);
  rect(b, 25, -15, 1, 33, DIM); rect(b, 24, -15, 3, 1, DIM); rect(b, 24, 17, 3, 1, DIM);
  // the foot of the board: READY and three lamps (the third is painted live)
  rect(b, -28, 22, 56, 8, WALLC[0]); rect(b, -27, 23, 54, 6, I('#06140e'));
  rect(b, 13, 25, 3, 2, I('#ffcf3a')); rect(b, 18, 25, 3, 2, I('#3fd15a'));
  outline(b);
  return mk(b, false);
});
// a cable sagging from one tube's cap to the next
const CABLE = memo(() => {
  const b = buf(84, 14, 0, 2);
  for (let x = 0; x <= 82; x++) { const u = x / 82, y = Math.round(9 * 4 * u * (1 - u)); put(b, x, y, WALLC[4]); put(b, x, y + 1, WALLC[0]); if (x % 21 === 10) { rect(b, x - 1, y - 1, 3, 4, WALLC[0]); put(b, x, y, WALLC[5]); } }
  return mk(b, false);
});

// a wall fan in the dado (it takes the place of a louvre, 22 x 30): a plate, a dark round hole, three blades (six poses)
const FANP = memo(() => {
  const b = buf(24, 32, 0, 0);
  rect(b, 0, 0, 22, 30, WALLC[1]); rect(b, 0, 0, 22, 1, WALLC[3]); rect(b, 0, 29, 22, 1, WALLC[0]);
  oval(b, 11, 14, 10, 10, WALLC[0]); oval(b, 11, 14, 9, 9, WALLC[4]); oval(b, 11, 14, 8, 8, I('#0a0e1c'));
  for (const [x, y] of [[2, 2], [19, 2], [2, 26], [19, 26]]) { put(b, x, y, WALLC[5]); put(b, x + 1, y + 1, WALLC[0]); }
  return mk(b, false);
});
const FANB = [0, 1, 2, 3, 4, 5].map(f => memo(() => {
  const b = buf(18, 18, 9, 9);
  for (let i = 0; i < 3; i++) {
    const a = f / 6 * (Math.PI * 2 / 3) + i * Math.PI * 2 / 3, c = Math.cos(a), s = Math.sin(a), q = (u, v) => [u * c - v * s, u * s + v * c];
    poly(b, [q(1, -1), q(7.5, -3), q(7.5, 1.5), q(1, 1.5)], WALLC[3]);
    const e = q(7, -2.5); put(b, e[0], e[1], WALLC[5]);
  }
  oval(b, 0, 0, 2.2, 2.2, WALLC[5]); put(b, 0, 0, WALLC[2]);
  return mk(b, false);
}));
function hatcheryLive(cx) {
  const sh = Math.floor((cx - X4 + 240) * 0.5), t = G.t;
  const hx = G.p ? G.p.x - cx : W / 2, hy = G.p ? G.p.y - 16 : 200;
  // cables under the pipes
  for (let n = -1; n <= 10; n++) { const sx = 60 + 120 * n + 19 - sh; if (sx > -90 && sx < W + 10) blit(CABLE(), sx, 60); }
  // the egg line: a rail under the pipes, carriers running toward the launch pad, a robot egg in most of them
  px(-10, 31, W + 20, 1, '#6c7ea8'); px(-10, 32, W + 20, 2, '#283252'); px(-10, 34, W + 20, 1, '#141a30');
  for (let u = Math.floor(sh / 120) * 120; u < sh + W + 20; u += 120) { px(u - sh - 1, 28, 3, 4, '#141a30'); px(u - sh, 28, 1, 4, '#4c5c84'); }
  const run = t * 0.3, off = md(run, 48), turn = Math.floor(run / 48);
  for (let j = Math.floor((sh - 20) / 48); j * 48 + off < sh + W + 20; j++) {
    const sx = Math.round(j * 48 + off) - sh, id = j - turn, sw = Math.round(Math.sin(t / 22 + id * 1.9) * 1);
    px(sx - 3, 30, 7, 4, '#141a30'); px(sx - 2, 31, 5, 1, '#6c7ea8'); px(sx - 2, 33, 1, 1, '#9aa8cc'); px(sx + 2, 33, 1, 1, '#9aa8cc');
    px(sx, 34, 1, 5, '#4c5c84');
    px(sx - 5 + sw, 39, 11, 2, '#141a30'); px(sx - 4 + sw, 39, 9, 1, '#6c7ea8'); px(sx - 6 + sw, 40, 2, 5, '#141a30'); px(sx + 5 + sw, 40, 2, 5, '#141a30'); px(sx - 5 + sw, 41, 1, 3, '#4c5c84'); px(sx + 5 + sw, 41, 1, 3, '#4c5c84');
    if (hsh(id * 7.31) > 0.16) M8.egg(sx + sw, 47, 0);
  }
  // the tubes
  for (let n = -1; n <= 10; n++) {
    const u = 60 + 120 * n, sx = u - sh, kind = kindOf(n);
    if (sx < -40 || sx > W + 40) continue;
    if (kind === 'crack') {
      blit(CRACK(), sx, 66); blit(GOO(), sx, 174);
      for (let i = 0; i < 3; i++) px(sx - 14 + i * 12, 167, 4, 3, i === 1 && Math.floor(t / 40) % 2 ? '#7a1c18' : '#ff3b30');
      const ph = md(t * 0.45, 64);                                                                    // one drop at a time, down the trail
      if (ph < 46) px(sx - 7, 176 + ph, 2, 3, '#b6ff9a');
      const d2 = md(t * 0.6 + 20, 80); if (d2 < 10) px(sx + 4, 128 + d2, 1, 2, '#b6ff9a');
      M8.glow(sx, 146, 26, '#62d64f', 0.1);
      continue;
    }
    blit(GLASS[md(n, 3)](), sx, 66);
    blit(SLEEP[kind](), sx, 121 + md(n, 2) * 4 + Math.round(Math.sin(t / 46 + n * 1.7) * 2));
    for (let i = 0; i < 5; i++) { const ph = md(t * (0.5 + hsh(u + i) * 0.4) + hsh(u * 3 + i) * 90, 90); px(sx - 11 + Math.round(hsh(u + i * 7) * 22 + Math.sin(ph / 6 + i) * 1.5), 156 - Math.round(ph), 1 + (i === 0 ? 1 : 0), 1 + (i === 0 ? 1 : 0), i % 2 ? '#e6ffd8' : '#b6ff9a'); }
    M8.glow(sx, 112, 44, '#62d64f', 0.16 + 0.07 * Math.sin(t / 31 + u));
  }
  // the dado under the hazard line: every third louvre is a slow fan that breathes a little warm steam up the wall
  for (let j = Math.floor((sh - 40) / 48); 12 + 48 * j - sh < W + 30; j++) {
    const lx = 12 + 48 * j - sh;
    if (md(j, 3) !== 1) continue;
    blit(FANP(), lx, 186); blit(FANB[Math.floor(t / 7) % 6](), lx + 11, 200);
    for (let i = 0; i < 5; i++) {
      const ph = md(t * 0.35 + i * 9 + j * 7, 44), r = 1 + Math.floor(ph / 9), a = clamp(1 - ph / 44, 0, 1) * 0.3;
      ctx.fillStyle = 'rgba(200,236,214,' + a.toFixed(2) + ')';
      ctx.fillRect(Math.round(lx + 11 + Math.sin(ph / 7 + i * 2) * 3 + ph * 0.15) - r, Math.round(188 - ph * 0.4) - r, r * 2, r * 2);
    }
  }
  // between the tubes: the eye signs (they watch the hero), the window, the blueprint
  for (let m = 0; m <= 9; m++) {
    const u = 120 * m, sx = u - sh;
    if (sx < -40 || sx > W + 40) continue;
    if (m % 2) {
      const dx = hx - sx, dy = hy - 102, d = Math.hypot(dx, dy) || 1;
      blit(EYEW(), sx, 102); blit(PUPIL(), sx + 1 + Math.round(dx / d * 3), 102 + Math.round(dy / d * 3)); px(sx - 3, 98, 1, 1, '#ffffff');
    } else if (u === 480) {
      blit(WINDOW(), sx, 104);
      M8.glow(sx + 2, 94, 9, '#ffb040', 0.55 + 0.2 * Math.sin(t / 23));
      for (let i = 0; i < 3; i++) { const ph = md(t * 0.22 + i * 17, 51); if (ph < 16) px(sx + 2 + Math.round(Math.sin(ph / 4 + i * 2) * 3 + (i - 1) * 2), 93 - Math.round(ph), 1, 1, ph < 9 ? '#fff0a0' : '#ff6a1e'); }
      M8.glow(sx, 106, 50, '#ff7a1e', 0.13 + 0.04 * Math.sin(t / 37));
    } else if (u === 720) {
      blit(PLAN(), sx, 104);
      text('OGGLE REX', sx, 78, '#6fe8ff', 1, 'center', null);
      text('READY', sx - 26, 127, '#3fd15a', 1, 'left', null);
      const on = Math.floor(t / 45) % 2;
      px(sx + 23, 129, 3, 2, on ? '#b6ff9a' : '#145a30'); if (on) M8.glow(sx + 24, 130, 6, '#62d64f', 0.5);
      px(sx + 9, 93, 5, 1, '#ff3b30'); px(sx + 9, 97, 5, 1, '#ff3b30'); px(sx + 8, 94, 1, 3, '#ff3b30'); px(sx + 14, 94, 1, 3, '#ff3b30');      // the ring round its eye
      M8.glow(sx + 11, 95, 7, '#ff3b30', 0.3 + 0.2 * Math.sin(t / 20));
      const sy = 79 + md(Math.floor(t / 3), 46);
      ctx.fillStyle = 'rgba(111,232,255,0.2)'; ctx.fillRect(sx - 27, sy, 54, 1);
      M8.glow(sx, 100, 44, '#3fb0e8', 0.09);
    }
  }
}
A5.live = hatcheryLive;

// =====================================================================================================================
// THE LAUNCH PAD
// =====================================================================================================================
// the far volcano (the one of REX RUN, small on the horizon): its smoke, the cone, lava threads, fire in the crater
const FARVOLC = memo(() => {
  const b = buf(250, 132, 110, 124), PL = rampOf(['#0c1030', '#171a46', '#33204e', '#74294a', '#cf4e2c'], 6);
  const VR = P('#101538', '#181c48', '#26245c', '#4a2a5c'), LAVA = P('#a02a2a', '#ff6a1e', '#ffb43a', '#fff0a0'), HZ = I('#22387c');
  for (let i = 0; i < 11; i++) { const u = i / 10; cloudPuff(b, 2 + u * u * 66 + Math.sin(i * 2.3) * 3, -64 - u * 40 + Math.sin(i * 1.7) * 3, 4 + u * 12, PL, 90 + i, { lx: -0.25, ly: 0.95, amb: 0.3 }); }
  const topAt = x => Math.max(-62 - (fbm(x * 0.4, 0.5, 3) - 0.5) * 2, -70 * Math.max(0, 1 - Math.abs(x) / 104) ** 1.55 - (fbm(x * 0.12, 1.5, 19) - 0.5) * 4);
  for (let x = -106; x < 106; x++) {
    const ty = topAt(x);
    for (let y = Math.ceil(ty); y < 8; y++) {
      const dep = y - ty, sl = topAt(x - dep * 0.4 + 3) - topAt(x - dep * 0.4 - 3), n = fbm(x * 0.1, y * 0.17, 23, 2);
      let c = sl < -0.4 ? (n > 0.6 ? VR[1] : VR[2]) : sl > 0.4 ? (n > 0.62 ? VR[1] : VR[0]) : VR[1];
      if (dep < 1.2 && sl < 0.4) c = VR[3];
      const k = clamp((y + 34) / 40, 0, 1); if (k > 0) c = mixI(c, HZ, Math.min(0.9, Math.floor(k * 4 + bay(x + 200, y + 200)) / 4));
      put(b, x, y, c);
    }
  }
  for (let s = 0; s < 3; s++) {
    let x = (s - 1) * 3, dir = (s - 1) * 0.36 + 0.04;
    for (let y = -61; y < -14 - s * 9; y++) { x += dir + (fbm(y * 0.12, s * 3.1, 23) - 0.5) * 1.2; if (get(b, x, y) !== NONE) { put(b, x, y, y < -50 ? LAVA[3] : y < -38 ? LAVA[2] : y < -24 ? LAVA[1] : LAVA[0]); if (y < -44) put(b, x + 1, y, LAVA[1]); } }
  }
  halo(b, 0, -62, 30, I('#ffb040'), 0.9, 6, 1.5);
  rect(b, -5, -63, 11, 2, LAVA[3]); rect(b, -4, -64, 9, 1, LAVA[2]);
  return mk(b, false);
});
const VOLC_X = 390, BEAM_X = 548;                          // where they stand in their layers' tiles
const gBlit = (g, s, x, y) => g.drawImage(s.img, Math.round(x) - s.ox, Math.round(y) - s.oy);
// one searchlight beam from (x, y), ang from straight up (radians, + = to the right)
function beam(g, x, y, ang, len, w1, a) {
  const dx = Math.sin(ang), dy = -Math.cos(ang), nx = -dy, ny = dx;
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#b8c8ff';
  for (const [k, al] of [[1, a], [0.5, a * 0.8]]) {
    g.globalAlpha = al;
    g.beginPath(); g.moveTo(x - nx * 1.5, y - ny * 1.5); g.lineTo(x + nx * 1.5, y + ny * 1.5); g.lineTo(x + dx * len + nx * w1 * k, y + dy * len + ny * w1 * k); g.lineTo(x + dx * len - nx * w1 * k, y + dy * len - ny * w1 * k); g.fill();
  }
  g.restore();
}
A6.layers.splice(1, 0,
  { k: 0.04, draw(g, x0) {
    const k = dawn(), x = x0 + VOLC_X, t = G.t;
    if (x < -260 || x > W + 120) return;
    gBlit(g, FARVOLC(), x, 206);
    if (g !== ctx || k >= 1) return;
    M8.glow(x, 144, 24, '#ffb040', (0.5 + 0.16 * Math.sin(t / 26)) * (1 - k));
    M8.glow(x + 6, 150, 78, '#ff5a1e', (0.13 + 0.04 * Math.sin(t / 41)) * (1 - k));
    for (let i = 0; i < 4; i++) { const ph = md(t * 0.16 + i * 13, 52); if (ph < 22) px(x + Math.round((i - 1.5) * 2 + Math.sin(ph / 5 + i * 2) * 3 + ph * 0.3), 142 - Math.round(ph * 0.9 - ph * ph * 0.012), 1, 1, ph < 12 ? '#fff0a0' : '#ff6a1e'); }
  } },
  { k: 0.13, draw(g, x0) {
    const k = dawn();
    if (k >= 1) return;
    beam(g, x0 + BEAM_X, 204, -0.5 + 0.42 * Math.sin(G.t / 170 + 1.2), 250, 17, 0.07 * (1 - k));
  } }
);
// real pterosaurs, far off, crossing the night sky
const live6 = A6.live;
A6.live = function (cx, a) {
  live6.call(A6, cx, a);
  if (dawn() >= 1) return;
  ctx.fillStyle = '#060a1e';
  for (let i = 0; i < 3; i++) {
    const x = Math.round(md(G.t * 0.17 + i * 15 + 60, W + 80) - 40), y = Math.round(104 + (i % 2) * 9 - i * 3 + Math.sin(G.t / 50 + i) * 3), f = Math.floor(G.t / 16 + i) % 2 ? 1 : -1;
    ctx.fillRect(x - 1, y, 4, 1); ctx.fillRect(x + 3, y - 1, 2, 1); ctx.fillRect(x - 4, y - f, 3, 1); ctx.fillRect(x - 6, y - f * 2, 2, 1); ctx.fillRect(x + 1, y + f, 1, 1);
  }
};

// the fuel farm behind the fence: two standing tanks, a ball tank on legs, pipes (origin: the ground under its middle)
const FARM = memo(() => {
  const b = buf(140, 90, 66, 84);
  for (const [x0, y0, x1, y1] of [[20, -18, 18, 0], [34, -14, 34, 0], [48, -18, 50, 0], [20, -8, 48, -8]]) line(b, x0, y0, x1, y1, NSTEEL[1], 2);
  line(b, 19, -1, 34, -13, NSTEEL[1]); line(b, 49, -1, 34, -13, NSTEEL[1]);
  shape(b, -54, -70, -22, 0, (x, y) => Math.abs(x + 38) < 14 && (y > -60 || ((x + 38) / 14) ** 2 + ((y + 60) / 8) ** 2 <= 1), K0);
  shape(b, -20, -56, 8, 0, (x, y) => Math.abs(x + 6) < 12 && (y > -46 || ((x + 6) / 12) ** 2 + ((y + 46) / 7) ** 2 <= 1), K0);
  form(b, K0, NSTEEL, { depth: 9, amb: 0.48, gain: 0.9, dither: 0.5 });
  oval(b, 34, -31, 17, 17, K1); form(b, K1, NSTEEL, { depth: 13, amb: 0.5, gain: 0.95, dither: 0.6 });
  // bands: Oggle green on the tall one, a hazard foot, belts
  for (let y = -52; y < -47; y++) for (let x = -52; x < -24; x++) { const i = NSTEEL.indexOf(get(b, x, y)); if (i >= 0) put(b, x, y, GRN[Math.min(4, Math.max(1, i))]); }
  for (let x = -51; x < -25; x++) for (let j = 0; j < 4; j++) if (get(b, x, -9 + j) !== NONE) put(b, x, -9 + j, HAZ[((x + j + 80) >> 2) % 2]);
  for (const y of [-36, -14]) { rect(b, -18, y, 24, 2, NSTEEL[1]); rect(b, -18, y, 24, 1, NSTEEL[4]); }
  rect(b, 17, -32, 34, 2, NSTEEL[1]); rect(b, 18, -32, 32, 1, NSTEEL[4]);
  oval(b, -38, -30, 5.5, 5.5, I('#16141e')); oval(b, -38, -30, 4.5, 4.5, I('#dfe6f4')); oval(b, -37, -30, 2.2, 2.2, I('#e0302a')); oval(b, -37, -30, 0.9, 0.9, I('#1a0a12'));
  // a ladder, the pipes between them and along the ground, two valve wheels
  rect(b, -27, -58, 1, 58, NSTEEL[4]); rect(b, -24, -58, 1, 58, NSTEEL[4]); for (let y = -56; y < 0; y += 4) rect(b, -26, y, 2, 1, NSTEEL[3]);
  rect(b, -24, -24, 7, 3, NSTEEL[3]); rect(b, -24, -24, 7, 1, NSTEEL[5]); rect(b, 6, -20, 13, 3, NSTEEL[3]); rect(b, 6, -20, 13, 1, NSTEEL[5]);
  rect(b, -60, -7, 118, 3, NSTEEL[3]); rect(b, -60, -7, 118, 1, NSTEEL[5]); rect(b, -60, -5, 118, 1, NSTEEL[1]);
  for (let x = -56; x < 58; x += 16) rect(b, x, -4, 2, 4, NSTEEL[1]);
  for (const x of [-14, 14]) { rect(b, x - 2, -10, 5, 1, I('#c8342c')); rect(b, x, -11, 1, 4, I('#c8342c')); }
  // the searchlight's stand on the tall tank, a rail round its top
  rect(b, -48, -71, 20, 1, NSTEEL[4]); for (let x = -48; x <= -29; x += 6) rect(b, x, -71, 1, 4, NSTEEL[3]);
  rect(b, -40, -74, 5, 6, NSTEEL[2]); rect(b, -40, -74, 5, 1, NSTEEL[5]);
  outline(b);
  return mk(b, false);
});
// the control bunker at the pad's far end: a low concrete block, two lit windows, the countdown board on a mast
const BUNKER = memo(() => {
  const b = buf(70, 84, 35, 80);
  rect(b, -25, -27, 50, 27, CON[1]); rect(b, -27, -31, 54, 4, CON[3]); rect(b, -27, -31, 54, 1, CON[5]); rect(b, -25, -27, 50, 1, CON[0]);
  for (let y = -26; y < 0; y++) for (let x = -24; x < 25; x++) { const n = fbm(x * 0.2, y * 0.2, 71); if (n > 0.62) put(b, x, y, CON[2]); else if (n < 0.3 && bay(x, y) < 0.4) put(b, x, y, CON[0]); }
  rect(b, -25, -1, 50, 1, CON[0]); rect(b, 24, -27, 1, 27, CON[0]); rect(b, -25, -27, 1, 27, CON[3]);
  for (const x of [-19, 5]) { rect(b, x - 1, -21, 15, 9, CON[0]); rect(b, x, -20, 13, 7, I('#ffcf6a')); rect(b, x, -16, 13, 3, I('#ffb040')); rect(b, x + 6, -20, 1, 7, CON[0]); }
  rect(b, -4, -10, 8, 10, CON[0]); rect(b, -3, -9, 6, 9, NSTEEL[2]); put(b, 1, -5, NSTEEL[5]);
  rect(b, -1, -58, 2, 27, NSTEEL[3]); rect(b, -1, -58, 1, 27, NSTEEL[5]);                                  // the mast
  rect(b, -23, -77, 46, 19, NSTEEL[0]); rect(b, -23, -77, 46, 1, NSTEEL[5]); rect(b, -23, -77, 1, 19, NSTEEL[4]);
  rect(b, -21, -75, 42, 15, I('#0a0612'));
  outline(b);
  return mk(b, false);
});
const BUNKER_X = 7822;
const FARM_X = 7708, GANTRY_X = 7482, ROCKET_X = 7528;
const padY = () => 227;
function lampCone(x, y, x1, y1, hw, col, a) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(x - 2, y); ctx.lineTo(x + 2, y); ctx.lineTo(x1 + hw, y1); ctx.lineTo(x1 - hw, y1); ctx.fill();
  ctx.restore();
}
function padBehind(cx) {                                    // before the fence and the rocket are painted
  const gy = padY(), k = dawn(), t = G.t;
  if (FARM_X > cx - 90 && FARM_X < cx + W + 90) {
    blit(FARM(), FARM_X, gy);
    if (k < 1) {
      const lx = FARM_X - 38, ly = gy - 75, ang = -0.62 + 0.5 * Math.sin(t / 150);
      beam(ctx, lx, ly, ang, 230, 15, 0.075 * (1 - k));
      px(lx - 2, ly - 2, 5, 4, '#1c2748'); px(lx - 1, ly - 1, 3, 2, '#f4f8ff'); M8.glow(lx, ly, 9, '#b8c8ff', 0.7 * (1 - k));
      for (const [dx, dy] of [[-6, -54], [34, -50]]) { px(FARM_X + dx, gy + dy, 2, 2, '#ffcf3a'); M8.glow(FARM_X + dx + 1, gy + dy + 1, 7, '#ffcf3a', 0.45 * (1 - k)); }
    }
  }
  if (BUNKER_X > cx - 60 && BUNKER_X < cx + W + 60) {
    blit(BUNKER(), BUNKER_X, gy + 1);
    const s = 59 - md(Math.floor(t / 60), 60);                                                       // the countdown: one step a second
    text('T-0:' + (s < 10 ? '0' : '') + s, BUNKER_X + 1, gy - 71, k < 1 ? '#ff6a3a' : '#a04a30', 1, 'center', null);
    if (k < 1) { M8.glow(BUNKER_X, gy - 68, 22, '#ff5a1e', 0.18 * (1 - k)); for (const x of [-12, 12]) M8.glow(BUNKER_X + x, gy - 16, 12, '#ffcf6a', 0.3 * (1 - k)); }
  }
  // the fuel line from the farm to the rocket, along the foot of the fence
  const x0 = ROCKET_X + 30, x1 = FARM_X - 60;
  if (x1 > cx - 10 && x0 < cx + W + 10) { px(x0, gy - 8, x1 - x0, 3, '#3e4e7c'); px(x0, gy - 8, x1 - x0, 1, '#8292c0'); px(x0, gy - 6, x1 - x0, 1, '#1c2748'); for (let x = x0 + 6; x < x1; x += 18) { px(x, gy - 5, 2, 5, '#1c2748'); px(x - 1, gy - 9, 4, 1, '#121a36'); } }
}
function padAfter(cx) {                                     // over the gantry and the rocket, still behind the play
  const gy = padY(), k = dawn(), t = G.t;
  if (GANTRY_X < cx - 120 || GANTRY_X > cx + W + 60) return;
  // the hose from the fuel line up to the rocket's side
  const pts = bez([[ROCKET_X + 31, gy - 7], [ROCKET_X + 34, gy - 30], [ROCKET_X + 15, gy - 38]], 14);
  for (const p of pts) px(p[0], p[1], 2, 2, '#121a36');
  for (const p of pts) px(p[0], p[1], 1, 1, '#3e4e7c');
  px(ROCKET_X + 12, gy - 41, 4, 5, '#121a36'); px(ROCKET_X + 13, gy - 40, 2, 3, '#ffcf3a');
  // work lamps sitting on the gantry's three arms, at the tower's side, aimed down onto the rocket
  for (const y of [-150, -96, -44]) {
    const lx = GANTRY_X + 18, ly = gy + y - 3;
    if (k < 1) lampCone(lx + 3, ly + 1, ROCKET_X - 1, ly + 36, 11, '#fff0b0', 0.17 * (1 - k));
    px(lx - 3, ly - 2, 7, 5, '#121a36'); px(lx - 2, ly - 1, 4, 3, '#3e4e7c'); px(lx - 2, ly - 1, 4, 1, '#8292c0');
    px(lx + 2, ly - 1, 2, 3, k < 1 ? '#fff6c8' : '#8292c0');
    if (k < 1) M8.glow(lx + 3, ly, 7, '#fff0b0', 0.6 * (1 - k));
  }
  if (k < 1) {
    // small red lamps up the tower: one glows brighter and climbs, slowly
    const up = Math.floor(t / 40) % 4;
    for (let i = 0; i < 4; i++) { const y = gy - 30 - i * 40; px(GANTRY_X - 15, y, 2, 2, i === up ? '#ff8a7a' : '#c8342c'); M8.glow(GANTRY_X - 14, y + 1, i === up ? 8 : 5, '#ff3b30', (i === up ? 0.6 : 0.35) * (1 - k)); }
    // red lamps on every other fence post; their glow swells and fades in a slow wave along the fence
    for (let n = 0, x = L8.EXIT_X + 14 + 34; x < 7900; x += 48, n++) {
      if (n % 2 || x < cx - 10 || x > cx + W + 10) continue;
      const a = 0.5 + 0.5 * Math.sin(t / 45 - n * 0.9);
      px(x, gy - 42, 3, 3, '#3a0e10'); px(x + 1, gy - 41, 1, 1, a > 0.5 ? '#ff8a7a' : '#c8342c');
      M8.glow(x + 1, gy - 41, 4 + a * 4, '#ff3b30', (0.2 + 0.35 * a) * (1 - k));
    }
  }
  // steam at the rocket's foot
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
    const ph = md(t * 0.3 + i * 9 + (s > 0 ? 4 : 0), 45), r = 2 + Math.floor(ph / 8), a = clamp(1 - ph / 45, 0, 1) * 0.42;
    const x = Math.round(ROCKET_X + s * (10 + ph * 0.7) + Math.sin(ph / 8 + i * 2) * 2), y = Math.round(gy - 4 - ph * 0.35);
    ctx.fillStyle = 'rgba(205,215,240,' + a.toFixed(2) + ')';
    ctx.fillRect(x - r, y - r + 1, r * 2, r * 2 - 2); ctx.fillRect(x - r + 1, y - r, r * 2 - 2, r * 2);           // a puff with its corners cut
  }
}
// the slab's face under the hazard stripe: joints, cracks, stains, a drain, the pad's name (world x 7060 to 7860)
const SLAB = memo(() => {
  const b = buf(800, 27, 0, 0);
  for (let x = 0; x < 800; x++) {
    const wx = x + X5;
    if (md(wx, 80) === 0) { for (let y = 0; y < 27; y++) { put(b, x, y, CON[0]); put(b, x + 1, y, CON[3]); } }
  }
  for (let i = 0; i < 9; i++) {                             // stains: dithered dark patches
    const cx = 40 + i * 88 + Math.round(hsh(i * 3.7) * 40), cy = 9 + Math.round(hsh(i * 5.1) * 9), rx = 9 + hsh(i * 9.3) * 12, ry = 3 + hsh(i * 2.9) * 4;
    shape(b, cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => { const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; return d <= 1 && bay(Math.floor(x), Math.floor(y)) > d * 0.9 - 0.1; }, CON[0]);
  }
  for (let i = 0; i < 7; i++) {                             // cracks
    let x = 70 + i * 108 + Math.round(hsh(i * 7.7) * 50), y = 0;
    while (y < 6 + hsh(i * 4.3) * 18) { put(b, x, y, CON[0]); if (hsh(x + y * 3.1 + i) > 0.5) put(b, x + 1, y, CON[3]); x += Math.round((hsh(x * 1.3 + y * 7.1 + i) - 0.5) * 2.4); y++; }
  }
  for (const x of [250, 610]) { rect(b, x, 6, 20, 7, CON[0]); for (let i = 0; i < 6; i++) rect(b, x + 2 + i * 3, 8, 1, 4, CON[3]); rect(b, x, 13, 20, 1, CON[4]); }
  return mk(b, false);
});
function padGround(cx) {
  const gy = 226, k = dawn(), t = G.t;
  const s = SLAB(); ctx.drawImage(s.img, X5 - s.ox, gy + 18 - s.oy);
  for (const x of [7140, 7700]) if (x > cx - 140 && x < cx + W) { text('OGGLE PAD 8', x, gy + 23, '#585c74', 2, 'left', null); }
  // yellow chevrons point to the rocket
  for (let i = 0; i < 5; i++) for (const d of [-1, 1]) { const x = ROCKET_X + d * (70 + i * 13); for (let j = 0; j < 5; j++) px(x + d * Math.abs(j - 2) * 1, gy + 22 + j * 2, 3, 2, '#8a7420'); }
  // lights set in the pad's edge: one in six is bright, and the bright one runs toward the rocket
  if (k < 1) for (let x = Math.ceil(Math.max(cx - 10, X5 + 10) / 40) * 40 + 31; x < cx + W + 10; x += 40) {
    const n = Math.floor(x / 40), dir = x < ROCKET_X ? 1 : -1, on = md(n * dir - Math.floor(t / 22), 6) === 0;
    px(x - 1, gy + 3, 4, 2, '#16141e'); px(x, gy + 3, 2, 1, on ? '#eaf6ff' : '#4a78c0');
    M8.glow(x + 1, gy + 3, on ? 7 : 3, '#8fd0ff', (on ? 0.7 : 0.35) * (1 - k));
  }
}
const behind0 = L8.drawBehind, ground0 = L8.drawGround;
L8.drawBehind = function (cx) {
  if (cx + W > X5) padBehind(cx);
  behind0(cx);
  if (cx + W > X5) padAfter(cx);
};
L8.drawGround = function (cx) {
  ground0(cx);
  if (cx + W > X5) padGround(cx);
};
}
