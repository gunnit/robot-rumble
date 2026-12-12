'use strict';
// =====================================================================================================================
// MISSION 2 (VIGO HILLS) upgrade proposal KIT: the new robots and the Mega Bear's third act, painted by the real
// engine inside the real Mission 2. NOT game content: nothing here is in src/manifest.json and nothing here plays.
// Load it after the game, then ONE picker (m2-farm.js | m2-club.js):
//   export RR_GAME=$PWD
//   node tools/harness/harness.mjs render --level 2 --x 3760 --frames 240 --hero 0 --god --scale 2 \
//     --extra proposals/next-steps/upgrade/m2.js --extra proposals/next-steps/upgrade/m2-farm.js \
//     --out proposals/next-steps/shots/upgrade-m2-farm.png
//   node tools/harness/harness.mjs render --level 2 --x 5960 --frames 330 --hero 0 --god --scale 2 \
//     --extra proposals/next-steps/upgrade/m2.js --extra proposals/next-steps/upgrade/m2-club.js \
//     --out proposals/next-steps/shots/upgrade-m2-club.png
// As proposals/level10-more/kit.js: a scene removes the real robots it does not want, pins the hero's pose and adds
// mock robots (ENEMY_TYPES.m2xmock: they do nothing and only paint themselves), so scenery, hero, HUD, font, rain and
// the real Mega Bear (pinned in its rearing pose, act 2/3 plates off) are the game's own. Deterministic: no
// Math.random / rand in this file (hsh, G.t and M8.nz only).
// The sprites follow src/level2_enemies.js: Mission 1's robot metal (MET, METL, METD, METDD) plus one accent per
// kind, flat bands (a light top row, a dark bottom row) and the 1 px OUT outline; every robot faces LEFT, its
// origin between its feet.
// =====================================================================================================================
var M2X = {};
{
const Math = globalThis.Math;
const PX = M8.px, { buf, put, rect, shape, oval, poly, line, capsule, outline, mk, blit, blitF } = PX;
const I = M8.I, OUTI = M8.OUTI, nz = M8.nz, memo = M8.memo, NONE = PX.NONE;
const iMET = I(MET), iMETL = I(METL), iMETD = I(METD), iMETDD = I(METDD), WHITE = 0xffffff;
const MARK = 0x010203;

// Mission 2's banded light: every pixel of `mark` becomes M; the top `hi` rows of each column L, the bottom `sh` D
// (as colBody paints the wolf, the eagle and the bears)
function band(b, mark, L, M, D, hi = 1, sh = 1) {
  const w = b.w, h = b.h, d = b.d;
  for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) {
    const i = y * w + x;
    if (d[i] !== mark) continue;
    let up = 0, dn = 0;
    while (up < hi && y - up - 1 >= 0 && d[(y - up - 1) * w + x] === mark) up++;
    while (dn < sh && y + dn + 1 < h && d[(y + dn + 1) * w + x] === mark) dn++;
    d[i] = up < hi ? L : dn < sh ? D : M;
  }
}
const lit = (b, L, M, D, paint, hi, sh) => { paint(MARK); band(b, MARK, L, M, D, hi, sh); };
function sprite(w, h, ox, oy, paint, noOut) { const b = buf(w, h, ox, oy); paint(b); if (!noOut) outline(b); return mk(b, false); }
const R2 = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
const bang = (x, y) => M8.bang(x, y, 0);          // the red '!' (t = 0: always in its 'on' half)

// ============================================================================================================ SCAREBOT
// Robot scarecrow, STUCK pose: its spring foot sunk in the mud, the pole leg straight, the arms hanging, the tin-can
// head drooping forward under its dripping straw hat, the lamp eyes lit steady yellow. Facing left, origin = foot.
const SHIRT = [I('#3a6fb0'), I('#6fa0d8'), I('#284f86')], PATCH = I('#c0392b'), STRAW = [I('#e8c48c'), I('#bf8f58'), I('#8f6638')];
const EYE = I('#ffe066'), EYED = I('#a86a00');
const scarebot = memo(() => sprite(44, 64, 22, 58, b => {
  // spring foot, squashed flat in the mud
  for (let i = 0; i < 3; i++) { const y = -2 - i * 2; line(b, -4, y, 4, y - 1, i % 2 ? iMETL : iMET); }
  rect(b, -6, -1, 13, 2, iMETD); rect(b, -6, -1, 13, 1, iMET);
  // the pole leg
  rect(b, -1, -16, 3, 10, iMET); rect(b, -1, -16, 1, 10, iMETL); rect(b, 1, -16, 1, 10, iMETD); put(b, 0, -10, iMETDD); put(b, 0, -13, iMETDD);
  // the patched blue-check shirt (wider at the hem), straw sticking out under it
  const shirt = (x, y) => y >= -30 && y <= -16 && Math.abs(x + 0.5) <= 7 + (y > -20 ? (y + 20) * 0.7 : 0);
  shape(b, -11, -31, 11, -15, shirt, (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y), ck = ((ix >> 1) + (iy >> 1)) & 1;
    if (iy === -30) return SHIRT[1];
    if (iy === -16) return SHIRT[2];
    if (ix % 4 === 0 || iy % 4 === 0) return SHIRT[2];
    return ck ? SHIRT[0] : SHIRT[1];
  });
  rect(b, 2, -26, 4, 4, PATCH); for (const [x, y] of [[2, -26], [5, -26], [2, -23], [5, -23]]) put(b, x, y, I('#f0e6d8'));
  rect(b, -1, -29, 1, 13, SHIRT[2]); for (const y of [-27, -23, -19]) put(b, -2, y, I('#e8edf1'));          // buttons
  for (let i = 0; i < 7; i++) { const x = -9 + i * 3; line(b, x, -15, x + (i % 2 ? 1 : -1), -12 + (i % 3 === 0 ? 1 : 0), i % 2 ? STRAW[0] : STRAW[1]); }
  // arms hanging down: sleeves, straw at the cuffs, rake-tine hands
  capsule(b, -7, -28, -11, -19, 2.2, 1.8, SHIRT[0]); line(b, -8, -28, -11, -21, SHIRT[1]);
  capsule(b, 7, -28, 10, -20, 2.2, 1.8, SHIRT[2]); line(b, 7, -28, 9, -22, SHIRT[0]);
  for (const [x, y] of [[-13, -18], [-10, -18], [8, -19], [11, -19]]) line(b, x, y, x + (x < 0 ? -1 : 1), y + 2, STRAW[0]);
  rect(b, -14, -17, 6, 1, iMETD); for (let i = 0; i < 3; i++) line(b, -14 + i * 2, -16, -14 + i * 2, -12, iMETL);
  rect(b, 7, -18, 6, 1, iMETD); for (let i = 0; i < 3; i++) line(b, 8 + i * 2, -17, 8 + i * 2, -13, iMET);
  // neck bolt
  rect(b, -2, -32, 4, 2, iMETD); put(b, -2, -32, iMET);
  // the tin-can head, drooping: its front sits two pixels lower than its back
  lit(b, iMETL, iMET, iMETD, m => poly(b, [[-9, -43], [3, -45], [3, -33], [-9, -31]], m), 2, 1);
  line(b, -9, -38, 3, -40, iMETD); line(b, -9, -35, 3, -37, iMETD);                     // the can's ridges
  // lamp eyes: steady yellow, a heavy lid over each (it is dazed)
  for (const [ex, ey] of [[-8, -41], [-3, -42]]) { rect(b, ex, ey, 3, 3, EYE); put(b, ex + 2, ey + 2, EYED); put(b, ex, ey, WHITE); rect(b, ex, ey - 1, 3, 1, iMETDD); }
  rect(b, -7, -36, 5, 1, iMETDD); put(b, -6, -35, iMETDD); put(b, -4, -35, iMETDD);   // the grille mouth
  put(b, 2, -41, iMETL); put(b, 2, -36, iMETL);                                          // rivets
  // the floppy straw hat, tipped forward with the head, its brim above the eyes
  poly(b, [[-16, -43], [-12, -46], [4, -49], [10, -48], [7, -45], [-10, -42]], STRAW[1]);
  poly(b, [[-15, -44], [-11, -46], [4, -49], [8, -48], [4, -47], [-10, -44]], STRAW[0]);
  poly(b, [[-8, -46], [-6, -53], [1, -55], [4, -49]], STRAW[0]);
  line(b, -8, -46, 4, -49, PATCH); line(b, -7, -47, 4, -50, I('#e05a48'));
  line(b, -6, -52, 1, -54, I('#f4dca8')); put(b, -5, -50, STRAW[1]); put(b, -2, -52, STRAW[1]); put(b, 2, -51, STRAW[2]);
  put(b, -16, -43, STRAW[2]); put(b, 10, -48, STRAW[2]); line(b, -14, -43, -11, -44, STRAW[2]);
}));
// where its lamp eyes are (sprite coordinates), for their glow
const SB_EYES = [[-7, -40], [-2, -41]];

// ============================================================================================================= DIGGER
// The DIGGER's mound, stopped (the warning): a hump of wet earth with grass on it; the brass drill nose and the two
// amber eyes under the steel brow just break through the top. Origin = the middle of the mound's foot.
const EARTH = [I('#4a3220'), I('#6b4a2e'), I('#8a6a44'), I('#a8875a')], GRASS = [I('#3f7a2e'), I('#4f8a3a'), I('#7fcf5a')];
const BRASS = [I('#c47f0f'), I('#ffc533'), I('#fff1a6')], AMBER = I('#ffb000');
const mound = memo(() => sprite(40, 24, 20, 18, b => {
  shape(b, -15, -8, 15, 0, (x, y) => ((x) / 14.5) ** 2 + ((y + 0.5) / 7.5) ** 2 <= 1 && y < 0.6, (x, y) => {
    const v = (-y) / 7 + nz(Math.floor(x), Math.floor(y) + 40) * 0.5 - (x > 4 ? 0.25 : 0);
    return v > 1.05 ? EARTH[3] : v > 0.6 ? EARTH[2] : v > 0.25 ? EARTH[1] : EARTH[0];
  });
  for (const [x, y, c] of [[-9, -4, 0], [-4, -6, 2], [6, -5, 1], [10, -3, 3]]) rect(b, x, y, 2, 2, [EARTH[3], EARTH[2], GRASS[1], EARTH[0]][c]);
  // grass torn up on its crest
  for (const [x, h] of [[-11, 3], [-7, 4], [8, 4], [11, 3], [3, 3]]) { line(b, x, -3 - h + 2, x, -2 - (x > 0 ? 3 : 1), GRASS[1]); put(b, x, -3 - h + 2, GRASS[2]); }
  // the steel brow, the eyes, the drill nose (pointing up and forward, left)
  rect(b, -4, -10, 11, 2, iMETD); rect(b, -4, -10, 11, 1, iMETL); put(b, 6, -10, iMET);
  rect(b, -4, -8, 11, 4, iMETDD); rect(b, -3, -7, 3, 2, AMBER); put(b, -3, -7, WHITE); rect(b, 2, -7, 3, 2, AMBER); put(b, 2, -7, WHITE);
  poly(b, [[-5, -6], [-16, -19], [-1, -11]], BRASS[1]);
  line(b, -6, -8, -15, -18, BRASS[2]); for (const k of [0.3, 0.55, 0.8]) line(b, -5 - k * 10 + 2, -7 - k * 12 - 3, -5 - k * 10 - 1, -7 - k * 12 + 1, BRASS[0]);
  put(b, -16, -19, BRASS[2]); put(b, -15, -19, WHITE);
}));

// ============================================================================================ CHERRY TREES (club scene)
// blossom: the orchard's own pinks (sampled from the arena trees), puffy clumps with a rose rim
const BL = ['#b05978', '#dd7f9b', '#f6a4ba', '#ffcdd7', '#fff1ed'].map(I);
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
// one clump of blossom at (cx, cy), radius r, painted over what is there
function clump(b, cx, cy, r, seed) {
  shape(b, cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (x, y) => ((x - cx) / r) ** 2 + ((y - cy) / (r * 0.86)) ** 2 <= 1, (x, y) => {
    const dx = (x - cx) / r, dy = (y - cy) / (r * 0.86), e = dx * dx + dy * dy;
    if (e > 0.78 && dy > -0.2) return BL[0];                              // the rose rim, under and at the sides
    let v = 0.62 - dx * 0.32 - dy * 0.5 - e * 0.18 + (nz(Math.floor(x), Math.floor(y) + seed) - 0.5) * 0.5;
    v = v + (bay(Math.floor(x) & 255, Math.floor(y) & 255) - 0.5) * 0.35;
    if (nz(Math.floor(x) + 3, Math.floor(y) + seed * 3) > 0.93) return BL[4];
    return v > 0.95 ? BL[4] : v > 0.68 ? BL[3] : v > 0.36 ? BL[2] : BL[1];
  });
}
// silver-grey cherry bark with dark lenticel bands
const BARK = ['#2f2c35', '#4a4652', '#6e6a77', '#948f9c', '#bcb7c2'].map(I);
function bark(x, y, w, seed) {                    // the colour of a trunk pixel: x across (0..w), y along
  const k = x / Math.max(1, w), band = (Math.floor(y + nz(Math.floor(y / 3), seed) * 3) % 7 === 0) && k > 0.12 && k < 0.92;
  if (band) return nz(Math.floor(x), Math.floor(y) + seed) > 0.3 ? BARK[1] : BARK[0];
  const v = 0.9 - k * 0.9 + (nz(Math.floor(x) + seed, Math.floor(y)) - 0.5) * 0.35;
  return v > 0.75 ? BARK[4] : v > 0.45 ? BARK[3] : v > 0.18 ? BARK[2] : BARK[1];
}
// the giant old cherry tree, the arena's new landmark: origin = the middle of its foot. Trunk about 30 px wide at the
// root flare (the arena trees' trunks about 20), a crown that runs off the top of the screen, a low branch to the
// right with the rope swing hanging from it (painted per frame: it sways)
const giantTrunk = memo(() => sprite(230, 250, 100, 236, b => {
  // the trunk: a tapering column with a root flare, leaning a little
  const half = y => { const t = -y; return t < 10 ? 15 + (10 - t) * 1.6 : Math.max(9, 15 - (t - 10) * 0.035); };
  const cxAt = y => Math.round(Math.sin(-y * 0.012) * 4);
  shape(b, -40, -170, 40, 1, (x, y) => y <= 0.5 && y > -170 && Math.abs(x - cxAt(y)) <= half(y), (x, y) => bark(x - cxAt(y) + half(y), -y, half(y) * 2, 7));
  // roots spreading into the grass
  for (const [x0, x1, w] of [[-12, -30, 3], [10, 28, 3], [-4, -16, 2], [5, 20, 2]]) capsule(b, x0, -6, x1, 0, w, 1, BARK[2]);
  for (const [x0, x1] of [[-12, -30], [10, 28]]) line(b, x0, -7, x1, -1, BARK[3]);
  // branches: the main forks up into the crown, a long low limb to the right for the swing, a stub to the left
  const limb = (pts, r0, r1, c = BARK[2]) => { for (let i = 0; i + 1 < pts.length; i++) capsule(b, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / (pts.length - 1), r0 + (r1 - r0) * (i + 1) / (pts.length - 1), c); };
  limb([[2, -140], [28, -165], [60, -186]], 7, 3); limb([[-4, -150], [-30, -178], [-56, -196]], 7, 3); limb([[0, -160], [6, -200], [2, -232]], 8, 4);
  limb([[8, -118], [40, -128], [78, -134], [100, -133]], 6, 3);                   // the swing branch
  limb([[-8, -110], [-26, -118], [-38, -116]], 4, 2);
  line(b, 10, -120, 40, -130, BARK[4]); line(b, 40, -130, 78, -136, BARK[3]); line(b, 2, -142, 26, -167, BARK[3]); line(b, -3, -152, -28, -180, BARK[3]);
  for (let i = 0; i < 6; i++) put(b, 30 + i * 12, -131 - (i % 2), BARK[0]);
  // a hollow knot
  oval(b, -3, -62, 3, 5, BARK[0]); oval(b, -3, -61, 2, 3, I('#1a1620'));
}));
// the crown: many small puffy clumps inside a wide dome (the top ones cut off by the top of the screen); the lower
// ones are painted last, in front
const giantCrown = memo(() => sprite(300, 200, 150, 250, b => {
  shape(b, -130, -250, 130, -120, (x, y) => ((x - 4) / 118) ** 2 + ((y + 196) / 62) ** 2 <= 1, (x, y) => nz(Math.floor(x), Math.floor(y) + 9) > 0.55 ? BL[1] : BL[0]);
  const C = [];
  for (let i = 0; i < 90; i++) {
    const u = nz(i, 301), v = nz(i, 302), a = Math.PI * (1.0 + u), k = 0.25 + 0.75 * Math.sqrt(v);
    C.push([Math.cos(a) * 112 * k + 4, -196 + Math.sin(a) * 58 * k + (1 - k) * 30, 12 + nz(i, 303) * 8]);
  }
  for (let i = 0; i < 11; i++) C.push([-104 + i * 21 + Math.round((nz(i, 305) - 0.5) * 8), -142 + Math.abs(i - 5) * 3 + Math.round(nz(i, 306) * 9), 11 + Math.round(nz(i, 307) * 6)]);   // the lower edge
  for (let i = 0; i < 5; i++) C.push([-40 + i * 22, -128 + (i % 2) * 5, 11]);
  C.sort((p, q) => p[1] - q[1]);
  C.forEach(([x, y, r], i) => clump(b, x, y, r, 11 + i * 5));
}));
const giant = { draw(x, y) { blit(giantTrunk(), x, y); blit(giantCrown(), x, y); } };
// the rope swing: two ropes from the low branch, a wooden seat, two ribbons (red and yellow) tied on the ropes
function swing(x, y, t) {
  const a = Math.sin(t * 0.035) * 0.08, L = 58, sx = x + Math.sin(a) * L, sy = y + Math.cos(a) * L;
  for (const o of [-9, 9]) { const x0 = x + o, x1 = sx + o; for (let i = 0; i <= L; i++) { const k = i / L; R2(x0 + (x1 - x0) * k, y + (sy - y) * k, 1, 1, i % 3 ? '#c8a878' : '#9a7a50'); } }
  R2(sx - 13, sy - 1, 27, 4, OUT); R2(sx - 12, sy, 25, 2, '#a8744a'); R2(sx - 12, sy, 25, 1, '#d0a070'); R2(sx - 12, sy + 2, 25, 1, '#6b4426');
  for (const [o, c, d] of [[-9, '#e0302a', 1], [9, '#ffd23f', -1]]) {
    const rx = x + o + (sx - x) * 0.45, ry = y + (sy - y) * 0.45;
    R2(rx - 1, ry, 3, 2, c);
    for (let i = 0; i < 9; i++) R2(rx + d * (1 + Math.round(Math.sin(t * 0.09 + i * 0.7) * 1.5)) + (d > 0 ? 0 : -1), ry + 2 + i, 2, 1, c);
  }
}

// the CLUB: the snapped cherry tree the Mega Bear tore out at x 6136. Origin = the grip (where its paws hold it); it
// is painted pointing RIGHT (+x = towards the crown) and turned when drawn. Grey cherry bark, the snapped end with
// splinters, the root ball with clods at the grip end, the lower crown of blossom at the far end.
const club = memo(() => sprite(220, 110, 50, 55, b => {
  // roots and their clods of earth
  for (const [x1, y1, r] of [[-40, -14, 2.4], [-46, 2, 2.6], [-38, 16, 2.2], [-30, -22, 1.8], [-48, -6, 1.6], [-30, 22, 1.6]]) capsule(b, -14, 0, x1, y1, r + 1.5, 0.8, I('#6a5040'));
  oval(b, -20, 0, 9, 11, EARTH[1]); oval(b, -22, -2, 6, 7, EARTH[2]); for (const [x, y] of [[-26, 4], [-18, -7], [-24, -4], [-16, 6]]) rect(b, x, y, 2, 2, EARTH[3]);
  for (const [x, y] of [[-34, 10], [-42, -10], [-28, 18]]) { oval(b, x, y, 3, 2.5, EARTH[1]); put(b, x - 1, y - 1, EARTH[3]); }
  // the trunk (thick at the roots, thinner towards the crown)
  shape(b, -14, -9, 100, 9, (x, y) => x <= 100 && Math.abs(y) <= 7 - x * 0.03, (x, y) => bark(y + 7 - x * 0.03, x, (7 - x * 0.03) * 2, 3));
  // a branch sticking out (snapped), and the crown at the end
  capsule(b, 40, -2, 58, -16, 3, 1.5, BARK[2]); line(b, 41, -4, 56, -16, BARK[3]); rect(b, 57, -18, 3, 3, I('#e8dcc8'));   // a snapped branch, pale wood
  capsule(b, 70, 2, 86, 14, 2.6, 1.4, BARK[2]);
  const C = [[96, -20, 14], [118, -22, 13], [138, -12, 12], [84, -4, 13], [104, -6, 15], [126, 2, 14], [144, 6, 11], [92, 14, 12], [112, 16, 13], [132, 20, 10], [78, 10, 9], [150, -6, 9]];
  C.forEach(([x, y, r], i) => clump(b, x, y, r, 70 + i * 7));
}));
// the crater it left at x 6136: a pit of dark earth, torn roots sticking out of it, clods round its edge
function crater(x, gy) {
  ctx.fillStyle = 'rgba(30,18,12,0.55)'; ctx.beginPath(); ctx.ellipse(x, gy + 1, 30, 4, 0, 0, Math.PI * 2); ctx.fill();
  R2(x - 24, gy - 1, 48, 4, '#2e1c12'); R2(x - 20, gy, 40, 3, '#1c120c'); R2(x - 26, gy - 2, 52, 1, '#6b4a2e');
  for (let i = 0; i < 9; i++) { const cx = x - 34 + i * 8 + Math.round(nz(i, 90) * 4), h = 2 + Math.round(nz(i, 91) * 4); R2(cx - 1, gy - h - 1, 6, h + 1, OUT); R2(cx, gy - h, 4, h, i % 3 ? '#6b4a2e' : '#8a6a44'); R2(cx, gy - h, 2, 1, '#a8875a'); }
  for (const [dx, h, d] of [[-14, 9, -1], [-4, 13, 1], [8, 10, 1], [16, 7, -1]]) { for (let k = 0; k < h; k++) R2(x + dx + Math.round(d * k * 0.35), gy - k, 2, 1, k % 3 ? '#8a7060' : '#6a5040'); R2(x + dx + Math.round(d * h * 0.35) - 1, gy - h - 1, 3, 2, '#a08878'); }
}

// ============================================================================================ small painted things
const mudRing = (x, y, a) => { ctx.save(); ctx.globalAlpha = a; M8.ring(x, y, 15); ctx.restore(); };
function puddle(x, gy, w) {
  R2(x - w / 2, gy - 1, w, 3, '#4a3220'); R2(x - w / 2 + 2, gy - 1, w - 4, 1, '#6a7a8a'); R2(x - w / 2 + 4, gy, w - 10, 1, '#8aa0b4');
}
const tracer = (x, y, a) => { M8.glow(x, y, 5, '#ffcf3a', 0.5); for (let i = 0; i < 9; i++) R2(x - Math.cos(a) * i, y + Math.sin(a) * i, 2, 2, i < 3 ? '#ffffff' : i < 6 ? '#fff6c0' : '#ffcf3a'); };
function crumbs(x, y, n, seed) {
  for (let i = 0; i < n; i++) { const u = nz(i, seed), v = nz(i, seed + 1), dx = (u - 0.5) * 34, dy = -6 - v * 14 * (1 - Math.abs(u - 0.5)); R2(x + dx - 1, y + dy - 1, 3, 3, OUT); R2(x + dx, y + dy, 2, 2, i % 3 ? '#6b4a2e' : '#8a6a44'); }
}
function sparks4(x, y) { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.4, r = i % 2 ? 4 : 7; R2(x + Math.cos(a) * r, y + Math.sin(a) * r, i % 2 ? 1 : 2, i % 2 ? 1 : 2, i % 2 ? '#ffffff' : '#ffe066'); } }
// a cue over a hero: word + arrows pointing left and right (step out)
function stepCue(p, s) {
  const x = Math.round(p.x), top = Math.round(p.y) - 34;
  text(s, x, top - 18, '#ffe066', 1, 'center');
  for (const d of [-1, 1]) for (const [o, c] of [[1, '#1a1020'], [0, '#ffe066']]) {
    const ax = x + d * 9;
    for (let j = 0; j < 4; j++) R2(ax + d * (3 - j) + o, top - 8 - j + o, 1, j * 2 + 1, c);
    R2(ax + (d > 0 ? -4 : 1) + o, top - 7 + o, 3, 3, c);
  }
}
// the slam shadow: a dark pool on the grass, its edge a dashed line (red and yellow, slowly blinking)
function slamShadow(x, gy, w) {
  const hw = w / 2;
  for (let j = -3; j <= 3; j++) { const k = Math.sqrt(1 - (j / 3.6) ** 2); ctx.fillStyle = 'rgba(26,12,20,' + (0.62 - Math.abs(j) * 0.06).toFixed(2) + ')'; ctx.fillRect(Math.round(x - hw * k), gy + j, Math.round(hw * k * 2), 1); }
  const n = 26, on = Math.floor(G.t / 10) % 2 === 0;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, px = Math.round(x + Math.cos(a) * hw), py = Math.round(gy + Math.sin(a) * 4);
    R2(px - 1, py - 1, 4, 3, '#1a1020'); R2(px, py, 2, 1, (i % 2 === 0) === on ? '#ff3b30' : '#ffe066');
  }
}
// a robot bear's paw closed round the trunk: brown armour, three steel claws over the bark (the club is drawn over
// the real paw, so the grip is painted again on top)
function grip(x, y, a) {
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(a + Math.PI / 2);
  R2(-6, -2, 13, 12, OUT); R2(-5, -1, 11, 10, '#8a4a2a'); R2(-5, -1, 11, 2, '#b06c3b'); R2(-5, 7, 11, 2, '#5f2f1c');
  for (let i = 0; i < 3; i++) { R2(-5 + i * 4 - 1, -8, 4, 8, OUT); R2(-5 + i * 4, -7, 2, 6, '#c3cdd8'); R2(-4 + i * 4, -7, 1, 6, '#8a97a8'); }
  ctx.restore();
}
function heartCherry(x, gy) {
  // two heart-shaped cherries on a stem, a leaf, a glint: the heart the last slam shook out of the club
  R2(x + 2, gy - 17, 1, 6, '#3f6a2a'); R2(x + 3, gy - 18, 5, 1, '#3f6a2a'); R2(x + 8, gy - 17, 1, 7, '#3f6a2a');
  R2(x + 4, gy - 21, 5, 3, '#4f8a3a'); R2(x + 5, gy - 21, 3, 1, '#7fcf5a');
  drawHeart(x - 2, gy - 11, 1, true); drawHeart(x + 6, gy - 10, 1, true);
  R2(x + 13, gy - 16, 1, 3, '#ffffff'); R2(x + 12, gy - 15, 3, 1, '#ffffff');
}

// ======================================================================================================= the fixtures
ENEMY_TYPES.m2xmock = { hp: 999, contact: () => 'none', update() {}, draw(e) { e.paint(e); }, box: e => ({ x: e.x - 1, y: e.y - 1, w: 2, h: 2 }) };
const mock = (x, y, paint) => { const e = makeEnemy({ t: 'm2xmock', x, y }); e.x = x; e.y = y; e.active = true; e.paint = paint; return e; };
const tipAt = (sx, s, c = '#ffe066') => G.texts.push({ x: G.cam.x + sx, y: 84, s, t: 99, c });
const actLamps = n => { text('ACT ' + n + ' OF 3', 141, 55, '#ffe066'); for (let i = 0; i < 3; i++) { R2(212 + i * 10, 55, 7, 7, '#1a1020'); R2(213 + i * 10, 56, 5, 5, i < n ? '#ffe066' : '#3a3f5c'); } };
// skip the real scenery sprites a scene replaces: a drawImage of an image w x h whose destination x is in [x0, x1]
// (world space, inside drawBehind)
function hideIn(fn, rules) {
  const d0 = ctx.drawImage;
  ctx.drawImage = function (img, ...a) {
    const dx = a.length >= 8 ? a[4] : a[0];
    for (const r of rules) if (img.width === r.w && img.height === r.h && dx >= r.x0 && dx <= r.x1) return;
    return d0.call(this, img, ...a);
  };
  try { fn(); } finally { ctx.drawImage = d0; }
}

const SCENES = {};
// ---- AREA 3, THE FARM IN THE HEAVY RAIN: Ines drives the battle tractor; a DIGGER's mound has stopped in front of it
// and its ring blinks (drive off it); a SCAREBOT is STUCK in the mud on its second ring and the nose gun, swung up,
// hits it for double ----
let ride = null, eagle = null;
SCENES.farm = {
  hero: { x: 3710 }, keep: () => false, drop: [3720], score: 31250,
  behind: { hide: [{ w: 34, h: 52, x0: 3590, x1: 3640 }] },             // the painted scarecrow at 3618 came alive
  ground(cx) {
    // its empty post among the corn: the crossbar, a rag of straw on it
    const x = 3618, g = Math.round(groundAt(x));
    R2(x - 2, g - 34, 5, 36, OUT); R2(x - 1, g - 33, 3, 35, '#8a6038'); R2(x - 1, g - 33, 1, 35, '#b0814f');
    R2(x - 15, g - 32, 31, 4, OUT); R2(x - 14, g - 31, 29, 2, '#664527'); R2(x - 14, g - 31, 29, 1, '#8a6038');
    R2(x - 3, g - 35, 7, 2, '#2a3038'); R2(x - 2, g - 35, 5, 1, '#56606e');                               // a snapped bolt
    for (const [dx, h] of [[-12, 6], [-10, 4], [11, 5], [13, 7]]) { R2(x + dx, g - 28, 1, h, '#e8c48c'); R2(x + dx + 1, g - 28, 1, h - 2, '#bf8f58'); }
    // the ruts where it pulled its spring foot out of the mud, rain filling them
    puddle(x + 4, g, 14);
    // the landing marks of its two hops: a splash of mud at the first, then the stuck one (painted with the robot)
    puddle(3892, Math.round(groundAt(3892)), 16);
  },
  stage() {
    const p = G.p, out = [];
    // the ride: the battle tractor at full speed of its story, nose gun swung up 15 degrees (gi 2) at the SCAREBOT
    if (!p.ride) {
      const o = { k: 'tractor', x: p.x, facing: 1 };
      PROP_TYPES.tractor.make(o);
      ride = o.r; boardRide(p, ride);
    }
    if (ride) { ride.board = 0; ride.vx = 0; ride.hello = true; ride.ga = Math.PI / 12; ride.armour = 4; ride.muzzle = 0; }
    G.props = G.props.filter(o => o.k !== 'tractor');
    // an eagle circling small in the top right (a real one, pinned)
    if (!eagle) eagle = makeEnemy({ t: 'eagle', x: G.cam.x + 410, y: 70, alt: 70 });
    Object.assign(eagle, { x: G.cam.x + 412, y: 68, state: 'glide', st: 10, vx: -0.9, vy: 0, facing: -1, active: true, hitT: 0, cry: 0, glide: true });
    out.push(eagle);
    const gy = x => Math.round(groundAt(x));
    // the DIGGER: its mound has stopped in front of the tractor's nose; the ring is fixed, a red ! over it
    const dx = 3762;
    out.push(mock(dx, gy(dx), e => {
      M8.ring(e.x, e.y, 18);
      blit(mound(), e.x, e.y + 1);
      M8.glow(e.x - 1, e.y - 6, 6, '#ffb000', 0.5);
      crumbs(e.x - 4, e.y - 6, 7, 31);
      bang(e.x, e.y - 30);
    }));
    // the SCAREBOT, stuck on its second ring (fading now), hit for double while it is stuck
    const sx = 3838;
    out.push(mock(sx, gy(sx), e => {
      mudRing(e.x, e.y, 0.45);
      puddle(e.x, e.y, 18);
      blit(scarebot(), e.x, e.y + 2);
      for (const [ex, ey] of SB_EYES) M8.glow(e.x + ex, e.y + 2 + ey, 5, '#ffe066', 0.55);
      for (let i = 0; i < 3; i++) { const k = ((G.t + i * 13) % 26) / 26; R2(e.x + [-15, -11, 8][i], e.y - 45 + k * 9 + i, 1, 2, '#bfe6ff'); }   // drips off the brim
      for (const [ox, oy] of [[-7, -2], [6, -3], [-3, -5], [3, -6]]) R2(e.x + ox, e.y + oy, 2, 2, '#4a3220');                       // mud on its foot
      text('STUCK!', e.x - 2, e.y - 68, '#ffe066', 1, 'center');
      // the nose gun's bullets: two in flight, one clanking on the can
      sparks4(e.x + 2, e.y - 40); text('x2', e.x + 14, e.y - 54, '#86f3ff', 1, 'center');
    }));
    tipAt(240, 'IT IS STUCK IN THE MUD: SHOOT IT NOW!');
    return out;
  },
  front(cx) {
    // the nose gun's bullets, on their way up to the can (painted over the scenery and the cage)
    const p = G.p, a = Math.PI / 12, mx = p.x - cx + 41, my = p.y - 17;
    for (const d of [30, 62]) tracer(mx + Math.cos(a) * d, my - Math.sin(a) * d, a);
  }
};

// ---- THE ARENA, ACT 3: the MEGA BEAR has torn the cherry tree at x 6136 out by its roots and heaves it over its head
// like a club; its shadow lies fixed round Ines (step out!). The giant old cherry tree with the rope swing is the
// arena's new landmark; a heart cherry from the last slam lies in the grass under it ----
SCENES.club = {
  hero: { sx: 190, weapon: 'hmg', ammo: 140 }, keep: e => e.type === 'megabear', score: 52400,
  when: () => !!G.enemies.find(e => e.type === 'megabear'),
  behind: { hide: [{ w: 104, h: 72, x0: 5700, x1: 5790 }, { w: 56, h: 70, x0: 5740, x1: 5790 }, { w: 104, h: 72, x0: 6050, x1: 6130 }, { w: 56, h: 70, x0: 6090, x1: 6140 }] },
  behindAfter() {
    const x = 5786, g = Math.round(groundAt(x));
    giant.draw(x, g + 2);
    swing(x + 80, g - 134 + 2, G.t);
  },
  ground() { crater(6172, Math.round(groundAt(6172))); },
  over: () => actLamps(3),
  stage() {
    const p = G.p, out = [], cam = G.cam.x;
    const B = G.enemies.find(e => e.type === 'megabear');
    if (!B) return out;
    Object.assign(B, { x: 6116, active: true, dead: false, dying: false, inv: false, hitT: 0, state: 'pound', st: 44, ph2: true, roarT: 0, rings: [], rocks: [], beam: null, walk: 0, gait: 0, mv: 0, P: null, t: 1006 });
    B.y = groundAt(B.x); B.hp = Math.round(B.max * 0.3); B.lastHp = B.hp;
    G.treeShake = 0;
    const gy = Math.round(groundAt(p.x));
    // the club, over its head (painted after the bear: in its paws)
    out.push(mock(B.x, B.y, e => {
      const gx = e.x - 70, gy = e.y - 80, a = -0.55;
      ctx.save(); ctx.translate(gx, gy); ctx.rotate(a); blit(club(), 0, 0); ctx.restore();
      const at = d => [gx + Math.cos(a) * d, gy + Math.sin(a) * d];
      grip(...at(30), a);                                // its far paw on the trunk (the near paw holds the roots)
      const c = at(118); text('CREAK!', c[0] + 4, c[1] - 44, '#ffffff', 1, 'center');
      // clods of earth dropping off the roots, petals shaken out of the crown
      for (let i = 0; i < 5; i++) { const k = ((G.t * 0.7 + i * 17) % 40) / 40, r = at(-22); R2(r[0] - 6 + i * 3, r[1] + 6 + k * k * 60, 2, 2, i % 2 ? '#6b4a2e' : '#8a6a44'); }
      for (let i = 0; i < 9; i++) { const c = at(112), k = ((G.t * 0.5 + i * 23) % 60) / 60; R2(c[0] - 30 + nz(i, 77) * 60 + Math.sin(G.t * 0.05 + i) * 4, c[1] - 10 + k * 70, 2, 1, i % 3 ? '#ffcdd7' : '#f6a4ba'); }
    }));
    // the shadow where the club will land, fixed now, round the hero
    out.push(mock(p.x, gy, e => { slamShadow(e.x, e.y, 64); }));
    // the heart cherry the last slam shook loose, in the grass under the giant tree
    out.push(mock(cam + 92, Math.round(groundAt(cam + 92)), e => heartCherry(e.x, e.y + 1)));
    return out;
  },
  front() {
    const p = G.p;
    stepCue({ x: p.x - G.cam.x, y: p.y }, 'STEP OUT!');
    bang(p.x - G.cam.x, p.y - 66);
  }
};

M2X.S = { scarebot, mound, giantTrunk, giantCrown, club };
M2X.SCENES = SCENES;
// A scene: { keep(e): which real robots stay, hero: fields pinned on G.p (x world, sx screen), stage(): the mock
// robots, behind.hide: real scenery sprites to leave out, behindAfter(cx)/ground(cx): painted in world space after the
// level's own, front(cx): screen space after the level's front layer, over(cx): under the HUD }
M2X.scene = name => {
  const sc = SCENES[name], L = LEVELS[1], u0 = update;
  if (!sc) throw new Error('no scene ' + name);
  update = function () {
    const r = u0();
    const p = G.p, h = sc.hero || {};
    G.enemies = G.enemies.filter(e => e.type !== 'm2xmock' && e !== eagle && (!sc.keep || sc.keep(e)));
    G.eb = []; G.pb = []; G.texts = []; G.banner = null; G.shake = 0;
    if (!sc.when || sc.when()) {
      if (h.sx != null) p.x = G.cam.x + h.sx; else if (h.x != null) p.x = h.x;
      p.y = groundAt(p.x) - (h.up || 0);
      p.vx = 0; p.vy = 0; p.kb = 0; p.inv = 0; p.facing = 1; p.aim = 'fwd'; p.onGround = true; p.crouch = false; p.muzzle = 0; p.knife = 0;
    }
    if (h.weapon) { p.weapon = h.weapon; p.ammo = h.ammo || 0; }
    if (sc.score != null) G.score = sc.score;
    if (sc.drop) G.props = G.props.filter(o => !sc.drop.includes(o.x));
    for (const e of sc.stage() || []) G.enemies.push(e);
    return r;
  };
  const b0 = L.drawBehind, g0 = L.drawGround, f0 = L.drawFront, o0 = L.drawOverlay;
  L.drawBehind = function (cx) {
    if (sc.behind) hideIn(() => b0.call(L, cx), sc.behind.hide); else b0.call(L, cx);
    if (sc.behindAfter) sc.behindAfter(cx);
  };
  if (sc.ground) L.drawGround = function (cx) { g0.call(L, cx); sc.ground(cx); };
  if (sc.front) L.drawFront = function (cx) { f0.call(L, cx); sc.front(cx); };
  if (sc.over) L.drawOverlay = function (cx) { o0.call(L, cx); sc.over(cx); };
};
}
