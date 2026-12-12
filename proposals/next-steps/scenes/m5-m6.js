'use strict';
// =====================================================================================================================
// CUT SCENE 5 > 6: "HE GOT AWAY!" (proposal pictures, not game content). Three shots, 540 frames (9 s):
//   1 CLUE MOMENT on Mission 5's bridge (the real arena, camera 5920, the real flattened MEGA OGGLE: the boss is killed in
//     setup() and its own dying show is run to frame 146, just before MEGA OGGLE DOWN!). A hatch pops, CAPTAIN OGGLE
//     (M8.captain, panic) jumps into a little green escape pod by the window, it zooms off past the Earth on a green
//     streak; his CAPTAIN'S LOG clatters onto the deck and hops into the hero's hand; two cows look up.
//   2 LINK close-up: the log drawn big over Mission 5's menu still at night; its screen flips through four boss
//     thumbnails (crab, bear, whale shark, octopus), each with the same green Oggle eye.
//   3 Mission 6's moonlit still: the ship's engine falls on a green trail into the mountainside, the MINI UFO (its real
//     painter, RIDES.miniufo.draw) follows it down with a cow in its beam, two red eyes open in the dark of the cave and
//     three robot bats (ENEMY_TYPES.caveRobotBat.draw) carry the green glow inside. Held: MISSION 6 / CLOCKFANG CAVERN.
// New art painted here: the flying escape pod, the hatch lid, the four 20-px boss thumbnails, the engine block, the eyes.
// Deterministic: hsh() and frame numbers only.
// =====================================================================================================================
{
  const GR = ['#0c2b1c', '#12502a', '#1c7a34', '#2fae44', '#62d64f', '#a8f070', '#e6ffc2'];      // Mission 5's alien green
  const SH = ['#0e0c1e', '#17152e', '#222244', '#30345f', '#444e82', '#6272ab', '#8fa2d2', '#c3d0ee'];   // ship steel
  const BEAM = '#9dff4a', BEAML = '#eaffc8', OUTC = '#0b0a14';
  const DECK = 218;
  let BOSS = null, T0 = 0;

  // ---- small helpers -----------------------------------------------------------------------------------------------
  // a filled ellipse made of whole-pixel rows (crisp at scale 1)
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

  CUT.scene('m5-m6', {
    tag: 'AFTER MISSION 5',
    setup() {
      // the real bridge: the boss lock at camera 5920, MEGA OGGLE comes down; it is beaten and its own show runs until
      // the cows have flattened it (frame 146 of 150: just before MEGA OGGLE DOWN!)
      CUT.build(5, 6200, 320);
      BOSS = G.enemies.find(e => e.type === 'megaoggle');
      if (BOSS) {
        BOSS.inv = false; killEnemy(BOSS);
        for (let i = 0; i < 146; i++) update();
        BOSS.cows = []; BOSS.words = []; BOSS.cap = null; T0 = BOSS.t;
      }
      G.parts = []; G.texts = []; G.big = null; G.banner = null;
    },
    shots: [
      // ---------------------------------------------------------------------------------------------------------------
      { frames: 150, line: 'HE GOT AWAY!', draw(t) {
        const HX = 176;                                     // the hero, left of the wreck
        if (BOSS) { BOSS.t = T0 + t; BOSS.wob = t < 8 ? 0.25 : Math.max(0, 1 - (t - 8) / 40); }
        CUT.world({ cx: 5920, robots: true, hero: false, front: false });
        // the hatch on the flat MEGA OGGLE pops (frame 8): a dark hole, its lid spins away, smoke
        const HTX = 372, HTY = 160;
        if (t >= 8) { ell(HTX, HTY, 10, 3.6, OUTC); ell(HTX, HTY, 9, 2.6, '#06100c'); R(HTX - 6, HTY + 2, 12, 1, GR[1]); glowAt(HTX, HTY - 2, 10, BEAM, 0.25); }
        else { ell(HTX, HTY, 10, 3.6, OUTC); ell(HTX, HTY, 9, 2.6, GR[3]); R(HTX - 5, HTY - 2, 7, 1, GR[5]); R(HTX - 1, HTY - 3, 2, 1, SH[6]); }
        if (t >= 8 && t < 60) {
          const u = t - 8, lx = HTX + u * 2.2, ly = HTY - 2 - u * 3.4 + u * u * 0.09;
          ctx.save(); ctx.translate(Math.round(lx), Math.round(ly)); ctx.rotate(u * 0.35); ell(0, 0, 10, 3.6, OUTC); ell(0, 0, 9, 2.6, GR[3]); R(-5, -2, 7, 1, GR[5]); ctx.restore();
        }
        if (t >= 8 && t < 34) word('POP!', HTX + 22, HTY - 30 - Math.min(6, t - 8), '#ffffff');
        for (let i = 0; i < 4; i++) { const u = ((t + i * 19) % 76) / 76; if (t < 10) break; ctx.globalAlpha = 0.5 * (1 - u); ell(HTX - 2 + Math.sin(u * 6 + i) * 4, HTY - 6 - u * 40, 2 + u * 4, 1.5 + u * 3, '#8fa2d2'); ctx.globalAlpha = 1; }
        // the escape pod waits by the window, lid up; the captain jumps out of the hatch into it; it zooms off past the
        // Earth on a green streak (frames 44 to 100) and is a green twinkle by the Earth's rim after that
        const PX = 262, PY = 112;
        const fly = CUT.ease(t, 46, 100);
        const P0 = [PX, PY], P1 = [170, 54], P2 = [96, 64];
        const pp = bez(P0, P1, P2, fly), ps = lerp(1, 0.18, fly);
        if (t >= 46) {
          // the streak: past places on the curve, thin and fading
          let prev = null;
          for (let k = 0; k < 40; k++) {
            const q = CUT.ease(t - k * 0.9, 46, 100); if (t - k * 0.9 < 46) break;
            const b = bez(P0, P1, P2, q);
            if (prev) { ctx.globalAlpha = 0.8 * (1 - k / 40); ctx.strokeStyle = k < 8 ? BEAML : BEAM; ctx.lineWidth = Math.max(1, lerp(3.5, 1, q) * (1 - k / 44)); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.globalAlpha = 1; }
            prev = b;
          }
        }
        if (t < 104) {
          const shake = t >= 40 && t < 46 ? ((t >> 1) % 2 ? 1 : -1) : 0;
          pod(pp[0] + shake, pp[1] + (t < 46 ? Math.round(Math.sin(t / 9) * 1.5) : 0), -1, ps,
            { t, open: t < 38 ? 1 : t < 42 ? (42 - t) / 4 : 0, pilot: t >= 40, look: -1, burn: t >= 44 ? 1 : 0.15, tilt: t >= 46 ? -0.25 * (1 - fly) : 0 });
        } else {
          const tw = Math.max(0, 1 - (t - 104) / 30);
          if (tw > 0) { R(94, 63, 3, 1, BEAM); R(95, 62, 1, 3, BEAM); glowAt(95, 63, 6, BEAM, 0.5 * tw); }
        }
        // the captain: up out of the hatch (8..16), a panicky hop over to the pod (16..38), gone inside it
        if (t >= 10 && t < 38) {
          let cx, cy;
          if (t < 16) { cx = HTX; cy = HTY + 6 - (t - 10) * 2; }
          else { const k = (t - 16) / 22; cx = lerp(HTX, PX + 2, k); cy = lerp(HTY - 6, PY - 5, k) - Math.sin(k * Math.PI) * 30; }
          ctx.save();
          if (t < 16) { ctx.beginPath(); ctx.rect(0, 0, W, HTY + 1); ctx.clip(); }
          M8.captain(cx, cy, -1, { pose: 'panic', t: G.t });
          ctx.restore();
        }
        // his log slips out of his hands at the top of the hop (frame 26), clatters on the deck, slides and hops up into
        // the hero's hand (frame 92)
        const HAND = [HX + 9, DECK - 15];
        if (t >= 26) {
          let lx, ly, rot;
          const DROP = [312, 100];
          if (t < 50) { const k = (t - 26) / 24; lx = lerp(DROP[0], 214, k); ly = DROP[1] + (DECK - 6 - DROP[1]) * k * k; rot = k * 4.2; }
          else if (t < 72) { const k = (t - 50) / 22; lx = lerp(214, 200, k); ly = DECK - 6 - Math.abs(Math.sin(k * Math.PI * 2)) * (k < 0.5 ? 12 : 5); rot = 4.2 + k * 2.08; }
          else if (t < 92) { const k = CUT.ease(t, 72, 92); lx = lerp(200, HAND[0], k); ly = lerp(DECK - 6, HAND[1], k) - Math.sin(k * Math.PI) * 26; rot = 6.28 + k * 0.2; }
          else { lx = HAND[0]; ly = HAND[1] - (t < 140 ? Math.round(Math.abs(Math.sin((t - 92) / 10)) * 0) : 0); rot = 0.2; }
          if (t >= 50 && t < 56) word('CLANG!', 214, DECK - 34, '#ffe066');
          if (t < 92) tablet(lx, ly, 2, rot);
          CUT.hero(0, HX, DECK, { pose: t >= 86 && t < 94 ? 'jump' : 'idle', facing: t >= 98 ? -1 : 1, t: G.t });
          if (t >= 92) { const f = t >= 98 ? -1 : 1, up = CUT.ease(t, 92, 100); tablet(HX + f * lerp(9, 3, up), lerp(HAND[1], DECK - 42, up), 2, 0.15 * f * (1 - up)); }
        } else CUT.hero(0, HX, DECK, { pose: 'idle', facing: 1, t: G.t });
        // two freed cows by the console look up at the window as the pod flies past
        const look = CUT.ease(t, 44, 60);
        for (const [x, v] of [[96, 0], [128, 1]]) {
          const fc = look > 0.5 ? -1 : 1;                // they turn round to the window, then lift their heads
          ctx.save(); ctx.translate(x, DECK); ctx.rotate(0.2 * CUT.ease(t, 52, 64) * fc); M5.cow(0, 0, fc, { v, moo: t >= 64 && t < 84 && v === 0 }); ctx.restore();
        }
        if (t >= 64 && t < 90) word('MOO?', 92, DECK - 34, '#ffffff');
        // front layer of the bridge last (the deck's rail)
        if (LV.drawFront) LV.drawFront(5920);
        if (t >= 100) M5.bubble(HX - 64, DECK - 40, 'HEY! COME BACK!');
      } },
      // ---------------------------------------------------------------------------------------------------------------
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
      // ---------------------------------------------------------------------------------------------------------------
      { frames: 210, gold: true, line: ["THE SHIP'S ENGINE FELL ON A MOUNTAIN!", 'FREE THE LANTERN KEEPERS!'], draw(t) {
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
        // the briefing: MISSION 6 and its name, held from frame 150
        const tk = CUT.ease(t, 138, 152);
        if (tk > 0) {
          ctx.globalAlpha = tk;
          ctx.fillStyle = 'rgba(8,10,28,0.72)'; ctx.fillRect(130, 170, 220, 34); R(130, 170, 220, 1, '#3a4270'); R(130, 203, 220, 1, '#3a4270');
          text('MISSION 6', W / 2, 174, '#ffe066', 1, 'center', OUTC);
          text('CLOCKFANG CAVERN', W / 2, 185, '#ffffff', 2, 'center', OUTC);
          ctx.globalAlpha = 1;
        }
        if (t >= 30) text('ENTER: GO!', 10, H - 42, '#ffe066', 1, 'left', OUTC);
      } }
    ]
  });
}
