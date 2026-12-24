'use strict';
// =====================================================================================================================
// Mission 13: the scenery and everything the rules in the other files ask to have painted. Paints only: G, S and the
// level's lists are read, never changed (S.beat, S.turn and S.hand move in the rules, so painting cannot change a run).
//   indoors (shaft, row, hall, clock) is painted in the world and covers the screen; outdoors (square, flight) has a sky
//   L13.warm()  bakes one more picture; the level calls it while the briefing is read and every few frames of play
// =====================================================================================================================
{
const Math = globalThis.Math;
const { abs, min, max, sin, cos, round, floor, hypot, PI } = Math;
const TAU = PI * 2;
const { buf, put, rect, shape, oval, poly, line, mk, blit, blitF, NONE } = M8.px;
const { nz, fbm, P, memo, glow } = M8;
const { C, ramp, lit, sprite, layer, sky, gear, face, bricks, house, towerArt, floorArt, moteFrozen, pl, cast, ROMAN } = M13;
const { SKY, STONE, BRICK, GOLD, BRASS, DIM, STEEL, RED, WOOD, PURP } = C;
const { s: S, level, SHAFT, ROW, HALL, FLIGHT, CLOCK, END, FLOOR, PITS, SWINGS, WHEELS, DOORS, GATE, HUB, LEN } = L13;

const STREET = P('#1c1838', '#2c264e', '#3e3666', '#544a80', '#7a72aa'), CARPET = P('#1a1030', '#301a4a', '#4a2a62', '#6c4480', '#a07cb4');
const strip = (w, h, paint, ox = 0, oy = 0) => { const b = buf(w, h, ox, oy); paint(b); return mk(b, false); };
// a floor whose tiles meet where the picture repeats
const ground = (cols, tile, w) => strip(w, 60, b => shape(b, 0, 0, w, 60, () => true, (x, y) => y < 2 ? cols[cols.length - 1] : ramp(cols, 0.62 - y / 100 + ((floor((x + y * 0.6) / tile) + floor(y / 9)) & 1 ? 0.14 : -0.06), x, y, 0.6)));

const ART = {
  dusk: memo(() => layer(b => sky(b, [84, 92, 21]))),
  far: memo(() => strip(576, 150, b => { for (let i = 0; i < 12; i++) house(b, i * 48 + 3, 140, 34 + nz(i, 31) * 8, 30 + nz(i, 32) * 40, i, nz(i, 33) > 0.3); }, 0, 10)),
  near: memo(() => strip(640, 170, b => { for (const [x, w, h, i] of [[10, 62, 46, 21], [118, 72, 56, 24], [262, 58, 36, 27], [372, 76, 52, 30], [510, 66, 42, 33]]) house(b, x, 160, w, h, i); }, 0, 10)),
  tower: memo(() => sprite(140, 260, 70, 250, b => towerArt(b, 0, 0, 88, -142, 33, { h: 0.985, m: 0.93 }))),
  tower12: memo(() => sprite(140, 260, 70, 250, b => towerArt(b, 0, 0, 88, -142, 33, { h: 0, m: 0 }))),   // midnight, for the ending
  street: memo(() => ground(STREET, 22, 528)),
  fountain: memo(() => sprite(96, 50, 48, 44, b => { lit(b, STONE, 5, m => { rect(b, -37, -12, 74, 12, m); rect(b, -5, -40, 10, 30, m); oval(b, 0, -38, 20, 5, m); }); rect(b, -41, -15, 82, 4, STONE[5]); })),
  lamp: memo(() => sprite(30, 90, 15, 82, b => { rect(b, -2, -60, 4, 60, STEEL[0]); rect(b, -1, -60, 1, 60, STEEL[2]); rect(b, -6, -4, 12, 4, STEEL[1]); poly(b, [[-7, -62], [7, -62], [5, -76], [-5, -76]], 0xffd880); rect(b, -8, -78, 16, 3, STEEL[1]); rect(b, -8, -62, 16, 2, STEEL[1]); })),
  gatehouse: memo(() => strip(92, 240, b => { bricks(b, 0, 0, 92, 240, STONE, 14, 8, 0.4); shape(b, 0, 0, 92, 240, x => x < 7 || x > 84, (x, y) => ramp(STONE, (x < 40 ? 0.8 : 0.3) + (floor(y / 10) % 2 ? 0.08 : -0.06), x, y)); shape(b, 20, 150, 74, 226, (x, y) => y > 178 || (x - 47) ** 2 + (y - 178) ** 2 < 27 * 27, (x, y) => ramp(P('#100820', '#ff9c3a', '#ffd880'), 0.15 + (y - 150) / 110, x, y)); face(b, 47, 108, 22, { h: 0.985, m: 0.93 }); })),
  shaft: memo(() => strip(480, 280, b => {
    bricks(b, 0, 0, 480, 280, STONE, 20, 10, 0.24);
    for (const [x, y, r, n, o] of [[118, 70, 42, 14, 0.1], [338, 64, 50, 18, 0.4], [408, 200, 44, 16, 0.2], [84, 206, 50, 16, 0.6], [250, 206, 40, 15, 0]]) gear(b, x, y, r, n, DIM, o);
    shape(b, 0, 0, 480, 280, x => min(x, 480 - x) < 26, (x, y) => ramp(STONE, 0.3 + (min(x, 480 - x) / 26) * 0.5 + (floor(y / 14) % 2 ? 0.06 : -0.06), x, y));
  })),
  window: memo(() => sprite(80, 76, 40, 70, b => { for (const x of [-34, 4]) shape(b, x, -64, x + 26, 0, (a, c) => c > -51 || (a - x - 13) ** 2 + (c + 51) ** 2 < 169, (a, c) => abs(a - x - 13) < 1 || abs(c + 28) < 1 ? 0x120a22 : ramp(SKY, 0.95 + c / 90, a, c)); })),
  wheel: memo(() => [62, 60].map(r => sprite(160, 160, 80, 80, b => gear(b, 0, 0, r - 12, 14, BRASS, 0.1, 7)))),
  weight: memo(() => sprite(40, 60, 20, 52, b => { lit(b, STEEL, 5, m => poly(b, [[-9, -30], [9, -30], [13, 0], [-13, 0]], m)); rect(b, -10, -10, 20, 3, RED[3]); rect(b, -2, -38, 4, 8, STEEL[2]); })),
  wall: memo(() => strip(480, 230, b => {
    shape(b, 0, 0, 480, 226, () => true, (x, y) => { const d = x % 40, m = ((floor(x / 20) + floor(y / 20)) & 1) && hypot(x % 20 - 10, y % 20 - 10) < 2.4; return y > 176 ? (d < 2 ? WOOD[0] : ramp(WOOD, 0.36 + (y < 180 ? 0.4 : 0) + (d < 4 ? 0.12 : 0) + (fbm(x / 3, y / 30, 4) - 0.5) * 0.3, x, y)) : m ? 0x7c4a86 : ramp(P('#22123c', '#341c50', '#472862'), 0.55 - y / 500 + (d < 20 ? 0.12 : 0), x, y); });
    for (const [x, y, r] of [[44, 82, 13], [128, 66, 10], [196, 118, 12], [300, 74, 14], [352, 132, 9], [436, 96, 11], [250, 150, 8]]) face(b, x, y, r, { h: 0.98 + nz(x) * 0.02, m: nz(y) });
  })),
  grandpa: memo(() => sprite(76, 180, 38, 170, b => { lit(b, WOOD, 6, m => { rect(b, -23, -142, 46, 142, m); poly(b, [[-29, -140], [0, -164], [29, -140]], m); }); rect(b, -15, -90, 30, 78, 0x180c18); face(b, 0, -118, 16, { h: 0.98, m: 0.9 }); })),
  boards: memo(() => ground(WOOD, 34, 476)),
  pit: memo(() => strip(170, 46, b => { rect(b, 0, 0, 170, 46, 0x0c0818); for (const [x, r] of [[26, 20], [76, 24], [130, 22]]) gear(b, x, 38, r, 10, DIM, x); })),
  hall: memo(() => strip(480, 230, b => { bricks(b, 0, 0, 480, 226, BRICK, 24, 12, 0.36); rect(b, 0, 28, 480, 8, STONE[4]); rect(b, 0, 28, 480, 1, STONE[5]); })),
  carpet: memo(() => ground(CARPET, 30, 480)),
  column: memo(() => sprite(28, 200, 14, 195, b => { lit(b, STONE, 6, m => rect(b, -7, -186, 14, 186, m)); rect(b, -11, -190, 22, 7, STONE[5]); rect(b, -11, -7, 22, 7, STONE[4]); })),
  arch: memo(() => sprite(96, 176, 48, 172, b => { shape(b, -42, -154, 42, 0, (x, y) => (y > -112 || x * x + (y + 112) ** 2 < 42 * 42) && !(abs(x) < 36 && (y > -112 || x * x + (y + 112) ** 2 < 36 * 36)), (x, y) => ramp(GOLD, 0.55 - x / 110 - (y + 112) / 420, x, y)); })),
  gate: memo(() => sprite(30, 200, 15, 196, b => { for (let x = -10; x < 11; x += 5) { rect(b, x, -190, 2, 190, STEEL[2]); rect(b, x, -190, 1, 190, STEEL[4]); } for (const y of [-170, -100, -30]) rect(b, -12, y, 25, 4, GOLD[2]); })),
  night: memo(() => layer(b => sky(b, [404, 78, 30]))),
  clouds: memo(() => strip(640, 60, b => { for (let i = 0; i < 70; i++) { const x = 34 + nz(i, 71) * 572, y = 22 + nz(i, 72) * 16, r = 9 + nz(i, 73) * 10; oval(b, x, y, r * 1.8, r * 0.7, (a, c) => ramp(P('#3a3078', '#54448e', '#7a62a4'), 0.7 - (c - y) / r, a, c)); } })),
  roofs: memo(() => strip(608, 80, b => { for (let i = 0; i < 16; i++) house(b, i * 38 + 5, 78, 24 + nz(i, 41) * 6, 24 + nz(i, 42) * 24, i + 50); })),
  shaftOut: memo(() => strip(120, 270, b => { bricks(b, 8, 0, 112, 270, STONE, 14, 8, 0.44); shape(b, 8, 0, 112, 270, x => x < 16 || x > 104, (x, y) => ramp(STONE, (x < 60 ? 0.85 : 0.2) + (floor(y / 12) % 2 ? 0.08 : -0.06), x, y)); face(b, 60, 118, 40, { h: 0.99, m: 0.96 }); for (const y of [58, 172]) { rect(b, 2, y, 116, 7, STONE[4]); rect(b, 2, y, 116, 1, STONE[5]); rect(b, 2, y + 7, 116, 2, STONE[0]); } })),
  lock: memo(() => sprite(50, 56, 25, 28, b => { lit(b, STEEL, 4, m => shape(b, -12, -20, 12, 0, (x, y) => { const d = hypot(x, y + 6); return d < 12 && d > 7; }, m)); lit(b, GOLD, 6, m => rect(b, -15, -7, 30, 24, m)); oval(b, 0, 3, 4, 4, 0x2a1408); rect(b, -1, 4, 3, 8, 0x2a1408); })),
  clock: memo(() => layer(b => {
    bricks(b, 0, 0, W, H, BRICK, 22, 11, 0.2); for (const [x, y, r, n, o] of [[18, 70, 40, 14, 0], [464, 60, 44, 15, 0.3], [470, 200, 34, 12, 0.1], [12, 190, 36, 12, 0.5]]) gear(b, x, y, r, n, DIM, o);
    face(b, 236, 142, 124, { dark: true });
    for (const r of [84, 82, 40]) for (let i = 0; i < 720; i++) put(b, 236 + sin(i * TAU / 720) * r, 142 - cos(i * TAU / 720) * r, r === 82 ? GOLD[1] : GOLD[2]);
    shape(b, 0, 238, W, H, () => true, (x, y) => ramp(STONE, 0.7 - (y - 238) / 40 + (floor(x / 24) % 2 ? 0.08 : -0.04), x, y)); rect(b, 0, 238, W, 2, STONE[5]);
  })),
  smallGear: memo(() => sprite(36, 36, 18, 18, b => gear(b, 0, 0, 11, 9, GOLD, 0, 4))),
  // the four doors: a glimpse of Missions 1, 4, 8 and 12, painted by their own scenery
  ...Object.fromEntries([1, 4, 8, 12].map((m, i) => ['view' + i, memo(() => {
const c = M8.px.canvasOf(W, H), g = c.getContext('2d'), L = LEVELS[m - 1], keep = G.t, small = cvs.width === W;
    G.t = 20; ctx.save();
    try { if (m === 12) L12.cast.sky(2); else if (L.menuBG) L.menuBG(); else { L.drawBG(300); ctx.save(); ctx.translate(-300, 0); L.drawBehind(300); L.drawGround(300); ctx.restore(); } } catch (err) { errorOnce(err); } finally { G.t = keep; ctx.restore(); }
    g.imageSmoothingEnabled = !small; g.drawImage(cvs, 0, 0, cvs.width, cvs.height, 0, 0, W, H); return c;
  })]))
};
let queue = Object.keys(ART);
L13.warm = () => { const k = queue.shift(); if (k) ART[k](); return queue.length; };
L13.art = ART; L13.smallGear = ART.smallGear;

const tile = (s, w, x0, y, cx, from = -1e9, to = 1e9) => {   // repeat a picture of width w over the screen, between two world places
  const a = max(cx, from), b = min(cx + W, to);
  if (b <= a) return;
  ctx.save(); ctx.beginPath(); ctx.rect(a, -20, b - a, H + 40); ctx.clip();
  for (let x = x0 + floor((a - x0) / w) * w; x < b; x += w) blit(s, x, y);
  ctx.restore();
};
const slide = (s, w, y, off) => { for (let x = -(((off % w) + w) % w); x < W; x += w) blit(s, x, y); };
const seen = (x, r, cx) => x > cx - r && x < cx + W + r;

// ---- behind everything: the sky ------------------------------------------------------------------------------------
level.drawBG = cx => {
  ctx.fillStyle = '#120c26'; ctx.fillRect(-10, -10, W + 20, H + 20);
  if (cx < SHAFT) {
    blit(ART.dusk(), 0, 0); slide(ART.far(), 576, 74, cx * 0.18);
    const x = round(410 - cx * 0.11); glow(x, 126, 60, '#ffe9a0', 0.3); blit(ART.tower(), x, 218); 
    slide(ART.near(), 640, 66, cx * 0.45);
  } else if (cx > HALL) {
    const f = cx - FLIGHT; blit(ART.night(), 0, 0);
    slide(ART.clouds(), 640, 150, G.t * 0.1 + cx * 0.2); slide(ART.roofs(), 608, 208 + round(min(30, f / 40)), cx * 0.35);
    // round and round the tower: the same wall, one storey higher each time
    const n = 700, u = ((f * 0.8 + 200) % n + n) % n, x = round(W + 60 - u);
    if (cx < CLOCK) { ctx.drawImage(ART.shaftOut().img, x, 0); glow(x + 60, 118, 62, '#ffe9a0', 0.26); }
    slide(ART.clouds(), 640, 226, G.t * 0.3 + cx * 1.3);
  }
};

// ---- the world -----------------------------------------------------------------------------------------------------
function square(cx) {
  for (const x of [200, 640, 1080, 1420]) if (seen(x, 40, cx)) { blit(ART.lamp(), x, FLOOR); glow(x, FLOOR - 68, 30, '#ffd880', 0.35); }
  for (const x of [470, 980]) if (seen(x, 90, cx)) {
    blit(ART.fountain(), x, FLOOR);
    for (const d of [-1, 1]) for (let j = 0; j < 3; j++) for (let i = 0; i < 15; i++) { const u = i / 14, a = x + d * u * (12 + j * 9), y = 184 - sin(u * 2.5) * (26 - j * 4) + u * u * 34; R(round(a), round(y), 2, 2, i % 3 ? '#7ae4ff' : '#ffffff'); }
  }
  for (let i = 0; i < 9; i++) { const x = 150 + i * 158 + hsh(i) * 60, y = 84 + hsh(i + 9) * 60; if (seen(x, 20, cx)) { blitF(cast.pigeon(), x, y, i % 2 ? 1 : -1); moteFrozen(x, y, G.t); } }
  for (let i = 0; i < 46; i++) { const x = 30 + i * 33 + hsh(i + 40) * 24; if (seen(x, 4, cx)) R(round(x), round(70 + hsh(i + 60) * 140), 2, 1, i % 2 ? '#c8763a' : '#e8a24a'); }
}
function shaft(cx) {
  if (cx + W < SHAFT || cx > ROW) return;
  ctx.save(); ctx.beginPath(); ctx.rect(SHAFT, -20, ROW - SHAFT, H + 40); ctx.clip();
  const up = S.climbed ? L13.TOP : S.up, o = round(up * 0.72) % 280;
  for (let y = o - 280; y < H; y += 280) blit(ART.shaft(), SHAFT, y);
  for (let k = 0; k < 4; k++) { const y = round(170 - k * 200 + up * 0.72); if (y > -10 && y < H + 70) blit(ART.window(), SHAFT + (k % 2 ? 330 : 170), y); }
  if (!S.climbed) WHEELS.forEach((q, i) => {
    const x = SHAFT + q.x, y = FLOOR - q.h + S.up; if (y < -80 || y > H + 80) return;
    const s = ART.wheel()[q.r === 62 ? 0 : 1]; ctx.save(); ctx.translate(x, round(y)); ctx.rotate(q.dir * S.turn * 0.0125); ctx.drawImage(s.img, -s.ox, -s.oy); ctx.restore();
    for (let a = 0; a < 3; a++) { const g = -q.dir * PI / 2 + q.dir * (a * 0.24 - 0.24 + (G.t % 40) / 200); R(round(x + sin(g) * 34) - 1, round(y - cos(g) * 34) - 1, 3, 3, '#8be0a8'); }
  });
  const gy = round(groundAt(SHAFT + 100)); if (gy < H) tile(ART.street(), 528, SHAFT, gy, cx, SHAFT, ROW);
  ctx.restore();
}
function row(cx) {
  tile(ART.wall(), 480, ROW, 0, cx, ROW, HALL);
  for (const x of [2196, 2500, 2900, 3236]) if (seen(x, 50, cx)) { blit(ART.grandpa(), x, FLOOR); const a = sin(S.beat * 0.05) * 0.25; pl(x, 138, round(x + sin(a) * 50), round(138 + cos(a) * 50), '#b07c1a', 2); ctx.fillStyle = '#ffd95e'; circ(round(x + sin(a) * 50), round(138 + cos(a) * 50), 6); }
}
function hall(cx) {
  if (cx + W < HALL || cx > FLIGHT + 200) return;
  if (S.room) return backdrop(cx);
  tile(ART.hall(), 480, HALL, 0, cx, HALL, FLIGHT + 70);
  for (let x = HALL + 40; x < FLIGHT + 70; x += 130) if (seen(x, 20, cx)) blit(ART.column(), x, FLOOR);
  DOORS.forEach((d, i) => {
    if (!seen(d.x, 60, cx)) return;
    ctx.save(); ctx.beginPath(); ctx.arc(d.x, FLOOR - 112, 37, PI, 0); ctx.lineTo(d.x + 37, FLOOR); ctx.lineTo(d.x - 37, FLOOR); ctx.closePath(); ctx.clip();
    ctx.drawImage(ART['view' + i](), [170, 180, 150, 180][i], 60, 111, 200, d.x - 37, 77, 74, 149); ctx.restore();
    glow(d.x, 150, 50, ['#9ee06a', '#5ce0ff', '#ffc070', '#c890ff'][i], L13.freedFriend(i) ? 0.3 : 0.14 + 0.05 * sin(G.t * 0.05));
    blit(ART.arch(), d.x, FLOOR);
    text(d.name, d.x, 46, L13.freedFriend(i) ? '#8be0a8' : '#ffe066', 1, 'center');
    if (L13.freedFriend(i)) text('FRIEND FREE!', d.x, 58, '#8be0a8', 1, 'center');
    else if (S.near === d) { R(d.x - 40, 160, 80, 12, 'rgba(10,8,28,0.8)'); text('PRESS ENTER', d.x, 162, '#ffffff', 1, 'center'); }
  });
  if (!DOORS.some(d => L13.freedFriend(d.i)) && seen(GATE, 30, cx)) blit(ART.gate(), GATE, FLOOR);
}
function backdrop(cx) {                               // inside a door: the old mission's picture fills the screen
  const i = S.room.i; ctx.drawImage(ART['view' + i](), cx, 0);
  if (i === 1) for (let k = 0; k < 16; k++) { const y = 230 - ((G.t * (0.4 + hsh(k) * 0.5) + k * 40) % 230); R(cx + round(hsh(k + 5) * 470), round(y), 2, 2, '#bff2ff'); }
}
function terrace(cx) {
  if (cx + W < CLOCK - 60) return;
  R(CLOCK - 60, 238, 60, 40, '#483f76'); R(CLOCK - 60, 238, 60, 2, '#8a84b8');
  blit(ART.clock(), CLOCK, 0);
  for (let i = 1; i < 12; i++) text(ROMAN[i], round(HUB.x + sin(i * TAU / 12) * 101), round(142 - cos(i * TAU / 12) * 101) - 3, '#ffd95e', 1, 'center');
  text(S.act === 2 ? 'XIII' : 'XII', HUB.x, 58, S.act === 2 ? '#ff6a4a' : '#ffd95e', 2, 'center');
  if (S.act === 2) glow(HUB.x, 64, 30, '#ff5a3c', 0.3 + 0.1 * sin(G.t * 0.06));
  // the short hand creeps to the hour
  const a = (S.act === 0 ? -30 : S.act === 1 ? -12 : -12 + 12 * (1 - S.clock / (L13.SECONDS * 60))) * PI / 180;
  beam(HUB.x, HUB.y, HUB.x + sin(a) * 92, HUB.y - cos(a) * 92, 6);
}
function beam(x0, y0, x1, y1, w) { pl(x0, y0, x1, y1, '#1a1826', w + 4); pl(x0 + 1, y0 + 1, x1 + 1, y1 + 1, '#b07c1a', w + 2); pl(x0 + 1, y0 + 1, x1 + 1, y1 + 1, '#ffd95e', 2); }
level.drawBehind = cx => {
  if (cx < SHAFT) square(cx);
  shaft(cx); row(cx); hall(cx); terrace(cx);
};
level.drawGround = cx => {
  tile(ART.street(), 528, 0, FLOOR, cx, 0, SHAFT);
  if (seen(SHAFT - 46, 60, cx)) blit(ART.gatehouse(), SHAFT - 92, 0);
  tile(ART.boards(), 476, ROW, FLOOR, cx, ROW, HALL);
  for (const [a, b] of PITS) if (seen((a + b) / 2, 100, cx)) { ctx.drawImage(ART.pit().img, 0, 0, b - a, 46, a, FLOOR, b - a, 46); R(a - 3, FLOOR, 3, 44, '#dcaa60'); R(b, FLOOR, 3, 44, '#dcaa60'); }
  if (S.room) { if (S.room.i !== 3) tile(ART.carpet(), 480, cx, FLOOR, cx); else tile(ART.boards(), 476, cx, FLOOR, cx); roomThings(cx); } else tile(ART.carpet(), 480, HALL, FLOOR, cx, HALL, FLIGHT + 151);
  for (const x of [ROW, HALL]) if (seen(x, 20, cx)) { R(x - 8, -10, 16, 236, '#241f44'); R(x - 8, -10, 3, 236, '#625a94'); }
  if (seen(FLIGHT + 100, 100, cx) && !S.room) { R(FLIGHT + 62, -10, 10, 236, '#483f76'); R(FLIGHT + 62, -10, 3, 236, '#8a84b8'); for (let x = FLIGHT + 76; x < FLIGHT + 150; x += 12) { RO(x, 206, 5, 20, '#8a84b8'); } RO(FLIGHT + 72, 202, 80, 4, '#a9a2d4'); }
  if (seen(FLIGHT + 240, 260, cx) && !(G.p && G.p.ride) && cx < FLIGHT + 200) L12.cast.dragon(FLIGHT + 215, 188 + sin(G.t * 0.05) * 3, G.t, 250);
  for (const q of SWINGS) if (seen(q.x, 120, cx)) {
    const b = L13.bob(q); pl(q.x, 0, b.x, b.y - 18, '#7c5010', 5); pl(q.x + 1, 0, b.x + 1, b.y - 18, '#ffd95e', 2);
    const x = round(b.x), y = round(b.y); ctx.fillStyle = '#1a1826'; circ(x, y, 21); ctx.fillStyle = '#b07c1a'; circ(x, y, 20); ctx.fillStyle = '#ffd95e'; circ(x - 4, y - 4, 14); ctx.fillStyle = '#fff4b8'; circ(x - 8, y - 8, 5);
    R(x - 1, y + 19, 3, 18, '#151226'); R(x, y + 19, 1, 18, '#ffdb51'); RO(x - 7, y + 36, 14, 3, '#ffdb51');
    if (G.p && abs(q.x - G.p.x) < 150 && !S.grab) { RO(x - 5, y + 42, 11, 11, '#1a1f42'); text('Z', x - 2, y + 44, '#ffe066', 1, 'left', null); }
  }
  if (cx > CLOCK - W) { if (cx + W > CLOCK) { const t = L13.tilt(); beam(HUB.x, HUB.y + 3, HUB.x - LEN, round(HUB.y + 3 + LEN * t), 5); const ty = round(HUB.y + 3 + LEN * t); for (let i = 0; i < 10; i++) R(HUB.x - LEN - 10 + i, ty - 1 - (i >> 1), 2, 2 + i, '#ffd95e'); hub(); } }
};
function hub() {
  const x = HUB.x, y = HUB.y, e = G.enemies.find(o => o.type === 'count13'), keys = e ? e.keys : 4;
  ctx.save(); ctx.translate(x, y + 2); ctx.rotate(PI / 2); COUNT.key(0, 0, 0.75, [0, 1, 2, 3].map(k => k < keys)); ctx.restore();
  ctx.fillStyle = '#1a1826'; circ(x, y + 2, 6); ctx.fillStyle = '#dba62e'; circ(x, y + 2, 5); ctx.fillStyle = '#fff4b8'; circ(x - 1, y + 1, 2);
}
function roomThings(cx) {
  const r = S.room;
  RO(cx + 8, 158, 40, 68, '#4a2a62'); R(cx + 12, 162, 32, 64, '#ffd880'); text('EXIT', cx + 28, 148, '#ffe066', 1, 'center');
  if (G.p && G.p.x < cx + 40 && r.t > 40 && !r.won) text('ENTER', cx + 28, 138, '#ffffff', 1, 'center');
  const free = !!r.won, fx = cx + 446;                // the friend waits behind bars at the right
  if (r.i === 0) POW_KINDS.human.draw({ x: fx - 6, y: FLOOR, state: free ? 'salute' : 'tied', t: G.t, id: 0 });
  if (r.i === 1) { ctx.save(); ctx.translate(fx - 16, FLOOR - 6); ctx.scale(0.55, 0.55); L11.drawPaddles(0, 0, -1, floor(G.t / 20) % 2, 0); ctx.restore(); }
  if (r.i === 2) tops(fx - 16, FLOOR, -1);
  if (r.i === 3) L12.cast.wick(fx - 14, FLOOR - 40 + sin(G.t * 0.06) * 4);
  if (!free) for (let x = fx - 44; x < fx + 34; x += 8) R(x, 160, 2, 66, '#9cacc8');
  if (!free) { R(fx - 46, 157, 82, 4, '#dba62e'); } else M8.bubble(fx - 10, 158, 'THANK YOU!');
  for (const g of r.goals) if (!g.done) {
    const x = round(g.x), y = round(g.y);
    if (r.i === 1) { ctx.strokeStyle = '#d8fbff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU); ctx.stroke(); ctx.fillStyle = 'rgba(150,230,255,0.3)'; circ(x, y, 8); R(x - 4, y - 5, 3, 2, '#ffffff'); }
    if (r.i === 2) { FLASH = g.hitT > 0; ctx.fillStyle = OUT; circ(x, y - 18, 20); ctx.fillStyle = FLASH ? '#ffffff' : '#7a5a44'; circ(x, y - 18, 19); if (!FLASH) { ctx.fillStyle = '#a88060'; circ(x - 5, y - 23, 11); ctx.fillStyle = '#c8a07c'; circ(x - 8, y - 27, 5); for (let k = 0; k < 5 - g.hp; k++) R(x - 10 + k * 5, y - 24 + k * 4, 6, 2, '#2a1810'); } FLASH = false; }
    if (r.i === 3) { R(x, y - 22, 1, 12, '#ffd060'); RO(x - 7, y - 10, 14, 16, '#4a3a6a'); R(x - 5, y - 8, 10, 12, '#6a5a94'); R(x - 1, y - 6, 3, 8, '#8a7ab4'); }
  } else if (r.i === 3) { const x = round(g.x), y = round(g.y); glow(x, y - 2, 30, '#ffb040', 0.5); R(x, y - 22, 1, 12, '#ffd060'); RO(x - 7, y - 10, 14, 16, '#e8642e'); R(x - 5, y - 8, 10, 12, '#ffd060'); }
  for (const q of r.rocks) { M8.ring(q.x, FLOOR, 20, q.t > 40); if (q.y > -20) { const x = round(q.x), y = round(q.y); ctx.fillStyle = OUT; circ(x, y, 13); ctx.fillStyle = '#8a6a50'; circ(x, y, 12); ctx.fillStyle = '#b8957a'; circ(x - 4, y - 4, 6); } else M8.bang(q.x, FLOOR - 50); }
}
const tops = (x, y, f) => { ctx.save(); try { PROP_TYPES.tops.draw({ k: 'tops', x, y, t: G.t, facing: f, s: 0, hop: 0 }); } catch (err) { errorOnce(err); } ctx.restore(); };
L13.drawTops = tops;

level.drawPlat = q => {
  const x = round(q.x), y = round(q.y), w = q.w;
  if (y < -20 || y > H + 10 || q.t === 'hand') return;
  if (q.t === 'floor') { const X = w > 470 ? x : x - 14, V = w > 470 ? w : w + 28; RO(X, y, V, 16, '#483f76'); R(X, y, V, 2, '#a9a2d4'); for (let i = 6; i < V - 6; i += 24) R(X + i, y + 6, 14, 5, '#342d5c'); return; }
  if (q.t === 'shelf' || q.t === 'wood') { RO(x, y, w, 8, '#8c5628'); R(x, y, w, 2, '#dcaa60'); for (const u of [6, w - 10]) RO(x + u, y + 8, 4, 8, '#663a1c'); return; }
  if (q.t === 'roof') { RO(x, y, w, 9, '#2e6a78'); R(x, y, w, 2, '#7ae4d0'); for (let i = 4; i < w; i += 9) R(x + i, y + 3, 5, 5, '#1c4654'); return; }
  const step = q.t === 'step'; RO(x, y, w, 7, step ? '#c49a3e' : '#9c7228'); R(x, y, w, 2, '#ffe9a0'); for (let i = 5; i < w; i += 12) R(x + i, y + 4, 2, 2, '#4c3018');
  if (step) { R(x + w / 2 - 6, y + 7, 12, 3, '#74501e'); }
};
L13.drawBell = o => {
  const x = round(o.x), y = round(o.y), off = o.cd > 0 && o.ring <= 0;
  R(x + 15, y - 66, 3, 66, '#46507a'); R(x - 6, y - 68, 24, 3, '#6c7ba4'); R(x + 11, y - 3, 11, 3, '#46507a');
  ctx.save(); ctx.translate(x, y - 60); ctx.rotate(o.ring > 0 ? sin(o.ring * 0.5) * 0.24 * o.ring / 60 : 0); ctx.globalAlpha = off ? 0.55 : 1; ctx.scale(1, 1.25); const s = cast.bell(); ctx.drawImage(s.img, -s.ox, -s.oy); ctx.restore();
  if (!o.cd) glow(x, y - 40, 24, '#ffe9a0', 0.2 + 0.08 * sin(G.t * 0.07)); else if (off) { R(x - 12, y - 6, 24, 3, '#1a1f42'); R(x - 12, y - 6, round(24 * (1 - o.cd / 480)), 3, '#7ae4ff'); }
  if (o.ring > 0) for (const k of [0, 14, 28]) { const r = (60 - o.ring) * 2 - k; if (r > 0 && r < 90) { ctx.strokeStyle = 'rgba(122,228,255,' + (0.9 - r / 100).toFixed(2) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y - 40, r, 0, TAU); ctx.stroke(); } }
};
L13.drawChain = e => {
  const x = round(e.x), y = round(e.y);
  for (const [dx, dy] of [[90, -70], [90, 70], [-60, -120]]) for (let i = 2; i < 14; i++) { const u = i / 13; RO(round(x + dx * u) - 2, round(y + dy * u + sin(u * PI) * 8) - 1, 5, 3, i % 2 ? '#dba62e' : '#9c7228'); }
  FLASH = e.hitT > 0; blit(ART.lock(), x, y); FLASH = false;
  R(x - 14, y + 22, 28, 3, '#1a1826'); R(x - 14, y + 22, round(28 * e.hp / e.max), 3, '#ffb040');
};

// ---- the Count -----------------------------------------------------------------------------------------------------
L13.drawCount = e => {
  const x = round(e.x), tell = e.state === 'tell', still = L13.frozen(), sit = e.state === 'dying';
  const y = round(e.y + (e.state === 'intro' || still || sit ? 0 : sin(e.t * 0.07) * 1.5));
  glow(x, y - 70, 80, tell ? '#ffd23f' : '#ff5a6a', tell ? 0.34 : 0.18);
  if (tell && !still) {
    M8.bang(x, y - 146);
    if (e.move === 'discs') for (let u = 1; u < 17; u++) R(round(M8.lerp(e.x - 34, e.tx, u / 14)), round(M8.lerp(e.y - 76, e.ty, u / 14)), 2, 2, '#ff9a7a');
    if (e.move === 'dive' || e.move === 'rain') for (const u of e.targets) M8.ring(u, 238, e.move === 'dive' ? 42 : 20, e.st > 40);
    if (e.move === 'stroke' || e.move === 'double') for (let u = CLOCK + 10; u < x - 50; u += 12) R(u, 235, 7, 2, '#ff6a4a');
  }
  if (e.state === 'attack' && e.move === 'dive' && e.st < 16) M8.ring(e.tx, 238, 42, true);
  const lean = sit ? min(1, e.st / 60) : 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(lean * 0.05); ctx.scale(1.3, 1.3 * (1 - lean * 0.12));
  paintGlint(e, () => ENEMY_TYPES.countClockfang.draw({ x: 0, y: 0, t: still ? 0 : e.t, timer: 20, state: 'rest', facing: -1, hp: 80, max: 86, hitT: 0, turn: 0, attack: 'fan' }), glintTint(e) * 0.8);   // he is 1.3 times Mission 6's size: a softer glint
  ctx.restore();
  if (still) for (let i = 0; i < 4; i++) moteFrozen(x + (i % 2 ? 24 : -24), y - 30 - i * 26, G.t + i * 9);
  if (e.state === 'rest' && !still) text('NOW!', x, y - 150, '#7ae4d0', 1, 'center');
  const g = S.guest;
  if (g) {                                            // a friend looks in from the left
    const k = min(1, g.t / 24, (130 - g.t) / 24), u = CLOCK - 40 + k * 84;
    if (g.i === 0) POW_KINDS.human.draw({ x: u, y: 238, state: 'salute', t: g.t, id: 0 });
    if (g.i === 1) { ctx.save(); ctx.translate(u - 8, 236); ctx.scale(0.6, 0.6); L11.drawPaddles(0, 0, 1, floor(g.t / 14) % 2, 0); ctx.restore(); }
    if (g.i === 2) tops(u - 6, 238, 1);
    if (g.i === 3) L12.cast.wick(u, 150);
    if (g.t > 24 && g.t < 110) M8.bubble(u + 6, g.i === 3 ? 132 : 172, L13.FRIENDS[g.i].say);
  }
};

// ---- in front ------------------------------------------------------------------------------------------------------
level.drawFront = cx => {
  if (L13.inShaft()) for (const w of S.weights) if (w.y != null) {
    const x = round(w.x), y = round(w.y);
    for (let v = -4; v < y - 40; v += 5) R(x - (v % 2 ? 1 : 2), v, 3, 3, '#6c7ba4');
    blit(ART.weight(), x + (w.t < 54 ? (w.t % 4 < 2 ? -1 : 1) : 0), y);
    if (w.t < 54) { M8.bang(x, y + 14); for (let v = y + 24; v < H - 24; v += 10) R(x - 1, v, 3, 5, '#ff6a4a'); for (const v of L13.ledges.concat(L13.steps)) if (w.x + SHAFT > v.x && w.x + SHAFT < v.x + v.w && v.y > y && v.y < H) R(x - 14, round(v.y) - 2, 28, 2, '#ff3b30'); }
  }
};
level.drawOverlay = cx => {
  if (L13.frozen()) { const a = min(1, S.stop / 30) * 0.13; ctx.fillStyle = 'rgba(90,190,255,' + a.toFixed(3) + ')'; ctx.fillRect(-10, -10, W + 20, H + 20); }
  if (S.tt > 0 && !G.intro && !S.scene) { const w = S.tip.length * 6 + 16; R(round(240 - w / 2), 249, w, 15, 'rgba(10,8,28,0.82)'); text(S.tip, 240, 253, '#ffe066', 1, 'center'); }
};
level.drawHUD = () => {
  if (S.scene) return;
  if (L13.frozen()) { R(262, 4, 84, 16, 'rgba(10,8,28,0.75)'); text('TIME STOPPED', 304, 6, '#7ae4ff', 1, 'center'); R(268, 16, round(72 * min(1, S.stop / 190)), 2, '#7ae4ff'); }
  if (L13.inShaft()) { const k = S.up / L13.TOP; RO(462, 60, 6, 150, '#1a1f42'); R(462, 210 - round(150 * k), 6, round(150 * k), '#ffd95e'); R(460, 134, 10, 2, '#8be0a8'); }
  if (S.act === 2 && S.clock > 0 && !G.winT) { const s = Math.ceil(S.clock / 60); R(206, 76, 60, 12, 'rgba(10,8,28,0.75)'); text('0' + floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + s % 60, 236, 78, s <= 10 ? '#ff6a4a' : '#ffffff', 1, 'center'); }
};
level.menuBG = () => { blit(ART.dusk(), 0, 0); slide(ART.far(), 576, 74, 40); glow(396, 126, 60, '#ffe9a0', 0.3); blit(ART.tower(), 396, 218); slide(ART.near(), 640, 66, 190); blit(ART.street(), 0, FLOOR); };
level.preview = (x, y, w, h) => {
  if (typeof STORY !== 'undefined' && STORY.briefing()?.i === 12) L13.warm();   // while the briefing is read
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.drawImage(ART.dusk().img, 0, 20, 360, 192, x, y, w, h);
  const s = ART.tower(); ctx.drawImage(s.img, x + w - 78, y - 14, round(s.w * 0.48), round(s.h * 0.48)); glow(x + w - 48, y + 56, 34, '#ffe9a0', 0.3);
  R(x, y + h - 16, w, 16, '#3e3666'); R(x, y + h - 16, w, 1, '#a9a2d4');
  COUNT.far(x + 92, y + 34, 1.1, G.t);
  ctx.save(); ctx.translate(x + 34, y + h - 14); ctx.scale(1.4, 1.4); drawHero(HEROES[G.hero], 0, 0, 1, { pose: 'idle', t: G.t, aim: 'fwd', muzzle: 0 }); ctx.restore();
  if (w > 150) blit(cast.alarmo(0), x + 76, y + h - 14);
  ctx.restore();
};
}
