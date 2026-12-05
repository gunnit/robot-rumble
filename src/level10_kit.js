'use strict';
// =====================================================================================================================
// Mission 10 (WINTER TOY WORKS) kit: the palette, the paint helpers and every sprite of the cast. Loaded first of the
// Mission 10 files. It paints with Mission 8's pixel kit (M8.px: integer pixel buffers, lit, outlined, baked once).
// Nothing here is baked at load: every sprite is made when it is first asked for (M10.spr.x()).
//
// Exports (global M10; everything else is private to the block):
//   M10.PAL                       colour ramps (dark -> light, ints)
//   M10.ramp(cols, v, x, y, wd)   a ramp colour at v 0..1, ordered-dithered
//   M10.lit(b, cols, depth, paint, o)   paint a shape with the mark colour, then light it as a rounded form
//   M10.sprite(w, h, ox, oy, paint, o)  a baked sprite; o.flash: a white copy for the hit flash, o.noOut: no outline
//   M10.layer(w, h, paint)        a baked picture with its origin top left (scenery)
//   M10.spr                       the cast: every toy robot is painted facing LEFT with its origin between its feet
//   M10.put(s, x, y, f)           draw a cast sprite facing f (-1 = left, as painted; 1 = right)
//   M10.pxLine(x0, y0, x1, y1, w, col)  a per-frame pixel line (white while FLASH)
// No Math.random anywhere: noise tables, hsh and G.t only, so the seeded runs of other missions never move.
// =====================================================================================================================
var M10 = {};
{
const Math = globalThis.Math;
const { NONE, buf, put, rect, shape, oval, poly, line, capsule, tube, bez, outline, form, mk, blit, blitF } = M8.px;
const I = M8.I, P = M8.P, nz = M8.nz, mixI = M8.mixI, memo = M8.memo, OUTI = M8.OUTI;
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
function ramp(cols, v, x, y, wd = 1) {
  const f = clamp(v, 0, 1) * (cols.length - 1), i = Math.floor(f), k = (f - i - (0.5 - wd / 2)) / wd;
  return cols[Math.min(cols.length - 1, i + (k > bay(x | 0, y | 0) ? 1 : 0))];
}
const MK = 0x010203;                                    // the mark colour form() turns into a lit ramp
function lit(b, cols, depth, paint, o) { paint(MK); form(b, MK, cols, Object.assign({ depth }, o || {})); }
function sprite(w, h, ox, oy, paint, o = {}) { const b = buf(w, h, ox, oy); paint(b); if (!o.noOut) outline(b); return mk(b, !!o.flash); }
const layer = (w, h, paint) => { const b = buf(w, h, 0, 0); paint(b); const c = M8.px.bake(b); return { img: c, white: null, w, h, ox: 0, oy: 0 }; };
const FL = { flash: true };

const PAL = M10.PAL = {
  SKY: P('#10143a', '#1a2054', '#2a2c6c', '#473a80', '#74488a', '#a85c88', '#dc8480', '#f8b88a'),
  NIGHT: P('#0a0e28', '#10163a', '#18204e', '#222c64', '#2e3a78'),
  SNOW: P('#5a70a8', '#8098cc', '#a8bee4', '#cfe0f6', '#eef6ff', '#ffffff'),
  MTN: P('#232a5c', '#2e3872', '#3d4a8a', '#5262a4'),
  PINE: P('#0c2430', '#12363a', '#1a4c44', '#266650', '#38845c'),
  WOOD: P('#2e1a14', '#48281a', '#683c22', '#8c562e', '#b47a40', '#d8a45c'),
  RED: P('#4c101c', '#801a26', '#b82a34', '#e24a40', '#f8846a', '#ffc2a4'),
  TEAL: P('#0a2e3a', '#124c58', '#1c747c', '#30a09c', '#66ccba', '#b8f0dc'),
  GOLD: P('#5a3c0c', '#8c6012', '#c08c1c', '#e8b830', '#ffe066', '#fff6c0'),
  BLUE: P('#101c50', '#1a2e7c', '#2a48a8', '#4470d0', '#78a4ec', '#c0dcff'),
  PURP: P('#1e1040', '#341a62', '#4e2a8a', '#6e42b0', '#9668d4', '#c8a4f4'),
  TIN: P('#3a4058', '#5a6480', '#8490a8', '#b0bccc', '#dce4ee', '#ffffff'),
  CREAM: P('#8a6a50', '#c09a70', '#e4c898', '#f8e4bc', '#fff6de'),
  FUR: P('#3c2212', '#5c3418', '#804c22', '#a86a32', '#cc9050', '#e8bc80'),
  ROCK: P('#2a2e48', '#3c4264', '#565e84', '#7882a4', '#a0aac4'),
  WARM: '#ffcf5a', WARML: '#fff0b0'
};
const SN = PAL.SNOW, SNB = [SN[1], SN[2], SN[3], SN[4], SN[5]];
const YEL = I('#ffe063'), CYAN = I('#6fe8ff');

// ------------------------------------------------------------------------------------------------------- small parts
function key(b, x, y) {                                 // the wind-up key on every toy robot's back
  rect(b, x, y, 4, 2, PAL.GOLD[3]); rect(b, x + 3, y - 3, 2, 8, PAL.GOLD[3]); rect(b, x + 5, y - 4, 3, 2, PAL.GOLD[4]); rect(b, x + 5, y + 4, 3, 2, PAL.GOLD[2]);
  rect(b, x + 7, y - 3, 1, 2, PAL.GOLD[4]); rect(b, x + 7, y + 3, 1, 2, PAL.GOLD[2]); put(b, x + 3, y - 3, PAL.GOLD[5]);
}
function eyes(b, x, y, warn) {                          // two lamp eyes; yellow = about to attack
  const c = warn ? YEL : CYAN, d = warn ? I('#a86a00') : I('#0e4c6c');
  for (const ex of [x, x + 5]) { rect(b, ex, y, 3, 3, c); put(b, ex, y + 1, d); put(b, ex + 2, y, 0xffffff); }
  if (warn) { line(b, x - 1, y - 3, x + 2, y - 2, OUTI); line(b, x + 4, y - 2, x + 7, y - 3, OUTI); }
}
function ball(b, x, y, r) { lit(b, SNB, Math.max(2, r * 0.7), m => oval(b, x, y, r, r, m)); }

const S = M10.spr = {};
const cache = {};
const keyed = (name, f) => (...a) => { const k = name + ':' + a.join(','); return cache[k] || (cache[k] = f(...a)); };

// ------------------------------------------------------------------------------------------------------ the toy robots
// TICK-TOCK: the wind-up trooper (red tin, cream head). step 0/1 = its two walking frames; ski = on skis with a scarf
S.tick = keyed('tick', (warn, step, ski) => sprite(48, 46, 24, 40, b => {
  if (ski) { rect(b, -14, -1, 30, 1, PAL.BLUE[4]); rect(b, -14, 0, 30, 1, PAL.BLUE[1]); put(b, -15, -2, PAL.BLUE[4]); put(b, -14, -2, PAL.BLUE[4]); }
  const up = ski ? 1 : 0;
  rect(b, -6 - (step ? 1 : 0), -3 - up, 5, 3, PAL.RED[1]); rect(b, 1 + (step ? 1 : 0), -3 - up - (step ? 1 : 0), 5, 3, PAL.RED[1]);
  rect(b, -5, -5 - up, 3, 2, PAL.TIN[2]); rect(b, 2, -5 - up, 3, 2, PAL.TIN[2]);
  lit(b, PAL.RED, 3, m => { rect(b, -7, -17 - up, 14, 12, m); rect(b, -6, -18 - up, 12, 1, m); });
  rect(b, -5, -15 - up, 7, 7, PAL.CREAM[3]); rect(b, -5, -15 - up, 7, 1, PAL.CREAM[4]);
  rect(b, -4, -13 - up, 2, 2, PAL.GOLD[3]); rect(b, -1, -13 - up, 2, 2, PAL.TEAL[3]); rect(b, -4, -10 - up, 5, 1, PAL.RED[2]);
  lit(b, PAL.CREAM, 2, m => { rect(b, -7, -27 - up, 13, 9, m); });
  eyes(b, -6, -25 - up, warn); rect(b, -5, -20 - up, 7, 1, PAL.RED[1]); for (let i = 0; i < 4; i++) put(b, -5 + i * 2, -20 - up, PAL.CREAM[4]);
  rect(b, -1, -30 - up, 1, 3, PAL.TIN[3]); rect(b, -2, -32 - up, 3, 3, warn ? YEL : PAL.RED[3]); put(b, -1, -32 - up, 0xffffff);
  if (warn && !ski) { rect(b, -15, -17, 9, 3, PAL.TIN[3]); rect(b, -18, -19, 4, 3, PAL.TIN[4]); rect(b, -18, -15, 4, 3, PAL.TIN[2]); }      // the claw, reaching
  else { rect(b, -11, -14 - up, 5, 3, PAL.TIN[3]); rect(b, -13, -15 - up, 3, 2, PAL.TIN[4]); rect(b, -13, -12 - up, 3, 2, PAL.TIN[2]); }
  if (ski) { rect(b, -6, -19, 12, 2, PAL.TEAL[3]); rect(b, 6, -19, 7, 2, PAL.TEAL[4]); rect(b, 11, -18, 3, 2, PAL.TEAL[3]); }
  key(b, 7, -12 - up);
}, FL));
// FLURRY: the snowball thrower. pose 0 = ball at its hip, 1 = warning (ball raised, yellow eyes), 2 = just thrown
S.flurry = keyed('flurry', pose => sprite(48, 52, 24, 46, b => {
  const warn = pose === 1;
  rect(b, -6, -3, 5, 3, PAL.TEAL[1]); rect(b, 2, -3, 5, 3, PAL.TEAL[1]);
  lit(b, PAL.TEAL, 5, m => oval(b, 0, -11, 9, 9, m));
  rect(b, -6, -9, 12, 2, PAL.CREAM[3]); for (let i = 0; i < 6; i++) put(b, -6 + i * 2, -9, PAL.RED[3]);
  rect(b, -9, -8, 3, 6, PAL.RED[3]); rect(b, -9, -8, 1, 6, PAL.RED[4]);
  lit(b, PAL.TIN, 3, m => oval(b, -1, -22, 7, 6, m));
  eyes(b, -6, -24, warn);
  lit(b, PAL.RED, 2, m => { oval(b, -1, -28, 7, 4, m); rect(b, -8, -27, 14, 2, m); });
  rect(b, -8, -26, 14, 2, PAL.CREAM[4]); for (let i = 0; i < 7; i++) put(b, -8 + i * 2, -25, PAL.CREAM[2]);
  oval(b, 3, -33, 2.4, 2.4, SN[5]); put(b, 4, -32, SN[2]);
  rect(b, 5, -24, 3, 5, PAL.RED[2]);
  if (pose === 1) { capsule(b, -7, -15, -12, -28, 2, 2, PAL.TIN[3]); ball(b, -13, -33, 5); }
  else if (pose === 2) capsule(b, -7, -15, -17, -18, 2, 2, PAL.TIN[3]);
  else { capsule(b, -7, -14, -13, -11, 2, 2, PAL.TIN[3]); ball(b, -16, -12, 4); }
  key(b, 9, -12);
}, FL));
// TIN DRUMMER: the toy soldier. pose 0/1 = marching, 2 = the drum roll (warning), 3 = charging, 4 = thrown by the King
S.drummer = keyed('drummer', pose => sprite(48, 56, 24, 48, b => {
  const warn = pose === 2 || pose === 3, st = pose === 1 ? 1 : 0;
  rect(b, -4, -8, 3, 8 - st, PAL.TIN[4]); rect(b, 1, -8, 3, 7 + st, PAL.TIN[4]); rect(b, -5, -2 - st, 4, 2, OUTI); rect(b, 1, -3 + st, 4, 2, OUTI);
  lit(b, PAL.RED, 2, m => rect(b, -5, -20, 10, 12, m));
  line(b, -5, -20, 4, -9, PAL.CREAM[4]); line(b, 4, -20, -5, -9, PAL.CREAM[4]); rect(b, -1, -15, 2, 2, PAL.GOLD[4]);
  rect(b, -5, -10, 10, 2, PAL.GOLD[3]);
  lit(b, PAL.CREAM, 2, m => rect(b, -4, -26, 8, 6, m));
  eyes(b, -4, -25, warn); rect(b, -3, -21, 4, 1, PAL.RED[2]);
  lit(b, PAL.BLUE, 2, m => rect(b, -5, -37, 10, 11, m)); rect(b, -6, -27, 12, 2, OUTI); rect(b, -5, -29, 10, 1, PAL.GOLD[3]);
  rect(b, -2, -34, 3, 3, PAL.GOLD[4]); rect(b, -1, -41, 2, 4, PAL.RED[3]); put(b, -1, -41, PAL.RED[5]);
  if (pose === 4) { capsule(b, -5, -18, -11, -24, 1.5, 1.5, PAL.RED[3]); capsule(b, 5, -18, 11, -24, 1.5, 1.5, PAL.RED[3]); }
  else {
    lit(b, PAL.BLUE, 3, m => rect(b, -14, -17, 9, 9, m)); rect(b, -14, -17, 9, 2, PAL.GOLD[4]); rect(b, -14, -10, 9, 2, PAL.GOLD[2]);
    for (let i = 0; i < 4; i++) line(b, -13 + i * 2, -15, -12 + i * 2, -11, PAL.CREAM[4]);
    const sy = pose === 2 ? -25 : pose === 3 ? -22 : -19 - st;
    line(b, -6, -18, -12, sy, PAL.WOOD[5]); line(b, -8, -20, -15, sy + (pose === 2 ? 2 : 0), PAL.WOOD[5]);
  }
  key(b, 5, -14);
}, FL));
// WHIRLY: the spinning top. fr 0/1 = its stripes turning
S.whirly = keyed('whirly', (warn, fr) => sprite(44, 40, 22, 36, b => {
  const cols = [PAL.TEAL[3], PAL.GOLD[4], PAL.RED[3], PAL.CREAM[4], PAL.BLUE[3]];
  shape(b, -12, -22, 12, 0, (x, y) => { const k = (y + 22) / 22; return Math.abs(x) <= (k < 0.45 ? 4 + k * 18 : 12 * (1 - k) / 0.55 + 0.8); },
    (x, y) => { const c = cols[(Math.floor((y + 22) / 4.4) + (fr && Math.abs(x) < 5 ? 1 : 0)) % 5]; return x < -4 ? mixI(c, 0xffffff, 0.25) : x > 4 ? mixI(c, 0x101030, 0.3) : c; });
  rect(b, -1, -29, 2, 7, PAL.TIN[3]); oval(b, 0, -30, 2.5, 2.5, PAL.RED[3]); put(b, -1, -31, 0xffffff);
  rect(b, -4, -16, 8, 5, 0xf6fbff); rect(b, -2 + (fr ? 1 : 0), -15, 4, 3, warn ? YEL : CYAN); rect(b, -1 + (fr ? 1 : 0), -14, 2, 2, OUTI);
  if (fr) { line(b, -15, -12, -18, -12, 0xffffff); line(b, 15, -8, 19, -8, 0xffffff); line(b, 14, -18, 17, -18, 0xffffff); }
  else { line(b, -15, -8, -18, -8, 0xffffff); line(b, 15, -12, 19, -12, 0xffffff); line(b, -14, -18, -17, -18, 0xffffff); }
}, FL));
// BOBBLE: the toy blimp, the one robot that comes from above. Painted nose LEFT, its origin under the parcel on its hook
// (the blimp floats: e.y is that point). pose 0 = a parcel on the hook, 1 = warning (yellow eyes, the hook let down),
// 2 = the hook empty; fr 0/1 = its propeller turning
S.bobble = keyed('bobble', (pose, fr) => sprite(56, 48, 28, 44, b => {
  const warn = pose === 1, low = warn ? 2 : 0;
  // the fins and the propeller at its tail
  poly(b, [[13, -33], [21, -40], [21, -31]], PAL.TEAL[3]); poly(b, [[13, -29], [21, -22], [21, -31]], PAL.TEAL[2]);
  rect(b, 20, -32, 3, 2, PAL.TIN[2]);
  if (fr) rect(b, 23, -37, 2, 12, PAL.TIN[4]); else { rect(b, 23, -33, 2, 4, PAL.TIN[3]); put(b, 23, -33, PAL.TIN[5]); }
  // the envelope: red and cream stripes, lit from above
  shape(b, -18, -39, 18, -23, (x, y) => (x / 18.4) ** 2 + ((y + 31) / 8.2) ** 2 <= 1,
    (x, y) => { const c = Math.floor((x + 21) / 6) % 2 ? PAL.CREAM[3] : PAL.RED[3]; return y < -34 ? mixI(c, 0xffffff, 0.3) : y > -28 ? mixI(c, 0x101030, 0.32) : c; });
  for (let x = -12; x <= 10; x += 2) put(b, x, -36, 0xffffff);
  oval(b, -19, -31, 2.6, 2.6, SN[5]); put(b, -19, -30, SN[2]); put(b, -20, -32, 0xffffff);              // the bobble on its nose
  // the tin gondola with its two lamps, the wind-up key behind it
  rect(b, -4, -23, 1, 2, PAL.TIN[1]); rect(b, 3, -23, 1, 2, PAL.TIN[1]);
  lit(b, PAL.TIN, 2, m => rect(b, -7, -21, 14, 7, m));
  rect(b, -7, -15, 14, 1, PAL.GOLD[3]);
  eyes(b, -6, -19, warn);
  key(b, 7, -19);
  // the hook, and the parcel on it
  rect(b, 0, -14, 1, pose === 2 ? 3 : 4 + low, PAL.TIN[4]);
  if (pose === 2) { put(b, -1, -11, PAL.TIN[4]); put(b, -1, -12, PAL.TIN[3]); }
  else {
    const y = -9 + low;
    lit(b, PAL.PURP.slice(1), 2, m => rect(b, -5, y, 10, 9 - low, m));
    rect(b, -1, y, 2, 9 - low, 0xfff3d6); rect(b, -5, y + 3, 10, 1, 0xfff3d6); rect(b, -2, y - 1, 4, 1, 0xfff3d6);
  }
}, FL));
// the parcel a Bobble lets go (origin: its middle, on its lower edge). k = its wrapping
S.bobParcel = keyed('bobParcel', k => sprite(16, 16, 8, 13, b => {
  const col = [PAL.PURP, PAL.TEAL, PAL.BLUE][k % 3];
  lit(b, col.slice(1), 2, m => rect(b, -5, -9, 10, 9, m));
  rect(b, -1, -9, 2, 9, 0xfff3d6); rect(b, -5, -6, 10, 1, 0xfff3d6); oval(b, -2, -10, 2, 1.4, 0xfff3d6); oval(b, 2, -10, 2, 1.4, 0xfff3d6);
}));
// the snowman that sits on the sled run (shoot it, or bump through it)
S.snowman = memo(() => sprite(36, 46, 18, 42, b => {
  ball(b, 0, -9, 11); ball(b, 0, -24, 8); ball(b, 0, -35, 6);
  rect(b, -3, -37, 2, 2, OUTI); rect(b, 2, -37, 2, 2, OUTI); rect(b, -6, -34, 6, 2, I('#ff8a2a')); rect(b, -6, -30, 13, 3, PAL.RED[3]); rect(b, 4, -28, 3, 7, PAL.RED[2]);
  rect(b, -5, -43, 11, 2, OUTI); rect(b, -3, -49, 7, 7, PAL.NIGHT[1]); rect(b, -3, -44, 7, 1, PAL.RED[3]);
  line(b, -10, -24, -16, -30, PAL.WOOD[2]); line(b, 10, -24, 16, -31, PAL.WOOD[2]);
  for (const y of [-26, -21, -10]) put(b, 0, y, OUTI);
}, FL));
S.snowball = memo(() => sprite(12, 12, 6, 6, b => ball(b, 0, 0, 4.5)));

// ------------------------------------------------------------------------------------------------------- the rescues
// a pet in a wrapped present: kind 0 puppy, 1 kitten, 2 bunny. open = the lid off and nobody home
const FURS = [PAL.FUR, PAL.TIN, PAL.CREAM], WRAP = [PAL.RED, PAL.BLUE, PAL.PURP];
function petHead(b, kind, x, y) {
  const fur = FURS[kind];
  lit(b, fur, 3, m => { oval(b, x, y, 6, 6, m); if (kind === 2) { rect(b, x - 5, y - 13, 3, 10, m); rect(b, x + 2, y - 13, 3, 10, m); } else if (kind === 1) { poly(b, [[x - 6, y - 3], [x - 5, y - 9], [x - 1, y - 5]], m); poly(b, [[x + 6, y - 3], [x + 5, y - 9], [x + 1, y - 5]], m); } else { oval(b, x - 6, y + 1, 2.5, 4.5, m); oval(b, x + 6, y + 1, 2.5, 4.5, m); } });
  rect(b, x - 3, y - 2, 2, 2, OUTI); rect(b, x + 2, y - 2, 2, 2, OUTI); put(b, x - 3, y - 2, 0xffffff); put(b, x + 2, y - 2, 0xffffff); rect(b, x - 1, y + 1, 2, 2, I('#f08aa6'));
}
S.gift = keyed('gift', (kind, open) => sprite(40, 48, 20, 44, b => {
  const col = WRAP[kind % 3];
  lit(b, col, 3, m => rect(b, -10, -15, 20, 15, m));
  rect(b, -2, -15, 4, 15, PAL.GOLD[4]); rect(b, -2, -15, 1, 15, PAL.GOLD[5]); rect(b, -10, -9, 20, 3, PAL.GOLD[3]);
  if (!open) petHead(b, kind % 3, 0, -21);
  lit(b, col, 2, m => poly(b, [[-13, -18], [-9, -30], [-7, -29], [-10, -15]], m));
  rect(b, -10, -16, 20, 2, mixI(col[4], 0xffffff, 0.3));
  if (!open) { oval(b, -3, -17, 3, 2, PAL.GOLD[4]); oval(b, 3, -17, 3, 2, PAL.GOLD[4]); }
}));
// the pet out of its box, running (fr 0/1); painted facing LEFT
S.pet = keyed('pet', (kind, fr) => sprite(32, 30, 16, 26, b => {
  const fur = FURS[kind % 3];
  lit(b, fur, 3, m => { oval(b, 2, -7, 7, 4.5, m); rect(b, -3 + (fr ? -2 : 1), -4, 2, 4, m); rect(b, 5 + (fr ? 2 : -1), -4, 2, 4, m); if (kind % 3 === 2) oval(b, 9, -8, 2.5, 2.5, m); else capsule(b, 8, -8, 12, fr ? -14 : -12, 1.5, 1, m); });
  petHead(b, kind % 3, -6, -11);
}));

// ---------------------------------------------------------------------------------------------------------- the rides
// the sled (origin: the middle of its runners)
S.sled = memo(() => sprite(56, 24, 28, 18, b => {
  line(b, -17, 0, 14, 0, PAL.GOLD[4]); line(b, -17, -1, 14, -1, PAL.GOLD[3]); tube(b, bez([[14, -1], [20, -1], [21, -8]], 6), 1, 1, PAL.GOLD[4]);
  for (const x of [-12, 0, 10]) rect(b, x, -5, 2, 5, PAL.GOLD[2]);
  lit(b, PAL.RED, 2, m => { rect(b, -18, -8, 34, 4, m); });
  rect(b, -18, -8, 34, 1, PAL.RED[5]); for (const x of [-10, -1, 8]) rect(b, x, -7, 1, 3, PAL.RED[1]);
  line(b, 16, -7, 21, -9, PAL.WOOD[4]);
}));
// the toy train: the engine faces RIGHT (origin: on the rail under its middle), the wagon behind it
S.loco = memo(() => sprite(72, 62, 31, 55, b => {
  lit(b, PAL.TEAL, 6, m => { rect(b, -8, -26, 30, 16, m); oval(b, 22, -18, 5, 8, m); });
  rect(b, -8, -26, 30, 2, PAL.TEAL[5]); for (const x of [-2, 8, 18]) rect(b, x, -26, 2, 16, PAL.GOLD[3]);
  lit(b, PAL.RED, 3, m => rect(b, -24, -36, 18, 26, m)); rect(b, -26, -39, 22, 4, PAL.GOLD[3]); rect(b, -26, -39, 22, 1, PAL.GOLD[5]);
  rect(b, -21, -33, 12, 12, NONE);                                                           // the cab's window: the driver shows through
  lit(b, PAL.GOLD, 2, m => { rect(b, 11, -36, 6, 10, m); rect(b, 9, -39, 10, 4, m); }); oval(b, 2, -29, 3, 3, PAL.GOLD[4]);
  rect(b, -26, -10, 54, 4, PAL.RED[1]); rect(b, -26, -10, 54, 1, PAL.RED[3]);
  poly(b, [[26, -10], [34, -2], [26, -2]], PAL.GOLD[3]); rect(b, 25, -20, 3, 4, I('#fff0b0'));
  rect(b, 26, -16, 8, 4, PAL.TIN[1]); rect(b, 26, -16, 8, 1, PAL.TIN[3]); rect(b, 33, -17, 2, 6, PAL.TIN[2]);       // the cork cannon
  for (const x of [-17, -2, 15]) { lit(b, PAL.RED, 3, m => oval(b, x, -6, 6, 6, m)); oval(b, x, -6, 2, 2, PAL.GOLD[4]); }
  line(b, -17, -6, 15, -6, PAL.TIN[4]); rect(b, -18, -7, 34, 1, PAL.TIN[5]);
}));
S.wagon = memo(() => sprite(50, 30, 22, 24, b => {
  lit(b, PAL.BLUE, 3, m => rect(b, -18, -18, 36, 12, m)); rect(b, -19, -19, 38, 2, PAL.GOLD[4]);
  for (let i = 0; i < 5; i++) rect(b, -15 + i * 8, -15, 2, 8, PAL.BLUE[1]);
  for (const x of [-11, 11]) { lit(b, PAL.RED, 3, m => oval(b, x, -6, 6, 6, m)); oval(b, x, -6, 2, 2, PAL.GOLD[4]); }
  rect(b, 18, -9, 6, 2, PAL.TIN[3]);
}));
// the paper plane, nose to the RIGHT (origin: under the rider, at the fold)
S.plane = memo(() => sprite(52, 26, 22, 14, b => {
  poly(b, [[-20, -8], [26, 1], [-14, 8]], SN[3]);
  poly(b, [[-20, -8], [26, 1], [-8, 1]], 0xffffff);
  poly(b, [[-8, 1], [26, 1], [-14, 8]], SN[2]);
  line(b, -8, 1, 24, 1, SN[1]); for (let i = 0; i < 5; i++) put(b, -15 + i * 4, -5 + i, PAL.BLUE[4]);
}));
S.cork = memo(() => sprite(10, 8, 5, 4, b => { rect(b, -3, -2, 6, 4, PAL.WOOD[4]); rect(b, -3, -2, 6, 1, PAL.WOOD[5]); rect(b, 2, -2, 1, 4, PAL.WOOD[2]); }));
S.balloon = keyed('balloon', k => sprite(16, 30, 8, 26, b => {
  const col = [PAL.RED, PAL.GOLD, PAL.TEAL][k % 3];
  for (let i = 0; i < 8; i++) put(b, i % 4 < 2 ? 0 : -1, -8 + i, 0xdce4ee);
  lit(b, col.slice(1), 4, m => oval(b, 0, -17, 6, 7, m)); put(b, -2, -20, 0xffffff); put(b, -3, -19, 0xffffff); rect(b, -1, -10, 2, 2, col[2]);
}));
S.star = memo(() => sprite(14, 14, 7, 7, b => {
  shape(b, -6, -6, 6, 6, (x, y) => { const a = Math.atan2(y, x), d = Math.hypot(x, y); return d <= 2.6 + 3.2 * Math.pow(Math.abs(Math.cos(a * 2.5 + Math.PI / 4 * 2.5)), 1.6); }, (x, y) => x + y < -1 ? PAL.GOLD[5] : PAL.GOLD[4]);
}));

// ------------------------------------------------------------------------------------------------- the sled run's things
S.rock = memo(() => sprite(34, 24, 17, 20, b => {
  lit(b, PAL.ROCK, 5, m => poly(b, [[-13, 0], [-10, -9], [-3, -14], [6, -12], [12, -5], [13, 0]], m));
  shape(b, -12, -16, 12, -6, (x, y) => y < -8 - 3 * nz(x >> 1, 9) && y > -15 + Math.abs(x) * 0.35, (x, y) => SN[x < 0 ? 5 : 3]);
}));
// the low log gate: two posts and a log at head height (origin: on the ground under the log's middle)
S.gate = memo(() => sprite(72, 70, 36, 64, b => {
  rect(b, -24, -44, 5, 44, PAL.WOOD[2]); rect(b, -24, -44, 2, 44, PAL.WOOD[4]); rect(b, 19, -44, 5, 44, PAL.WOOD[1]);
  lit(b, PAL.WOOD, 4, m => capsule(b, -30, -35, 30, -35, 5, 5, m));
  shape(b, -31, -45, 31, -36, (x, y) => y < -38 && y > -43 + 2 * nz(x >> 2, 4), (x, y) => SN[4 + (nz(x, y) > 0.5 ? 1 : 0)]);
  for (const x of [-30, 30]) { oval(b, x, -35, 2, 4, PAL.WOOD[4]); oval(b, x, -35, 1, 2, PAL.WOOD[2]); }
}));
S.board = memo(() => sprite(40, 40, 20, 36, b => {                            // a yellow sign on a post (the word is written over it)
  rect(b, -1, -22, 2, 22, PAL.WOOD[2]); rect(b, -16, -34, 32, 13, PAL.GOLD[4]); rect(b, -16, -34, 32, 1, PAL.GOLD[5]); rect(b, -16, -22, 32, 1, PAL.GOLD[2]);
}));
S.rampUp = memo(() => sprite(56, 32, 4, 28, b => {                              // the wooden jump (origin: its low end)
  shape(b, 0, -24, 46, 4, (x, y) => { const u = x / 46; return u >= 0 && u <= 1 && y >= -22 * u * u - 1 && y <= 2; }, (x, y) => { const u = x / 46, top = -22 * u * u; return y - top < 3 ? SN[y - top < 1 ? 5 : 4] : ramp(PAL.WOOD, 0.6 - (Math.floor(x) % 9 < 1 ? 0.3 : 0) - (y - top) / 60, x, y, 0.4); });
  rect(b, 44, -22, 2, 24, PAL.WOOD[1]);
}));
S.flag = keyed('flag', k => sprite(20, 28, 2, 24, b => {
  const c = k ? PAL.BLUE : PAL.RED;
  for (let j = 0; j < 22; j++) { put(b, 0, -j, j % 6 < 3 ? PAL.RED[3] : 0xffffff); put(b, 1, -j, j % 6 < 3 ? PAL.RED[2] : SN[3]); }
  poly(b, [[2, -22], [14, -18], [2, -14]], c[3]); poly(b, [[2, -22], [14, -18], [2, -19]], c[4]);
}));

// ---------------------------------------------------------------------------------------------------------- the King
// THE JACK-IN-THE-BOX KING is painted in parts. The box (origin: the middle of its base) faces LEFT: the crank is on
// its left side. All parts have a white copy: the draw goes through paintGlint (a big robot glints, it never flashes).
S.kingBox = memo(() => sprite(96, 70, 48, 64, b => {
  lit(b, PAL.PURP, 6, m => rect(b, -38, -58, 76, 58, m), { amb: 0.52 });
  for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) {
    const cx = -28 + i * 14, cy = -47 + j * 13, c = (i + j) % 2 ? PAL.GOLD[3] : PAL.RED[3];
    shape(b, cx - 6, cy - 6, cx + 6, cy + 6, (x, y) => Math.abs(x - cx) / 6 + Math.abs(y - cy) / 6 <= 1, (x, y) => (x - cx) + (y - cy) < -1 ? mixI(c, 0xffffff, 0.3) : c);
  }
  for (const [x, y, w, h] of [[-38, -58, 76, 4], [-38, -4, 76, 4], [-38, -58, 4, 58], [34, -58, 4, 58]]) rect(b, x, y, w, h, PAL.GOLD[3]);
  rect(b, -38, -58, 76, 1, PAL.GOLD[5]); rect(b, -38, -58, 1, 58, PAL.GOLD[5]); rect(b, -38, -1, 76, 1, PAL.GOLD[1]);
  for (const [x, y] of [[-36, -56], [35, -56], [-36, -3], [35, -3]]) rect(b, x, y, 2, 2, PAL.GOLD[5]);
  lit(b, PAL.GOLD, 3, m => oval(b, 0, -29, 9, 9, m)); oval(b, 0, -29, 6, 6, PAL.PURP[1]);
  rect(b, -1, -32, 3, 3, PAL.GOLD[4]); rect(b, 0, -29, 1, 4, PAL.GOLD[4]);
  rect(b, -44, -30, 7, 5, PAL.TIN[2]); rect(b, -44, -30, 7, 1, PAL.TIN[4]);                    // the crank's bearing
}, FL));
S.kingLid = keyed('kingLid', open => sprite(100, 50, 50, 40, b => {
  if (open) lit(b, PAL.PURP, 3, m => poly(b, [[30, 0], [62, -28], [68, -22], [38, 4]], m));
  else { lit(b, PAL.PURP, 3, m => rect(b, -40, -7, 80, 8, m)); rect(b, -40, -7, 80, 2, PAL.GOLD[4]); rect(b, -40, -1, 80, 2, PAL.GOLD[2]); }
}, FL));
// the crank: 8 positions of its handle round the bearing (origin: the bearing); k % 8
S.crank = keyed('crank', (k, hot) => sprite(44, 44, 22, 22, b => {
  const a = k / 8 * Math.PI * 2, kx = Math.round(-6 + Math.cos(a) * 3), ky = Math.round(Math.sin(a) * 13);
  line(b, 0, 0, -6, 0, PAL.TIN[3], 3); line(b, -6, 0, kx - 1, ky, PAL.TIN[4], 3);
  lit(b, hot ? PAL.GOLD : PAL.RED, 4, m => oval(b, kx - 3, ky, 5.5, 5.5, m)); put(b, kx - 5, ky - 3, 0xffffff); put(b, kx - 4, ky - 3, 0xffffff);
}, FL));
// his top half (origin: the neck, where the spring ends). mood: 'idle' | 'warn' (yellow eyes) | 'toss' (arm up with a
// soldier's worth of room) | 'dizzy' | 'laugh' | 'sad' (beaten) | 'back' (turned round: the big key)
S.kingTop = keyed('kingTop', mood => sprite(150, 110, 75, 80, b => {
  const back = mood === 'back', dizzy = mood === 'dizzy', warn = mood === 'warn' || mood === 'toss', sad = mood === 'sad';
  const Y = 104;                                          // the proposal's painting had the neck at y -104
  // ruff collar
  rect(b, -24, -110 + Y, 46, 5, PAL.RED[2]); for (let i = 0; i < 6; i++) { const x = -26 + i * 8; poly(b, [[x, -106 + Y], [x + 9, -106 + Y], [x + 4.5, -93 + Y]], i % 2 ? PAL.CREAM[4] : PAL.GOLD[4]); }
  // arms
  if (mood === 'toss') { tube(b, bez([[-18, -104 + Y], [-36, -120 + Y], [-40, -140 + Y]], 8), 4, 3.5, PAL.RED[2]); lit(b, PAL.TIN.slice(2), 4, m => oval(b, -41, -146 + Y, 7, 7, m)); }
  else if (dizzy || sad) { tube(b, bez([[-18, -104 + Y], [-34, -96 + Y], [-36, -80 + Y]], 8), 4, 3.5, PAL.RED[2]); lit(b, PAL.TIN.slice(2), 4, m => oval(b, -36, -75 + Y, 6.5, 6.5, m)); }
  else { tube(b, bez([[-18, -104 + Y], [-40, -100 + Y], [-50, -84 + Y]], 8), 4, 3.5, PAL.RED[2]); tube(b, bez([[-18, -105 + Y], [-40, -101 + Y], [-50, -85 + Y]], 8), 2, 2, PAL.RED[4]); lit(b, PAL.TIN.slice(2), 4, m => { oval(b, -52, -79 + Y, 7, 7, m); rect(b, -60, -80 + Y, 5, 4, m); }); }
  if (dizzy || sad) { tube(b, bez([[16, -104 + Y], [30, -96 + Y], [32, -80 + Y]], 8), 4, 3.5, PAL.RED[1]); lit(b, PAL.TIN.slice(2), 4, m => oval(b, 32, -75 + Y, 6.5, 6.5, m)); }
  else { tube(b, bez([[16, -104 + Y], [34, -112 + Y], [38, -132 + Y]], 8), 4, 3.5, PAL.RED[1]); lit(b, PAL.TIN.slice(2), 4, m => oval(b, 39, -137 + Y, 6.5, 6.5, m)); }
  // head
  lit(b, PAL.TIN.slice(1), 9, m => oval(b, -2, -128 + Y, 24, 22, m), { amb: 0.62 });
  if (back) {
    // the back of his head: a seam, and the big wind-up key
    line(b, -2, -148 + Y, -2, -108 + Y, PAL.TIN[2]); for (const y of [-140, -128, -116]) rect(b, -4, y + Y, 5, 2, PAL.TIN[1]);
    rect(b, -5, -131 + Y, 7, 7, PAL.GOLD[2]);
    lit(b, PAL.GOLD.slice(1), 3, m => { rect(b, -4, -130 + Y, 5, 5, m); oval(b, -14, -128 + Y, 8, 8, m); oval(b, 10, -128 + Y, 8, 8, m); });
    oval(b, -14, -128 + Y, 3.5, 3.5, PAL.TIN[1]); oval(b, 10, -128 + Y, 3.5, 3.5, PAL.TIN[1]);
  } else {
    oval(b, -17, -121 + Y, 4.5, 3.5, I('#ff9aa8')); oval(b, 10, -121 + Y, 4.5, 3.5, I('#ff9aa8'));
    if (sad) shape(b, -18, -120 + Y, 8, -110 + Y, (x, y) => { const u = (x + 5) / 12; return Math.abs(y - (-113 + Y) - u * u * 4) < 1.6; }, I('#3a0c18'));
    else if (dizzy) { oval(b, -6, -116 + Y, 6, 5, I('#3a0c18')); oval(b, -6, -114 + Y, 3, 2, I('#e0607a')); }
    else { shape(b, -22, -122 + Y, 14, -108 + Y, (x, y) => { const u = (x + 4) / 16; return y > -122 + Y + u * u * 5 && ((x + 4) / 17) ** 2 + ((y + 122 - Y) / 12) ** 2 <= 1; }, I('#3a0c18')); for (let i = 0; i < 6; i++) rect(b, -16 + i * 5, -121 + Y, 4, 4, 0xffffff); }
    lit(b, PAL.RED, 4, m => oval(b, -6, -127 + Y, 5, 5, m)); put(b, -8, -130 + Y, 0xffffff);
    for (const ex of [-17, 5]) {
      if (dizzy) { for (let i = 0; i < 14; i++) { const a = i * 0.9, r = 1 + i * 0.4; put(b, ex + Math.cos(a) * r, -137 + Y + Math.sin(a) * r, OUTI); } }
      else if (sad) { line(b, ex - 4, -137 + Y, ex + 4, -137 + Y, OUTI, 2); }
      else { oval(b, ex, -137 + Y, 6, 6.5, warn ? YEL : I('#fff4a8')); oval(b, ex - 1, -136 + Y, 3, 3.5, warn ? I('#ff5a1a') : I('#ff9a1a')); oval(b, ex - 1.5, -136 + Y, 1.4, 2, OUTI); put(b, ex + 1, -139 + Y, 0xffffff); }
    }
    if (!dizzy && !sad) { line(b, -25, -146 + Y - (mood === 'laugh' ? 2 : 0), -11, -144 + Y, OUTI, 2); line(b, -1, -144 + Y, 13, -146 + Y - (mood === 'laugh' ? 2 : 0), OUTI, 2); }
  }
  // crown with three jester points
  lit(b, PAL.GOLD, 3, m => { rect(b, -20, -154 + Y, 36, 7, m); for (const [x, h] of [[-16, 15], [-2, 20], [12, 15]]) poly(b, [[x - 6, -153 + Y], [x + 6, -153 + Y], [x + (x < -2 ? -4 : x > -2 ? 4 : 0), -153 - h + Y]], m); });
  for (const [x, y, c] of [[-20, -169, PAL.RED], [-2, -174, PAL.TEAL], [16, -169, PAL.BLUE]]) lit(b, c, 3, m => oval(b, x, y + Y, 3.5, 3.5, m));
  for (const [x, c] of [[-13, PAL.RED[3]], [-2, PAL.TEAL[4]], [9, PAL.BLUE[4]]]) rect(b, x - 1, -152 + Y, 3, 3, c);
}, FL));
S.kingFoot = memo(() => sprite(40, 14, 20, 10, b => { lit(b, PAL.GOLD, 3, m => oval(b, 0, -4, 16, 4.5, m)); rect(b, -10, -9, 20, 3, PAL.PURP[2]); }, FL));
// a wrapped present for the hall (the stolen presents): k = which
S.parcel = keyed('parcel', k => sprite(40, 40, 20, 36, b => {
  const col = [PAL.RED, PAL.TEAL, PAL.BLUE, PAL.GOLD, PAL.PURP][k % 5], w = 16 + (k % 3) * 5, h = 12 + (k * 7 % 3) * 5;
  shape(b, -w / 2, -h, w / 2, 0, () => true, (px, py) => ramp(col, 0.62 - (px + w / 2) / w * 0.3, px, py, 0.5));
  rect(b, -2, -h, 3, h, 0xfff3d6); rect(b, -w / 2, -(h >> 1) - 1, w, 2, 0xfff3d6); oval(b, -3, -h - 2, 3, 2, 0xfff3d6); oval(b, 3, -h - 2, 3, 2, 0xfff3d6);
}));

// a parcel that holds an item (18 x 20, so a standing shot hits it): k = its wrapping
S.present = keyed('present', k => sprite(30, 32, 15, 28, b => {
  const col = [PAL.RED, PAL.TEAL, PAL.BLUE, PAL.GOLD, PAL.PURP][k % 5], rib = k % 5 === 3 ? PAL.RED[3] : 0xfff3d6;
  lit(b, col, 3, m => rect(b, -9, -20, 18, 20, m));
  rect(b, -2, -20, 3, 20, rib); rect(b, -9, -11, 18, 2, rib); oval(b, -4, -22, 3.5, 2.5, rib); oval(b, 3, -22, 3.5, 2.5, rib); rect(b, -1, -22, 2, 2, mixI(rib, 0x000000, 0.2));
}, FL));

// ---------------------------------------------------------------------------------------------------- drawing helpers
// a cast sprite, painted facing left, shown facing f (-1 = left, 1 = right)
M10.put = (s, x, y, f) => blitF(s, x, y, f < 0 ? 1 : -1);
M10.pxLine = (x0, y0, x1, y1, w, col) => {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / Math.max(1, w - 1)));
  ctx.fillStyle = FLASH ? '#ffffff' : col;
  for (let i = 0; i <= n; i++) ctx.fillRect(Math.round(x0 + (x1 - x0) * i / n - w / 2), Math.round(y0 + (y1 - y0) * i / n - w / 2), w, w);
};
M10.ramp = ramp; M10.lit = lit; M10.sprite = sprite; M10.layer = layer; M10.bay = bay; M10.ball = ball; M10.petHead = petHead; M10.SNB = SNB;
}
