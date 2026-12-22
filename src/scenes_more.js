'use strict';
// ============================================================
// LINK SCENES, batch 2 (story campaign, 2026-12-22): the four links that had only a briefing card.
//   into Mission 2  THE FLIGHT HOME: the plane, the green-eye chip, robots at the farm
//   into Mission 3  THE STAR MAP: the circled volcano, the sailboat off the island
//   into Mission 4  DELIVER TO THE DEEP: the tag on a crate, the crates sinking past an octopus robot
//   into Mission 12 THE CLOCKWORK MASK: Paddles finds Wick, the Count drops his mask on the parade dragon
// The links into Missions 5 and 9 open a chapter (its card, campaign.js); Mission 8 has the tracker card (story.js).
// Rules, player and helpers: scenes.js. Deterministic: hsh() and frame numbers only.
// ============================================================
{
const CUT = SCENES.CUT, lerp = (a, b, k) => a + (b - a) * k;

// a soft round glow
function halo(x, y, r, rgb, a) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
// a clue (its Case File icon) held up between the two heroes
function prize(i, t, rgb) {
  const y = 124 + Math.round(Math.sin(t / 12) * 2), sc = 5;
  halo(W / 2, y, 74, rgb, 0.42);
  ctx.save(); ctx.translate(W / 2, y); ctx.scale(sc, sc); STORY.clueIcon(i, -7, -7, true); ctx.restore();
  for (let k = 0; k < 2; k++) CUT.hero(k, k ? W / 2 + 78 : W / 2 - 78, 236, { scale: 3, facing: k ? -1 : 1, aim: 'up', pose: 'idle', t: t + k * 16, empty: true });
}

// ------------------------------------------------------------------------- 1 > 2: THE FLIGHT HOME
function sky(t) {   // late sun over a sea of clouds
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4a86d8'); g.addColorStop(0.6, '#a8d4f0'); g.addColorStop(1, '#ffe6b8');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  halo(396, 70, 70, '255,246,200', 0.8); ctx.fillStyle = '#fff6c8'; circ(396, 70, 17);
  for (let l = 0; l < 3; l++) for (let k = 0; k < 6; k++) {   // three layers of cloud, the near ones faster
    const n = l * 10 + k, sp = 0.4 + l * 0.7, r = 12 + l * 9, span = W + 160;
    const x = ((hsh(n + 700) * span + k * 90 - t * sp) % span + span) % span - 80, y = 150 + l * 36 + hsh(n + 720) * 12;
    ctx.fillStyle = ['#d8ebf8', '#ecf6fc', '#ffffff'][l];
    for (let j = 0; j < 4; j++) circ(x + j * r * 0.9, y - (j % 2) * r * 0.4, r * (0.8 + (j % 2) * 0.3));
    R(Math.round(x - r * 0.5), Math.round(y), Math.round(r * 3.7), H, ['#d8ebf8', '#ecf6fc', '#ffffff'][l]);
  }
}
function plane(x, y, t, sc) {
  const I = L1I;
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(sc, sc);
  I.propeller(I.FARPROP[0], I.FARPROP[1], I.FARPROP[2], t * 1.37 + I.FARPROP[3], true);
  spr(I.PLANE, -I.POX, -I.POY);
  ctx.save(); ctx.beginPath(); ctx.rect(19, -27, 22, 18); ctx.clip(); const head = HEROES[1 - G.hero].head; spr(head, 24, -9 - head.h); ctx.restore();
  // the player's hero looks out of the door
  const D = I.DOOR;
  ctx.save(); ctx.beginPath(); ctx.rect(D.x, D.y, D.w, D.h - 3); ctx.clip(); drawHero(HEROES[G.hero], D.x + 6, D.y + D.h + 9, 1, { pose: 'idle', t, aim: 'fwd', muzzle: 0, empty: true }); ctx.restore();
  for (const [a, b, r, ph] of I.PROPS) I.propeller(a, b, r, t * 1.37 + ph, false);
  ctx.restore();
}
function flight(t) {
  sky(t);
  const x = lerp(70, 175, CUT.ease(t, 0, 180)), y = 128 + Math.sin(t * 0.05) * 4;
  plane(x, y, t, 1.5);
  // what they talk about: the chip, in a bubble
  const a = CUT.ease(t, 24, 40);
  if (a > 0) {
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#1a1826'; circ(312, 84, 41); circ(262, 116, 7); circ(248, 124, 4); ctx.fillStyle = '#f7f9ff'; circ(312, 84, 39); circ(262, 116, 5); circ(248, 124, 2.5);
    ctx.translate(312, 84); ctx.scale(3.4, 3.4); STORY.clueIcon(0, -7, -7, true); ctx.restore();
  }
}
const HELD = 130;
function farm(t) {
  const cx = 60; CUT.world({ cx, pows: true, props: true });
  CUT.night(0.1);
  // wolf robots trot in over the fields, an eagle robot glides above
  for (let k = 0; k < 3; k++) {
    const x = Math.round(lerp(W + 60 + k * 54, 250 + k * 72, CUT.ease(t, 0, HELD))), run = t < HELD - 14;
    ENEMY_TYPES.wolf.draw({ type: 'wolf', x, y: groundAt(cx + x) + 1, facing: -1, t: t + k * 9, st: run ? t + k * 5 : 6 + (t + k * 8) % 24, hitT: 0, state: run ? 'run' : 'crouch', ph: t * 0.05 + k * 0.3, sq: 0, spd: run ? 2 : 0 });
  }
  ENEMY_TYPES.eagle.draw({ type: 'eagle', x: Math.round(W + 40 - t * 1.15), y: 88 + Math.round(Math.sin(t * 0.04) * 5), facing: -1, t, st: 0, hitT: 0, state: 'glide', glide: true, flap: (t * 0.045) % 1, cry: 0 });
}
SCENES.def(1, {
  tag: 'AFTER MISSION 1', fade: 20,
  shots: [
    { frames: 180, line: 'WHO MADE THIS GREEN-EYE CHIP?', draw(t) { flight(t); } },
    { frames: 210, hold: HELD, line: 'ROBOTS AT OUR HOME IN VIGO HILLS!', order: 'SAVE THE ANIMALS!', draw(t) { farm(t); } }
  ]
});

// ------------------------------------------------------------------------- 2 > 3: THE STAR MAP
SCENES.def(2, {
  tag: 'AFTER MISSION 2', fade: 20,
  shots: [
    { frames: 180, line: 'THE STAR MAP SHOWS A VOLCANO!', draw(t) { CUT.menu(2); CUT.night(0.5); prize(1, t, '255,226,150'); } },
    { frames: 210, hold: 140, line: 'THEY BUILD THE ROBOTS ON THIS ISLAND!', order: 'FIND THE ROBOT FACTORY!', draw(t) {
      CUT.menu(3);
      // the open sea in front, the sailboat coming in
      const wl = 196;
      const g = ctx.createLinearGradient(0, wl, 0, H); g.addColorStop(0, '#2aa0b8'); g.addColorStop(1, '#12506e'); ctx.fillStyle = g; ctx.fillRect(0, wl, W, H - wl);
      for (let i = 0; i < 46; i++) { const y = wl + 2 + Math.floor(hsh(i + 800) * 40), w = 6 + (y - wl) / 3; R(Math.round((hsh(i + 850) * (W + 60) + Math.sin(t * 0.03 + i) * 6 + t * 0.2) % (W + 60)) - 30, y, Math.round(w), 1, i % 3 ? '#5cc6d2' : '#c8f4ee'); }
      const x = lerp(-40, 196, CUT.ease(t, 0, 200)), y = wl + 12 + Math.round(Math.sin(t * 0.07) * 1.5);
      ctx.save(); ctx.translate(Math.round(x), y); ctx.scale(1.5, 1.5); L3.drawBoatAt(0, 0, 0, 'sit', 0); ctx.restore();
      for (let i = 0; i < 9; i++) R(Math.round(x + 34 - i * 11 - (t % 6)), y + 1 + (i % 2), 7, 1, i % 2 ? '#ffffff' : '#c8f4ee');
    } }
  ]
});

// ------------------------------------------------------------------------- 3 > 4: DELIVER TO THE DEEP
function crate(x, y, tilt, sc) {
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(tilt); ctx.scale(sc, sc);
  RO(-12, -11, 24, 22, '#a9743f'); R(-12, -11, 24, 2, '#d09a5c'); R(-12, 9, 24, 2, '#7a5236');
  for (const v of [-5, 2]) R(-12, v, 24, 1, '#7a5236'); R(-10, -11, 3, 22, '#8a94a3'); R(7, -11, 3, 22, '#8a94a3');
  R(-4, -4, 8, 6, '#e9fbe0'); R(-2, -4, 4, 6, '#3cc23c'); R(-1, -2, 2, 2, '#0b1a0b');   // the Oggles' green eye
  ctx.restore();
}
SCENES.def(3, {
  tag: 'AFTER MISSION 3',
  shots: [
    { frames: 210, line: 'THE TAG SAYS: DELIVER TO THE DEEP!', draw(t) { CUT.menu(3); CUT.night(0.5); prize(2, t, '255,206,130'); } },
    { frames: 210, hold: 140, line: 'CRATES OF ROBOT PARTS SINK DOWN!', order: 'DIVE IN AND FOLLOW THEM!', draw(t) {
      // the opening scene under this one hides the reef: show it while this picture is painted
      const reef = L4ART.reef, hid = reef.hide;
      reef.hide = false; try { CUT.menu(4); } finally { reef.hide = hid; }
      for (let k = 0; k < 4; k++) {
        const u = t * 0.62 - k * 34, x = 196 + k * 38 + Math.sin(t * 0.03 + k * 2) * 6, y = 30 + u;
        if (u < 0 || y > 240) continue;
        crate(x, y, Math.sin(t * 0.035 + k) * 0.22, 1);
        for (let j = 0; j < 4; j++) { const b = (t * 0.9 + j * 9 + k * 5) % 36; ctx.strokeStyle = 'rgba(216,252,255,' + (0.8 - b / 50).toFixed(2) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x + Math.sin(b * 0.2 + j) * 5, y - 14 - b, 1.5 + j % 2, 0, Math.PI * 2); ctx.stroke(); }
      }
      const ox = lerp(W + 40, 404, CUT.ease(t, 10, 110)), oy = 150 + Math.round(Math.sin(t * 0.05) * 5);
      ENEMY_TYPES.roboctopus.draw({ type: 'roboctopus', x: ox, y: oy, t, state: 'idle', timer: 95, hitT: 0, homeX: 540, baseY: oy, targetX: 200, targetY: 150, facing: -1, face: -1, hp: 6, active: true });
    } }
  ]
});

// ------------------------------------------------------------------------- 11 > 12: THE CLOCKWORK MASK
SCENES.def(11, {
  tag: 'AFTER MISSION 11',
  shots: [
    { frames: 180, line: 'PADDLES FINDS A LITTLE LANTERN FISH.', draw(t) {
      L12.cast.sky(1);
      for (let i = 0; i < 30; i++) R(Math.floor((hsh(i + 89) * W + t * 0.6) % W), 206 + i * 2, 11, 1, '#fc945e');
      L11.drawPaddles(lerp(80, 150, CUT.ease(t, 0, 120)), 212 + Math.sin(t * 0.09) * 2, 1, Math.floor(t / 14) % 2, 0);
      const x = lerp(420, 292, CUT.ease(t, 10, 110)), y = 140 + Math.sin(t * 0.05) * 7;
      halo(x, y, 44, '255,214,120', 0.4); L12.cast.wick(x, y);
      if (t > 90) M8.bubble(Math.round(x), Math.round(y - 22), 'HELP MY DRAGON!');
    } },
    { frames: 150, line: 'THE COUNT DROPS HIS MASK!', draw(t) {
      L12.cast.sky(2);
      const dx = 292,   // the tail runs off the picture
        dy = 172 + Math.round(Math.sin(t * 0.06) * 5);
      L12.cast.dragon(dx, dy, t);
      COUNT.far(lerp(400, 316, CUT.ease(t, 0, 40)) + Math.max(0, t - 60) * 0.9, 52 - Math.max(0, t - 60) * 0.12, 1.9, t, '#05040c');
      const f = clamp((t - 44) / 70, 0, 1); if (t >= 44) L12.cast.mask(lerp(312, dx + 6, f), lerp(60, dy - 6, f * f));
    } },
    { frames: 210, hold: 120, line: "IT STEALS THE DRAGON'S SONG!", order: 'WIN A NOTE IN EACH DISTRICT!', draw(t) {
      L12.cast.sky(3);
      const x = lerp(300, 330, CUT.ease(t, 0, 120)), y = 142 + Math.round(Math.sin(t * 0.045) * 5);
      L12.cast.dragon(x, y, t); L12.cast.mask(x + 6, y - 6);
      // the notes of the song drift away to the Count
      for (let k = 0; k < 6; k++) {
        const u = ((t + k * 26) % 156) / 156, nx = Math.round(x - 60 - u * 170 + Math.sin(u * 9 + k) * 8), ny = Math.round(y + 6 - u * 70), c = ['#ffd769', '#69ffce', '#ff9ad0'][k % 3];
        ctx.save(); ctx.globalAlpha = Math.min(1, u * 5, (1 - u) * 4); RO(nx, ny, 5, 4, c); RO(nx + 4, ny - 10, 2, 11, c); RO(nx + 4, ny - 10, 6, 2, c); ctx.restore();
      }
    } }
  ]
});
}
