'use strict';
// =====================================================================================================================
// Scene m1-m2 "A GREEN EYE?" (Mission 1 -> Mission 2), proposal pictures on the cut-scene stage (stage.js).
//   shot 0  CLUE MOMENT in Mission 1's base arena: the green-eye chip pops out of the crab's smoke, bounces once and
//           flies into Ines's raised hand; a soft green ring; "WHAT IS THIS?"           (in the game: inside G.winT)
//   shot 1  LINK, Mission 2 loaded: the ria at night, moonlight on the water, the yellow plane flies home right to
//           left, Mathias at the controls, Ines in the lit door with the chip (its green dot blinks once a second)
//   shot 2  Mission 2 at its start, sunrise, all asleep: chimney smoke, the plane parked on the meadow, no hero;
//           two robot eagles glide in high from the right and circle over the horreo -> the held briefing picture
// Reuses: Mission 1's base arena (built), STORY.clueIcon(0) (CUT.clue), the Mission 1 opening's plane sprite (taken
// from PROP_TYPES.l1drop, see planeSprite), Mission 2's world (built), ENEMY_TYPES.eagle.draw, drawHero.
// New art (all below): clue arc + bounce + glow ring + hold-up arm, crab smoke and scrap, moonlight stripes, lit
// windows, the plane flying mirrored with a night tint and a lit door, the plane parked (propellers still).
//
// STAGE NOTE: the stage builds one mission per scene in setup(). The clue moment belongs to Mission 1 (in the game it
// plays while Mission 1 is still loaded) and the link shots to Mission 2 (loaded for the briefing), so this file
// builds lazily, per shot, the world the photographed shot needs (need() below): never two at once, exactly as in the
// game, where the two pieces play on either side of loadLevel.
// =====================================================================================================================
(() => {
  const U0 = update, D0 = draw;            // the game's own update / draw, captured before CUT.play wraps them
  let built = null;
  function need(m, x) {
    const key = m + ':' + x;
    if (built === key) return;
    const u = update, d = window.draw;
    update = U0; window.draw = D0;
    try { CUT.build(m, x, 90); } finally { update = u; window.draw = d; }
    built = key;
    G.fade = 0; G.banner = null; G.big = null; G.texts = []; G.parts = []; G.shake = 0;
  }

  // ---- the plane: the Mission 1 opening's own sprite, taken once from its prop painter ----
  let PLANE = null, PLANE_NIGHT = null;
  function planeSprite() {
    if (PLANE) return PLANE;
    const p0 = G.p, props0 = G.props, intro0 = G.intro, spr0 = spr, keys0 = G.introKeys;
    const fake = { x: G.cam.x + 240, y: 200, weapon: 'pistol', facing: 1, hidden: false, t: 0 };
    ctx.save(); ctx.globalAlpha = 0;
    try {
      G.p = fake; G.props = []; G.intro = true;
      LEVELS[0].intro.start();
      const prop = G.props[0];
      spr = function (s, x, y) { if (s && s.w === 150 && !PLANE) PLANE = s; };
      PROP_TYPES.l1drop.draw(prop);
    } finally {
      spr = spr0; G.p = p0; G.props = props0; G.intro = intro0; G.introKeys = keys0; ctx.restore(); ctx.globalAlpha = 1;
    }
    return PLANE;
  }
  function nightPlane() {
    if (PLANE_NIGHT) return PLANE_NIGHT;
    const P = planeSprite(), c = document.createElement('canvas'); c.width = P.w; c.height = P.h;
    const g = c.getContext('2d'); g.drawImage(P.img, 0, 0);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(14,18,60,0.42)'; g.fillRect(0, 0, P.w, P.h);
    PLANE_NIGHT = { img: c, white: c, w: P.w, h: P.h };
    return PLANE_NIGHT;
  }
  // the plane at half size for far away: each 2x2 block becomes one pixel (outline wins when two of the four are
  // outline, else the commonest colour), so the half-size plane keeps a clean outline instead of a blur
  let PLANE_SMALL = null;
  function smallPlane() {
    if (PLANE_SMALL) return PLANE_SMALL;
    const P = planeSprite(), a = document.createElement('canvas'); a.width = P.w; a.height = P.h;
    const ga = a.getContext('2d'); ga.drawImage(P.img, 0, 0);
    const src = ga.getImageData(0, 0, P.w, P.h).data, w = Math.ceil(P.w / 2), h = Math.ceil(P.h / 2);
    const b = document.createElement('canvas'); b.width = w; b.height = h;
    const gb = b.getContext('2d'), out = gb.createImageData(w, h), d = out.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const cnt = {}, px = [];
      let op = 0, ol = 0;
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
        const sx = x * 2 + i, sy = y * 2 + j;
        if (sx >= P.w || sy >= P.h) continue;
        const k = (sy * P.w + sx) * 4;
        if (src[k + 3] < 128) continue;
        op++;
        const key = src[k] + ',' + src[k + 1] + ',' + src[k + 2];
        if (key === '26,26,38') { ol++; continue; }
        cnt[key] = (cnt[key] || 0) + 1; px.push(key);
      }
      if (op < 2) continue;
      let best = '26,26,38';
      if (ol < 2) { let n = 0; for (const key of px) if (cnt[key] > n) { n = cnt[key]; best = key; } }
      const [r, g, bb] = best.split(',').map(Number), k = (y * w + x) * 4;
      d[k] = r; d[k + 1] = g; d[k + 2] = bb; d[k + 3] = 255;
    }
    gb.putImageData(out, 0, 0);
    PLANE_SMALL = { img: b, white: b, w, h };
    return PLANE_SMALL;
  }
  // a propeller seen from the side (the opening's own drawing); still: two blades, no disc
  function prop(x, cy, r, ph, far, still) {
    if (still) { R(x, cy - r + 2, 1, r * 2 - 3, far ? '#6a7382' : '#3b424d'); R(x, cy - r + 2, 1, 2, '#ffd23f'); R(x, cy + r - 3, 1, 2, '#ffd23f'); return; }
    ctx.fillStyle = far ? 'rgba(226,236,244,0.22)' : 'rgba(240,248,252,0.34)';
    for (let j = -r; j <= r; j++) { const a = Math.abs(j), w = a > r - 2 ? 1 : a > r * 0.55 ? 2 : 3; ctx.fillRect(x - (w >> 1), cy + j, w, 1); }
    const len = Math.max(2, Math.round(r * Math.abs(Math.cos(ph))));
    R(x, cy - len, 1, len * 2 + 1, far ? '#6a7382' : '#3b424d');
    R(x, cy - len, 1, 2, '#ffd23f'); R(x, cy + len - 1, 1, 2, '#ffd23f');
  }
  // the plane at (x, y) = middle of the fuselage, facing 1 (right) or -1; o = { t, night, still, door: hero k, chip }
  function plane(x, y, facing, o) {
    const t = o.t || 0;
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(facing, 1);
    prop(11, -21, 9, t * 1.37 + 0.9, true, o.still);
    const P = o.night ? nightPlane() : planeSprite();
    ctx.drawImage(P.img, -78, -35);
    if (!o.still) {
      // the other hero flies the plane
      const pilot = HEROES[o.pilot != null ? o.pilot : 1];
      ctx.save(); ctx.beginPath(); ctx.rect(19, -27, 22, 18); ctx.clip();
      if (o.night) { R(19, -27, 22, 18, 'rgba(255,214,140,0.25)'); }
      spr(pilot.head, 24, -9 - pilot.head.h + (t % 50 < 6 ? 1 : 0));
      ctx.restore();
    }
    R(35, -25, 3, 1, '#ffffff'); R(38, -24, 2, 1, '#ffffff'); R(22, -20, 1, 3, '#d8f6ff');
    if (o.door != null) {
      // the door is open and lit from inside; the hero stands in it (the opening's door picture)
      R(-40, -12, 14, 18, o.night ? '#e8b866' : '#3b424d'); R(-40, -12, 14, 2, o.night ? '#ffe2a0' : '#56606e');
      ctx.save(); ctx.beginPath(); ctx.rect(-40, -12, 14, 18); ctx.clip();
      const w0 = weaponOf;
      weaponOf = () => ({ drawGun() {}, muzzle: () => [0, 0] });
      try { drawHero(HEROES[o.door], -33, 19, 1, { pose: 'idle', t: 0, aim: 'fwd' }); } finally { weaponOf = w0; }
      ctx.restore();
      if (o.chip) {
        // the chip in the hero's hand, its green eye blinking once a second (a 2-px dot, 22 frames of 60)
        RO(-27, -4, 5, 5, '#26323a'); R(-26, -3, 3, 3, '#e9fbe0'); R(-26, -3, 3, 3, (t % 60) < 22 ? '#6dff7a' : '#3cc23c'); R(-25, -2, 1, 1, '#0b1a0b');
        if ((t % 60) < 22) { ctx.fillStyle = 'rgba(110,255,122,0.25)'; circ(-24.5, -1.5, 5); }
      }
      R(-23, -12, 2, 2, '#6dff7a');   // the jump lamp, green: we are going home
    }
    if (o.gear) {
      // landing gear: a main leg under the near engine, a small tail wheel
      R(3, 18, 2, 9, '#3b424d'); R(5, 18, 1, 9, '#56606e');
      RO(1, 26, 7, 7, '#1c2233'); R(3, 28, 3, 3, '#8a97a8'); R(4, 29, 1, 1, '#3b424d');
      R(-58, 1, 2, 5, '#3b424d'); RO(-60, 6, 4, 4, '#1c2233'); R(-59, 7, 2, 2, '#8a97a8');
    }
    if (!o.still) for (const [px, py, r, ph] of [[61, 1, 14, 0], [17, 15, 11, 1.7]]) prop(px, py, r, t * 1.37 + ph, false);
    else for (const [px, py, r] of [[61, 1, 14], [17, 15, 11]]) prop(px, py, r, 0, false, true);
    ctx.restore();
  }

  // ---- small helpers ----
  const bubble = (bx, by, s) => {
    const w = s.length * 6 + 9;
    RO(bx - (w >> 1), by, w, 13, '#ffffff'); R(bx - (w >> 1), by + 12, w, 1, '#d8dce6');
    R(bx - 4, by + 13, 4, 1, '#ffffff'); R(bx - 3, by + 14, 2, 1, '#ffffff');
    R(bx - 5, by + 13, 1, 1, OUT); R(bx, by + 13, 1, 1, OUT); R(bx - 4, by + 14, 1, 1, OUT); R(bx - 1, by + 14, 1, 1, OUT); R(bx - 3, by + 15, 2, 1, OUT);
    text(s, bx + 1, by + 3, '#2a3a6a', 1, 'center', null);
  };
  // a soft smoke puff column at (x, y): deterministic puffs that rise, grow and thin out
  function smoke(x, y, t, n, col, rise, spread, big = 7, a0 = 0.42) {
    for (let i = 0; i < n; i++) {
      const life = 90, age = (t + i * Math.round(life / n)) % life, k = age / life;
      const sx = x + (hsh(i * 7.3) - 0.5) * spread + Math.sin((t + i * 13) * 0.04) * 3 + k * 8;
      const sy = y - age * rise;
      ctx.fillStyle = col.replace('A', (a0 * (1 - k * k)).toFixed(2));
      circ(Math.round(sx), Math.round(sy), 3 + k * big);
    }
  }
  // the hero holding something up: the game's hero, gun put away, the front arm raised high
  function heroHoldUp(k, x, y, t) {
    const h = HEROES[k], w0 = weaponOf;
    ctx.save(); ctx.translate(Math.round(x), Math.round(y));
    weaponOf = () => ({ drawGun() {}, muzzle: () => [0, 0] });
    try { drawHero(h, 0, 0, 1, { pose: 'idle', t: 0, aim: 'up' }); } finally { weaponOf = w0; }
    const ty = -21;
    RO(2, ty - 8, 3, 10, h.out); R(2, ty - 8, 1, 10, h.outD); RO(2, ty - 11, 4, 3, SKIN);
    ctx.restore();
  }

  // ---- shot 0: the clue moment in the base arena ----
  const CAM1 = 4620, HX = 200;
  function shotClue(t) {
    need(1, 4950);
    G.door = 1; G.t = 4000 + t;
    CUT.world({ cx: CAM1, robots: false });
    const gy = groundAt(CAM1 + HX), cx0 = 330, cy0 = gy - 30;
    // where the crab was: a scorched patch, scrap and smoke
    ctx.fillStyle = 'rgba(20,14,14,0.45)'; ctx.beginPath(); ctx.ellipse(cx0, gy - 1, 60, 4, 0, 0, Math.PI * 2); ctx.fill();
    smoke(cx0 - 26, gy - 6, t, 9, 'rgba(120,112,128,A)', 0.7, 14, 10, 0.55);
    smoke(cx0 + 18, gy - 4, t + 30, 9, 'rgba(150,140,156,A)', 0.6, 16, 9, 0.5);
    smoke(cx0 - 2, gy - 8, t + 17, 10, 'rgba(175,166,182,A)', 0.85, 10, 12, 0.5);
    // what is left of the MEGA CRAB (its own reds and steels): a cracked shell plate, a claw tip, a leg, bolts
    {
      const RD = ['#3a0f0c', '#8a2a20', '#d4473b', '#ff7b6b'], ST = ['#252d38', '#5d6d7e', '#95a5a6'];
      const bx = cx0 - 34, by = gy;
      // shell plate, tipped on its side
      ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(bx - 1, by); ctx.lineTo(bx + 4, by - 9); ctx.lineTo(bx + 20, by - 11); ctx.lineTo(bx + 27, by); ctx.fill();
      ctx.fillStyle = RD[2]; ctx.beginPath(); ctx.moveTo(bx + 1, by - 1); ctx.lineTo(bx + 5, by - 8); ctx.lineTo(bx + 19, by - 10); ctx.lineTo(bx + 25, by - 1); ctx.fill();
      R(bx + 6, by - 8, 12, 1, RD[3]); R(bx + 3, by - 2, 21, 1, RD[1]); R(bx + 11, by - 7, 1, 5, RD[0]); R(bx + 12, by - 5, 3, 1, RD[0]);
      R(bx + 8, by - 5, 2, 2, '#f4d03f'); R(bx + 18, by - 5, 2, 2, '#f4d03f');
      // claw tip, open, lying on the floor
      const cx = cx0 + 30;
      RO(cx, by - 5, 12, 5, RD[2]); R(cx, by - 5, 12, 1, RD[3]); RO(cx + 12, by - 9, 3, 6, RD[2]); RO(cx + 12, by - 3, 5, 3, RD[1]);
      R(cx + 2, by - 3, 8, 1, RD[1]);
      // a bent leg and loose bolts
      RO(cx0 + 2, by - 3, 14, 3, ST[1]); R(cx0 + 2, by - 3, 14, 1, ST[2]); RO(cx0 + 14, by - 8, 3, 6, ST[1]);
      for (const ux of [-50, -14, 20, 48, 56]) RO(cx0 + ux, by - 2, 2, 2, ST[2]);
    }
    // embers drifting up (steady little sparks, no blinking)
    for (let i = 0; i < 8; i++) {
      const age = (t * 0.8 + i * 19) % 90, ex = cx0 - 36 + Math.round(hsh(i * 4.1) * 72) + Math.round(Math.sin((age + i * 7) * 0.08) * 3);
      if (age < 70) R(ex, Math.round(gy - 6 - age * 0.9), 1, 1, i % 2 ? '#ffb52e' : '#ff7a3a');
    }
    // the chip: out of the smoke (t 10), up and over, a bounce on the floor (t 52), into the raised hand (t 84)
    const hand = { x: HX + 4, y: gy - 33 };
    let px, py, sc = 3, held = false;
    if (t < 10) { px = cx0; py = cy0 + 10; sc = 0; }
    else if (t < 52) { const u = (t - 10) / 42; px = cx0 + (262 - cx0) * u; py = cy0 - 4 - 90 * u + 102 * u * u; }
    else if (t < 84) { const u = (t - 52) / 32; px = 262 + (hand.x - 262) * u; py = (gy - 8) * (1 - u) + (hand.y - 14) * u - 46 * Math.sin(u * Math.PI); }
    else { px = hand.x; py = hand.y - 14 + Math.sin((t - 84) * 0.08) * 1; held = true; sc = 2; }
    if (!held && t >= 10) sc = 3 - CUT.ease(t, 60, 84);
    const raise = t >= 74;
    if (raise) heroHoldUp(0, HX, gy, t); else CUT.hero(0, HX, gy, { pose: 'idle', facing: 1, aim: 'fwd', t: 0 });
    if (sc > 0) {
      // the soft green ring (glow) under the chip, gently breathing, never flashing
      const r = (held ? 20 : 15) + Math.sin(t * 0.09) * 2;
      ctx.fillStyle = 'rgba(110,255,122,0.16)'; circ(Math.round(px), Math.round(py), r);
      ctx.fillStyle = 'rgba(110,255,122,0.22)'; circ(Math.round(px), Math.round(py), r * 0.7);
      const s = Math.round(sc * 2) / 2;
      CUT.clue(0, px - 7 * s, py - 7 * s, s);
    }
    if (t >= 52 && t < 62) { const k = (t - 52) / 10; ctx.fillStyle = 'rgba(200,200,190,' + (0.5 * (1 - k)).toFixed(2) + ')'; circ(262 - 6 - k * 6, gy - 3, 2 + k * 2); circ(262 + 6 + k * 6, gy - 3, 2 + k * 2); }
    if (t >= 96) bubble(HX - 6, gy - 82 - (t < 100 ? 100 - t : 0), 'WHAT IS THIS?');
  }

  // ---- shot 1: home through the night ----
  function shotNight(t, k, f) {
    need(2, 300);
    G.t = 5000 + f;
    CUT.world({ cx: 0, robots: false, hero: false });
    CUT.night(0.6);
    { // a deeper blue high in the sky, so the day's sky reads as night
      const g = ctx.createLinearGradient(0, 20, 0, 130);
      g.addColorStop(0, 'rgba(10,16,64,0.45)'); g.addColorStop(1, 'rgba(10,16,64,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 20, W, 110);
    }
    // the moon and its light on the ria
    // (the moon sits where the morning sun is painted, so the sun's glow becomes its halo and its glitter path on
    // the ria becomes moonlight)
    const mx = 330, my = 62;
    ctx.fillStyle = 'rgba(190,206,255,0.10)'; circ(mx, my, 30);
    ctx.fillStyle = 'rgba(200,214,255,0.14)'; circ(mx, my, 20);
    ctx.fillStyle = '#eef2ff'; circ(mx, my, 11); ctx.fillStyle = '#cdd5f0'; circ(mx + 4, my - 3, 2.5); circ(mx - 4, my + 3, 2); circ(mx + 2, my + 5, 1.2);
    // moonlight stripes on the water: short bright dashes that drift and shimmer, wider toward us
    for (let i = 0; i < 11; i++) {
      const y = 130 + Math.round(i * 2.6), w = 8 + i * 2.6 + Math.round(Math.sin((t + i * 11) * 0.06) * 3);
      const x = mx - w / 2 + Math.round(Math.sin((t * 0.6 + i * 23) * 0.05) * (2 + i * 0.6));
      ctx.fillStyle = 'rgba(232,238,255,' + (0.8 - i * 0.04).toFixed(2) + ')'; ctx.fillRect(Math.round(x), y, Math.round(w * 0.45), 1); ctx.fillRect(Math.round(x + w * 0.6), y, Math.round(w * 0.4), 1);
    }
    // stars
    for (let i = 0; i < 26; i++) { const sx = Math.round(hsh(i * 2.7) * W), sy = 22 + Math.round(hsh(i * 9.1) * 60); R(sx, sy, 1, 1, (i + (t >> 4)) % 7 ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.35)'); }
    // the far town on the ria has its lights on (steady, warm)
    for (let i = 0; i < 34; i++) {
      const lx = 322 + Math.round(hsh(i * 3.7 + 1) * 132), ly = 104 + Math.round(hsh(i * 5.3 + 2) * 18);
      R(lx, ly, 1, 1, i % 3 ? 'rgba(255,214,130,0.85)' : 'rgba(255,240,190,0.7)');
    }
    // home: the house windows are lit
    for (const wx of [64, 141]) { R(wx, 132, 15, 13, 'rgba(255,196,104,0.78)'); R(wx + 7, 132, 1, 13, 'rgba(60,40,30,0.7)'); R(wx, 138, 15, 1, 'rgba(60,40,30,0.7)'); }
    ctx.fillStyle = 'rgba(255,190,100,0.10)'; circ(71, 139, 16); circ(148, 139, 16);
    // the plane, right to left, a little bob
    const x = 560 - t * 3.3, y = 96 + Math.sin(t * 0.07) * 2;
    for (let i = 0; i < 6; i++) { const age = (t % 6) + i * 6, a = 0.25 * (1 - age / 40); if (a <= 0) continue; ctx.fillStyle = 'rgba(220,226,255,' + a.toFixed(2) + ')'; circ(Math.round(x + 18 + age * 3.3), Math.round(y - 21 + age * 0.05), 1.5 + age * 0.06); circ(Math.round(x + 18 + age * 3.3), Math.round(y + 15), 1.5 + age * 0.06); }
    plane(x, y, -1, { t, night: true, door: 0, chip: true, pilot: 1 });
  }

  // ---- shot 2: home at sunrise, but look up there ----
  function eagle(x, y, facing, t, i) {
    ENEMY_TYPES.eagle.draw({ x, y, facing, state: 'enter', st: 0, t: t + i * 40, glide: true, flap: 0, hitT: 0, cry: 0, pieces: null });
  }
  const PARK = [392, 176];   // the parked plane's main wheel on the far terrace (screen = world, camera at 0)
  function shotSunrise(t, k, f) {
    need(2, 300);
    G.t = 300 + t; G.introDoor = 0;   // the clouds where Mission 2's opening has them: the low sun shows
    CUT.world({ cx: 0, robots: false, hero: false, front: false });
    // the plane parked small on the far terrace by the ria (behind the foreground: drawFront comes after it),
    // propellers still, wheels down
    {
      const S = smallPlane(), x = PARK[0], y = PARK[1];
      spr(S, x - 39, y - 17 - 16);
      ctx.fillStyle = 'rgba(30,50,30,0.28)'; ctx.fillRect(x - 30, y, 58, 1); ctx.fillRect(x - 24, y + 1, 46, 1);
      R(x - 7, y - 5, 1, 3, '#3b424d'); RO(x - 9, y - 3, 3, 3, '#1c2233'); R(x - 8, y - 2, 1, 1, '#8a97a8');
      R(x + 24, y - 9, 1, 7, '#3b424d'); RO(x + 23, y - 3, 3, 3, '#1c2233'); R(x + 24, y - 2, 1, 1, '#8a97a8');
      R(x + 31, y - 23, 1, 14, '#3b424d'); R(x + 31, y - 23, 1, 2, '#ffd23f'); R(x + 31, y - 11, 1, 2, '#ffd23f');
    }
    if (LV.drawFront) LV.drawFront(0);
    if (LV.drawOverlay) LV.drawOverlay(0);
    // the eagles: from frame 60, gliding in high from the right, then circling over the horreo
    // each on its own ring: the near one low over the horreo, the far one wider and higher, half a turn apart
    const RINGS = [{ cx: 220, cy: 70, rx: 54, ry: 12, a0: 0 }, { cx: 268, cy: 46, rx: 92, ry: 10, a0: 2.6 }];
    for (let i = 0; i < 2; i++) {
      const s = t - 60 - i * 28, rg = RINGS[i], inT = 90;
      if (s < 0) continue;
      const ex = rg.cx + rg.rx * Math.cos(rg.a0), ey = rg.cy - rg.ry * Math.sin(rg.a0);
      let x, y, fc;
      if (s < inT) { const u = CUT.ease(s, 0, inT * 1.6) / CUT.ease(inT, 0, inT * 1.6); x = 540 + i * 20 + (ex - 540 - i * 20) * u; y = 34 + i * 6 + (ey - 34 - i * 6) * u; fc = -1; }
      else { const a = rg.a0 + (s - inT) * 0.024; x = rg.cx + rg.rx * Math.cos(a); y = rg.cy - rg.ry * Math.sin(a); fc = Math.sin(a) > 0 ? -1 : 1; }
      eagle(x, y, fc, t, i);
    }
    // sunrise glaze: warm at the top, a little dim at the bottom (the world's own chimney smoke keeps rising)
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(255,128,80,0.26)'); g.addColorStop(0.55, 'rgba(255,170,110,0.10)'); g.addColorStop(1, 'rgba(40,30,70,0.16)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // the held picture: the briefing
    const a = CUT.ease(t, 140, 160);
    if (a > 0) {
      ctx.globalAlpha = a;
      text('MISSION 2', 14, 30, '#ffe066', 1, 'left');
      text('VIGO HILLS', 14, 42, '#ffffff', 2, 'left');
      ctx.globalAlpha = 1;
    }
    if (t >= 170 && Math.floor(G.t / 25) % 2 === 0) text('ENTER: GO!', W - 12, H - 42, '#ffe066', 1, 'right');
  }

  CUT.scene('m1-m2', {
    tag: 'AFTER MISSION 1',
    shots: [
      { frames: 150, line: 'A GREEN EYE?', draw: shotClue },
      { frames: 180, line: 'WE FLY HOME THROUGH THE NIGHT.', draw: shotNight },
      { frames: 210, line: ['HOME AT SUNRISE. BUT LOOK UP THERE!', 'SAVE THE ANIMALS!'], gold: true, draw: shotSunrise },
    ] });
})();
