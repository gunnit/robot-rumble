'use strict';
// =====================================================================================================================
// MISSION 11 proposal KIT: PREHISTORIC SEAS. Screenshot fixtures painted by the real engine, NOT game content.
// Load it after the game, then ONE scene file (beach | ride | cave | boss | cast):
//   export RR_GAME=$PWD
//   node tools/harness/harness.mjs render --level 11 --x 201.6 --frames 60 --hero 0 --god --scale 3 \
//     --extra proposals/level11/kit.js --extra proposals/level11/beach.js --out proposals/level11/beach.png
// Borrows Mission 8's pixel kit (M8.px) and changes nothing in the game. Deterministic: no Math.random / rand.
// =====================================================================================================================
var M11P = {};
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

// ================================================================================================= the new cast
const SAND = P('#6a3a1c', '#94562a', '#bc7a3a', '#d8a050', '#ecc072', '#f8dca0');
const ORANGE = P('#5a1e08', '#8c3410', '#c0541c', '#e8782c', '#ffa04c', '#ffd08a');
const BRONZE = P('#3a2410', '#5c3a18', '#86561e', '#b07a2c', '#d8a444', '#f4d07a');
const TEALR = P('#0a2e3a', '#124c58', '#1c747c', '#30a09c', '#66ccba', '#b8f0dc');
const SHELL = P('#5a2a2a', '#8a4436', '#b86a4a', '#dc9666', '#f4c48e', '#fff0d0');
// CLAWBOT: a robot crab (orange shell). warn = both claws up, yellow eyes
const clawbot = warn => sprite(56, 40, 28, 30, b => {
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const x0 = s * (6 + k * 4); line(b, x0, -6, x0 + s * 6, -2, GUN[2]); line(b, x0 + s * 6, -2, x0 + s * 8, 0, GUN[2]); }
  lit(b, ORANGE, 4, m => { oval(b, 0, -9, 14, 7, m); });
  for (let i = 0; i < 4; i++) rect(b, -9 + i * 5, -13, 3, 2, ORANGE[5]);
  rect(b, -12, -7, 24, 2, GUN[3]); for (let x = -10; x < 12; x += 4) put(b, x, -6, OUTI);
  for (const s of [-1, 1]) {                                                         // the claws
    const ax = s * 12, ay = -10, hx = s * 18, hy = warn ? -24 : -8;
    capsule(b, ax, ay, hx, hy, 2, 2, GUN[3]);
    lit(b, ORANGE, 3, m => { oval(b, hx + s * 2, hy - 3, 5, 4, m); poly(b, [[hx + s * 3, hy - 6], [hx + s * 10, hy - (warn ? 12 : 7)], [hx + s * 6, hy - 3]], m); poly(b, [[hx + s * 3, hy], [hx + s * 9, hy + (warn ? -1 : 1)], [hx + s * 5, hy - 2]], m); });
  }
  for (const x of [-5, 3]) { rect(b, x, -21, 1, 6, GUN[3]); lamp(b, x - 1, -24, warn); }
});
// ROLLY: a robot ammonite that rolls along like a wheel (spiral shell, red ribs, one lamp eye)
const rolly = memo(() => sprite(36, 36, 18, 18, b => {
  lit(b, SHELL, 4, m => oval(b, 0, 0, 13, 13, m));
  for (let a = 0; a < 15; a += 0.05) { const r = 13 - a * 0.8; if (r < 1) break; put(b, Math.cos(a) * r, Math.sin(a) * r, SHELL[1]); }
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; line(b, Math.cos(a) * 8, Math.sin(a) * 8, Math.cos(a) * 12, Math.sin(a) * 12, k % 3 ? SHELL[2] : RED[2]); }
  oval(b, -11, 5, 4, 4, GUN[2]); lamp(b, -13, 4, false);
  for (let i = 0; i < 3; i++) line(b, -12, 8, -16 - i, 10 + i * 2, GUN[3]);
}));
// SKIPPER: a robot ichthyosaur, the dolphin-shaped reptile; they leap over the water in pairs. Faces left
const skipper = memo(() => sprite(80, 40, 40, 20, b => {
  lit(b, TEALR, 4, m => {
    tube(b, bez([[-18, 0], [0, 2], [18, 0], [26, -1]], 10), 7, 2, m);
    capsule(b, -18, 0, -34, 1, 4, 1, m);                                             // the long beak
    poly(b, [[24, -1], [34, -12], [31, -1], [35, 9], [26, 2]], m);                    // tail
    poly(b, [[-2, -6], [6, -15], [9, -6]], m);                                       // back fin
    poly(b, [[-8, 5], [-15, 12], [-4, 7]], m);
  });
  rect(b, -12, 2, 26, 2, TEALR[5]); for (let i = 0; i < 4; i++) rect(b, -6 + i * 6, -5, 4, 2, I('#ffe066'));
  oval(b, -16, -2, 3, 3, 0xffffff); rect(b, -17, -3, 2, 2, OUTI);
}));
// IRONJAW: a robot Dunkleosteus, the armour-headed fish of long ago; leaps from pool to pool. Faces left
const ironjaw = memo(() => sprite(96, 50, 46, 25, b => {
  lit(b, GUN, 4, m => { tube(b, bez([[0, 0], [18, 2], [36, 0]], 8), 10, 3, m); poly(b, [[34, 0], [48, -14], [44, 0], [48, 12]], m); poly(b, [[10, 6], [4, 16], [16, 8]], m); });
  lit(b, BRONZE, 4, m => { poly(b, [[4, -11], [-20, -12], [-34, -4], [-30, 2], [4, 4]], m); poly(b, [[-30, 6], [-8, 14], [4, 10], [4, 5]], m); });   // the armour head, jaw dropped
  poly(b, [[-30, 2], [-30, 6], [4, 7], [4, 4]], RED[0]);
  poly(b, [[-30, 2], [-26, 2], [-28, 6]], 0xffffff); poly(b, [[-30, 6], [-26, 6], [-28, 3]], 0xffffff);   // bone blades instead of teeth
  for (let i = 0; i < 4; i++) put(b, -16 + i * 5, -8, BRONZE[1]);
  lamp(b, -18, -7, true);
}));
// CLAMP: a robot giant clam. open = its glowing pearl shows (the weak spot) and it can snap
const clamSprite = memo(() => sprite(60, 46, 30, 40, b => {
  lit(b, P('#2a1a3a', '#44305a', '#64507c', '#8a78a0', '#b8a8c8', '#e4dcee'), 4, m => { shape(b, -24, -10, 24, 0, (x, y) => (x / 24) ** 2 + ((y + 1) / 9) ** 2 <= 1 && y > -9, m); });
  lit(b, P('#2a1a3a', '#44305a', '#64507c', '#8a78a0', '#b8a8c8', '#e4dcee'), 4, m => { shape(b, -24, -36, 24, -12, (x, y) => (x / 24) ** 2 + ((y + 12) / 22) ** 2 <= 1 && y < -12 + 4 * Math.sin(x / 3), m); });
  for (let k = -3; k <= 3; k++) { line(b, k * 3, -13, k * 7, -32 + Math.abs(k) * 2, I('#44305a')); line(b, k * 3, -3, k * 7, -1, I('#44305a')); }
  shape(b, -20, -13, 20, -5, (x, y) => (x / 20) ** 2 + ((y + 9) / 4) ** 2 <= 1, TEALR[1]);
  oval(b, 0, -10, 4, 4, I('#f4f0ff')); put(b, -1, -12, 0xffffff); put(b, -2, -11, 0xffffff);
  for (const x of [-12, 10]) lamp(b, x, -16, false);
}));
// OGGLE MINE: a floating spiked buoy that blinks before it pops; shoot it from afar
const mine = memo(() => sprite(30, 30, 15, 15, b => {
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; capsule(b, 0, 0, Math.cos(a) * 11, Math.sin(a) * 11, 1, 1, GUN[4]); }
  lit(b, GUN, 3, m => oval(b, 0, 0, 7, 7, m)); rect(b, -2, -2, 4, 4, I('#ff3b30')); put(b, -2, -2, 0xffffff); rect(b, -7, 1, 14, 1, I('#ffe066'));
}));
// a baby sea turtle (friend)
const turtle = memo(() => sprite(26, 16, 13, 12, b => {
  lit(b, P('#1a3a24', '#28583a', '#3c7c4c', '#5aa064', '#86c482'), 3, m => oval(b, 0, -4, 7, 4, m));
  for (const [x, y] of [[-3, -5], [2, -5], [0, -3]]) rect(b, x, y, 2, 1, I('#1a3a24'));
  oval(b, 9, -4, 3, 2, I('#a8d8a0')); put(b, 10, -5, OUTI); poly(b, [[3, -1], [8, 1], [4, 0]], I('#a8d8a0')); poly(b, [[-4, -1], [-8, 1], [-5, 0]], I('#a8d8a0'));
}));
// ROBO-MEGALODON (the boss): painted facing left, mouth open, glowing gills (the weak spot)
const megalodon = memo(() => sprite(250, 120, 120, 60, b => {
  const S = 2.1;
  lit(b, GUN, 8, m => {
    tube(b, bez([[-40 * S, 2 * S], [-8 * S, 6 * S], [22 * S, 2 * S], [40 * S, -1 * S]], 18), 16 * S, 4 * S, m);
    poly(b, [[38 * S, -1 * S], [54 * S, -22 * S], [50 * S, -1 * S], [56 * S, 14 * S], [42 * S, 3 * S]], m);
    poly(b, [[-10 * S, -12 * S], [0, -30 * S], [8 * S, -10 * S]], m);
    poly(b, [[-16 * S, 12 * S], [-30 * S, 28 * S], [-8 * S, 16 * S]], m);
    poly(b, [[-36 * S, -10 * S], [-62 * S, -12 * S], [-60 * S, -4 * S], [-40 * S, 2 * S]], m);
    poly(b, [[-38 * S, 8 * S], [-60 * S, 14 * S], [-58 * S, 20 * S], [-36 * S, 14 * S]], m);
  });
  poly(b, [[-40 * S, 0], [-58 * S, -5 * S], [-56 * S, 14 * S], [-38 * S, 10 * S]], RED[0]);
  poly(b, [[-42 * S, 2 * S], [-52 * S, 0], [-50 * S, 10 * S], [-40 * S, 9 * S]], RED[1]);
  for (let i = 0; i < 6; i++) { const x = -44 * S - i * 2.6 * S; poly(b, [[x - 3, -4 * S - i], [x + 3, -4 * S - i], [x, 2 - i]], 0xffffff); poly(b, [[x - 3, 12 * S + i * 1.2], [x + 3, 12 * S + i * 1.2], [x, 7 * S + i * 1.2]], 0xffffff); }
  shape(b, -36 * S, 8 * S, 30 * S, 20 * S, (x, y) => (x / (34 * S)) ** 2 + ((y - 14 * S) / (5 * S)) ** 2 <= 1 && y > 10 * S, (x, y) => ramp(GUN.slice(3), 0.6 + (x % 9 === 0 ? 0.3 : 0), x, y));
  for (let i = 0; i < 9; i++) { const p = bez([[-30 * S, -12 * S], [0, -14 * S], [24 * S, -8 * S], [38 * S, -4 * S]], 8)[i]; rect(b, p[0] - 5, p[1], 10, 4, RED[2 + (i % 2)]); rect(b, p[0] - 5, p[1], 10, 1, RED[4]); }
  for (let i = 0; i < 4; i++) { const x = -26 * S + i * 4 * S; for (let y = -6 * S; y < 6 * S; y++) { put(b, x, y, I('#ff5a3a')); put(b, x + 1, y, I('#ffb060')); } }   // glowing gills
  for (let i = 0; i < 12; i++) put(b, -20 * S + i * 5 * S, 0, OUTI);
  rect(b, -34 * S, -8 * S, 8, 8, OUTI); lamp(b, -34 * S + 2, -8 * S + 2, true); rect(b, -34 * S + 2, -8 * S + 2, 4, 4, I('#ffe063')); put(b, -34 * S + 2, -8 * S + 2, 0xffffff);
  rect(b, 0, -30 * S - 10, 2, 10, GUN[4]); rect(b, -1, -30 * S - 13, 4, 4, I('#ff3b30'));
}));
const oggleLab = (b, x, base) => {                                                    // the Oggle lab on stilts in the lagoon
  for (const dx of [-30, -10, 10, 30]) rect(b, x + dx, base - 40, 3, 40, GUN[1]);
  lit(b, GUN, 4, m => { rect(b, x - 40, base - 52, 80, 14, m); oval(b, x, base - 52, 30, 20, m); });
  shape(b, x - 30, base - 72, x + 30, base - 52, (px, py) => ((px - x) / 22) ** 2 + ((py - base + 52) / 16) ** 2 <= 1 && py < base - 54, (px, py) => ramp(P('#1c5a6a', '#3a9aaa', '#8ae0e8'), 0.4 + (px - x) * -0.02 + (py - base + 60) * -0.04, px, py));
  for (let i = 0; i < 6; i++) rect(b, x - 34 + i * 12, base - 46, 6, 4, I('#ffd060'));
  rect(b, x + 18, base - 96, 2, 26, GUN[3]); rect(b, x + 14, base - 98, 10, 3, I('#ff3b30'));
};

// ================================================================================================ the scenes
const SCENES = {};
const HZ = 150;                                                                        // the sea's horizon
function dawnSky(b, h, cols, seed) {
  shape(b, 0, 0, W, h, () => true, (x, y) => ramp(cols, y / h + (fbm(x / 80, y / 30, seed) - 0.5) * 0.14, x, y));
  for (let i = 0; i < 6; i++) { const cx = 30 + nz(i, seed) * 430, cy = 30 + nz(i, seed + 1) * 50, rx = 22 + nz(i, seed + 2) * 30; shape(b, cx - rx, cy - 8, cx + rx, cy + 6, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / 6) ** 2 + (fbm(x / 9, y / 5, i) - 0.5) * 1.2 < 1, (x, y) => y < cy - 1 ? I('#ffe8d8') : I('#f0a8a0')); }
}
function seaBand(b, y0, y1, seed, cols = SEA) {
  shape(b, 0, y0, W, y1, () => true, (x, y) => { const d = (y - y0) / Math.max(1, (y1 - y0)); let c = ramp(cols, 0.9 - d * 0.6 + (fbm(x / 40, y / 6, seed) - 0.5) * 0.2, x, y); if (Math.sin(x / (6 + d * 14) + y * 1.7 + fbm(x / 30, y, seed + 1) * 6) > 0.93) c = mixI(c, 0xffffff, 0.45); return c; });
  for (let x = 0; x < W; x++) put(b, x, y0, I('#f0e0d0'));
}

// ---- AREA 1: TURTLE BEACH (dawn, on foot) ----
SCENES.beach = {
  name: 'AREA 1: TURTLE BEACH', hero: { x: 110, y: GROUND, muzzle: 3 }, score: 1850,
  build: memo(() => ({
    sky: layer(b => {
      dawnSky(b, HZ, P('#2e2c6a', '#4a3a86', '#7a4c96', '#b45e92', '#e88488', '#ffb890', '#ffe0a8'), 3);
      shape(b, 330, 60, 470, HZ, (x, y) => y > HZ - Math.max(0, 50 - Math.abs(x - 400) * 0.7) - 3 * fbm(x / 6, 0, 8), (x, y) => ramp(P('#3a2a5a', '#4a3a6c', '#5e4c80'), 0.5 + (x < 400 ? 0.3 : -0.2), x, y));
      oggleLab(b, 250, HZ + 6);
    }),
    sea: layer(b => { seaBand(b, HZ, 196, 12, P('#1a2a5a', '#24427a', '#2e6090', '#4a86a8', '#86b8c0', '#f0c8a0')); }),
    land: layer(b => {
      shape(b, 0, 186, W, H, (x, y) => y > 194 + 4 * Math.sin(x / 37) + 2 * fbm(x / 9, 0, 3), (x, y) => { let c = ramp(SAND, 0.78 - (y - 190) * 0.004 + (fbm(x / 14, y / 4, 51) - 0.5) * 0.3, x, y); if (y < 200 + 4 * Math.sin(x / 37) && (x + y) % 5 === 0) c = I('#fff6e0'); return c; });
      for (const [x, h] of [[20, 70], [52, 54], [450, 80], [470, 60]]) fern(b, x, 236, h, 1.1);
      // a tide pool with a starfish
      shape(b, 240, 238, 300, 252, (x, y) => ((x - 270) / 26) ** 2 + ((y - 245) / 6) ** 2 <= 1, (x, y) => ramp(TEALR, 0.5 + (fbm(x / 6, y / 2, 61) - 0.5), x, y));
      poly(b, [[270, 243], [273, 240], [274, 243], [278, 243], [274, 246], [276, 249], [272, 247], [268, 249], [270, 246], [266, 243]], I('#ff7a4a'));
      for (let i = 0; i < 12; i++) { const x = 140 + nz(i, 9) * 300, y = 240 + nz(i, 10) * 24; rect(b, x, y, 2, 1, SAND[5]); rect(b, x + 1, y - 1, 1, 1, SAND[1]); }
    })
  })),
  bg(l) { scr(l.sky); glow(140, HZ, 60, '#ffd090', 0.4); scr(l.sea); },
  behind() {},
  ground(l) {
    scr(l.land);
    // baby turtles in an Oggle cage
    ctx.fillStyle = '#3c465c'; for (let i = 0; i < 8; i++) ctx.fillRect(392 + i * 5, 206, 1, 26); ctx.fillRect(391, 205, 38, 2); ctx.fillRect(391, 231, 38, 2);
    blit(turtle(), 402, 230); blit(turtle(), 418, 228); M8.bubble(410, 200, 'HELP!');
  },
  front() {
    blit(clawbot(true), 206, GROUND + 1); M8.bang(206, GROUND - 40, 0);
    rot(rolly(), 340, GROUND - 14, -0.8);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(255,240,210,' + (0.6 - i * 0.1) + ')'; ctx.fillRect(348 + i * 9, GROUND - 4 - (i % 2) * 3, 5, 3); }
    for (const y of [GROUND - 22, GROUND - 13, GROUND - 4]) { ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(350, y, 22, 1); }
    tracer(140, GROUND - 20); tracer(168, GROUND - 20);
  },
  overlay() { tip('FREE THE BABY TURTLES!  JUMP OVER ROLLY!'); },
  parts: () => []
};

// ---- AREA 2: RIDE THE LONG-NECK (morning, at sea) ----
SCENES.ride = {
  name: 'AREA 2: RIDE THE LONG-NECK', hero: { x: 146, y: 206 }, score: 5200,
  build: memo(() => ({
    sky: layer(b => {
      dawnSky(b, HORIZON_A, SKYA, 5);
      shape(b, 300, 70, 470, HORIZON_A, (x, y) => y > HORIZON_A - Math.max(0, 54 - Math.abs(x - 392) * 0.75) - 3 * fbm(x / 6, 0, 8), (x, y) => ramp(P('#3a4a6a', '#4c5e80', '#62769a'), 0.5 + (x < 392 ? 0.3 : -0.2), x, y));
      shape(b, 0, 96, 150, HORIZON_A, (x, y) => y > HORIZON_A - 28 * Math.exp(-(((x - 60) / 50) ** 2)) - 3 * fbm(x / 7, 1, 9), I('#3e5a5a'));
      for (const [x, h] of [[30, 34], [52, 42], [80, 30], [104, 22]]) fern(b, x, HORIZON_A - 14, h, 0.8);
    }),
    sea: layer(b => { seaBand(b, HORIZON_A, H, 12); }),
    front: layer(b => {
      shape(b, 0, WATER_A, W, H, (x, y) => y > WATER_A + 2 * Math.sin(x / 9) + 1.5 * Math.sin(x / 4 + 1), (x, y) => { const d = y - WATER_A; return d < 2 ? I('#d8f6f4') : ramp(SEA.slice(2), 0.75 - d / 60 + (fbm(x / 14, y / 4, 31) - 0.5) * 0.3, x, y, 0.7); });
      for (let i = 0; i < 40; i++) { const x = nz(i, 40) * W, y = WATER_A + 10 + nz(i, 41) * 36; rect(b, x, y, 6 + nz(i, 42) * 10, 1, I('#6ccac8')); }
    })
  })),
  bg(l) { scr(l.sky); glow(392, 80, 20, '#ff8040', 0.5); scr(l.sea); },
  behind() {
    // two Skippers leap over in an arc; their dotted path shows first
    for (let i = 0; i <= 22; i++) { const u = i / 22, x = 470 - u * 190, y = 196 - Math.sin(u * Math.PI) * 70; if (i % 2 === 0) { ctx.fillStyle = OUT; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 4, 4); ctx.fillStyle = '#ffe066'; ctx.fillRect(Math.round(x), Math.round(y), 2, 2); } }
    rot(skipper(), 404, 142, -0.35); rot(skipper(), 448, 168, -0.6);
    blit(mine(), 40, 214);
  },
  ground() { blit(plesio(), 146, 206); },
  front(l) {
    for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(255,255,255,' + (0.5 - i * 0.1) + ')'; ctx.fillRect(312 - i * 6, WATER_A - 1 + i, 36 + i * 12, 1); }
    drops(316, WATER_A - 2, 46, 60, 46, ['#ffffff', '#d8f6f4', '#6ccac8'], 70);
    rot(mosa(), 290, 168, 0.62);
    M8.bang(260, 122, 0);
    scr(l.front);
    M8.ring(226, WATER_A + 4, 18);
    tracer(184, 196);
  },
  overlay() { tip('DOWN: PADDLES DIVES!  THE RING SHOWS WHERE IT LANDS.'); },
  parts: () => []
};

// ---- AREA 3: THE SEA CAVE (glowing algae, a rising tide) ----
const CAVE = P('#0a0e1a', '#121a2a', '#1c283c', '#283a50', '#36506a');
const LEDGE = x => x < 230 ? 204 : x < 270 ? 204 + (x - 230) * 0.7 : 232;
SCENES.cave = {
  name: 'AREA 3: THE SEA CAVE', hero: { x: 118, y: 204, muzzle: 3 }, score: 8900,
  build: memo(() => ({
    back: layer(b => {
      shape(b, 0, 0, W, H, () => true, (x, y) => ramp(CAVE, 0.3 + (fbm(x / 30, y / 20, 71) - 0.5) * 0.6 + (y / H) * 0.2, x, y));
      // the cave mouth far behind: daylight and the sea
      shape(b, 300, 60, 440, 170, (x, y) => ((x - 370) / 64) ** 2 + ((y - 130) / 60) ** 2 + (fbm(x / 10, y / 10, 72) - 0.5) * 0.6 < 1 && y < 168, (x, y) => y > 140 ? ramp(SEA, 0.8 - (y - 140) / 60, x, y) : ramp(P('#86b8dc', '#b8d8ea', '#e8f4f8'), (y - 70) / 70, x, y));
      for (let i = 0; i < 18; i++) { const x = nz(i, 73) * W, L = 14 + nz(i, 74) * 40; shape(b, x - 6, 0, x + 6, L, (px, py) => Math.abs(px - x) < 6 * (1 - py / L), (px, py) => ramp(CAVE, 0.5 + (px - x) * -0.06, px, py)); }   // stalactites
      for (let i = 0; i < 60; i++) { const x = nz(i, 75) * W, y = 20 + nz(i, 76) * 150; rect(b, x, y, 2, 2, nz(i, 77) > 0.5 ? I('#5af0c8') : I('#4ab8ff')); }   // glowing algae
    }),
    rock: layer(b => {
      shape(b, 0, 190, W, H, (x, y) => y > LEDGE(x) + 1 * fbm(x / 5, 0, 80) && !(x > 280 && x < 360 && y < 250 && ((x - 320) / 40) ** 2 + ((y - 236) / 12) ** 2 < 1), (x, y) => ramp(CAVE.concat([I('#4a6884')]), 0.55 - (y - LEDGE(x)) * 0.02 + (fbm(x / 8, y / 5, 81) - 0.5) * 0.5, x, y));
      shape(b, 280, 226, 360, 250, (x, y) => ((x - 320) / 40) ** 2 + ((y - 236) / 12) ** 2 < 1 && y > 232, (x, y) => ramp(TEALR, 0.6 - (y - 232) / 30 + (fbm(x / 6, y / 2, 82) - 0.5) * 0.3, x, y));   // the pool
      for (let x = 0; x < 230; x += 1) if (nz(x, 83) > 0.7) put(b, x, 205, I('#5af0c8'));
      shape(b, 380, 150, 480, 200, (x, y) => y > 176 - (x - 380) * 0.1 && y < 190, (x, y) => ramp(CAVE.concat([I('#4a6884')]), 0.6 + (fbm(x / 6, y / 4, 84) - 0.5) * 0.5, x, y));   // a high ledge
    }),
    tide: layer(b => {
      shape(b, 0, 250, W, H, (x, y) => y > 252 + 1.5 * Math.sin(x / 7), (x, y) => y < 255 ? I('#b8f0dc') : ramp(TEALR, 0.55 - (y - 254) / 40, x, y, 0.6));
    })
  })),
  bg(l) { scr(l.back); glow(370, 120, 70, '#bfe8ff', 0.3); },
  behind() { blit(clamSprite(), 430, 172); glow(430, 162, 10, '#ffffff', 0.5); },
  ground(l) { scr(l.rock); },
  front(l) {
    drops(326, 233, 40, 50, 40, ['#b8f0dc', '#66ccba', '#ffffff'], 130);
    rot(ironjaw(), 290, 172, 0.5);
    M8.bang(258, 132, 0); M8.ring(176, 205, 16);
    scr(l.tide);
    for (const x of [40, 200, 420]) { ctx.fillStyle = '#ffe066'; ctx.fillRect(x, 242, 3, 6); ctx.fillRect(x - 2, 244, 7, 1); ctx.fillRect(x - 1, 243, 5, 1); }
    text('TIDE!', 210, 236, '#ffe066', 1, 'left');
    tracer(150, 186);
  },
  overlay() { tip('THE TIDE IS COMING IN: KEEP CLIMBING!'); },
  parts: () => []
};

// ---- FINAL AREA: MEGALODON LAGOON (sunset, the boss) ----
SCENES.boss = {
  name: 'FINAL AREA: MEGALODON LAGOON', hero: { x: 96, y: 214, muzzle: 3 }, score: 14600, noBanner: true,
  build: memo(() => ({
    sky: layer(b => {
      dawnSky(b, HZ, P('#2c1a48', '#4e2258', '#80305e', '#b8445a', '#e2683e', '#f8a040', '#ffd070'), 9);
      shape(b, 360, 100, 440, HZ, (x, y) => (x - 400) ** 2 + (y - 140) ** 2 < 30 * 30, I('#ffe8a0'));
      oggleLab(b, 60, HZ + 10);
    }),
    sea: layer(b => { seaBand(b, HZ, H, 22, P('#1a1030', '#2a1a48', '#3e2a60', '#6a3c6a', '#b0586a', '#f0a070')); }),
    rocks: layer(b => {
      for (const [x0, x1, top] of [[40, 160, 214], [300, 400, 222]]) shape(b, x0, top - 4, x1, H, (x, y) => y > top + ((x - (x0 + x1) / 2) / ((x1 - x0) / 2)) ** 2 * 8 + 2 * fbm(x / 6, 0, x0), (x, y) => ramp(P('#2a2034', '#3e3048', '#5a4660', '#7a6478', '#a08898', '#c8b0b0'), (y - top - ((x - (x0 + x1) / 2) / ((x1 - x0) / 2)) ** 2 * 8 < 4 ? 0.95 : 0.55 - (y - top) * 0.012) + (fbm(x / 7, y / 4, 91) - 0.5) * 0.4, x, y));
    })
  })),
  bg(l) { scr(l.sky); glow(400, 140, 60, '#ffb060', 0.35); scr(l.sea); },
  behind() {},
  ground(l) {
    scr(l.rocks);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(255,230,200,' + (0.5 - i * 0.1) + ')'; ctx.fillRect(400 - 30 - i * 8, 236 + i, 60 + i * 16, 1); }
  },
  front() {
    drops(408, 236, 70, 90, 70, ['#ffffff', '#ffe0c0', '#f0a070'], 150);
    rot(megalodon(), 300, 152, 0.42);
    M8.ring(100, 216, 30, true);
  },
  overlay() {
    ctx.fillStyle = 'rgba(8,10,20,0.62)'; ctx.fillRect(134, 34, 212, 20);
    text('ROBO-MEGALODON', 140, 38, '#ff6b4a', 1, 'left'); text('68%', 340, 38, '#ffffff', 1, 'right');
    ctx.fillStyle = '#3a1410'; ctx.fillRect(140, 47, 200, 3); ctx.fillStyle = '#ff9a3a'; ctx.fillRect(140, 47, 136, 3);
    tip('IT LANDS ON THE RING: RUN!  THEN SHOOT ITS GLOWING GILLS.', 62);
  },
  parts: () => []
};

// ---- the cast sheet ----
SCENES.cast = {
  name: '', hero: { x: 30, y: 212 }, score: 0, noBanner: true, hidden: true,
  build: memo(() => ({ bg: layer(b => { shape(b, 0, 0, W, H, () => true, (x, y) => ramp(SEA, 0.15 + y / 500 + (fbm(x / 40, y / 20, 3) - 0.5) * 0.1, x, y)); shape(b, 0, 214, W, H, () => true, (x, y) => ramp(SAND, 0.55 + (fbm(x / 10, y / 3, 4) - 0.5) * 0.3, x, y)); }) })),
  bg(l) { scr(l.bg); },
  behind() {}, ground() {},
  front() {
    const plate = (x, y, n, c) => text(n, x, y, c, 1, 'center');
    blit(clawbot(true), 40, 120); plate(40, 128, 'CLAWBOT', '#ffe066');
    rot(rolly(), 100, 106, 0); plate(100, 128, 'ROLLY', '#ffe066');
    blit(clamSprite(), 162, 120); plate(162, 128, 'CLAMP', '#ffe066');
    blit(mine(), 216, 106); plate(216, 128, 'OGGLE MINE', '#ffe066');
    blit(skipper(), 286, 104); plate(286, 128, 'SKIPPER', '#ffe066');
    blit(ironjaw(), 380, 104); plate(380, 128, 'IRONJAW', '#ffe066');
    blit(mosa(), 80, 172); plate(80, 196, 'SNAPJAW (MOSASAUR)', '#ffe066');
    ctx.save(); ctx.translate(350, 166); ctx.scale(0.5, 0.5); blit(megalodon(), 0, 0); ctx.restore(); plate(350, 200, 'ROBO-MEGALODON (BOSS)', '#ff6b4a');
    blit(plesio(), 110, 246); plate(60, 220, 'PADDLES (FRIEND)', '#8be0a8');
    blit(turtle(), 250, 250); blit(turtle(), 274, 248); plate(262, 256, 'BABY TURTLES', '#8be0a8');
    text('THE ROBOT SEA CREATURES: YELLOW EYES AND A RED ! MEAN WATCH OUT.', W / 2, 46, '#ffffff', 1, 'center');
  },
  overlay() {},
  parts: () => []
};

// ------------------------------------------------------------------------------------------------------ the fixture
M11P.scene = key => {
  const S = SCENES[key], hsb = S.hero;
  LEVELS.push({
    mission: 'MISSION 11', title: 'PREHISTORIC SEAS', end: 6400, heroStart: 120, freedLabel: 'ANIMALS FREED',
    sections: [{ x: 0, name: S.name }], terrain: null, plats: [], spawns: [], pows: [], props: [], locks: [], music: 'main', bossMusic: 'boss',
    load() { G.big = null; },
    update() {
      const p = G.p;
      Object.assign(p, { x: hsb.x, y: hsb.y, vx: 0, vy: 0, onGround: true, onPlat: null, facing: 1, aim: 'fwd', crouch: false, knife: 0, muzzle: hsb.muzzle || 0,
        weapon: 'pistol', ammo: 0, bombs: 10, hearts: 3, inv: 0, dead: 0, kb: 0, ride: null, hidden: !!S.hidden });
      G.cam.x = 0; G.lives = 3; G.score = S.score; G.big = null; G.banner = S.name && !S.noBanner ? { s: S.name, t: 100 } : null;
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
