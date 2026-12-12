'use strict';
// =====================================================================================================================
// CUT-SCENE STAGE for proposal pictures. NOT game content: nothing here is in src/manifest.json and nothing here plays.
// It lets a scene file paint a "little cut scene" with the real engine (its font, heroes, robots and scenery), so the
// pictures of a proposal are what the built scene would look like.
//
// Load it after the game, then the scene file(s), then ONE picker that says which scene plays:
//   export RR_GAME=$PWD
//   node tools/harness/harness.mjs render --level 1 --frames 200 --hero 0 --scale 2 \
//     --extra proposals/next-steps/stage.js --extra proposals/next-steps/scenes/<file>.js \
//     --extra proposals/next-steps/pick/<name>.js --out proposals/next-steps/shots/<name>-200.png
// (--frames N = the frame of the scene that is photographed; --level is ignored once a scene plays.)
// A picker is one line:  CUT.play('<name>');
//
// A scene is a list of shots. A shot paints the whole 480x270 picture for a number of frames (60 a second) and shows one
// caption (one or two short lines, capitals, at most 44 characters each so a child reads it in the time it shows):
//   CUT.scene('m1-m2', {
//     tag: 'AFTER MISSION 1',                      // top left, small
//     setup() { CUT.build(1, 4700); },             // optional, runs once: here the real Mission 1 is built at x 4700
//     shots: [
//       { frames: 150, line: 'THE CRAB LEAVES A CHIP WITH A GREEN EYE.', draw(t, k) { CUT.world(); ... } },
//       { frames: 180, line: ['NOW THE ROBOTS ARE AT OUR HOME!', 'BACK TO VIGO HILLS!'], gold: true, draw(t) { ... } },
//     ] });
// draw(t, k): t = frames since this shot began, k = the shot's number. Paint with the engine's helpers (R, RO, text,
// circ, spr, drawHero, drawHeart ... see docs/engine-api.md) and with the stage's helpers below. Deterministic: use
// hsh(n) or the frame number, never Math.random / rand, so the same command gives the same picture.
//
// Stage helpers:
//   CUT.build(mission, x, warm = 90)   build that mission at world x as devStart does (no opening scene, hero unhurt) and
//                                      let it run `warm` frames so the start fade is gone. Call it in setup().
//   CUT.world(o)                       paint the built mission's scenery and things at camera G.cam.x, without the HUD.
//                                      o = { cx, hero: false, robots: false, props: true, pows: true, items: false, front: true }
//   CUT.menu(mission)                  paint that mission's hero-select backdrop over the whole screen (works for every
//                                      mission, needs no build)
//   CUT.hero(k, x, y, o)               paint Ines (k 0) or Mathias (k 1), feet at screen (x, y); o = { facing: 1 | -1,
//                                      pose: 'idle' | 'run' | 'jump' | 'crouch', t, scale, aim: 'fwd' | 'up', weapon }
//   CUT.clue(i, x, y, scale)           paint clue icon i (0 = the green-eye chip ... 7 = the master switch)
//   CUT.ease(t, from, to)              0..1, smooth, while t goes from `from` to `to`
//   CUT.night(a)                       darken the picture painted so far (a 0..1), for night scenes
//   CUT.dotted(x0, y0, x1, y1, k, col) a dotted line from (x0, y0) towards (x1, y1), k = 0..1 of it drawn (map routes)
// The stage paints the cinema bars, the tag, ENTER: SKIP, the caption, the shot pips and an 8-frame fade between shots.
// =====================================================================================================================
var CUT = (() => {
  const scenes = {}, BAR_T = 20, BAR_B = 30;
  let cur = null, t = 0, ready = false, busy = false, u0 = null, d0 = null;
  const total = sc => sc.shots.reduce((a, s) => a + s.frames, 0);
  function shotAt(sc, f) {
    let a = 0;
    for (let k = 0; k < sc.shots.length; k++) { const s = sc.shots[k]; if (f < a + s.frames || k === sc.shots.length - 1) return { s, k, local: f - a }; a += s.frames; }
  }
  function frame(sc, f) {
    const { s, k, local } = shotAt(sc, f), last = k === sc.shots.length - 1;
    ctx.save();
    try { s.draw(local, k, f); } finally { ctx.restore(); ctx.globalAlpha = 1; }
    const a = 1 - Math.min(1, local / 8, last ? 1 : (s.frames - local) / 8);
    if (a > 0) { ctx.fillStyle = 'rgba(0,0,0,' + a.toFixed(2) + ')'; ctx.fillRect(0, 0, W, H); }
    R(0, 0, W, BAR_T, '#0b0d1c'); R(0, BAR_T - 1, W, 1, '#3a4270');
    R(0, H - BAR_B, W, BAR_B, '#0b0d1c'); R(0, H - BAR_B, W, 1, '#3a4270');
    if (sc.tag) text(sc.tag, 10, 7, '#ffe066', 1, 'left', null);
    text('ENTER: SKIP', W - 10, 7, '#8a93b0', 1, 'right', null);
    const line = typeof s.line === 'function' ? s.line(local) : s.line;
    if (line) {
      const lines = [].concat(line);
      for (const l of lines) if (l.length > 44) throw new Error('caption over 44 characters: ' + l);
      lines.forEach((l, i) => text(l, W / 2, H - BAR_B + (lines.length > 1 ? 4 : 10) + i * 12, s.gold && i === lines.length - 1 ? '#ffe066' : '#e8ecff', 1, 'center', null));
    }
    for (let i = 0; i < sc.shots.length; i++) R(Math.round(W / 2 - sc.shots.length * 4 + i * 8), H - 4, 5, 2, i === k ? '#ffe066' : '#3a4270');
  }
  function prepare() {
    if (ready) return;
    busy = true;
    try { if (cur.setup) cur.setup(); } finally { busy = false; }
    ready = true; G.fade = 0; G.banner = null; G.big = null;
  }
  return {
    scenes, total,
    scene(name, def) { if (!def || !def.shots || !def.shots.length) throw new Error('scene ' + name + ' needs shots'); scenes[name] = def; },
    play(name) {
      cur = scenes[name]; if (!cur) throw new Error('no scene ' + name + ' (have: ' + Object.keys(scenes).join(', ') + ')');
      t = 0; ready = false; u0 = update; d0 = window.draw;
      update = function () { if (busy) return u0(); prepare(); G.t++; t++; };
      window.draw = function () { if (busy) return d0(); prepare(); frame(cur, t); };
    },
    build(mission, x, warm = 90) {
      devStart({ level: mission, hero: G.hero, x, god: true, frames: warm });
      G.intro = false; G.banner = null; G.big = null; G.texts = []; G.fade = 0; G.shake = 0;
    },
    world(o = {}) {
      const cx = Math.round(o.cx != null ? o.cx : G.cam.x);
      if (LV.drawBG) LV.drawBG(cx); else { ctx.fillStyle = '#8fc8f0'; ctx.fillRect(-10, -10, W + 20, H + 20); }
      ctx.save(); ctx.translate(-cx, 0);
      if (LV.drawBehind) LV.drawBehind(cx);
      if (LV.drawGround) LV.drawGround(cx);
      if (LV.drawPlat) for (const pl of LV.plats) if (pl.x <= cx + W + 20 && pl.x + pl.w >= cx - 20) LV.drawPlat(pl);
      if (o.props !== false) for (const p of G.props) drawProp(p);
      if (o.pows !== false) for (const p of G.pows) drawPow(p);
      if (o.items) for (const it of G.items) drawItem(it);
      if (o.robots) for (const e of G.enemies) if (e.active) drawEnemy(e);
      if (o.hero) drawPlayer();
      ctx.restore();
      if (o.front !== false && LV.drawFront) LV.drawFront(cx);
      if (o.front !== false && LV.drawOverlay) LV.drawOverlay(cx);
    },
    menu(mission) {
      const L = LEVELS[mission - 1];
      if (mission > 1 && L && L.menuBG) { L.menuBG(); return; }
      const L1 = LEVELS[0], cx = 200;
      L1.drawBG(cx); ctx.save(); ctx.translate(-cx, 0); L1.drawBehind(cx); L1.drawGround(cx); ctx.restore(); L1.drawFront(cx);
    },
    hero(k, x, y, o = {}) {
      const sc = o.scale || 1;
      ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(sc, sc);
      drawHero(HEROES[k ? 1 : 0], 0, 0, o.facing || 1, { pose: o.pose || 'idle', t: o.t != null ? o.t : G.t + k * 16, aim: o.aim || 'fwd', muzzle: o.muzzle || 0, weapon: o.weapon });
      ctx.restore();
    },
    clue(i, x, y, scale = 1) {
      ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(scale, scale); STORY.clueIcon(i, 0, 0, true); ctx.restore();
    },
    ease(f, from, to) { const q = clamp((f - from) / (to - from), 0, 1); return q * q * (3 - 2 * q); },
    night(a) { ctx.fillStyle = 'rgba(8,10,40,' + clamp(a, 0, 1).toFixed(2) + ')'; ctx.fillRect(0, 0, W, H); },
    dotted(x0, y0, x1, y1, k, col = '#ffe066') {
      const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 6));
      for (let i = 0; i <= n * clamp(k, 0, 1); i++) if (i % 2 === 0) R(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 2, 2, col);
    },
  };
})();
