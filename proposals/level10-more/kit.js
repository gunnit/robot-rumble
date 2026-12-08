'use strict';
// =====================================================================================================================
// MISSION 10, second proposal KIT: MORE TOY ROBOTS and THE KING'S NEW SHOW. Screenshot fixtures painted by the real
// engine in the real Mission 10. NOT game content: nothing here is in src/manifest.json and nothing here plays.
// Load it after the game, then ONE scene file (village | sled | playroom | king1 | king2 | king3 | cast):
//   export RR_GAME=$PWD
//   node tools/harness/harness.mjs render --level 10 --x 1400 --frames 240 --hero 0 --god --scale 2 \
//     --extra proposals/level10-more/kit.js --extra proposals/level10-more/village.js --out proposals/level10-more/village.png
// The x and the frames of every scene are in notes.md. Deterministic: no Math.random / rand.
// A scene removes the real robots it does not want, pins the hero's pose and adds mock robots (ENEMY_TYPES.m10xmock:
// they do nothing and only paint themselves), so scenery, hero, HUD, font and sizes are the game's own.
// =====================================================================================================================
var M10X = {};
{
const Math = globalThis.Math;
const PX = M8.px, { rect, oval, poly, line, capsule, shape } = PX, dot = PX.put;
const I = M8.I, OUTI = M8.OUTI, memo = M8.memo;
const PAL = M10.PAL, lit = M10.lit, sprite = M10.sprite, S = M10.spr, blit = M10.put, pxl = M10.pxLine;
const SN = PAL.SNOW, YEL = I('#ffe063'), CYAN = I('#6fe8ff'), WHITE = 0xffffff;
const cache = {};
const keyed = (name, f) => (...a) => { const k = name + ':' + a.join(','); return cache[k] || (cache[k] = f(...a)); };

// ------------------------------------------------------------------------------------------------------- small parts
function key(b, x, y) {                                 // the wind-up key on every toy robot's back (as in the kit)
  rect(b, x, y, 4, 2, PAL.GOLD[3]); rect(b, x + 3, y - 3, 2, 8, PAL.GOLD[3]); rect(b, x + 5, y - 4, 3, 2, PAL.GOLD[4]); rect(b, x + 5, y + 4, 3, 2, PAL.GOLD[2]);
  rect(b, x + 7, y - 3, 1, 2, PAL.GOLD[4]); rect(b, x + 7, y + 3, 1, 2, PAL.GOLD[2]); dot(b, x + 3, y - 3, PAL.GOLD[5]);
}
function eyes(b, x, y, warn) {                          // two lamp eyes; yellow = about to attack
  const c = warn ? YEL : CYAN, d = warn ? I('#a86a00') : I('#0e4c6c');
  for (const ex of [x, x + 5]) { rect(b, ex, y, 3, 3, c); dot(b, ex, y + 1, d); dot(b, ex + 2, y, WHITE); }
  if (warn) { line(b, x - 1, y - 3, x + 2, y - 2, OUTI); line(b, x + 4, y - 2, x + 7, y - 3, OUTI); }
}
function eyes2(b, x, y, warn) {                         // the same lamps, one pixel smaller (small faces)
  const c = warn ? YEL : CYAN;
  rect(b, x, y, 2, 2, c); rect(b, x + 3, y, 2, 2, c); dot(b, x + 1, y, WHITE); dot(b, x + 4, y, WHITE);
}

// ------------------------------------------------------------------------------------------------- the new toy robots
// Every one is painted facing LEFT with its origin between its feet, like the cast of src/level10_kit.js.

// SKID, the wind-up penguin. pose 0 = waddling, 1 = warning (flippers up, yellow eyes), 2 = sliding on its belly
const skid = keyed('skid', pose => sprite(52, 42, 26, 36, b => {
  if (pose === 2) {
    lit(b, PAL.BLUE, 5, m => { oval(b, 2, -8, 13, 7, m); oval(b, -12, -10, 6, 6, m); });
    lit(b, PAL.CREAM, 2, m => oval(b, 1, -3, 11, 3, m));
    oval(b, -14, -8, 4, 3.6, PAL.CREAM[4]);
    eyes(b, -18, -13, true);
    poly(b, [[-17, -7], [-24, -5], [-17, -3]], PAL.GOLD[3]); line(b, -17, -5, -22, -5, PAL.GOLD[1]);
    rect(b, 13, -12, 6, 2, PAL.GOLD[3]); rect(b, 14, -7, 6, 2, PAL.GOLD[2]);
    capsule(b, -2, -13, 7, -17, 2, 1.5, PAL.BLUE[1]);
    rect(b, -10, -16, 4, 2, PAL.RED[3]); rect(b, -7, -18, 8, 2, PAL.RED[3]); rect(b, 0, -20, 5, 2, PAL.RED[4]);
    rect(b, 6, -18, 2, 4, PAL.GOLD[3]); rect(b, 4, -20, 6, 2, PAL.GOLD[4]); dot(b, 4, -20, PAL.GOLD[5]);
  } else {
    const warn = pose === 1;
    rect(b, -8, -2, 7, 2, PAL.GOLD[3]); rect(b, 1, -2, 7, 2, PAL.GOLD[3]); dot(b, -8, -2, PAL.GOLD[5]); dot(b, 1, -2, PAL.GOLD[5]);
    lit(b, PAL.BLUE, 5, m => { oval(b, 0, -13, 9, 11.5, m); oval(b, -1, -25, 7, 6, m); });
    lit(b, PAL.CREAM, 3, m => oval(b, -2, -11, 5.5, 8.5, m));
    oval(b, -3, -24, 4.6, 4, PAL.CREAM[4]);
    eyes(b, -7, -27, warn);
    poly(b, [[-8, -23], [-14, -21], [-8, -19]], PAL.GOLD[3]); line(b, -8, -21, -12, -21, PAL.GOLD[1]);
    rect(b, -8, -19, 15, 2, PAL.RED[3]); rect(b, -8, -19, 15, 1, PAL.RED[4]); rect(b, 5, -18, 2, 7, PAL.RED[2]);
    if (warn) { capsule(b, -8, -16, -14, -25, 2, 1.5, PAL.BLUE[2]); capsule(b, 7, -16, 13, -25, 2, 1.5, PAL.BLUE[1]); }
    else { capsule(b, -8, -16, -11, -8, 2, 1.5, PAL.BLUE[2]); capsule(b, 7, -16, 10, -8, 2, 1.5, PAL.BLUE[1]); }
    key(b, 8, -12);
  }
}));

// NESTY, the nesting doll: three dolls, one inside the other. size 0 big (red), 1 middle (teal), 2 baby (gold).
// part 0 = the whole doll, 1 = its bottom half standing open, 2 = its top half (origin: the middle of its rim)
const NEST = [[11, 34, 'RED'], [8.5, 26, 'TEAL'], [6.5, 19, 'GOLD']];
const nest = keyed('nest', (size, part, warn) => {
  const [R, H, C] = NEST[size], col = PAL[C], by = -H * 0.36, bry = H * 0.36, hy = -H * 0.76, hr = R * 0.68, hry = H * 0.24;
  const seam = Math.round(H * 0.47), halfAt = y => R * Math.sqrt(Math.max(0, 1 - ((y - by) / bry) ** 2));
  const body = (x, y) => (x / R) ** 2 + ((y - by) / bry) ** 2 <= 1 || (y > -4 && y <= 0 && Math.abs(x) <= R * 0.74);
  const head = (x, y) => (x / hr) ** 2 + ((y - hy) / hry) ** 2 <= 1;
  const face = (b, dy) => {
    oval(b, -1, hy + dy + 0.5, hr * 0.74, hry * 0.72, PAL.CREAM[4]);
    if (size === 2) eyes2(b, -4, Math.round(hy + dy) - 1, warn); else eyes(b, size ? -5 : -6, Math.round(hy + dy) - 2, warn);
    rect(b, -3, Math.round(hy + dy) + (size === 2 ? 2 : 3), size === 2 ? 3 : 4, 1, PAL.RED[1]);
    if (size < 2) { dot(b, -6 + size, Math.round(hy + dy) + 2, PAL.RED[4]); dot(b, 3 - size, Math.round(hy + dy) + 2, PAL.RED[4]); }
  };
  const apron = (b, y0) => {
    lit(b, PAL.CREAM, 2, m => shape(b, -R, y0, R, 0, (x, y) => ((x + 1) / (R * 0.56)) ** 2 + ((y - by - 1) / (bry * 0.62)) ** 2 <= 1 && y >= y0, () => m));
    const fy = Math.round(by + 3);
    if (fy > y0 + 1) { rect(b, -2, fy - 1, 3, 3, PAL.RED[3]); dot(b, -1, fy, PAL.GOLD[4]); dot(b, -3, fy, PAL.TEAL[3]); dot(b, 1, fy, PAL.TEAL[3]); }
  };
  if (part === 2) return sprite(40, 40, 20, 34, b => {
    lit(b, col, 5, m => shape(b, -R - 1, -(H - seam) - 3, R + 1, 0, (x, y) => y <= 0 && (body(x, y - seam) || head(x, y - seam)), () => m));
    face(b, seam);
    const w = Math.round(halfAt(-seam));
    rect(b, -w, -1, w * 2, 1, PAL.GOLD[3]);
  });
  return sprite(40, 50, 20, 44, b => {
    if (part === 1) {
      lit(b, col, 5, m => shape(b, -R - 1, -seam, R + 1, 0, (x, y) => y >= -seam && body(x, y), () => m));
      apron(b, -seam + 2);
      const w = Math.round(halfAt(-seam));
      oval(b, 0, -seam + 1, w - 1, 2, col[0]); rect(b, -w, -seam, w * 2, 1, PAL.GOLD[3]);
    } else {
      lit(b, col, 5, m => shape(b, -R - 1, -H - 3, R + 1, 0, (x, y) => body(x, y) || head(x, y), () => m));
      face(b, 0); apron(b, -H);
      const w = Math.round(halfAt(-seam));
      rect(b, -w, -seam, w * 2, 1, PAL.GOLD[3]);
      key(b, Math.round(R) - 3, Math.round(by) + 2);
    }
  });
});

// SIR SNAP, the nutcracker guard. pose 0 = marching, 1 = his jaw wide open (the warning, and the shot)
const snap = keyed('snap', pose => sprite(48, 66, 24, 60, b => {
  const open = pose === 1;
  rect(b, -6, -4, 5, 4, OUTI); rect(b, 1, -4, 5, 4, OUTI); rect(b, -7, -1, 2, 1, OUTI); dot(b, -5, -4, PAL.TIN[2]); dot(b, 2, -4, PAL.TIN[2]);
  rect(b, -5, -14, 4, 10, PAL.CREAM[4]); rect(b, 1, -14, 4, 10, PAL.CREAM[4]); rect(b, -2, -14, 1, 10, PAL.CREAM[2]); rect(b, 4, -14, 1, 10, PAL.CREAM[2]);
  capsule(b, 7, -26, 8, -17, 1.6, 1.6, PAL.RED[1]);
  lit(b, PAL.RED, 3, m => rect(b, -6, -28, 12, 14, m));
  rect(b, -6, -17, 12, 2, OUTI); rect(b, -1, -17, 2, 2, PAL.GOLD[4]);
  for (const y of [-26, -23, -20]) rect(b, -1, y, 2, 1, PAL.GOLD[4]);
  line(b, -6, -28, 5, -18, PAL.CREAM[4]);
  rect(b, -8, -29, 4, 2, PAL.GOLD[3]); rect(b, 4, -29, 4, 2, PAL.GOLD[3]); dot(b, -8, -29, PAL.GOLD[5]);
  capsule(b, -7, -26, -8, -18, 1.6, 1.6, PAL.RED[2]); rect(b, -10, -18, 3, 3, PAL.CREAM[4]);
  if (open) {
    lit(b, PAL.CREAM, 2, m => rect(b, -6, -41, 12, 7, m));
    rect(b, -7, -34, 11, 6, PAL.RED[0]); for (let i = 0; i < 5; i++) rect(b, -6 + i * 2, -34, 1, 2, WHITE);
    lit(b, PAL.CREAM, 2, m => rect(b, -7, -28, 11, 4, m)); for (let i = 0; i < 5; i++) rect(b, -6 + i * 2, -29, 1, 1, WHITE);
    rect(b, -6, -25, 9, 2, SN[4]);
    eyes(b, -6, -40, true); rect(b, -8, -36, 7, 1, OUTI); dot(b, -9, -35, OUTI);
    capsule(b, 6, -37, 13, -42, 1.5, 1.5, PAL.WOOD[4]);
  } else {
    lit(b, PAL.CREAM, 2, m => rect(b, -6, -39, 12, 11, m));
    rect(b, -6, -32, 9, 2, WHITE); for (let i = 0; i < 4; i++) dot(b, -5 + i * 2, -31, PAL.TIN[1]);
    rect(b, -6, -30, 9, 2, SN[4]); rect(b, -5, -28, 7, 1, SN[3]);
    eyes(b, -6, -38, false); rect(b, -8, -34, 7, 1, OUTI); dot(b, -9, -33, OUTI); dot(b, 2, -34, PAL.RED[4]);
    capsule(b, 6, -36, 12, -24, 1.5, 1.5, PAL.WOOD[4]);
  }
  const hy = open ? -2 : 0;
  lit(b, PAL.BLUE, 3, m => rect(b, -6, -50 + hy, 12, 10, m));
  rect(b, -7, -41 + hy, 14, 2, PAL.GOLD[3]); rect(b, -7, -41 + hy, 14, 1, PAL.GOLD[4]);
  rect(b, -2, -47 + hy, 3, 3, PAL.GOLD[4]); dot(b, -1, -46 + hy, PAL.RED[3]);
  rect(b, -1, -55 + hy, 2, 5, PAL.RED[3]); dot(b, -1, -55 + hy, PAL.RED[5]);
  key(b, 6, -20);
}));
const nut = memo(() => sprite(16, 14, 8, 7, b => { lit(b, PAL.WOOD, 3, m => oval(b, 0, 0, 5, 4, m)); line(b, -4, 0, 4, 0, PAL.WOOD[1]); dot(b, -2, -2, PAL.WOOD[5]); dot(b, -1, -2, PAL.WOOD[5]); }));

// POPPET, the surprise box (the King's little cousin). pose 0 = shut, 1 = rattling (the warning), 2 = sprung open
const poppet = keyed('poppet', pose => sprite(56, 60, 28, 54, b => {
  lit(b, PAL.PURP, 3, m => rect(b, -9, -17, 18, 17, m));
  for (const [cx, cy] of [[-4, -9], [4, -9]]) poly(b, [[cx, cy - 5], [cx + 4, cy], [cx, cy + 5], [cx - 4, cy]], PAL.GOLD[3]);
  dot(b, -4, -9, PAL.RED[3]); dot(b, 4, -9, PAL.TEAL[3]);
  rect(b, -9, -17, 18, 1, PAL.GOLD[4]); rect(b, -9, -1, 18, 1, PAL.PURP[0]);
  rect(b, -13, -9, 4, 2, PAL.TIN[3]); rect(b, -14, -13, 2, 5, PAL.TIN[4]); oval(b, -13, -14, 1.7, 1.7, PAL.RED[3]); dot(b, -14, -15, WHITE);
  if (pose === 0) { rect(b, -10, -20, 20, 3, PAL.PURP[4]); rect(b, -10, -18, 20, 1, PAL.GOLD[3]); }
  else if (pose === 1) {
    poly(b, [[-9, -24], [8, -20], [8, -17], [-9, -17]], PAL.PURP[0]);
    poly(b, [[-11, -28], [10, -23], [10, -20], [-11, -25]], PAL.PURP[4]); line(b, -11, -25, 10, -20, PAL.GOLD[3]);
    eyes(b, -7, -22, true);
  } else {
    rect(b, 9, -36, 3, 19, PAL.PURP[4]); rect(b, 9, -36, 1, 19, PAL.GOLD[3]); rect(b, -9, -18, 18, 1, PAL.PURP[0]);
    for (let i = 0; i < 4; i++) line(b, i % 2 ? -3 : 3, -18 - i * 3, i % 2 ? 3 : -3, -21 - i * 3, i % 2 ? PAL.TIN[4] : PAL.TIN[2]);
    for (let i = 0; i < 6; i++) poly(b, [[-6 + i * 2, -31], [-5 + i * 2, -28], [-4 + i * 2, -31]], i % 2 ? PAL.GOLD[3] : PAL.RED[3]);
    lit(b, PAL.CREAM, 3, m => oval(b, 0, -37, 6, 5.5, m));
    eyes(b, -5, -40, true); rect(b, -4, -35, 7, 1, PAL.RED[1]); dot(b, -4, -36, PAL.RED[1]); dot(b, 2, -36, PAL.RED[1]); oval(b, -1, -37, 1.4, 1.4, PAL.RED[3]);
    poly(b, [[-6, -40], [-12, -49], [-1, -43]], PAL.RED[3]); poly(b, [[6, -40], [11, -50], [1, -43]], PAL.TEAL[3]);
    oval(b, -12, -50, 1.6, 1.6, PAL.GOLD[4]); oval(b, 11, -51, 1.6, 1.6, PAL.GOLD[4]);
  }
}));
// a boxing glove on its spring: the fist to the LEFT, origin at the cuff's middle. big = the King's
const glove = keyed('glove', big => sprite(40, 32, 22, 16, b => {
  const k = big ? 1.5 : 1;
  lit(b, PAL.RED, 4, m => { oval(b, -7 * k, 0, 7 * k, 6 * k, m); rect(b, -6 * k, -5 * k, 6 * k, 10 * k, m); oval(b, -5 * k, 5 * k, 3.4 * k, 2.6 * k, m); });
  rect(b, 0, -5 * k, 3 * k, 10 * k, PAL.CREAM[4]); rect(b, 0, -5 * k, 3 * k, 1, WHITE); rect(b, 0, 5 * k - 1, 3 * k, 1, PAL.CREAM[2]);
  dot(b, -10 * k, -3 * k, WHITE); dot(b, -9 * k, -4 * k, WHITE);
}));

// TINKER, the little mechanic with the big key. pose 0 = running, the key over his shoulder; 1 = winding
const tinker = keyed('tinker', pose => sprite(48, 48, 24, 42, b => {
  rect(b, -4, -2, 3, 2, OUTI); rect(b, 1, -2 - (pose ? 0 : 1), 3, 2, OUTI);
  if (pose === 0) {
    capsule(b, -6, -8, 10, -28, 1.6, 1.6, PAL.GOLD[3]);
    oval(b, 12, -31, 5, 5, PAL.GOLD[3]); oval(b, 12, -31, 2.2, 2.2, PAL.GOLD[0]); dot(b, 10, -34, PAL.GOLD[5]); dot(b, 9, -33, PAL.GOLD[5]);
    rect(b, -10, -7, 4, 2, PAL.GOLD[3]); rect(b, -10, -4, 2, 2, PAL.GOLD[2]); rect(b, -7, -4, 2, 2, PAL.GOLD[2]);
  }
  lit(b, PAL.BLUE, 3, m => rect(b, -5, -11, 10, 9, m));
  rect(b, -3, -11, 2, 3, PAL.TIN[4]); rect(b, 1, -11, 2, 3, PAL.TIN[4]); dot(b, -2, -7, PAL.GOLD[4]); dot(b, 2, -7, PAL.GOLD[4]);
  lit(b, PAL.TIN, 3, m => oval(b, 0, -16, 6, 5, m));
  eyes(b, -5, -18, false); rect(b, -3, -13, 5, 1, PAL.TIN[1]);
  lit(b, PAL.RED, 2, m => rect(b, -6, -23, 11, 3, m)); rect(b, -9, -21, 4, 1, PAL.RED[1]); dot(b, 0, -24, PAL.RED[4]);
  if (pose === 0) capsule(b, -5, -9, -7, -8, 1.5, 1.5, PAL.TIN[3]);
  else {
    rect(b, -13, -22, 2, 20, PAL.GOLD[3]); rect(b, -13, -22, 1, 20, PAL.GOLD[4]);
    oval(b, -12, -26, 5, 5, PAL.GOLD[3]); oval(b, -12, -26, 2.2, 2.2, PAL.GOLD[0]); dot(b, -14, -29, PAL.GOLD[5]);
    capsule(b, -5, -9, -10, -22, 1.5, 1.5, PAL.TIN[3]); capsule(b, -4, -10, -9, -27, 1.5, 1.5, PAL.TIN[4]);
  }
  rect(b, 5, -8, 3, 1, PAL.GOLD[3]); rect(b, 7, -10, 1, 5, PAL.GOLD[4]);
}));
// a toy robot that has wound down: the pile TINKER winds up again
const pile = memo(() => sprite(44, 26, 22, 20, b => {
  lit(b, PAL.RED, 2, m => rect(b, -11, -7, 12, 7, m)); rect(b, -9, -5, 5, 4, PAL.CREAM[3]);
  lit(b, PAL.CREAM, 2, m => rect(b, 3, -9, 10, 8, m)); rect(b, 4, -7, 3, 2, OUTI); rect(b, 9, -7, 3, 2, OUTI); rect(b, 5, -3, 6, 1, PAL.RED[1]);
  for (let i = 0; i < 4; i++) line(b, -15 + i * 2, -1 - (i % 2) * 4, -13 + i * 2, -1 - ((i + 1) % 2) * 4, PAL.TIN[i % 2 ? 4 : 2]);
  oval(b, 15, -3, 3.5, 3.5, PAL.GOLD[3]); oval(b, 15, -3, 1.3, 1.3, PAL.GOLD[0]);
  rect(b, -3, -12, 2, 5, PAL.TIN[3]); rect(b, -4, -14, 4, 3, PAL.RED[2]);
}));

// ------------------------------------------------------------------------------------------------------ the fixtures
const FLOOR = 232;
ENEMY_TYPES.m10xmock = { hp: 999, contact: () => 'none', update() {}, draw(e) { e.paint(e); }, box: e => ({ x: e.x - 1, y: e.y - 1, w: 2, h: 2 }) };
const mock = (x, y, paint) => { const e = makeEnemy({ t: 'm10xmock', x, y }); e.x = x; e.y = y; e.active = true; e.paint = paint; return e; };
const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
const bang = (x, y) => M8.bang(x, y, 0);
const tipAt = (sx, s, c = '#ffe066') => G.texts.push({ x: G.cam.x + sx, y: 84, s, t: 99, c });
const word = (x, y, s, c = '#ffe066') => G.texts.push({ x, y, s, t: 99, c });
// a coil spring from (x0, y0) to (x1, y1), n half turns, w wide
function coil(x0, y0, x1, y1, n, w) {
  let px = x0, py = y0;
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1;
  for (let i = 1; i <= n; i++) {
    const u = i / n, s = i < n ? (i % 2 ? 1 : -1) * w : 0, x = x0 + dx * u - dy / l * s, y = y0 + dy * u + dx / l * s;
    pxl(px, py, x, y, 2, i % 2 ? '#c8ccd8' : '#7c8298');
    px = x; py = y;
  }
}
const speed = (x, y, n, len, c = '#ffffff') => { for (let i = 0; i < n; i++) R(x + (i % 2) * 5, y - i * 4, len - (i % 3) * 4, 1, c); };
const spray = (x, y, dir) => { for (let i = 0; i < 9; i++) R(x + dir * (i * 3 + (i * 7) % 5), y - 1 - ((i * 5) % 7), 2 - (i % 2), 2 - (i % 2), i % 3 ? '#eef6ff' : '#a8bee4'); };
// a ring of eight clicks over a pile: how far TINKER has wound it
function clicks(x, y, lit8) {
  for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI * 2, c = i < lit8 ? '#ffe066' : '#3a3f5c'; R(x + Math.cos(a) * 8 - 1, y + Math.sin(a) * 8 - 1, 3, 3, '#10142a'); R(x + Math.cos(a) * 8, y + Math.sin(a) * 8, 2, 2, c); }
}

// what to do, over the hero's head: JUMP! (arrow up) or DUCK! (arrow down), as Missions 1 and 2 show it
function cue(p, s, up, col = '#ffe066') {
  const x = Math.round(p.x), top = Math.round(p.y) - (p.crouch ? 26 : 34);
  text(s, x, top - 18, col, 1, 'center');
  for (const [o, c] of [[1, '#1a1020'], [0, col]]) { for (let j = 0; j < 4; j++) R(x - j + o, (up ? top - 9 + j : top - 3 - j) + o, j * 2 + 1, 1, c); R(x - 1 + o, (up ? top - 5 : top - 9) + o, 3, 3, c); }
}
// a small burst of four rays (a bonk, a pop)
const burst = (x, y, r, c = '#ffe066') => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.3; pxl(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, x + Math.cos(a) * r, y + Math.sin(a) * r, i % 2 ? 1 : 2, i % 2 ? '#ffffff' : c); } };
// the floor of the music box hall rippling away from a hard landing: a low bump of raised tiles, moving dir (-1 left)
function ripple(x, dir) {
  const hs = [3, 7, 11, 13, 11, 7, 3];
  for (let i = 0; i < hs.length; i++) {
    const px = Math.round(x) + (i - 3) * 4, h = hs[i];
    R(px - 1, FLOOR - h - 1, 6, h + 1, '#1a1020'); R(px, FLOOR - h, 4, h, i % 2 ? '#f4e2b0' : '#b82a34'); R(px, FLOOR - h, 4, 2, '#ffe066'); R(px, FLOOR - h, 1, h, 'rgba(255,255,255,0.35)');
  }
  for (let i = 0; i < 3; i++) R(x - dir * (20 + i * 7), FLOOR - 3 - i * 4, 8 - i * 2, 1, '#ffffff');
  for (let i = 0; i < 5; i++) R(x + dir * (4 + i * 5) - 1, FLOOR - 15 - ((i * 5) % 7), 2, 2, i % 2 ? '#ffe066' : '#ffffff');
}
// dashes along a shallow arc from x0 to x1 (the path a swing will take)
function dashArc(x0, x1, y, sag, c = '#ffe066') {
  const n = Math.round(Math.abs(x1 - x0) / 9);
  for (let i = 0; i <= n; i++) { if (i % 2) continue; const u = i / n, x = x0 + (x1 - x0) * u, yy = y + sag * (1 - (2 * u - 1) ** 2); R(x - 1, yy - 1, 6, 3, '#1a1020'); R(x, yy, 4, 1, c); }
}
// a spring bent through a control point (the King's own look)
function bent(x0, y0, cx, cy, x1, y1, n, w) {
  let px = x0, py = y0;
  for (let i = 1; i <= n; i++) {
    const u = i / n, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u;
    let x = a * x0 + b * cx + c * x1, y = a * y0 + b * cy + c * y1;
    if (i < n) { const tx = 2 * (1 - u) * (cx - x0) + 2 * u * (x1 - cx), ty = 2 * (1 - u) * (cy - y0) + 2 * u * (y1 - cy), l = Math.hypot(tx, ty) || 1, s = (i % 2 ? 1 : -1) * w; x += -ty / l * s; y += tx / l * s; }
    pxl(px, py, x, y, 2, i % 2 ? '#c8ccd8' : '#7c8298');
    px = x; py = y;
  }
}
const turned = (s, x, y, a, f = -1) => { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(a); blit(s, 0, 0, f); ctx.restore(); };
const king = () => G.enemies.find(e => e.type === 'jackking');
const isKing = e => e.type === 'jackking' || e.type === 'jackcrank';
// pin the real King: part 1 in his box (o.ph 1) or part 2 on his spring; sx = his place on the screen
function pinKing(o) {
  const K = king(); if (!K) return null;
  K.active = true; K.dead = false; K.dying = false; K.inv = false; K.hitT = 0; K.facing = o.facing || -1; K.x = G.cam.x + o.sx; K.y = FLOOR;
  K.hp = Math.round(K.max * o.hp); K.say = o.say ? { s: o.say, t: 50 } : null; K.arrow = 0; K.mood = o.mood || 'idle'; K.tg = []; K.tx = null;
  if (o.ph === 2) { K.ph = 2; K.sl = o.sl ?? 30; K.hy = o.hy || 0; K.state = 'hopWait'; K.st = 20; K.flop = 0; K.sink = 0; }
  else { K.ph = 1; K.state = 'idle'; K.st = 20; K.wait = 9999; K.up = 1; K.upV = 0; K.lid = 1; K.sink = 0; K.flop = 0; K.k = 150; K.jam = o.jam || 0; K.n = 0; }
  return K;
}
const actLamp = n => { text('ACT ' + n + ' OF 3', 141, 53, '#ffe066'); for (let i = 0; i < 3; i++) { R(212 + i * 10, 53, 7, 7, '#1a1020'); R(213 + i * 10, 54, 5, 5, i < n ? '#ffe066' : '#3a3f5c'); } };

const SCENES = {};
// ---- the cast: the five new toy robots in a row, with their names (the sheet crops the HUD off) ----
SCENES.cast = {
  hero: { x: 300, hidden: true }, keep: () => false, plain: true,
  stage() {
    const g = () => 236, out = [], cam = G.cam.x;
    const plate = (x, n, c) => text(n, x, 250, c, 1, 'center');
    const add = (x, paint) => out.push(mock(x, 236, paint));
    add(cam + 50, e => { blit(skid(0), e.x - 22, e.y, -1); blit(skid(2), e.x + 22, e.y, -1); plate(e.x, 'SKID', '#78a4ec'); });
    add(cam + 142, e => { blit(nest(0, 0, false), e.x - 20, e.y, -1); blit(nest(1, 0, false), e.x + 4, e.y, -1); blit(nest(2, 0, false), e.x + 23, e.y, -1); plate(e.x, 'NESTY', '#f8846a'); });
    add(cam + 232, e => { blit(snap(0), e.x - 26, e.y, -1); blit(snap(1), e.x + 24, e.y, -1); blit(nut(), e.x + 1, e.y - 33, -1); speed(e.x + 7, e.y - 31, 2, 7); plate(e.x, 'SIR SNAP', '#ffe066'); });
    add(cam + 334, e => { blit(poppet(0), e.x - 34, e.y, -1); blit(poppet(2), e.x + 30, e.y, -1); coil(e.x + 20, e.y - 9, e.x + 6, e.y - 9, 5, 3); blit(glove(0), e.x + 6, e.y - 9, -1); plate(e.x, 'POPPET', '#c8a4f4'); });
    add(cam + 430, e => { blit(tinker(0), e.x - 30, e.y, -1); blit(pile(), e.x + 2, e.y, -1); blit(tinker(1), e.x + 32, e.y, -1); clicks(e.x + 2, e.y - 30, 5); plate(e.x, 'TINKER', '#66ccba'); });
    return out;
  }
};

// ---- SNOWFALL VILLAGE, the long ice: a SKID slides under the jumping hero, a second one warns, a NESTY pops open ----
SCENES.village = {
  hero: { x: 1400, up: 25 }, keep: () => false, drop: [1600],
  stage() {
    const p = G.p, gy = groundAt(p.x), out = [];
    tipAt(240, 'SKID SLIDES ON HIS BELLY: JUMP!');
    out.push(mock(p.x + 6, gy, e => { speed(e.x + 30, e.y - 6, 4, 22); spray(e.x + 22, e.y, 1); blit(skid(2), e.x, e.y, -1); }));
    out.push(mock(p.x + 136, gy, e => { blit(skid(1), e.x, e.y, -1); bang(e.x, e.y - 46); }));
    out.push(mock(p.x + 203, gy, e => {
      blit(nest(1, 0, true), e.x, e.y - 9, -1); blit(nest(0, 1, false), e.x, e.y, -1);
      turned(nest(0, 2, false), e.x + 19, e.y - 43, 0.5);
      burst(e.x + 1, e.y - 21, 17); text('POP!', e.x - 4, e.y - 66, '#ffe066', 1, 'center');
    }));
    out.push(mock(p.x + 256, groundAt(p.x + 256), e => blit(S.tick(false, 0), e.x, e.y, -1)));
    return out;
  }
};

// ---- THE SLED RUN: a SKID shoots past under the jumping sled, another one honks at the left edge ----
SCENES.sled = {
  free: true, keep: () => false,
  stage() {
    const p = G.p, r = p.ride, out = [], st = L10.run.state, tilt = Math.atan(L10.K);
    for (const o of st.obs) if (o.k !== 'ramp') o.done = true;
    if (!r) return out;
    r.jy = 22; r.vy = 0.4; r.slow = 0; p.y = groundAt(p.x) - r.jy; p.inv = 0; p.muzzle = 0;
    tipAt(240, 'A SKID FROM BEHIND: JUMP AND LET HIM PASS!');
    out.push(mock(p.x + 4, groundAt(p.x + 4), e => { ctx.save(); ctx.translate(Math.round(e.x), Math.round(e.y)); ctx.rotate(tilt); speed(-48, -7, 4, 22); spray(-24, 0, -1); blit(skid(2), 0, 0, 1); ctx.restore(); }));
    const lx = G.cam.x + 104;
    out.push(mock(lx, groundAt(lx), e => { ctx.save(); ctx.translate(Math.round(e.x), Math.round(e.y)); ctx.rotate(tilt); blit(skid(2), 0, 0, 1); ctx.restore(); bang(e.x + 2, e.y - 36); text('HONK!', e.x + 34, e.y - 40, '#ffffff', 1, 'center'); }));
    return out;
  }
};

// ---- THE SHRINKING ROOM, the last walk: SIR SNAP spits a walnut over the ducking hero, TINKER winds a beaten robot up
// again, a POPPET rattles ----
SCENES.playroom = {
  hero: { x: 7820, crouch: true }, keep: () => false, drop: [7960, 8050],
  stage() {
    const p = G.p, gy = groundAt(p.x), out = [];
    tipAt(240, 'SIR SNAP SPITS WALNUTS: DUCK!');
    out.push(mock(p.x, gy, () => cue(p, 'DUCK!', false)));
    out.push(mock(p.x + 30, gy, e => { speed(e.x + 8, e.y - 28, 3, 20); blit(nut(), e.x, e.y - 30, -1); }));
    out.push(mock(p.x + 104, gy, e => { blit(snap(1), e.x, e.y, -1); text('CRACK!', e.x - 4, e.y - 66, '#ffffff', 1, 'center'); }));
    out.push(mock(p.x + 164, gy, e => { blit(pile(), e.x, e.y, -1); blit(tinker(1), e.x + 30, e.y, -1); clicks(e.x, e.y - 30, 5); text('CLICK', e.x + 36, e.y - 42, '#cfd6ea', 1, 'center'); }));
    out.push(mock(p.x + 250, gy, e => { blit(poppet(1), e.x, e.y, -1); bang(e.x, e.y - 42); }));
    return out;
  }
};

// ---- THE KING, ACT 1 (in his box): the GLOVE punches along the floor (jump it); a drummer shot in the air is knocked
// back at him and jams his tune ----
SCENES.king1 = {
  hero: { sx: 178, up: 27, muzzle: 3 }, keep: isKing, when: () => !!king(),
  over: () => actLamp(1),
  stage() {
    const K = pinKing({ ph: 1, sx: 372, hp: 0.78, mood: 'laugh', jam: 7 }), p = G.p, out = [];
    if (!K) return out;
    K.ca = 2;
    out.push(mock(p.x, FLOOR, () => cue(p, 'JUMP!', true)));
    out.push(mock(K.x - 40, FLOOR, e => {
      R(e.x - 2, FLOOR - 20, 6, 20, '#1a1020'); R(e.x - 4, FLOOR - 21, 3, 9, '#5a2a8c'); R(e.x - 4, FLOOR - 9, 3, 9, '#5a2a8c');
      coil(e.x, FLOOR - 10, p.x + 16, FLOOR - 10, 17, 4); blit(glove(1), p.x + 16, FLOOR - 10, -1); speed(p.x + 28, FLOOR - 21, 2, 12);
      // the drummer he threw, shot in the air: knocked back at him
      turned(S.drummer(4), K.x - 50, FLOOR - 118, -Math.PI / 2); burst(K.x - 31, FLOOR - 122, 12);
      text('BONK!', K.x - 62, FLOOR - 160, '#ffffff', 1, 'center'); text('+3 JAM', K.x - 52, FLOOR - 76, '#ffe066', 1, 'center');
    }));
    return out;
  }
};

// ---- THE KING, ACT 2 (on his spring): BIG BOING. Where he lands the floor ripples away both ways (jump the ripple),
// and a present falls off the belt with a heart in it ----
SCENES.king2 = {
  hero: { sx: 150, up: 25 }, keep: isKing, when: () => !!king(),
  over: () => actLamp(2),
  stage() {
    const K = pinKing({ ph: 2, sx: 262, hp: 0.46, mood: 'laugh', sl: 19 }), p = G.p, out = [];
    if (!K) return out;
    out.push(mock(p.x, FLOOR, () => cue(p, 'JUMP!', true)));
    out.push(mock(K.x, FLOOR, e => {
      ripple(p.x + 8, -1); ripple(K.x + 104, 1);
      for (const d of [-1, 1]) for (let i = 0; i < 5; i++) R(K.x + d * (22 + i * 6), FLOOR - 2 - (i % 3) * 3, 3, 3, i % 2 ? '#f4e2b0' : '#ffffff');
      text('BIG BOING!', K.x, FLOOR - 150, '#ffe066', 1, 'center');
      // shaken off the belt: a present with a heart in it
      const hx = G.cam.x + 62; turned(S.present(1), hx, FLOOR - 34, -0.3); R(hx - 10, FLOOR - 76, 1, 10, '#ffffff'); R(hx - 2, FLOOR - 82, 1, 12, '#ffffff'); R(hx + 6, FLOOR - 78, 1, 10, '#ffffff'); drawHeart(Math.round(hx) + 14, FLOOR - 60, 2, true);
    }));
    return out;
  }
};

// ---- THE KING, ACT 3 (the grand finale): SWING. He leans on his spring and sweeps his mitt across at head height
// (duck, or step out of reach) while the last toys rain down ----
SCENES.king3 = {
  hero: { sx: 150, crouch: true }, keep: isKing, when: () => !!king(),
  over: () => actLamp(3),
  stage() {
    const K = pinKing({ ph: 2, sx: -400, hp: 0.17, mood: 'warn' }), p = G.p, out = [];
    if (!K) return out;
    const fx = G.cam.x + 296;
    out.push(mock(fx, FLOOR, e => {
      M8.ring(G.cam.x + 86, FLOOR + 1, 14, false); turned(S.drummer(4), G.cam.x + 104, FLOOR - 104, Math.PI / 2);
      dashArc(fx - 214, fx + 96, FLOOR - 42, 10);
      const nx = fx - 62, ny = FLOOR - 62;
      R(fx - 16, FLOOR, 32, 2, 'rgba(20,8,14,0.35)');
      blit(S.kingFoot(), fx, FLOOR, -1); bent(fx, FLOOR - 8, fx - 4, FLOOR - 62, nx, ny + 4, 13, 6);
      speed(nx - 34, ny + 34, 3, 26);
      blit(S.kingTop('warn'), nx, ny, -1);
      text('SWING!', fx + 6, FLOOR - 172, '#ffe066', 1, 'center');
    }));
    out.push(mock(p.x, FLOOR, () => cue(p, 'DUCK!', false)));
    return out;
  }
};
M10X.S = { skid, nest, snap, nut, poppet, glove, tinker, pile };
M10X.tools = { mock, R, bang, tipAt, word, coil, speed, spray, clicks, cue, burst, ripple, dashArc, bent, turned, pinKing, FLOOR };
M10X.SCENES = SCENES;
// A scene: { keep(e): which real robots stay, hero: fields pinned on G.p (x is world x; y from the ground unless given),
//            stage(): returns the mock robots, also may push G.texts; over(cx): painted in screen space under the HUD }
M10X.scene = name => {
  const sc = SCENES[name], L = LEVELS[9], u0 = update, ov0 = L.drawOverlay;
  if (!sc) throw new Error('no scene ' + name);
  update = function () {
    const r = u0();
    const p = G.p, h = sc.hero || {};
    G.enemies = G.enemies.filter(e => e.type !== 'm10xmock' && (!sc.keep || sc.keep(e)));
    if (sc.clearShots !== false) { G.eb = []; G.pb = []; }
    G.texts = []; G.banner = null; G.shake = 0;
    if (sc.plain) { G.props = []; G.pows = []; G.items = []; G.parts = []; }
    if (!sc.free && (!sc.when || sc.when())) {
      if (h.sx != null) p.x = G.cam.x + h.sx; else if (h.x != null) p.x = h.x;
      p.y = h.y != null ? h.y : groundAt(p.x) - (h.up || 0);
      p.vx = 0; p.vy = 0; p.kb = 0; p.inv = 0; p.facing = h.facing || 1; p.aim = h.aim || 'fwd';
      p.onGround = !h.up; p.crouch = !!h.crouch; p.muzzle = h.muzzle || 0; p.knife = 0;
    }
    p.hidden = !!h.hidden;
    if (h.weapon) { p.weapon = h.weapon; p.ammo = h.ammo || 0; }
    if (h.hearts) p.hearts = h.hearts;
    if (sc.score != null) G.score = sc.score;
    if (sc.drop) { G.props = G.props.filter(o => !sc.drop.includes(o.x)); G.pows = G.pows.filter(o => !sc.drop.includes(o.x)); }
    for (const e of sc.stage() || []) G.enemies.push(e);
    return r;
  };
  if (sc.over) L.drawOverlay = function (cx) { if (ov0) ov0.call(L, cx); sc.over(cx); };
  if (sc.plain) {                                        // a plain night backdrop with a snow floor (the cast sheet)
    L.drawBG = () => { for (let y = 0; y < H; y += 6) R(0, y, W, 6, 'rgb(' + [12 + y / 12, 16 + y / 10, 48 + y / 5].map(Math.round).join(',') + ')'); };
    L.drawBehind = () => {}; L.drawFront = () => {}; L.drawOverlay = () => {}; L.drawPlat = null;
    L.drawGround = cx => { R(cx, 236, W + 2, H - 236, '#cfe0f6'); R(cx, 236, W + 2, 2, '#ffffff'); R(cx, 256, W + 2, H - 256, '#a8bee4'); };
  }
};
}
