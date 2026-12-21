'use strict';
// Missions 6 and 7: light on the walkways (graphics polish round, 2026-12-21; notes tools/review3/notes.md). Their floors
// were the one flat part under painted backdrops. It only paints, on the floor itself, after the level's own ground:
//   - CLOCKFANG CAVERN: a warm pool of lantern light on the stone every 170 px, breathing slowly; crystal glints in the
//     floor's top edge; glow motes drifting just above it
//   - THE LAST LIGHTHOUSE (the quay, before the tower): wet stone: a sheen sliding along the walkway's edge, small
//     puddles that mirror the sky, a ripple in each
// Deterministic: hsh() and G.t only. Nothing flashes. Skipped over gaps (where the ground steps or is missing).
{
const Math = globalThis.Math;
const top = x => { const y = groundAt(x); return y < H - 12 ? Math.round(y) : -1; };
// a strip w wide that follows the floor's top: dy below it, h high; it stops at a gap
const strip = (x, w, dy, h, col) => { ctx.fillStyle = col; for (let i = 0; i < w; i += 2) { const y = top(x + i); if (y >= 0) ctx.fillRect(Math.round(x + i), y + dy, 2, h); } };
const wrap = (lv, paint) => { if (!lv || !lv.drawGround) return; const g0 = lv.drawGround; lv.drawGround = function (cam) { g0.call(this, cam); paint(cam); }; };

wrap(LEVELS[5], cam => {
  for (let k = Math.floor((cam - 80) / 150); k <= Math.floor((cam + W + 80) / 150); k++) {
    const x = k * 150 + 30 + Math.floor(hsh(k * 3.3) * 60), a = 0.30 + 0.08 * Math.sin(G.t / 45 + k);
    for (let r = 0; r < 5; r++) { const w = 64 - r * 12; strip(x - w / 2, w, 0, 2 + r * 2, 'rgba(255,186,96,' + (a * 0.3).toFixed(3) + ')'); }   // a pool of lantern light, brightest in its middle
    strip(x - 30, 60, 0, 1, 'rgba(255,224,160,' + (a * 1.3).toFixed(3) + ')');
  }
  for (let k = Math.floor((cam - 20) / 34); k <= Math.floor((cam + W + 20) / 34); k++) {
    const x = k * 34 + Math.floor(hsh(k * 7.7) * 28), y = top(x);
    if (y < 0) continue;
    const tw = Math.sin(G.t / 38 + hsh(k) * 30) ** 2;                    // a crystal chip in the floor, twinkling slowly
    ctx.fillStyle = 'rgba(200,160,255,' + (0.45 + 0.5 * tw).toFixed(2) + ')'; ctx.fillRect(x, y + 2, 2, 2);
    if (tw > 0.7) { ctx.fillStyle = 'rgba(244,232,255,0.9)'; ctx.fillRect(x, y + 1, 1, 1); ctx.fillRect(x - 1, y + 2, 1, 1); ctx.fillRect(x + 2, y + 2, 1, 1); ctx.fillRect(x, y + 4, 1, 1); }
    const u = (G.t * 0.004 + hsh(k * 2.1)) % 1, mx = x + 14 + Math.sin(G.t / 70 + k) * 9, my = y - 4 - u * 30;   // a mote rising
    ctx.fillStyle = 'rgba(255,224,160,' + (0.8 * Math.sin(u * Math.PI)).toFixed(2) + ')'; ctx.fillRect(Math.round(mx), Math.round(my), 1, 1);
  }
});

wrap(LEVELS[6], cam => {
  if (cam > 6460) return;                                               // the quay only: the tower has its own floors
  for (let k = Math.floor((cam - 60) / 110); k <= Math.floor((cam + W + 60) / 110); k++) {
    const x = k * 110 + 10 + Math.floor(hsh(k * 5.1) * 60), w = 22 + Math.floor(hsh(k * 2.7) * 16), y = top(x + w / 2);
    if (y < 0 || top(x) !== y || top(x + w) !== y) continue;             // a puddle lies only where the stone is level
    ctx.fillStyle = 'rgba(16,36,60,0.6)'; ctx.fillRect(x, y + 3, w, 3); ctx.fillRect(x + 3, y + 2, w - 6, 5);
    ctx.fillStyle = 'rgba(150,206,240,0.75)'; ctx.fillRect(x + 3, y + 3, w - 6, 1); ctx.fillStyle = 'rgba(96,150,196,0.6)'; ctx.fillRect(x + 2, y + 4, w - 4, 1);
    ctx.fillStyle = 'rgba(255,244,210,0.85)'; ctx.fillRect(x + 4 + Math.round((Math.sin(G.t / 60 + k) * 0.5 + 0.5) * (w - 14)), y + 3, 5, 1);
    const u = (G.t * 0.006 + hsh(k)) % 1, rw = Math.round(2 + u * (w / 2 - 3));
    ctx.fillStyle = 'rgba(230,246,255,' + (0.7 * (1 - u)).toFixed(2) + ')'; ctx.fillRect(Math.round(x + w / 2 - rw), y + 4, 1, 1); ctx.fillRect(Math.round(x + w / 2 + rw), y + 4, 1, 1);
  }
  for (let i = 0; i < 6; i++) {                                         // sheen sliding along the wet edge
    const x = cam + ((hsh(i * 9.3) * (W + 160) + G.t * (0.25 + i * 0.05)) % (W + 160)) - 80, w = 30 + i * 8;
    strip(x, w, 0, 1, 'rgba(255,246,220,0.35)'); strip(x + w * 0.3, w * 0.35, 0, 2, 'rgba(255,252,240,0.45)');
  }
});
}
