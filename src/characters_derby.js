'use strict';
// =====================================================================================================================
// The cast, repainted (characters polish, 2026-12-22): the racecourse robots and the big machines of the GREAT EGGCUP
// DERBY (Mission 9). PAINT ONLY: the draws in src/level9_art.js, level9_machines.js, level9_robots.js and level9_bellows.js
// call the painters here and add their own warnings, words and moving parts. All positions are the ones they had.
// The three machines (TICKET PUNCH, BELLOWS, PHOTO FINISH) glint at a hit; the small robots turn white.
// Needs src/characters.js and src/characters_robots.js. Notes: tools/characters/notes.md.
// =====================================================================================================================
{
const { NONE, buf, put, rect, oval, poly, capsule, line, outline, mk } = M8.px, { I, P, memo } = M8, { part, limb, memoK, at, posed, rv, shadow } = CHR;
const INK = I('#202534'), ST = P('#2b3140', '#56606e', '#8a97a8', '#c3cdd8', '#f2f7fb'), STD = P('#1f2430', '#3b424d', '#56606e', '#7f8c9c');
const TL = P('#0f383e', '#1c5a5e', '#2f8584', '#5cb9a4', '#b4f0d4'), CR = P('#5c1420', '#97282e', '#d34c47', '#f28a70', '#ffd0b4'), GOLD = P('#6e430e', '#b9761f', '#efaa44', '#ffd884', '#fff6d0');
const WD = P('#3a1d1c', '#532c28', '#754238', '#9c6248', '#c89264'), CREAM = P('#a98d5e', '#dcc796', '#fff0bd', '#ffffff'), CLOTH = P('#1f1828', '#342840', '#4c3c5e', '#6e5a82'), LEATHER = P('#4a1118', '#7c1f26', '#b83a38', '#e06a54');
const lens = (b, x, y, r, c = '#2f6a78', l = '#a4edcf') => { oval(b, x, y, r, r, I('#10222c')); oval(b, x, y + 0.3, r * 0.82, r * 0.8, I(c)); oval(b, x + r * 0.2, y + r * 0.3, r * 0.45, r * 0.38, I(l)); rect(b, x - r * 0.55, y - r * 0.55, Math.max(1, Math.round(r * 0.34)), Math.max(1, Math.round(r * 0.34)), 0xffffff); };
const box = (b, x, y, w, h, r, o) => part(b, r, c => { rect(b, x + 1, y, w - 2, h, c); rect(b, x, y + 1, w, h - 2, c); }, null, o || { depth: 2.4, gain: 0.7 });
const D = CHR.derby = {};
const draw = (s, x, y) => at(s, x, y);

// ---- shared pieces: the wheel, the wind-up key, the brass bell and its hatch, the roll of tickets ----------------------
const wheelF = memoK((r, f) => {
  const b = buf(r * 2 + 6, r * 2 + 6, r + 3, r + 3), a0 = f * Math.PI / 24;
  part(b, STD, c => oval(b, 0, 0, r, r, c), null, { depth: 1.6 }); oval(b, 0, 0, r - 1.6, r - 1.6, I('#3a1d1c'));
  part(b, WD, c => { for (let y = -r; y < r; y++) for (let x = -r; x < r; x++) { const q = Math.hypot(x + 0.5, y + 0.5); if (q < r - 1.4 && q > r - 3.6) put(b, x, y, c); } }, null, { depth: 1.2 });
  for (let k = 0; k < 6; k++) { const a = a0 + k * Math.PI / 3; line(b, -0.5, -0.5, Math.cos(a) * (r - 3) - 0.5, Math.sin(a) * (r - 3) - 0.5, I(k % 2 ? '#dcc796' : '#fff0bd'), r > 9 ? 2 : 1); }
  part(b, GOLD, c => oval(b, 0, 0, Math.max(1.8, r * 0.26), Math.max(1.8, r * 0.26), c), null, { depth: 1.2 });
  outline(b, INK); return mk(b);
});
D.wheel = (x, y, r, turn) => draw(wheelF(Math.round(r), ((Math.round(turn / (Math.PI / 24)) % 8) + 8) % 8), x, y);
const keyF = memoK(k => {
  const b = buf(36, 36, 8, 24);
  part(b, GOLD, c => capsule(b, 0, 0, 12, -7, 1.7, 1.5, c), null, { depth: 1.4 });
  for (const d of [-1, 1]) { const x = 13 + d * 3, y = -9 + d * (2 + k); part(b, GOLD, c => oval(b, x, y, 4.4, 4.4, c), c => oval(b, x, y, 5.2, 5.2, c), { depth: 2, line: INK }); oval(b, x, y, 1.6, 1.6, INK); }
  outline(b, INK); return mk(b);
});
D.key = (x, y, t) => draw(keyF(Math.round(Math.abs(Math.sin(t / 12)) * 4)), x, y);
const bellF = memoK(k => {
  const b = buf(40, 36, 20, 20), a = k * 0.06, C = Math.cos(a), S = Math.sin(a), q = L => L.map(([x, y]) => [x * C - y * S, x * S + y * C]);
  part(b, GOLD, c => { const m = q([[0, 7]])[0]; oval(b, m[0] - k * 0.6, m[1], 3, 3, c); }, null, { depth: 2 });
  part(b, GOLD, c => poly(b, q([[-12, 5], [-7.5, -1], [-6.5, -9], [-3, -13], [4, -13], [7.5, -9], [8, -1], [12.5, 5]]), c), null, { depth: 5, gain: 1 });
  part(b, GOLD, c => poly(b, q([[-13, 3], [13, 3], [13, 6], [-13, 6]]), c), null, { depth: 1.4 });
  const h = q([[-3, -9], [-4, 0]]); line(b, h[0][0], h[0][1], h[1][0], h[1][1], 0xffffff); const t = q([[0, -14]])[0]; part(b, GOLD, c => oval(b, t[0], t[1], 2.4, 2.2, c));
  outline(b, INK); return mk(b);
});
D.bell = (x, y, swing) => draw(bellF(Math.round(Math.sin(swing) * 3)), x, y);
const hatch = memo(() => {
  const b = buf(30, 24, 15, 14); box(b, -12, -11, 24, 18, ST, { depth: 2.4, gain: 0.7, amb: 0.35 });
  rect(b, -9, -8, 18, 12, I('#2a3f4a')); for (let y = -7; y < 4; y += 3) { rect(b, -8, y, 16, 2, I('#4d6b74')); rect(b, -8, y, 16, 1, I('#90b8a7')); }
  for (const x of [-11, 10]) for (const y of [-10, 5]) put(b, x, y, I('#f2f7fb')); part(b, GOLD, c => { oval(b, 0, -1, 3.4, 3.4, c); }, null, { depth: 1.6 }); rect(b, -1, -1, 2, 3, INK);
  outline(b, INK); return mk(b);
});
D.hatch = (x, y) => draw(hatch(), x, y);
const rollF = memoK(f => {
  const b = buf(56, 36, 30, 18), a0 = f * Math.PI / 12;
  // the loose end of the strip trails behind, with punched holes
  part(b, CREAM, c => poly(b, [[-26, 8], [-15, 4.5], [-5, 6], [-5, 10], [-15, 8.5], [-26, 12.5]], c), null, { depth: 1.4 }); for (const [x, y] of [[-22, 9], [-18, 7], [-14, 6], [-10, 7]]) rect(b, x, y, 2, 1, I('#754238'));
  part(b, CR, c => oval(b, 0, 0, 13, 13, c), null, { depth: 3 }); part(b, CREAM, c => oval(b, 0, 0, 10, 10, c), null, { depth: 2.4 });
  for (const r of [8, 6.2]) for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; if ((i + f) % 5) put(b, Math.cos(a) * r - 0.5, Math.sin(a) * r - 0.5, I('#dcc796')); }
  for (let k = 0; k < 2; k++) { const a = a0 + k * Math.PI; line(b, Math.cos(a) * 4 - 0.5, Math.sin(a) * 4 - 0.5, Math.cos(a) * 9 - 0.5, Math.sin(a) * 9 - 0.5, I('#d34c47'), 2); }
  for (let k = 0; k < 8; k++) { const a = a0 + k * Math.PI / 4; put(b, Math.cos(a) * 11.4 - 0.5, Math.sin(a) * 11.4 - 0.5, I('#fff0bd')); }
  part(b, GOLD, c => oval(b, 0, 0, 3.6, 3.6, c), null, { depth: 2 }); oval(b, 0, 0, 1.4, 1.4, INK);
  outline(b, INK); return mk(b);
});
D.ticketRoll = (x, y, dir, turn) => { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (dir < 0) ctx.scale(-1, 1); draw(rollF(((Math.round(turn / (Math.PI / 12)) % 24) + 24) % 24), 0, 0); ctx.restore(); };

// ---- the egg in its cup, on the racing cart ----------------------------------------------------------------------------
const eggF = memoK((tilt, cracked, peek) => {
  const b = buf(56, 48, 28, 40), a = tilt * 0.05, C = Math.cos(a), S = Math.sin(a), q = (x, y) => [x * C - y * S, x * S + y * C];
  const pts = []; for (let i = 0; i < 28; i++) { const u = i / 28 * Math.PI * 2, y = -15 + Math.sin(u) * 15.5, w = 14.5 * (1 + (y + 15) * 0.014); pts.push(q(Math.cos(u) * w, y)); }
  part(b, P('#7d8a52', '#c4b878', '#f0e2a4', '#fff8d4'), c => poly(b, pts, c), null, { depth: 9, gain: 1 });
  for (const [x, y, r] of [[-7, -17, 2.6], [3, -8, 3], [5, -22, 2.4], [-3, -25, 1.8], [9, -14, 1.8], [-9, -8, 1.6]]) { const p = q(x, y); part(b, TL, c => oval(b, p[0], p[1], r, r * 0.9, c), null, { depth: 2 }); }
  if (cracked) { const Z = [[-11, -17], [-6, -13], [-2, -18], [2, -13], [6, -17], [11, -13]].map(p => q(...p)); for (let i = 0; i < 5; i++) { line(b, ...Z[i], ...Z[i + 1], INK); line(b, Z[i][0], Z[i][1] + 1, Z[i + 1][0], Z[i + 1][1] + 1, I('#7d8a52')); } }
  if (peek) { const e = q(0, -14); oval(b, e[0], e[1], 7, 3.6, INK); for (const s of [-1, 1]) { const p = q(s * 3, -14.5); oval(b, p[0], p[1], 1.8, 2, 0xfff0bd); put(b, p[0], p[1], INK); } }
  outline(b, INK); return mk(b);
});
D.egg = (x, y, cracked, tilt, peek) => draw(eggF(Math.round(tilt / 0.05), !!cracked, !!peek), x, y);
const cartF = memo(() => {
  const b = buf(70, 36, 35, 30);
  part(b, STD, c => rect(b, -18, -7, 36, 2, c));
  part(b, CR, c => poly(b, [[-25, -24], [25, -24], [19, -9], [-17, -9]], c), null, { depth: 4, gain: 0.8 });
  for (let i = 0; i < 9; i++) { rect(b, -19 + i * 4.6, -21, 1, 9, I('#97282e')); } rect(b, -15, -12, 32, 1, I('#5c1420'));
  part(b, GOLD, c => { rect(b, -27, -27, 54, 4, c); }, null, { depth: 1.6 }); for (let x = -24; x < 26; x += 6) put(b, x, -25, I('#6e430e'));
  part(b, GOLD, c => { rect(b, -17, -11, 35, 2, c); }, null, { depth: 1 });
  part(b, CREAM, c => oval(b, 0, -17, 6.6, 6.6, c), c => oval(b, 0, -17, 7.6, 7.6, c), { depth: 2, line: INK }); rect(b, -1, -21, 2, 8, INK); put(b, -2, -20, INK); rect(b, -2, -14, 4, 1, INK);
  outline(b, INK); return mk(b);
});
D.cart = (x, y) => draw(cartF(), x, y);

// ---- DERBY REEL: a runaway film reel: the rim turns, the eye in the hub does not ---------------------------------------
const reelF = memoK((r, f) => {
  const b = buf(r * 2 + 6, r * 2 + 6, r + 3, r + 3), a0 = f * Math.PI / 20;
  part(b, STD, c => oval(b, 0, 0, r, r, c), null, { depth: 1.6 }); part(b, TL, c => oval(b, 0, 0, r - 1.5, r - 1.5, c), null, { depth: 3, gain: 0.8 });
  for (let k = 0; k < 5; k++) { const a = a0 + k * Math.PI * 0.4, q = r * 0.58; oval(b, Math.cos(a) * q, Math.sin(a) * q, r * 0.23, r * 0.23, I('#0c2228')); put(b, Math.cos(a) * q, Math.sin(a) * q + r * 0.18, I('#5cb9a4')); }
  for (let k = 0; k < 10; k++) { const a = a0 + k * Math.PI / 5; put(b, Math.cos(a) * (r - 1) - 0.5, Math.sin(a) * (r - 1) - 0.5, I('#c3cdd8')); }
  part(b, GOLD, c => oval(b, 0, 0, r * 0.3, r * 0.3, c), null, { depth: 1.6 });
  outline(b, INK); return mk(b);
});
const reelAt = (x, y, r, turn) => draw(reelF(r, ((Math.round(turn / (Math.PI / 20)) % 8) + 8) % 8), x, y);
const reelEye = memoK((tell, look) => { const b = buf(16, 16, 8, 8); part(b, GOLD, c => oval(b, 0, 0, 5.2, 5.2, c), null, { depth: 1.4 }); oval(b, 0, 0, 3.8, 3.8, INK); oval(b, 0, 0, 3, 3, I(tell ? '#ffe276' : '#a4edcf')); oval(b, look, 0.3, 1.3, 1.6, INK); put(b, -2, -2, 0xffffff); if (tell) { line(b, -4, -4, 0, -2, INK, 2); line(b, 3, -4, 0, -2, INK, 2); } return mk(b); });
D.reelBot = e => {
  shadow(e.x, e.y, 13); D.key(e.x + 7, e.y - 18, e.t);
  FLASH = e.hitT > 0; reelAt(e.x, e.y - 13, 13, e.turn); draw(reelEye(e.phase === 'tell' || e.phase === 'roll', e.facing), e.x, e.y - 13); FLASH = false;
};

// ---- the barrier across the track --------------------------------------------------------------------------------------
const barrierF = memo(() => {
  const b = buf(44, 50, 22, 42);
  for (const x of [-9, 6]) { part(b, WD, c => rect(b, x, -28, 5, 28, c), null, { depth: 1.8 }); put(b, x + 2, -14, I('#3a1d1c')); part(b, STD, c => rect(b, x - 2, -2, 9, 2, c)); }
  part(b, WD, c => rect(b, -6, -14, 13, 3, c), null, { depth: 1.2 });
  part(b, STD, c => rect(b, -17, -37, 34, 16, c), null, { depth: 1.6 });
  for (let y = -35; y < -23; y++) for (let x = -15; x < 15; x++) { const k = ((x - y + 80) >> 2) % 2; put(b, x, y, I(k ? (y < -33 ? '#ffd884' : y > -26 ? '#b9761f' : '#efaa44') : '#24252e')); }
  for (const x of [-16, 15]) for (const y of [-36, -23]) put(b, x, y, I('#f2f7fb')); line(b, 4, -34, 7, -30, I('#fff6d0')); line(b, -9, -27, -7, -24, I('#6e430e'));
  for (const x of [-12, 11]) { part(b, GOLD, c => rect(b, x - 2, -39, 5, 2, c)); part(b, P('#8a1c1c', '#e8382c', '#ff9a80'), c => oval(b, x + 0.5, -40, 2.4, 2, c), null, { depth: 1.6 }); }
  outline(b, INK); return mk(b);
});
D.barrier = e => { shadow(e.x, e.y, 15); FLASH = e.hitT > 0; draw(barrierF(), e.x, e.y); FLASH = false; };

// ---- SHUTTERBUG: a flying box camera with a bug's face: the lens is its nose, two feelers, six little legs --------------
const bugF = memoK((tilt, leg, wink) => {
  const b = buf(64, 50, 28, 26);
  for (let i = 0; i < 3; i++) limb(b, STD, [[-6 + i * 5, 6], [-7 + i * 5 + leg, 10], [-5 + i * 5 + leg, 12]], 0.9, 0.7);
  box(b, -10, -9, 20, 16, TL, { depth: 3, gain: 0.8 }); part(b, WD, c => rect(b, -10, -2, 20, 5, c), null, { depth: 1.4 }); for (let x = -8; x < 9; x += 4) put(b, x, 0, I('#c89264'));
  part(b, GOLD, c => { rect(b, -10, -9, 3, 3, c); rect(b, 7, -9, 3, 3, c); rect(b, -10, 4, 3, 3, c); rect(b, 7, 4, 3, 3, c); }, null, { depth: 1 });
  part(b, STD, c => rect(b, -4, -13, 8, 4, c), null, { depth: 1.4 }); rect(b, -3, -12, 6, 2, I(tilt ? '#ffe276' : '#fff0bd'));                       // the flash bulb's window
  for (let i = 0; i < 3; i++) part(b, i % 2 ? CLOTH : LEATHER, c => rect(b, 9 + i * 3, -6 + i + tilt * (i + 1) / 3, 3, 12 - i * 2, c), null, { depth: 1.4 });
  part(b, GOLD, c => oval(b, 19, tilt, 5.4, 5.6, c), c => oval(b, 19, tilt, 6.2, 6.4, c), { depth: 1.8, line: INK }); lens(b, 19, tilt, 3.8, tilt ? '#8a5a1c' : '#2f6a78', tilt ? '#ffe276' : '#a4edcf');
  if (wink) rect(b, 15, tilt - 1, 8, 2, I('#b9761f'));
  limb(b, STD, [[6, -9], [10, -14], [14, -14]], 0.8, 0.6); put(b, 14, -15, I('#ffd884')); limb(b, STD, [[2, -13], [5, -17], [9, -18]], 0.8, 0.6); put(b, 9, -19, I('#ffd884'));
  outline(b, INK); return mk(b);
});
D.shutterbug = e => {
  const x = Math.round(e.x), y = Math.round(e.y), f = e.facing, w = Math.abs(Math.sin(e.t / 2)) * 12 + 3;
  R(x - 14, y - 19, 28, 1, 'rgba(255,240,189,0.35)'); R(x - w, y - 19, w * 2, 2, '#202534'); R(x - w + 1, y - 19, w * 2 - 2, 1, '#ffd884'); R(x - 1, y - 18, 2, 5, '#202534');
  ctx.save(); ctx.translate(x - f * 12, y - 2); ctx.scale(-f, 1); D.key(0, 0, e.t); ctx.restore();
  posed(e, x, y, f, () => draw(bugF(e.state === 'aim' ? 4 : 0, Math.round(Math.sin(e.t / 7)), e.t % 130 < 5 && e.state !== 'aim'), 0, 0));
};

// ---- SPRINGFIN: a tin flying fish on a jack-in-the-box spring ----------------------------------------------------------
const FISH = P('#22383e', '#3e5c62', '#648890', '#9cc4c4', '#e0f8f0');
const finF = memoK((up, k) => {
  const b = buf(56, 60, 28, 34);
  for (let i = 0; i < 5; i++) part(b, i % 2 ? GOLD : STD, c => capsule(b, -4.5, 3 + i * k, 4.5, 4.6 + i * k, 1.1, 1.1, c), null, { depth: 1 });
  part(b, GOLD, c => { poly(b, [[-10, -8], [-19, -15], [-16, -7], [-19, 1]], c); }, null, { depth: 2 }); for (const y of [-11, -7, -3]) line(b, -17, y, -11, -7, I('#b9761f'));     // tail
  part(b, FISH, c => { oval(b, 0, -8, 11, 9.6, c); }, null, { depth: 6, gain: 1 });
  part(b, CREAM, c => { for (let y = -5; y < 2; y++) for (let x = -9; x < 10; x++) if (((x + 0.5) / 10.2) ** 2 + ((y + 8.5) / 8.8) ** 2 < 1) put(b, x, y, c); }, null, { depth: 2 }); for (let x = -7; x < 8; x += 3) rect(b, x, -4, 1, 5, I('#dcc796'));
  for (const [x, y] of [[-6, -12], [-3, -9], [-7, -8], [-2, -13], [-4, -6]]) { put(b, x, y, I('#e0f8f0')); put(b, x, y + 1, I('#3e5c62')); }                                       // scales
  part(b, GOLD, c => poly(b, up ? [[-8, -15], [-4, -24], [3, -23], [5, -16]] : [[-9, -14], [-9, -21], [-1, -21], [5, -16]], c), null, { depth: 2 }); for (let i = 0; i < 3; i++) line(b, -5 + i * 3, -16, -5 + i * 3, -21, I('#b9761f'));
  part(b, GOLD, c => poly(b, up ? [[-2, -6], [-9, 1], [-3, 0], [2, -4]] : [[-2, -6], [-10, -10], [-7, -4], [2, -4]], c), c => poly(b, up ? [[-2, -7], [-11, 2], [-3, 1], [3, -4]] : [[-2, -7], [-12, -11], [-8, -3], [3, -3]], c), { depth: 1.6, line: INK });
  oval(b, 5, -11, 4.2, 4.2, INK); oval(b, 5, -11, 3.3, 3.3, 0xfff0bd); oval(b, 6, -11, 1.6, 1.8, INK); put(b, 5, -12, 0xffffff); line(b, 1, -15, 6, -14, INK, 2);
  rect(b, 6, -5, 5, 2, INK); put(b, 7, -5, 0xffffff); put(b, 9, -5, 0xffffff);
  outline(b, INK); return mk(b);
});
D.springfin = (e, x, y, up) => {
  D.key(x - 6, y - 15, e.t); posed(e, x, y, 1, () => draw(finF(up, up ? 4 : 3), 0, 0));
  if (up) for (let i = 0; i < 3; i++) R(x - 6 + i * 5, y + 8 + i * 3, 2, 3, i % 2 ? '#ffe276' : '#ff8a3d');
};

// ---- PEEPER: a brass steam whistle with wings, a bird's face and a lid that lifts before it blows ------------------------
const peepF = memoK((tell, wing, wink) => {
  const b = buf(48, 48, 24, 28), cap = tell ? 3 : 0;
  for (const s of [-1, 1]) for (let i = 1; i >= 0; i--) part(b, i ? WD : TL, c => poly(b, [[s * 7, -6 + i * 3], [s * (17 - i * 2), -10 + wing + i * 3], [s * (15 - i * 2), 0 + wing * 0.4 + i * 2], [s * 7, 2 + i * 2]], c), null, { depth: 1.6 });
  part(b, GOLD, c => { oval(b, 0, 4, 8.4, 7, c); rect(b, -8, -12, 16, 16, c); }, null, { depth: 5, gain: 1 });
  rect(b, -8, 3, 16, 1, I('#6e430e')); part(b, WD, c => rect(b, -5, 5, 10, 3, c)); rect(b, -4, 6, 8, 1, INK);                                           // the whistle's slot
  for (const x of [-4, 3]) { oval(b, x + 0.5, -6, 3, 3, INK); if (wink) rect(b, x - 2, -6, 5, 1, I('#ffd884')); else { oval(b, x + 0.5, -6, 2.2, 2.2, I(tell ? '#ffe276' : '#a4edcf')); rect(b, x, -6, 2, 2, INK); put(b, x - 1, -8, 0xffffff); } }
  part(b, CR, c => poly(b, [[-3, -3], [3, -3], [0, 2]], c), null, { depth: 1.4 });
  part(b, GOLD, c => { rect(b, -10, -16 - cap, 20, 3, c); oval(b, 0, -17 - cap, 6, 3, c); }, null, { depth: 1.6 }); part(b, CR, c => oval(b, 0, -20 - cap, 2, 2, c)); if (cap) rect(b, -6, -13, 12, 1, I('#e0f8f0'));
  outline(b, INK); return mk(b);
});
D.peeper = (e, x, y) => { D.key(x + 8, y - 2, e.t); posed(e, x, y, 1, () => draw(peepF(e.state === 'warn', e.state === 'quiet' ? 0 : Math.round(Math.sin(e.t / 2) * 3), e.state === 'quiet' && e.t % 100 < 5), 0, 0)); };

// ---- PHOTO FINISH: a plate camera on brass legs, with the photographer leaning out of its dark cloth -------------------
const camBody = memo(() => {
  const b = buf(100, 70, 44, 104);
  box(b, -35, -92, 71, 45, TL, { depth: 5, gain: 0.8 });
  part(b, WD, c => rect(b, -34, -56, 69, 8, c), null, { depth: 2 }); for (let x = -30; x < 34; x += 9) put(b, x, -52, I('#c89264'));
  rect(b, -31, -88, 62, 1, I('#5cb9a4')); rect(b, -31, -59, 62, 1, I('#0f383e'));
  part(b, GOLD, c => { for (const x of [-35, 29]) for (const y of [-92, -54]) { rect(b, x, y, 7, 3, c); rect(b, x === 29 ? 33 : -35, y, 3, 7, c); } }, null, { depth: 1.4 });
  for (const x of [-33, 34]) for (const y of [-91, -49]) put(b, x, y, I('#6e430e'));
  // speaker louvres and a maker's plate
  for (let i = 0; i < 4; i++) { rect(b, 9, -69 + i * 3, 21, 2, I('#0f383e')); rect(b, 9, -68 + i * 3, 21, 1, I('#5cb9a4')); }
  part(b, STD, c => rect(b, -13, -48, 26, 5, c), null, { depth: 1.6 }); rect(b, -11, -47, 22, 1, I('#c3cdd8'));
  // axles of the film reels
  for (const x of [-16, 14]) part(b, STD, c => rect(b, x - 2, -96, 4, 5, c));
  outline(b, INK); return mk(b);
});
const camLens = memoK((r, tell) => {
  const b = buf(52, 52, 26, 26);
  part(b, STD, c => oval(b, 0, 0, 19.5, 19.5, c), null, { depth: 2 }); part(b, GOLD, c => oval(b, 0, 0, 18, 18, c), null, { depth: 3.4, gain: 1 });
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; put(b, Math.cos(a) * 15.4 - 0.5, Math.sin(a) * 15.4 - 0.5, I('#6e430e')); }
  oval(b, 0, 0, 13, 13, INK); part(b, P('#142a38', '#203e50', '#2f5a6c', '#4a8290'), c => oval(b, 0, 0, 12, 12, c), null, { depth: 4 });
  // iris blades round the opening
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.4; line(b, Math.cos(a) * r, Math.sin(a) * r, Math.cos(a + 0.7) * 11, Math.sin(a + 0.7) * 11, I('#142a38')); }
  oval(b, 0, 0, r + 1, r + 1, I('#0c1a22')); oval(b, 0, 0, r, r, I(r < 5 ? '#0c1a22' : tell ? '#ffe276' : '#a4edcf')); if (r > 5) { oval(b, 2, 2, r * 0.62, r * 0.58, I(tell ? '#fff6d0' : '#d8fff0')); }
  oval(b, 0.5, 0.5, Math.min(3, r * 0.5), Math.min(3.4, r * 0.55), I('#0c1a22')); rect(b, -6, -7, 4, 4, 0xffffff); rect(b, 4, 5, 2, 2, I('#d8fff0'));
  outline(b, INK); return mk(b);
});
const camLeg = memoK((side, step) => {
  const b = buf(50, 34, 25, 28); limb(b, GOLD, [[0, -23], [step, -5]], 2.4, 1.8); part(b, TL, c => { rect(b, step - 9, -5, 18, 5, c); rect(b, step - 7, -6, 13, 2, c); }, null, { depth: 2 }); rect(b, step - 9, -1, 18, 1, I('#0f383e'));
  part(b, TL, c => oval(b, 0, -23, 4, 4, c), null, { depth: 2 }); put(b, -1, -24, I('#b4f0d4')); outline(b, INK); return mk(b);
});
const camThigh = memoK((side, up) => { const b = buf(90, 70, 45, 64); limb(b, GOLD, [[side * 15, -48 + up], [side * 30, -23]], 3, 2.6); outline(b, INK); return mk(b); });
const operator = memoK(sleepy => {
  const b = buf(56, 34, 6, 110);
  part(b, CLOTH, c => poly(b, [[2, -91], [6, -102], [14, -108], [25, -106], [30, -99], [41, -88], [30, -90], [22, -90]], c), null, { depth: 5, gain: 0.9 }); for (const [x0, y0, x1, y1] of [[24, -102, 32, -91], [28, -103, 37, -91]]) line(b, x0, y0, x1, y1, I('#1f1828'));
  part(b, P('#3e6640', '#6f9c62', '#a5cf95', '#dcf4bc'), c => { oval(b, 15.5, -96, 8, 6, c); oval(b, 8.4, -93.6, 3.4, 2.6, c); }, null, { depth: 4 });                        // a green snout
  put(b, 6, -95, I('#3e6640')); rect(b, 7, -92, 6, 1, I('#3e6640')); part(b, P('#3e6640', '#6f9c62', '#a5cf95'), c => oval(b, 21, -99, 2.4, 3, c));
  part(b, GOLD, c => oval(b, 13, -98, 4, 4, c), null, { depth: 1.4 }); if (sleepy) { oval(b, 13, -98, 2.8, 2.8, I('#6f9c62')); rect(b, 10, -98, 6, 1, INK); } else { oval(b, 13, -98, 2.8, 2.8, 0xfff0bd); rect(b, 11, -99, 2, 3, INK); put(b, 13, -100, 0xffffff); }
  part(b, CR, c => { oval(b, 16, -104, 9, 2.8, c); oval(b, 18, -106, 6, 2.6, c); }, null, { depth: 2 }); rect(b, 18, -109, 1, 2, I('#97282e'));                                     // a beret
  outline(b, INK); return mk(b);
});
const hood = memo(() => { const b = buf(12, 24, 6, 12); part(b, GOLD, c => rect(b, -3, -9, 5, 19, c), null, { depth: 1.8 }); rect(b, -1, -7, 1, 15, I('#6e430e')); outline(b, INK); return mk(b); });
D.camera = e => {
  const x = Math.round(e.x), y = Math.round(e.y), active = e.phase === 'open', tall = e.max - e.hp >= 5 ? 20 : 0, walk = e.phase === 'walk';
  const bob = Math.round((walk ? Math.sin(e.t / 5) * 3 : 0) - tall), B = y + bob;
  for (const s of [-1, 1]) { draw(camThigh(s, bob), x, y); draw(camLeg(s, walk ? Math.round(Math.sin(e.t / 5 + s) * 8) : 0), x + s * 30, y); }
  D.key(x + 35, B - 67, e.t);
  // the film between two turning reels
  R(x - 16, B - 111, 30, 1, '#202534'); R(x - 16, B - 110, 30, 1, '#754238');
  draw(camBody(), x, B); reelAt(x - 16, B - 98, 12, e.t / 12); reelAt(x + 14, B - 98, 12, e.t / 12);
  draw(operator(e.phase === 'reset' && e.clock % 30 < 15), x + 13, B + (e.phase === 'reset' ? 2 : 0));
  // film windows fill as the exposures are taken
  for (let i = 0; i < e.max; i++) { const on = i < e.max - e.hp; RO(x + 1 + i * 5, B - 83, 5, 10, '#0f383e'); R(x + 2 + i * 5, B - 81, 3, 6, on ? '#fff0bd' : '#2f6a6c'); if (on) R(x + 2 + i * 5, B - 78, 3, 1, '#dcc796'); }
  // the bellows push the lens hood out while it aims
  const ext = e.phase === 'aim' ? Math.min(11, e.clock / 5) : 2;
  for (let i = 0; i < ext; i += 3) { R(x - 45 - i, B - 77, 4, 17, '#202534'); R(x - 44 - i, B - 76, 2, 15, i % 2 ? '#7c1f26' : '#b83a38'); }
  draw(camLens(active ? 3 : 9, e.phase === 'aim'), x - 29, B - 68);
  if (e.phase === 'aim') { const gap = Math.max(1, Math.round(9 - 7 * (e.clock % 72) / 72)); for (const s of [-1, 1]) { const q = x - 29 + s * (gap + 3); for (let j = 0; j < 14; j++) R(q - 1 - Math.round(s * j / 5), B - 75 + j, 4, 1, j === 0 || j === 13 ? '#202534' : '#477478'); } }
  draw(hood(), x - 44 - Math.round(ext), B - 69);
  R(x - 1, y - 43 - tall, 3, 15 + tall, '#202534'); R(x, y - 43 - tall, 1, 15 + tall, '#efaa44');
};

// ---- TICKET PUNCH: a conductor's punch press: a face with a cap, a ticket on its chest, a long arm with the red die ----
const punchBody = memo(() => {
  const b = buf(110, 100, 72, 108);
  // the boom over the track and its brace
  part(b, TL, c => rect(b, -64, -96, 90, 9, c), null, { depth: 3, gain: 0.8 }); for (let x = -58; x < 24; x += 8) put(b, x, -92, I('#0f383e')); part(b, GOLD, c => { rect(b, -65, -97, 5, 11, c); }, null, { depth: 1.4 });
  limb(b, TL, [[14, -58], [-39, -87]], 3, 3); rect(b, -30, -82, 1, 1, I('#b4f0d4'));
  part(b, STD, c => rect(b, -55, -88, 14, 5, c), null, { depth: 1.6 });                                                                                   // the piston's collar
  part(b, P('#2a4450', '#446676', '#6c94a0', '#b4dcd0'), c => rect(b, 14, -90, 12, 72, c), null, { depth: 3 }); for (let y = -50; y < -22; y += 6) rect(b, 16, y, 8, 1, I('#2a4450'));
  // chassis
  box(b, -24, -21, 60, 12, TL, { depth: 3.4, gain: 0.8 }); rect(b, -20, -12, 52, 1, I('#0f383e')); part(b, GOLD, c => { rect(b, -24, -21, 4, 12, c); rect(b, 32, -21, 4, 12, c); }, null, { depth: 1.4 });
  // the chest with its two windows for eyes
  box(b, -13, -87, 45, 37, TL, { depth: 4, gain: 0.85 }); rect(b, -10, -83, 39, 10, I('#0f383e')); rect(b, -9, -82, 37, 8, I('#193946')); rect(b, -9, -82, 37, 1, I('#2f6a78'));
  for (const x of [-12, 30]) for (const y of [-86, -52]) put(b, x, y, I('#b4f0d4'));
  // the ticket: cream card with a torn edge
  part(b, CREAM, c => rect(b, -11, -71, 42, 17, c), null, { depth: 1.8 }); for (let y = -70; y < -55; y += 3) { put(b, -11, y, I('#1c5a5e')); put(b, 30, y, I('#1c5a5e')); } rect(b, -8, -56, 36, 1, I('#a98d5e'));
  // the conductor's cap
  part(b, P('#1c1e30', '#2e3450', '#48527c', '#7484b0'), c => { poly(b, [[-13, -90], [-10, -100], [4, -104], [22, -103], [30, -98], [32, -90]], c); }, null, { depth: 5, gain: 0.9 });
  part(b, CR, c => rect(b, -13, -92, 46, 3, c), null, { depth: 1.4 }); part(b, STD, c => poly(b, [[-20, -87], [-14, -90], [12, -90], [10, -87]], c), null, { depth: 1.6 });
  part(b, GOLD, c => { oval(b, 8, -97, 4, 4, c); }, null, { depth: 1.8 }); rect(b, 7, -98, 2, 3, INK);
  outline(b, INK); return mk(b);
});
const dieF = memo(() => {
  const b = buf(64, 26, 32, 12); part(b, STD, c => rect(b, -14, -5, 28, 5, c), null, { depth: 1.8 });
  part(b, CR, c => rect(b, -27, 0, 54, 13, c), null, { depth: 3, gain: 0.9 }); for (let y = 8; y < 12; y++) for (let x = -26; x < 26; x++) put(b, x, y, I(((x + y + 40) >> 2) % 2 ? (y < 10 ? '#ffd884' : '#efaa44') : '#24252e'));
  for (const x of [-24, -12, 0, 12, 23]) put(b, x, 3, I('#ffd0b4')); for (let i = 0; i < 7; i++) rect(b, -23 + i * 7, 13, 3, 1, I('#c3cdd8'));
  outline(b, INK); return mk(b);
});
D.punch = (e, lift) => {
  const x = Math.round(e.x), y = Math.round(e.y), jaw = x - 48, bed = Math.round(groundAt(jaw)), dy = bed - Math.round(lift) - 15;
  shadow(x + 6, y, 32);
  for (const dx of [-13, 25]) D.wheel(x + dx, y - 8, 8, e.x / 7);
  // the piston behind the boom, and its die
  const top = y - 85, ph = Math.max(4, dy - top); R(jaw - 5, top, 10, ph, '#202534'); R(jaw - 4, top, 8, ph, '#8a97a8'); R(jaw - 3, top, 2, ph, '#f2f7fb'); R(jaw + 2, top, 2, ph, '#56606e');
  D.key(x + 27, y - 70, e.t);
  draw(punchBody(), x, y); draw(dieF(), jaw, dy);
  RO(jaw - 34, bed - 4, 66, 5, '#dcc796'); R(jaw - 34, bed - 4, 66, 1, '#ffffff'); for (let j = 0; j < 7; j++) R(jaw - 29 + j * 9, bed - 3, 1, 2, '#754238');
  const shut = e.phase === 'aim' && e.clock >= 72, wide = e.phase === 'aim';
  for (const dx of [-4, 16]) { R(x + dx - 1, y - 81, 7, shut ? 2 : 6, wide ? '#ffe276' : '#fff0bd'); if (!shut) { R(x + dx + (e.phase === 'open' ? 1 : -1), y - 80, 3, 4, '#202534'); R(x + dx + (e.phase === 'open' ? 1 : -1), y - 80, 1, 1, '#ffffff'); } }
};

// ---- BELLOWS: the old steam organ: a carved cabinet, a fan of brass pipes, two dials for eyes ---------------------------
const PIPE = i => ({ px: -30 + i * 15, h: 36 + [0, 10, 18, 10, 0][i], lean: (i - 2) * 3 });
const organF = memo(() => {
  const b = buf(120, 150, 60, 142);
  for (const i of [0, 4, 1, 3, 2]) {
    const { px, h, lean } = PIPE(i); part(b, GOLD, c => poly(b, [[px - 4.5, -71], [px + lean - 4.5, -72 - h], [px + lean + 4.5, -72 - h], [px + 4.5, -71]], c), c => poly(b, [[px - 5.6, -71], [px + lean - 5.6, -73 - h], [px + lean + 5.6, -73 - h], [px + 5.6, -71]], c), { depth: 4.4, gain: 1.1, line: INK });
    const mx = px + lean * 0.2, my = -79; oval(b, mx, my, 2.6, 2, INK); rect(b, mx - 3, my - 3, 6, 1, I('#fff6d0'));                              // each pipe's mouth
    part(b, GOLD, c => rect(b, Math.round(px + lean * 0.62) - 5, -72 - Math.round(h * 0.62), 11, 2, c), null, { depth: 1 });
  }
  // cabinet: plinth, carved cornice, three painted panels
  part(b, WD, c => rect(b, -45, -71, 90, 58, c), null, { depth: 4, gain: 0.8 }); part(b, WD, c => { rect(b, -48, -74, 96, 5, c); rect(b, -48, -17, 96, 6, c); }, null, { depth: 2, amb: 0.65 });
  for (let x = -44; x < 46; x += 6) part(b, GOLD, c => oval(b, x + 1, -69, 1.9, 1.7, c), null, { depth: 1.2 });
  rect(b, -45, -14, 90, 1, I('#ffd884'));
  for (const x of [-39, -9, 21]) {
    part(b, GOLD, c => rect(b, x, -63, 23, 37, c), null, { depth: 1.4 }); part(b, TL, c => rect(b, x + 2, -61, 19, 33, c), null, { depth: 2.4, gain: 0.6, amb: 0.4 });
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI * 1.2; put(b, x + 11 + s * (2 + Math.sin(a) * 4), -34 + Math.cos(a) * 3 - i * 0.4, I('#5cb9a4')); }
    put(b, x + 11, -31, I('#ffd884'));
  }
  for (const x of [-14, 14]) { part(b, GOLD, c => oval(b, x, -44, 9, 9, c), c => oval(b, x, -44, 10, 10, c), { depth: 1.8, line: INK }); oval(b, x, -44, 7, 7, INK); }
  // the keyboard is its grin
  rect(b, -20, -25, 40, 7, INK); for (let i = 0; i < 13; i++) { rect(b, -19 + i * 3, -24, 2, 5, 0xfff0bd); if (i % 7 !== 2 && i % 7 !== 6 && i < 12) rect(b, -18 + i * 3, -24, 2, 3, INK); }
  outline(b, INK); return mk(b);
});
const capF = memo(() => { const b = buf(20, 10, 10, 6); part(b, GOLD, c => { rect(b, -6, -1, 12, 3, c); oval(b, 0, -1, 4, 2.4, c); }, null, { depth: 1.4 }); outline(b, INK); return mk(b); });
const pumpF = memoK(p => {
  const b = buf(34, 56, 6, 28), Q = [[0, -20], [13 + p, -10], [1, 0], [13 + p, 10], [0, 20]]; part(b, LEATHER, c => poly(b, Q, c), null, { depth: 3, gain: 0.9 });
  line(b, 0, -20, 12 + p, -10, I('#e06a54')); line(b, 1, 0, 12 + p, 10, I('#e06a54')); line(b, 0, -1, 12 + p, -9, I('#4a1118')); part(b, WD, c => { rect(b, -2, -22, 6, 3, c); rect(b, -2, 19, 6, 3, c); }, null, { depth: 1.2 });
  for (const y of [-10, 10]) put(b, 11 + p, y, I('#ffd884')); outline(b, INK); return mk(b);
});
// x: the cabinet's middle; cap: the pipe whose lid lifts (or -1)
D.organ = (e, x, gy, tell, cap) => {
  shadow(x, gy, 46);
  for (const dx of [-36, -14, 14, 36]) D.wheel(x + dx, gy - 7, 7, e.t / 20);
  draw(pumpF(Math.round(Math.sin(e.pump) * 5)), x + 45, gy - 40); D.key(x + 50, gy - 74, e.t); draw(organF(), x, gy);
  for (let i = 0; i < 5; i++) {
    const { px, h, lean } = PIPE(i), f = (G.t + i * 12) % 36; draw(capF(), x + px + lean, gy - 75 - h - (cap === i ? 4 : 0));
    ctx.save(); ctx.globalAlpha *= (1 - f / 36) * 0.5; ctx.fillStyle = '#cfede5'; circ(x + px + lean, gy - 80 - h - f * 0.6, 2 + f * 0.08); ctx.restore();    // steam puffs in time with its waltz
  }
  for (const dx of [-14, 14]) {
    ctx.fillStyle = tell ? '#ffe276' : '#a4edcf'; circ(x + dx, gy - 44, 6); R(x + dx - 4, gy - 49, 3, 2, '#ffffff');
    for (let i = 0; i < 6; i++) R(x + dx + Math.cos(e.t / 9) * i - 1, gy - 44 + Math.sin(e.t / 9) * i - 1, 2, 2, '#202534');
  }
};

// ---- CORNY: a striped popcorn cart with an awning, glass tank, brass trim and a cheeky face --------------------------
const CRM = P('#b89a70', '#e8d4a8', '#fff2d0', '#ffffff'), CRR = P('#6a1218', '#b02a2c', '#e04a40', '#ff8a78');
const cornyF = memoK((spin, tell, pop, key) => {
  const b = buf(84, 80, 42, 66);
  // wind-up key at the back
  part(b, GOLD, c => rect(b, -20, -21, 8, 2, c)); const kw = [5, 3.4, 1.6, 3.4][key]; part(b, GOLD, c => { oval(b, -22, -20 - 4, kw * 0.8 + 1, 3.6, c); oval(b, -22, -20 + 4, kw * 0.8 + 1, 3.6, c); }, null, { depth: 2 }); if (kw > 2) { put(b, -22, -24, I('#7a5410')); put(b, -22, -16, I('#7a5410')); }
  // cart body: stripes lit as one round drum
  for (let i = 0; i < 6; i++) part(b, i % 2 ? CRM : CRR, c => rect(b, -12 + i * 4, -27, 4, 19, c), null, { depth: 2, amb: [0.3, 0.45, 0.6, 0.7, 0.55, 0.4][i], gain: 0.25 });
  part(b, GOLD, c => { rect(b, -14, -10, 28, 3, c); rect(b, -14, -29, 28, 2, c); }, null, { depth: 1.4 }); for (let x = -12; x < 13; x += 5) put(b, x, -9, I('#7a5410'));
  // face
  const ly = -21; rect(b, -5, ly - 2, 17, 8, I('#14151c')); rect(b, -4, ly - 1, 15, 6, I('#20303a'));
  for (const x of [-1, 7]) { oval(b, x + 0.5, ly + 1.5, 2.4, 2.4, I(tell ? '#ffe276' : '#8af0cc')); put(b, x, ly, 0xffffff); put(b, x + 1, ly + 2, I('#14151c')); } if (tell) { rect(b, -3, ly - 1, 4, 1, I('#14151c')); rect(b, 7, ly - 1, 4, 1, I('#14151c')); }
  rect(b, 1, ly + 7, 7, 2, I('#6a1218')); for (let i = 0; i < 3; i++) put(b, 2 + i * 2, ly + 7, 0xffffff);
  // the glass tank and the popcorn heaped in it
  part(b, P('#5f98a0', '#9ed0d0', '#d8f4f0'), c => rect(b, -10, -40, 20, 11, c), null, { depth: 3 });
  const K = [[-7, -32], [-3, -31.5], [1, -32], [5, -31.5], [8, -32.5], [-5, -35], [0, -35.5], [4, -35], [-2, -38 + pop], [6, -37 - pop]]; for (const [x, y] of K) part(b, P('#d0a050', '#ffe8a0', '#fff8e0', '#ffffff'), c => { oval(b, x, y, 2.4, 2, c); }, null, { depth: 1.8 });
  rect(b, -9, -39, 1, 9, 0xffffff); rect(b, 9, -40, 1, 11, I('#5f98a0'));
  // awning lid with a scalloped edge
  const L = tell ? 5 : 0; for (let i = 0; i < 6; i++) part(b, i % 2 ? CRM : CRR, c => { poly(b, [[-9 + i * 3, -48 - L], [-6 + i * 3, -48 - L], [-8 + i * 4, -42 - L], [-12 + i * 4, -42 - L]], c); rect(b, -12 + i * 4, -43 - L, 4, 2, c); rect(b, -11 + i * 4, -41 - L, 2, 1, c); }, null, { depth: 2, gain: 0.35, amb: 0.4 + i * 0.05 });
  part(b, GOLD, c => oval(b, 0, -50 - L, 2.2, 2.2, c));
  if (L) for (const [x, y] of [[-6, -42 + pop], [0, -44 - pop], [6, -42]]) part(b, P('#d0a050', '#ffe8a0', '#fff8e0', '#ffffff'), c => oval(b, x, y, 2.4, 2, c), null, { depth: 1.8 });
  // brass wheels
  for (const x of [-8, 8]) { oval(b, x, -6, 6, 6, I('#14151c')); part(b, GOLD, c => oval(b, x, -6, 5.2, 5.2, c), null, { depth: 2 }); oval(b, x, -6, 3.6, 3.6, I('#5b3a1e')); for (let i = 0; i < 3; i++) { const a = spin * Math.PI / 12 + i * Math.PI / 3; M8.px.line(b, x + Math.cos(a) * 3.4, -6 + Math.sin(a) * 3.4, x - Math.cos(a) * 3.4, -6 - Math.sin(a) * 3.4, I('#ffcf4a')); } oval(b, x, -6, 1.4, 1.4, 0xfff0b0); }
  outline(b); return mk(b);
});
D.corny = e => {
  shadow(e.x, e.y, 14);
  ctx.save(); ctx.translate(Math.round(e.x), Math.round(e.y)); ctx.scale(e.facing || -1, 1); FLASH = e.hitT > 0;
  const tell = e.state === 'tell' || (e.kernels || []).length > 0; at(cornyF(((Math.round((e.turn || 0) * 4) % 4) + 4) % 4, tell, tell ? (e.t >> 2) % 2 : 0, (e.t >> 3) % 4), 0, 0); FLASH = false; ctx.restore();
};
}
