'use strict';
// ============================================================
// Mission 11's opening (cut scenes batch 1, 2026-12; the link scene before it is in src/scenes.js): Mission 1's yellow
// plane crosses Turtle Beach at dusk, the hero jumps, the parachute opens and lands in a puff of sand; PADDLES lifts
// her long neck out of the surf and blinks. "WE'LL FREE THEM, PADDLES!", then MISSION 11 START! and the area's name.
// It is Mission 1's opening (L1I.dropIntro, src/level1_intro.js) with this beach's words and PADDLES drawn on top.
// ============================================================
{
const L = LEVELS[10], NECK = 176, PX = 462;
function paddles(t) {
  const ease = (a, b) => { const q = clamp((t - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); };
  const rise = ease(NECK, NECK + 44);
  if (rise <= 0) return;
  const x = Math.round(PX - G.cam.x), wl = Math.round(groundAt(PX + 40)) - 9;
  const y = wl + Math.round((1 - rise) * 74 + Math.sin(t / 16) * 1.2 * rise);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, wl); ctx.clip();
  M8.px.blitF(M11.spr.paddles(Math.floor(t / 30) % 2), x, y, -1);
  if (t > NECK + 50 && (t - NECK - 50) % 70 < 6) { R(x - 59, y - 60, 4, 4, '#46a07c'); R(x - 59, y - 58, 4, 1, '#1a5a54'); }   // she blinks
  ctx.restore();
  const nx = x - 22, w = 10 + Math.round(rise * 14);
  ctx.fillStyle = 'rgba(232,250,248,0.85)';
  ctx.fillRect(nx - w, wl - 1, w * 2, 1); ctx.fillRect(nx - w + 4, wl, w * 2 - 8, 1);
  for (let j = 0; j < 4; j++) { const u = (t * 0.5 + j * 9) % 30; ctx.fillRect(Math.round(nx - w - 4 - u), wl - 1, 4, 1); ctx.fillRect(Math.round(nx + w + u), wl - 1, 4, 1); }
}
L.intro = L1I.dropIntro(L, {
  say: "WE'LL FREE THEM, PADDLES!", caption: 'TURTLE BEACH, AT DUSK',
  update(t, skipped) { if (!skipped && t === NECK) { Snd.tone('sine', 140, 220, 0.5, 0.08); Snd.noise(0.4, 0.05, 600); } },
  draw(t, skipped) { if (!skipped) paddles(t); }
});
}
