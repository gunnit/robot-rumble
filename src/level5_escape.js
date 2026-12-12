'use strict';
// ============================================================
// Mission 5's clue moment (cut scenes batch 1, 2026-12: "HE GOT AWAY!"; storyboard proposals/next-steps/designs/
// cutscenes.json, mock proposals/next-steps/scenes/m5-m6.js shot 1). Right after the cows flatten MEGA OGGLE: a hatch pops
// on the wreck, the tiny CAPTAIN OGGLE jumps into a little green escape pod by the window and zooms off past the Earth on
// a green streak; his CAPTAIN'S LOG clatters onto the deck and hops into the hero's hand. It never waits and needs no
// key: it plays inside the boss's ending (G.winT, 160 frames longer than before) and the hero cannot be hurt then.
// Drawn by Mission 5's front layer (EB_TYPES.mofx) once the boss is down; u = frames since MEGA OGGLE DOWN!.
// The link scene that follows (the log close up, the engine falling on the mountain) is in src/scenes.js.
// ============================================================
var L5Escape = (() => {
  const GR = ['#0c2b1c', '#12502a', '#1c7a34', '#2fae44', '#62d64f', '#a8f070', '#e6ffc2'];
  const SH = ['#0e0c1e', '#17152e', '#222244', '#30345f', '#444e82', '#6272ab', '#8fa2d2', '#c3d0ee'];
  const BEAM = '#9dff4a', BEAML = '#eaffc8', OUTC = '#0b0a14';
  const DECK = 218, LEN = 150;
  const ease = (f, from, to) => { const q = clamp((f - from) / (to - from), 0, 1); return q * q * (3 - 2 * q); };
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

  // ---- the tablet (STORY's clue icon 4) in a hand, rotated --------------------------------------------------------------
  function tablet(x, y, sc, rot) {
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(rot || 0); ctx.scale(sc, sc);
    STORY.clueIcon(4, -7, -7, true);
    ctx.restore();
  }


  // e: the beaten boss; ox: the locked screen's left edge (the mock's screen coordinates are from there)
  function paint(e, t) {
    const ox = e.ax;
    ctx.save(); ctx.translate(ox, 0);
    try {

        const HX = Math.round(G.p.x - ox), HY = Math.round(G.p.y), FC = G.p.facing || 1;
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
        const fly = ease(t, 46, 100);
        const P0 = [PX, PY], P1 = [170, 54], P2 = [96, 64];
        const pp = bez(P0, P1, P2, fly), ps = lerp(1, 0.18, fly);
        if (t >= 46) {
          // the streak: past places on the curve, thin and fading
          let prev = null;
          for (let k = 0; k < 40; k++) {
            const q = ease(t - k * 0.9, 46, 100); if (t - k * 0.9 < 46) break;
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
        const HAND = [HX + 9 * FC, HY - 15];
        if (t >= 26) {
          let lx, ly, rot;
          const DROP = [312, 100];
          if (t < 50) { const k = (t - 26) / 24; lx = lerp(DROP[0], 214, k); ly = DROP[1] + (DECK - 6 - DROP[1]) * k * k; rot = k * 4.2; }
          else if (t < 72) { const k = (t - 50) / 22; lx = lerp(214, 200, k); ly = DECK - 6 - Math.abs(Math.sin(k * Math.PI * 2)) * (k < 0.5 ? 12 : 5); rot = 4.2 + k * 2.08; }
          else if (t < 92) { const k = ease(t, 72, 92); lx = lerp(200, HAND[0], k); ly = lerp(DECK - 6, HAND[1], k) - Math.sin(k * Math.PI) * 26; rot = 6.28 + k * 0.2; }
          else { lx = HAND[0]; ly = HAND[1] - (t < 140 ? Math.round(Math.abs(Math.sin((t - 92) / 10)) * 0) : 0); rot = 0.2; }
          if (t >= 50 && t < 56) word('CLANG!', 214, DECK - 34, '#ffe066');
          if (t < 92) tablet(lx, ly, 2, rot);
          if (t >= 92) { const up = ease(t, 92, 100); tablet(HX + FC * lerp(9, 3, up), lerp(HAND[1], HY - 42, up), 2, 0.15 * FC * (1 - up)); }
        }
      
        if (t >= 100) M8.bubble(HX + 2, HY - 52, 'HE GOT AWAY!', '#2a3a6a');
    } finally { ctx.restore(); ctx.globalAlpha = 1; }
  }
  return {
    LEN,
    draw(e) { if (e.escT == null) return; const u = e.t - e.escT; if (u >= 0 && u < LEN + 200) paint(e, Math.min(u, LEN + 199)); }
  };
})();
