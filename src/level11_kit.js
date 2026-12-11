'use strict';
// =====================================================================================================================
// Mission 11 (PREHISTORIC SEAS) kit: the palette, the paint helpers and every sprite of the cast. Loaded first of the
// Mission 11 files. It paints with Mission 8's pixel kit (M8.px: integer pixel buffers, lit, outlined, baked once).
// Nothing here is baked at load: every sprite is made when it is first asked for (M11.spr.x(...)).
//
// Exports (global M11; everything else is private to the block):
//   M11.PAL                       colour ramps (dark -> light, ints)
//   M11.ramp, M11.lit, M11.sprite, M11.layer      as Mission 10's kit (M10.*)
//   M11.spr                       the cast. Every sea robot is painted facing LEFT, its origin at its middle (fish)
//                                 or between its feet (crab, clam); the friends face RIGHT
//   M11.put(s, x, y, f)           draw a cast sprite facing f (-1 = left, as painted; 1 = right)
// No Math.random anywhere: noise tables, hsh and G.t only, so the seeded runs of other missions never move.
// =====================================================================================================================
var M11 = {};
{
const Math = globalThis.Math;
const { NONE, buf, put, rect, shape, oval, poly, line, capsule, tube, bez, outline, form, mk, blitF } = M8.px;
const I = M8.I, P = M8.P, nz = M8.nz, OUTI = M8.OUTI;
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
function ramp(cols, v, x, y, wd = 1) {
  const f = clamp(v, 0, 1) * (cols.length - 1), i = Math.floor(f), k = (f - i - (0.5 - wd / 2)) / wd;
  return cols[Math.min(cols.length - 1, i + (k > bay(x | 0, y | 0) ? 1 : 0))];
}
const MK = 0x010203;
function lit(b, cols, depth, paint, o) { paint(MK); form(b, MK, cols, Object.assign({ depth }, o || {})); }
function sprite(w, h, ox, oy, paint, o = {}) { const b = buf(w, h, ox, oy); paint(b); if (!o.noOut) outline(b); return mk(b, !!o.flash); }
const layer = (w, h, paint) => { const b = buf(w, h, 0, 0); paint(b); const c = M8.px.bake(b); return { img: c, white: null, w, h, ox: 0, oy: 0 }; };
const FL = { flash: true };

const PAL = M11.PAL = {
  GUN: P('#161c28', '#262e40', '#3c465c', '#5c687e', '#8a96ac', '#c4ceda'),
  RED: P('#4c101c', '#801a26', '#b82a34', '#e24a40', '#f8846a'),
  SEA: P('#06223c', '#0a3354', '#0f4a6e', '#16668a', '#2286a2', '#3aa8b8', '#6ccac8'),
  PLES: P('#0e3a3c', '#1a5a54', '#2a7c68', '#46a07c', '#78c494', '#b8e8b8'),
  CREAM: P('#8a6a50', '#c09a70', '#e4c898', '#f8e4bc', '#fff6de'),
  ORANGE: P('#5a1e08', '#8c3410', '#c0541c', '#e8782c', '#ffa04c', '#ffd08a'),
  BRONZE: P('#3a2410', '#5c3a18', '#86561e', '#b07a2c', '#d8a444', '#f4d07a'),
  TEAL: P('#0a2e3a', '#124c58', '#1c747c', '#30a09c', '#66ccba', '#b8f0dc'),
  SHELL: P('#5a2a2a', '#8a4436', '#b86a4a', '#dc9666', '#f4c48e', '#fff0d0'),
  CLAM: P('#2a1a3a', '#44305a', '#64507c', '#8a78a0', '#b8a8c8', '#e4dcee'),
  SAND: P('#6a3a1c', '#94562a', '#bc7a3a', '#d8a050', '#ecc072', '#f8dca0'),
  TURTLE: P('#1a3a24', '#28583a', '#3c7c4c', '#5aa064', '#86c482'),
  ICHTHY: P('#1a2a4a', '#2a4470', '#3e6494', '#5c88b8', '#8ab4d8', '#c4e0f0')
};
const YEL = I('#ffe063'), REDL = I('#ff5a3a');
// a robot's lamp eye: red while it looks about, yellow when it is about to attack
function lamp(b, x, y, warn) { rect(b, x, y, 3, 3, warn ? YEL : REDL); put(b, x, y, 0xffffff); put(b, x + 2, y + 2, warn ? I('#a86a00') : I('#7a1010')); }
const S = M11.spr = {};
const cache = {};
const keyed = (name, f) => (...a) => { const k = name + ':' + a.join(','); return cache[k] || (cache[k] = f(...a)); };
const { GUN, RED, PLES, CREAM, ORANGE, BRONZE, TEAL, SHELL, CLAM } = PAL;

// ------------------------------------------------------------------------------------------------------ the sea robots
// CLAWBOT: a robot crab. warn: both claws up and yellow eyes; snap: the claws thrown forward; step 0/1: its legs
S.clawbot = keyed('claw', (warn, snap, step) => sprite(64, 44, 32, 32, b => {
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const x0 = s * (6 + k * 4), lift = (k + step) % 2 ? 1 : 0;
    line(b, x0, -6, x0 + s * 6, -2 - lift, GUN[2]); line(b, x0 + s * 6, -2 - lift, x0 + s * 8, 0, GUN[2]);
  }
  lit(b, ORANGE, 4, m => { oval(b, 0, -9, 14, 7, m); });
  for (let i = 0; i < 4; i++) rect(b, -9 + i * 5, -13, 3, 2, ORANGE[5]);
  rect(b, -12, -7, 24, 2, GUN[3]); for (let x = -10; x < 12; x += 4) put(b, x, -6, OUTI);
  for (const s of [-1, 1]) {
    const lead = s < 0, ax = s * 12, ay = -10;
    const hx = snap && lead ? -26 : s * 18, hy = warn ? -24 : snap && lead ? -10 : -8;
    capsule(b, ax, ay, hx, hy, 2, 2, GUN[3]);
    const open = warn ? 12 : 7;
    lit(b, ORANGE, 3, m => { oval(b, hx + s * 2, hy - 3, 5, 4, m); poly(b, [[hx + s * 3, hy - 6], [hx + s * 10, hy - open], [hx + s * 6, hy - 3]], m); poly(b, [[hx + s * 3, hy], [hx + s * 9, hy + (warn ? -1 : 1)], [hx + s * 5, hy - 2]], m); });
  }
  for (const x of [-5, 3]) { rect(b, x, -21, 1, 6, GUN[3]); lamp(b, x - 1, -24, warn); }
}, FL));
// ROLLY: a robot ammonite. Its origin is its middle; the level turns it as it rolls
S.rolly = keyed('rolly', warn => sprite(40, 40, 20, 20, b => {
  lit(b, SHELL, 4, m => oval(b, 0, 0, 13, 13, m));
  for (let a = 0; a < 15; a += 0.05) { const r = 13 - a * 0.8; if (r < 1) break; put(b, Math.cos(a) * r, Math.sin(a) * r, SHELL[1]); }
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; line(b, Math.cos(a) * 8, Math.sin(a) * 8, Math.cos(a) * 12, Math.sin(a) * 12, k % 3 ? SHELL[2] : RED[2]); }
  oval(b, -11, 5, 4, 4, GUN[2]); lamp(b, -13, 4, warn);
  for (let i = 0; i < 3; i++) line(b, -12, 8, -16 - i, 10 + i * 2, GUN[3]);
}, FL));
// SKIPPER: a robot ichthyosaur (the dolphin-shaped reptile). Origin: its middle
S.skipper = keyed('skip', warn => sprite(84, 44, 42, 22, b => {
  lit(b, TEAL, 4, m => {
    tube(b, bez([[-18, 0], [0, 2], [18, 0], [26, -1]], 10), 7, 2, m);
    capsule(b, -18, 0, -34, 1, 4, 1, m);
    poly(b, [[24, -1], [34, -12], [31, -1], [35, 9], [26, 2]], m);
    poly(b, [[-2, -6], [6, -15], [9, -6]], m);
    poly(b, [[-8, 5], [-15, 12], [-4, 7]], m);
  });
  rect(b, -12, 2, 26, 2, TEAL[5]); for (let i = 0; i < 4; i++) rect(b, -6 + i * 6, -5, 4, 2, I('#ffe066'));
  oval(b, -16, -2, 3, 3, 0xffffff); rect(b, -17, -3, 2, 2, warn ? I('#c08a00') : OUTI);
}, FL));
// SNAPJAW: a robot mosasaur. open: jaws wide (the leap). Origin: its middle
S.snapjaw = keyed('snap', open => sprite(134, 64, 68, 32, b => {
  lit(b, GUN, 4, m => {
    tube(b, bez([[-34, 0], [0, 5], [30, 1], [48, -2]], 14), 10, 3, m);
    poly(b, [[46, -2], [62, -18], [58, -2], [64, 10], [50, 2]], m);
    poly(b, [[-10, 8], [-22, 20], [-12, 20], [-2, 10]], m); poly(b, [[18, 8], [10, 18], [20, 18], [26, 8]], m);
    if (open) { poly(b, [[-30, -8], [-60, -14], [-62, -9], [-34, 0]], m); poly(b, [[-32, 4], [-62, 12], [-60, 16], [-30, 9]], m); }
    else poly(b, [[-30, -7], [-62, -4], [-62, 4], [-30, 8]], m);
  });
  if (open) {
    poly(b, [[-34, -1], [-58, -8], [-58, 10], [-34, 4]], RED[0]); poly(b, [[-36, 0], [-52, -4], [-52, 6], [-36, 3]], RED[1]);
    for (let i = 0; i < 6; i++) { poly(b, [[-36 - i * 4, -5 - i * 0.8], [-34 - i * 4, -5 - i * 0.8], [-35 - i * 4, -2 - i * 0.8]], 0xffffff); poly(b, [[-36 - i * 4, 7 + i * 1.2], [-34 - i * 4, 7 + i * 1.2], [-35 - i * 4, 4 + i * 1.2]], 0xffffff); }
  } else { line(b, -60, 0, -32, 1, OUTI); for (let i = 0; i < 6; i++) put(b, -56 + i * 4, 2, 0xffffff); }
  for (let i = 0; i < 6; i++) { const p = bez([[-26, -8], [0, -5], [30, -7], [44, -5]], 5)[i]; rect(b, p[0] - 3, p[1] - 1, 6, 3, RED[2 + (i % 2)]); put(b, p[0] - 3, p[1] - 1, RED[4]); }
  rect(b, -24, 2, 40, 2, GUN[4]); for (let x = -22; x < 16; x += 6) put(b, x, 3, OUTI);
  lamp(b, -36, -8, open);
}, FL));
// IRONJAW: a robot Dunkleosteus, the armour-headed fish. open: jaw dropped. Origin: its middle
S.ironjaw = keyed('iron', open => sprite(100, 54, 48, 27, b => {
  lit(b, GUN, 4, m => { tube(b, bez([[0, 0], [18, 2], [36, 0]], 8), 10, 3, m); poly(b, [[34, 0], [48, -14], [44, 0], [48, 12]], m); poly(b, [[10, 6], [4, 16], [16, 8]], m); });
  lit(b, BRONZE, 4, m => { poly(b, [[4, -11], [-20, -12], [-34, -4], [-30, 2], [4, 4]], m); poly(b, open ? [[-30, 6], [-8, 14], [4, 10], [4, 5]] : [[-30, 3], [-8, 8], [4, 7], [4, 4]], m); });
  if (open) { poly(b, [[-30, 2], [-30, 6], [4, 7], [4, 4]], RED[0]); poly(b, [[-30, 2], [-26, 2], [-28, 6]], 0xffffff); poly(b, [[-30, 6], [-26, 6], [-28, 3]], 0xffffff); }
  for (let i = 0; i < 4; i++) put(b, -16 + i * 5, -8, BRONZE[1]);
  lamp(b, -18, -7, open);
}, FL));
// a fin and a lamp above the water line (y 0): a Snapjaw or an Ironjaw swimming
S.fin = keyed('fin', (big, warn) => sprite(40, 30, 20, 26, b => {
  const s = big ? 1.4 : 1;
  lit(b, GUN, 3, m => poly(b, [[-8 * s, 0], [2 * s, -14 * s], [6 * s, -13 * s], [9 * s, 0]], m));
  rect(b, -2 * s, -6 * s, 4, 2, RED[3]);
  lamp(b, -16, -4, warn);
}, FL));
// CLAMP: a robot giant clam. k: 0 shut, 1 opening (the warning), 2 open (its pearl glows: shoot it)
S.clam = keyed('clam', k => sprite(64, 50, 32, 44, b => {
  lit(b, CLAM, 4, m => shape(b, -24, -10, 24, 0, (x, y) => (x / 24) ** 2 + ((y + 1) / 9) ** 2 <= 1 && y > -9, m));
  const top = k === 0 ? -12 : k === 1 ? -20 : -34;
  lit(b, CLAM, 4, m => shape(b, -24, top - 4, 24, -6, (x, y) => (x / 24) ** 2 + ((y + 9) / (-top - 6)) ** 2 <= 1 && y < -8 + 4 * Math.sin(x / 3), m));
  for (let j = -3; j <= 3; j++) line(b, j * 3, -3, j * 7, -1, CLAM[1]);
  if (k > 0) {
    for (let j = -3; j <= 3; j++) line(b, j * 3, -11, j * 7, top + 2 + Math.abs(j) * 2, CLAM[1]);
    shape(b, -20, -12, 20, -6, (x, y) => (x / 20) ** 2 + ((y + 9) / 3) ** 2 <= 1, TEAL[1]);
    oval(b, 0, -10, k === 2 ? 4 : 3, k === 2 ? 4 : 3, k === 2 ? I('#f4f0ff') : I('#b8b0d0')); put(b, -1, -12, 0xffffff);
  }
  for (const x of [-12, 10]) lamp(b, x, k === 0 ? -10 : -16, k === 1);
}, FL));
// OGGLE MINE: a spiked buoy. on: its lamp lit (it blinks faster before it pops)
S.mine = keyed('mine', on => sprite(32, 32, 16, 16, b => {
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; capsule(b, 0, 0, Math.cos(a) * 11, Math.sin(a) * 11, 1, 1, GUN[4]); }
  lit(b, GUN, 3, m => oval(b, 0, 0, 7, 7, m)); rect(b, -2, -2, 4, 4, on ? I('#ff3b30') : I('#6a1a1a')); if (on) put(b, -2, -2, 0xffffff); rect(b, -7, 1, 14, 1, I('#ffe066'));
}, FL));

// ------------------------------------------------------------------------------------------------------- the friends
// PADDLES: the long-neck (a plesiosaur), facing right; origin on her back where the hero stands. k: stroke 0/1
S.paddles = keyed('ples', k => sprite(150, 110, 60, 80, b => {
  const f = k ? 3 : 0;
  lit(b, PLES, 4, m => {
    capsule(b, -26, 8, -52, 14 - f, 6, 2, m);
    poly(b, [[-14, 12], [-34, 26 - f], [-26, 28 - f], [-6, 16]], m); poly(b, [[14, 12], [30 + f, 28], [38 + f, 26], [22, 12]], m);
    oval(b, 0, 8, 30, 10, m);
    tube(b, bez([[20, 4], [38, -6], [44, -30], [50, -52]], 10), 7, 4, m);
    oval(b, 55, -56, 9, 6, m); capsule(b, 58, -55, 70, -52, 4, 3, m);
  });
  shape(b, -26, 10, 30, 18, (x, y) => (x / 28) ** 2 + ((y - 14) / 4) ** 2 <= 1, (x, y) => ramp(CREAM, 0.6 + (y - 12) * -0.06, x, y));
  for (let i = 0; i < 14; i++) rect(b, -24 + nz(i, 3) * 46, nz(i, 4) * 8, 2, 2, PLES[1]);
  for (let i = 0; i < 6; i++) { const p = bez([[22, 2], [38, -8], [44, -30], [50, -50]], 6)[i]; rect(b, p[0] - 1, p[1] - 3, 2, 2, PLES[1]); }
  rect(b, 55, -60, 4, 4, 0xffffff); rect(b, 56, -59, 2, 3, OUTI); put(b, 56, -59, 0xffffff);
  line(b, 62, -51, 69, -51, PLES[1]); put(b, 69, -52, PLES[0]);
  rect(b, -9, -2, 18, 3, I('#e24a40')); rect(b, -9, -2, 18, 1, I('#f8846a')); rect(b, -2, -2, 4, 12, I('#fff6de')); rect(b, -2, -2, 4, 1, 0xffffff);
}));
// the babies in the Oggle cages: 0 a sea turtle, 1 a little long-neck, 2 a baby ichthyosaur. Face right, feet at 0
S.baby = keyed('baby', (k, step) => sprite(34, 26, 16, 20, b => {
  if (k === 0) {
    lit(b, PAL.TURTLE, 3, m => oval(b, 0, -5, 8, 5, m));
    for (const [x, y] of [[-3, -7], [2, -7], [0, -4]]) rect(b, x, y, 2, 1, PAL.TURTLE[0]);
    oval(b, 10, -5, 3, 2, I('#a8d8a0')); put(b, 11, -6, OUTI);
    poly(b, [[3, -1], [8, 1 - step], [4, 0]], I('#a8d8a0')); poly(b, [[-4, -1], [-9, 1 - step], [-5, 0]], I('#a8d8a0'));
  } else if (k === 1) {
    lit(b, PLES, 3, m => { oval(b, -2, -4, 8, 4, m); capsule(b, 4, -5, 9, -15, 2, 2, m); oval(b, 11, -16, 3, 2, m); capsule(b, -8, -3, -13, -1, 2, 1, m); });
    poly(b, [[-4, -1], [-8, 2 - step], [-2, 0]], PLES[2]); poly(b, [[2, -1], [6, 2 - step], [4, 0]], PLES[2]);
    put(b, 11, -17, OUTI);
  } else {
    lit(b, PAL.ICHTHY, 3, m => { oval(b, 0, -5, 8, 4, m); capsule(b, 7, -5, 13, -5, 2, 1, m); poly(b, [[-7, -5], [-12, -10], [-11, -5], [-12, 0]], m); poly(b, [[-1, -8], [2, -12], [3, -8]], m); });
    rect(b, 5, -7, 2, 2, 0xffffff); put(b, 6, -7, OUTI);
  }
}));
// the Oggle cage the babies sit in (open: the door swung up)
S.cage = keyed('cage', open => sprite(36, 32, 18, 28, b => {
  for (let i = 0; i < 7; i++) if (!(open && i > 0 && i < 6)) rect(b, -15 + i * 5, -24, 1, 24, GUN[3]);
  rect(b, -16, -26, 33, 3, GUN[2]); rect(b, -16, -26, 33, 1, GUN[4]); rect(b, -16, 0, 33, 2, GUN[1]);
  rect(b, -2, -28, 5, 3, I('#ff3b30')); put(b, -2, -28, 0xffffff);
}, { noOut: true }));

// --------------------------------------------------------------------------------------------------------- the boss
// ROBO-MEGALODON, facing LEFT, origin its middle (nose 99 px ahead of it, tail fin 90 px behind). gills: their glow 0..1 (they shine when it is stuck on the rocks)
const SC = 1.6;
S.megalodon = keyed('meg', (open, gills) => sprite(204, 118, 100, 66, b => {
  const s = SC;
  lit(b, GUN, 8, m => {
    tube(b, bez([[-40 * s, 2 * s], [-8 * s, 6 * s], [22 * s, 2 * s], [40 * s, -1 * s]], 18), 16 * s, 4 * s, m);
    poly(b, [[38 * s, -1 * s], [54 * s, -22 * s], [50 * s, -1 * s], [56 * s, 14 * s], [42 * s, 3 * s]], m);
    poly(b, [[-10 * s, -12 * s], [0, -30 * s], [8 * s, -10 * s]], m);
    poly(b, [[-16 * s, 12 * s], [-30 * s, 28 * s], [-8 * s, 16 * s]], m);
    if (open) { poly(b, [[-36 * s, -10 * s], [-62 * s, -12 * s], [-60 * s, -4 * s], [-40 * s, 2 * s]], m); poly(b, [[-38 * s, 8 * s], [-60 * s, 14 * s], [-58 * s, 20 * s], [-36 * s, 14 * s]], m); }
    else poly(b, [[-36 * s, -10 * s], [-62 * s, -6 * s], [-60 * s, 10 * s], [-36 * s, 14 * s]], m);
  });
  if (open) {
    poly(b, [[-40 * s, 0], [-58 * s, -5 * s], [-56 * s, 14 * s], [-38 * s, 10 * s]], RED[0]);
    poly(b, [[-42 * s, 2 * s], [-52 * s, 0], [-50 * s, 10 * s], [-40 * s, 9 * s]], RED[1]);
    for (let i = 0; i < 6; i++) { const x = -44 * s - i * 2.6 * s; poly(b, [[x - 3, -4 * s - i], [x + 3, -4 * s - i], [x, 2 - i]], 0xffffff); poly(b, [[x - 3, 12 * s + i * 1.2], [x + 3, 12 * s + i * 1.2], [x, 7 * s + i * 1.2]], 0xffffff); }
  } else { line(b, -60 * s, 2 * s, -38 * s, 3 * s, OUTI); for (let i = 0; i < 8; i++) put(b, -57 * s + i * 2.4 * s, 4 * s, 0xffffff); }
  shape(b, -36 * s, 8 * s, 30 * s, 20 * s, (x, y) => (x / (34 * s)) ** 2 + ((y - 14 * s) / (5 * s)) ** 2 <= 1 && y > 10 * s, (x, y) => ramp(GUN.slice(3), 0.6 + (x % 9 === 0 ? 0.3 : 0), x, y));
  for (let i = 0; i < 9; i++) { const p = bez([[-30 * s, -12 * s], [0, -14 * s], [24 * s, -8 * s], [38 * s, -4 * s]], 8)[i]; rect(b, p[0] - 5, p[1], 10, 4, RED[2 + (i % 2)]); rect(b, p[0] - 5, p[1], 10, 1, RED[4]); }
  const g = gills ? [I('#ffb060'), I('#fff0a0')] : [I('#8a2a1a'), I('#c0462a')];
  for (let i = 0; i < 4; i++) { const x = -26 * s + i * 4 * s; for (let y = -6 * s; y < 6 * s; y++) { put(b, x, y, g[0]); put(b, x + 1, y, g[1]); } }
  for (let i = 0; i < 12; i++) put(b, -20 * s + i * 5 * s, 0, OUTI);
  rect(b, -34 * s, -8 * s, 8, 8, OUTI); rect(b, -34 * s + 2, -8 * s + 2, 4, 4, open ? YEL : REDL); put(b, -34 * s + 2, -8 * s + 2, 0xffffff);
  rect(b, 0, -30 * s - 10, 2, 10, GUN[4]); rect(b, -1, -30 * s - 13, 4, 4, I('#ff3b30'));
}, FL));
// its fin and back cutting through the water while it circles (origin: the water line under the fin)
S.megfin = keyed('megfin', warn => sprite(90, 56, 40, 48, b => {
  lit(b, GUN, 4, m => poly(b, bez([[-24, 0], [-14, -14], [0, -34], [10, -38]], 10).concat(bez([[10, -38], [6, -22], [10, -8], [24, 0]], 10)), m));
  for (let i = 0; i < 3; i++) rect(b, -10 + i * 7, -12 + i * 2, 5, 2, RED[3]);
  rect(b, 4, -46, 1, 8, GUN[4]); rect(b, 3, -48, 3, 3, warn ? YEL : I('#ff3b30'));
}, FL));

M11.put = (s, x, y, f) => blitF(s, x, y, f < 0 ? 1 : -1);
M11.ramp = ramp; M11.lit = lit; M11.sprite = sprite; M11.layer = layer; M11.bay = bay; M11.lamp = lamp;
}
