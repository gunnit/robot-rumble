'use strict';
// =====================================================================================================================
// Mission 2's closing scene (upgrade 2026-12, design proposals/next-steps/designs/upgrade-m2.json), about 7 s, one
// second after MEGA BEAR DOWN!; Enter skips after 30 frames (the host's Enter in co-op).
//   The animals the heroes freed trot in from the left, happy. The dog (the one with the H, if it was freed; else the
//   hero goes himself) noses about in the smoking wreck, pulls out a paper scrap and drops it at the hero's feet; the
//   hero holds it up: A STAR MAP... WITH A VOLCANO!. A ferry hoots on the ria, the animals cheer, the picture fades to
//   MISSION COMPLETE (and its clue, the STAR MAP SCRAP).
// Built as Mission 1's (src/level1_ending.js): the engine's scripted-keys mode (G.intro, G.introKeys) walks the heroes
// and keeps everything harmless; LV.intro is swapped for this scene while it runs. Nothing here uses rand().
// =====================================================================================================================
{
const L = LEVELS[1], Math = globalThis.Math;
const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const BARS = 33, DOG_H = 6;   // LV.pows index of the dog with the H
const T = { start: 60, enter: 12, sniff: 40, back: 40, bubble: 100, horn: 300, fade: 360, end: 392, skip: 30, find: 150 };
let S = null, ORIG = null, played = false;   // played: the scene ran (its finish leaves the win timer at 1)
const heroes = () => missionPlayers().filter(p => !p.dead);

// the Mega Bear's wreck, left where it fell: bent plates, a leg, the smoking chest (behind the heroes)
function drawWreck() {
  if (!S) return;
  const wx = Math.round(S.wx), wy = Math.round(S.wy), jig = S.dig ? Math.round(Math.sin(G.t * 0.9)) : 0;
  RO(wx - 64, wy - 12, 40, 12, '#5f3b23'); RO(wx - 30, wy - 24 + jig, 58, 24, '#8f5c3a'); R(wx - 30, wy - 24 + jig, 58, 3, '#bb8657');
  RO(wx + 24, wy - 14, 34, 14, '#5f3b23'); RO(wx - 10, wy - 34 + jig, 24, 12, '#6a5a50'); R(wx - 10, wy - 34 + jig, 24, 2, '#8a7868');
  RO(wx - 52, wy - 22, 4, 10, '#3d2515'); RO(wx + 40, wy - 26, 4, 12, '#3d2515');
  R(wx - 2, wy - 30 + jig, 6, 4, '#1678a8'); R(wx, wy - 29 + jig, 2, 2, '#38d0ff');
}
const baseBehind = L.drawBehind;
L.drawBehind = function (cx) { if (baseBehind) baseBehind.call(this, cx); if (S) { ctx.save(); ctx.translate(-cx, 0); drawWreck(); ctx.restore(); } };

// the paper scrap: a torn square with a dotted star line and a little red volcano
function drawScrap(x, y, big) {
  x = Math.round(x); y = Math.round(y);
  const w = big ? 14 : 8, h = big ? 11 : 6;
  RO(x - (w >> 1), y - h, w, h, '#f4ecd2'); R(x - (w >> 1), y - h, w, 1, '#ffffff');
  if (big) {
    for (let i = 0; i < 4; i++) R(x - 5 + i * 3, y - 9 + (i % 2) * 2, 1, 1, '#3a6fb0');
    R(x + 1, y - 4, 5, 2, '#c0392b'); R(x + 2, y - 6, 3, 2, '#c0392b'); R(x + 3, y - 7, 1, 1, '#ffb000');
  } else R(x, y - 3, 2, 1, '#c0392b');
}

const scene = {
  start() { L.intro = ORIG; if (ORIG) ORIG.start(); },
  update() {
    if (!S) { L.intro = ORIG; return ORIG ? ORIG.update() : true; }
    const s = S, t = ++s.t, lead = heroes()[0] || G.p;
    if (!s.skipped && t > T.skip && pressed.Enter) { s.skipped = true; return finish(); }
    G.introKeys = {};
    // the freed animals trot in from the left to their spots and wait there, wagging
    for (const a of s.animals) {
      if (t < a.at) continue;
      a.o.t++;
      if (a.o.state === 'walkin') {
        a.o.x = Math.min(a.tx, a.o.x + 1.6); a.o.y = groundAt(a.o.x);
        if (a.o.x >= a.tx) { a.o.state = 'wait'; a.o.t = 0; }
      }
      if (t === T.horn) { a.o.state = 'salute'; a.o.t = 24; }
    }
    // the scrap: the dog fetches it, or the hero walks over to the wreck and finds it
    const sc = s.scrap;
    if (s.dog) {
      const d = s.dog.o;
      if (s.phase === 'go' && t >= s.dog.at) {
        d.state = 'walkin'; d.x = Math.min(s.wx - 40, d.x + 3.2); d.y = groundAt(d.x); d.t++;
        if (d.x >= s.wx - 40) { s.phase = 'sniff'; s.ph = t; s.dig = true; }
      } else if (s.phase === 'sniff') {
        d.state = 'wait'; d.t++;
        if ((t - s.ph) % 14 === 0) Snd.tone('triangle', 900, 700, 0.05, 0.05);
        if (t - s.ph >= T.sniff) { s.phase = 'back'; s.ph = t; s.dig = false; Snd.tone('square', 700, 1000, 0.08, 0.06); }
      } else if (s.phase === 'back') {
        d.state = 'run'; d.t++; d.x = Math.max(lead.x + 16, d.x - 2.6); d.y = groundAt(d.x);
        sc.x = d.x - 10; sc.y = d.y - 8;
        if (d.x <= lead.x + 16) { s.phase = 'drop'; s.ph = t; sc.x = lead.x + 8; sc.y = groundAt(sc.x); Snd.tone('square', 600, 900, 0.05, 0.05); d.state = 'wait'; }
      }
    } else if (s.phase === 'go') {
      const dx = s.wx - 50 - lead.x;
      if (Math.abs(dx) > 3 && t < T.find) G.introKeys = dx > 0 ? { right: true } : { left: true };
      else { s.phase = 'drop'; s.ph = t; sc.x = lead.x + 6; sc.y = groundAt(sc.x); s.dig = false; }
      s.dig = t > 40;
    }
    if (s.phase === 'drop' && t - s.ph === 16) { s.phase = 'held'; s.ph = t; lead.facing = 1; Snd.tone('triangle', 660, 1320, 0.25, 0.06); say('A star map... with a volcano!', 1.1, 1.05); }
    if (t === T.horn) { Snd.tone('sawtooth', 147, 140, 1.1, 0.08); Snd.tone('square', 98, 96, 1.1, 0.05); Snd.tone('sawtooth', 147, 140, 0.9, 0.08, 1.3); lead.facing = -1; }
    if (t >= T.end) return finish();
    return false;
  },
  draw() {
    if (!S) return;
    const s = S, t = s.t, cx = G.cam.x, lead = heroes()[0] || G.p;
    ctx.save(); ctx.translate(-Math.round(cx), 0);
    if (G.t % 9 === 0) G.parts.push({ type: 'smoke', x: s.wx + ((G.t * 7) % 40) - 20, y: s.wy - 30, vx: 0.1, vy: -0.6, life: 60, max: 60, size: 5 });
    if (s.dig && G.t % 5 === 0) G.parts.push({ type: 'debris', x: s.wx - 34 + (G.t % 7), y: s.wy - 4, vx: -0.8 + (G.t % 3) * 0.5, vy: -2, g: 0.2, life: 20, max: 20, size: 2, c: G.t % 10 ? '#5f3b23' : '#8a7868' });
    // the animals (painted facing right while they trot in, as the engine paints them running home)
    const all = s.dog ? [...s.animals, s.dog] : s.animals;
    for (const a of all) {
      const o = a.o;
      if (t < a.at || !POW_KINDS[o.kind]) continue;
      const st = o.state === 'wait' ? 'salute' : o.state, keep = o.state;
      o.state = st === 'walkin' ? 'run' : st;
      if (keep === 'wait') o.t = 60;
      const right = keep === 'walkin' || (a === s.dog && s.phase !== 'back');
      ctx.save();
      if (right) { ctx.translate(2 * Math.round(o.x), 0); ctx.scale(-1, 1); }
      POW_KINDS[o.kind].draw(o);
      ctx.restore();
      o.state = keep;
    }
    // the scrap: in the dog's mouth, on the ground, then held up high
    const sc = s.scrap;
    if (s.phase === 'back' || s.phase === 'drop') drawScrap(sc.x, sc.y, false);
    if (s.phase === 'held') {
      const k = Math.min(1, (t - s.ph) / 8), y = lead.y - 36 - Math.round(8 * k);
      drawScrap(lead.x + 1, y, true);
      for (const sx of [-6, 6]) R(Math.round(lead.x) + sx - 1, y + 1, 2, 9, SKIN);
    }
    ctx.restore();
    if (s.phase === 'held' && t - s.ph < T.bubble) {
      const bx = clamp(Math.round(lead.x - cx) + 6, 96, W - 96), by = Math.round(lead.y) - 80;
      RO(bx - 92, by, 185, 13, '#ffffff'); R(bx - 9, by + 13, 4, 1, '#ffffff'); R(bx - 8, by + 14, 2, 1, '#ffffff');
      text('A STAR MAP... WITH A VOLCANO!', bx + 1, by + 3, '#8a2a1a', 1, 'center', null);
    }
    const k = Math.min(ease(t / 14), 1 - ease((t - T.end + 10) / 10));
    const bh = Math.round(BARS * k);
    if (bh > 0) {
      ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh);
      ctx.fillStyle = '#1c1c2a'; ctx.fillRect(0, bh - 1, W, 1); ctx.fillRect(0, H - bh, W, 1);
      if (t > T.skip && t < T.fade) text('ENTER: SKIP', W - 8, 12, '#9aa3c0', 1, 'right', null);
      if (t >= T.horn && t < T.fade + 20) { ctx.globalAlpha = Math.min(1, (t - T.horn) / 12); text('TOOOOT! THE FERRY IS IN. TIME TO GO!', W / 2, H - bh + 13, '#f4e2b8', 1, 'center', null); ctx.globalAlpha = 1; }
    }
    if (t > T.fade) { ctx.fillStyle = 'rgba(0,0,0,' + clamp((t - T.fade) / 30, 0, 1).toFixed(2) + ')'; ctx.fillRect(0, 0, W, H); }
  }
};

function finish() {
  G.introKeys = {}; L.intro = ORIG; S = null; played = true;
  G.winT = 1;   // the engine turns this into the win screen this same tick
  return true;
}

function start() {
  const lead = heroes()[0] || G.p, boss = G.locks.find(l => l.boss), ax = boss ? boss.at : G.cam.x;
  const wx = Math.min(ax + 420, Math.max(lead.x + 140, ax + 360));
  if (L.intro !== scene) ORIG = L.intro;
  // the freed animals in the order they were met, the dog with the H apart (it fetches the scrap)
  const ids = [...G.freed].filter(i => typeof i === 'number' && LV.pows[i]).sort((a, b) => a - b);
  const animals = [];
  let dog = null, n = 0;
  for (const id of ids) {
    const o = { id: 900 + id, kind: LV.pows[id].kind, x: G.cam.x - 20, y: 0, state: 'walkin', t: 0, item: null };
    if (id === DOG_H) { dog = { o, at: T.enter }; continue; }
    const tx = Math.max(G.cam.x + 24, lead.x - 34 - n * 26);
    animals.push({ o, tx, at: T.enter + 18 + n * 14 }); n++;
  }
  S = { t: 0, wx, wy: groundAt(wx), animals, dog, phase: 'go', ph: 0, dig: false, scrap: { x: wx - 40, y: groundAt(wx - 40) } };
  L.intro = scene; G.intro = true; G.introKeys = {}; G.winT = 0;
  for (const p of heroes()) p.inv = 0;
  G.eb = []; G.markers = [];
}

// one second after MEGA BEAR DOWN! (its blast sets the win timer to 210 frames)
const baseUpdate = L.update;
L.update = function () {
  if (baseUpdate) baseUpdate.call(this);
  if (!S && !played && G.winT > 0 && G.winT <= 210 - T.start && G.state === 'play' && !G.intro && G.locks.some(l => l.boss && l.active)
      && !G.enemies.some(e => e.type === 'megabear' && !e.dead)) start();
};
const baseLoad = L.load;
L.load = function (cp) { S = null; played = false; if (ORIG && L.intro === scene) L.intro = ORIG; baseLoad.call(this, cp); };
globalThis.L2E = { get active() { return !!S; }, get t() { return S ? S.t : -1; }, get phase() { return S ? S.phase : ''; } };
}
