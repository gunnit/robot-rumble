'use strict';
// =====================================================================================================================
// Mission 11 (PREHISTORIC SEAS), the second cast: five more robot sea creatures, the two mini-bosses (SCORPIO, the
// robot sea scorpion of the beach; KING COIL, the giant robot ammonite of the open sea) and the Robo-Megalodon's
// gear for its second and third act. Painted with M8.px like the first cast (src/level11_kit.js), facing LEFT,
// origin at the middle (fish, shells) or between the feet (walkers). Every sprite has a white copy (FL), so a hit can
// show: the big ones glint (paintGlint), the small ones blink.
//
// Adds to M11.spr: pterodrone(k, drop), trilobot(k, ball), jellybot(k, lit), helicobot(k, open), belemnobot(k),
//   inkblob(k), scorpio(claw, tail, k), scorpioClaw(open), coilShell(k, eye), coilArm(seg), torpedo(k), megGear(k),
//   pebble(), sandMound(k)
// No Math.random: hsh/nz only.
// =====================================================================================================================
{
const Math = globalThis.Math;
const { buf, put, rect, shape, oval, poly, line, capsule, tube, bez, outline, mk } = M8.px;
const I = M8.I, P = M8.P, nz = M8.nz, OUTI = M8.OUTI;
const { PAL, ramp, lit, sprite, lamp } = M11;
const S = M11.spr;
const cache = {};
const keyed = (name, f) => (...a) => { const k = name + ':' + a.join(','); return cache[k] || (cache[k] = f(...a)); };
const FL = { flash: true };
const { GUN, RED, ORANGE, BRONZE, TEAL, SHELL, CLAM, CREAM } = PAL;
const JELLY = P('#2a1450', '#46207a', '#7034a8', '#a05ad0', '#d08cf0', '#f4d0ff');
const INK = P('#0a0814', '#16122a', '#241e40', '#3a3060');
const SCORP = P('#3a0e18', '#5e1622', '#8a2430', '#b83c3c', '#e06850', '#ff9a70');
const LIME = P('#1a3a10', '#2e5a1a', '#4a8424', '#76b03a', '#aada5a');

// PTERODRONE: a robot pterosaur, wings up (k 0) / level (1) / down (2). drop: its claw holds a pebble bomb
S.pterodrone = keyed('ptero', (k, drop) => sprite(96, 60, 48, 30, b => {
  const wy = [-20, -4, 12][k], tip = [-26, -6, 16][k];
  for (const s of [-1, 1]) {
    // the wing: a bony arm and a membrane of riveted panels
    const ax = s * 6, mx = s * 26, tx = s * 44;
    lit(b, TEAL, 4, m => poly(b, [[ax, -4], [mx, wy], [tx, tip], [mx * 0.7, wy + 10], [ax, 4]], m));
    line(b, ax, -4, mx, wy, GUN[4], 2); line(b, mx, wy, tx, tip, GUN[4]);
    for (let i = 1; i < 4; i++) line(b, ax + (mx - ax) * i / 4, -4 + (wy + 4) * i / 4, ax + s * 4 * i, 4, TEAL[1]);
    put(b, mx, wy, RED[3]);
  }
  lit(b, GUN, 4, m => {
    tube(b, bez([[-10, -2], [0, 0], [12, 2], [18, 6]], 8), 6, 2, m);
    capsule(b, -10, -4, -22, -6, 5, 3, m);
    poly(b, [[-20, -8], [-40, -4], [-22, -3]], m);                     // the long beak
    poly(b, [[-14, -9], [-2, -20], [-6, -8]], m);                      // the crest
  });
  poly(b, [[-12, -10], [-4, -17], [-6, -10]], RED[3]);
  line(b, -38, -4, -22, -3, OUTI);
  lamp(b, -17, -8, !!drop);
  for (const x of [-2, 4]) { line(b, x, 4, x - 1, 10, GUN[2]); line(b, x - 1, 10, x - 4, 11, GUN[2]); }
  if (drop) { oval(b, 0, 14, 4, 4, GUN[1]); rect(b, -1, 11, 2, 2, I('#ffe066')); }
}, FL));
S.pebble = keyed('pebble', () => sprite(12, 12, 6, 6, b => { lit(b, GUN, 2, m => oval(b, 0, 0, 4, 4, m)); rect(b, -1, -3, 2, 2, I('#ff3b30')); }, FL));

// TRILOBOT: a robot trilobite. k: legs 0/1; ball: rolled up (a shell ball, the level spins it)
S.trilobot = keyed('trilo', (k, ball) => sprite(44, 30, 22, 22, b => {
  if (ball) {
    lit(b, BRONZE, 4, m => oval(b, 0, -9, 9, 9, m));
    for (let i = -2; i <= 2; i++) line(b, -8, -9 + i * 3.4, 8, -9 + i * 3.4, BRONZE[1]);
    line(b, 0, -18, 0, 0, BRONZE[1]); lamp(b, -6, -12, true);
    return;
  }
  for (let i = 0; i < 6; i++) { const x = -12 + i * 5, l = (i + k) % 2; line(b, x, -1, x - 2, 1 - l, GUN[2]); }
  lit(b, BRONZE, 4, m => {
    oval(b, 0, -5, 15, 6, m);
    oval(b, -12, -5, 7, 5, m);                                         // the head shield
    poly(b, [[-16, -3], [-20, 2], [-12, -1]], m); poly(b, [[13, -3], [18, 0], [12, -1]], m);
  });
  for (let i = 0; i < 5; i++) line(b, -6 + i * 4, -10, -6 + i * 4, 0, BRONZE[1]);
  line(b, -8, -6, 14, -6, BRONZE[5]);
  for (const y of [-8, -3]) put(b, -14, y, OUTI);
  lamp(b, -14, -8, false);
}, FL));

// JELLYBOT: a robot jellyfish. k: its bell pulses (0..2); lit: its cables crackle (the zap)
S.jellybot = keyed('jelly', (k, on) => sprite(56, 84, 28, 26, b => {
  const w = [15, 13, 16][k], h = [11, 13, 10][k];
  // cables under the bell (drawn first, the bell over them)
  for (let i = 0; i < 6; i++) {
    const x0 = -10 + i * 4, pts = [];
    for (let j = 0; j <= 8; j++) pts.push([x0 + Math.sin(j * 0.9 + i + k) * 3, 4 + j * 5.5]);
    for (let j = 0; j < 8; j++) line(b, pts[j][0], pts[j][1], pts[j + 1][0], pts[j + 1][1], on ? (j % 2 ? 0xffffff : I('#9af0ff')) : (j % 2 ? JELLY[2] : JELLY[3]));
    if (on) put(b, pts[8][0], pts[8][1], I('#fff6a0'));
  }
  lit(b, JELLY, 4, m => { shape(b, -w, -h, w, 4, (x, y) => (x / w) ** 2 + (y / h) ** 2 <= 1 || (y > 0 && y < 4 && Math.abs(x) < w), m); });
  for (let i = 0; i < 7; i++) put(b, -w + 2 + i * (2 * w - 4) / 6, 3, on ? I('#fff6a0') : JELLY[5]);
  oval(b, 0, -3, 5, 4, on ? I('#e8fcff') : JELLY[1]);
  rect(b, -2, -5, 4, 3, on ? I('#ffffff') : I('#ff3b30'));
  rect(b, -1, -h - 4, 2, 4, GUN[4]);
}, FL));

// HELICOBOT: a robot Helicoprion, the fish with a spiral saw of teeth in its lower jaw. k: the saw turns (0..3);
// open: jaw dropped, the saw out (the leap). Origin: its middle
S.helicobot = keyed('heli', (k, open) => sprite(120, 70, 60, 34, b => {
  lit(b, GUN, 5, m => {
    tube(b, bez([[-30, 0], [-4, 4], [24, 2], [40, -1]], 14), 11, 3, m);
    poly(b, [[38, -1], [52, -16], [48, -1], [54, 10], [42, 3]], m);
    poly(b, [[-4, -9], [6, -22], [12, -8]], m);
    poly(b, [[-10, 9], [-20, 18], [-4, 12]], m);
    poly(b, [[-28, -8], [-46, -3], [-30, 2]], m);                      // the upper jaw
  });
  // the saw: a spiral of teeth under the jaw
  const cx = -34, cy = open ? 10 : 5, R0 = open ? 11 : 8;
  oval(b, cx, cy, R0, R0, GUN[1]);
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2 + k * Math.PI / 14, r = R0 - (i % 7) * 0.6;
    poly(b, [[cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3)], [cx + Math.cos(a + 0.18) * (r + 3), cy + Math.sin(a + 0.18) * (r + 3)], [cx + Math.cos(a + 0.4) * (r - 2), cy + Math.sin(a + 0.4) * (r - 2)]], 0xffffff);
  }
  for (let a = 0; a < 9; a += 0.1) { const r = 7 - a * 0.7; if (r < 1) break; put(b, cx + Math.cos(a) * r, cy + Math.sin(a) * r, OUTI); }
  for (let i = 0; i < 5; i++) { rect(b, -18 + i * 9, -9 + Math.abs(i - 2), 6, 3, i % 2 ? ORANGE[3] : ORANGE[4]); }
  rect(b, -24, 4, 50, 2, GUN[4]);
  lamp(b, -26, -5, open);
}, FL));

// BELEMNOBOT: a robot belemnite (a squid with a bullet-shaped shell). k: its arms 0/1. Origin: its middle
S.belemnobot = keyed('belem', k => sprite(76, 34, 38, 17, b => {
  for (let i = 0; i < 5; i++) { const y = -4 + i * 2; line(b, -14, y, -26 - (i % 2 === k ? 6 : 2), y + (i - 2) * 2, CLAM[3]); }
  lit(b, CLAM, 4, m => { capsule(b, -14, 0, 18, 0, 7, 5, m); poly(b, [[16, -4], [30, 0], [16, 4]], m); poly(b, [[6, -6], [14, -13], [16, -5]], m); poly(b, [[6, 6], [14, 13], [16, 5]], m); });
  lit(b, GUN, 3, m => poly(b, [[18, -4], [34, 0], [18, 4]], m));
  for (let x = -8; x < 16; x += 5) line(b, x, -5, x, 5, CLAM[1]);
  rect(b, -4, -2, 12, 4, I('#0a0814')); rect(b, -2, -1, 8, 2, I('#3a3060'));    // its ink tank
  lamp(b, -12, -3, false);
}, FL));
S.inkblob = keyed('ink', k => sprite(30, 30, 15, 15, b => {
  const r = [6, 8, 10][k];
  lit(b, INK, 3, m => { oval(b, 0, 0, r, r * 0.8, m); oval(b, -r * 0.6, -r * 0.3, r * 0.5, r * 0.5, m); oval(b, r * 0.5, r * 0.4, r * 0.45, r * 0.4, m); });
  put(b, -2, -2, INK[3]);
}, FL));

// SCORPIO: the beach's mini-boss, a robot sea scorpion (a eurypterid) as long as a car. claw: 0 shut / 1 open /
// 2 thrown forward; tail: 0 down / 1 raised (the sting aims); k: legs 0/1. Origin between its feet, facing LEFT.
const SC = 1.25;
S.scorpio = keyed('scorp', (claw, tail, k) => sprite(250, 130, 120, 108, b => {
  const s = SC;
  // the walking legs
  for (let i = 0; i < 4; i++) for (const d of [0, 1]) {
    const x0 = (-18 + i * 12) * s, l = (i + k + d) % 2 ? 3 : 0, side = d ? 4 : 0;
    capsule(b, x0, -16 * s, x0 - 10 * s - side, -8 * s - l, 2.5 * s, 2 * s, d ? SCORP[1] : SCORP[2]);
    capsule(b, x0 - 10 * s - side, -8 * s - l, x0 - 12 * s - side, 0, 2 * s, 1.2 * s, d ? SCORP[1] : SCORP[2]);
  }
  // the body: a head shield and twelve plated segments to the tail spike
  const seg = [];
  for (let i = 0; i <= 12; i++) {
    const u = i / 12, up = tail ? Math.max(0, u - 0.5) * 2 : 0;
    seg.push([(-14 + u * 70) * s, (-24 - up * up * 40 + (1 - up) * 0) * s - (tail ? 0 : u * 2)]);
  }
  lit(b, SCORP, 6, m => {
    oval(b, -24 * s, -26 * s, 18 * s, 10 * s, m);                     // the head shield
    for (let i = 0; i < 12; i++) { const w = (12 - i * 0.55) * s; capsule(b, seg[i][0], seg[i][1], seg[i + 1][0], seg[i + 1][1], w * 0.9, w * 0.85, m); }
    const e = seg[12], d = seg[11];
    poly(b, [[e[0], e[1] - 4 * s], [e[0] + (e[0] - d[0]) * 2.2, e[1] + (e[1] - d[1]) * 2.2], [e[0], e[1] + 4 * s]], m);   // the spike
    // the swimming paddles at its sides
    poly(b, [[-6 * s, -22 * s], [-2 * s, -6 * s], [14 * s, -10 * s], [8 * s, -20 * s]], m);
  });
  for (let i = 1; i < 12; i++) { const p = seg[i], w = (12 - i * 0.55) * s; line(b, p[0], p[1] - w * 0.8, p[0], p[1] + w * 0.8, SCORP[0]); rect(b, p[0] + 2, p[1] - w * 0.75, 3, 2, i % 2 ? ORANGE[4] : SCORP[5]); }
  const tp = seg[12]; rect(b, tp[0] - 2, tp[1] - 3, 5, 5, I('#ffe066')); put(b, tp[0], tp[1] - 1, 0xffffff);
  // Oggle plates and two lamp eyes
  rect(b, -34 * s, -31 * s, 20 * s, 3 * s, GUN[3]); for (let x = -33; x < -16; x += 4) put(b, x * s, -30 * s, OUTI);
  oval(b, -28 * s, -33 * s, 3 * s, 2 * s, OUTI); oval(b, -20 * s, -34 * s, 3 * s, 2 * s, OUTI);
  lamp(b, -29 * s, -34 * s, claw === 1); lamp(b, -21 * s, -35 * s, claw === 1);
  oval(b, -24 * s, -18 * s, 16 * s, 3 * s, SCORP[4]);
  // the arms and the two great claws
  const reach = claw === 2 ? 30 : 0, cy = claw === 1 ? -44 : claw === 2 ? -14 : -30;   // 2: snapped forward along the sand
  for (const d of [0, 1]) {
    const hx = (-40 - reach + d * 8) * s, hy = (cy + d * 16) * s, c = d ? SCORP[2] : SCORP[3];
    capsule(b, -32 * s, -22 * s, (-40 - reach * 0.6 - d * 4) * s, (cy + 10 + d * 4) * s, 3 * s, 3 * s, c);
    capsule(b, (-40 - reach * 0.6 - d * 4) * s, (cy + 10 + d * 4) * s, hx, hy, 3 * s, 3 * s, c);
    // a lobster-like pincer: a fat palm, a fixed lower finger and a hinged upper one (curved, tapering)
    const gap = claw === 1 ? 14 : 3;
    lit(b, SCORP, 5, m => {
      oval(b, hx - 8 * s, hy, 12 * s, 8 * s, m);
      tube(b, bez([[hx - 16 * s, hy + 3 * s], [hx - 28 * s, hy + 4 * s], [hx - 38 * s, hy - 1 * s]], 10), 4.5 * s, 1.2 * s, m);
      tube(b, bez([[hx - 16 * s, hy - 4 * s], [hx - 28 * s, hy - (5 + gap * 0.6) * s], [hx - 36 * s, hy - (2 + gap) * s]], 10), 4 * s, 1.2 * s, m);
    });
    for (let i = 0; i < 4; i++) { put(b, hx - (20 + i * 4) * s, hy + 1 * s, 0xffffff); put(b, hx - (20 + i * 4) * s, hy - (3 + gap * 0.3 * i / 3) * s, 0xffffff); }
    rect(b, hx - 4 * s, hy - 6 * s, 3 * s, 12 * s, GUN[2]); rect(b, hx - 4 * s, hy - 6 * s, 1, 12 * s, GUN[4]);
    for (const v of [-3, 0, 3]) put(b, hx - 3 * s, hy + v * s, OUTI);
  }
}, FL));
// a sand mound it raises when it digs in (k 0..2: how high)
S.sandMound = keyed('mound', k => sprite(110, 30, 55, 28, b => {
  const h = [6, 12, 18][k];
  shape(b, -50, -h, 50, 0, (x, y) => y > -h * (1 - (x / 50) ** 2), (x, y) => ramp(PAL.SAND, 0.75 - (y + h) / (h * 3) + (nz(x, y) - 0.5) * 0.2, x, y));
  for (let i = 0; i < 5; i++) put(b, -30 + i * 15, -h * 0.6, PAL.SAND[1]);
}, FL));

// KING COIL: the open sea's mini-boss, a robot ammonite as wide as a car is long. Its shell (k: the ribs' lamps
// run 0..3; eye 0 calm / 1 warns), its arms drawn piece by piece (coilArm, one segment).
S.coilShell = keyed('coil', (k, eye) => sprite(176, 176, 88, 88, b => {
  const R = 74, TAU = Math.PI * 2;
  // the shell: lit from the upper left, every whorl a raised tube, ribs across each whorl
  shape(b, -R, -R, R, R, (x, y) => x * x + y * y <= R * R, (x, y) => {
    const r = Math.hypot(x, y), a = (Math.atan2(y, x) + TAU) % TAU;
    const turn = (r + a / TAU * 16) % 16 / 16;                          // 0..1 across a whorl (spiral of 16 px a turn)
    const rib = Math.cos(a * 22 + r * 0.05) > 0.55 ? 0.12 : 0;
    const light = 0.55 - (x + y) / (R * 3.2) + Math.sin(turn * Math.PI) * 0.28 - (turn < 0.12 ? 0.35 : 0) + rib;
    return ramp(SHELL, light + (nz(x, y) - 0.5) * 0.08, x, y);
  });
  // a steel band round the rim, riveted, with a lamp every seventh rivet
  for (let i = 0; i < 56; i++) {
    const a = i / 56 * TAU, x = Math.cos(a) * (R - 3), y = Math.sin(a) * (R - 3);
    rect(b, x - 1, y - 1, 3, 3, GUN[a > Math.PI * 0.75 && a < Math.PI * 1.75 ? 4 : 2]);
    if (i % 7 === k * 2 % 7) oval(b, Math.cos(a) * (R - 9), Math.sin(a) * (R - 9), 3, 3, eye ? I('#ffe066') : I('#ff5a3a'));
  }
  // barnacles and a riveted patch
  for (let i = 0; i < 7; i++) { const a = 0.6 + i * 0.35, r = 40 + nz(i, 3) * 20; oval(b, Math.cos(a) * r, Math.sin(a) * r, 3, 2, CREAM[2]); put(b, Math.cos(a) * r, Math.sin(a) * r - 1, CREAM[4]); }
  rect(b, 14, -40, 22, 16, GUN[2]); rect(b, 14, -40, 22, 2, GUN[4]); for (const [x, y] of [[16, -36], [32, -36], [16, -28], [32, -28]]) put(b, x, y, OUTI);
  // the antenna
  rect(b, -10, -R - 14, 3, 16, GUN[4]); rect(b, -12, -R - 18, 7, 6, I('#ff3b30')); put(b, -11, -R - 17, 0xffffff);
  // the robot head in the shell's mouth (lower left): a helmet, a visor eye, a jaw of steel teeth
  lit(b, GUN, 6, m => { oval(b, -50, 32, 30, 25, m); poly(b, [[-78, 40], [-50, 60], [-24, 48]], m); });
  rect(b, -76, 20, 50, 5, GUN[4]); for (let x = -74; x < -28; x += 5) put(b, x, 22, OUTI);
  oval(b, -60, 34, 11, 11, OUTI); oval(b, -60, 34, 9, 9, eye ? I('#ffe066') : I('#ff5a3a')); oval(b, -63, 31, 3, 3, 0xffffff);
  for (let i = 0; i < 6; i++) poly(b, [[-72 + i * 7, 47 + i], [-68 + i * 7, 47 + i], [-70 + i * 7, 52 + i]], 0xffffff);
}, FL));
S.coilArm = keyed('carm', seg => sprite(30, 30, 15, 15, b => {   // one piece of an arm, seg 0 (thick) .. 9 (tip)
  const r = Math.max(2.5, 11 - seg);
  lit(b, CLAM, 3, m => oval(b, 0, 0, r, r * 0.9, m));
  if (seg % 3 === 0) { rect(b, -r * 0.2, -r * 0.9, 2, r * 1.8, PAL.GUN[3]); put(b, 0, -r * 0.6, PAL.GUN[5]); }
  else oval(b, 0, r * 0.45, Math.max(1, r * 0.3), Math.max(1, r * 0.25), CREAM[3]);
}, FL));

// the Robo-Megalodon's second act: the lab's torpedo rack strapped on its back, and its torpedoes
S.megGear = keyed('mgear', k => sprite(90, 50, 45, 40, b => {
  lit(b, GUN, 4, m => { rect(b, -34, -16, 68, 14, m); rect(b, -26, -26, 52, 10, m); });
  for (let i = 0; i < 3; i++) { lit(b, RED, 3, m => capsule(b, -22 + i * 20, -21, -8 + i * 20, -21, 3, 3, m)); if (i === k) rect(b, -24 + i * 20, -23, 3, 4, I('#ffe066')); }
  for (let x = -32; x < 34; x += 6) put(b, x, -9, OUTI);
  rect(b, -2, -36, 3, 10, GUN[4]); rect(b, -4, -40, 7, 5, I('#ff3b30'));
}, FL));
S.torpedo = keyed('torp', k => sprite(40, 16, 20, 8, b => {
  lit(b, GUN, 3, m => capsule(b, -12, 0, 10, 0, 4, 4, m));
  lit(b, RED, 2, m => poly(b, [[-12, -4], [-18, 0], [-12, 4]], m));
  poly(b, [[8, -4], [14, -7], [12, 0], [14, 7], [8, 4]], GUN[2]);
  if (k) { rect(b, 14, -2, 4, 4, I('#ffb060')); rect(b, 17, -1, 3, 2, I('#fff0a0')); }
  rect(b, -6, -1, 10, 2, I('#ffe066'));
}, FL));
}
