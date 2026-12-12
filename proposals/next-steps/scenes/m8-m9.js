'use strict';
// =====================================================================================================================
// LINK SCENE 8 > 9: "CASE CLOSED, AND AN EGG ON WHEELS" (proposal picture, not game content).
//   Shot 1 (210 f)  KEPT: Mission 8's ending picture (L8.vista at the lagoon: the robots asleep under their Zs, TOPS,
//                   the babies, the hero). The eight clue icons line up along the top at 1.5x from frame 30 and the
//                   red CASE CLOSED stamp of drawEpilogue thumps down at frame 120. Without all eight clues the row
//                   shows the gaps and n / 8, no stamp, and the caption changes.
//   Shot 2 (300 f)  Mission 9 built at the START gate, robots off. CAPTAIN OGGLE in a little apron (new) counts the
//                   three eggs (1 2 3 float up at 30, 70, 110), the fourth egg waits in its cart; behind his back a
//                   baby reaches for the old starter cord with a tassel (new). Three old racers wait down the track
//                   with their brass wind-up keys turning one notch a second. Held picture: the baby's hand on the
//                   cord, MISSION 9 / GREAT EGGCUP DERBY and the three derby control lines in a dark strip.
// M8M9_ALL (a global, default true) = the player has all eight clues; set it false in an extra for the other variant.
// =====================================================================================================================
{
const ALL = () => typeof M8M9_ALL === 'undefined' ? true : !!M8M9_ALL;
const GOLD = '#ffe066', PAPER = '#f4e2b8', RED = '#d23a2a';

// ---- shot 1: the lagoon in the morning (the same actors and spots as L8.storyArt('ending')) ----
const gAt = x => Math.round(L8.groundAt(x));
const hop = (t, n = 8, h = 3) => Math.floor(t / n) % 2 ? h : 0;
function zzz(x, y, t) {
  for (let i = 0; i < 3; i++) {
    const ph = ((t + i * 30) % 90) / 90;
    ctx.globalAlpha = ph < 0.75 ? 1 : (1 - ph) * 4;
    text('Z', Math.round(x + i * 2 + ph * 10 + Math.sin(ph * 7 + i) * 1.5), Math.round(y - ph * 20), i === 1 ? '#bfe6ff' : '#ffffff', 1, 'left');
  }
  ctx.globalAlpha = 1;
}
const UP = 30;   // the old card lifted the valley 48 px into a window that ended at y 190; the scene shows it down to the caption bar
function lagoon(T) {
  const gy = gAt(2500);
  ctx.save();
  ctx.translate(0, -UP);
  L8.vista(2200, () => {
    M8.compy(2420, gy, 1, { key: 'crouch', mood: 'off', look: [0, 0], t: 0 });
    zzz(2424, gy - 14, T + 41);
    M8.raptor(2462, gy, 1, { key: 'crouch:1', mood: 'off', look: [0, 0], t: 0 });
    M8.hatchling(2458, gy - 21 - hop(T + 9, 9, 2), 1, { v: 2, pose: 'hop', t: T });
    zzz(2484, gy - 26, T);
    M8.tops(2614, gy - hop(T, 10, 2), -1, { pose: 'happy', t: T });
    M8.hatchling(2656, gy - hop(T + 5), -1, { v: 1, pose: 'hop', t: T + 5 });
    M8.hatchling(2574, gy - hop(T + 11), -1, { v: 3, pose: 'hop', t: T + 11 });
    M8.hatchling(2506, gy - hop(T + 2), -1, { v: 0, pose: 'hop', t: T + 2 });
    drawHero(HEROES[G.hero || 0], 2544, gy, -1, { pose: 'idle', aim: 'fwd', t: T });
  });
  ctx.restore();
  L8.sceneWarm(); L8.bakeSome(3);
}
// which clues the player has: the save's stars (as STORY.count reads them); M8M9_FOUND (a list) stands in for a save in pictures
const has = i => typeof M8M9_FOUND !== 'undefined' ? M8M9_FOUND.includes(i) : !!(G.rec && G.rec[i] && G.rec[i].stars > 0);
function clueRow(t) {               // the Case File along the top, one icon every 7 frames from frame 30
  const all = ALL(), step = 26, w = 7 * step + 21;
  let n = 0; for (let i = 0; i < 8; i++) if (all || has(i)) n++;
  const x0 = Math.round(W / 2 - w / 2 - (all ? 0 : 20)), y = 27;
  if (t < 30) return;
  R(x0 - 6, y - 3, w + 12 + (all ? 0 : 40), 27, 'rgba(8,10,20,0.66)');
  for (let i = 0; i < 8; i++) {
    const at = 30 + i * 7; if (t < at) break;
    const pop = t < at + 4 ? 1.25 : 1;
    ctx.save(); ctx.translate(x0 + i * step + 10.5, y + 10.5); ctx.scale(1.5 * pop, 1.5 * pop);
    STORY.clueIcon(i, -7, -7, all || has(i)); ctx.restore();
  }
  if (!all && t > 30 + 8 * 7) text(n + ' / 8', x0 + w + 8, y + 7, '#c8cde0', 1, 'left', null);
}
function stamp(t) {                 // drawEpilogue's stamp: comes down at twice its size and settles in 8 frames
  if (!ALL() || t < 120) return;
  const k = Math.min(1, (t - 120) / 8), sc = 2 - k, sw = 142, sh = 22;
  ctx.save(); ctx.translate(W / 2, 74); ctx.rotate(-0.05); ctx.scale(sc, sc);
  R(-sw / 2, -sh / 2, sw, sh, 'rgba(255,244,228,0.94)');
  R(-sw / 2, -sh / 2, sw, 2, RED); R(-sw / 2, sh / 2 - 2, sw, 2, RED); R(-sw / 2, -sh / 2, 2, sh, RED); R(sw / 2 - 2, -sh / 2, 2, sh, RED);
  text('CASE CLOSED', 0, -7, RED, 2, 'center', null);
  ctx.restore();
}

// ---- shot 2: the START gate of the derby ----
const A = DerbyArt;
let hide = false;                   // while the course paints: leave out its own captain and starter baby (the scene paints them)
const cap0 = M8.captain, hat0 = M8.hatchling;
M8.captain = function (...a) { if (hide) return; return cap0.apply(this, a); };
M8.hatchling = function (...a) { if (hide && a[0] === 231) return; return hat0.apply(this, a); };
const CX = 96, LIFT = 34;           // camera x of the shot; the world is lifted 34 px so the control strip sits under the actors' feet
// the captain's new looks: a little apron and a counting arm (feet at x, y; f = facing; lift 0..1 = the arm points up)
function apron(x, y, f) {
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(f, 1);
  R(-3, -8, 8, 6, A.ink); R(-2, -7, 6, 4, A.cream);        // the bib, under his eye
  R(-2, -4, 6, 1, A.red); R(0, -6, 2, 1, A.red);            // a red hem and a heart-ish pocket
  R(5, -6, 3, 1, A.ink); R(7, -7, 1, 3, A.red);             // the bow at his back
  ctx.restore();
}
function arm(x, y, f, lift) {
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(f, 1);
  const ex = 11, ey = Math.round(-6 - lift * 6);
  A.line(6, -7, ex, ey, 3, '#1b3a12'); A.line(6, -7, ex, ey, 1, '#5fd04a');
  R(ex, ey - 1, 2, 2, '#e8ecff');                           // a white glove
  ctx.restore();
}
function tassel(x, y, t, held) {    // the starter cord's tassel; it swings until a baby holds it
  const sw = held ? 0 : Math.round(Math.sin(t / 14) * 1.5);
  R(x - 2 + sw, y - 1, 4, 3, A.ink); R(x - 1 + sw, y, 2, 1, A.brass);
  R(x - 3 + sw, y + 2, 6, 6, A.ink); R(x - 2 + sw, y + 2, 4, 5, A.red);
  for (const d of [-2, 0, 2]) R(x + d + sw, y + 8, 1, 2, A.red);
}
function racer(kind, x, gy, t, i) { // an old wind-up racer, switched off; its key turns one notch a second
  const notch = Math.floor((t + i * 20) / 60);
  if (kind === 'compy') M8.compy(x, gy, 1, { key: 'idle:0', mood: 'off', look: [0, 0], t: 0 });
  else M8.raptor(x, gy, 1, { key: 'idle:0', mood: 'off', look: [0, 0], t: 0 });
  ctx.save(); ctx.translate(x, gy - (kind === 'compy' ? 10 : 24)); ctx.scale(-1, 1); A.key(2, 0, notch * 9); ctx.restore();
}
function gate(t) {
  ctx.save(); ctx.translate(0, -LIFT);
  hide = true; const intro0 = G.intro; G.intro = true;     // G.intro: the course paints its START flag still up
  try { CUT.world({ cx: CX, props: false }); } finally { hide = false; G.intro = intro0; }
  ctx.save(); ctx.translate(-CX, 0);
  const y = groundAt(174);
  // the captain counts the three eggs at x 135 (1, 2, 3 float up at 30, 70, 110)
  const counts = [30, 70, 110], up = counts.some(at => t >= at - 6 && t < at + 18) ? 1 : 0;
  cap0(174, y, -1, { pose: 'idle', t, look: [-1, 0.3] });
  apron(174, y, -1);
  arm(174, y, -1, t < 140 ? up : 0);
  counts.forEach((at, i) => {
    if (t < at) return;
    const u = Math.min(1, (t - at) / 30), ex = 135 + [-23, 0, 24][i] * 0.36;
    ctx.globalAlpha = t - at < 70 ? 1 : Math.max(0, 1 - (t - at - 70) / 30);
    text(String(i + 1), Math.round(ex), Math.round(y - 22 - u * 12), GOLD, 1, 'center');
    ctx.globalAlpha = 1;
  });
  // behind his back a baby creeps to the starter cord and reaches up for the tassel
  const bx = Math.round(194 + CUT.ease(t, 100, 170) * 24), by = groundAt(bx);
  const held = t >= 190, tip = t >= 175 ? 2 : 0;
  hat0(bx, by - tip, 1, { v: 2, pose: t > 100 && t < 170 ? 'run' : 'hop', t });
  const cx = 232, cy = groundAt(232) - 14;
  tassel(cx, cy, t, held);
  if (t >= 175) {                                            // a little hand up to the cord
    const hx = bx + 6, hy0 = by - tip - 6, gx = cx - 3, gy = held ? cy + 3 : cy + 7;
    A.line(hx, hy0, gx, gy, 3, A.ink); A.line(hx, hy0, gx, gy, 1, '#8fe36a'); R(gx - 1, gy - 1, 3, 3, '#8fe36a'); R(gx - 1, gy - 1, 3, 1, A.ink);
  }
  // three old racers wait down the track, keys on their backs
  racer('compy', 458, groundAt(458), t, 0);
  racer('raptor', 508, groundAt(508), t, 1);
  racer('compy', 556, groundAt(556), t, 2);
  ctx.restore(); ctx.restore();
  // the held picture: mission name and the derby's three controls
  const k = CUT.ease(t, 205, 235);
  if (k > 0) {
    ctx.globalAlpha = k;
    R(118, 22, W - 236, 34, 'rgba(11,13,28,0.72)');
    text('MISSION 9', W / 2, 26, GOLD, 1, 'center');
    text('GREAT EGGCUP DERBY', W / 2, 38, '#ffffff', 2, 'center');
    R(0, 200, W, 40, 'rgba(11,13,28,0.88)'); R(0, 200, W, 1, '#3a4270');
    text('X  RING THE TRACK BELLS', 138, 204, PAPER, 1, 'left', null);
    text('C  CHARGE ON TOPS TO CATCH THE EGG', 138, 216, GOLD, 1, 'left');
    text('Z  JUMP FOR THREE PARADE PENNANTS', 138, 228, PAPER, 1, 'left', null);
    ctx.globalAlpha = 1;
  }
}

CUT.scene('m8-m9', {
  tag: 'AFTER MISSION 8',
  setup() { CUT.build(9, 130); },  // hero at x 130: the egg cart then parks at the START gate (x 277), where the opening has it
  shots: [
    { frames: 210, line: () => ALL() ? 'CASE CLOSED! THE ROBOTS ARE ASLEEP.' : 'THE VALLEY ROBOTS ARE ASLEEP. HOORAY!',
      draw(t) { R(0, 0, W, H, '#0a1018'); lagoon(G.t); clueRow(t); stamp(t); } },
    { frames: 300, gold: true, line: ['CAPTAIN OGGLE MINDS THE EGGS NOW.', 'WIND-UP RACERS AHEAD! CATCH THE EGG!'],
      draw(t) { gate(t); } },
  ] });
}
