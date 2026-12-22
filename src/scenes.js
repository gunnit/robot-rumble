'use strict';
// ============================================================
// LINK SCENES (step 4 of the 2026-12 plan, batch 1; storyboard proposals/next-steps/designs/cutscenes.json, mock pictures
// proposals/next-steps/scenes/). Between two missions a little film of two shots plays in the briefing slot of the
// mission it leads into (STORY's brief over the paused mission start: after a win, on CHOOSE MISSION, on CONTINUE at a
// mission start). Its last shot holds on a picture that IS the briefing: the mission's number and name, its guide strip,
// a white line and the gold order, ENTER: GO!.
// Keys: nothing for the first 30 frames, and an Enter only once it has been let go since the screen before. Before the
// last shot Enter jumps to the START of the last shot (never past it). In the last shot ENTER: GO! shows after 30 frames
// and Enter starts the mission. X, Z and Space never end a shot: only once the last shot has played to its end does a
// fresh press of one of them start the mission. A key that does nothing makes ENTER: SKIP glow gold for half a second.
// Batch 1: into Mission 6 (HE GOT AWAY!, with the clue moment inside Mission 5's boss ending, src/level5_escape.js),
// into Mission 10 (THE TOY TRAIN ROBBERY, the winter room; its opening is src/level10_opening.js) and into Mission 11
// (LOST ISLAND CALLING, the same room in spring; its opening is src/level11_opening.js). Into Mission 7 (THE COUNT
// ESCAPES, 2026-12-22) the first shots show Count Clockfang fly off: he is behind every mission from here on.
// Batch 2 (into Missions 2, 3, 4 and 12) is in src/scenes_more.js. Every other mission keeps its card.
// A scene paints only the mission that is loaded (any camera x) and still pictures. Deterministic: hsh() and frame
// numbers only. STORY.scenes = false brings back the cards; STORY.scene() is null or { i, shot, t, held }.
// Global: SCENES.
// ============================================================
const SCENES = (() => {
const GOLD = '#ffe066', BAR_T = 20, BAR_B = 30, CAP = 44;
const defs = {};
const startOf = (sc, k) => { let a = 0; for (let j = 0; j < k; j++) a += sc.shots[j].frames; return a; };
const total = sc => startOf(sc, sc.shots.length);
function shotAt(sc, f) {
  let a = 0;
  for (let k = 0; k < sc.shots.length; k++) { const s = sc.shots[k]; if (f < a + s.frames || k === sc.shots.length - 1) return { s, k, t: f - a }; a += s.frames; }
}
const lines = (s, t) => { const l = typeof s.line === 'function' ? s.line(t) : s.line; return l == null ? [] : [].concat(l); };
const isHeld = (sc, k, t) => k === sc.shots.length - 1 && t >= (sc.shots[k].hold || 0);

// ---- the stage's painting helpers (as proposals/next-steps/stage.js) ----
const CUT = {
  // the loaded mission's scenery and things at camera cx, without the HUD; o = { cx, hero, robots, props, pows, items, front }
  world(o = {}) {
    const cx = Math.round(o.cx != null ? o.cx : G.cam.x);
    if (LV.drawBG) LV.drawBG(cx); else { ctx.fillStyle = '#8fc8f0'; ctx.fillRect(-10, -10, W + 20, H + 20); }
    ctx.save(); ctx.translate(-cx, 0);
    if (LV.drawBehind) LV.drawBehind(cx);
    if (LV.drawGround) LV.drawGround(cx);
    if (LV.drawPlat) for (const pl of LV.plats) if (pl.x <= cx + W + 20 && pl.x + pl.w >= cx - 20) LV.drawPlat(pl);
    if (o.props !== false) for (const p of G.props) if (p.k !== 'l1drop') drawProp(p);
    if (o.pows !== false) for (const p of G.pows) drawPow(p);
    if (o.items) for (const it of G.items) drawItem(it);
    if (o.robots) for (const e of G.enemies) if (e.active) drawEnemy(e);
    if (o.hero) drawPlayer();
    ctx.restore();
    if (o.front !== false && LV.drawFront) LV.drawFront(cx);
  },
  menu(mission) { const L = LEVELS[mission - 1]; if (L && L.menuBG) L.menuBG(); },
  hero(k, x, y, o = {}) {
    const sc = o.scale || 1;
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(sc, sc);
    drawHero(HEROES[k ? 1 : 0], 0, 0, o.facing || 1, { pose: o.pose || 'idle', t: o.t != null ? o.t : G.t + k * 16, aim: o.aim || 'fwd', muzzle: 0, weapon: o.weapon, empty: o.empty });
    ctx.restore();
  },
  ease(f, from, to) { const q = clamp((f - from) / (to - from), 0, 1); return q * q * (3 - 2 * q); },
  night(a) { ctx.fillStyle = 'rgba(8,10,40,' + clamp(a, 0, 1).toFixed(2) + ')'; ctx.fillRect(0, 0, W, H); },
  // the chapter's gold band over the first 120 frames of a shot
  band(s, t) {
    const a = Math.min(1, t / 10, (120 - t) / 10);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    R(0, 30, W, 30, 'rgba(8,10,20,0.78)'); R(0, 30, W, 1, GOLD); R(0, 59, W, 1, GOLD);
    text(s, W / 2, 38, GOLD, 2, 'center');
    ctx.restore();
  }
};

// ---- the player ----
function heldCard(i, t) {
  // the briefing on the held picture: the mission's number and name top left, its guide strip, ENTER: GO!
  const L = LEVELS[i], a = Math.min(1, t / 10);
  ctx.save(); ctx.globalAlpha = a;
  const title = L.title || '', big = title.length * 12 + 16 <= 300, w = Math.max(150, (big ? 12 : 6) * title.length + 16);
  RO(12, 26, w, 42, 'rgba(8,10,24,0.78)'); R(12, 26, w, 1, '#3a4270'); R(12, 67, w, 1, '#3a4270');
  text(L.mission || 'MISSION ' + (i + 1), 20, 31, GOLD, 1, 'left');
  text(title, 20, big ? 45 : 49, '#ffffff', big ? 2 : 1, 'left');
  const g = L.briefGuide;
  if (g && g.length >= 3) {
    R(0, H - BAR_B - 18, W, 18, 'rgba(8,10,24,0.86)'); R(0, H - BAR_B - 18, W, 1, '#3a4270');
    const x1 = 6 + g[0].length * 6 + 6;
    text(g[0], 6, H - BAR_B - 13, '#8a93b0', 1, 'left', null); R(x1 - 3, H - BAR_B - 15, 1, 12, '#3a4270');
    text(g[1], x1 + 3, H - BAR_B - 13, '#e8ecff', 1, 'left');
    text(g[2], W - 6, H - BAR_B - 13, '#8be0a8', 1, 'right');
  }
  ctx.restore();
}
function frame(st) {
  const sc = defs[st.i], { s, k, t } = shotAt(sc, st.f), last = k === sc.shots.length - 1;
  ctx.save();
  try { s.draw(t, st); } catch (err) { errorOnce(err); } finally { ctx.restore(); ctx.globalAlpha = 1; }
  const held = isHeld(sc, k, t);
  if (held) heldCard(st.i, t - (s.hold || 0));
  const fd = sc.fade || 8, a = 1 - Math.min(1, t / fd, last ? 1 : (s.frames - t) / fd);   // fade: longer for bright pictures
  if (a > 0) { ctx.fillStyle = 'rgba(0,0,0,' + a.toFixed(2) + ')'; ctx.fillRect(0, 0, W, H); }
  R(0, 0, W, BAR_T, '#0b0d1c'); R(0, BAR_T - 1, W, 1, '#3a4270');
  R(0, H - BAR_B, W, BAR_B, '#0b0d1c'); R(0, H - BAR_B, W, 1, '#3a4270');
  if (sc.tag) text(sc.tag, 10, 7, GOLD, 1, 'left', null);
  if (last && t >= 30) { if (Math.floor(G.t / 25) % 2 === 0) text('ENTER: GO!', W - 10, 7, GOLD, 1, 'right', null); }
  else text('ENTER: SKIP', W - 10, 7, st.glow > 0 ? GOLD : '#8a93b0', 1, 'right', null);
  const l = lines(s, t).concat(held && s.order ? [s.order] : []);
  l.forEach((x, j) => text(x, W / 2, H - BAR_B + (l.length > 1 ? 4 : 10) + j * 12, held && s.order && j === l.length - 1 ? GOLD : '#e8ecff', 1, 'center', null));
  for (let j = 0; j < sc.shots.length; j++) R(Math.round(W / 2 - sc.shots.length * 4 + j * 8), H - 4, 5, 2, j === k ? GOLD : '#3a4270');
}

return {
  CUT, defs, total,
  def(i, d) {
    for (const s of d.shots) for (const t of [0, s.frames - 1]) for (const l of lines(s, t).concat(s.order ? [s.order] : []))
      if (l.length > CAP) throw new Error('scene ' + i + ': caption over ' + CAP + ' characters: ' + l);
    defs[i] = d;
  },
  has: i => !!defs[i],
  start(i) { if (defs[i].start) defs[i].start(); return { i, f: 0, released: false, glow: 0 }; },
  // one frame; true when the mission should start
  update(st) {
    const sc = defs[st.i], n = sc.shots.length;
    st.f++; if (st.glow > 0) st.glow--;
    if (!keys.Enter) st.released = true;
    if (st.f <= 30) return false;
    const { k, t } = shotAt(sc, st.f), last = k === n - 1;
    const fire = KEYMAP.ok.some(c => c !== 'Enter' && pressed[c]);
    if (pressed.Enter && st.released) {
      if (!last) { st.f = startOf(sc, n - 1); Snd.select(); return false; }
      if (t >= 30) return true;
      st.glow = 30; return false;
    }
    if (fire && last && t >= sc.shots[k].frames) return true;
    if (fire || pressed.Enter) st.glow = 30;
    return false;
  },
  draw(st) { frame(st); },
  state(st) { const sc = defs[st.i], { k, t } = shotAt(sc, st.f); return { i: st.i, shot: k, t, f: st.f, held: isHeld(sc, k, t) }; }
};
})();
window.SCENES = SCENES;

// ============================================================
// The scenes of batch 1
// ============================================================
{
const CUT = SCENES.CUT, GOLD = '#ffe066';
const blit = (s, x, y) => M8.px.blit(s, x, y), blitF = (s, x, y, f) => M8.px.blitF(s, x, y, f);
const S11 = () => M11.spr;
let held = false;

// ------------------------------------------------------------------------- 10 > 11: LOST ISLAND CALLING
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
    CUT.hero(k, x, GROUND, { pose: 'idle', facing: face, scale: 3, t: G.t + k * 16, empty: true });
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
  CUT.world({ cx: CX2, pows: false, props: false });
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
  // the Count circles over his lightning
  COUNT.far(lx - 74 + Math.sin(t * 0.03) * 26, 62 + Math.sin(t * 0.07) * 5, 1, t, '#05040c');
  // the robots' eyes and the baby's call stay readable in the dark
  if (t > 16) M8.bubble(gx, gy + Y - 34, 'HELP!');
}



SCENES.def(10, {
  tag: 'AFTER MISSION 10',
  shots: [
    { frames: 120, line: 'SPRING. THE RADIO CRACKLES...', draw(t) { room(t); } },
    { frames: 180, hold: 112, line: 'THE COUNT WAKES AN OLD LAB!', order: 'RIDE PADDLES. FREE THE BABY SEA ANIMALS!', draw(t) { lab(t); } }
  ]
});

// ------------------------------------------------------------------------- 9 > 10: THE TOY TRAIN ROBBERY
// shot 1: the room of the old Chapter 2 tale (campaign.js), the derby finish photo on the sill where the cup stood
function winterRoom(t) {
  CAMPAIGN.art.winter(t + 120, (x, y) => photo(x + 34, y));
  // far off over the houses the Count flies past the window's upper right pane
  ctx.save(); ctx.beginPath(); ctx.rect(242, 92, 88, 45); ctx.clip(); COUNT.far(338 - t * 0.55, 112 + Math.sin(t * 0.05) * 4, 0.8, t); ctx.restore();
}
// shot 2: Snowfall Village at night; the toy train puffs through, piled with presents, a puppy in a cage; on the last
// wagon the King's box springs open and he laughs. It stops at the right with him bobbing: the held picture.
const TCX = 300, HOLD10 = 150;
function trainAt(t) { return -60 + 420 * CUT.ease(t, 0, HOLD10); }
function cage(x, y, t) {
  M10.put(M10.spr.pet(0, Math.floor(t / 14) % 2), x, y - 2, 1);
  for (let i = -12; i <= 12; i += 4) R(x + i, y - 24, 1, 22, '#c3cdd8');
  R(x - 13, y - 25, 27, 2, '#8d9dbd'); R(x - 13, y - 3, 27, 2, '#8d9dbd');
}
function king(x, y, t) {
  const sp = CUT.ease(t, 70, 84), bob = Math.round(Math.sin(t / 7) * 2 * sp);
  ctx.save(); ctx.translate(x, y); ctx.scale(0.42, 0.42);
  if (sp > 0) {                                                  // the spring and his top half
    for (let i = 0; i < 6; i++) R(-8, -64 - i * 10 * sp, 16, 4, i % 2 ? '#c0a040' : '#8a7020');
    blit(M10.spr.kingTop(t > 84 ? 'laugh' : 'warn'), 0, -64 - 60 * sp + bob * 2);
  }
  blit(M10.spr.kingBox(), 0, 0);
  ctx.restore();
}
function train(t) {
  CUT.world({ cx: TCX, pows: false, props: false });
  CUT.night(0.18);
  const hx = trainAt(t), at = x => groundAt(TCX + x) + 1;
  const cars = [hx - 64, hx - 116, hx - 168];
  // the last wagon: the King's box; the middle one: the puppy in its cage; the first: a pile of presents
  for (let i = 2; i >= 0; i--) {
    const x = Math.round(cars[i]), y = at(x);
    if (x < -40 || x > W + 40) continue;
    blit(M10.spr.wagon(), x, y);
    if (i === 0) { blit(M10.spr.present(0), x - 9, y - 18); blit(M10.spr.present(1), x + 10, y - 18); blit(M10.spr.present(2), x, y - 40); }
    else if (i === 1) { cage(x, y - 16, t); if (t > 30 && t < HOLD10 + 40) M8.bubble(x, y - 46, 'HELP!'); }
    else { king(x, y - 18, t); if (t > 88) M8.bubble(x + 2, y - 88 + Math.round(Math.sin(t / 7) * 1), 'HA HA!'); }
  }
  const x = Math.round(hx), y = at(x);
  blit(M10.spr.loco(), x, y);
  // the chimney's puffs drift back (slow, soft)
  for (let i = 0; i < 6; i++) {
    const u = ((t * 1.4 + i * 14) % 84) / 84, r = 3 + u * 6;
    ctx.fillStyle = 'rgba(220,228,250,' + (0.55 * (1 - u)).toFixed(2) + ')';
    ctx.fillRect(Math.round(x + 14 - u * 40 - r), Math.round(y - 58 - u * 26 - r), Math.round(r * 2), Math.round(r * 1.5));
  }
}
SCENES.def(9, {
  tag: 'AFTER THE DERBY',
  shots: [
    { frames: 210, line: 'WINTER! THE COUNT HAS A NEW TOY...', draw(t) { winterRoom(t); } },
    { frames: 210, hold: HOLD10, line: 'THE JACK-IN-THE-BOX KING TAKES THE PRESENTS!', order: 'SLED TO HIS TOY WORKS. BRING THEM HOME!', draw(t) { train(t); } }
  ]
});

// ------------------------------------------------------------------------- 5 > 6: HE GOT AWAY!
// (the clue moment is in Mission 5's boss ending: src/level5_escape.js)
{
  const GR = ['#0c2b1c', '#12502a', '#1c7a34', '#2fae44', '#62d64f', '#a8f070', '#e6ffc2'];      // Mission 5's alien green
  const SH = ['#0e0c1e', '#17152e', '#222244', '#30345f', '#444e82', '#6272ab', '#8fa2d2', '#c3d0ee'];   // ship steel
  const BEAM = '#9dff4a', BEAML = '#eaffc8', OUTC = '#0b0a14';
  function ell(cx, cy, rx, ry, col) {
    for (let y = -Math.floor(ry); y <= Math.floor(ry); y++) {
      const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))));
      if (w > 0) R(Math.round(cx - w), Math.round(cy + y), w * 2, 1, col);
    }
  }
  // a soft round glow (radial gradient), alpha a
  function glowAt(x, y, r, col, a) {
    const v = hex(col), g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(' + v + ',' + a.toFixed(3) + ')'); g.addColorStop(0.45, 'rgba(' + v + ',' + (a * 0.4).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + v + ',0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const lerp = (a, b, k) => a + (b - a) * k;
  const bez = (p0, p1, p2, k) => [lerp(lerp(p0[0], p1[0], k), lerp(p1[0], p2[0], k), k), lerp(lerp(p0[1], p1[1], k), lerp(p1[1], p2[1], k), k)];
  // a word in the comic style of the mission (outlined white letters)
  function word(s, x, y, col = '#ffffff', sc = 1) { text(s, x, y, col, sc, 'center', OUTC); }

  // ---- NEW: the flying escape pod (the twin of Mission 8's crashed pod: green armour, a steel band, a porthole,
  // three fins; about 26 x 16). (x, y) = its middle, f = 1 nose right / -1 nose left, s = scale. o.open: the lid is up
  // (0..1); o.pilot: the captain's eye looks out of the porthole; o.burn: thruster flame 0..1.
  function pod(x, y, f, s, o = {}) {
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(f * s, s);
    if (o.tilt) ctx.rotate(o.tilt);
    const t = o.t || 0;
    // the flame out of the tail (green, the ship's own colour), flickering in length, never on and off
    if (o.burn > 0) {
      const L = Math.round((8 + (t * 7 % 5)) * o.burn);
      glowAt(-15 - L * 0.4, 0, 10 + L * 0.5, BEAM, 0.35 * o.burn);
      R(-14 - L, -2, L, 4, GR[4]); R(-14 - Math.round(L * 0.7), -1, Math.round(L * 0.7), 2, BEAML);
    }
    // fins at the tail: up, down and the middle one
    const fin = (pts, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts) ctx.lineTo(p[0], p[1]); ctx.closePath(); ctx.fill(); };
    fin([[-10, -5], [-17, -11], [-14, -11], [-6, -6]], OUTC); fin([[-10, -5], [-16, -10], [-14, -10], [-7, -6]], SH[5]);
    fin([[-10, 5], [-17, 11], [-14, 11], [-6, 6]], OUTC); fin([[-10, 5], [-16, 10], [-14, 10], [-7, 6]], SH[4]);
    R(-15, -1, 5, 3, OUTC); R(-14, 0, 4, 1, SH[5]);
    // the egg: outline, green armour lit from above, a dark belly
    ell(0, 0, 14, 9, OUTC);
    ell(0, 0, 13, 8, GR[2]);
    ell(-1, -2, 11, 5.5, GR[3]);
    ell(-2, -4, 8, 2.6, GR[4]);
    R(-6, -7, 6, 1, GR[5]);
    R(-10, 5, 20, 2, GR[1]); R(-7, 7, 13, 1, GR[0]);
    // the steel band round its middle, with rivets
    R(-3, -8, 4, 16, SH[3]); R(-3, -8, 1, 16, SH[6]); R(0, -8, 1, 16, SH[2]);
    for (let k = -6; k <= 6; k += 4) R(-2, k, 1, 1, SH[7]);
    // the porthole at the nose: a steel ring, dark glass, the captain's eye looking out
    ell(7, -1, 4.6, 4.2, OUTC); ell(7, -1, 3.6, 3.3, SH[5]); ell(7, -1, 2.6, 2.4, '#16303e');
    if (o.pilot) { R(6, -2, 3, 3, '#f6fbff'); R(7 + (o.look || 0), -1, 1, 1, '#1a0a12'); }
    R(5, -3, 1, 1, '#9fd8e8');
    // the aerial with its red lamp (it bends back as it flies)
    R(-6, -10, 1, 3, SH[6]); R(-7, -11, 1, 1, SH[6]); R(-8, -12, 2, 2, (t >> 3) % 2 ? '#ff3b30' : '#a3151a');
    // the hatch lid on top: shut, or swung up and back
    if (o.open > 0) {
      ctx.save(); ctx.translate(-5, -8); ctx.rotate(-1.9 * o.open);
      R(0, -2, 9, 3, OUTC); R(1, -1, 7, 1, GR[4]); R(1, 0, 7, 1, GR[2]);
      ctx.restore();
      R(-4, -9, 8, 2, '#06100c');
    } else { R(-4, -9, 8, 1, OUTC); R(-3, -9, 6, 1, GR[5]); }
    ctx.restore();
  }

  // ---- NEW: four boss thumbnails for the log's screen, 20 x 20, each with the Oggle's green eye ------------------------
  function eyeMark(x, y) { R(x - 1, y - 1, 6, 5, OUTC); R(x, y, 4, 3, '#e9fbe0'); R(x + 1, y, 2, 3, '#3cc23c'); R(x + 1, y + 1, 1, 1, OUTC); }
  const THUMB = [
    // MEGA CRAB (Mission 1): red shell, steel legs, two big claws
    () => {
      for (const [x, d] of [[3, -1], [6, -1], [13, 1], [16, 1]]) { R(x, 13, 1, 4, '#56606e'); R(x + d, 17, 1, 2, '#56606e'); }
      RO(1, 4, 5, 4, '#d23a2a'); R(1, 4, 2, 2, '#ff6b5a'); R(5, 8, 1, 3, '#a3151a');
      RO(14, 4, 5, 4, '#d23a2a'); R(17, 4, 2, 2, '#ff6b5a'); R(14, 8, 1, 3, '#a3151a');
      RO(4, 9, 12, 5, '#d23a2a'); R(5, 9, 10, 1, '#ff6b5a'); R(4, 13, 12, 1, '#8a1a14');
      R(7, 7, 1, 2, '#c9c9c9'); R(12, 7, 1, 2, '#c9c9c9'); eyeMark(8, 10);
    },
    // MEGA BEAR (Mission 2): brown robot bear, round ears, steel jaw
    () => {
      RO(3, 2, 4, 4, '#8a5a2a'); R(4, 3, 2, 2, '#d0a060'); RO(13, 2, 4, 4, '#8a5a2a'); R(14, 3, 2, 2, '#d0a060');
      RO(3, 4, 14, 12, '#a86a34'); R(4, 4, 12, 2, '#c98a4a'); R(3, 14, 14, 2, '#6a4422');
      RO(6, 12, 8, 4, '#8d9dbd'); R(7, 13, 1, 2, '#ffffff'); R(9, 13, 1, 2, '#ffffff'); R(11, 13, 1, 2, '#ffffff');
      R(9, 10, 2, 2, '#2a1a10'); R(4, 7, 3, 2, '#ff3b30'); eyeMark(12, 6);
    },
    // MEGA WHALE SHARK (Mission 3): grey-blue, white spots, a wide mouth, a high fin, rising out of the lava
    () => {
      R(10, 2, 2, 1, OUTC); R(9, 3, 3, 1, '#5c6c8a'); R(8, 4, 4, 2, '#5c6c8a'); R(7, 6, 5, 1, '#5c6c8a');      // dorsal fin
      R(16, 5, 2, 2, '#5c6c8a'); R(17, 3, 2, 3, '#5c6c8a'); R(16, 13, 2, 2, '#5c6c8a'); R(17, 15, 2, 2, '#5c6c8a'); // tail
      ell(9, 10, 8, 4, OUTC); ell(9, 10, 7, 3, '#5c6c8a'); R(3, 8, 12, 1, '#8a9ab8');
      R(2, 11, 13, 2, '#c3cdd8'); R(1, 11, 7, 1, OUTC); for (const x of [2, 4, 6]) R(x, 12, 1, 1, '#ffffff');   // mouth, teeth
      for (const [x, y] of [[9, 8], [12, 9], [11, 7], [14, 10]]) R(x, y, 1, 1, '#ffffff');
      R(0, 15, 20, 5, '#c03a10'); R(0, 15, 20, 1, '#ff7a1a'); R(3, 16, 4, 1, '#ffd23f'); R(12, 17, 5, 1, '#ff7a1a');
      eyeMark(3, 8);
    },
    // MEGA OCTOPUS (Mission 4): a red head under a glass dome, curling tentacles
    () => {
      ell(10, 4, 4, 3, '#9fd8e8'); R(8, 2, 2, 1, '#ffffff');
      RO(4, 5, 12, 8, '#d0402a'); R(5, 5, 10, 2, '#ff7a5a'); R(4, 11, 12, 2, '#8a1a14');
      for (let k = 0; k < 5; k++) { const x = 4 + k * 3; R(x, 13, 2, 4, '#c0302a'); R(x + (k % 2 ? 1 : -1), 17, 2, 2, '#c0302a'); R(x, 15, 1, 1, '#ffb3a0'); }
      R(5, 8, 3, 2, '#ffffff'); R(6, 8, 1, 2, OUTC); eyeMark(10, 7);
    }
  ];

  // ---- NEW: the ship's engine block (a green power core in a steel cage, fins at the back) ------------------------------
  function engine(x, y, s, rot, t) {
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(s, s); ctx.rotate(rot);
    glowAt(0, 0, 16, BEAM, 0.45);
    RO(-6, -5, 12, 10, SH[3]); R(-6, -5, 12, 2, SH[5]); R(-6, 3, 12, 2, SH[2]);
    R(-4, -3, 8, 6, GR[3]); R(-3, -2, 6, 4, BEAM); R(-2, -1, 3, 2, BEAML);
    R(-2, -5, 1, 10, SH[6]); R(2, -5, 1, 10, SH[6]);
    R(-9, -4, 3, 2, SH[4]); R(-9, 2, 3, 2, SH[4]); R(6, -2, 3, 4, SH[4]); R(9, -1, 1, 2, (t >> 2) % 2 ? '#ff3b30' : '#a3151a');
    ctx.restore();
  }

  // ---- the tablet (STORY's clue icon 4) in a hand, rotated --------------------------------------------------------------
  function tablet(x, y, sc, rot) {
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(rot || 0); ctx.scale(sc, sc);
    STORY.clueIcon(4, -7, -7, true);
    ctx.restore();
  }


  SCENES.def(5, {
    tag: 'AFTER MISSION 5',
    shots: [
      { frames: 180, line: 'THE LOG: OGGLES BUILT EVERY ROBOT!', draw(t) {

        CUT.menu(5); CUT.night(0.7);
        { const g = ctx.createRadialGradient(W / 2, 118, 40, W / 2, 118, 260); g.addColorStop(0, 'rgba(6,4,20,0)'); g.addColorStop(1, 'rgba(6,4,20,0.75)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
        const cx = W / 2, cy = 118, sc = 6, bob = Math.round(Math.sin(t / 22) * 2);
        glowAt(cx, cy + bob, 80, '#9d7aff', 0.3); glowAt(cx, cy + bob, 40, BEAM, 0.12);
        ctx.save(); ctx.translate(cx - 42, cy - 42 + bob); ctx.scale(sc, sc); STORY.clueIcon(4, 0, 0, true); ctx.restore();
        // the screen: units (3, 2) to (11, 10) of the icon = 48 x 48 px; frame 0..20 the Oggle eye, then a boss every 40
        const sx = cx - 42 + 3 * sc, sy = cy - 42 + bob + 2 * sc;
        const k = t < 20 ? -1 : Math.min(3, Math.floor((t - 20) / 40));
        if (k >= 0) {
          R(sx, sy, 48, 48, '#1a1030');
          ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, 48, 48); ctx.clip();
          ctx.save(); ctx.translate(sx + 4, sy + 4); ctx.scale(2, 2); THUMB[k](); ctx.restore();
          // the flip: a dark band wipes down over the first 6 frames of a picture (no white, no flash)
          const ft = (t - 20) % 40;
          if (ft < 6) R(sx, sy + Math.round(ft / 6 * 48), 48, 48, '#1a1030');
          // scan lines and a page counter of four pips
          ctx.fillStyle = 'rgba(0,0,0,0.18)'; for (let y = 0; y < 48; y += 2) ctx.fillRect(sx, sy + y, 48, 1);
          ctx.restore();
          for (let i = 0; i < 4; i++) R(cx - 13 + i * 7, cy + 33 + bob, 4, 2, i === k ? BEAM : '#3a2a5a');
        }
        // tiny dots of light round it (still, slow twinkle)
        for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + t / 90, r = 62 + (i % 3) * 6; if ((t + i * 13) % 60 < 40) R(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 0.8), 1, 1, '#cfc2ff'); }
      
      } },
      { frames: 210, hold: 150, line: "THE SHIP'S ENGINE FELL ON A MOUNTAIN!", order: 'FREE THE LANTERN KEEPERS!', draw(t) {

        CUT.menu(6);
        // the cave darkens round the Count's den as his eyes open (96..130): up in the rock, left of the pillar
        const EYE = [196, 96];
        const dk = CUT.ease(t, 96, 130);
        if (dk > 0) { const g = ctx.createRadialGradient(EYE[0], EYE[1], 6, EYE[0], EYE[1], 110); g.addColorStop(0, 'rgba(4,3,14,' + (0.9 * dk).toFixed(3) + ')'); g.addColorStop(0.5, 'rgba(4,3,14,' + (0.55 * dk).toFixed(3) + ')'); g.addColorStop(1, 'rgba(4,3,14,0)'); ctx.fillStyle = g; ctx.fillRect(EYE[0] - 110, EYE[1] - 110, 220, 220); }
        // the engine falls from the stars by the moon into the mountainside (0..80) on a long green trail
        const IMP = [322, 118], S0 = [452, 24];
        const at = q => [lerp(S0[0], IMP[0], q), lerp(S0[1], IMP[1], q) - Math.sin(q * Math.PI) * 6];
        if (t < 80) {
          let prev = null;
          for (let k = 0; k < 44; k++) {
            if (t - k * 1.2 < 0) break;
            const p = at(Math.max(0, (t - k * 1.2) / 80));
            if (prev) { ctx.globalAlpha = 0.8 * (1 - k / 44); ctx.strokeStyle = k < 8 ? BEAML : BEAM; ctx.lineWidth = Math.max(1, 4 * (1 - k / 44)); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); ctx.globalAlpha = 1; }
            prev = p;
          }
          const p = at(t / 80); engine(p[0], p[1], 1, t * 0.12, t);
        } else {
          // where it hit: a ring of dust spreads (80..110), then a green glow breathes slowly on the slope
          const u = Math.min(1, (t - 80) / 30);
          if (u < 1) { ctx.globalAlpha = 0.6 * (1 - u); ctx.strokeStyle = '#c3d0ee'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(IMP[0], IMP[1], 4 + u * 26, 2 + u * 9, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
          const a = 0.5 + 0.1 * Math.sin(t / 14);
          const on = Math.min(1, (t - 80) / 10 + 0.3);
          glowAt(IMP[0], IMP[1], 44, BEAM, 0.35 * a * on); glowAt(IMP[0], IMP[1], 16, BEAM, a * on);
          // the engine stuck in the slope: its cage half in the rock, the core still glowing
          R(IMP[0] - 6, IMP[1] - 4, 12, 6, OUTC); R(IMP[0] - 5, IMP[1] - 3, 10, 4, SH[4]); R(IMP[0] - 3, IMP[1] - 3, 6, 3, BEAM); R(IMP[0] - 1, IMP[1] - 3, 2, 1, BEAML);
          R(IMP[0] - 8, IMP[1] + 1, 16, 2, '#2a3a4a');
          // a thin column of smoke rises from it
          for (let i = 0; i < 6; i++) { const v = ((t + i * 12) % 72) / 72; ctx.globalAlpha = 0.35 * (1 - v); ell(IMP[0] + 2 + Math.sin(v * 5 + i) * 3 + v * 10, IMP[1] - 6 - v * 34, 2 + v * 4, 1.5 + v * 3, '#9aa8c8'); ctx.globalAlpha = 1; }
          for (let i = 0; i < 5; i++) { const v = Math.min(1, (t - 80) / 70); ctx.globalAlpha = 0.45 * (1 - v); ell(IMP[0] + (i - 2) * 6 * (0.5 + v), IMP[1] - 3 - v * 12, 3 + v * 4, 2 + v * 2, '#8d9dbd'); ctx.globalAlpha = 1; }
        }
        // the MINI UFO follows it down (46..150) with the hero in the bubble and a cow in its grab beam; it hovers by the
        // shore after that
        if (t >= 46) {
          const k = CUT.ease(t, 46, 150), ux = lerp(510, 404, k), uy = lerp(-14, 142, k) + Math.round(Math.sin(t / 12) * 2);
                    if (k > 0.6) for (let j = 0; j < 7; j++) {
            const wy = 178 + j * 5; if (wy > 214) break;
            const ww = 6 + ((j * 7 + (t >> 3)) % 5) * 3, wx = Math.round(ux - ww / 2 + Math.sin(t / 9 + j) * 2);
            ctx.globalAlpha = (0.7 - j * 0.08) * CUT.ease(k, 0.6, 1); R(wx, wy, ww, 1, j % 2 ? '#c8f7ff' : '#ff8a80'); ctx.globalAlpha = 1;
          }
          ctx.save(); ctx.translate(ux, uy + 56 + Math.round(Math.sin(t / 10) * 2)); ctx.rotate(Math.sin(t / 15) * 0.2); M5.cow(0, 0, -1, { v: 0, float: true }); ctx.restore();
          // the real grab beam (its length comes from Mission 5's deck height, y 218: here the shore of the lake)
          const r = { armour: 5, hitT: 0, board: 0, cargo: null, beam: true, beamT: 20, charge: 180, recoil: 0, muzzle: 0, vx: -1.2 * (1 - k), vy: 1.4 * (1 - k), tilt: -2 * (1 - k), t };
          RIDES.miniufo.draw({ x: ux, y: uy + 19, facing: -1, inv: 0, t: G.t, hidden: false, weapon: 'pistol' }, r);
        }
        // three robot bats carry green pieces of the engine from the slope into the dark (98..192), one after another
        for (let i = 0; i < 3; i++) {
          const k = CUT.ease(t, 98 + i * 22, 168 + i * 12);
          if (k <= 0 || k >= 1) continue;
          const st = [IMP[0] + (i - 1) * 8, IMP[1] - 8], md = [272 - i * 6, 46 + i * 12], en = [EYE[0] + 8 + (i - 1) * 12, EYE[1] + 6];
          const p = bez(st, md, en, k), fade = 1 - CUT.ease(k, 0.7, 1);
          ctx.globalAlpha = fade;
          ENEMY_TYPES.caveRobotBat.draw({ x: p[0], y: p[1], facing: -1, t: G.t + i * 7, state: 'roam' });
          glowAt(p[0], p[1] + 5, 8, BEAM, 0.7); R(Math.round(p[0]) - 2, Math.round(p[1]) + 3, 4, 3, BEAM); R(Math.round(p[0]) - 1, Math.round(p[1]) + 3, 2, 1, BEAML);
          ctx.globalAlpha = 1;
        }
        // two red eyes open in the dark (110..132) and blink once, slowly (176..184)
        if (t >= 110) {
          const o = CUT.ease(t, 110, 132) * (t > 176 && t < 184 ? 0.25 : 1);
          for (const ex of [EYE[0] - 13, EYE[0] + 4]) {
            glowAt(ex + 4, EYE[1], 13, '#ff3b30', 0.4 * o);
            const h = Math.max(1, Math.round(5 * o));
            R(ex - 1, Math.round(EYE[1] - h / 2) - 1, 11, h + 2, OUTC); R(ex, Math.round(EYE[1] - h / 2), 9, h, '#ff3b30');
            if (h > 2) { R(ex + 4, Math.round(EYE[1] - h / 2), 2, h, '#ffd6d1'); R(ex, Math.round(EYE[1] - h / 2), 9, 1, '#a3151a'); }
          }
        }
      
      } }
    ]
  });
}
}

// ------------------------------------------------------------------------- 6 > 7: THE COUNT ESCAPES
{
  const CUT = SCENES.CUT;
  const lerp = (a, b, k) => a + (b - a) * k;
  // cogs and springs of the broken clock rain down round him
  function cogs(x, y, t, n) {
    for (let i = 0; i < n; i++) {
      const u = (t * 1.6 + i * 23) % 90, cx = Math.round(x + (hsh(i + 500) - 0.5) * 90), cy = Math.round(y + u * 1.5), r = 2 + i % 3;
      ctx.globalAlpha = 1 - u / 90;
      ctx.fillStyle = '#1a1826'; circ(cx, cy, r + 1); ctx.fillStyle = i % 2 ? '#d6a54a' : '#9fb0c4'; circ(cx, cy, r); R(cx, cy, 1, 1, '#1a1826');
    }
    ctx.globalAlpha = 1;
  }
  // the coast in his storm: Mission 7's own sky and sea, a dark wind over it, far lightning that only glows
  function coast(t) {
    CUT.menu(7);
    ctx.fillStyle = 'rgba(16,26,52,0.72)'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) {   // low storm clouds and mist roll in from the right
      const x = W + 60 - ((hsh(i + 640) * 620 + t * (0.5 + i % 3 * 0.25)) % 620), y = 34 + (i % 4) * 15 + (i > 5 ? 118 : 0), r = 26 + i % 3 * 9;
      ctx.fillStyle = i > 5 ? 'rgba(120,140,170,0.16)' : 'rgba(26,34,58,0.55)';
      for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.ellipse(x + j * r * 0.8, y + (j % 2) * 5, r, r * 0.42, 0, 0, Math.PI * 2); ctx.fill(); }
    }
    const glow = 0.10 + 0.08 * Math.sin(t * 0.045);
    const g = ctx.createRadialGradient(330, 50, 8, 330, 50, 170); g.addColorStop(0, 'rgba(160,200,255,' + glow.toFixed(3) + ')'); g.addColorStop(1, 'rgba(160,200,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) {
      const x = (hsh(i + 610) * (W + 80) - t * 5.5 * (0.7 + hsh(i) * 0.5)) % (W + 80), y = (hsh(i + 700) * H + t * 7) % H;
      R(Math.round((x + W + 80) % (W + 80)) - 20, Math.round(y), 1, 5, 'rgba(190,215,240,0.45)');
    }
    const k = CUT.ease(t, 0, 200);
    COUNT.far(lerp(70, 400, k), 92 - k * 22 + Math.sin(t * 0.08) * 5, lerp(2.2, 1.2, k), t, '#04030a');
  }
  SCENES.def(6, {
    tag: 'AFTER MISSION 6',
    shots: [
      { frames: 180, line: 'HA HA! I CAN STILL FLY!', draw(t) {
        CUT.menu(6); CUT.night(0.3);
        const up = CUT.ease(t, 14, 170), x = lerp(210, 300, up), y = lerp(300, 176, up) + Math.sin(t * 0.09) * 3;
        cogs(x, y - 60, t, 9);
        COUNT.draw(x, y, 1.15, -1, t);
        for (let k = 0; k < 2; k++) CUT.hero(k, 46 + k * 44, 236, { scale: 2, facing: 1, aim: 'up', pose: 'idle', t: t + k * 16 });
      } },
      { frames: 150, line: 'HE DROPPED HIS STORM KEY!', draw(t) {
        CUT.menu(6); CUT.night(0.42);
        COUNT.far(300 + t * 0.9, 84 - t * 0.22, 1.7 - t * 0.006, t);
        // the key turns as it falls into the heroes' hands, then they hold it up in its glow
        const f = Math.min(1, t / 54), y = lerp(40, 124, f * f) + (f === 1 ? Math.round(Math.sin(t / 12) * 2) : 0);
        const g = ctx.createRadialGradient(W / 2, y, 4, W / 2, y, 58); g.addColorStop(0, 'rgba(156,242,255,0.34)'); g.addColorStop(1, 'rgba(156,242,255,0)');
        ctx.fillStyle = g; ctx.fillRect(W / 2 - 60, y - 60, 120, 120);
        ctx.save(); ctx.translate(W / 2, Math.round(y)); if (f < 1) ctx.rotate((1 - f) * 7); ctx.scale(4, 4); STORY.clueIcon(5, -7, -7, true); ctx.restore();
        for (let k = 0; k < 2; k++) CUT.hero(k, k ? W / 2 + 62 : W / 2 - 62, 236, { scale: 3, facing: k ? -1 : 1, aim: 'up', pose: 'idle', t: t + k * 16, empty: true });
      } },
      { frames: 210, hold: 150, line: 'HIS STORM HIDES THE WHOLE COAST!', order: 'LIGHT THE LIGHTHOUSE!', draw(t) { coast(t); } }
    ]
  });
}
