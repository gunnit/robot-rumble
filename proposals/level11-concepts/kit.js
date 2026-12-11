'use strict';
// =====================================================================================================================
// MISSION 11 CONCEPTS: one key scene per idea, painted by the real engine. Screenshot fixtures, NOT game content.
// Load it after the game, then ONE scene file (sea | safari | desert):
//   export RR_GAME=$PWD
//   node tools/harness/harness.mjs render --level 11 --x 201.6 --frames 60 --hero 0 --god --scale 3 \
//     --extra proposals/level11-concepts/kit.js --extra proposals/level11-concepts/sea.js --out proposals/level11-concepts/sea.png
// Borrows Mission 8's pixel kit (M8.px) and changes nothing in the game. Deterministic: no Math.random / rand.
// =====================================================================================================================
var M11C = {};
{
const { NONE, buf, put, rect, shape, oval, poly, line, capsule, tube, bez, outline, form, tint, mk, blit } = M8.px;
const I = M8.I, P = M8.P, fbm = M8.fbm, nz = M8.nz, mixI = M8.mixI, glow = M8.glow, memo = M8.memo, OUTI = M8.OUTI;
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
function ramp(cols, v, x, y, wd = 1) {
  const f = clamp(v, 0, 1) * (cols.length - 1), i = Math.floor(f), k = (f - i - (0.5 - wd / 2)) / wd;
  return cols[Math.min(cols.length - 1, i + (k > bay(x | 0, y | 0) ? 1 : 0))];
}
const MK = 0x010203;
function lit(b, cols, depth, paint, o) { paint(MK); form(b, MK, cols, Object.assign({ depth }, o || {})); }
function sprite(w, h, ox, oy, paint, noOut) { const b = buf(w, h, ox, oy); paint(b); if (!noOut) outline(b); return mk(b, false); }
const layer = paint => { const b = buf(W, H, 0, 0); paint(b); return mk(b, false); };
const scr = s => ctx.drawImage(s.img, -s.ox, -s.oy);
const rot = (s, x, y, a) => { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(a); blit(s, 0, 0); ctx.restore(); };
const tracer = (x, y, up) => { ctx.fillStyle = '#fff6c0'; if (up) { ctx.fillRect(x, y, 2, 6); ctx.fillStyle = '#ffcf3a'; ctx.fillRect(x + 1, y, 1, 6); } else { ctx.fillRect(x, y, 6, 2); ctx.fillStyle = '#ffcf3a'; ctx.fillRect(x, y + 1, 6, 1); } };
function tip(s, y = 72) { text(s, W / 2, y, '#ffe066', 1, 'center'); }
function drops(x, y, n, spread, h, cols, seed) {          // spray thrown up where something burst out
  for (let i = 0; i < n; i++) {
    const u = nz(i, seed), v = nz(i, seed + 1), dx = (u - 0.5) * spread, dy = -v * h * (1 - Math.abs(u - 0.5));
    ctx.fillStyle = cols[i % cols.length]; const s = 1 + (i % 3 === 0 ? 1 : 0) + (v > 0.8 ? 1 : 0);
    ctx.fillRect(Math.round(x + dx), Math.round(y + dy), s, s);
  }
}

// ------------------------------------------------------------------------------------------------------------ palette
const GUN = P('#161c28', '#262e40', '#3c465c', '#5c687e', '#8a96ac', '#c4ceda');
const RED = P('#4c101c', '#801a26', '#b82a34', '#e24a40', '#f8846a');
const LAMP = warn => warn ? I('#ffe063') : I('#ff5a3a');
function lamp(b, x, y, warn) { rect(b, x, y, 3, 3, LAMP(warn)); put(b, x, y, 0xffffff); put(b, x + 2, y + 2, warn ? I('#a86a00') : I('#7a1010')); }

// ======================================================================= CONCEPT A: PREHISTORIC SEAS (sea reptiles)
const SEA = P('#06223c', '#0a3354', '#0f4a6e', '#16668a', '#2286a2', '#3aa8b8', '#6ccac8');
const SKYA = P('#2a5a9c', '#3c78b8', '#5a98cc', '#86b8dc', '#b8d8ea', '#f2ecd0');
const PLES = P('#0e3a3c', '#1a5a54', '#2a7c68', '#46a07c', '#78c494', '#b8e8b8');
const CREAM = P('#8a6a50', '#c09a70', '#e4c898', '#f8e4bc', '#fff6de');
const HORIZON_A = 138, WATER_A = 220;
// NESSIE-like friend? No: an original long-neck sea reptile, facing right; origin where the hero stands on her back
const plesio = memo(() => sprite(150, 110, 60, 80, b => {
  lit(b, PLES, 4, m => {
    capsule(b, -26, 8, -52, 14, 6, 2, m);                                        // tail
    poly(b, [[-14, 12], [-34, 26], [-26, 28], [-6, 16]], m); poly(b, [[14, 12], [30, 28], [38, 26], [22, 12]], m);   // flippers
    oval(b, 0, 8, 30, 10, m);
    tube(b, bez([[20, 4], [38, -6], [44, -30], [50, -52]], 10), 7, 4, m);       // the long neck
    oval(b, 55, -56, 9, 6, m); capsule(b, 58, -55, 70, -52, 4, 3, m);             // head and snout
  });
  shape(b, -26, 10, 30, 18, (x, y) => ((x - 0) / 28) ** 2 + ((y - 14) / 4) ** 2 <= 1, (x, y) => ramp(CREAM, 0.6 + (y - 12) * -0.06, x, y));   // pale belly
  for (let i = 0; i < 14; i++) { const x = -24 + nz(i, 3) * 46, y = 0 + nz(i, 4) * 8; rect(b, x, y, 2, 2, PLES[1]); }                         // spots
  for (let i = 0; i < 6; i++) { const p = bez([[22, 2], [38, -8], [44, -30], [50, -50]], 6)[i]; rect(b, p[0] - 1, p[1] - 3, 2, 2, PLES[1]); }
  rect(b, 55, -60, 4, 4, 0xffffff); rect(b, 56, -59, 2, 3, OUTI); put(b, 56, -59, 0xffffff);                    // a kind eye
  line(b, 62, -51, 69, -51, PLES[1]); put(b, 69, -52, PLES[0]);                                                  // a smile
  // the saddle the heroes ride on: a rescue float strapped round her
  rect(b, -9, -2, 18, 3, I('#e24a40')); rect(b, -9, -2, 18, 1, I('#f8846a')); rect(b, -2, -2, 4, 12, I('#fff6de')); rect(b, -2, -2, 4, 1, 0xffffff);
}));
// ROBOT MOSASAUR (enemy): painted facing left, jaws wide; origin at its middle
const mosa = memo(() => sprite(130, 60, 66, 30, b => {
  lit(b, GUN, 4, m => {
    tube(b, bez([[-34, 0], [0, 5], [30, 1], [48, -2]], 14), 10, 3, m);
    poly(b, [[46, -2], [62, -18], [58, -2], [64, 10], [50, 2]], m);                 // the tail fluke
    poly(b, [[-10, 8], [-22, 20], [-12, 20], [-2, 10]], m); poly(b, [[18, 8], [10, 18], [20, 18], [26, 8]], m);   // paddles
    poly(b, [[-30, -8], [-60, -14], [-62, -9], [-34, 0]], m);                     // upper jaw, raised
    poly(b, [[-32, 4], [-62, 12], [-60, 16], [-30, 9]], m);                       // lower jaw, dropped
  });
  poly(b, [[-34, -1], [-58, -8], [-58, 10], [-34, 4]], RED[0]); poly(b, [[-36, 0], [-52, -4], [-52, 6], [-36, 3]], RED[1]);   // mouth
  for (let i = 0; i < 6; i++) { poly(b, [[-36 - i * 4, -5 - i * 0.8], [-34 - i * 4, -5 - i * 0.8], [-35 - i * 4, -2 - i * 0.8]], 0xffffff); poly(b, [[-36 - i * 4, 7 + i * 1.2], [-34 - i * 4, 7 + i * 1.2], [-35 - i * 4, 4 + i * 1.2]], 0xffffff); }
  for (let i = 0; i < 6; i++) { const p = bez([[-26, -8], [0, -5], [30, -7], [44, -5]], 5)[i]; rect(b, p[0] - 3, p[1] - 1, 6, 3, RED[2 + (i % 2)]); put(b, p[0] - 3, p[1] - 1, RED[4]); }   // red-hot armour
  rect(b, -24, 2, 40, 2, GUN[4]); for (let x = -22; x < 16; x += 6) put(b, x, 3, OUTI);                         // belly rivets
  lamp(b, -36, -8, true);
}));
// the giant fin of the ROBOT MEGALODON, far out: the boss is coming
const megfin = memo(() => sprite(80, 46, 30, 40, b => {
  lit(b, GUN, 4, m => poly(b, bez([[-24, 0], [-14, -14], [0, -34], [10, -38]], 10).concat(bez([[10, -38], [6, -22], [10, -8], [24, 0]], 10)), m));
  for (let i = 0; i < 3; i++) rect(b, -10 + i * 7, -12 + i * 2, 5, 2, RED[3]);
  rect(b, 4, -42, 1, 7, GUN[4]); rect(b, 3, -44, 3, 3, I('#ff3b30'));
}));
const fern = (b, x, base, h, s) => {                                                  // a cycad / tree fern of the past
  line(b, x, base, x + 1, base - h, I('#2a2a1c'), 2);
  for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * 0.36, L = 18 * s + nz(k, x) * 6; tube(b, bez([[x, base - h], [x + Math.cos(a) * L * 0.6, base - h + Math.sin(a) * L * 0.6 - 4], [x + Math.cos(a) * L, base - h + Math.sin(a) * L + 8]], 8), 2, 1, I('#1d3a26')); }
};
const SCENES = {};
SCENES.sea = {
  name: 'IDEA 1: PREHISTORIC SEAS', hero: { x: 146, y: 206 }, score: 6400, weapon: 'pistol',
  build: memo(() => ({
    sky: layer(b => {
      shape(b, 0, 0, W, HORIZON_A, () => true, (x, y) => ramp(SKYA, y / HORIZON_A + (fbm(x / 80, y / 30, 5) - 0.5) * 0.14, x, y));
      for (let i = 0; i < 7; i++) { const cx = 30 + nz(i, 1) * 430, cy = 24 + nz(i, 2) * 50, rx = 20 + nz(i, 3) * 26; shape(b, cx - rx, cy - 10, cx + rx, cy + 8, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / 7) ** 2 + (fbm(x / 9, y / 5, i) - 0.5) * 1.2 < 1, (x, y) => y < cy - 2 ? 0xffffff : I('#dde8f2')); }
      // the island volcano far out, smoking
      shape(b, 300, 70, 470, HORIZON_A, (x, y) => y > HORIZON_A - Math.max(0, 54 - Math.abs(x - 392) * 0.75) - 3 * fbm(x / 6, 0, 8) || (y > 82 && Math.abs(x - 392) < 7 && y > HORIZON_A - 54), (x, y) => ramp(P('#3a4a6a', '#4c5e80', '#62769a'), 0.5 + (x < 392 ? 0.3 : -0.2), x, y));
      shape(b, 0, 96, 150, HORIZON_A, (x, y) => y > HORIZON_A - 28 * Math.exp(-(((x - 60) / 50) ** 2)) - 3 * fbm(x / 7, 1, 9), I('#3e5a5a'));
      for (const [x, h] of [[30, 34], [52, 42], [80, 30], [104, 22]]) fern(b, x, HORIZON_A - 14, h, 0.8);
    }),
    sea: layer(b => {
      shape(b, 0, HORIZON_A, W, H, () => true, (x, y) => { const d = (y - HORIZON_A) / (H - HORIZON_A); let c = ramp(SEA, 0.95 - d * 0.75 + (fbm(x / 40, y / 6, 12) - 0.5) * 0.2, x, y); if (Math.sin(x / (6 + d * 18) + y * 1.7 + fbm(x / 30, y, 13) * 6) > 0.93 - d * 0.04) c = mixI(c, 0xffffff, 0.45); return c; });
      for (let x = 0; x < W; x++) put(b, x, HORIZON_A, I('#d8f0f0'));
    }),
    front: layer(b => {                                                               // the water in front of the long-neck
      shape(b, 0, WATER_A, W, H, (x, y) => y > WATER_A + 2 * Math.sin(x / 9) + 1.5 * Math.sin(x / 4 + 1), (x, y) => { const d = y - WATER_A; return d < 2 ? I('#d8f6f4') : ramp(SEA.slice(2), 0.75 - d / 60 + (fbm(x / 14, y / 4, 31) - 0.5) * 0.3, x, y, 0.7); });
      for (let i = 0; i < 40; i++) { const x = nz(i, 40) * W, y = WATER_A + 10 + nz(i, 41) * 36; rect(b, x, y, 6 + nz(i, 42) * 10, 1, I('#6ccac8')); }
    })
  })),
  bg(l) { scr(l.sky); glow(392, 80, 20, '#ff8040', 0.5); for (let i = 0; i < 6; i++) { const u = (i / 6), r = 4 + u * 10; ctx.fillStyle = 'rgba(90,96,110,' + (0.6 - u * 0.4).toFixed(2) + ')'; ctx.fillRect(Math.round(392 - 6 + u * 30 - r), Math.round(78 - u * 40 - r / 2), Math.round(r * 2), Math.round(r)); } scr(l.sea); },
  behind() {
    blit(megfin(), 410, 170); M8.bubble(410, 124, '???');
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 10; i++) { ctx.fillRect(388 - i * 5, 171 + i, 4, 1); ctx.fillRect(432 + i * 5, 171 + i, 4, 1); }
    // a baby sea turtle on a buoy in an Oggle cage
    ctx.fillStyle = '#e24a40'; ctx.fillRect(28, 204, 26, 8); ctx.fillStyle = '#fff6de'; ctx.fillRect(28, 207, 26, 2);
    ctx.fillStyle = '#3c465c'; for (let i = 0; i < 6; i++) ctx.fillRect(28 + i * 5, 182, 1, 22); ctx.fillRect(27, 181, 28, 2);
    ctx.fillStyle = '#2a7c68'; ctx.fillRect(34, 196, 14, 6); ctx.fillStyle = '#78c494'; ctx.fillRect(46, 194, 5, 4); ctx.fillStyle = '#0e3a3c'; ctx.fillRect(49, 195, 1, 1);
    M8.bubble(41, 176, 'HELP!');
  },
  ground() { blit(plesio(), 146, 206); },
  front(l) {
    // the robot mosasaur leaps out of the sea at the hero
    for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(255,255,255,' + (0.5 - i * 0.1) + ')'; ctx.fillRect(330 - 18 - i * 6, WATER_A - 1 + i, 36 + i * 12, 1); }
    drops(334, WATER_A - 2, 46, 60, 46, ['#ffffff', '#d8f6f4', '#6ccac8'], 70);
    rot(mosa(), 322, 160, 0.62);
    M8.bang(290, 112, 0);
    scr(l.front);
    M8.ring(244, WATER_A + 4, 18);
    tracer(182, 196); tracer(214, 191);
  },
  overlay() { tip('A RING ON THE WATER SHOWS WHERE IT LANDS: MOVE!'); },
  parts: () => []
};

// ======================================================================== CONCEPT B: SAFARI STAMPEDE (savanna)
const SKYB = P('#2c1a48', '#4e2258', '#80305e', '#b8445a', '#e2683e', '#f8a040', '#ffd070');
const GRASS = P('#4a3010', '#6e4a18', '#946822', '#b88a30', '#d8ac48', '#f0cc70');
const GIR = P('#4a2208', '#6e3410', '#94501c', '#ba6e2a', '#d8923e', '#ecb866');
const CROC = P('#121e14', '#1e3020', '#30482e', '#4a6640', '#6e8a58', '#a4bc84');
const HORIZON_B = 170, BANK = 232;
// GIRAFFE (friend): faces right; origin on her back, where the hero stands
const giraffe = memo(() => {
  const b = buf(130, 150, 50, 100);
  const cream = I('#f6e6c0');
  for (const [x, k] of [[-14, 0], [-8, 1], [10, 0], [16, 1]]) capsule(b, x, 8, x + (k ? 2 : -1), 60, 3, 2, k ? GIR[2] : GIR[3]);
  for (const x of [-15, -7, 9, 17]) { rect(b, x - 2, 58, 5, 4, OUTI); rect(b, x - 1, 46, 3, 12, cream); }
  lit(b, GIR, 4, m => {
    oval(b, 0, 6, 24, 11, m); capsule(b, -22, 2, -30, 22, 2, 1, m);
    capsule(b, 14, 2, 34, -54, 9, 5, m);                                           // the neck
    oval(b, 38, -60, 8, 5, m); capsule(b, 40, -60, 52, -56, 4, 3, m);
  });
  // reticulated coat: brown patches with cream lines between them
  const cells = []; for (let i = 0; i < 60; i++) cells.push([-30 + (i % 10) * 9 + nz(i, 7) * 6, -70 + Math.floor(i / 10) * 15 + nz(i, 8) * 9]);
  tint(b, (c, x, y) => {
    if (c === OUTI || c === NONE || y > 15) return c;
    const wx = x, wy = y; let d1 = 1e9, d2 = 1e9;
    for (const [cx, cy] of cells) { const d = (wx - cx) ** 2 + ((wy - cy) * 0.7) ** 2; if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
    return Math.sqrt(d2) - Math.sqrt(d1) < 1.3 ? mixI(cream, c, 0.25) : c;
  });
  outline(b);
  rect(b, 33, -70, 2, 6, GIR[1]); rect(b, 39, -71, 2, 7, GIR[1]); rect(b, 32, -72, 4, 3, OUTI); rect(b, 38, -73, 4, 3, OUTI);   // ossicones
  poly(b, [[28, -62], [22, -66], [27, -60]], GIR[4]);
  rect(b, 38, -63, 3, 3, 0xffffff); rect(b, 39, -62, 2, 2, OUTI); put(b, 53, -57, OUTI);
  for (let i = 0; i < 24; i++) { const u = i / 24, x = 8 + u * 22, y = -2 - u * 54; rect(b, x - 2, y, 2, 2, GIR[0]); }   // the mane
  rect(b, -10, -3, 20, 4, I('#3a7ad0')); rect(b, -10, -3, 20, 1, I('#78a4ec')); rect(b, -3, -3, 6, 13, I('#ffe066'));    // the saddle blanket
  return mk(b, false);
});
// ROBOT CROCODILE: painted facing left, jaws open; rotated to burst up out of the river
const croc = memo(() => sprite(140, 60, 70, 30, b => {
  lit(b, CROC, 4, m => {
    tube(b, bez([[-30, 0], [10, 2], [40, 0], [62, -2]], 14), 9, 2, m);
    capsule(b, -16, 6, -22, 18, 3, 2, m); capsule(b, 14, 6, 18, 18, 3, 2, m);
    poly(b, [[-28, -6], [-64, -22], [-66, -16], [-32, 0]], m);                     // upper jaw
    poly(b, [[-30, 4], [-66, 6], [-64, 11], [-28, 9]], m);                         // lower jaw
  });
  poly(b, [[-32, -1], [-62, -14], [-62, 5], [-32, 5]], RED[1]);
  for (let i = 0; i < 7; i++) { poly(b, [[-36 - i * 4, -5 - i * 1.6], [-34 - i * 4, -4 - i * 1.6], [-36 - i * 4, -1 - i * 1.6]], 0xffffff); put(b, -36 - i * 4, 4, 0xffffff); put(b, -36 - i * 4, 3, 0xffffff); }
  for (let i = 0; i < 12; i++) { const p = bez([[-24, -8], [10, -7], [40, -5], [58, -3]], 11)[i]; rect(b, p[0] - 1, p[1] - 2, 3, 3, i % 3 ? CROC[1] : RED[3]); }   // back scutes
  rect(b, -20, 4, 44, 2, GUN[4]); for (let x = -18; x < 24; x += 5) put(b, x, 5, OUTI);
  rect(b, -30, -12, 6, 5, CROC[3]); lamp(b, -29, -11, true);
}));
// ROBOT VULTURE: wings out, bald pink head, a rock in its claws
const vulture = (k) => sprite(64, 34, 32, 14, b => {
  lit(b, GUN, 3, m => { poly(b, [[-4, 0], [-30, -6 - k * 6], [-24, 2], [-4, 6]], m); poly(b, [[4, 0], [30, -6 - k * 6], [24, 2], [4, 6]], m); oval(b, 0, 2, 7, 5, m); poly(b, [[-3, 6], [0, 12], [3, 6]], m); });
  for (let i = 0; i < 5; i++) { rect(b, -28 + i * 5, -4 - k * 5 + i, 1, 5, GUN[0]); rect(b, 27 - i * 5, -4 - k * 5 + i, 1, 5, GUN[0]); }
  oval(b, -6, -3, 3, 3, I('#e48a9a')); rect(b, -10, -3, 3, 2, I('#e8b830')); lamp(b, -7, -5, false);
  rect(b, -2, 9, 5, 4, I('#7a6a5a')); rect(b, -2, 9, 5, 1, I('#a8988a'));
});
const acacia = (b, x, base, h, w) => {
  line(b, x, base, x + 3, base - h * 0.6, I('#2a1420'), 3); line(b, x + 3, base - h * 0.6, x - w * 0.3, base - h, I('#2a1420'), 2); line(b, x + 3, base - h * 0.6, x + w * 0.35, base - h, I('#2a1420'), 2);
  shape(b, x - w / 2, base - h - 12, x + w / 2, base - h + 4, (px, py) => ((px - x) / (w / 2)) ** 2 + ((py - (base - h - 4)) / 6) ** 2 + (fbm(px / 5, py / 3, x) - 0.5) * 0.9 < 1, I('#2a1420'));
};
SCENES.safari = {
  name: 'IDEA 2: SAFARI STAMPEDE', hero: { x: 100, y: 167 }, score: 6400, weapon: 'pistol',
  build: memo(() => ({
    sky: layer(b => {
      shape(b, 0, 0, W, HORIZON_B, () => true, (x, y) => ramp(SKYB, y / HORIZON_B + (fbm(x / 90, y / 20, 3) - 0.5) * 0.1, x, y));
      shape(b, 290, 112, 372, HORIZON_B, (x, y) => (x - 331) ** 2 + (y - 150) ** 2 < 38 * 38, (x, y) => (y + Math.floor(x / 3)) % 9 === 0 && y > 140 ? I('#f8a040') : I('#ffe8a0'));
      for (let i = 0; i < 5; i++) { const cy = 60 + i * 14 + nz(i, 3) * 8, cx = 60 + nz(i, 4) * 360, rx = 40 + nz(i, 5) * 50; shape(b, cx - rx, cy - 3, cx + rx, cy + 3, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / 2.4) ** 2 < 1, I('#f0806a')); }
    }),
    far: layer(b => {
      shape(b, 0, 130, W, HORIZON_B + 1, (x, y) => y > HORIZON_B - 3 - 4 * fbm(x / 30, 0, 2) || (x > 380 && x < 440 && y > HORIZON_B - 24 + Math.abs(x - 410) * 0.2), I('#5a2a4a'));
      // a herd of real elephants walking home far away
      for (const [x, s] of [[30, 1], [52, 0.8], [70, 0.6]]) { const yb = HORIZON_B - 2; oval(b, x, yb - 10 * s, 9 * s, 6 * s, I('#4a2240')); oval(b, x - 9 * s, yb - 12 * s, 4 * s, 4 * s, I('#4a2240')); capsule(b, x - 12 * s, yb - 10 * s, x - 13 * s, yb - 2 * s, 1.2, 1, I('#4a2240')); for (const lx of [-5, -1, 3, 6]) rect(b, x + lx * s, yb - 6 * s, 2, 6 * s + 1, I('#4a2240')); }
      acacia(b, 190, HORIZON_B, 26, 40); acacia(b, 250, HORIZON_B, 18, 26);
    }),
    land: layer(b => {
      shape(b, 0, HORIZON_B, W, H, () => true, (x, y) => { const d = (y - HORIZON_B) / (H - HORIZON_B); let c = ramp(GRASS, 0.75 - d * 0.35 + (fbm(x / 18, y / 4, 22) - 0.5) * 0.4, x, y); if ((x * 7 + y * 13) % 29 === 0) c = GRASS[5]; return c; });
      // the river across the plain
      shape(b, 196, 196, W, 252, (x, y) => y > 214 - (x - 196) * 0.08 + 2 * Math.sin(x / 13) && y < 246 + Math.sin(x / 17) * 2, (x, y) => { let c = ramp(P('#3a2a4a', '#5a4466', '#8a5a72', '#c07a6a', '#e8a070'), 0.62 - (y - 214) * 0.012 + (fbm(x / 40, y / 2, 41) - 0.5) * 0.25, x, y, 0.4); if (Math.abs(x - 331) < 30 - (y - 214) * 0.5 && (y % 3 === 0) && fbm(x / 6, y, 42) > 0.45) c = I('#ffd890'); return c; });
      acacia(b, 452, 232, 70, 80);
      for (let i = 0; i < 70; i++) { const x = nz(i, 60) * 200, y = 236 + nz(i, 61) * 30; line(b, x, y, x - 2 + nz(i, 62) * 4, y - 5 - nz(i, 63) * 6, GRASS[i % 2 ? 4 : 1]); }
    })
  })),
  bg(l) { scr(l.sky); glow(331, 150, 70, '#ffb060', 0.35); scr(l.far); scr(l.land); },
  behind() {
    blit(vulture(1), 236, 104); blit(vulture(0), 404, 126);
    // a real hippo snoozing in the river: just eyes, ears and nostrils
    ctx.fillStyle = '#5a3a50'; ctx.fillRect(412, 236, 22, 3); ctx.fillRect(414, 233, 5, 3); ctx.fillRect(426, 233, 5, 3); ctx.fillStyle = '#ffffff'; ctx.fillRect(415, 234, 2, 1); ctx.fillRect(427, 234, 2, 1);
    // a baby zebra in an Oggle cage on the far bank
    ctx.fillStyle = '#3c465c'; for (let i = 0; i < 6; i++) ctx.fillRect(176 + i * 5, 206, 1, 26); ctx.fillRect(175, 205, 28, 2);
    for (let i = 0; i < 7; i++) { ctx.fillStyle = i % 2 ? '#1a1a26' : '#f4f4f4'; ctx.fillRect(180 + i * 2, 216, 2, 9); }
    ctx.fillStyle = '#f4f4f4'; ctx.fillRect(194, 212, 5, 5); ctx.fillStyle = '#1a1a26'; ctx.fillRect(197, 213, 1, 1); ctx.fillRect(182, 225, 1, 6); ctx.fillRect(192, 225, 1, 6);
    M8.bubble(189, 200, 'HELP!');
  },
  ground() { blit(giraffe(), 96, 170); },
  front() {
    for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(255,230,190,' + (0.5 - i * 0.1) + ')'; ctx.fillRect(300 - 16 - i * 6, 226 + i, 34 + i * 12, 1); }
    drops(304, 224, 40, 50, 40, ['#ffe8c0', '#f0b070', '#c88a6a'], 90);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 225); ctx.clip(); rot(croc(), 304, 200, 1.0); ctx.restore();
    M8.bang(262, 140, 0);
    M8.ring(250, BANK, 18);
    tracer(160, 110, true); tracer(184, 124, true);
  },
  overlay() { tip('RIDE HIGH ON THE GIRAFFE! A RING SHOWS WHERE THE CROC LANDS!'); },
  parts: () => []
};

// ======================================================================== CONCEPT C: FOSSIL DESERT (dunes and bones)
const SKYC = P('#2c5aa8', '#3e74bc', '#5a90cc', '#86b0da', '#bcd0de', '#f0dcb4');
const SAND = P('#6a3a1c', '#94562a', '#bc7a3a', '#d8a050', '#ecc072', '#f8dca0');
const ROCK = P('#4a2018', '#6e3020', '#94462a', '#b8603a', '#d8824e', '#f0a870');
const BONE = P('#6a5a44', '#9a8866', '#c8b88e', '#e8dcb8', '#faf4e0');
const DUNE = x => 226 + 6 * Math.sin(x / 40) + 3 * Math.sin(x / 13 + 1);
// ROBOT SAND SHARK: painted facing left, jaws open
const sandshark = memo(() => sprite(120, 64, 60, 32, b => {
  lit(b, P('#3a2414', '#5a3a1e', '#7e5428', '#a87436', '#cc9a52', '#ecc880'), 4, m => {
    tube(b, bez([[-26, 0], [0, 3], [26, 0], [40, -2]], 12), 11, 3, m);
    poly(b, [[38, -2], [54, -20], [50, -2], [56, 12], [42, 2]], m);
    poly(b, [[-4, -9], [6, -26], [12, -8]], m);                                    // the dorsal fin
    poly(b, [[-8, 8], [-18, 20], [-4, 12]], m);
    poly(b, [[-24, -10], [-50, -14], [-50, -6], [-28, 0]], m); poly(b, [[-26, 4], [-50, 12], [-48, 16], [-24, 9]], m);
  });
  poly(b, [[-28, -2], [-48, -8], [-46, 10], [-28, 4]], RED[1]);
  for (let i = 0; i < 5; i++) { poly(b, [[-30 - i * 4, -7], [-28 - i * 4, -7], [-29 - i * 4, -3]], 0xffffff); poly(b, [[-30 - i * 4, 9 + i * 0.6], [-28 - i * 4, 9 + i * 0.6], [-29 - i * 4, 5 + i * 0.6]], 0xffffff); }
  for (let i = 0; i < 5; i++) rect(b, -14 + i * 9, -9 + Math.abs(i - 1), 5, 3, GUN[3 + (i % 2)]);                 // armour plates
  for (let i = 0; i < 4; i++) rect(b, -20 + i * 4, -2, 1, 6, I('#3a2414'));                                       // gills
  lamp(b, -26, -7, true);
}));
// BONE RAPTOR: a robot built inside an old skeleton; faces left
const boneraptor = memo(() => sprite(70, 60, 30, 52, b => {
  const B = BONE[3], D = BONE[1];
  capsule(b, 4, -26, 28, -32, 2, 1, B);                                              // tail bones
  for (let i = 0; i < 6; i++) rect(b, 6 + i * 4, -29 - i, 2, 3, D);
  capsule(b, -8, -28, 6, -26, 3, 2, B);                                               // spine
  for (let i = 0; i < 5; i++) { tube(b, bez([[-8 + i * 3, -27], [-10 + i * 3, -20], [-6 + i * 3, -16]], 4), 1, 1, B); }   // ribs
  lit(b, GUN, 2, m => { oval(b, -2, -22, 5, 4, m); });                               // the robot heart in its ribs
  rect(b, -3, -23, 3, 3, I('#ff3b30')); glowPix(b, -2, -22);
  capsule(b, -10, -30, -16, -40, 2, 2, B);                                           // neck
  lit(b, BONE, 2, m => { poly(b, [[-14, -46], [-30, -42], [-30, -38], [-12, -36]], m); });   // skull
  rect(b, -20, -44, 4, 3, OUTI); lamp(b, -19, -44, true);
  for (let i = 0; i < 4; i++) put(b, -28 + i * 4, -37, 0xffffff);
  capsule(b, 2, -24, -2, -12, 2, 2, B); capsule(b, -2, -12, 4, -2, 2, 1, B); capsule(b, 4, -2, -2, 0, 1, 1, B);    // legs
  capsule(b, -2, -24, -8, -12, 2, 2, D); capsule(b, -8, -12, -6, -2, 2, 1, D); capsule(b, -6, -2, -12, 0, 1, 1, D);
  for (const [x, y] of [[2, -24], [-2, -12], [-8, -12], [-2, -24]]) rect(b, x - 1, y - 1, 3, 3, GUN[3]);
  capsule(b, -12, -30, -18, -24, 1, 1, B);
}));
function glowPix(b, x, y) { put(b, x - 2, y, I('#ff8060')); put(b, x + 2, y, I('#ff8060')); }
// the giant skeleton in the canyon wall: a spinosaurus, its robot eye just waking up (the boss)
function skeleton(b, x0, y0) {
  const B = BONE[3], D = BONE[1];
  const spine = bez([[x0 + 30, y0 + 30], [x0 + 80, y0 + 14], [x0 + 130, y0 + 26], [x0 + 196, y0 + 56]], 30);
  tube(b, spine, 2, 2, B);
  for (let i = 4; i < 20; i++) { const [px, py] = spine[i], h = 48 * Math.sin((i - 4) / 16 * Math.PI) + 4; line(b, px, py, px - 1, py - h, i % 2 ? B : D, 2); }   // the sail
  for (let i = 6; i < 18; i += 2) { const [px, py] = spine[i]; tube(b, bez([[px, py], [px - 4, py + 16], [px + 3, py + 28]], 5), 1, 1, D); }   // ribs
  const hx = x0 + 18, hy = y0 + 36;
  capsule(b, x0 + 30, y0 + 30, hx + 4, hy - 2, 3, 3, B);                                // neck
  lit(b, BONE, 2, m => { poly(b, [[hx + 6, hy - 8], [hx - 40, hy - 1], [hx - 40, hy + 4], [hx + 4, hy + 6]], m); });   // the long snout, facing left
  rect(b, hx - 6, hy - 5, 6, 5, OUTI);
  for (let i = 0; i < 7; i++) put(b, hx - 12 - i * 4, hy + 6, 0xffffff);
  capsule(b, x0 + 120, y0 + 30, x0 + 112, y0 + 66, 4, 3, B); capsule(b, x0 + 112, y0 + 66, x0 + 122, y0 + 92, 3, 2, B);
  capsule(b, x0 + 62, y0 + 26, x0 + 58, y0 + 50, 2, 2, D);
}
const SKEL = [262, 76];
SCENES.desert = {
  name: 'IDEA 3: FOSSIL DESERT', hero: { x: 132, y: 228, muzzle: 3 }, score: 6400, weapon: 'pistol',
  build: memo(() => ({
    sky: layer(b => {
      shape(b, 0, 0, W, 170, () => true, (x, y) => ramp(SKYC, y / 170 + (fbm(x / 90, y / 30, 7) - 0.5) * 0.1, x, y));
      shape(b, 0, 160, W, 216, (x, y) => y >= 170, (x, y) => ramp(SAND, 0.5 + (y - 170) * 0.006 + (fbm(x / 30, y / 4, 34) - 0.5) * 0.2, x, y));
      shape(b, 0, 100, W, 178, (x, y) => { const m = (x > 20 && x < 120) ? 128 : (x > 150 && x < 200) ? 146 : 164; return y > m + 3 * fbm(x / 5, 0, 3); }, (x, y) => ramp(P('#8a5a6a', '#a8707a', '#c48a86'), 0.5 + (x % 100 < 30 ? 0.3 : 0), x, y));
    }),
    cliff: layer(b => {
      // the canyon wall with the giant skeleton
      shape(b, 214, 40, W, 214, (x, y) => y > 62 + 8 * fbm(x / 10, 0, 12) - (x - 214) * 0.02 && x > 214 + 18 * fbm(y / 12, 0, 13), (x, y) => { const band = Math.sin(y / 7 + fbm(x / 40, y / 20, 14) * 3); return ramp(ROCK, 0.45 + band * 0.18 + (fbm(x / 6, y / 4, 15) - 0.5) * 0.3 + (x < 240 ? 0.25 : 0), x, y); });
      skeleton(b, SKEL[0], SKEL[1]);
      // the dig: grid strings with little flags
      for (let i = 0; i < 6; i++) { const x = 240 + i * 26; line(b, x, 178, x, 196, I('#3a2414')); poly(b, [[x, 178], [x + 6, 180], [x, 182]], i % 2 ? I('#ff5a3a') : I('#ffe066')); }
      line(b, 240, 186, 370, 186, I('#f6e6c0'));
    }),
    dunes: layer(b => {
      shape(b, 0, 180, W, H, (x, y) => y > 204 + 8 * Math.sin(x / 50 + 2), (x, y) => ramp(SAND, 0.62 - (y - 204) * 0.004 + Math.sin(x / 50 + 2) * 0.12 + (fbm(x / 10, y / 3, 33) - 0.5) * 0.25, x, y));
      // a striped dig tent and an ammonite in a rock
      poly(b, [[30, 214], [64, 176], [98, 214]], I('#f4e8c8')); for (let i = 0; i < 4; i++) poly(b, [[46 + i * 9, 214], [64, 176], [50 + i * 9, 214]], I('#e24a40')); rect(b, 58, 198, 12, 16, I('#3a2414'));
      lit(b, ROCK, 3, m => oval(b, 186, 214, 18, 12, m));
      for (let a = 0; a < 18; a += 0.1) { const r = 1 + a * 0.55, x = 186 + Math.cos(a) * r * 0.9, y = 212 + Math.sin(a) * r * 0.7; if (r < 11) put(b, x, y, BONE[3]); }
    }),
    ground: layer(b => {
      shape(b, 0, 214, W, H, (x, y) => y > DUNE(x), (x, y) => { const d = y - DUNE(x); let c = ramp(SAND, 0.85 - d * 0.012 + (fbm(x / 12, y / 3, 44) - 0.5) * 0.3, x, y); if (Math.sin(x / 4 + y * 1.3 + fbm(x / 20, y / 6, 45) * 4) > 0.9) c = SAND[2]; return c; });
    })
  })),
  bg(l) { scr(l.sky); glow(70, 30, 40, '#fff6c0', 0.5); scr(l.cliff); glow(SKEL[0] + 15, SKEL[1] + 33, 10, '#ff3b30', 0.9); ctx.fillStyle = '#ff3b30'; ctx.fillRect(SKEL[0] + 14, SKEL[1] + 32, 3, 3); M8.bubble(SKEL[0] - 26, SKEL[1] + 34, 'Z Z Z...?', '#e0302a', true); scr(l.dunes); },
  behind() {
    // a fennec fox in an Oggle cage
    ctx.fillStyle = '#3c465c'; for (let i = 0; i < 6; i++) ctx.fillRect(420 + i * 5, 196, 1, 26); ctx.fillRect(419, 195, 28, 2); ctx.fillRect(419, 221, 28, 2);
    ctx.fillStyle = '#e8b870'; ctx.fillRect(426, 210, 12, 8); ctx.fillRect(436, 205, 7, 6); ctx.fillRect(436, 199, 2, 6); ctx.fillRect(441, 199, 2, 6); ctx.fillStyle = '#1a1a26'; ctx.fillRect(441, 207, 1, 1); ctx.fillRect(443, 209, 1, 1);
    M8.bubble(433, 190, 'HELP!');
  },
  ground(l) { scr(l.ground); },
  front() {
    blit(boneraptor(), 214, DUNE(214) + 1); M8.bang(196, DUNE(214) - 54, 0);
    // a swirl in the sand: the sand shark will leap out here
    for (let i = 0; i < 30; i++) { const a = i * 0.5, r = 3 + i * 0.6; ctx.fillStyle = i % 2 ? '#94562a' : '#f8dca0'; ctx.fillRect(Math.round(392 + Math.cos(a) * r * 1.6), Math.round(DUNE(392) + 2 + Math.sin(a) * r * 0.35), 2, 1); }
    M8.ring(290, DUNE(290) + 3, 20);
    drops(372, DUNE(372), 50, 56, 44, ['#f8dca0', '#ecc072', '#bc7a3a'], 110);
    rot(sandshark(), 362, 176, 0.75);
    M8.bang(330, 124, 0);
    tracer(160, 210); tracer(186, 210);
  },
  overlay() { tip('A RING IN THE SAND SHOWS WHERE THE SAND SHARK LANDS!'); },
  parts: () => []
};

// ------------------------------------------------------------------------------------------------------ the fixture
M11C.scene = key => {
  const S = SCENES[key], hsb = S.hero;
  LEVELS.push({
    mission: 'MISSION 11', title: S.name, end: 6400, heroStart: 120, freedLabel: 'ANIMALS FREED',
    sections: [{ x: 0, name: S.name }], terrain: null, plats: [], spawns: [], pows: [], props: [], locks: [], music: 'main', bossMusic: 'boss',
    load() { G.big = null; },
    update() {
      const p = G.p;
      Object.assign(p, { x: hsb.x, y: hsb.y, vx: 0, vy: 0, onGround: true, onPlat: null, facing: 1, aim: 'fwd', crouch: !!hsb.crouch, knife: 0, muzzle: hsb.muzzle || 0,
        weapon: S.weapon, ammo: 0, bombs: 10, hearts: 3, inv: 0, dead: 0, kb: 0, ride: null, hidden: false });
      G.cam.x = 0; G.lives = 3; G.score = S.score; G.big = null; G.banner = { s: S.name, t: 100 };
      G.pb = []; G.eb = []; G.items = []; G.grenades = []; G.rings = []; G.shake = 0; G.texts = []; G.parts = S.parts();
    },
    drawBG() { S.bg(S.build()); },
    drawBehind() { S.behind(S.build()); },
    drawGround() { S.ground(S.build()); },
    drawFront() { S.front(S.build()); },
    drawOverlay() { S.overlay(S.build()); }
  });
};
}
