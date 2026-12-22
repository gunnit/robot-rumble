'use strict';
// PROPOSAL DRAFT (characters polish, 2026-12-22): six of the plainest robots repainted. Same size, same feet, same box, same
// warnings (the red charge, '!', sight line, rings stay as they are in the game's own files). Loaded after draft-heroes.js.
{
const { buf, put, rect, oval, poly, capsule, tube, outline, mk } = M8.px, { I, P, mixI, memo } = M8, { part, limb } = CHR;
const ST = P('#2b3140', '#56606e', '#8a97a8', '#c3cdd8', '#f2f7fb'), STD = P('#1f2430', '#3b424d', '#56606e', '#7f8c9c'), GD = P('#1c222c', '#2c3440', '#4d5866', '#76849a');
const KH = P('#3f381a', '#6b6030', '#978845', '#c0b065', '#e8dc98'), RB = P('#14151c', '#24252e', '#3a3c48', '#5a5d6c'), RED = P('#5a0f12', '#a81f1c', '#e8382c', '#ff8a70', '#ffd0c4');
const OR = P('#7a2f0c', '#c2541a', '#f0802c', '#ffb060', '#ffe0a8'), WD = P('#5b3a1e', '#8a5a1e', '#b7792b', '#e0a656'), GOLD = P('#7a5410', '#c98f24', '#ffcf4a', '#fff0b0');
const rv = (b, x, y, c = '#2b3140', l = '#f2f7fb') => { put(b, x, y, I(l)); put(b, x + 1, y + 1, I(c)); };
const eye = (b, x, y, r, on = true) => { oval(b, x, y, r + 1.2, r + 1.2, I('#14151c')); part(b, on ? RED : P('#2a0c0e', '#5a1a1a', '#7a2a24'), c => oval(b, x, y, r, r, c), null, { depth: r, amb: 0.6 }); if (on) put(b, x - 1, y - r + 1, 0xffffff); };
const memoK = f => { const m = new Map(); return (...a) => { const k = a.join(); let v = m.get(k); if (!v) m.set(k, v = f(...a)); return v; }; };
const at = (s, x, y) => ctx.drawImage(FLASH && s.white ? s.white : s.img, Math.round(x) - s.ox, Math.round(y) - s.oy);
const PX = CHR.robots = {};

// ---- SOLDIER: a dented tin trooper, round helmet, glowing visor slit, ball joints, a coil pack on its back -----------
const FOOT = [[6, 0], [3, 0], [-1, 0], [-5, 0], [-7, -2], [-5, -4], [0, -4], [5, -2]], BOB = [0, 1, 0, -1, 0, 1, 0, -1];
const sLeg = (b, hx, hy, fx, fy, back) => {
  const r = back ? STD : ST, kx = (hx + fx) / 2 + 1.8, ky = (hy + fy - 3) / 2;
  limb(b, r, [[hx, hy], [kx, ky]], 1.7, 1.5); limb(b, r, [[kx, ky], [fx, fy - 3]], 1.4, 2);
  oval(b, kx, ky, 1.7, 1.7, I(back ? '#3b424d' : '#56606e')); if (!back) put(b, kx, ky - 1, I('#f2f7fb'));
  part(b, back ? STD : GD, c => { rect(b, Math.round(fx) - 3, Math.round(fy) - 3, 6, 3, c); rect(b, Math.round(fx) + 2, Math.round(fy) - 2, 3, 2, c); }); if (!back) rect(b, Math.round(fx) - 2, Math.round(fy) - 3, 4, 1, I('#76849a'));
};
PX.soldier = memoK((f, aim, blink) => {
  const b = buf(64, 64, 26, 54), bob = f < 0 ? 0 : BOB[f], ty = -21 + bob;
  const B = f < 0 ? [-4, 0] : FOOT[(f + 4) % 8], F = f < 0 ? [3, 0] : FOOT[f];
  sLeg(b, -2, -12 + bob, B[0], B[1], true);
  // back pack with a coil and a lamp
  part(b, STD, c => rect(b, -10, ty + 1, 5, 9, c)); for (let i = 0; i < 3; i++) rect(b, -10, ty + 2 + i * 3, 4, 1, I('#c98f24'));
  limb(b, STD, [[-3, ty + 3], [1, ty + 7], [8, ty + 6]], 1.4, 1.3);
  // pelvis, barrel chest with a glowing gauge
  part(b, GD, c => rect(b, -4, ty + 8, 9, 3, c));
  part(b, ST, c => { oval(b, 0, ty + 4.5, 7, 5.6, c); }, null, { depth: 5, gain: 0.8 });
  rect(b, -5, ty + 7, 10, 1, I('#56606e'));
  oval(b, 3, ty + 4, 2.6, 2.6, I('#2b3140')); oval(b, 3, ty + 4, 1.7, 1.7, I(blink ? '#ff5a3c' : '#a81f1c')); put(b, 2, ty + 3, I('#ffd0c4'));
  rv(b, -4, ty + 1); rv(b, -5, ty + 5);
  sLeg(b, 1, -12 + bob, F[0], F[1], false);
  // helmet: dome, crest, brim, visor, jaw grille, ear bolt
  part(b, STD, c => rect(b, -4, ty - 2, 8, 3, c));
  part(b, ST, c => { oval(b, 0, ty - 6, 7, 6.2, c); rect(b, -6, ty - 6, 13, 4, c); }, null, { depth: 5.5, gain: 0.85 });
  part(b, RED, c => { rect(b, -3, ty - 13, 6, 2, c); rect(b, -5, ty - 12, 3, 2, c); }, null, { depth: 1.5 });
  rect(b, -1, ty - 8, 9, 5, I('#14151c')); rect(b, 0, ty - 7, 8, 3, I('#a81f1c')); rect(b, 1, ty - 6, 7, 1, I('#ff5a3c')); rect(b, 0, ty - 7, 8, 1, I('#e8382c'));
  rect(b, aim ? 4 : 2 + (blink ? 2 : 0), ty - 7, 3, 3, I('#ffd0c4')); put(b, aim ? 5 : 3 + (blink ? 2 : 0), ty - 6, 0xffffff);
  rect(b, 0, ty - 2, 7, 2, I('#56606e')); for (let i = 0; i < 3; i++) rect(b, 1 + i * 2, ty - 2, 1, 2, I('#14151c'));
  oval(b, -4, ty - 4, 2, 2, I('#56606e')); put(b, -5, ty - 5, I('#f2f7fb'));
  for (let i = 0; i < 3; i++) put(b, -4 + i, ty - 10 - (i > 1 ? 0 : 0), I('#f2f7fb'));
  // rifle and near arm
  part(b, GD, c => { rect(b, 3, ty + 4, 12, 3, c); rect(b, 1, ty + 5, 3, 3, c); rect(b, 6, ty + 7, 2, 3, c); }, c => rect(b, 2, ty + 3, 14, 5, c), { line: M8.OUTI }); rect(b, 15, ty + 5, 4, 1, I('#4d5866')); rect(b, 8, ty + 5, 5, 1, I('#ff5a3c')); put(b, 9, ty + 5, I('#ffd0c4'));
  limb(b, ST, [[-2, ty + 3], [-1, ty + 7], [4, ty + 7]], 1.7, 1.5, { line: M8.OUTI });
  part(b, ST, c => oval(b, -2, ty + 2, 3.6, 3, c), c => oval(b, -2, ty + 2, 4.4, 3.8, c), { depth: 3, gain: 0.9 }); rect(b, -4, ty + 4, 4, 1, I('#e8b43a'));
  outline(b);
  return mk(b);
});
PX.drawSoldier = function (e) {
  ctx.save(); ctx.translate(Math.round(e.x), Math.round(e.y)); ctx.scale(e.facing, 1); FLASH = e.hitT > 0;
  at(PX.soldier(e.moving ? Math.floor(e.t / 4) % 8 : -1, e.state === 'aim', e.t % 40 < 20), 0, 0);
  FLASH = false; ctx.restore();
};

// ---- DRONE: a beetle-shaped flyer: shell, one big lens, ducted rotors, a bomb held in claws ---------------------------
PX.drone = memoK((look, lamp, bomb) => {
  const b = buf(60, 40, 30, 28);
  for (const s of [-1, 1]) { limb(b, STD, [[s * 6, -12], [s * 12, -16]], 1.5, 1.2); part(b, GD, c => rect(b, s * 12 - 2, -20, 4, 5, c)); part(b, ST, c => rect(b, s * 12 - 3, -16, 6, 2, c)); }
  if (bomb) { part(b, GD, c => oval(b, 0, -2.5, 3, 3.4, c), null, { depth: 3 }); rect(b, -3, -3, 6, 1, I('#ffcf4a')); put(b, 0, 0, I(lamp ? '#ff5a3c' : '#5a1a1a')); }
  limb(b, STD, [[-4, -6], [-5, -4], [-3, -2]], 1, 0.8); limb(b, STD, [[4, -6], [5, -4], [3, -2]], 1, 0.8);
  part(b, ST, c => { oval(b, 0, -10.5, 10, 5.5, c); }, null, { depth: 5, gain: 0.9 });
  part(b, RED, c => { poly(b, [[-9, -12], [-6, -16], [6, -16], [9, -12], [5, -13], [-5, -13]], c); }, null, { depth: 2 });
  rect(b, -9, -9, 18, 1, I('#56606e'));
  eye(b, 0.5, -9, 4); oval(b, 0.5 + look, -8.6, 1.2, 1.6, I('#5a0f12')); put(b, look - 1, -11, 0xffffff);
  put(b, -8, -10, I(lamp ? '#ffcf4a' : '#7a5410')); put(b, 7, -10, I(lamp ? '#7a5410' : '#ffcf4a')); rv(b, -6, -8); 
  outline(b); return mk(b);
});
PX.drawDrone = function (e) {
  ctx.save(); ctx.translate(Math.round(e.x), Math.round(e.y)); ctx.scale(e.facing, 1); FLASH = e.hitT > 0;
  const look = clamp(Math.round((nearestPlayer(e.x).x - e.x) * e.facing / 20), -2, 2), f = Math.floor(e.t / 2) % 3;
  at(PX.drone(look, e.t % 30 < 15, e.cd < 40), 0, 0); FLASH = false;
  for (const rx of [-12, 12]) { const w = [18, 10, 14][f]; R(rx - 9, -21, 18, 1, 'rgba(220,240,255,0.35)'); R(rx - 9, -20, 18, 1, 'rgba(40,60,80,0.25)'); R(rx - w / 2, -21, w, 1, '#ffffff'); R(rx - w / 2, -20, w / 2, 1, '#9fb4c8'); }
  ctx.restore();
};

// ---- IRON RAM: cast turret, sloped armour, sprung road wheels, a real ram -------------------------------------------
PX.tank = memoK((off, spin, hot) => {
  const b = buf(150, 80, 60, 66);
  // track: links round the wheels
  part(b, RB, c => { capsule(b, -29, -7, 29, -7, 6.6, 6.6, c); }, null, { depth: 3 });
  for (let i = -34 + off; i < 35; i += 6) { rect(b, i, -14, 3, 2, I('#5a5d6c')); rect(b, i + (off ? 1 : 0), -2, 3, 2, I('#5a5d6c')); }
  oval(b, 0, -7, 30, 4.8, I('#14151c'));
  for (let i = 0; i < 6; i++) { const x = -27.5 + i * 11, r = 4.6; part(b, KH, c => oval(b, x, -6.8, r, r, c), c => oval(b, x, -6.8, r + 1, r + 1, c), { depth: 2.4, line: 0x14151c }); oval(b, x, -6.8, 2, 2, I('#3f381a')); put(b, x + (spin ? -1 : 0), -7 + (spin ? 0 : -1), I('#e8dc98')); }
  // side skirt with stripes worn off
  part(b, KH, c => poly(b, [[-37, -17], [37, -17], [35, -12], [-35, -12]], c), null, { depth: 2 });
  for (let x = -30; x < 32; x += 12) { rect(b, x, -16, 1, 4, I('#3f381a')); put(b, x + 6, -15, I('#e8dc98')); }
  // hull: sloped glacis at the front
  part(b, KH, c => poly(b, [[-33, -27], [22, -27], [35, -18], [35, -16], [-34, -16]], c), null, { depth: 4, gain: 0.8 });
  rect(b, -31, -21, 56, 1, I('#6b6030')); for (let x = -29; x < 24; x += 7) rv(b, x, -19, '#3f381a', '#e8dc98');
  // two painted chevrons (the same from both sides: the picture is mirrored when it turns)
  for (const y of [-26, -23]) for (let i = 0; i < 4; i++) { put(b, -2 - i, y + i, I('#e8e0c8')); put(b, -2 + i, y + i, I('#e8e0c8')); }
  rect(b, -26, -25, 10, 5, I('#14151c')); rect(b, -25, -24, 3, 3, I('#e8382c')); rect(b, -20, -24, 3, 3, I('#e8382c')); put(b, -25, -24, I('#ffd0c4')); put(b, -20, -24, I('#ffd0c4'));
  // exhausts
  for (const x of [-37, -33]) { part(b, GD, c => rect(b, x, -33, 3, 9, c)); rect(b, x, -33, 3, 1, I('#76849a')); }
  // engine deck
  if (hot) { rect(b, -31, -29, 14, 3, I('#ff7b3c')); for (let i = 0; i < 4; i++) rect(b, -30 + i * 3, -29, 2, 2, I('#ffe08a')); } else { part(b, KH, c => rect(b, -31, -29, 14, 3, c)); for (let i = 0; i < 4; i++) rect(b, -29 + i * 3, -28, 1, 2, I('#3f381a')); }
  // turret: a cast dome with a hatch and an angry pair of lamps
  part(b, KH, c => { poly(b, [[-17, -28], [-15, -36], [-8, -39], [6, -39], [13, -35], [16, -28]], c); }, null, { depth: 5, gain: 0.95 });
  part(b, STD, c => rect(b, -7, -42, 11, 3, c)); rect(b, -6, -42, 9, 1, I('#c3cdd8'));
  rect(b, 1, -35, 13, 5, I('#14151c')); poly(b, [[2, -35], [7, -33], [7, -31], [2, -31]], I('#e8382c')); poly(b, [[13, -35], [9, -33], [9, -31], [13, -31]], I('#e8382c')); put(b, 4, -32, I('#ffd0c4')); put(b, 10, -32, I('#ffd0c4'));
  rv(b, -13, -33, '#3f381a', '#e8dc98'); rv(b, -10, -30, '#3f381a', '#e8dc98'); rv(b, -5, -36, '#3f381a', '#e8dc98');
  // machine gun
  part(b, GD, c => rect(b, 24, -30, 12, 3, c)); part(b, GD, c => oval(b, 24, -28, 3, 3, c));
  // the ram: wedge of steel with teeth and hazard paint
  part(b, ST, c => poly(b, [[35, -22], [43, -23], [49, -13], [43, -3], [35, -4]], c), null, { depth: 4, gain: 0.9 });
  for (let i = 0; i < 4; i++) poly(b, [[36 + i * 3, -21], [38 + i * 3, -21], [36 + i * 3, -14], [34.5 + i * 3, -14]], I(i % 2 ? '#24252e' : '#ffcf4a'));
  for (const y of [-19, -13, -7]) part(b, P('#7f8c9c', '#c3cdd8', '#ffffff'), c => poly(b, [[45, y - 3], [54, y], [45, y + 3]], c), c => poly(b, [[43.5, y - 4], [55, y], [43.5, y + 4]], c), { depth: 2, line: 0x2b3140 }); rv(b, 37, -8); rv(b, 41, -8);
  outline(b); return mk(b);
});
PX.cannon = memo(() => { const b = buf(50, 16, 2, 8); part(b, KH, c => { rect(b, 0, -3, 27, 5, c); rect(b, 6, -4, 4, 7, c); }, null, { depth: 2.5 }); part(b, GD, c => rect(b, 27, -4, 6, 7, c)); rect(b, 31, -2, 2, 3, I('#14151c')); rect(b, 28, -4, 4, 1, I('#76849a')); outline(b); return mk(b); });
PX.drawTank = function (e) {
  ctx.save(); ctx.translate(Math.round(e.x), Math.round(e.y)); ctx.scale(e.facing, 1);
  at(PX.cannon(), 14 - Math.round(e.recoil || 0), -30); at(PX.tank((Math.floor(e.tread || 0) % 6 + 6) % 6, Math.floor((e.tread || 0) / 2) % 2, !!e.gift), 0, 0);
  R(-12, -50, 1, 12, '#24252e'); R(-13, -51, 3, 2, OUT); R(-12, -51, 1, 1, e.t % 30 < 15 ? '#ff5a3c' : '#ffd0cc');
  ctx.restore();
};

// ---- CRATECOPTER: a fat cargo flyer with a glass nose, a grin of rivets, ducted rotors, a claw winch ----------------
PX.copter = memoK((look, crate) => {
  const b = buf(100, 80, 50, 34);
  for (const s of [-1, 1]) { limb(b, STD, [[s * 16, -5], [s * 28, -10]], 2.4, 1.8); part(b, GD, c => rect(b, s * 28 - 3, -15, 6, 9, c)); part(b, P('#7a5410', '#c98f24', '#ffcf4a'), c => rect(b, s * 28 - 3, -11, 6, 2, c)); }
  // skids and the winch with a claw
  part(b, STD, c => rect(b, 5, 7, 11, 5, c)); rect(b, 10, 12, 1, 6, I('#14151c')); part(b, GOLD, c => { rect(b, 6, 17, 9, 2, c); }); 
  if (crate) { part(b, WD, c => rect(b, 3, 21, 15, 12, c), null, { depth: 2 }); rect(b, 3, 24, 15, 1, I('#5b3a1e')); rect(b, 3, 29, 15, 1, I('#5b3a1e')); rect(b, 9, 21, 3, 12, I('#8a5a1e')); rect(b, 9, 21, 1, 12, I('#e0a656')); for (const [x, y] of [[4, 22], [16, 22], [4, 31], [16, 31]]) put(b, x, y, I('#ffe08a')); }
  limb(b, STD, [[6, 18], [2, 20], [3, 24]], 1, 0.8); limb(b, STD, [[15, 18], [19, 20], [18, 24]], 1, 0.8);
  // hull: rounded, a darker belly, a hazard stripe
  part(b, KH, c => { oval(b, 0, 0, 24, 10, c); rect(b, -18, -9, 34, 6, c); }, null, { depth: 7, gain: 0.95 });
  for (let x = -20; x < 21; x++) for (let y = 3; y < 6; y++) if (b.d[(y + b.oy) * b.w + x + b.ox] !== -1) put(b, x, y, I(((x + y + 40) >> 2) % 2 ? '#24252e' : '#e8b43a'));
  part(b, KH, c => rect(b, -8, -13, 16, 4, c), null, { depth: 2 }); rect(b, -6, -12, 3, 2, I('#14151c')); rect(b, -1, -12, 3, 2, I('#14151c')); rect(b, 4, -12, 3, 2, I('#14151c'));
  for (const x of [-4, 2, 8, 14]) rv(b, x, -6, '#3f381a', '#e8dc98');
  // glass nose with a big worried-looking lens under a heavy brow
  oval(b, -14, 0, 8, 7, I('#14151c')); part(b, P('#1c3a4c', '#2f6478', '#58a0b0', '#b8ecf0'), c => oval(b, -14, 0, 7, 6, c), null, { depth: 5 });
  eye(b, -14 + look * 0.7, 0.5, 3.2); put(b, -14 + look, 1, I('#5a0f12')); rect(b, -19, -4, 4, 1, 0xffffff); put(b, -19, -3, 0xffffff);
  part(b, STD, c => poly(b, [[-23, -5], [-8, -8], [-6, -5], [-21, -2]], c), null, { depth: 2 });
  // number plate
  rect(b, 1, -3, 15, 5, I('#e8e0c8')); rect(b, 3, -2, 2, 3, I('#3f381a')); rect(b, 7, -2, 2, 3, I('#3f381a')); rect(b, 11, -2, 1, 3, I('#a81f1c')); rect(b, 13, -2, 1, 3, I('#a81f1c'));
  outline(b); return mk(b);
});
PX.drawCopter = function (e) {
  ctx.save(); ctx.translate(Math.round(e.x), Math.round(e.y)); ctx.rotate(e.tilt || 0);
  at(PX.copter(clamp(Math.round(e.look || 0), -3, 3), e.cargo === 'crate'), 0, 0);
  const f = Math.floor(G.t / 2) % 3;
  for (const rx of [-28, 28]) { const w = [30, 16, 24][f]; R(rx - 16, -17, 32, 1, 'rgba(220,240,255,0.4)'); R(rx - 16, -16, 32, 1, 'rgba(40,60,80,0.25)'); R(rx - w / 2, -17, w, 1, '#ffffff'); R(rx - w / 2, -16, w / 2, 1, '#9fb4c8'); }
  ctx.restore();
};

// ---- ZIPTAIL: a wind-up squirrel: cheeks, ear tufts, buck teeth, a real spring for a tail ----------------------------
PX.ziptail = memoK((wag, aim, blink) => {
  const b = buf(60, 56, 30, 44);           // painted facing LEFT, as the game's own
  for (let i = 0; i < 7; i++) { const x = 8 + Math.sin(i * 0.55 + 0.4) * 3 + wag * i * 0.18, y = -4 - i * 2.7; part(b, i % 2 ? STD : ST, c => capsule(b, x - 3.4, y + 0.8, x + 3.4, y - 0.8, 1.2, 1.2, c), null, { depth: 1.2 }); }
  const tx = 9 + wag * 1.3; part(b, OR, c => { oval(b, tx, -25, 5, 4.6, c); oval(b, tx - 4, -27, 3, 2.6, c); poly(b, [[tx - 2, -28], [tx + 2, -33], [tx + 5, -26]], c); }, null, { depth: 4 }); 
  part(b, OR, c => oval(b, 2.5, -5, 4.4, 4.6, c), null, { depth: 4 });                                          // haunch
  part(b, OR, c => oval(b, -2, -7.5, 5, 6, c), null, { depth: 4 });                                             // body
  part(b, P('#b89a78', '#f2e6d0', '#ffffff'), c => oval(b, -4, -6, 2.8, 4, c), null, { depth: 2 }); rv(b, -4, -5, '#b89a78', '#8a97a8');
  part(b, GD, c => { rect(b, -7, -2, 5, 2, c); rect(b, 0, -2, 6, 2, c); });
  part(b, OR, c => { poly(b, [[-7, -18], [-6, -24], [-3, -18]], c); poly(b, [[-3, -18], [-1, -23], [0.5, -17]], c); }, null, { depth: 2 }); put(b, -6, -21, I('#7a2f0c')); put(b, -2, -20, I('#7a2f0c'));
  part(b, OR, c => { oval(b, -5.5, -14.5, 6, 5, c); }, c => oval(b, -5.5, -14.5, 6.8, 5.8, c), { depth: 4.5, gain: 0.8 });
  part(b, P('#b89a78', '#f2e6d0', '#ffffff'), c => oval(b, -8.6, -12, 3, 2.4, c), null, { depth: 2 });
  put(b, -12, -14, I('#2b1d14')); rect(b, -11, -14, 1, 1, I('#2b1d14')); rect(b, -10, -11, 2, 2, 0xffffff); put(b, -9, -11, I('#c3cdd8'));
  if (blink) rect(b, -8, -15, 4, 1, I('#7a2f0c')); else { oval(b, -6.5, -15, 2.6, 2.6, I('#14151c')); oval(b, -6.5, -15, 1.8, 1.8, I(aim ? '#ff5a3c' : '#38c8e8')); put(b, -8, -17, 0xffffff); put(b, -7, -16, I(aim ? '#ffd0c4' : '#c8f6ff')); }
  limb(b, OR, [[-1, -9], [-5, -7], [-8, aim ? -8 : -6]], 1.5, 1.3);
  if (aim) { part(b, ST, c => oval(b, -11, -7, 3.6, 3.6, c), null, { depth: 3 }); part(b, WD, c => rect(b, -14, -11, 7, 2, c)); put(b, -11, -12, I('#ffcf4a')); }
  outline(b); return mk(b);
});
PX.drawZiptail = function (e) { FLASH = e.hitT > 0; at(PX.ziptail(Math.round(Math.sin(e.t * 0.3) * (e.state === 'aim' ? 2 : 1)), e.state === 'aim', e.t % 110 < 5), e.x, e.y); FLASH = false; };

// ---- CORNY: a striped popcorn cart with an awning, glass tank, brass trim and a cheeky face --------------------------
const CREAM = P('#b89a70', '#e8d4a8', '#fff2d0', '#ffffff'), CR = P('#6a1218', '#b02a2c', '#e04a40', '#ff8a78');
PX.corny = memoK((spin, tell, pop, key) => {
  const b = buf(84, 80, 42, 66);
  // wind-up key at the back
  part(b, GOLD, c => rect(b, -20, -21, 8, 2, c)); const kw = [5, 3.4, 1.6, 3.4][key]; part(b, GOLD, c => { oval(b, -22, -20 - 4, kw * 0.8 + 1, 3.6, c); oval(b, -22, -20 + 4, kw * 0.8 + 1, 3.6, c); }, null, { depth: 2 }); if (kw > 2) { put(b, -22, -24, I('#7a5410')); put(b, -22, -16, I('#7a5410')); }
  // cart body: stripes lit as one round drum
  for (let i = 0; i < 6; i++) part(b, i % 2 ? CREAM : CR, c => rect(b, -12 + i * 4, -27, 4, 19, c), null, { depth: 2, amb: [0.3, 0.45, 0.6, 0.7, 0.55, 0.4][i], gain: 0.25 });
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
  const L = tell ? 5 : 0; for (let i = 0; i < 6; i++) part(b, i % 2 ? CREAM : CR, c => { poly(b, [[-9 + i * 3, -48 - L], [-6 + i * 3, -48 - L], [-8 + i * 4, -42 - L], [-12 + i * 4, -42 - L]], c); rect(b, -12 + i * 4, -43 - L, 4, 2, c); rect(b, -11 + i * 4, -41 - L, 2, 1, c); }, null, { depth: 2, gain: 0.35, amb: 0.4 + i * 0.05 });
  part(b, GOLD, c => oval(b, 0, -50 - L, 2.2, 2.2, c));
  if (L) for (const [x, y] of [[-6, -42 + pop], [0, -44 - pop], [6, -42]]) part(b, P('#d0a050', '#ffe8a0', '#fff8e0', '#ffffff'), c => oval(b, x, y, 2.4, 2, c), null, { depth: 1.8 });
  // brass wheels
  for (const x of [-8, 8]) { oval(b, x, -6, 6, 6, I('#14151c')); part(b, GOLD, c => oval(b, x, -6, 5.2, 5.2, c), null, { depth: 2 }); oval(b, x, -6, 3.6, 3.6, I('#5b3a1e')); for (let i = 0; i < 3; i++) { const a = spin * Math.PI / 12 + i * Math.PI / 3; M8.px.line(b, x + Math.cos(a) * 3.4, -6 + Math.sin(a) * 3.4, x - Math.cos(a) * 3.4, -6 - Math.sin(a) * 3.4, I('#ffcf4a')); } oval(b, x, -6, 1.4, 1.4, 0xfff0b0); }
  outline(b); return mk(b);
});
PX.drawCorny = function (e) {
  ctx.save(); ctx.translate(Math.round(e.x), Math.round(e.y)); ctx.scale(e.facing || -1, 1); FLASH = e.hitT > 0;
  const tell = e.state === 'tell' || (e.kernels || []).length > 0; at(PX.corny(((Math.round((e.turn || 0) * 4) % 4) + 4) % 4, tell, tell ? (e.t >> 2) % 2 : 0, (e.t >> 3) % 4), 0, 0); FLASH = false; ctx.restore();
};
}
