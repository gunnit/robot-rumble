'use strict';
// ============================================================
// Mission 10's opening (cut scenes batch 1, 2026-12; the link scene before it is in src/scenes.js): the door of the
// first cabin swings open in a puff of snow, the hero steps out and looks up at the skyline, where the toy train's lit
// windows slide into the Toy Works. "HEY! OUR PRESENTS!", then MISSION 10 START! and the area's name as before.
// Enter skips to the start banner. The hero walks out on G.introKeys and stands on the mission's normal start spot.
// ============================================================
{
const L = LEVELS[9], DOOR = 84, OPEN = 20, OUT = 34, SAY = 84, GO = 168, BANNER = 182, END = 200;
let S = null;
L.intro = {
  start() {
    const p = G.p;
    S = { t: 0, skipped: false, home: p.x };
    p.hidden = true; p.x = DOOR; p.facing = 1; G.introKeys = {};
  },
  update() {
    const s = S, p = G.p;
    let t = ++s.t;
    if (!s.skipped && t > 10 && t < GO && pressed.Enter) { s.skipped = true; t = s.t = GO; p.x = s.home; p.hidden = false; }
    if (t === OPEN) { Snd.noise(0.25, 0.08, 500); Snd.tone('triangle', 330, 220, 0.15, 0.06); }
    if (t === OUT) p.hidden = false;
    if (t === SAY) Snd.tone('square', 660, 880, 0.12, 0.05);
    if (t === GO) { G.big = { s: L.startText, t: 130 }; say(L.startSay); }
    if (t === BANNER) G.banner = { s: L.sections[0].name, t: 200 };
    G.introKeys = { right: !s.skipped && t >= OUT && p.x < s.home, up: !s.skipped && t >= SAY - 14 && t < GO };
    if (t < END) return false;
    p.hidden = false; G.introKeys = {};
    return true;
  },
  draw() {
    const s = S, t = s.t, cx = G.cam.x;
    if (s.skipped || t >= GO) return;
    // the cabin's door stands open: a warm doorway, the door swung in, a puff of snow
    const dx = Math.round(DOOR - 7 - cx), gy = Math.round(groundAt(DOOR));
    if (t >= OPEN) {
      R(dx, gy - 22, 14, 22, '#ffcf70'); R(dx + 1, gy - 21, 12, 21, '#ffb040');
      R(dx - 2, gy - 22, 3, 22, '#7a2a24'); R(dx - 2, gy - 22, 1, 22, '#a04038');
      for (let i = 0; i < 7; i++) {
        const u = Math.min(1, (t - OPEN) / 40), a = 0.8 * (1 - u);
        if (a <= 0) break;
        ctx.fillStyle = 'rgba(240,246,255,' + a.toFixed(2) + ')';
        ctx.fillRect(Math.round(dx + 7 + (i - 3) * (3 + u * 6)), Math.round(gy - 3 - u * (6 + (i % 3) * 4)), 3, 3);
      }
    }
    // the toy train's lit windows slide along the far hill into the Toy Works
    if (t >= 40) {
      const u = Math.min(1, (t - 40) / 110), x0 = 250 + u * 112;
      for (let i = 0; i < 4; i++) {
        const x = Math.round(x0 - i * 7 - cx * 0.22);
        if (x > 366 - cx * 0.22) continue;
        R(x, 98 + (i === 0 ? -1 : 0), 4, 2, i === 0 ? '#ffe9a0' : '#ffc040');
      }
    }
    if (t >= SAY) {
      const p = G.p;
      M8.bubble(Math.round(p.x - cx) + 8, Math.round(p.y) - 40 - Math.max(0, SAY + 4 - t), 'HEY! OUR PRESENTS!', '#2a3a6a');
    }
  }
};
}
