'use strict';
// =====================================================================================================================
// The cast, repainted (characters polish, 2026-12-22): Ines and Mathias. Loaded after every mission, because it paints
// with Mission 8's pixel kit (M8.px). drawHero() in src/heroes.js calls CHR.drawHero; the heads made here go into HEROES
// for the HUD, the diver and the pilots. PAINT ONLY: same feet, height, hands and muzzle points, no
// rand(), so hit boxes, rides, every weapon and the test bot's numbers stay as they were.
//   CHR.drawHero(h, x, y, facing, o)   o as for drawHero, plus o.vy: falling faster than 0.6 shows the falling pose
//   CHR.shadow(x, floorY, w, up)       a soft shadow on the floor under somebody `up` px in the air
//   CHR.part / CHR.limb / CHR.ramp4    the kit the robots use too (src/characters_robots.js, src/characters_derby.js)
// Notes and picture tools: tools/characters/notes.md.
// =====================================================================================================================
const CHR = {};
{
const { NONE, buf, put, get, rect, oval, poly, capsule, outline, form, mk } = M8.px, { I, P, mixI } = M8;
const MARK = 0x1ff01ff, OUTI = M8.OUTI;
// paint a shape (paint(colour)), light it with ramp (dark to light); sep: a dark line where it lies over earlier parts
function part(b, ramp, paint, grow, o = {}) {
  if (grow) { const under = b.d.slice(); grow(MARK); for (let i = 0; i < b.d.length; i++) if (b.d[i] === MARK) b.d[i] = under[i] === NONE ? NONE : (o.line ?? mixI(ramp[0], OUTI, 0.55)); }
  paint(MARK); form(b, MARK, ramp, { depth: o.depth || 2.2, lx: o.lx ?? 0.5, ly: -0.8, amb: o.amb ?? 0.5, gain: o.gain ?? 0.62 });
}
const limb = (b, ramp, pts, r0, r1, o) => part(b, ramp,
  c => { for (let i = 0; i + 1 < pts.length; i++) capsule(b, ...pts[i], ...pts[i + 1], i ? (r0 + r1) / 2 : r0, i + 2 === pts.length ? r1 : (r0 + r1) / 2, c); },
  c => { for (let i = 0; i + 1 < pts.length; i++) capsule(b, ...pts[i], ...pts[i + 1], r0 + 0.9, r1 + 0.9, c); }, o);
CHR.part = part; CHR.limb = limb;
const ramp4 = (d, m, l) => [mixI(I(d), 0x1a1030, 0.35), I(d), I(m), I(l)];
CHR.ramp4 = ramp4;

// ---- heads: pixel maps with twice the tones, a real eye, a brow and an ear ------------------------------------------
const map = (rows, pal) => { const b = buf(20, 20, 2, 4); rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (pal[r[x]]) put(b, x, y, I(pal[r[x]])); }); return b; };
const FC = { k: OUT, s: '#f8cfa8', S: '#dfa57e', L: '#ffe3c4', D: '#b97a58', w: '#ffffff', e: '#2b1d14', m: '#a83c3c', p: '#f59a8c' };
const INES = { ...FC, h: '#e8762c', H: '#bd541c', d: '#8a3a14', j: '#ff9f4d', J: '#ffc988', i: '#2f9e6a', b: '#a4481a', y: '#ffd84d', Y: '#d99a1e' };
const MATH = { ...FC, h: '#7a5430', H: '#543820', d: '#38240f', j: '#9c7146', i: '#4a7fd0', b: '#4a3019', c: '#e03b3b', C: '#b02828', q: '#ff8080', Q: '#ffc0b8', z: '#7a1a1f', y: '#ffd84d', W: '#ffd84d' };
const INES_ROWS = [
  '.....kkkkk....',
  '...kkhjJjhkk..',
  '..khhjJJjjhhk.',
  '.khhjjjjhhhhhk',
  'khhhhhhhhhjhhk',
  'kHhhhhjhhhjjhk',
  'kHhhhhhhhHhsHk',
  'kHhHhhHhHssssk',
  'kHhHhHssbbsbsk',
  'kdHhHSDsweseSk',
  '.kdHHSsswisisk',
  '.kdHksssspssk.',
  '..kkkSSsDmsk..',
  '.....kkkkkk...'];
const MATH_ROWS = [
  '....kkkkk......',
  '..kkcqQqckk....',
  '.kccqqqccCck...',
  'kccccccccCcckk.',
  'kCcccccWWcCccck',
  'kCCccccWWccqqQk',
  'kzCCCCCCCzzzzzk',
  'khhhHHssSSSSkk.',
  'khhHhsssbbsbk..',
  'kHhHSDsswesek..',
  '.kHhSssswisik..',
  '.kdHksssspssk..',
  '..kkkSSsDmsk...',
  '.....kkkkkk....'];
function head(h, mood) {
  const I0 = h.name === 'INES', rows = (I0 ? INES_ROWS : MATH_ROWS).slice(), r = (y, x, s) => { rows[y] = rows[y].slice(0, x) + s + rows[y].slice(x + s.length); };
  if (mood === 'blink') { r(9, 8, 'ss'); r(9, 11, 's'); r(10, 8, 'ee'); r(10, 11, 'e'); }
  if (mood === 'fire') { r(8, 8, 'ss'); r(8, 11, 's'); r(9, 8, 'bb'); r(9, 11, 'b'); r(12, 8, 'mm'); }
  if (mood === 'hurt') { r(9, 8, 'es'); r(9, 11, 's'); r(10, 8, 'se'); r(10, 11, 'e'); r(12, 8, 'em'); }
  return mk(map(rows, I0 ? INES : MATH));
}
HEROES[0].head = makeSprite(INES_ROWS, INES); HEROES[1].head = makeSprite(MATH_ROWS, MATH);

// ---- body -----------------------------------------------------------------------------------------------------------
const TAU2 = Math.PI * 2;
// the run: 8 pictures in 24 steps (the old one had 6): each foot pushes back on the ground, then swings through with a bent knee
const FOOT = [[6, 0], [3, 0], [-1, 0], [-5, 0], [-8, -3], [-6, -5], [-1, -4], [5, -3]];
const BOB = [0, 1, 0, -1, 0, 1, 0, -1];
function knee(hx, hy, fx, fy, L, f = 1) {
  const dx = fx - hx, dy = fy - hy, d = Math.min(Math.hypot(dx, dy), L * 2 - 0.05), k = Math.sqrt(Math.max(0, L * L - d * d / 4));
  return [(hx + fx) / 2 + dy / Math.hypot(dx, dy) * k * f, (hy + fy) / 2 - dx / Math.hypot(dx, dy) * k * f];
}
function leg(b, h, hx, hy, fx, fy, back, tilt = 0, L = 4.8) {
  const pr = ramp4(h.pantsD, back ? h.pantsD : h.pants, back ? h.pants : (h.name === 'INES' ? '#5870b4' : '#93936a')), k = knee(hx, hy, fx, fy - 4, L);
  limb(b, pr, [[hx, hy], k, [fx, fy - 4]], 2.4, 1.9, { gain: 0.5 });
  if (!back) { const kx = Math.round(k[0] + 0.6), ky = Math.round(k[1]); rect(b, kx, ky - 1, 2, 3, I(h.name === 'INES' ? '#8a97a8' : '#c08a4a')); put(b, kx, ky - 1, I(h.name === 'INES' ? '#c3cdd8' : '#e0b070')); }
  // boot: ankle cuff, toe cap, sole with a heel
  const br = back ? P('#2c1a10', '#3f281a', '#4f3322', '#5b3a26') : P('#3f281a', '#5b3a26', '#7d5236', '#a3754c');
  const X = Math.round(fx), Y = Math.round(fy);
  if (tilt) { limb(b, br, [[X - 1, Y - 3], [X - 1, Y - 1.5]], 1.9, 1.6); rect(b, X - 3, Y, 3, 1, I(SOLE)); return; }
  part(b, br, c => { rect(b, X - 2, Y - 5, 4, 4, c); rect(b, X - 2, Y - 3, 6, 2, c); put(b, X + 4, Y - 2, c); }, null, { depth: 1.6 });
  rect(b, X - 2, Y - 1, 7, 1, I(SOLE)); if (!back) { rect(b, X - 2, Y - 5, 4, 1, I('#c9a070')); put(b, X + 1, Y - 3, I('#e8d0a8')); }
}
// the ponytail: a chain that hangs, streams back in a run and lifts in a fall
function tail(b, ty, pose, f) {
  const s = pose === 'run' ? [[-6, -6], [-10, -7 + Math.sin(f / 8 * TAU2 * 2) * 1], [-14, -5 + Math.sin(f / 8 * TAU2 * 2 - 1) * 1.6], [-17, -3 + Math.sin(f / 8 * TAU2 * 2 - 2) * 2.2]]
    : pose === 'jump' ? [[-6, -6], [-9, -7], [-12, -4], [-13, 0]]
    : pose === 'fall' ? [[-6, -6], [-9, -10], [-12, -13], [-14, -17]]
    : [[-6, -6], [-9, -5], [-11, -1 + (f ? 0.6 : 0)], [-11, 4 + (f ? 0.6 : 0)]];
  const q = s.map(p => [p[0], p[1] + ty]);
  part(b, P('#8a3a14', '#bd541c', '#e8762c', '#ffab5e'), c => { capsule(b, ...q[0], ...q[1], 1.8, 2.7, c); capsule(b, ...q[1], ...q[2], 2.7, 2.3, c); capsule(b, ...q[2], ...q[3], 2.3, 0.6, c); }, null, { depth: 2.6 });
  rect(b, Math.round(q[0][0]) - 2, Math.round(q[0][1]) - 2, 2, 4, I('#ffd84d')); put(b, Math.round(q[0][0]) - 2, Math.round(q[0][1]) + 1, I('#d99a1e'));
}
function body(h, pose, f, aim, arms) {
  const b = buf(60, 64, 28, 52), crouch = pose === 'crouch', run = pose === 'run', air = pose === 'jump' || pose === 'fall';
  const bob = run ? BOB[f] : pose === 'idle' ? f : 0, dy = (crouch ? 8 : 0) + bob, ty = -21 + dy, lean = run ? 1 : 0;
  const ines = h.name === 'INES', cl = ramp4(h.outD, h.out, h.outL), sk = P('#b97a58', '#dfa57e', '#f8cfa8', '#ffe3c4');
  // far leg
  if (crouch) { limb(b, ramp4(h.pantsD, h.pantsD, h.pants), [[-2, -6], [-7, -5], [-7, -3]], 2.4, 1.8); part(b, P('#2c1a10', '#3f281a', '#4f3322'), c => rect(b, -10, -4, 6, 3, c)); rect(b, -10, -1, 6, 1, I(SOLE)); }
  else if (run) leg(b, h, -1, -12 + bob, ...FOOT[(f + 4) % 8], true, (f + 4) % 8 > 3 && (f + 4) % 8 < 7);
  else if (pose === 'jump') leg(b, h, -2, -12, -6, -3, true, 1);
  else if (pose === 'fall') leg(b, h, -2, -12, -5, -1, true);
  else leg(b, h, -2, -12 + bob, -4, 0, true, 0, 4.25);
  // backpack: bed roll on top, a pocket, straps
  if (ines) tail(b, ty, pose, f);
  part(b, ramp4(ines ? '#4c5828' : '#5a3f28', h.pack, h.packL), c => rect(b, -10, ty + 1, 5, 8, c), null, { depth: 2 });
  rect(b, -10, ty + 5, 4, 1, I(ines ? '#4c5828' : '#5a3f28')); put(b, -8, ty + 6, I('#ffd84d'));
  part(b, ines ? P('#7a4a30', '#b06a44', '#d99468') : P('#2c4a78', '#3f6aa8', '#7aa2dc'), c => capsule(b, -9.5, ty + 0.2, -5.5, ty + 0.2, 1.6, 1.6, c)); 
  // rear arm
  const dark = cl.map(c => mixI(c, 0x1a1030, 0.28)), dsk = sk.map(c => mixI(c, 0x6a3020, 0.2));
  if (arms === 'empty') { const a = run ? Math.sin(f / 8 * TAU2) * 4 : 0; limb(b, dark, [[-2, ty + 2.5], [-3 + a * 0.4, ty + 6], [-3 + a, ty + 9]], 1.7, 1.5); oval(b, -3 + a, ty + 10.5, 1.5, 1.5, dsk[1]); }
  else if (arms === 'gun' && aim === 'fwd') { limb(b, dark, [[-1, ty + 3], [2, ty + 6.5], [6, ty + 5]], 1.6, 1.4); oval(b, 7.5, ty + 4.8, 1.5, 1.4, dsk[2]); }
  // hips + torso
  part(b, ramp4(h.pantsD, h.pants, h.pants), c => rect(b, -5, ty + 8, 10, 3, c));
  part(b, cl, c => { poly(b, [[-5 + lean, ty], [5 + lean, ty], [6 + lean, ty + 3], [5, ty + 9], [-5, ty + 9], [-6 + lean, ty + 3]], c); }, null, { depth: 3.4, gain: 0.7 });
  // jacket: open collar over a light shirt, a zip, a chest pocket
  const x = lean, sh = I(ines ? '#fff2d0' : '#f4f0e0'), shD = I('#cbbf9c');
  rect(b, 1 + x, ty, 3, 1, sk[1]); rect(b, 2 + x, ty + 1, 3, 2, sh); rect(b, 3 + x, ty + 3, 2, 3, sh); put(b, 3 + x, ty + 6, shD); put(b, 4 + x, ty + 5, shD);
  put(b, x, ty, cl[3]); put(b, 1 + x, ty + 1, cl[3]); put(b, 2 + x, ty + 3, cl[0]); put(b, 2 + x, ty + 4, cl[0]); put(b, 2 + x, ty + 5, cl[0]);
  // strap across, with a lit edge
  for (let i = 0; i < 7; i++) { put(b, -4 + i + x, ty + 1 + i, I(h.strap)); put(b, -3 + i + x, ty + 1 + i, mixI(I(h.strap), 0xffe0a0, 0.3)); }
  // belt: buckle and pouches
  rect(b, -5, ty + 7, 10, 2, I('#4a2f1b')); rect(b, -5, ty + 7, 10, 1, I('#6b4628')); rect(b, 2, ty + 7, 2, 2, I(h.acc)); put(b, 2, ty + 7, 0xfff2b0); rect(b, -4, ty + 7, 2, 3, I('#7d5236')); put(b, -4, ty + 7, I('#a3754c'));
  // near leg
  if (crouch) { limb(b, ramp4(h.pantsD, h.pants, ines ? '#5870b4' : '#93936a'), [[0, -6], [6, -7], [5, -3]], 2.4, 1.9); part(b, P('#3f281a', '#5b3a26', '#7d5236', '#a3754c'), c => { rect(b, 3, -4, 4, 3, c); rect(b, 3, -3, 6, 2, c); }); rect(b, 3, -1, 7, 1, I(SOLE)); }
  else if (run) leg(b, h, 1, -12 + bob, ...FOOT[f], false, f > 3 && f < 7);
  else if (pose === 'jump') leg(b, h, 1, -12, 4, -3, false);
  else if (pose === 'fall') leg(b, h, 1, -12, 3, 1, false);
  else leg(b, h, 1.5, -12 + bob, 2, 0, false, 0, 4.25);
  // head
  outline(b);
  const base = mk(b);
  // near arm (its own picture: it lies over the head's chin)
  const a = buf(40, 50, 16, 40);
  if (arms === 'empty') { const s = run ? -Math.sin(f / 8 * TAU2) * 4 : 0; limb(a, cl, [[1, ty + 2.5], [1 + s * 0.4, ty + 6], [1.5 + s, ty + 8.5]], 1.9, 1.6); oval(a, 1.5 + s, ty + 10.5, 1.7, 1.7, sk[2]); }
  else if (arms === 'knife') { limb(a, cl, [[-1, ty + 3], [4, ty + 4]], 2, 1.7); oval(a, 6.5, ty + 4, 2, 1.7, sk[2]); }
  else if (aim === 'up') { limb(a, cl, [[0, ty + 3], [3.5, ty + 1.5], [4.5, ty - 2]], 2, 1.6); oval(a, 5.5, ty - 3.8, 1.8, 1.8, sk[2]); put(a, 5, ty - 5, sk[3]); }
  else if (aim === 'down') { limb(a, cl, [[0, ty + 3], [2.5, ty + 5.5], [1.5, ty + 8]], 2, 1.6); oval(a, 1.5, ty + 9.5, 1.7, 1.6, sk[2]); }
  else { limb(a, cl, [[-1, ty + 3], [1, ty + 6.5], [4, ty + 5.2]], 2, 1.6); oval(a, 5.6, ty + 4.6, 1.7, 1.6, sk[2]); put(a, 5, ty + 3, sk[3]); }
  outline(a);
  return { base, hx: -7 + lean, hy: ty - 13 + (run && (f === 1 || f === 5) ? 1 : 0), arm: mk(a) };
}
// sprites are baked when first needed and kept
const memoK = f => { const m = new Map(); return (...a) => { const k = a.join(); let v = m.get(k); if (!v) m.set(k, v = f(...a)); return v; }; };
CHR.memoK = memoK;
CHR.body = memoK((i, pose, f, aim, arms) => body(HEROES[i], pose, f, aim, arms));
CHR.head = memoK((i, mood) => head(HEROES[i], mood));
const put2 = (s, x, y) => ctx.drawImage(s.img, Math.round(x) - s.ox, Math.round(y) - s.oy);

// ---- guns: the same places and lengths as src/weapons.js ------------------------------------------------------------
function gun(len, w, build) { const b = buf(44, 24, 12, 12); build(b); outline(b); return mk(b); }
const STEEL = P('#3c434d', '#6f7a86', '#b8c2cc', '#eef3f7');
let G1, G2;
const guns = () => { if (!G1) {
  G1 = gun(0, 0, b => { part(b, STEEL, c => rect(b, 0, 0, 9, 3, c), null, { depth: 1.5 }); rect(b, 1, 2, 5, 1, I('#3c434d')); put(b, 8, 1, I('#ff9f1c')); part(b, P('#3a2416', '#6b4423', '#94663a'), c => { rect(b, 1, 3, 3, 3, c); rect(b, 0, 5, 3, 1, c); }); put(b, 4, 3, I('#3c434d')); });
  G2 = gun(0, 0, b => { part(b, STEEL, c => { rect(b, 0, 0, 13, 5, c); rect(b, 13, 1, 7, 3, c); }, null, { depth: 2 }); rect(b, 2, 2, 8, 1, I('#262b33')); for (let x = 14; x < 19; x += 2) put(b, x, 2, I('#262b33')); rect(b, 19, 0, 2, 5, I('#3c434d')); part(b, P('#7a5a14', '#c9a24a', '#ffe08a'), c => rect(b, 3, 5, 5, 4, c)); rect(b, 5, 5, 1, 4, I('#7a5a14')); });
} };
CHR.gun = (name, aim, ty, r) => {
  guns(); const s = name === 'hmg' ? G2 : G1, big = name === 'hmg';
  if (aim === 'fwd') { put2(s, (big ? 2 : 6) - r, ty + (big ? 0 : 1)); return; }
  ctx.save();
  if (aim === 'up') { ctx.translate(big ? 3 : 4, ty - (big ? 4 : 5) + r); ctx.rotate(-Math.PI / 2); } else { ctx.translate(big ? 4 : 3, ty + 9 - r); ctx.rotate(Math.PI / 2); }
  ctx.drawImage(s.img, -s.ox, -s.oy); ctx.restore();
};

CHR.drawHero = function (h, x, y, facing, o) {
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(facing, 1);
  if (o.rot) { ctx.translate(0, -14); ctx.rotate(o.rot); ctx.translate(0, 14); }
  const pose = o.pose === 'jump' && o.vy > 0.6 ? 'fall' : o.pose, f = pose === 'run' ? Math.floor(o.t / 3) % 8 : pose === 'idle' ? Math.floor(o.t / 32) % 2 : 0;
  const arms = o.empty ? 'empty' : o.knife > 0 ? 'knife' : 'gun', aim = o.aim || 'fwd';
  const mood = o.rot ? 'hurt' : o.muzzle > 0 || o.knife > 0 ? 'fire' : (o.t % 190) < 7 && pose === 'idle' ? 'blink' : 'calm';
  const i = h === HEROES[1] ? 1 : 0, s = CHR.body(i, pose, f, aim, arms), bob = pose === 'run' ? BOB[f] : pose === 'idle' ? f : 0, dy = (pose === 'crouch' ? 8 : 0) + bob, ty = -21 + dy, r = o.muzzle > 2 ? 1 : 0;
  put2(s.base, 0, 0); put2(CHR.head(i, mood), s.hx, s.hy); put2(s.arm, -r * (aim === 'fwd' ? 1 : 0), 0);
  if (arms === 'knife') {
    RO(9, ty + 2, 8, 2, '#dfe6e9'); R(9, ty + 3, 8, 1, '#95a5a6'); RO(7, ty + 2, 2, 3, '#5b3a1e');
    ctx.strokeStyle = 'rgba(190,240,255,0.55)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(4, ty + 4, 16, -1.2, 0.9); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(4, ty + 4, 17, -1.3, 1.1); ctx.stroke();
  } else if (arms === 'gun') {
    const wp = weaponOf(o.weapon), n = o.weapon || 'pistol';
    if (n === 'pistol' || n === 'hmg') CHR.gun(n, aim, ty, r); else wp.drawGun(aim, ty, r);
    if (o.muzzle > 0) { const m = wp.muzzle(aim); if (wp.flash) wp.flash(m[0], m[1] + dy - bob, aim); else flashAt(m[0], m[1] + dy - bob, wp.bigFlash); }
  }
  ctx.restore();
};
// a soft shadow on the floor under a character standing or flying at height up
CHR.shadow = (x, gy, w, up = 0) => { const k = clamp(1 - up / 90, 0.25, 1), r = Math.round(w * (0.6 + 0.4 * k)); ctx.fillStyle = `rgba(14,10,30,${0.34 * k})`; for (let i = -1; i < 2; i++) { const q = r - (i ? 3 : 0); ctx.fillRect(Math.round(x) - q, Math.round(gy) + i, q * 2, 1); } };

// the floor under a hero in the air: the ground or the highest platform below the feet
function floorUnder(x, y) {
  let f = groundAt(x);
  for (const pl of LV.plats || []) if (x > pl.x && x < pl.x + pl.w && pl.y >= y - 2 && pl.y < f) f = pl.y;
  return f;
}
CHR.floorShadow = p => { const fy = p.onGround ? p.y : floorUnder(p.x, p.y); if (fy < H + 10 && fy - p.y < 100) CHR.shadow(p.x, fy, 9, fy - p.y); };
}
