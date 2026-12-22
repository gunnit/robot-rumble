'use strict';
// =====================================================================================================================
// The cast, repainted (characters polish, 2026-12-22): the robots of Missions 1 and 2 and the prisoner. PAINT ONLY:
// each type's draw (src/level1*.js, src/level2_robots.js) calls its painter here and then draws its own warnings (charge,
// '!', sight lines, rings, ropes). Small robots turn white at a hit (FLASH); IRON RAM, CRATECOPTER and the nest gun glint.
// Needs src/characters.js. Notes and picture tools: tools/characters/notes.md.
// =====================================================================================================================
{
const { buf, put, rect, oval, poly, capsule, tube, outline, line, mk } = M8.px, { I, P, memo } = M8, { part, limb, memoK, shadow } = CHR;
const ST = P('#2b3140', '#56606e', '#8a97a8', '#c3cdd8', '#f2f7fb'), STD = P('#1f2430', '#3b424d', '#56606e', '#7f8c9c'), GD = P('#1c222c', '#2c3440', '#4d5866', '#76849a');
const KH = P('#3f381a', '#6b6030', '#978845', '#c0b065', '#e8dc98'), RB = P('#14151c', '#24252e', '#3a3c48', '#5a5d6c'), RED = P('#5a0f12', '#a81f1c', '#e8382c', '#ff8a70', '#ffd0c4');
const OR = P('#7a2f0c', '#c2541a', '#f0802c', '#ffb060', '#ffe0a8'), WD = P('#5b3a1e', '#8a5a1e', '#b7792b', '#e0a656'), GOLD = P('#7a5410', '#c98f24', '#ffcf4a', '#fff0b0');
const rv = (b, x, y, c = '#2b3140', l = '#f2f7fb') => { put(b, x, y, I(l)); put(b, x + 1, y + 1, I(c)); };
const eye = (b, x, y, r, on = true) => { oval(b, x, y, r + 1.2, r + 1.2, I('#14151c')); part(b, on ? RED : P('#2a0c0e', '#5a1a1a', '#7a2a24'), c => oval(b, x, y, r, r, c), null, { depth: r, amb: 0.6 }); if (on) put(b, x - 1, y - r + 1, 0xffffff); };
// a sprite with its origin at (x, y): white at a hit, a glint over it while a big robot glints
const at = (s, x, y) => { x = Math.round(x) - s.ox; y = Math.round(y) - s.oy; ctx.drawImage(FLASH ? s.white : s.img, x, y); if (GLINT) glintOver(s.white, x, y); };
// paint(), mirrored when facing left, white while hit
const posed = (e, x, y, f, paint) => { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (f < 0) ctx.scale(-1, 1); FLASH = e.hitT > 0; paint(); FLASH = false; ctx.restore(); };
const PX = CHR.robots = {};
Object.assign(CHR, { at, posed, rv, eye });

// ---- SOLDIER: a dented tin trooper, round helmet, glowing visor slit, ball joints, a coil pack on its back -----------
const FOOT = [[6, 0], [3, 0], [-1, 0], [-5, 0], [-7, -2], [-5, -4], [0, -4], [5, -2]], BOB = [0, 1, 0, -1, 0, 1, 0, -1];
const sLeg = (b, hx, hy, fx, fy, back) => {
  const r = back ? STD : ST, kx = (hx + fx) / 2 + 1.8, ky = (hy + fy - 3) / 2;
  limb(b, r, [[hx, hy], [kx, ky]], 1.7, 1.5); limb(b, r, [[kx, ky], [fx, fy - 3]], 1.4, 2);
  oval(b, kx, ky, 1.7, 1.7, I(back ? '#3b424d' : '#56606e')); if (!back) put(b, kx, ky - 1, I('#f2f7fb'));
  part(b, back ? STD : GD, c => { rect(b, Math.round(fx) - 3, Math.round(fy) - 3, 6, 3, c); rect(b, Math.round(fx) + 2, Math.round(fy) - 2, 3, 2, c); }); if (!back) rect(b, Math.round(fx) - 2, Math.round(fy) - 3, 4, 1, I('#76849a'));
};
// kind: '' the soldier, 'b' the shield bearer (a brass crest and shoulder); off: asleep, its lights out
PX.soldier = memoK((f, aim, blink, kind, off) => {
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
  part(b, kind ? GOLD : RED, c => { rect(b, -3, ty - 13, 6, 2, c); rect(b, -5, ty - 12, 3, 2, c); }, null, { depth: 1.5 });
  rect(b, -1, ty - 8, 9, 5, I('#14151c')); rect(b, 0, ty - 7, 8, 3, I(off ? '#3a1216' : '#a81f1c'));
  if (!off) {
    rect(b, 1, ty - 6, 7, 1, I('#ff5a3c')); rect(b, 0, ty - 7, 8, 1, I('#e8382c'));
    const ex = aim ? 4 : 2 + (blink ? 2 : 0); rect(b, ex, ty - 7, 3, 3, I('#ffd0c4')); put(b, ex + 1, ty - 6, 0xffffff);
  }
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
PX.drawSoldier = (e, kind = '') => {
  if (!e.dangle) shadow(e.x, e.y, 9);
  posed(e, e.x, e.y, e.facing, () => at(PX.soldier(e.moving ? Math.floor(e.t / 4) % 8 : -1, e.state === 'aim', !e.sleep && e.t % 40 < 20, kind, !!e.sleep), 0, 0));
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
  if (hot) { rect(b, -31, -29, 14, 3, I(hot > 1 ? '#ff7b3c' : '#a8421c')); for (let i = 0; i < 4; i++) rect(b, -30 + i * 3, -29, 2, 2, I(hot > 1 ? '#ffe08a' : '#e07a2c')); } else { part(b, KH, c => rect(b, -31, -29, 14, 3, c)); for (let i = 0; i < 4; i++) rect(b, -29 + i * 3, -28, 1, 2, I('#3f381a')); }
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
  shadow(e.x, e.y, 40);
  ctx.save(); ctx.translate(Math.round(e.x), Math.round(e.y)); ctx.scale(e.facing, 1);
  at(PX.cannon(), 14 - Math.round(e.recoil || 0), -30); at(PX.tank((Math.floor(e.tread || 0) % 6 + 6) % 6, Math.abs(Math.floor((e.tread || 0) / 2) % 2), e.gift ? (e.open > 0 ? 2 : 1) : 0), 0, 0);
  if (e.open > 0) { ctx.fillStyle = 'rgba(255,181,46,0.3)'; ctx.fillRect(-36, -36, 22, 9); }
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
PX.ziptail = memoK((wag, aim, nut, blink) => {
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
  if (nut) { part(b, ST, c => oval(b, -11, -7, 3.6, 3.6, c), null, { depth: 3 }); part(b, WD, c => rect(b, -14, -11, 7, 2, c)); put(b, -11, -12, I('#ffcf4a')); }
  outline(b); return mk(b);
});
PX.drawZiptail = e => posed(e, e.x, e.y, 1, () => at(PX.ziptail(Math.round(Math.sin(e.t * 0.3) * (e.state === 'aim' ? 2 : 1)), e.state === 'aim', e.state === 'aim' && !e.nut, e.t % 110 < 5), 0, 0));

// ---- DANGLER: a pod like an iron acorn: a cap with two claws round its vine, one wide eye, a stub gun -----------------
PX.dangler = memoK((aim, blink) => {
  const b = buf(40, 40, 20, 20);
  for (const s of [-1, 1]) limb(b, STD, [[s * 3, -8], [s * 3.6, -11], [s * 1.2, -13]], 1.1, 0.8);
  part(b, STD, c => rect(b, -2, 5, 5, 3, c)); part(b, GD, c => rect(b, 0, 6, 6, 3, c)); put(b, 5, 7, I(aim ? '#ff5a3c' : '#14151c'));
  for (const s of [-1, 1]) limb(b, STD, [[s * 6, 1], [s * 8, 4], [s * 7, 7]], 1.2, 0.8);                               // two idle arms
  part(b, ST, c => { oval(b, 0, 0, 7.2, 7, c); }, null, { depth: 5, gain: 0.9 });
  part(b, OR, c => { oval(b, 0, -4, 7.8, 4.4, c); rect(b, -7, -4, 15, 2, c); }, c => { oval(b, 0, -3.5, 7.8, 5, c); }, { depth: 3 });
  for (let i = -5; i < 6; i += 3) put(b, i, -3, I('#7a2f0c'));
  rect(b, -4, -1, 10, 6, I('#14151c')); rect(b, -3, 0, 8, 4, I('#3a1216'));
  if (blink) rect(b, -2, 2, 6, 1, I('#a81f1c')); else { rect(b, aim ? 1 : 0, 0, 4, 4, I('#e8382c')); rect(b, aim ? 2 : 1, 1, 2, 2, I(aim ? '#ffffff' : '#ffd0c4')); }
  rv(b, -6, 1);
  outline(b); return mk(b);
});
PX.drawDangler = e => posed(e, e.x, e.y, e.facing, () => at(PX.dangler(e.state === 'aim', e.t % 90 < 5), 0, 0));

// ---- NESTGUN: a cast dome with a visor that follows the hero, twin barrels with cooling rings, a nest of sandbags ------
PX.nest = memoK((look, hot) => {
  const b = buf(60, 50, 26, 40);
  part(b, STD, c => rect(b, -7, -17, 14, 6, c));
  for (const y of [-29, -26]) { part(b, GD, c => rect(b, 7, y, 12, 2, c)); rect(b, 18, y - 1 + (y === -26 ? 1 : 0), 2, 3, I('#4d5866')); for (let x = 11; x < 17; x += 3) put(b, x, y, I('#76849a')); if (hot) put(b, 19, y, I('#ff5a3c')); }
  part(b, KH, c => { oval(b, 0, -17, 10.5, 12.5, c); }, null, { depth: 6, gain: 0.95 });
  for (let y = -16; y < -3; y++) for (let x = -12; x < 12; x++) if (y > -15) put(b, x, y, M8.px.NONE);
  part(b, KH, c => rect(b, -11, -17, 22, 3, c), null, { depth: 1.6 }); for (let x = -9; x < 10; x += 4) put(b, x, -16, I('#3f381a'));
  rect(b, -4, -26, 13, 6, I('#14151c')); rect(b, -3, -25, 11, 4, I('#3a1216')); const ex = 1 + look; rect(b, ex, -25, 4, 4, I('#e8382c')); rect(b, ex + 1, -24, 2, 2, I(hot ? '#ffffff' : '#ffd0c4'));
  part(b, KH, c => rect(b, -5, -28, 14, 2, c), null, { depth: 1.2 });                                                    // brow
  part(b, STD, c => rect(b, -5, -31, 5, 2, c)); put(b, -4, -31, I('#c3cdd8'));                                          // hatch
  rv(b, -8, -22, '#3f381a', '#e8dc98'); rv(b, -8, -19, '#3f381a', '#e8dc98');
  outline(b); return mk(b);
});
PX.bags = memo(() => {
  const b = buf(50, 24, 25, 20), SB = P('#5b4c2a', '#8a7748', '#b09a62', '#d6c38c');
  const bag = (x, y, w) => { part(b, SB, c => { oval(b, x, y, w, 4, c); }, c => oval(b, x, y, w + 0.9, 4.9, c), { depth: 3, gain: 0.8 }); put(b, x - w + 1, y, I('#5b4c2a')); for (let i = -2; i < 3; i += 2) put(b, x + i, y + 1, I('#8a7748')); };
  bag(-5, -11.5, 5.6); bag(5, -11.5, 5.6); bag(-10.5, -4, 5.8); bag(10.5, -4, 5.8); bag(0, -4, 5.8);
  // a sprig of camouflage leaves
  for (const [x, y, c] of [[-14, -9, '#4a6b2a'], [-13, -10, '#6fae3a'], [-12, -9, '#4a6b2a'], [-15, -8, '#6fae3a'], [12, -10, '#4a6b2a'], [13, -11, '#6fae3a'], [14, -10, '#4a6b2a']]) put(b, x, y, I(c));
  outline(b); return mk(b);
});
PX.drawNest = e => { ctx.save(); ctx.translate(Math.round(e.x), Math.round(e.y)); if (e.facing < 0) ctx.scale(-1, 1); at(PX.nest(clamp(Math.round(e.look * e.facing), -2, 2), e.mgT > 0 || e.burst > 0), 0, 0); ctx.restore(); };

// ---- the BASHER's riot shield: a curved steel door with a window, a worn hazard band and a dent ------------------------
PX.shield = memoK(asleep => {
  const b = buf(16, 34, 4, 4);
  part(b, P('#26303c', '#4c5c6e', '#7f93a8', '#c8d8e6'), c => poly(b, [[0, 1], [4, 0], [7, 4], [7, 20], [4, 24], [0, 23]], c), null, { depth: 3, gain: 0.9 });
  for (let y = 14; y < 20; y++) for (let x = 0; x < 7; x++) put(b, x, y, I(((x + y) >> 1) % 2 ? '#24252e' : '#ffcf4a'));
  rect(b, 1, 4, 5, 4, I('#14151c')); rect(b, 2, 5, 3, 2, I(asleep ? '#5a1a1a' : '#e8382c')); if (!asleep) put(b, 3, 5, I('#ffd0c4'));
  rv(b, 1, 10); rv(b, 4, 21); put(b, 3, 11, I('#26303c')); put(b, 4, 12, I('#c8d8e6'));
  outline(b); return mk(b);
});
// (sx, sy): the shield's top left corner as the game places it, 6 px wide
PX.drawShield = (e, sx, sy) => {
  ctx.save(); ctx.beginPath(); ctx.rect(sx - 4, sy - 4, 16, Math.max(0, Math.round(e.y) + 5 - sy)); ctx.clip();   // planted: its foot is in the ground
  posed(e, e.facing > 0 ? sx : sx + 6, sy, e.facing, () => at(PX.shield(!!e.sleep), 0, 0)); ctx.restore();
};

// ---- BUZZWHEEL: a spiked tyre that turns round an angry eye that does not ----------------------------------------------
PX.wheel = memoK(f => {
  const b = buf(30, 30, 15, 15), a0 = f * Math.PI / 32;
  for (let i = 0; i < 8; i++) { const a = a0 + i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a), q = 0.3; poly(b, [[Math.cos(a - q) * 5.5, Math.sin(a - q) * 5.5], [c * 9.6, s * 9.6], [Math.cos(a + q) * 5.5, Math.sin(a + q) * 5.5]], I(s - c < 0.2 ? '#f2f7fb' : '#8a97a8')); }
  part(b, RB, c => oval(b, 0, 0, 6.8, 6.8, c), null, { depth: 2.6, gain: 0.9 });
  for (let i = 0; i < 8; i++) { const a = a0 + i * Math.PI / 4; put(b, Math.cos(a) * 5.4 - 0.5, Math.sin(a) * 5.4 - 0.5, I('#ffcf4a')); }
  part(b, ST, c => oval(b, 0, 0, 4.2, 4.2, c), null, { depth: 2 });
  oval(b, 0, 0, 2.9, 2.9, I('#14151c')); oval(b, 0, 0.4, 2.1, 1.9, I('#e8382c')); put(b, -1, 0, I('#ffd0c4')); line(b, -3, -2, 2, -1, I('#14151c'));
  outline(b); return mk(b);
});
PX.drawWheel = (e, x, y) => posed(e, x, y, 1, () => at(PX.wheel(((Math.round(e.rot / (Math.PI / 32)) % 8) + 8) % 8), 0, 0));

// ---- the PRISONER: a bearded explorer in a torn shirt -----------------------------------------------------------------
PX.pow = memoK((pose, f) => {
  const b = buf(60, 60, 30, 48), SH = P('#a89c84', '#d2c8b0', '#f2efe6', '#ffffff'), PN = P('#4a3522', '#6b5236', '#8a6b4a', '#b08e64'), SK = P('#b97a58', '#dfa57e', '#f8cfa8', '#ffe3c4'), RO_ = I('#c49a5a'), ROD = I('#8a6a3a');
  const foot = (x, y) => { part(b, SK, c => { rect(b, x - 2, y - 3, 4, 2, c); rect(b, x - 2, y - 2, 6, 2, c); }); };
  if (pose === 'tied') {
    part(b, WD, c => rect(b, -11, -36, 5, 36, c), null, { depth: 2 }); for (const y of [-32, -25, -6]) put(b, -9, y, I('#5b3a1e'));
    limb(b, PN, [[-2, -5], [4, -7], [8, -3]], 2.6, 2); foot(9, 0); limb(b, PN, [[-3, -3.5], [3, -3.5], [6, -2]], 2.4, 2);
    part(b, SH, c => poly(b, [[-6, -19 + f], [4, -19 + f], [5, -12 + f], [4, -5], [-6, -5]], c), null, { depth: 3 }); put(b, 1, -7, I('#b97a58')); put(b, 2, -8, I('#dfa57e'));
    limb(b, SH, [[0, -16 + f], [1, -11 + f], [-4, -9 + f]], 1.8, 1.5);
    for (const y of [-15, -12, -9]) { rect(b, -12, y + f, 17, 2, RO_); rect(b, -12, y + 1 + f, 17, 1, ROD); for (let x = -11; x < 5; x += 3) put(b, x, y + f, I('#e8c88a')); }
  } else {
    const run = pose === 'run', bob = run ? BOB[f] : 0, ty = -21 + bob, B = run ? FOOT[(f + 4) % 8] : [-3, 0], F = run ? FOOT[f] : [2, 0];
    const lg = (hx, q, r) => { limb(b, r, [[hx, -11 + bob], [(hx + q[0]) / 2 + 1.6, (-14 + bob + q[1]) / 2], [q[0], q[1] - 4]], 2.2, 1.7); foot(Math.round(q[0]), Math.round(q[1])); };
    lg(-2, B, P('#3a2918', '#4a3522', '#6b5236')); lg(1, F, PN);
    if (pose === 'free') limb(b, SH, [[-4, ty + 2], [-7, ty - 1], [-8, ty - 5]], 1.7, 1.4), oval(b, -8, ty - 7, 1.7, 1.7, I('#f8cfa8'));
    part(b, SH, c => poly(b, [[-5, ty], [5, ty], [5, ty + 9], [2, ty + 11], [0, ty + 9], [-3, ty + 11], [-6, ty + 9]], c), null, { depth: 3 });
    rect(b, 1, ty, 3, 2, I('#dfa57e')); put(b, 2, ty + 2, I('#dfa57e')); rect(b, -4, ty, 1, 7, I('#8a6b4a')); put(b, 3, ty + 6, I('#b97a58'));
    if (pose === 'salute') limb(b, SH, [[2, ty + 2], [6, ty], [5, ty - 4]], 1.8, 1.4), limb(b, SK, [[5, ty - 5], [4, ty - 9]], 1.3, 1.2);
    else if (pose === 'free') limb(b, SH, [[3, ty + 2], [6, ty - 1], [7, ty - 5]], 1.8, 1.5), oval(b, 7, ty - 7, 1.7, 1.7, I('#f8cfa8'));
    else { const s = run ? -Math.sin(f / 8 * Math.PI * 2) * 4 : 0; limb(b, SH, [[1, ty + 2], [1.4 + s * 0.4, ty + 5]], 1.9, 1.6); limb(b, SK, [[1.4 + s * 0.5, ty + 7], [2 + s, ty + 9]], 1.3, 1.3); }
  }
  outline(b); return mk(b);
});
PX.drawPrisoner = o => {
  const tied = o.state === 'tied', run = o.state === 'run', free = o.state === 'free', f = tied ? (Math.floor(o.t / 18) % 4 === 0 ? 1 : 0) : run ? Math.floor(o.t / 3) % 8 : 0;
  const hop = free ? Math.round(Math.abs(Math.sin(o.t * 0.25)) * 4) : 0;
  if (!tied) shadow(o.x, o.y, 8, hop);
  ctx.save(); ctx.translate(Math.round(o.x), Math.round(o.y) - hop); if (run) ctx.scale(-1, 1);
  at(PX.pow(tied || run || free || o.state === 'salute' ? o.state : 'stand', f), 0, 0); spr(L1K.POW_HEAD, -6, tied ? -31 + f : -33 + (run ? BOB[f] : 0));
  ctx.restore();
};

// ---- HOOTBOT: a round tin owl: feather plates, a face of two big lamps, ear horns, a brass beak ------------------------
const MOSS = P('#29321f', '#46543a', '#69795a', '#98aa7c', '#c8d6a4'), FACEC = P('#8a7a4c', '#c9b98a', '#efe4bc'), LAMP = '#ffb000';
const lamp = (b, x, y, r, lit) => { oval(b, x, y, r + 1, r + 1, I('#14151c')); oval(b, x, y, r, r, I(lit ? LAMP : '#6a4e10')); if (lit) { oval(b, x, y, r * 0.55, r * 0.55, I('#fff0b0')); } else put(b, x - 1, y - 1, I('#c98f24')); };
PX.owl = memoK((pose, lit, k) => {              // painted facing LEFT, as the game's own
  const b = buf(56, 44, 28, 30);
  if (pose === 'swoop') {
    for (const s of [-1, 1]) for (let i = 2; i >= 0; i--) part(b, i ? MOSS : ST, c => poly(b, [[s * 3, -5 + i], [s * (16 - i * 3), -6 + i * 2.4], [s * (15 - i * 3), -3 + i * 2.6], [s * 4, 0 + i]], c), null, { depth: 1.6 });
    part(b, MOSS, c => poly(b, [[3, -3], [12, 1], [11, 4], [2, 2]], c));                                                    // tail
    part(b, MOSS, c => oval(b, -1, -2, 7, 5, c), null, { depth: 4 });
    part(b, FACEC, c => oval(b, -5, -3, 4.4, 4, c), null, { depth: 2 }); lamp(b, -7, -4, 1.6, true); lamp(b, -2.6, -4, 1.6, true);
    part(b, GOLD, c => poly(b, [[-7, -2], [-3, -2], [-6, 2]], c)); part(b, STD, c => { rect(b, -5, -9, 2, 3, c); rect(b, 0, -9, 2, 3, c); });
    for (const x of [-4, 0]) { rect(b, x, 3, 2, 2, I('#c98f24')); put(b, x, 5, I('#ffcf4a')); }
    outline(b); return mk(b);
  }
  const h = pose === 'warn' ? 1 : 0;
  if (pose === 'fly') for (const s of [-1, 1]) for (let i = 1; i >= 0; i--) part(b, i ? MOSS : ST, c => poly(b, [[s * 6, -11 + i * 2], [s * 16, -11 + s * k * 0 - k + i * 2], [s * 14, -6 - k + i * 2], [s * 6, -5 + i]], c), null, { depth: 1.6 });
  else { part(b, WD, c => { capsule(b, -11, 1.5, 12, 1.5, 1.8, 1.3, c); }, null, { depth: 1.6 }); limb(b, WD, [[8, 1], [11, -2]], 0.9, 0.6); put(b, 11, -4, I('#6fae3a')); put(b, 12, -3, I('#4a6b2a')); }
  part(b, MOSS, c => { rect(b, -7, -17 + h, 3, 4, c); rect(b, 4, -17 + h, 3, 4, c); poly(b, [[-7, -20 + h], [-7, -14 + h], [-3, -15 + h]], c); poly(b, [[7, -20 + h], [7, -14 + h], [3, -15 + h]], c); }, null, { depth: 1.6 });
  part(b, MOSS, c => { oval(b, 0, -8 + h, 8, 8.2, c); }, null, { depth: 6, gain: 0.9 });
  // breast plates like feathers
  for (let j = 0; j < 3; j++) for (let i = -1; i < 2; i++) { const x = i * 3 - 1 + (j % 2), y = -5 + j * 2 + h; put(b, x, y, I('#c8d6a4')); put(b, x + 1, y, I('#c8d6a4')); put(b, x, y + 1, I('#46543a')); }
  if (pose !== 'fly') part(b, MOSS, c => oval(b, 6.4, -6 + h, 2.8, 5.4, c), c => oval(b, 6.4, -6 + h, 3.6, 6.2, c), { depth: 2 });   // folded wing
  part(b, FACEC, c => { oval(b, -4.2, -10 + h, 4.2, 4, c); oval(b, 1.6, -10 + h, 4.2, 4, c); }, null, { depth: 2.2 });
  lamp(b, -4, -10 + h, 2.3, lit); lamp(b, 1.8, -10 + h, 2.3, lit);
  if (pose === 'warn') { line(b, -7, -14, -3, -12, I('#14151c')); line(b, 4, -14, 0, -12, I('#14151c')); }
  part(b, GOLD, c => poly(b, [[-3, -9 + h], [1, -9 + h], [-1.4, -5 + h]], c));
  for (const x of [-4, 1]) { rect(b, x, -1, 3, 2, I('#c98f24')); put(b, x, 0, I('#ffcf4a')); put(b, x + 2, 0, I('#ffcf4a')); }
  outline(b); return mk(b);
});
PX.drawOwl = e => {
  const sw = e.state === 'swoop' && e.st > 6, sit = e.state === 'perch' || e.state === 'warn', lit = e.state === 'warn' || e.state === 'swoop';
  posed(e, e.x, e.y, 1, () => at(sw ? PX.owl('swoop', true, 0) : PX.owl(sit ? e.state : 'fly', lit, sit ? 0 : Math.round(Math.sin(e.t * 0.6) * 4)), 0, 0));
};

// ---- DIGGER: a fat steel mole with a brass drill for a nose, goggles, and shovels for paws -----------------------------
const SOIL = P('#38241a', '#543825', '#7a5838', '#a27c50'), SLATE = P('#23272f', '#3c424e', '#5e6674', '#8b95a6', '#c3cdd8');
PX.mound = memoK((f, near) => {
  const b = buf(44, 24, 22, 18);
  part(b, SOIL, c => { oval(b, 0, 1, 14, 6 + (near ? 1 : 0), c); oval(b, -1 + f, -3, 8, 4.4, c); }, null, { depth: 5, gain: 0.9 });
  rect(b, -20, 1, 42, 8, M8.px.NONE);
  for (const [x, y] of [[-10, -2], [-4 + f, -5], [5, -3], [9, -1], [1, -1]]) { put(b, x, y, I('#c8a070')); put(b, x + 1, y + 1, I('#38241a')); }
  for (const [x, y] of [[-6 + f, -8], [3 + f, -8], [-12, -4], [11, -4]]) { put(b, x, y, I('#6fae3a')); put(b, x + 1, y - 1, I('#4f8a3a')); put(b, x + 1, y, I('#4f8a3a')); put(b, x + 2, y, I('#6fae3a')); }
  outline(b); rect(b, -20, 1, 42, 8, M8.px.NONE); return mk(b);
});
PX.mole = memoK((spin, hurt) => {
  const b = buf(50, 50, 25, 22);
  part(b, SLATE, c => { oval(b, 0, 9, 11, 11, c); rect(b, -11, 9, 22, 16, c); }, null, { depth: 7, gain: 0.9 });
  part(b, P('#8a7a5a', '#c9b98a', '#efe4bc'), c => oval(b, 0, 16, 6, 7, c), null, { depth: 3 });
  // the drill: brass cone with a turning thread
  part(b, GOLD, c => poly(b, [[-5.5, 0], [0, -12], [5.5, 0]], c), null, { depth: 3, gain: 0.9 });
  for (let y = -10 + spin; y < 0; y += 3) { const w = (y + 12) * 0.46; line(b, -w, y + 1, w, y - 1, I('#7a5410')); }
  part(b, STD, c => rect(b, -6, -1, 12, 3, c)); rv(b, -5, 0); rv(b, 3, 0);
  // goggles on a strap
  rect(b, -11, 5, 22, 2, I('#5b3a1e'));
  for (const x of [-4, 4]) { part(b, GOLD, c => oval(b, x, 6, 3.9, 3.9, c), null, { depth: 1.5 }); oval(b, x, 6, 2.6, 2.6, I('#14151c')); oval(b, x, 6, 2, 2, I('#ffb000')); put(b, x - 1, 5, 0xffffff); put(b, x, 7, I('#7a5410')); }
  rect(b, -2, 11, 2, 3, 0xffffff); rect(b, 1, 11, 2, 3, 0xffffff); put(b, 0, 11, I('#23272f'));                         // two front teeth
  for (const s of [-1, 1]) { limb(b, SLATE, [[s * 9, 12], [s * 13, 9]], 2.4, 2); part(b, ST, c => { poly(b, [[s * 10, 6], [s * 17, 5], [s * 17, 11], [s * 11, 12]], c); }, null, { depth: 2 }); for (let i = 0; i < 3; i++) put(b, s * (11 + i * 2.4), 4, I('#f2f7fb')); }
  outline(b); return mk(b);
});
PX.drawMound = (e, x, gy) => at(PX.mound(Math.round(Math.sin(e.t * 0.4)), e.state === 'warn'), x, gy);
// y: the top of its head, gy: the field it comes out of
PX.drawMole = (e, x, y, gy) => {
  ctx.save(); ctx.beginPath(); ctx.rect(x - 24, gy - 60, 48, 60); ctx.clip(); FLASH = e.hitT > 0; at(PX.mole((e.t >> 1) % 3), x, y); FLASH = false; ctx.restore();
  at(PX.heap(), x, gy);
};
PX.heap = memo(() => {
  const b = buf(48, 14, 24, 10); part(b, SOIL, c => { oval(b, -11, 1, 7, 4.6, c); oval(b, 10, 1, 8, 5, c); oval(b, 0, 2, 9, 3.4, c); }, null, { depth: 3, gain: 0.9 });
  for (const [x, y] of [[-12, -2], [8, -2], [13, 0], [-5, 0]]) put(b, x, y, I('#c8a070')); put(b, -15, -1, I('#6fae3a')); put(b, 16, -1, I('#6fae3a'));
  outline(b); rect(b, -24, 2, 48, 3, M8.px.NONE); return mk(b);
});

// ---- SCAREBOT: a tin scarecrow on a spring: straw hat, bucket head, checked shirt with patches, rakes for hands --------
const STRAW = P('#8a6230', '#bf8f58', '#e8c48c', '#fff0c0'), CHECK = P('#1c3a66', '#2c5590', '#3f77bc', '#7ab0e4');
PX.scare = memoK((awake, stuck, sq) => {
  const b = buf(64, 70, 32, 60), droop = stuck ? 3 : 0, arm = stuck ? 5 : 0, by = -31 + sq;
  // pole, spring, foot
  part(b, WD, c => rect(b, -1, -17 + sq, 3, 12 - sq, c)); part(b, GD, c => rect(b, -4, -2, 9, 2, c));
  for (let i = 0; i < 3; i++) part(b, ST, c => capsule(b, -3, -7 + i * 2 + sq * (1 - i / 3), 3.5, -7.6 + i * 2 + sq * (1 - i / 3), 0.9, 0.9, c), null, { depth: 1 });
  // arms: a broom pole through the sleeves, straw cuffs, rakes
  for (const s of [-1, 1]) {
    limb(b, WD, [[s * 8, by + 4], [s * 19, by + 4 + arm]], 1.1, 1.1);
    part(b, CHECK, c => poly(b, [[s * 7, by + 1], [s * 15, by + 1 + arm * 0.6], [s * 15, by + 7 + arm * 0.6], [s * 7, by + 7]], c), null, { depth: 2 });
    for (let i = 0; i < 4; i++) put(b, s * 16 - (s < 0 ? 1 : 0), by + 1 + i * 2 + Math.round(arm * 0.7), I(i % 2 ? '#e8c48c' : '#fff0c0')), put(b, s * 17 - (s < 0 ? 1 : 0), by + 2 + i * 2 + Math.round(arm * 0.7), I('#bf8f58'));
    part(b, STD, c => rect(b, s > 0 ? 19 : -21, by - 1 + arm, 2, 10, c)); for (let i = 0; i < 4; i++) { rect(b, s > 0 ? 21 : -24, by - 1 + i * 3 + arm, 3, 1, I('#c3cdd8')); put(b, s > 0 ? 23 : -24, by - 1 + i * 3 + arm, 0xffffff); }
  }
  // shirt
  part(b, CHECK, c => poly(b, [[-9, by], [9, by], [8, by + 15], [5, by + 14], [2, by + 16], [-2, by + 14], [-5, by + 16], [-8, by + 14]], c), null, { depth: 4, gain: 0.8 });
  for (let y = 1; y < 15; y++) for (let x = -8; x < 8; x++) if ((x + 8) % 5 === 0 !== (y % 5 === 0)) { const q = (y + by + b.oy) * b.w + x + b.ox; if (b.d[q] !== M8.px.NONE) b.d[q] = M8.mixI(b.d[q], 0xbfe0ff, 0.35); }
  part(b, RED, c => rect(b, 2, by + 7, 5, 5, c), null, { depth: 1.5, amb: 0.4 }); for (const [x, y] of [[1, 7], [1, 10], [7, 8], [7, 11], [3, 6], [5, 12]]) put(b, x, by + y, I('#fff0c0'));
  part(b, P('#7a5410', '#c98f24', '#ffcf4a'), c => rect(b, -6, by + 9, 4, 4, c)); rect(b, 0, by + 1, 1, 13, I('#1c3a66')); for (const y of [3, 7, 11]) put(b, 0, by + y, I('#fff0b0'));
  for (let i = 0; i < 5; i++) { put(b, -7 + i * 3.4, by + 16, I('#e8c48c')); put(b, -6 + i * 3.4, by + 17, I('#bf8f58')); }
  // neckerchief and bucket head
  const hy = by - 10 + droop;
  part(b, RED, c => { poly(b, [[-6, by - 1], [6, by - 1], [0, by + 5]], c); }, null, { depth: 1.6 });
  part(b, ST, c => poly(b, [[-6, hy], [6, hy], [5, hy + 10], [-5, hy + 10]], c), null, { depth: 4, gain: 0.8 }); rect(b, -5, hy + 9, 10, 1, I('#56606e'));
  for (const x of [-3, 2.6]) { oval(b, x, hy + 5, 2.5, 2.5, I('#14151c')); if (awake && !stuck) { oval(b, x, hy + 5, 1.8, 1.8, I('#ffd84d')); put(b, x - 0.5, hy + 4, 0xffffff); } else if (stuck) { put(b, x - 1, hy + 4, I('#ffd84d')); put(b, x + 1, hy + 4, I('#ffd84d')); put(b, x, hy + 5, I('#ffd84d')); put(b, x - 1, hy + 6, I('#ffd84d')); put(b, x + 1, hy + 6, I('#ffd84d')); } else rect(b, x - 1, hy + 5, 3, 1, I('#56606e')); }
  for (let i = 0; i < 4; i++) { put(b, -3 + i * 2, hy + 8, I('#14151c')); put(b, -2 + i * 2, hy + (stuck ? 9 : 8), I('#14151c')); }
  // hat: a wide floppy brim, a band and a crow's feather
  part(b, STRAW, c => { oval(b, 0, hy, 13, 2.6, c); poly(b, [[-13, hy], [-15, hy + 3], [-10, hy + 1]], c); }, null, { depth: 2 });
  part(b, STRAW, c => poly(b, [[-7, hy - 1], [-5, hy - 7], [2, hy - 8], [6, hy - 6], [7, hy - 1]], c), null, { depth: 3 });
  rect(b, -6, hy - 2, 13, 2, I('#a81f1c')); rect(b, -6, hy - 2, 13, 1, I('#e8382c')); limb(b, RB, [[5, hy - 3], [9, hy - 9]], 1.1, 0.6);
  for (let x = -11; x < 12; x += 4) put(b, x, hy, I('#8a6230')); put(b, -2, hy - 5, I('#8a6230')); put(b, 2, hy - 6, I('#8a6230'));
  outline(b); return mk(b);
});
// (x, y): the pole's foot
PX.drawScare = (e, x, y, sq) => { shadow(x, groundAt(x), 9, Math.max(0, groundAt(x) - y)); posed(e, x, y, 1, () => at(PX.scare(e.state !== 'sleep', e.state === 'stuck', sq), 0, 0)); };
}
