'use strict';
// =====================================================================================================================
// Mission 1's closing scene (upgrade 2026-12, design proposals/next-steps/designs/upgrade-m1.json), about 7 s after
// the MEGA CRAB's last blast; Enter skips after 30 frames (the host's Enter in co-op).
//   A small chip with a green eye bounces out of the wreck and lands in front of the hero, who walks over, picks it up
//   and holds it high: A GREEN EYE?. The three cages in the arena's back wall open and the prisoners run out to the
//   left (THANK YOU!). The yellow plane from the opening flies over and lowers a rope ladder, the radio says ROBOTS IN
//   VIGO HILLS! COME HOME!, the heroes grab the ladder, the plane carries them off and the picture fades to MISSION
//   COMPLETE.
// How it is built: the engine's scripted-keys mode (G.intro with G.introKeys, as the opening uses) walks the heroes
// and keeps everything harmless; LV.intro is swapped for this scene while it runs. Nothing here uses rand().
// Also here: the three barred cages (bays 02-04 of the arena wall, x 4714-4914), whose prisoners duck at a stomp and
// cheer once the crab is in its last act.
// =====================================================================================================================
{
const L = LEVELS[0], Math = globalThis.Math;
const { POW_HEAD } = L1K;
const CAGES = [4714, 4794, 4874], CAGE_W = 40, CAGE_Y = 186, CAGE_H = 40;   // left edges, in the bays after 02, 03, 04
const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const BARS = 33;
let S = null, cageOpen = 0, ORIG = null;   // ORIG: the opening scene, put back when this one ends

const heroes = () => missionPlayers().filter(p => !p.dead);
const heroOf = p => HEROES[p === G.p ? G.hero : 1 - G.hero];

// ---- the cages (drawn on the wall, behind the fight) -----------------------------------------------------------------
function drawCages(cx) {
  if (cx + W < CAGES[0] - 10 || cx > CAGES[2] + CAGE_W + 10) return;
  const crab = G.enemies.find(e => e.type === 'crab' && !e.dead);
  const duck = G.shake > 3 && !S, cheer = !!S || (crab && crab.act >= 3);
  CAGES.forEach((x, i) => {
    const y = CAGE_Y, gate = Math.round(cageOpen * (CAGE_H - 4));
    // the cell: dark inside, a steel frame with bolts
    RO(x - 2, y - 2, CAGE_W + 4, CAGE_H + 4, '#3a3f4a'); R(x - 2, y - 2, CAGE_W + 4, 1, '#5d6673');
    R(x, y, CAGE_W, CAGE_H, '#120e16'); R(x, y, CAGE_W, 3, '#1e1824');
    for (const bx of [x - 1, x + CAGE_W]) for (const by of [y, y + CAGE_H - 2]) R(bx, by, 1, 1, '#8a94a3');
    // the prisoner (gone once the cage is open and he has run out)
    if (!S || !S.out) {
      const px = x + 14 + (i % 2) * 6, k = Math.floor(G.t / 20 + i * 7);
      const dy = duck ? 8 : cheer ? -(k % 2) * 2 : 0;
      RO(px - 1, y + 26 + dy, 12, 14 - Math.max(0, dy), '#f2efe6'); R(px - 1, y + 26 + dy, 2, 14 - Math.max(0, dy), '#c9c3b3');
      spr(POW_HEAD, px - 1, y + 14 + dy);
      if (cheer && !duck) { R(px - 4, y + 14 + dy - (k % 2), 2, 10, SKIN); R(px + 13, y + 14 + dy - ((k + 1) % 2), 2, 10, SKIN); }
      else { R(px - 3, y + 27 + dy, 2, 6, SKIN); R(px + 12, y + 27 + dy, 2, 6, SKIN); }
    }
    // the bars: a gate that rises into the frame
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, CAGE_W, CAGE_H); ctx.clip();
    for (let bx = x + 3; bx < x + CAGE_W; bx += 6) { R(bx, y - gate, 2, CAGE_H, '#6a7482'); R(bx, y - gate, 1, CAGE_H, '#a8b2bf'); }
    R(x, y + 12 - gate, CAGE_W, 2, '#6a7482'); R(x, y + CAGE_H - 8 - gate, CAGE_W, 2, '#6a7482');
    ctx.restore();
    R(x - 2, y - 4, CAGE_W + 4, 3, '#2a2e36');
    // a lock lamp over the cage: red, green once open
    R(x + CAGE_W / 2 - 2, y - 8, 4, 3, cageOpen > 0 ? '#58d26a' : '#a82a22');
  });
}
// the crab's wreck: a heap of red shell plates, smoking (behind the heroes)
function drawWreck() {
  if (!S) return;
  const wx = Math.round(S.wx), wy = Math.round(S.wy);
  RO(wx - 50, wy - 10, 30, 10, '#7a221c'); RO(wx - 24, wy - 16, 46, 16, '#a8322a'); R(wx - 24, wy - 16, 46, 3, '#d0453a');
  RO(wx + 20, wy - 9, 28, 9, '#7a221c'); RO(wx - 8, wy - 26, 18, 10, '#5d6d7e'); R(wx - 8, wy - 26, 18, 2, '#95a5a6');
  RO(wx - 40, wy - 18, 3, 9, '#3b424d'); RO(wx + 30, wy - 20, 3, 11, '#3b424d');
  R(wx + 2, wy - 22, 4, 2, '#2a3340');
}
const baseBehind = L.drawBehind;
L.drawBehind = function (cx) { baseBehind(cx); drawCages(cx); drawWreck(); };

// ---- the plane (the opening's sprite) and the ladder ---------------------------------------------------------------------
function drawPlane(px, py, t) {
  const I = L1I;
  I.propeller(px + I.FARPROP[0], py + I.FARPROP[1], I.FARPROP[2], t * 1.37 + I.FARPROP[3], true);
  spr(I.PLANE, px - I.POX, py - I.POY);
  // the pilot: the other hero alone, a freed prisoner in co-op
  ctx.save(); ctx.beginPath(); ctx.rect(px + 19, py - 27, 22, 18); ctx.clip();
  const head = G.p2 ? POW_HEAD : HEROES[1 - G.hero].head;
  spr(head, px + 24, py - 9 - head.h + (t % 50 < 6 ? 1 : 0));
  ctx.restore();
  R(px + 35, py - 25, 3, 1, '#ffffff'); R(px + 38, py - 24, 2, 1, '#ffffff');
  R(px - 23, py - 12, 2, 2, '#6dff7a');
  for (const [x, y, r, ph] of I.PROPS) I.propeller(px + x, py + y, r, t * 1.37 + ph, false);
}
const ladderTop = (px, py) => [px - 33, py + 8];
function drawLadder(x, y0, len) {
  if (len <= 0) return;
  R(x - 6, y0, 1, len, '#8a6a3a'); R(x + 5, y0, 1, len, '#8a6a3a');
  for (let y = y0 + 6; y < y0 + len; y += 7) { R(x - 6, y, 12, 2, '#c49a5a'); R(x - 6, y + 1, 12, 1, '#8a6a3a'); }
}

// ---- the timeline ------------------------------------------------------------------------------------------------------
const T = { land: 44, walkBy: 140, bubble: 80, cages: 40, out: 62, plane: 70, fly: 120, drop: 190, dropT: 30, walk2: 220, grabBy: 310, fade: 70, skip: 30 };

const scene = {
  // a scene left behind by a quit to the title: the opening takes over again
  start() { L.intro = ORIG; if (ORIG) ORIG.start(); },
  update() {
    if (!S) { L.intro = ORIG; return ORIG ? ORIG.update() : true; }
    const s = S, t = ++s.t, lead = heroes()[0] || G.p;
    if (!s.skipped && t > T.skip && pressed.Enter) { s.skipped = true; return finish(); }
    G.introKeys = {};
    // the chip: a hop out of the wreck to the spot in front of the hero, one small bounce, then it lies there
    const c = s.chip;
    if (!c.held) {
      if (t <= T.land) { const u = t / T.land; c.x = c.x0 + (c.tx - c.x0) * u; c.y = c.y0 + (c.ty - c.y0) * u - Math.sin(u * Math.PI) * 60; }
      else if (t <= T.land + 12) { const u = (t - T.land) / 12; c.x = c.tx; c.y = c.ty - Math.sin(u * Math.PI) * 8; }
      else { c.x = c.tx; c.y = c.ty; }
      if (t === T.land || t === T.land + 12) Snd.tone('square', 900, 1200, 0.05, 0.04);
      // the heroes walk over to it
      if (t > T.land + 12) {
        const dx = c.x - lead.x;
        if (Math.abs(dx) > 3) G.introKeys = dx > 0 ? { right: true } : { left: true };
        if (Math.abs(dx) <= 3 || t >= T.walkBy) { c.held = true; s.pick = t; lead.facing = 1; Snd.tone('triangle', 660, 1320, 0.25, 0.06); }
      }
    }
    if (s.pick) {
      const u = t - s.pick;
      if (u === T.cages) Snd.noise(0.4, 0.12, 500);
      cageOpen = clamp((u - T.cages) / 20, 0, 1);
      if (u === T.out) {
        s.out = true;
        CAGES.forEach((x, i) => {
          const px = x + 18 + (i % 2) * 6;
          G.pows.push({ kind: 'human', id: 'cage' + i, x: px, y: groundAt(px), state: 'free', t: i * 8, item: null });
          G.texts.push({ x: px, y: groundAt(px) - 44 - i * 6, s: 'THANK YOU!', t: 80, c: '#ffe066' });
        });
        Snd.freed(); say('Thank you!', 1.3, 1.1);
      }
      if (u === T.plane) { s.planeT = 0; Music.play(L.music); }
      if (u === T.drop) { Snd.tone('sawtooth', 300, 200, 0.3, 0.04); say('Robots in Vigo Hills! Come home!', 1.1, 1.05); }
      // to the ladder; a hero who reaches it climbs on (hidden here, painted on the ladder below)
      if (u >= T.walk2 && !s.up) {
        const lx = s.lx;
        for (const p of heroes()) if (!p.hidden && Math.abs(p.x - lx) <= 4) { p.hidden = true; s.climb.push(p); Snd.jump(); }
        const walker = heroes().find(p => !p.hidden);
        if (walker) { const dx = lx - walker.x; G.introKeys = dx > 0 ? { right: true } : { left: true }; }
        if (!walker || u >= T.grabBy) {
          for (const p of heroes()) if (!p.hidden) { p.hidden = true; s.climb.push(p); }
          s.up = t;
        }
      }
    }
    if (s.planeT != null) s.planeT++;
    if (s.up && t >= s.up + T.fade) return finish();
    return false;
  },
  draw() {
    if (!S) return;
    const s = S, t = s.t, cx = G.cam.x, c = s.chip;
    ctx.save(); ctx.translate(-Math.round(cx), 0);
    if (G.t % 9 === 0) G.parts.push({ type: 'smoke', x: s.wx + ((G.t * 7) % 40) - 20, y: s.wy - 24, vx: -0.1, vy: -0.6, life: 60, max: 60, size: 5 });
    // the chip with its green eye (a slow pulse: one change every 32 frames)
    const lead = heroes()[0] || G.p;
    let chx = c.x, chy = c.y;
    if (c.held) { chx = lead.x + 1; chy = lead.y - 44 - (t - s.pick < 8 ? 8 - (t - s.pick) : 0); }
    if (!s.up) {
      const x = Math.round(chx), y = Math.round(chy);
      RO(x - 5, y - 7, 10, 7, '#2a3340'); R(x - 5, y - 7, 10, 1, '#4a5768');
      for (let i = 0; i < 3; i++) { R(x - 4 + i * 3, y, 1, 2, '#c8a64a'); R(x - 4 + i * 3, y - 9, 1, 2, '#c8a64a'); }
      const on = Math.floor(G.t / 32) % 2;
      R(x - 2, y - 5, 4, 3, on ? '#6dff7a' : '#2e9a3e'); R(x - 1, y - 5, 1, 1, '#d8ffd8');
      if (c.held) { for (const sx of [-6, 6]) R(Math.round(lead.x) + sx - 1, y + 1, 2, 10, SKIN); }
    }
    // the plane flies in from the left, slows over the ladder spot, then carries the heroes off up and to the right
    if (s.planeT != null) {
      const u = s.planeT, tx = s.lx + 33;
      let px = cx - 100 + (tx - (cx - 100)) * ease(u / T.fly), py = 68 + Math.sin(u * 0.07) * 1.5;
      if (s.up) { const k = t - s.up; px = tx + k * k * 0.06 + k * 0.5; py -= k * k * 0.02; }
      px = Math.round(px); py = Math.round(py);
      const [lx, ly] = ladderTop(px, py), du = s.pick ? t - s.pick - T.drop : -1;
      const len = du < 0 ? 0 : Math.round((G.p.y - 6 - ly) * ease(du / T.dropT));
      drawLadder(lx, ly, len);
      // the heroes on the ladder, one above the other, looking up
      s.climb.forEach((p, i) => {
        const k = s.up ? Math.min(14, (t - s.up) >> 1) : 0;
        drawHero(heroOf(p), lx + (i ? 3 : -2), ly + len - 2 - i * 26 - k, i ? -1 : 1, { pose: 'jump', t: G.t, aim: 'up', weapon: p.weapon });
      });
      drawPlane(px, py, G.t);
    }
    ctx.restore();
    // A GREEN EYE?
    if (c.held && t - s.pick < T.bubble) {
      const bx = Math.round(lead.x - cx) + 6, by = Math.round(lead.y) - 78;
      RO(bx - 40, by, 81, 13, '#ffffff'); R(bx - 9, by + 13, 4, 1, '#ffffff'); R(bx - 8, by + 14, 2, 1, '#ffffff');
      text('A GREEN EYE?', bx + 1, by + 3, '#2a6a3a', 1, 'center', null);
    }
    // letterbox bars, the radio line in the bottom bar, the skip hint
    const k = Math.min(ease(t / 14), s.up ? 1 - ease((t - s.up - T.fade + 20) / 20) : 1);
    const bh = Math.round(BARS * k);
    if (bh > 0) {
      ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh);
      ctx.fillStyle = '#1c1c2a'; ctx.fillRect(0, bh - 1, W, 1); ctx.fillRect(0, H - bh, W, 1);
      const du = s.pick ? t - s.pick - T.drop : -1;
      if (du >= 0) {
        ctx.globalAlpha = Math.min(1, du / 12);
        const head = G.p2 ? POW_HEAD : HEROES[1 - G.hero].head, tx = W / 2 - 104, ty = H - bh + 11;
        spr(head, tx, ty - 3);
        text('ROBOTS IN VIGO HILLS! COME HOME!', tx + 18, ty + 2, '#f4e2b8', 1, 'left', null);
        ctx.globalAlpha = 1;
      }
      if (t > T.skip && !s.up) text('ENTER: SKIP', W - 8, 12, '#9aa3c0', 1, 'right', null);
    }
    // the fade to MISSION COMPLETE
    if (s.up && t > s.up + T.fade - 30) { ctx.fillStyle = 'rgba(0,0,0,' + clamp((t - s.up - T.fade + 30) / 30, 0, 1).toFixed(2) + ')'; ctx.fillRect(0, 0, W, H); }
  }
};

function finish() {
  for (const p of heroes()) p.hidden = true;   // they flew home (new heroes are made for the next mission)
  G.introKeys = {}; L.intro = ORIG; S = null;
  G.winT = 1;                                  // the engine turns this into the win screen this same tick
  return true;
}

globalThis.L1E = {
  start(e) {
    e.dead = true; G.eb = []; G.markers = [];
    Music.stop();
    const lead = heroes()[0] || G.p;
    const wx = e.x - 20, tx = clamp(lead.x + 34, G.cam.x + 40, wx - 80);
    if (L.intro !== scene) ORIG = L.intro;
    S = { t: 0, wx, wy: groundAt(wx), climb: [], pick: 0, out: false, up: 0, planeT: null,
      chip: { x0: e.x - 40, y0: e.y - 60, tx, ty: groundAt(tx) - 1, x: e.x - 40, y: e.y - 60, held: false },
      lx: Math.max(G.cam.x + 70, tx - 70) };
    L.intro = scene; G.intro = true; G.introKeys = {}; G.winT = 0;
  },
  load() { S = null; cageOpen = 0; if (ORIG && L.intro === scene) L.intro = ORIG; },
  get active() { return !!S; }
};
}
