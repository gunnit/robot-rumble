'use strict';
// =====================================================================================================================
// LINK SCENE 10 > 11: LOST ISLAND CALLING (proposal pictures, not game content). Three shots, 9 s:
//   1 (120) the room of the Chapter 2 tale in spring: blossom in the window, the photo and a saved present on the sill,
//           the old radio of the prologue crackles, both heroes turn to it. Gold band CHAPTER 3: THE LOST ISLAND.
//   2 (180) Mission 11's real Turtle Beach at night: one bolt on the lab's mast, its windows light one by one, its round
//           eye turns green; two Clawbots climb out of the surf, a baby turtle sits in a cage (HELP!). From frame 112 the
//           held picture: MISSION 11 / PREHISTORIC SEAS, the SEA GUIDE strip and the gold order.
//   3 (240) the NEW OPENING of Mission 11: Mission 1's yellow plane (the real one, from LEVELS[0].intro) crosses the
//           beach, the hero jumps, the chute opens, a puff of sand beside the big shell; PADDLES lifts her neck out of
//           the surf and blinks; the hero's bubble.
// Reuses: M11.spr (clawbot, cage, baby, paddles), L11.drawPaddles' look, Mission 1's opening (plane, chute, fallen
// canopy) driven through LEVELS[0].intro.start / update because drawPlane, chute and puff are private to it, the
// radio of campaign.js artHome and the room of artWinter (both private there: repainted here, same numbers).
// =====================================================================================================================
{
const GOLD = '#ffe066', blit = (s, x, y) => M8.px.blit(s, x, y), blitF = (s, x, y, f) => M8.px.blitF(s, x, y, f);
const S11 = () => M11.spr;
let held = false, shotNow = 0;

// ------------------------------------------------------------------------------------------------ shot 1: the room
function radio(x, y, t, sc) {           // artHome's radio (18 x 14, antenna), feet at (x, y), scale sc
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(sc, sc);
  const rx = -9, ry = -14, on = Math.floor(t / 30) % 2 === 0;
  RO(rx, ry, 18, 14, '#56606e'); R(rx + 2, ry + 3, 8, 8, '#2a2e3a');
  for (let j = 0; j < 3; j++) R(rx + 3, ry + 4 + j * 2, 6, 1, '#3e4452');               // the speaker's grille
  R(rx + 12, ry + 4, 4, 2, on ? '#ffe9a0' : '#a07a2a'); R(rx + 12, ry + 8, 4, 2, '#d23a2a');
  R(rx + 14, ry - 10, 1, 10, '#c3cdd8'); R(rx + 13, ry - 11, 3, 1, '#c3cdd8');
  ctx.restore();
  return on;
}
function crackle(x, y, t, sc) {         // gold crackle marks either side of the radio while its lamp is on: ( ( (  ) ) )
  const u = t % 30, cy = Math.round(y - 8 * sc);
  for (let j = 0; j < 3; j++) {
    if (u < j * 5) continue;
    const d = Math.round(10 * sc + j * 7), h = 4 + j * 3;
    for (const s of [-1, 1]) {
      const x0 = Math.round(x + s * d);
      R(x0, cy - h, 2, 2 * h, GOLD);
      R(x0 - s * 2, cy - h - 2, 2, 2, GOLD); R(x0 - s * 2, cy + h, 2, 2, GOLD);
    }
  }
}
function present(x, y) {                // a saved present from the Toy Works, bottom centre at (x, y)
  RO(x - 9, y - 13, 18, 13, '#c8342c'); R(x - 9, y - 13, 18, 2, '#e85a48'); R(x + 5, y - 11, 4, 11, '#9a2420');
  R(x - 1, y - 13, 3, 13, GOLD); R(x - 9, y - 8, 18, 2, GOLD);
  R(x - 6, y - 17, 5, 4, GOLD); R(x + 2, y - 17, 5, 4, GOLD); R(x - 5, y - 16, 3, 2, '#c89a20'); R(x + 3, y - 16, 3, 2, '#c89a20'); R(x - 1, y - 16, 3, 3, '#fff3a0');
}
function photo(x, y) {                  // the derby finish photo in its frame, bottom centre at (x, y)
  RO(x - 12, y - 20, 24, 20, '#a9743f'); R(x - 10, y - 18, 20, 15, '#9ad0f0'); R(x - 10, y - 9, 20, 6, '#6ab04c');
  R(x - 10, y - 10, 20, 1, '#ffffff');                                   // the finish line
  RO(x - 5, y - 13, 7, 6, '#fff2c8'); R(x - 4, y - 12, 2, 2, '#ffffff'); R(x - 4, y - 7, 2, 2, '#2a2a3a'); R(x + 1, y - 7, 2, 2, '#2a2a3a');   // the egg cart
  R(x + 4, y - 14, 2, 5, '#e86a2a'); R(x + 4, y - 15, 2, 1, '#2a1a10');  // a little rider
  R(x - 2, y, 4, 2, '#7a5236');
}
function room(t) {
  // the room of artWinter in spring: a warm afternoon wall, the window open on green hills and a blossom tree
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4a3a58'); g.addColorStop(1, '#2a2036');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let y = 30; y < GROUND; y += 24) R(0, y, W, 1, 'rgba(255,255,255,0.05)');
  const wx = 150, wy = 92, ww = 180, wh = 92;
  RO(wx - 6, wy - 6, ww + 12, wh + 12, '#6a4a32');
  ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
  const s = ctx.createLinearGradient(0, wy, 0, wy + wh); s.addColorStop(0, '#6ab0e8'); s.addColorStop(1, '#cde8f2');
  ctx.fillStyle = s; ctx.fillRect(wx, wy, ww, wh);
  ctx.fillStyle = '#fff6c8'; circ(wx + 36, wy + 22, 9);
  for (let k = 0; k < 2; k++) {                                          // two clouds drift by
    const cx = wx + ((k * 97 + t * 0.25) % (ww + 60)) - 30, cy = wy + 14 + k * 12;
    ctx.fillStyle = '#ffffff'; circ(cx, cy, 6); circ(cx + 7, cy - 2, 7); circ(cx + 14, cy, 5); R(Math.round(cx) - 4, Math.round(cy), 22, 4, '#ffffff');
  }
  ctx.fillStyle = '#7ab86a'; ctx.beginPath(); ctx.moveTo(wx, wy + wh);
  for (let x = 0; x <= ww; x += 10) ctx.lineTo(wx + x, wy + 58 + Math.sin(x * 0.035 + 1) * 8);
  ctx.lineTo(wx + ww, wy + wh); ctx.fill();
  ctx.fillStyle = '#5a9a50'; ctx.beginPath(); ctx.moveTo(wx, wy + wh);
  for (let x = 0; x <= ww; x += 10) ctx.lineTo(wx + x, wy + 70 + Math.sin(x * 0.05) * 7);
  ctx.lineTo(wx + ww, wy + wh); ctx.fill();
  for (let k = 0; k < 4; k++) {                                          // the houses of the winter picture, no snow
    const hx = wx + 22 + k * 44, hy = wy + 62 - (k % 2) * 4;
    R(hx, hy, 12, 9, '#e8d8b8'); R(hx - 1, hy - 3, 14, 3, '#b8463a'); R(hx + 4, hy + 3, 3, 3, '#5a7a9a');
  }
  // the blossom tree in the corner: a branch and pink flowers, petals drifting down
  const branch = i => [wx + ww + 2 - i * 2, wy + 2 + Math.round(i * 0.5 + Math.sin(i * 0.25) * 3)];
  for (let i = 0; i < 44; i++) { const [x, y] = branch(i); R(x, y, 3, i < 20 ? 4 : 3, '#5a3a2a'); }
  for (let i = 0; i < 12; i++) { const [x, y] = branch(8 + i * 3); R(x - 2, y - 4 - (i % 3) * 2, 2, 5, '#5a3a2a'); }   // twigs
  for (let i = 0; i < 70; i++) {                                         // blossom in clusters along the branch
    const [x, y] = branch(Math.floor(hsh(i + 300) * 44)), bx = x - 6 + hsh(i + 320) * 12, by = y - 9 + hsh(i + 330) * 16;
    R(Math.round(bx), Math.round(by), 3, 3, i % 3 ? '#f4a8c8' : '#ffd8e8'); if (i % 4 === 0) R(Math.round(bx) + 1, Math.round(by) + 1, 1, 1, '#ffffff');
  }
  for (let i = 0; i < 10; i++) {
    const sp = 0.25 + hsh(i + 360) * 0.2, x = wx + ww - 20 - hsh(i + 370) * 120 - t * 0.3 + Math.sin((t + i * 20) * 0.06) * 4;
    const y = wy + 30 + (hsh(i + 380) * 60 + t * sp) % (wh - 30);
    R(Math.round(x), Math.round(y), 2, 1, '#f4a8c8');
  }
  ctx.restore();
  R(wx + ww / 2 - 1, wy, 3, wh, '#6a4a32'); R(wx, wy + wh / 2 - 1, ww, 3, '#6a4a32');
  // the daylight from the window on the wall and floor
  ctx.fillStyle = 'rgba(255,236,200,0.06)'; ctx.beginPath(); ctx.moveTo(wx, wy + wh + 13); ctx.lineTo(wx + ww, wy + wh + 13); ctx.lineTo(wx + ww + 60, GROUND + 14); ctx.lineTo(wx - 20, GROUND + 14); ctx.fill();
  const sy = wy + wh + 6;
  RO(wx - 14, sy, ww + 28, 7, '#7a5236'); R(wx - 14, sy, ww + 28, 1, '#a9743f');   // the sill
  photo(wx + 22, sy); present(wx + 56, sy);
  const rx = wx + ww / 2 + 30;
  if (radio(rx, sy, t, 2) && t > 16) crackle(rx, sy, t, 2);
  R(0, GROUND, W, H - GROUND, '#3a2a20'); R(0, GROUND, W, 2, '#5a4030');
  // both heroes look out of the window, then turn to the radio when it crackles
  const turn = t >= 34;
  for (let k = 0; k < 2; k++) {
    const x = k ? W / 2 + 124 : W / 2 - 124, face = turn ? (k ? -1 : 1) : (k ? 1 : -1);
    CUT.hero(k, x, GROUND, { pose: 'idle', facing: face, scale: 3, t: G.t + k * 16 });
  }
  // the chapter's gold band over the whole first shot (2 s)
  const a = Math.min(1, t / 10, (120 - t) / 10);
  if (a > 0) {
    ctx.save(); ctx.globalAlpha = a;
    R(0, 30, W, 30, 'rgba(8,10,20,0.78)'); R(0, 30, W, 1, GOLD); R(0, 59, W, 1, GOLD);
    text('CHAPTER 3: THE LOST ISLAND', W / 2, 38, GOLD, 2, 'center');
    ctx.restore();
  }
}

// ------------------------------------------------------------------------------------------- shot 2: the lab wakes
const CX2 = 0, DY2 = -14;               // the camera and a lift of the picture so the guide strip leaves the sand free
const labX = cx => { const no = cx * 0.22, lx = ((330 - no) % (W * 2) + W * 2) % (W * 2); return lx > W + 80 ? lx - W * 2 : lx; };
const BOLT = 30, WIN0 = 44, EYE = 96, HOLD = 112;
function bolt(x0, y1) {                  // one jagged 2 px bolt from the cloud at the top of the sky down to (x0, y1)
  const pts = [[x0 - 26, 20], [x0 - 14, 27], [x0 - 20, 33], [x0 - 6, y1 - 10], [x0 - 9, y1 - 6], [x0, y1]];
  for (let k = 0; k + 1 < pts.length; k++) {
    const [ax, ay] = pts[k], [bx, by] = pts[k + 1], n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) R(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), 2, 2, '#f4f8ff');
  }
}
// a Clawbot climbing out of the surf: it comes up in the shallow water behind the sand's edge (wl), then walks down
// onto the beach; rise 0..1 = how far out of the water
function crab(x, gy, t, k, rise, walk) {
  const step = Math.floor(t / 8) % 2, warn = k === 0 && t > 104, wl = gy - 5;
  const fy = rise < 1 ? wl + Math.round((1 - rise) * 14) : wl + Math.round(walk * 5);
  ctx.save(); if (rise < 1) { ctx.beginPath(); ctx.rect(0, 0, W, wl); ctx.clip(); }
  M11.put(S11().clawbot(warn, false, walk >= 1 ? 0 : step), Math.round(x), fy + 1, 1);
  ctx.restore();
  if (walk < 0.6) for (let j = 0; j < 3; j++) {                          // the surf breaking round it
    const w = 6 + ((t + j * 5) % 12);
    R(Math.round(x - w / 2 + (j - 1) * 9), wl - (j % 2), w, 1, 'rgba(240,252,255,0.9)');
  }
  if (rise > 0.2 && rise < 1) for (let j = 0; j < 4; j++) R(Math.round(x - 9 + j * 6), wl - 4 - ((t * 2 + j * 5) % 8), 1, 2, '#bff0ff');   // drips
}
function lab(t) {
  ctx.save(); ctx.translate(0, DY2);
  CUT.world({ cx: CX2, pows: false });
  const lx = Math.round(labX(CX2)), base = 158;
  // the lab asleep: windows and eye dark (the real lab has them lit; they come on one by one below)
  for (let i = 0; i < 6; i++) R(lx - 34 + i * 12, base - 46, 6, 4, '#2a2e3e');
  ctx.fillStyle = '#1c3440'; circ(lx, base - 61, 5);
  // the beach: the cage with the baby turtle, the two Clawbots out of the surf
  const gx = 300, gy = groundAt(gx + CX2);
  blit(S11().cage(false), gx, gy - 4); blit(S11().baby(0, Math.floor(t / 20) % 2), gx - 2, gy - 6);
  for (let k = 0; k < 2; k++) {
    const t0 = 4 + k * 22, rise = CUT.ease(t, t0, t0 + 30), walk = CUT.ease(t, t0 + 30, t0 + 90);
    const x = (k ? 50 : 146) + walk * (k ? 64 : 100);
    crab(x, groundAt(x + CX2), t, k, rise, walk);
  }
  ctx.restore();
  // night, a little lifted while the bolt stands (15 % at most, 6 frames, once)
  const lit = t >= BOLT && t < BOLT + 6;
  CUT.night(lit ? 0.44 : 0.56);
  if (lit) { ctx.fillStyle = 'rgba(220,232,255,0.04)'; ctx.fillRect(0, 0, W, 150 + DY2); bolt(lx + 19, base - 98 + DY2); }
  const Y = DY2;
  if (t >= BOLT && t < BOLT + 40) {                                      // sparks run down the mast
    const u = t - BOLT;
    for (let j = 0; j < 3; j++) { const y = base - 96 + ((u * 2 + j * 9) % 26); R(lx + 18 + (j % 2) * 2, y + Y, 1, 1, '#bff4ff'); }
    M8.glow(lx + 19, base - 98 + Y, 10, '#9adfff', 0.5 * (1 - u / 40));
  }
  for (let i = 0; i < 6; i++) {                                          // the windows light one by one
    if (t < WIN0 + i * 8) continue;
    const wx = lx - 34 + i * 12, wy = base - 46 + Y, a = Math.min(1, (t - WIN0 - i * 8) / 6);
    ctx.save(); ctx.globalAlpha = a; R(wx, wy, 6, 4, '#ffd060'); R(wx, wy, 6, 1, '#fff2b0'); M8.glow(wx + 3, wy + 2, 9, '#ffc040', 0.35); ctx.restore();
  }
  if (t >= EYE) {                                                       // the round eye turns green and glows slowly
    const a = Math.min(1, (t - EYE) / 10), p = 0.75 + 0.25 * Math.sin((t - EYE) / 12);
    ctx.save(); ctx.globalAlpha = a;
    M8.glow(lx, base - 61 + Y, 16, '#6dff7a', 0.4 * p);
    ctx.fillStyle = '#2e9a3e'; circ(lx, base - 61 + Y, 5); ctx.fillStyle = '#6dff7a'; circ(lx, base - 61 + Y, 3.5);
    R(lx - 1, base - 63 + Y, 2, 2, '#e8ffe8');
    ctx.restore();
  }
  // the robots' eyes and the baby's call stay readable in the dark
  if (t > 16) M8.bubble(gx, gy + Y - 34, 'HELP!');
  // the held picture: the briefing over the lit lab (mission, name, the SEA GUIDE strip; the gold order in the caption)
  held = t >= HOLD;
  if (held) {
    const a = Math.min(1, (t - HOLD) / 10);
    ctx.save(); ctx.globalAlpha = a;
    RO(12, 26, 214, 42, 'rgba(8,10,24,0.78)'); R(12, 26, 214, 1, '#3a4270'); R(12, 67, 214, 1, '#3a4270');
    text('MISSION 11', 20, 31, GOLD, 1, 'left');
    text('PREHISTORIC SEAS', 20, 45, '#ffffff', 2, 'left');
    R(0, 222, W, 18, 'rgba(8,10,24,0.86)'); R(0, 222, W, 1, '#3a4270');
    text('SEA GUIDE', 6, 227, '#8a93b0', 1, 'left', null); R(62, 225, 1, 12, '#3a4270');
    text('PADDLES: DOWN DIVES UNDER', 68, 227, '#e8ecff', 1, 'left');
    text('A RING SHOWS WHERE IT LANDS', 224, 227, '#8be0a8', 1, 'left');
    if (t >= HOLD + 30 && Math.floor(t / 25) % 2 === 0) text('ENTER: GO!', W - 8, 227, GOLD, 1, 'right', null);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------------------- shot 3: the new opening
// Mission 1's opening drives the plane, the jump and the chute (its IT timeline: jump 60, open 84, land 215); its
// clock runs 1 : 1 until the chute opens, then 1.6 times faster under the canopy, so the hero lands at frame 168.
const CX3 = 0, LX = 150, IT_JUMP = 60, IT_LAND = 215, IT_GO = 272;
const itAt = t => t <= 90 ? t : Math.min(IT_GO - 2, 90 + Math.floor((t - 90) * 1.6));
const T_LAND = 90 + Math.ceil((IT_LAND - 90) / 1.6), T_NECK = 130, T_SAY = 176;
let drop = null;                         // { n: intro frames run }
function dropTo(n) {
  if (!drop || n < drop.n) {
    const p = G.p; p.x = LX; p.y = groundAt(LX); p.vx = 0; p.vy = 0; p.facing = 1;
    G.props = G.props.filter(o => o.k !== 'l1drop');
    LEVELS[0].intro.start(); drop = { n: 0 };
  }
  while (drop.n < n) { LEVELS[0].intro.update(); drop.n++; }
  G.big = null; G.banner = null; G.texts = [];
}
function dust(x, y, age) {               // the opening's puff (its numbers), aged without the engine's particles
  for (let i = 0; i < 9; i++) {
    const r = n => hsh(i * 13 + n + 400);
    let px = x + r(1) * 8 - 4, py = y - r(2) * 3, vx = (i % 2 ? 1 : -1) * (0.25 + r(3) * 0.8), vy = -0.1 - r(4) * 0.45, life = 16 + r(5) * 10, size = 2 + r(6) * 2;
    for (let a = 0; a < age; a++) { px += vx; py += vy; vx *= 0.96; size += 0.03; life--; }
    if (life <= 0) continue;
    const k = life / 26;
    ctx.fillStyle = 'rgba(214,196,160,' + (k * 0.8).toFixed(2) + ')'; circ(Math.round(px), Math.round(py), size * (1.4 - k * 0.6));
  }
}
function paddles(x, wl, t) {             // PADDLES lifts her neck out of the surf, facing the beach, and blinks
  const rise = CUT.ease(t, T_NECK, T_NECK + 44), y = wl + Math.round((1 - rise) * 74 + Math.sin(t / 16) * 1.2 * rise);
  if (rise <= 0) return;
  const s = S11().paddles(Math.floor(t / 30) % 2);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, wl); ctx.clip();
  blitF(s, x, y, -1);
  const blink = t > T_NECK + 50 && (t - T_NECK - 50) % 70 < 6;            // her eye shuts for 6 frames now and then
  if (blink) { R(x - 59, y - 60, 4, 4, '#46a07c'); R(x - 59, y - 58, 4, 1, '#1a5a54'); }
  ctx.restore();
  // the water running off her neck and the ring of foam where she comes up
  const nx = x - 22, w = 10 + Math.round(rise * 14);
  ctx.fillStyle = 'rgba(232,250,248,0.85)';
  ctx.fillRect(nx - w, wl - 1, w * 2, 1); ctx.fillRect(nx - w + 4, wl, w * 2 - 8, 1);
  for (let j = 0; j < 4; j++) { const u = (t * 0.5 + j * 9) % 30; ctx.fillRect(Math.round(nx - w - 4 - u), wl - 1, 4, 1); ctx.fillRect(Math.round(nx + w + u), wl - 1, 4, 1); }
  if (rise < 1) for (let j = 0; j < 5; j++) { const u = (t * 1.3 + j * 7) % 18; R(Math.round(x - 52 + j * 4), Math.round(y - 52 + u * 1.5), 1, 2, '#bff0ff'); }
}
function opening(t) {
  dropTo(itAt(t));
  G.cam.x = CX3;
  const it = itAt(t);
  // the real beach (its own dawn-to-dusk sky), the opening's plane and chute painted by the l1drop prop
  G.intro = true;
  try { CUT.world({ cx: CX3, pows: false }); } finally { G.intro = false; }
  const wl = groundAt(380) - 9;          // the surf line a little out from the sand
  paddles(334 - CX3, wl, t);
  const ly = groundAt(LX);
  if (it >= IT_LAND) {
    const v = t - T_LAND;
    CUT.hero(G.hero, LX - CX3, ly, { pose: v < 12 ? 'crouch' : 'idle', facing: 1, t: v });
    dust(LX - CX3, ly, v);
  }
  CUT.night(0.12);
  if (t >= T_SAY) M8.bubble(LX - CX3 + 16, ly - 40 - Math.max(0, T_SAY + 4 - t), "WE'LL FREE THEM, PADDLES!", "#2a3a6a");
}

CUT.scene('m10-m11', {
  get tag() { return shotNow === 2 ? 'MISSION 11: THE NEW OPENING' : 'AFTER MISSION 10'; },
  setup() { CUT.build(11, 300); G.p.hidden = true; },
  shots: [
    { frames: 120, line: 'SPRING. THE RADIO CRACKLES...', draw(t) { shotNow = 0; room(t); } },
    { frames: 180, get gold() { return held; },
      line: t => t >= HOLD ? 'RIDE PADDLES. FREE THE BABY SEA ANIMALS!' : 'LIGHTNING WAKES AN OLD OGGLE LAB!',
      draw(t) { shotNow = 1; lab(t); } },
    { frames: 240, line: t => t < T_SAY ? 'THE LOST ISLAND' : "WE'LL FREE THEM, PADDLES!", draw(t) { shotNow = 2; opening(t); } }
  ] });
}
