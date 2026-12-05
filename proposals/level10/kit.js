'use strict';
// =====================================================================================================================
// MISSION 10 proposal KIT: WINTER TOY WORKS. Screenshot fixtures painted by the real engine, NOT game content.
// Load it after the game, then ONE scene file (village | sled | toyroom | boss | cast):
//   export RR_GAME=$PWD
//   node tools/harness/harness.mjs render --level 10 --x 201.6 --frames 60 --hero 0 --god --scale 3 \
//     --extra proposals/level10/kit.js --extra proposals/level10/village.js --out proposals/level10/village.png
// It borrows Mission 8's pixel kit (M8.px, noise, glow, bang, ring, bubble) and changes nothing in the game.
// Deterministic: no Math.random / rand (noise tables, hsh and G.t only).
// =====================================================================================================================
var M10P = {};
{
const { NONE, buf, put, get, rect, shape, oval, poly, line, capsule, tube, bez, outline, form, stamp, mk, blit } = M8.px;
const I = M8.I, P = M8.P, fbm = M8.fbm, nz = M8.nz, mixI = M8.mixI, glow = M8.glow, memo = M8.memo, OUTI = M8.OUTI;
const lerp = (a, b, k) => a + (b - a) * k;
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
// a colour of a ramp (dark -> light) at v 0..1, ordered-dithered between neighbours
function ramp(cols, v, x, y, wd = 1) {
  const f = clamp(v, 0, 1) * (cols.length - 1), i = Math.floor(f), k = (f - i - (0.5 - wd / 2)) / wd;
  return cols[Math.min(cols.length - 1, i + (k > bay(x | 0, y | 0) ? 1 : 0))];
}
const MK = 0x010203;                                    // the mark colour form() turns into a lit ramp
function lit(b, cols, depth, paint, o) { paint(MK); form(b, MK, cols, Object.assign({ depth }, o || {})); }
function sprite(w, h, ox, oy, paint, noOut) { const b = buf(w, h, ox, oy); paint(b); if (!noOut) outline(b); return mk(b, false); }
const layer = paint => { const b = buf(W, H, 0, 0); paint(b); return mk(b, false); };
const scr = s => ctx.drawImage(s.img, -s.ox, -s.oy);    // a full-screen layer, origin top left

// ------------------------------------------------------------------------------------------------------------ palette
const PAL = M10P.PAL = {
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
  WARM: '#ffcf5a', WARML: '#fff0b0'
};
const SN = PAL.SNOW;

// ------------------------------------------------------------------------------------------------------- the cast
// Every toy robot is painted facing LEFT (at the hero), its origin between its feet.
function key(b, x, y) {                                 // the wind-up key on every toy robot's back
  rect(b, x, y, 4, 2, PAL.GOLD[3]); rect(b, x + 3, y - 3, 2, 8, PAL.GOLD[3]); rect(b, x + 5, y - 4, 3, 2, PAL.GOLD[4]); rect(b, x + 5, y + 4, 3, 2, PAL.GOLD[2]);
  rect(b, x + 7, y - 3, 1, 2, PAL.GOLD[4]); rect(b, x + 7, y + 3, 1, 2, PAL.GOLD[2]); put(b, x + 3, y - 3, PAL.GOLD[5]);
}
function eyes(b, x, y, warn) {                          // two round lamp eyes; yellow = about to attack
  const c = warn ? I('#ffe063') : I('#6fe8ff'), d = warn ? I('#a86a00') : I('#0e4c6c');
  for (const ex of [x, x + 5]) { rect(b, ex, y, 3, 3, c); put(b, ex + (warn ? 0 : 0), y + 1, d); put(b, ex + 2, y, 0xffffff); }
  if (warn) { line(b, x - 1, y - 3, x + 2, y - 2, OUTI); line(b, x + 4, y - 2, x + 7, y - 3, OUTI); }
}
// TICK-TOCK: the wind-up trooper (red tin, cream head)
const tick = (warn, step) => sprite(40, 44, 20, 40, b => {
  rect(b, -6 - (step ? 1 : 0), -3, 5, 3, PAL.RED[1]); rect(b, 1 + (step ? 1 : 0), -3 - (step ? 1 : 0), 5, 3, PAL.RED[1]);
  rect(b, -5, -5, 3, 2, PAL.TIN[2]); rect(b, 2, -5, 3, 2, PAL.TIN[2]);
  lit(b, PAL.RED, 3, m => { rect(b, -7, -17, 14, 12, m); rect(b, -6, -18, 12, 1, m); });
  rect(b, -5, -15, 7, 7, PAL.CREAM[3]); rect(b, -5, -15, 7, 1, PAL.CREAM[4]);
  rect(b, -4, -13, 2, 2, PAL.GOLD[3]); rect(b, -1, -13, 2, 2, PAL.TEAL[3]); rect(b, -4, -10, 5, 1, PAL.RED[2]);
  lit(b, PAL.CREAM, 2, m => { rect(b, -7, -27, 13, 9, m); });
  eyes(b, -6, -25, warn); rect(b, -5, -20, 7, 1, PAL.RED[1]); for (let i = 0; i < 4; i++) put(b, -5 + i * 2, -20, PAL.CREAM[4]);
  rect(b, -1, -30, 1, 3, PAL.TIN[3]); rect(b, -2, -32, 3, 3, warn ? I('#ffe063') : PAL.RED[3]); put(b, -1, -32, 0xffffff);
  rect(b, -11, -14, 5, 3, PAL.TIN[3]); rect(b, -13, -15, 3, 2, PAL.TIN[4]); rect(b, -13, -12, 3, 2, PAL.TIN[2]);     // claw
  key(b, 7, -12);
});
// FLURRY: the snowball thrower (round teal tin, woolly hat)
const flurry = warn => sprite(44, 50, 22, 44, b => {
  rect(b, -6, -3, 5, 3, PAL.TEAL[1]); rect(b, 2, -3, 5, 3, PAL.TEAL[1]);
  lit(b, PAL.TEAL, 5, m => oval(b, 0, -11, 9, 9, m));
  rect(b, -6, -9, 12, 2, PAL.CREAM[3]); for (let i = 0; i < 6; i++) put(b, -6 + i * 2, -9, PAL.RED[3]);              // scarf band
  rect(b, -9, -8, 3, 6, PAL.RED[3]); rect(b, -9, -8, 1, 6, PAL.RED[4]);
  lit(b, PAL.TIN, 3, m => oval(b, -1, -22, 7, 6, m));
  eyes(b, -6, -24, warn);
  lit(b, PAL.RED, 2, m => { oval(b, -1, -28, 7, 4, m); rect(b, -8, -27, 14, 2, m); });
  rect(b, -8, -26, 14, 2, PAL.CREAM[4]); for (let i = 0; i < 7; i++) put(b, -8 + i * 2, -25, PAL.CREAM[2]);
  oval(b, 3, -33, 2.4, 2.4, PAL.SNOW[5]); put(b, 4, -32, PAL.SNOW[2]);
  rect(b, 5, -24, 3, 5, PAL.RED[2]);                                                                                  // ear muff
  if (warn) { capsule(b, -7, -15, -12, -28, 2, 2, PAL.TIN[3]); lit(b, [SN[1], SN[2], SN[3], SN[4], SN[5]], 3, m => oval(b, -13, -33, 5, 5, m)); }
  else { capsule(b, -7, -14, -13, -11, 2, 2, PAL.TIN[3]); lit(b, [SN[1], SN[2], SN[3], SN[4], SN[5]], 3, m => oval(b, -16, -12, 4, 4, m)); }
  key(b, 9, -12);
});
// TIN DRUMMER: the toy soldier (tall hat, drum). pose 'fly' = thrown by the boss, arms out
const drummer = (warn, fly) => sprite(44, 54, 22, 48, b => {
  rect(b, -4, -8, 3, 8, PAL.TIN[4]); rect(b, 1, -8, 3, 8, PAL.TIN[4]); rect(b, -5, -2, 4, 2, OUTI); rect(b, 1, -2, 4, 2, OUTI);
  lit(b, PAL.RED, 2, m => rect(b, -5, -20, 10, 12, m));
  line(b, -5, -20, 4, -9, PAL.CREAM[4]); line(b, 4, -20, -5, -9, PAL.CREAM[4]); rect(b, -1, -15, 2, 2, PAL.GOLD[4]);
  rect(b, -5, -10, 10, 2, PAL.GOLD[3]);
  lit(b, PAL.CREAM, 2, m => rect(b, -4, -26, 8, 6, m));
  eyes(b, -4, -25, warn); rect(b, -3, -21, 4, 1, PAL.RED[2]);
  lit(b, PAL.BLUE, 2, m => rect(b, -5, -37, 10, 11, m)); rect(b, -6, -27, 12, 2, OUTI); rect(b, -5, -29, 10, 1, PAL.GOLD[3]);
  rect(b, -2, -34, 3, 3, PAL.GOLD[4]); rect(b, -1, -41, 2, 4, PAL.RED[3]); put(b, -1, -41, PAL.RED[5]);
  if (fly) { capsule(b, -5, -18, -11, -24, 1.5, 1.5, PAL.RED[3]); capsule(b, 5, -18, 11, -24, 1.5, 1.5, PAL.RED[3]); }
  else {
    lit(b, PAL.BLUE, 3, m => rect(b, -14, -17, 9, 9, m)); rect(b, -14, -17, 9, 2, PAL.GOLD[4]); rect(b, -14, -10, 9, 2, PAL.GOLD[2]);
    for (let i = 0; i < 4; i++) line(b, -13 + i * 2, -15, -12 + i * 2, -11, PAL.CREAM[4]);
    line(b, -6, -18, -12, warn ? -25 : -19, PAL.WOOD[5]); line(b, -8, -20, -15, warn ? -23 : -19, PAL.WOOD[5]);
  }
  key(b, 5, -14);
});
// WHIRLY: the spinning top
const whirly = warn => sprite(40, 40, 20, 36, b => {
  const cols = [PAL.TEAL[3], PAL.GOLD[4], PAL.RED[3], PAL.CREAM[4], PAL.BLUE[3]];
  shape(b, -12, -22, 12, 0, (x, y) => { const k = (y + 22) / 22; return Math.abs(x) <= (k < 0.45 ? 4 + k * 18 : 12 * (1 - k) / 0.55 + 0.8); },
    (x, y) => { const c = cols[Math.floor((y + 22) / 4.4) % 5]; return x < -4 ? mixI(c, 0xffffff, 0.25) : x > 4 ? mixI(c, 0x101030, 0.3) : c; });
  rect(b, -1, -29, 2, 7, PAL.TIN[3]); oval(b, 0, -30, 2.5, 2.5, PAL.RED[3]); put(b, -1, -31, 0xffffff);
  rect(b, -4, -16, 8, 5, 0xf6fbff); rect(b, -2, -15, 4, 3, warn ? I('#ffe063') : I('#6fe8ff')); rect(b, -1, -14, 2, 2, OUTI);
  line(b, -15, -8, -18, -8, 0xffffff); line(b, 15, -12, 19, -12, 0xffffff); line(b, -14, -18, -17, -18, 0xffffff);      // spin lines
});
// the rescue: a pet in a wrapped present. kind 0 puppy, 1 kitten, 2 bunny
const gift = kind => sprite(40, 46, 20, 42, b => {
  const col = [PAL.RED, PAL.BLUE, PAL.PURP][kind], fur = [PAL.FUR, PAL.TIN, PAL.CREAM][kind];
  lit(b, col, 3, m => rect(b, -10, -15, 20, 15, m));
  rect(b, -2, -15, 4, 15, PAL.GOLD[4]); rect(b, -2, -15, 1, 15, PAL.GOLD[5]); rect(b, -10, -9, 20, 3, PAL.GOLD[3]);
  lit(b, fur, 3, m => { oval(b, 0, -21, 6, 6, m); if (kind === 2) { rect(b, -5, -34, 3, 10, m); rect(b, 2, -34, 3, 10, m); } else if (kind === 1) { poly(b, [[-6, -24], [-5, -30], [-1, -26]], m); poly(b, [[6, -24], [5, -30], [1, -26]], m); } else { oval(b, -6, -20, 2.5, 4.5, m); oval(b, 6, -20, 2.5, 4.5, m); } });
  rect(b, -3, -23, 2, 2, OUTI); rect(b, 2, -23, 2, 2, OUTI); put(b, -3, -23, 0xffffff); put(b, 2, -23, 0xffffff); rect(b, -1, -20, 2, 2, I('#f08aa6'));
  lit(b, col, 2, m => poly(b, [[-13, -18], [-9, -30], [-7, -29], [-10, -15]], m));                                      // the lid, tipped back
  rect(b, -10, -16, 20, 2, mixI(col[4], 0xffffff, 0.3));
  oval(b, -3, -17, 3, 2, PAL.GOLD[4]); oval(b, 3, -17, 3, 2, PAL.GOLD[4]);
});
// the sled (origin: the middle of its runners) and the toy train (origin: on the rail)
const sled = memo(() => sprite(56, 24, 28, 18, b => {
  line(b, -17, 0, 14, 0, PAL.GOLD[4]); line(b, -17, -1, 14, -1, PAL.GOLD[3]); tube(b, bez([[14, -1], [20, -1], [21, -8]], 6), 1, 1, PAL.GOLD[4]);
  for (const x of [-12, 0, 10]) rect(b, x, -5, 2, 5, PAL.GOLD[2]);
  lit(b, PAL.RED, 2, m => { rect(b, -18, -8, 34, 4, m); });
  rect(b, -18, -8, 34, 1, PAL.RED[5]); for (const x of [-10, -1, 8]) rect(b, x, -7, 1, 3, PAL.RED[1]);
  line(b, 16, -7, 21, -9, PAL.WOOD[4]);
}));
const loco = memo(() => sprite(70, 60, 30, 54, b => {
  lit(b, PAL.TEAL, 6, m => { rect(b, -8, -26, 30, 16, m); oval(b, 22, -18, 5, 8, m); });
  rect(b, -8, -26, 30, 2, PAL.TEAL[5]); for (const x of [-2, 8, 18]) rect(b, x, -26, 2, 16, PAL.GOLD[3]);
  lit(b, PAL.RED, 3, m => rect(b, -24, -36, 18, 26, m)); rect(b, -26, -39, 22, 4, PAL.GOLD[3]); rect(b, -26, -39, 22, 1, PAL.GOLD[5]);
  rect(b, -20, -31, 10, 9, I('#ffe9a0')); rect(b, -20, -31, 10, 1, 0xffffff); rect(b, -16, -31, 1, 9, PAL.RED[1]);
  lit(b, PAL.GOLD, 2, m => { rect(b, 11, -36, 6, 10, m); rect(b, 9, -39, 10, 4, m); }); oval(b, 2, -29, 3, 3, PAL.GOLD[4]);
  rect(b, -26, -10, 54, 4, PAL.RED[1]); rect(b, -26, -10, 54, 1, PAL.RED[3]);
  poly(b, [[26, -10], [34, -2], [26, -2]], PAL.GOLD[3]); rect(b, 25, -20, 3, 4, I('#fff0b0'));
  for (const x of [-17, -2, 15]) { lit(b, PAL.RED, 3, m => oval(b, x, -6, 6, 6, m)); oval(b, x, -6, 2, 2, PAL.GOLD[4]); }
  line(b, -17, -6, 15, -6, PAL.TIN[4]); rect(b, -18, -7, 34, 1, PAL.TIN[5]);
  eyes(b, 17, -22, false);
}));
const wagon = memo(() => sprite(50, 30, 22, 24, b => {
  lit(b, PAL.BLUE, 3, m => rect(b, -18, -18, 36, 12, m)); rect(b, -19, -19, 38, 2, PAL.GOLD[4]);
  for (let i = 0; i < 5; i++) rect(b, -15 + i * 8, -15, 2, 8, PAL.BLUE[1]);
  for (const x of [-11, 11]) { lit(b, PAL.RED, 3, m => oval(b, x, -6, 6, 6, m)); oval(b, x, -6, 2, 2, PAL.GOLD[4]); }
  rect(b, 18, -9, 6, 2, PAL.TIN[3]);
}));

// THE JACK-IN-THE-BOX KING. Origin: the middle of the box's base. He faces left. The crank on the box's left side is
// the weak spot.
const king = memo(() => {
  const b = buf(190, 190, 95, 170);
  // lid, tipped open behind
  lit(b, PAL.PURP, 3, m => poly(b, [[30, -58], [62, -86], [68, -80], [38, -54]], m));
  // spring
  let px = 2, py = -56;
  for (let i = 1; i <= 9; i++) { const nx = 2 + (i % 2 ? -11 : 11) - i * 0.5, ny = -56 - i * 5; line(b, px, py, nx, ny, i % 2 ? PAL.TIN[4] : PAL.TIN[2], 3); px = nx; py = ny; }
  // box
  lit(b, PAL.PURP, 6, m => rect(b, -38, -58, 76, 58, m), { amb: 0.52 });
  for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) {                          // harlequin diamonds
    const cx = -28 + i * 14, cy = -47 + j * 13, c = (i + j) % 2 ? PAL.GOLD[3] : PAL.RED[3];
    shape(b, cx - 6, cy - 6, cx + 6, cy + 6, (x, y) => Math.abs(x - cx) / 6 + Math.abs(y - cy) / 6 <= 1, (x, y) => (x - cx) + (y - cy) < -1 ? mixI(c, 0xffffff, 0.3) : c);
  }
  for (const [x, y, w, h] of [[-38, -58, 76, 4], [-38, -4, 76, 4], [-38, -58, 4, 58], [34, -58, 4, 58]]) rect(b, x, y, w, h, PAL.GOLD[3]);
  rect(b, -38, -58, 76, 1, PAL.GOLD[5]); rect(b, -38, -58, 1, 58, PAL.GOLD[5]); rect(b, -38, -1, 76, 1, PAL.GOLD[1]);
  for (const [x, y] of [[-36, -56], [35, -56], [-36, -3], [35, -3]]) rect(b, x, y, 2, 2, PAL.GOLD[5]);
  lit(b, PAL.GOLD, 3, m => oval(b, 0, -29, 9, 9, m)); oval(b, 0, -29, 6, 6, PAL.PURP[1]);                              // the keyhole plate
  rect(b, -1, -32, 3, 3, PAL.GOLD[4]); rect(b, 0, -29, 1, 4, PAL.GOLD[4]);
  // crank
  rect(b, -47, -30, 10, 4, PAL.TIN[3]); rect(b, -47, -30, 10, 1, PAL.TIN[5]); rect(b, -50, -31, 4, 17, PAL.TIN[4]); rect(b, -50, -31, 1, 17, PAL.TIN[5]);
  lit(b, PAL.RED, 4, m => oval(b, -52, -13, 5.5, 5.5, m)); put(b, -54, -16, 0xffffff); put(b, -53, -16, 0xffffff);
  // ruff collar
  rect(b, -24, -110, 46, 5, PAL.RED[2]); for (let i = 0; i < 6; i++) { const x = -26 + i * 8; poly(b, [[x, -106], [x + 9, -106], [x + 4.5, -93]], i % 2 ? PAL.CREAM[4] : PAL.GOLD[4]); }
  // arms: the front one reaches for the hero, the back one holds a toy soldier up
  tube(b, bez([[-18, -104], [-40, -100], [-50, -84]], 8), 4, 3.5, PAL.RED[2]); tube(b, bez([[-18, -105], [-40, -101], [-50, -85]], 8), 2, 2, PAL.RED[4]);
  lit(b, PAL.TIN.slice(2), 4, m => { oval(b, -52, -79, 7, 7, m); rect(b, -60, -80, 5, 4, m); });
  tube(b, bez([[16, -104], [34, -112], [38, -132]], 8), 4, 3.5, PAL.RED[1]);
  lit(b, PAL.TIN.slice(2), 4, m => oval(b, 39, -137, 6.5, 6.5, m));
  // head
  lit(b, PAL.TIN.slice(1), 9, m => oval(b, -2, -128, 24, 22, m), { amb: 0.62 });
  oval(b, -17, -121, 4.5, 3.5, I('#ff9aa8')); oval(b, 10, -121, 4.5, 3.5, I('#ff9aa8'));
  shape(b, -22, -122, 14, -108, (x, y) => { const u = (x + 4) / 16; return y > -122 + u * u * 5 && ((x + 4) / 17) ** 2 + ((y + 122) / 12) ** 2 <= 1; }, I('#3a0c18'));  // the grin
  for (let i = 0; i < 6; i++) rect(b, -16 + i * 5, -121, 4, 4, 0xffffff);
  lit(b, PAL.RED, 4, m => oval(b, -6, -127, 5, 5, m)); put(b, -8, -130, 0xffffff);
  for (const ex of [-17, 5]) { oval(b, ex, -137, 6, 6.5, I('#fff4a8')); oval(b, ex - 1, -136, 3, 3.5, I('#ff9a1a')); oval(b, ex - 1.5, -136, 1.4, 2, OUTI); put(b, ex + 1, -139, 0xffffff); }
  line(b, -25, -146, -11, -144, OUTI, 2); line(b, -1, -144, 13, -146, OUTI, 2);
  // crown with three jester points
  lit(b, PAL.GOLD, 3, m => { rect(b, -20, -154, 36, 7, m); for (const [x, h] of [[-16, 15], [-2, 20], [12, 15]]) poly(b, [[x - 6, -153], [x + 6, -153], [x + (x < -2 ? -4 : x > -2 ? 4 : 0), -153 - h]], m); });
  for (const [x, y, c] of [[-20, -169, PAL.RED], [-2, -174, PAL.TEAL], [16, -169, PAL.BLUE]]) lit(b, c, 3, m => oval(b, x, y, 3.5, 3.5, m));
  for (const [x, c] of [[-13, PAL.RED[3]], [-2, PAL.TEAL[4]], [9, PAL.BLUE[4]]]) rect(b, x - 1, -152, 3, 3, c);
  outline(b);
  return mk(b, false);
});

// ------------------------------------------------------------------------------------------------- scenery helpers
function sky(b, y1, cols, stars = 60, seed = 3) {
  shape(b, 0, 0, W, y1, () => true, (x, y) => ramp(cols, y / y1 + (fbm(x / 90, y / 30, seed) - 0.5) * 0.12, x, y));
  for (let i = 0; i < stars; i++) { const x = Math.floor(nz(i, seed) * W), y = Math.floor(nz(i, seed + 9) * y1 * 0.7), c = nz(i, seed + 5) > 0.7 ? 0xffffff : 0xa8bee4; put(b, x, y, c); if (nz(i, seed + 2) > 0.9) { put(b, x - 1, y, c); put(b, x + 1, y, c); put(b, x, y - 1, c); put(b, x, y + 1, c); } }
}
function moon(b, cx, cy, r) {
  shape(b, cx - r, cy - r, cx + r, cy + r, (x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r, (x, y) => fbm(x / 6, y / 6, 31) > 0.62 ? 0xd4dcf0 : (x - cx) + (y - cy) > r * 0.9 ? 0xdfe6f6 : 0xfbfdff);
}
// a mountain ridge: base line y0, height amp, snow above the snow line, lit from the left
function ridge(b, y0, amp, cols, seed, snowK = 0.45, freq = 70) {
  const hh = x => y0 - amp * (0.25 + 0.75 * fbm(x / freq, 0, seed, 4));
  for (let x = 0; x < W; x++) {
    const h = hh(x) - 5 * fbm(x / 7, 3, seed + 1, 2), k = clamp(0.5 + (hh(x - 5) - hh(x + 5)) * 0.1, 0, 1);
    for (let y = Math.floor(h); y < H; y++) {
      const d = y - h, facet = fbm((x + y * 0.7) / 15, (y - x * 0.35) / 24, seed + 4), l = k * 0.7 + 0.15 + (facet - 0.5) * 0.8;
      const sn = d < amp * snowK * (0.45 + 1.1 * fbm(x / 26, y / 12, seed + 5));
      put(b, x, y, sn ? ramp([SN[1], SN[2], SN[3], SN[4], SN[5]], l, x, y, 0.6) : ramp(cols, l * 0.9 + d / 400, x, y, 0.6));
    }
  }
}
// a snowy pine, base at (x, base)
function pine(b, x, base, h, w, dark = 0) {
  const tiers = Math.max(3, Math.round(h / 10));
  rect(b, x - 1, base - 5, 3, 5, PAL.WOOD[1 - (dark ? 1 : 0)] || PAL.WOOD[0]);
  for (let i = 0; i < tiers; i++) {
    const ty = base - 3 - h + i * (h / tiers) * 0.86, th = (h / tiers) * 1.7, tw = w * (0.3 + 0.7 * (i + 1) / tiers);
    shape(b, x - tw / 2, ty, x + tw / 2, ty + th, (px, py) => Math.abs(px - x) <= (py - ty) / th * tw / 2 + (nz(px | 0, i) > 0.6 ? 1 : 0), (px, py) => {
      const v = (py - ty) / th, e = Math.abs(px - x) / ((py - ty) / th * tw / 2 + 0.01);
      if (v < 0.5 + 0.25 * nz((px / 2) | 0, i + 7) - (px > x ? 0.18 : 0) && !dark) return px < x + 1 ? (v < 0.2 ? SN[5] : SN[4]) : SN[2];
      if (dark) return v < 0.35 && px < x ? SN[1 + (dark > 1 ? -1 : 0)] : PAL.PINE[dark > 1 ? 0 : 1];
      return ramp(PAL.PINE, (px < x ? 0.75 : 0.35) - v * 0.2 + (e > 0.85 ? -0.1 : 0), px, py);
    });
  }
}
// the toy factory far away on its hill: lit windows, sawtooth roofs, chimneys, a giant wind-up key on the roof
function factory(b, x, base, s = 1) {
  const D = PAL.NIGHT[1], M = PAL.NIGHT[3], R = (px, py, w, h, c) => rect(b, x + px * s, base - py * s - h * s, w * s, h * s, c);
  R(-30, 0, 60, 26, M); R(-30, 0, 20, 26, D); R(-44, 0, 16, 16, D); R(30, 0, 18, 20, M);
  for (let i = 0; i < 4; i++) poly(b, [[x + (-30 + i * 15) * s, base - 26 * s], [x + (-30 + i * 15) * s, base - 36 * s], [x + (-15 + i * 15) * s, base - 26 * s]], i % 2 ? M : D);
  for (let i = 0; i < 4; i++) line(b, x + (-30 + i * 15) * s, base - 36 * s, x + (-16 + i * 15) * s, base - 27 * s, SN[3], Math.max(1, s));
  R(34, 20, 5, 22, D); R(42, 20, 4, 14, D); R(33, 42, 7, 2, SN[3]); R(41, 34, 6, 2, SN[3]); R(-44, 16, 16, 2, SN[3]); R(30, 20, 18, 1, SN[2]);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 7; i++) if ((i + j * 3) % 4 !== 1) R(-26 + i * 8, 5 + j * 10, 3, 4, I(PAL.WARM));
  for (let i = 0; i < 2; i++) R(-40 + i * 7, 6, 3, 4, I(PAL.WARM));
  const cx = x + 2 * s, cy = base - 44 * s, r = 7 * s;                                                    // the clock tower
  R(-6, 26, 16, 22, M); poly(b, [[x - 8 * s, base - 48 * s], [x + 2 * s, base - 62 * s], [x + 12 * s, base - 48 * s]], D); line(b, x - 8 * s, base - 48 * s, x + 2 * s, base - 62 * s, SN[4], Math.max(1, s));
  oval(b, cx, cy + 6 * s, r, r, I(PAL.WARML)); line(b, cx, cy + 6 * s, cx, cy + 1 * s, D, 1); line(b, cx, cy + 6 * s, cx + 4 * s, cy + 6 * s, D, 1);
  // key
  R(48, 8, 8, 2, PAL.GOLD[3]); oval(b, x + 60 * s, base - 13 * s, 4 * s, 4 * s, PAL.GOLD[3]); oval(b, x + 60 * s, base - 13 * s, 2 * s, 2 * s, M); oval(b, x + 60 * s, base - 5 * s, 4 * s, 4 * s, PAL.GOLD[2]); oval(b, x + 60 * s, base - 5 * s, 2 * s, 2 * s, M);
}
// a cottage: timber wall, a thick snow roof with icicles, warm windows
function cottage(b, x, base, w, h, o = {}) {
  const wallc = o.wall || PAL.WOOD, rh = o.rh || 26;
  shape(b, x, base - h, x + w, base, () => true, (px, py) => ramp(wallc, 0.42 + ((py - base) % 6 === 0 ? -0.3 : 0) + (nz(px / 14 | 0, py / 6 | 0) - 0.5) * 0.12 - (px - x) / w * 0.12, px, py, 0.4));
  rect(b, x, base - h, 2, h, wallc[4]); rect(b, x + w - 2, base - h, 2, h, wallc[0]);
  if (o.chim != null) { rect(b, x + o.chim, base - h - rh - 6, 10, rh, I('#6a3a34')); for (let j = 0; j < rh; j += 4) rect(b, x + o.chim, base - h - rh - 6 + j, 10, 1, I('#4a2428')); oval(b, x + o.chim + 5, base - h - rh - 7, 7, 3, SN[5]); rect(b, x + o.chim - 2, base - h - rh - 6, 14, 2, SN[3]); }
  const ax = x + w / 2, ay = base - h - rh;
  poly(b, [[x - 8, base - h + 2], [ax, ay], [x + w + 8, base - h + 2]], wallc[1]);
  shape(b, x - 10, ay - 8, x + w + 10, base - h + 6, (px, py) => { const edge = ay + Math.abs(px - ax) / (w / 2 + 8) * (rh + 2); const th = 7 + 3 * fbm(px / 9, 1, 11 + x); return py >= edge - th && py <= edge + 1 + (nz(px | 0, 3) > 0.7 ? 2 : 0) && Math.abs(px - ax) <= w / 2 + 9; },
    (px, py) => { const edge = ay + Math.abs(px - ax) / (w / 2 + 8) * (rh + 2); const d = edge - py; return d < 1 ? SN[1] : d < 3 ? (px < ax ? SN[3] : SN[2]) : px < ax ? ramp([SN[4], SN[5]], 0.6, px, py) : ramp([SN[2], SN[3]], 0.5, px, py); });
  for (let px = x - 6; px < x + w + 6; px += 5) if (nz(px, 77 + x) > 0.45) { const edge = ay + Math.abs(px - ax) / (w / 2 + 8) * (rh + 2); const n = 2 + Math.floor(nz(px, 5) * 4); for (let k = 0; k < n; k++) put(b, px, edge + 2 + k, k < n - 1 ? SN[4] : SN[2]); }
  for (const [wx, wy, ww, wh] of o.win || []) {
    rect(b, x + wx - 1, base - wy - wh - 1, ww + 2, wh + 2, wallc[0]);
    shape(b, x + wx, base - wy - wh, x + wx + ww, base - wy, () => true, (px, py) => ramp(P('#f0a030', '#ffd060', '#fff0b0'), 0.75 - (py - (base - wy - wh)) / wh * 0.5, px, py));
    rect(b, x + wx + (ww >> 1), base - wy - wh, 1, wh, wallc[0]); rect(b, x + wx, base - wy - (wh >> 1), ww, 1, wallc[0]);
    rect(b, x + wx - 2, base - wy, ww + 4, 2, SN[4]);
  }
  if (o.door != null) { rect(b, x + o.door - 1, base - 23, 14, 23, wallc[0]); rect(b, x + o.door, base - 22, 12, 22, PAL.RED[2]); rect(b, x + o.door, base - 22, 2, 22, PAL.RED[3]); rect(b, x + o.door + 9, base - 11, 2, 2, PAL.GOLD[4]); oval(b, x + o.door + 6, base - 17, 3.5, 3.5, PAL.PINE[3]); oval(b, x + o.door + 6, base - 17, 1.5, 1.5, PAL.RED[2]); put(b, x + o.door + 6, base - 14, PAL.RED[4]); }
}
// snowy ground: a line f(x), drifts, sparkles; everything under it
function snowGround(b, f, seed = 5) {
  for (let x = 0; x < W; x++) {
    const g = f(x);
    for (let y = Math.floor(g); y < H; y++) {
      const d = y - g, n = fbm(x / 22, y / 7, seed);
      put(b, x, y, d < 1 ? SN[5] : d < 3 ? SN[4] : ramp([SN[1], SN[2], SN[3], SN[4]], 0.86 - d / 46 + (n - 0.5) * 0.5, x, y, 0.7));
    }
    if (nz(x, seed + 3) > 0.93) put(b, x, Math.floor(g) + 2 + Math.floor(nz(x, 2) * 5), 0xffffff);
  }
}
function fallingSnow(n = 70, wind = 0.25) {
  const t = G.t;
  for (let i = 0; i < n; i++) {
    const sp = 0.35 + hsh(i * 3.3) * 0.7, x = ((hsh(i * 7.1) * (W + 60) - t * sp * wind * 2 + Math.sin(t * 0.02 + i) * 6) % (W + 60) + (W + 60)) % (W + 60) - 30, y = (hsh(i * 1.7) * H + t * sp) % H;
    ctx.fillStyle = i % 3 ? 'rgba(255,255,255,0.9)' : 'rgba(200,220,255,0.8)';
    const s = i % 5 === 0 ? 2 : 1; ctx.fillRect(Math.round(x), Math.round(y), s, s);
  }
}
const tracer = (x, y) => { ctx.fillStyle = '#fff6c0'; ctx.fillRect(x, y, 6, 2); ctx.fillStyle = '#ffcf3a'; ctx.fillRect(x, y + 1, 6, 1); };
function tip(s, y = 112) { text(s, W / 2, y, '#ffe066', 1, 'center'); }
function burst(x, y, bits) {
  const out = [{ type: 'flash', x, y, life: 3, max: 5, size: 11 }];
  for (const [dx, dy, s, life] of [[0, 0, 6, 28], [-5, 3, 4.5, 24], [5, -3, 5, 20], [-1, -6, 4, 16]]) out.push({ type: 'fire', x: x + dx, y: y + dy, vx: 0, vy: 0, life, max: 34, size: s });
  for (const [dx, dy, c] of bits) out.push({ type: 'debris', x: x + dx, y: y + dy, vx: 0, vy: 0, life: 30, max: 40, size: 3, c });
  for (const [dx, dy] of [[-12, -12], [12, -6], [8, 11], [-15, 5], [16, -14]]) out.push({ type: 'spark', x: x + dx, y: y + dy, vx: 0, vy: 0, life: 10, max: 16, size: 1, c: '#ffe066' });
  return out;
}

// ------------------------------------------------------------------------------------------------------- the scenes
// Each scene: { name, hero {x, y, ...}, score, build() -> layers, bg(l), behind(l), ground(l), front(l), overlay(l), parts() }
const SCENES = {};

// ---- AREA 1: SNOWFALL VILLAGE ----
SCENES.village = {
  name: 'AREA 1: SNOWFALL VILLAGE', hero: { x: 150, y: GROUND, muzzle: 3 }, score: 2350, weapon: 'pistol', ammo: 0,
  build: memo(() => ({
    sky: layer(b => { sky(b, 190, PAL.SKY, 70, 3); moon(b, 96, 62, 17); }),
    far: layer(b => { ridge(b, 176, 92, PAL.MTN, 21, 0.5); }),
    hill: layer(b => {
      shape(b, 0, 100, W, 200, (x, y) => y > 178 - 46 * Math.exp(-(((x - 372) / 86) ** 2)) - 6 * fbm(x / 30, 0, 9), (x, y) => ramp([SN[0], SN[1], SN[2]], 0.9 - (y - 130) / 90 + (x < 372 ? 0.15 : -0.1), x, y));
      factory(b, 372, 135, 1);
      for (let i = 0; i < 26; i++) { const x = Math.floor(nz(i, 40) * W); pine(b, x, 188 + Math.floor(nz(i, 41) * 8), 20 + nz(i, 42) * 16, 14 + nz(i, 43) * 6, 2); }
    }),
    mid: layer(b => {
      for (let i = 0; i < 9; i++) { const x = [8, 138, 158, 222, 236, 356, 380, 452, 472][i]; pine(b, x, 222, 44 + nz(i, 50) * 30, 26 + nz(i, 51) * 10, 1); }
      shape(b, 0, 200, W, 240, (x, y) => y > 214 - 5 * fbm(x / 26, 0, 61), (x, y) => ramp([SN[1], SN[2], SN[3]], 0.5 + (fbm(x / 12, y / 5, 62) - 0.5), x, y));
    }),
    town: layer(b => {
      cottage(b, 32, GROUND, 92, 46, { win: [[10, 14, 16, 16], [66, 14, 16, 16]], door: 38, chim: 60, rh: 30 });
      cottage(b, 262, GROUND, 80, 40, { wall: P('#3a2030', '#5a3040', '#7a4450', '#a05e60', '#c88470', '#e8b090'), win: [[12, 12, 16, 16]], door: 46, chim: 10, rh: 26 });
      pine(b, 404, GROUND + 2, 84, 46);
      // the lamp post
      rect(b, 203, 176, 3, 56, PAL.NIGHT[2]); rect(b, 203, 176, 1, 56, PAL.TIN[1]); rect(b, 199, 170, 11, 2, PAL.NIGHT[1]); rect(b, 200, 172, 9, 8, I('#fff0b0')); rect(b, 200, 172, 9, 1, 0xffffff); rect(b, 198, 180, 13, 2, PAL.NIGHT[1]); rect(b, 198, 168, 13, 2, SN[5]); rect(b, 200, 228, 9, 4, PAL.NIGHT[1]);
      // snowman
      lit(b, [SN[1], SN[2], SN[3], SN[4], SN[5]], 5, m => { oval(b, 236, 222, 11, 10, m); }); lit(b, [SN[1], SN[2], SN[3], SN[4], SN[5]], 4, m => oval(b, 236, 206, 8, 8, m)); lit(b, [SN[1], SN[2], SN[3], SN[4], SN[5]], 3, m => oval(b, 236, 194, 6, 6, m));
      rect(b, 233, 192, 2, 2, OUTI); rect(b, 238, 192, 2, 2, OUTI); rect(b, 236, 195, 5, 2, I('#ff8a2a')); rect(b, 230, 199, 13, 3, PAL.RED[3]); rect(b, 240, 201, 3, 7, PAL.RED[2]);
      rect(b, 231, 186, 11, 2, OUTI); rect(b, 233, 179, 7, 7, PAL.NIGHT[1]); rect(b, 233, 184, 7, 1, PAL.RED[3]); line(b, 226, 206, 218, 200, PAL.WOOD[2]); line(b, 246, 206, 254, 199, PAL.WOOD[2]);
      for (const [x, y] of [[236, 204], [236, 209], [236, 220]]) put(b, x, y, OUTI);
    }),
    ground: layer(b => {
      snowGround(b, x => GROUND + 1.2 * Math.sin(x / 23), 5);
      // the ice patch
      shape(b, 286, 231, 396, 239, (x, y) => ((x - 341) / 55) ** 2 + ((y - 235) / 4) ** 2 <= 1, (x, y) => (x + y * 3) % 23 < 3 ? 0xffffff : ramp(P('#7ec8ea', '#a8e0f4', '#d0f2fc'), 0.5 + (fbm(x / 8, y / 2, 8) - 0.5), x, y));
      for (let i = 0; i < 9; i++) { rect(b, 20 + i * 11, 236 + (i % 2) * 3, 3, 2, SN[1]); }                                // footprints
    }),
    front: layer(b => {
      for (const [x, r] of [[-6, 26], [30, 14], [470, 30], [436, 16]]) lit(b, [SN[2], SN[3], SN[4], SN[5], 0xffffff], 7, m => oval(b, x, 276, r * 1.5, r, m));
      pine(b, 470, 262, 40, 28);
    })
  })),
  bg(l) { scr(l.sky); glow(96, 62, 40, '#c8dcff', 0.35); scr(l.far); scr(l.hill); glow(374, 85, 16, '#ffd060', 0.55); glow(372, 122, 34, '#ffb040', 0.25);
    for (let k = 0; k < 2; k++) for (let i = 0; i < 7; i++) { const u = (G.t / 240 + i / 7) % 1; ctx.fillStyle = 'rgba(200,210,240,' + (0.5 * (1 - u)).toFixed(2) + ')'; const r = 2 + u * 5; ctx.fillRect(Math.round(407 + k * 8 + u * 22 - r), Math.round(91 + k * 8 - u * 34 - r), Math.round(r * 2), Math.round(r * 1.4)); }
    scr(l.mid); },
  behind(l) {
    scr(l.town);
    for (const [x, y] of [[50, 210], [106, 210], [282, 212]]) glow(x, y, 26, '#ffb040', 0.4);
    glow(204, 176, 30, '#ffd880', 0.5); glow(204, 228, 26, '#ffd880', 0.15);
    for (let i = 0; i < 9; i++) { const u = (G.t / 300 + i / 9) % 1; ctx.fillStyle = 'rgba(220,226,244,' + (0.55 * (1 - u)).toFixed(2) + ')'; const r = 2 + u * 6; ctx.fillRect(Math.round(97 + u * 20 - r), Math.round(118 - u * 46 - r), Math.round(r * 2), Math.round(r * 1.5)); }
    // fairy lights between the houses
    const cols = ['#ff5a4a', '#ffe066', '#5ad0ff', '#8be0a8', '#ff8ad0'];
    for (let i = 0; i <= 26; i++) { const u = i / 26, x = 124 + u * 138, y = 172 + Math.sin(u * Math.PI) * 14; ctx.fillStyle = '#1a1a26'; ctx.fillRect(Math.round(x), Math.round(y), 6, 1); if (i % 2 === 0) { const c = cols[(i / 2) % 5 | 0]; glow(x, y + 3, 6, c, 0.5); ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y + 1), 2, 3); } }
    blit(gift(0), 448, GROUND + 1); M8.bubble(448, GROUND - 38, 'HELP!');
    blit(tick(false, false), 20, GROUND + 1);
  },
  ground(l) { scr(l.ground); },
  front(l) {
    blit(flurry(true), 388, GROUND + 1); M8.bang(386, GROUND - 52, 0);
    for (let i = 1; i < 9; i++) { const u = i / 9, x = 375 - u * 205, y = GROUND - 34 - Math.sin(u * Math.PI) * 44 + u * 30; ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(Math.round(x), Math.round(y), 2, 2); }
    blit(tick(false, true), 318, GROUND);
    tracer(196, GROUND - 20); tracer(236, GROUND - 20);
    scr(l.front);
  },
  overlay() { fallingSnow(90, 0.3); tip('ICE IS SLIPPERY! SHOOT THE SNOWBALLS!', 72); },
  parts: () => burst(290, GROUND - 16, [[-14, -8, '#e24a40'], [12, -14, '#f8e4bc'], [-9, 8, '#e8b830'], [16, 4, '#b82a34'], [2, -20, '#ffe066']]).concat([{ type: 'dust', x: 150 - 10, y: GROUND - 1, vx: 0, vy: 0, life: 18, max: 26, size: 3 }])
};

// ---- AREA 2: THE SLED RUN ----
const SLOPE = x => 152 + x * 0.165;
SCENES.sled = {
  name: 'AREA 2: THE SLED RUN', hero: { x: 214, y: SLOPE(214) - 9, crouch: true }, score: 9800, weapon: 'pistol', ammo: 0,
  build: memo(() => ({
    sky: layer(b => { sky(b, 230, PAL.NIGHT.concat(PAL.SKY.slice(2, 5)), 90, 13); moon(b, 420, 60, 18); }),
    far: layer(b => { ridge(b, 200, 120, PAL.MTN, 37, 0.55, 90); }),
    hill: layer(b => {
      shape(b, 0, 60, W, 230, (x, y) => y > 196 - 70 * Math.exp(-(((x - 290) / 100) ** 2)) - 8 * fbm(x / 30, 0, 19), (x, y) => ramp([SN[0], SN[1], SN[2]], 0.8 - (y - 120) / 120, x, y));
      factory(b, 290, 131, 1);
      for (let i = 0; i < 30; i++) { const x = Math.floor(nz(i, 70) * W), y = SLOPE(x) - 14 - nz(i, 71) * 26; if (x > 380 || x < 150) pine(b, x, y, 22 + nz(i, 72) * 18, 14 + nz(i, 73) * 6, 2); }
    }),
    mid: layer(b => { for (let i = 0; i < 8; i++) { const x = [150, 186, 262, 300, 352, 384, 424, 468][i]; pine(b, x, SLOPE(x) + 2, 46 + nz(i, 80) * 30, 26 + nz(i, 81) * 10, 1); } }),
    ground: layer(b => {
      snowGround(b, x => SLOPE(x) + 0.8 * Math.sin(x / 17), 15);
      for (let x = 0; x < W; x++) for (const d of [7, 12]) { const y = Math.floor(SLOPE(x)) + d; if (x < 200) put(b, x, y, SN[1]); else if ((x + G_ODD) % 9 < 6) put(b, x, y, SN[3]); }   // the sled's grooves
      // the wooden jump
      const jx = 316, jy = SLOPE(jx);
      shape(b, jx, jy - 30, jx + 44, jy + 14, (x, y) => { const u = (x - jx) / 44; return u >= 0 && u <= 1 && y >= SLOPE(x) - 22 * u * u - 1 && y <= SLOPE(x) + 1; }, (x, y) => { const u = (x - jx) / 44, top = SLOPE(x) - 22 * u * u; return y - top < 3 ? SN[y - top < 1 ? 5 : 4] : ramp(PAL.WOOD, 0.6 - ((x - jx) % 9 < 1 ? 0.3 : 0) - (y - top) / 60, x, y, 0.4); });
      for (let k = 0; k < 2; k++) { const x = jx + 43; rect(b, x, SLOPE(x) - 22, 2, 23, PAL.WOOD[1]); }
    }),
    props: layer(b => {
      // slalom flags
      for (const [x, c] of [[120, PAL.RED], [270, PAL.BLUE], [404, PAL.RED]]) { const y = SLOPE(x); for (let j = 0; j < 22; j++) put(b, x, y - j, j % 6 < 3 ? PAL.RED[3] : 0xffffff), put(b, x + 1, y - j, j % 6 < 3 ? PAL.RED[2] : SN[3]); poly(b, [[x + 2, y - 22], [x + 14, y - 18], [x + 2, y - 14]], c[3]); poly(b, [[x + 2, y - 22], [x + 14, y - 18], [x + 2, y - 19]], c[4]); }
      // the low log gate ahead: duck!
      const gx = 438, gy = SLOPE(gx);
      rect(b, gx - 2, gy - 40, 5, 42, PAL.WOOD[2]); rect(b, gx - 2, gy - 40, 2, 42, PAL.WOOD[4]); rect(b, gx + 34, gy - 34, 5, 44, PAL.WOOD[1]);
      lit(b, PAL.WOOD, 4, m => capsule(b, gx - 10, gy - 30, gx + 48, gy - 22, 5, 5, m)); shape(b, gx - 12, gy - 40, gx + 50, gy - 20, (x, y) => { const cy = gy - 30 + (x - gx + 10) / 58 * 8; return y < cy - 2 && y > cy - 8 + 2 * nz(x >> 2, 4) && x > gx - 12 && x < gx + 50; }, (x, y) => SN[4 + (nz(x, y) > 0.5 ? 1 : 0)]);
      rect(b, gx + 6, gy - 60, 26, 14, PAL.GOLD[4]); rect(b, gx + 6, gy - 60, 26, 1, PAL.GOLD[5]); rect(b, gx + 18, gy - 46, 2, 20, PAL.WOOD[2]);
    }),
    aval: layer(b => {
      // the avalanche: a rolling wall of snow, each billow a lit ball, the front ones painted last
      const edge = y => 96 - (y - 150) * 0.2 + 12 * fbm(y / 22, 1, 95), top = x => 84 - x * 0.12 - 10 * fbm(x / 16, 2, 96);
      const T = [SN[0], SN[1], SN[2], SN[3], SN[4], SN[5]];
      shape(b, 0, 40, 130, H, (x, y) => x < edge(y) - 8 && y > top(x) + 6, (x, y) => ramp(T, 0.45 + (fbm(x / 12, y / 12, 97) - 0.5) * 0.7, x, y, 0.8));
      const balls = [];
      for (let i = 0; i < 70; i++) { const cy = 70 + nz(i, 91) * 205, r = 9 + nz(i, 92) * 15, back = nz(i, 90); balls.push([edge(cy) - 4 - back * back * 70, cy, r]); }
      for (let i = 0; i < 14; i++) { const cx = nz(i, 85) * 96; balls.push([cx, top(cx) + 8, 9 + nz(i, 86) * 9]); }
      balls.sort((p, q) => p[0] - q[0]);
      for (const [cx, cy, r] of balls) shape(b, cx - r, cy - r, cx + r, cy + r, (x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r, (x, y) => { const l = ((x - cx) * 0.25 + (y - cy) * -0.85) / r, rim = Math.hypot(x - cx, y - cy) / r; return ramp(T, 0.56 + l * 0.42 - (rim > 0.86 && l < 0.2 ? 0.22 : 0), x, y, 0.7); });
      for (let i = 0; i < 8; i++) { const y = 110 + nz(i, 99) * 130, x = edge(y) - 12 - nz(i, 98) * 50; lit(b, PAL.TIN.slice(0, 4), 3, m => oval(b, x, y, 3 + nz(i, 3) * 4, 3 + nz(i, 4) * 3, m)); }
      pine(b, 92, 250, 30, 20, 1);
    })
  })),
  bg(l) { scr(l.sky); glow(420, 60, 44, '#c8dcff', 0.35); scr(l.far); scr(l.hill); glow(292, 81, 16, '#ffd060', 0.5); glow(290, 118, 34, '#ffb040', 0.25); scr(l.mid); },
  behind(l) { scr(l.props); },
  ground(l) {
    scr(l.ground);
    // the sled under the hero, tilted with the slope
    const p = SCENES.sled.hero;
    ctx.save(); ctx.translate(p.x, p.y + 9); ctx.rotate(Math.atan(0.165)); blit(sled(), 0, 0); ctx.restore();
  },
  front(l) {
    const p = SCENES.sled.hero;
    for (let i = 0; i < 16; i++) { const u = i / 16, x = p.x - 22 - u * 60, y = SLOPE(x) - 2 - Math.sin(u * 3.1) * (10 + (i % 3) * 5); ctx.fillStyle = i % 2 ? '#ffffff' : '#cfe0f6'; const s = 1 + (i % 3); ctx.fillRect(Math.round(x), Math.round(y), s, s); }   // spray
    for (const [x, y, w] of [[240, 150, 40], [300, 128, 60], [150, 138, 30], [260, 176, 26], [360, 160, 44]]) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(x, y, w, 1); }   // speed lines
    // a Tick-Tock on skis, launched off the jump
    ctx.save(); ctx.translate(378, 166); ctx.rotate(-0.35); blit(tick(false, true), 0, 0); ctx.fillStyle = '#5ad0ff'; ctx.fillRect(-14, 0, 30, 2); ctx.fillStyle = '#1a1a26'; ctx.fillRect(-14, 2, 30, 1); ctx.restore();
    scr(l.aval);
    for (let i = 0; i < 26; i++) { const y = 70 + hsh(i * 5.7) * 190, x = 100 - (y - 150) * 0.2 + hsh(i * 3.1) * 34 + Math.sin(G.t * 0.1 + i) * 3; ctx.fillStyle = i % 2 ? '#ffffff' : '#cfe0f6'; const s = 1 + (i % 4); ctx.fillRect(Math.round(x), Math.round(y), s, s); }
    M8.bang(146, 118, 0);
    const gx = 438, gy = SLOPE(gx); text('DUCK', gx + 19, gy - 57, '#1a1a26', 1, 'center', null);
  },
  overlay() { fallingSnow(60, 1.6); tip('OUTRUN THE AVALANCHE!  Z: JUMP   DOWN: DUCK', 72); },
  parts: () => []
};
const G_ODD = 0;

// ---- AREA 3: THE SHRINKING ROOM ----
const FLOOR = GROUND, RAIL = FLOOR - 3;
function block(b, x, y, s, ch, col) {                     // a giant alphabet block, top left (x, y)
  shape(b, x, y, x + s, y + s, (px, py) => px >= x && px < x + s && py >= y && py < y + s, (px, py) => { const e = Math.min(px - x, py - y, x + s - px, y + s - py); return e < 3 ? (px - x < 3 || py - y < 3 ? col[4] : col[1]) : e < 5 ? col[2] : ramp([PAL.CREAM[3], PAL.CREAM[4]], 0.5 + (nz(px >> 1, py >> 2) - 0.5), px, py); });
  const G5 = { A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110', C: '01110 10001 10000 10000 10000 10001 01110', T: '11111 00100 00100 00100 00100 00100 00100', O: '01110 10001 10001 10001 10001 10001 01110', Y: '10001 10001 01010 00100 00100 00100 00100' }[ch].split(' ');
  const k = Math.floor((s - 12) / 7), ox = x + Math.floor((s - 5 * k) / 2), oy = y + Math.floor((s - 7 * k) / 2);
  G5.forEach((row, r) => { for (let c = 0; c < 5; c++) if (row[c] === '1') { rect(b, ox + c * k, oy + r * k, k, k, col[3]); rect(b, ox + c * k, oy + r * k, k, 1, col[4]); } });
  rect(b, x - 1, y - 1, s + 2, 1, OUTI); rect(b, x - 1, y + s, s + 2, 1, OUTI); rect(b, x - 1, y, 1, s, OUTI); rect(b, x + s, y, 1, s, OUTI);
}
SCENES.toyroom = {
  name: 'AREA 3: THE SHRINKING ROOM', hero: { x: 196, y: RAIL - 15 }, score: 21400, weapon: 'hmg', ammo: 118,
  build: memo(() => ({
    wall: layer(b => {
      // wallpaper: warm stripes with little stars
      shape(b, 0, 0, W, H, () => true, (x, y) => { const s = Math.floor(x / 24) % 2; const base = s ? P('#3a2a5a', '#4a3470', '#5a3e82') : P('#42305f', '#54397a', '#66468e'); return ramp(base, 0.75 - y / 420 + (nz(x >> 1, y >> 1) - 0.5) * 0.2, x, y); });
      for (let j = 0; j < 8; j++) for (let i = 0; i < 20; i++) { const x = 12 + i * 24, y = 14 + j * 30 + (i % 2) * 15; put(b, x, y, PAL.GOLD[3]); put(b, x - 1, y, PAL.GOLD[2]); put(b, x + 1, y, PAL.GOLD[2]); put(b, x, y - 1, PAL.GOLD[2]); put(b, x, y + 1, PAL.GOLD[2]); }
      // the giant window, night and snow outside
      const wx = 18, wy = 44, ww = 132, wh = 150;
      shape(b, wx, wy, wx + ww, wy + wh, () => true, (x, y) => ramp(PAL.NIGHT.concat([PAL.SKY[3]]), 0.2 + (y - wy) / wh * 0.8, x, y));
      for (let i = 0; i < 40; i++) { const x = wx + nz(i, 110) * ww, y = wy + nz(i, 111) * wh; put(b, x, y, 0xffffff); if (i % 4 === 0) put(b, x + 1, y, SN[3]); }
      moon(b, wx + 100, wy + 34, 13);
      shape(b, wx, wy + wh - 40, wx + ww, wy + wh, (x, y) => y > wy + wh - 22 - 12 * fbm(x / 30, 0, 113), (x, y) => ramp([SN[0], SN[1], SN[2]], 0.6, x, y));
      for (let i = 0; i < 5; i++) pine(b, wx + 10 + i * 27, wy + wh - 12 - (i % 2) * 6, 26 + (i % 3) * 8, 16, 2);
      shape(b, wx, wy + wh - 16, wx + ww, wy + wh, (x, y) => y > wy + wh - 9 - 5 * fbm(x / 14, 2, 114), () => SN[4]);          // snow on the sill outside
      for (const [x, y, w, h] of [[wx - 6, wy - 6, ww + 12, 6], [wx - 6, wy + wh, ww + 12, 8], [wx - 6, wy, 6, wh], [wx + ww, wy, 6, wh], [wx + ww / 2 - 2, wy, 4, wh], [wx, wy + wh / 2 - 2, ww, 4]])
        shape(b, x, y, x + w, y + h, () => true, (px, py) => ramp(PAL.CREAM, 0.7 - (py - y) / (h + 20) - (px - x > w - 2 ? 0.4 : 0), px, py));
      rect(b, wx - 10, wy + wh + 8, ww + 20, 3, PAL.CREAM[1]);
      // the upper shelf with giant books and a ball
      shape(b, 190, 120, W, 131, () => true, (x, y) => ramp(PAL.WOOD, y < 122 ? 0.95 : 0.55 - (y - 122) / 30 + (nz(x >> 3, 5) - 0.5) * 0.15, x, y, 0.4));
      rect(b, 190, 131, W - 190, 2, PAL.WOOD[0]); shape(b, 190, 133, W, 150, (x, y) => true, (x, y) => (y - 133) < 14 - (x % 3) && bay(x, y) > (y - 133) / 16 ? PAL.PURP[0] : NONE);
      let bx = 300; for (const [w, h, col, tilt] of [[20, 78, PAL.RED, 0], [16, 66, PAL.TEAL, 0], [24, 84, PAL.BLUE, 0], [18, 70, PAL.GOLD, 0], [22, 76, PAL.PURP, 0], [18, 62, PAL.RED, 0], [26, 80, PAL.TEAL, 0], [20, 72, PAL.BLUE, 0]]) {
        shape(b, bx, 120 - h, bx + w, 120, () => true, (x, y) => ramp(col, 0.25 + (x - bx) / w * 0.35 + (x - bx < 2 ? 0.3 : 0), x, y, 0.5));
        rect(b, bx + 2, 120 - h + 8, w - 4, 3, PAL.GOLD[3]); rect(b, bx + 2, 120 - 14, w - 4, 2, PAL.GOLD[3]); rect(b, bx + (w >> 1) - 1, 120 - h + 18, 3, h - 42, mixI(col[4], 0xffffff, 0.3)); rect(b, bx + w - 1, 120 - h, 1, h, col[0]);
        bx += w + 1;
      }
      lit(b, PAL.RED, 12, m => oval(b, 240, 96, 26, 25, m), { amb: 0.6 }); shape(b, 214, 71, 266, 121, (x, y) => (x - 240) ** 2 / 676 + (y - 96) ** 2 / 625 <= 1 && Math.abs(y - 96 + (x - 240) * 0.2) < 5, (x, y) => ramp([PAL.GOLD[2], PAL.GOLD[4], PAL.GOLD[5]], 0.75 - (x - 214) / 70, x, y));
      rect(b, 196, 133, 5, 20, PAL.WOOD[1]); rect(b, 430, 133, 5, 20, PAL.WOOD[1]);
    }),
    bear: layer(b => {
      const F = PAL.FUR, g = { depth: 16, amb: 0.5, gain: 0.8, dither: 1, grain: (x, y) => (fbm(x / 3, y / 3, 121) - 0.5) * 0.35 };
      lit(b, F, 16, m => { oval(b, 338, 250, 24, 16, m); oval(b, 446, 250, 24, 16, m); }, g);                               // legs
      lit(b, F, 16, m => oval(b, 392, 212, 50, 46, m), g);
      lit(b, F, 12, m => { oval(b, 344, 200, 13, 24, m); oval(b, 440, 200, 13, 24, m); }, g);                               // arms
      lit(b, F, 8, m => { oval(b, 362, 126, 11, 11, m); oval(b, 422, 126, 11, 11, m); }, g);                                // ears
      lit(b, F, 16, m => oval(b, 392, 152, 35, 31, m), g);
      oval(b, 362, 126, 5, 5, F[5]); oval(b, 422, 126, 5, 5, F[5]);
      lit(b, [F[3], F[4], F[5], PAL.CREAM[3], PAL.CREAM[4]], 8, m => oval(b, 386, 163, 15, 11, m)); oval(b, 384, 158, 4, 3, OUTI); put(b, 383, 157, 0xffffff); line(b, 384, 161, 384, 166, OUTI); line(b, 377, 164, 380, 167, OUTI); line(b, 380, 167, 384, 166, OUTI); line(b, 384, 166, 388, 167, OUTI); line(b, 388, 167, 391, 164, OUTI);
      for (const ex of [374, 400]) { oval(b, ex, 146, 3.5, 3.5, OUTI); put(b, ex - 1, 145, 0xffffff); put(b, ex - 2, 145, 0xffffff); }
      lit(b, [F[3], F[4], F[5], PAL.CREAM[3], PAL.CREAM[4]], 8, m => oval(b, 386, 220, 24, 22, m));                          // tummy
      lit(b, PAL.RED, 4, m => { shape(b, 356, 176, 428, 192, (x, y) => Math.abs(y - 183 - Math.sin((x - 356) / 23) * 2) < 6, m); rect(b, 410, 186, 13, 34, m); });       // scarf
      for (let i = 0; i < 6; i++) rect(b, 360 + i * 12, 178, 5, 12, PAL.CREAM[4]); rect(b, 410, 216, 13, 2, PAL.CREAM[4]);
      for (const fx of [338, 446]) lit(b, [F[3], F[4], F[5], PAL.CREAM[3], PAL.CREAM[4]], 5, m => oval(b, fx, 252, 12, 9, m));
    }),
    props: layer(b => {
      // the giant pencil leaning on the shelf
      { const x0 = 322, y0 = FLOOR - 2, x1 = 284, y1 = 134, L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
        shape(b, 260, 120, 340, FLOOR, (x, y) => { const t = (x - x0) * ux + (y - y0) * uy, n = (x - x0) * -uy + (y - y0) * ux; return t >= 0 && t <= L && Math.abs(n) <= (t < 12 ? t * 0.5 : 6); },
          (x, y) => { const t = (x - x0) * ux + (y - y0) * uy, n = (x - x0) * -uy + (y - y0) * ux; return t < 4 ? OUTI : t < 12 ? PAL.CREAM[n < 0 ? 4 : 2] : t > L - 9 ? (n < -1 ? I('#ffb0c4') : I('#e07a98')) : t > L - 14 ? PAL.TIN[n < 0 ? 4 : 2] : n < -2 ? PAL.GOLD[5] : n < 2 ? PAL.GOLD[4] : PAL.GOLD[2]; }); }
      // blocks
      block(b, 22, FLOOR - 40, 40, 'T', PAL.RED); block(b, 64, FLOOR - 40, 40, 'O', PAL.BLUE); block(b, 42, FLOOR - 80, 40, 'Y', PAL.GOLD);
      // the track: wooden rails and sleepers, then a ramp up onto a giant book
      for (let x = 100; x < W; x++) { const up = x > 372 ? Math.min(26, (x - 372) * 0.42) : 0, y = RAIL - up; rect(b, x, y, 1, 2, PAL.WOOD[5]); rect(b, x, y + 2, 1, 1, PAL.WOOD[2]); if (x % 10 < 4) rect(b, x, y + 3, 1, 3, PAL.WOOD[3]); if (up > 0 && x % 20 < 3) rect(b, x, y + 3, 1, up, PAL.WOOD[2]); }
      shape(b, 434, FLOOR - 26, W, FLOOR, () => true, (x, y) => y < FLOOR - 23 || y > FLOOR - 4 ? ramp(PAL.TEAL, 0.5, x, y) : (y % 3 === 0 ? PAL.CREAM[2] : PAL.CREAM[4]));
    }),
    floor: layer(b => {
      shape(b, 0, FLOOR, W, H, () => true, (x, y) => { const d = y - FLOOR; return d < 2 ? PAL.WOOD[5] : d < 4 ? PAL.WOOD[4] : d > 30 ? ramp(PAL.WOOD, 0.12, x, y) : ramp(PAL.WOOD, 0.62 - d / 70 + (fbm(x / 40, y / 2.5, 131) - 0.5) * 0.4, x, y, 0.5); });
      rect(b, 0, FLOOR + 30, W, 1, PAL.WOOD[0]);
    }),
    front: layer(b => {
      for (const [x, r, col] of [[20, 13, PAL.TEAL], [48, 9, PAL.RED], [452, 14, PAL.PURP], [424, 8, PAL.GOLD]]) { lit(b, col, r, m => oval(b, x, 268 - r, r, r, m), { amb: 0.55 }); put(b, x - r / 2.4, 268 - r - r / 2.4, 0xffffff); put(b, x - r / 2.4 + 1, 268 - r - r / 2.4, 0xffffff); put(b, x - r / 2.4, 268 - r - r / 2.4 + 1, 0xffffff); }
    }, true)
  })),
  bg(l) { scr(l.wall); glow(118, 78, 46, '#c8dcff', 0.3); scr(l.bear); },
  behind(l) {
    scr(l.props);
    blit(drummer(true), 62, FLOOR - 80); M8.bang(58, FLOOR - 128, 0);
    blit(whirly(false), 330, FLOOR);
    blit(drummer(false), 458, FLOOR - 26);
    // the paper plane and its glide path
    const px = 166, py = 92;
    ctx.fillStyle = '#1a1a26'; ctx.beginPath(); ctx.moveTo(px - 1, py - 1); ctx.lineTo(px + 31, py + 9); ctx.lineTo(px + 3, py + 17); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(px + 1, py + 1); ctx.lineTo(px + 28, py + 9); ctx.lineTo(px + 8, py + 9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c0d4ee'; ctx.beginPath(); ctx.moveTo(px + 8, py + 9); ctx.lineTo(px + 28, py + 9); ctx.lineTo(px + 4, py + 15); ctx.closePath(); ctx.fill();
    for (let i = 1; i < 12; i++) { const u = i / 12; ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(Math.round(px + 34 + u * 120), Math.round(py + 12 + u * u * 52), 3, 1); }
  },
  ground(l) {
    scr(l.floor);
    blit(wagon(), 196, RAIL); blit(loco(), 250, RAIL);
    for (let i = 0; i < 5; i++) { const u = (G.t / 50 + i / 5) % 1, r = 3 + u * 6; ctx.fillStyle = 'rgba(255,255,255,' + (0.8 * (1 - u)).toFixed(2) + ')'; ctx.fillRect(Math.round(264 - u * 30 - r), Math.round(RAIL - 42 - u * 30 - r), Math.round(r * 2), Math.round(r * 1.6)); }
  },
  front(l) {
    tracer(244, RAIL - 35); tracer(286, RAIL - 35);
    scr(l.front);
  },
  overlay() {
    for (let i = 0; i < 26; i++) { const t = G.t + i * 97, x = (hsh(i * 3.7) * W + t * 0.05) % W, y = 50 + hsh(i * 9.1) * 170 + Math.sin(t * 0.02 + i) * 6; ctx.fillStyle = 'rgba(255,236,180,0.5)'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); }
    tip("YOU'RE TOY-SIZED! RIDE THE TOY TRAIN!", 72);
  },
  parts: () => burst(330, FLOOR - 16, [[-14, -8, '#30a09c'], [12, -14, '#ffe066'], [-9, 8, '#e24a40'], [16, 4, '#f8e4bc']])
};

// ---- FINAL AREA: THE MUSIC BOX HALL ----
function gear(b, cx, cy, R, n, cols, rot = 0) {
  shape(b, cx - R - 5, cy - R - 5, cx + R + 5, cy + R + 5, (x, y) => { const d = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx) + rot; return d <= R + (Math.sin(a * n) > 0.1 ? 4 : 0) && d > R * 0.22 && !(d > R * 0.42 && d < R * 0.74 && Math.sin(a * 5) > 0.25); },
    (x, y) => { const d = Math.hypot(x - cx, y - cy); return ramp(cols, 0.55 - ((x - cx) + (y - cy)) / (R * 3.2) + (d > R * 0.9 ? -0.12 : 0), x, y, 0.6); });
}
SCENES.boss = {
  name: 'FINAL AREA: THE MUSIC BOX HALL', noBanner: true, hero: { x: 132, y: GROUND, muzzle: 3 }, score: 38650, weapon: 'hmg', ammo: 96,
  build: memo(() => ({
    wall: layer(b => {
      shape(b, 0, 0, W, GROUND, () => true, (x, y) => { const row = Math.floor(y / 8), bx = (x + (row % 2) * 9) % 18; return bx === 0 || y % 8 === 0 ? PAL.NIGHT[0] : ramp(P('#1c1640', '#281e54', '#342868', '#40327c'), 0.42 + (nz((x + (row % 2) * 9) / 18 | 0, row) - 0.5) * 0.5 - y / 900, x, y, 0.5); });
      const GC = P('#3a2412', '#5a3a16', '#80581c', '#a87c26', '#c8a03a');
      gear(b, 60, 96, 46, 14, GC, 0.2); gear(b, 132, 62, 26, 9, GC, 0.5); gear(b, 430, 80, 38, 12, GC, 0.1); gear(b, 366, 44, 20, 8, GC, 0.9);
      // three tall arched windows
      for (const wx of [184, 244, 304]) {
        shape(b, wx - 3, 44, wx + 37, 152, (x, y) => y > 64 || (x - wx - 17) ** 2 + (y - 64) ** 2 <= 400, PAL.NIGHT[0]);
        shape(b, wx, 47, wx + 34, 149, (x, y) => y > 64 || (x - wx - 17) ** 2 + (y - 64) ** 2 <= 289, (x, y) => y > 132 - 6 * fbm(x / 9, 0, wx) ? SN[1 + (y > 138 ? 1 : 0)] : ramp(PAL.NIGHT.concat([PAL.SKY[3], PAL.SKY[4]]), (y - 40) / 110, x, y));
        for (let i = 0; i < 9; i++) put(b, wx + 2 + nz(i, wx) * 30, 52 + nz(i, wx + 1) * 70, 0xffffff);
        rect(b, wx + 16, 47, 2, 102, PAL.NIGHT[0]); rect(b, wx, 96, 34, 2, PAL.NIGHT[0]); rect(b, wx - 5, 149, 44, 4, SN[4]);
      }
      // the conveyor of stolen presents
      rect(b, 0, 172, W, 6, PAL.TIN[1]); rect(b, 0, 172, W, 1, PAL.TIN[3]); for (let x = 4; x < W; x += 12) rect(b, x, 174, 6, 2, PAL.TIN[0]);
      for (let x = 20; x < W; x += 86) { rect(b, x, 178, 4, 54, PAL.NIGHT[1]); rect(b, x, 178, 1, 54, PAL.TIN[1]); }
      let i = 0; for (const x of [14, 46, 92, 150, 176, 232, 262]) { const col = [PAL.RED, PAL.TEAL, PAL.BLUE, PAL.GOLD, PAL.PURP][i % 5], w = 14 + (i % 3) * 4, h = 10 + (i * 7 % 3) * 4; i++;
        shape(b, x, 172 - h, x + w, 172, () => true, (px, py) => ramp(col, 0.62 - (px - x) / w * 0.3, px, py, 0.5)); rect(b, x + (w >> 1) - 1, 172 - h, 3, h, 0xfff3d6); rect(b, x, 172 - (h >> 1) - 1, w, 2, 0xfff3d6); oval(b, x + (w >> 1), 172 - h - 2, 3, 2, 0xfff3d6); }
      // bunting
      for (let x = 0; x < W; x += 16) { const y = 30 + Math.round(Math.sin(x / 480 * Math.PI) * 10 * -1) + 10; poly(b, [[x, y], [x + 14, y], [x + 7, y + 11]], [PAL.RED[3], PAL.GOLD[4], PAL.TEAL[3], PAL.CREAM[4]][(x / 16) % 4]); rect(b, x, y - 1, 16, 1, PAL.NIGHT[0]); }
    }),
    floor: layer(b => {
      shape(b, 0, GROUND, W, H, () => true, (x, y) => { const d = y - GROUND; if (d < 2) return PAL.CREAM[4]; if (d < 4) return PAL.CREAM[1]; const v = d < 10 ? 0 : d < 19 ? 1 : d < 30 ? 2 : 3, u = Math.floor(x / 24); return ramp((u + v) % 2 ? P('#4a1626', '#6a2030', '#8a2c3c') : P('#a88860', '#c8a878', '#e4c898'), 0.85 - d / 50, x, y, 0.5); });
    }),
    front: layer(b => {
      let i = 0; for (const [x, w, h] of [[-6, 34, 26], [22, 22, 16], [440, 30, 22], [462, 26, 34]]) { const col = [PAL.BLUE, PAL.RED, PAL.TEAL, PAL.GOLD][i++];
        shape(b, x, 270 - h, x + w, 270, () => true, (px, py) => ramp(col, 0.66 - (px - x) / w * 0.3, px, py, 0.5)); rect(b, x + (w >> 1) - 2, 270 - h, 4, h, 0xfff3d6); rect(b, x, 270 - (h >> 1) - 1, w, 3, 0xfff3d6); oval(b, x + (w >> 1) - 4, 270 - h - 2, 4, 3, 0xfff3d6); oval(b, x + (w >> 1) + 4, 270 - h - 2, 4, 3, 0xfff3d6);
        rect(b, x - 1, 269 - h, w + 2, 1, OUTI); rect(b, x - 1, 270 - h, 1, h, OUTI); rect(b, x + w, 270 - h, 1, h, OUTI); }
    }, true)
  })),
  bg(l) {
    scr(l.wall);
    for (const lx of [112, 240, 404]) {                                                        // hanging lamps
      ctx.fillStyle = '#0a0e28'; ctx.fillRect(lx, 0, 1, 52); ctx.fillRect(lx - 7, 52, 15, 5); ctx.fillStyle = '#fff0b0'; ctx.fillRect(lx - 5, 57, 11, 2);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,220,130,0.07)'; ctx.beginPath(); ctx.moveTo(lx - 6, 58); ctx.lineTo(lx + 6, 58); ctx.lineTo(lx + 70, GROUND); ctx.lineTo(lx - 70, GROUND); ctx.closePath(); ctx.fill(); ctx.restore();
      glow(lx, 60, 26, '#ffd880', 0.5);
    }
  },
  behind(l) {
    const bx = 356;
    ctx.fillStyle = 'rgba(10,8,30,0.4)'; ctx.fillRect(bx - 48, GROUND - 1, 96, 4);
    blit(king(), bx, GROUND);
    glow(bx - 52, GROUND - 13, 13, '#ff6a50', 0.55);
    // the tin drummer he has just thrown, and where it will land
    for (let i = 1; i < 10; i++) { const u = i / 10; ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(Math.round(bx + 36 - u * 150), Math.round(GROUND - 150 + u * u * 104 - Math.sin(u * 3.14) * 30), 2, 2); }
    ctx.save(); ctx.translate(262, 130); ctx.rotate(-0.7); blit(drummer(false, true), 0, 18); ctx.restore();
    M8.ring(206, GROUND + 2, 20, false);
    // the tune leaking out of the box
    const note = (x, y, c) => { ctx.fillStyle = '#1a1a26'; ctx.fillRect(x - 1, y - 9, 4, 11); ctx.fillRect(x - 4, y - 1, 6, 5); ctx.fillStyle = c; ctx.fillRect(x, y - 8, 2, 8); ctx.fillRect(x - 3, y, 4, 3); ctx.fillRect(x + 2, y - 8, 3, 2); };
    note(446, 150, '#ffe066'); note(462, 126, '#8be0f0'); note(442, 104, '#ff8ad0');
  },
  ground(l) { scr(l.floor); },
  front(l) {
    tracer(180, GROUND - 20); tracer(214, GROUND - 21); tracer(252, GROUND - 19);
    // arrow at the weak spot
    const ax = 304, ay = GROUND - 44 + Math.round(Math.sin(G.t / 8) * 2);
    ctx.fillStyle = '#1a1a26'; ctx.fillRect(ax - 4, ay - 11, 9, 9); ctx.fillRect(ax - 7, ay - 3, 15, 3); ctx.fillRect(ax - 5, ay, 11, 2); ctx.fillRect(ax - 3, ay + 2, 7, 2); ctx.fillRect(ax - 1, ay + 4, 3, 2);
    ctx.fillStyle = '#ffe066'; ctx.fillRect(ax - 2, ay - 9, 5, 7); ctx.fillRect(ax - 5, ay - 2, 11, 2); ctx.fillRect(ax - 3, ay, 7, 2); ctx.fillRect(ax - 1, ay + 2, 3, 2);
    scr(l.front);
  },
  overlay() {
    ctx.fillStyle = 'rgba(8,10,20,0.62)'; ctx.fillRect(134, 34, 212, 20);
    text('JACK-IN-THE-BOX KING', 140, 38, '#ff6b4a', 1, 'left'); text('74%', 340, 38, '#ffffff', 1, 'right');
    ctx.fillStyle = '#3a1410'; ctx.fillRect(140, 47, 200, 3); ctx.fillStyle = '#ff9a3a'; ctx.fillRect(140, 47, 148, 3);
    tip('SHOOT THE CRANK TO JAM HIS TUNE!', 62);
  },
  parts: () => [{ type: 'flash', x: 300, y: GROUND - 15, life: 3, max: 5, size: 7 }].concat([[-6, -8], [5, -10], [-9, 4], [3, 7]].map(([dx, dy]) => ({ type: 'spark', x: 300 + dx, y: GROUND - 15 + dy, vx: 0, vy: 0, life: 10, max: 16, size: 1, c: '#ffe066' })))
};

// ---- the cast sheet (one frame: every toy robot, the rescues and the rides, with name plates) ----
SCENES.cast = {
  name: '', hero: { x: 30, y: 212, hidden: false }, score: 0, weapon: 'pistol', ammo: 0, noHud: true,
  build: memo(() => ({ bg: layer(b => { shape(b, 0, 0, W, H, () => true, (x, y) => ramp(PAL.NIGHT, 0.2 + y / 400, x, y)); snowGround(b, x => 214, 44); }) })),
  bg(l) { scr(l.bg); },
  behind() {
    const y = 214, names = [];
    const put2 = (sp, x, n, c, dy) => { blit(sp, x, y + 1); names.push([x, n, c, dy]); };
    put2(tick(false, false), 34, 'TICK-TOCK', '#f8846a', 0);
    put2(flurry(true), 96, 'FLURRY', '#66ccba', 0); M8.bang(94, y - 50, 0);
    put2(drummer(false), 158, 'TIN DRUMMER', '#78a4ec', 0);
    put2(whirly(false), 222, 'WHIRLY', '#ffe066', 0);
    blit(gift(0), 272, y + 1); blit(gift(1), 296, y + 1); blit(gift(2), 320, y + 1); names.push([296, 'THE PETS', '#ff8ad0', 0]);
    blit(king(), 410, y + 1); names.push([410, 'JACK-IN-THE-BOX KING', '#ff6b4a', 0]);
    ctx.save(); ctx.translate(236, 136); blit(sled(), 0, 0); ctx.restore(); text('SLED', 236, 144, '#ffc2a4', 1, 'center');
    blit(wagon(), 110, 138); blit(loco(), 164, 138); ctx.fillStyle = '#d8a45c'; ctx.fillRect(84, 138, 116, 2); text('TOY TRAIN', 140, 144, '#ffc2a4', 1, 'center');
    for (const [x, n, c] of names) text(n, x, 226, c, 1, 'center');
    text('THE TOY ROBOTS: EACH HAS A WIND-UP KEY.', 16, 46, '#ffe066', 1, 'left');
    text('YELLOW EYES AND A RED ! MEAN: WATCH OUT!', 16, 60, '#ffffff', 1, 'left');
    text('YOUR RIDES', 140, 76, '#ffe066', 1, 'center');
  },
  ground() {}, front() {}, overlay() {}, parts: () => []
};

// ------------------------------------------------------------------------------------------------------ the fixture
M10P.scene = key => {
  const S = SCENES[key], hsb = S.hero;
  LEVELS.push({
    mission: 'MISSION 10', title: 'WINTER TOY WORKS', end: 6400, heroStart: 120, freedLabel: 'PETS RESCUED',
    sections: [{ x: 0, name: S.name }], terrain: null, plats: [], spawns: [], pows: [], props: [], locks: [], music: 'main', bossMusic: 'boss',
    load() { G.big = null; },
    update() {
      const p = G.p;
      Object.assign(p, { x: hsb.x, y: hsb.y, vx: 0, vy: 0, onGround: true, onPlat: null, facing: 1, aim: 'fwd', crouch: !!hsb.crouch, knife: 0, muzzle: hsb.muzzle || 0,
        weapon: S.weapon, ammo: S.ammo, bombs: 10, hearts: 3, inv: 0, dead: 0, kb: 0, ride: null, hidden: key === 'cast' });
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
