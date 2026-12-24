'use strict';
// ============================================================
// Count Clockfang, the villain behind Missions 6 to 12 (story campaign, 2026-12-22): what story.js, campaign.js and
// scenes.js paint of him, and the golden key.
//  - He flies off after Mission 6 (scene into Mission 7, scenes.js), Mega Oggle names him after Mission 8, and each
//    boss of Missions 9 to 12 leaves one of the four pieces of his golden key. After Mission 12 he snatches the whole
//    key: the door to the last mission (Mission 13, src/level13*.js).
//  - A piece is found when its mission was won: it reads the saved stars, so nothing new is stored and an older
//    save already has the pieces it earned.
// Paint and counting only: no game state changes here. Loads after screens.js and before story.js.
// Global: COUNT.
// ============================================================
const COUNT = (() => {
  const G1 = '#f1c40f', GL = '#fff3a0', GD = '#b7950b', DARK = '#1a1826', OFF = '#2a2e44';
  const FIRST = 8, PIECES = 4;     // Missions 9 to 12
  const has = k => !!(k >= 0 && k < PIECES && G.rec && G.rec[FIRST + k] && G.rec[FIRST + k].stars > 0);
  const count = () => { let n = 0; for (let k = 0; k < PIECES; k++) if (has(k)) n++; return n; };
  const all = () => [true, true, true, true];
  const mine = () => [0, 1, 2, 3].map(has);

  // the key, 80 x 26 at scale 1, middle of the ring at (x, y); have: four flags. A missing piece is a dotted outline.
  // gap (0..1) pulls the pieces apart
  function dots(list) {
    for (const [x, y, w, h] of list) for (let q = 0; q < Math.max(w, h); q += 3) R(x + (w > h ? q : 0), y + (h > w ? q : 0), 1, 1, '#c9b96a');
  }
  function key(x, y, sc, have = mine(), gap = 0) {
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(sc, sc);
    const at = (k, f) => { ctx.save(); ctx.translate(Math.round(k * gap * 9), Math.round((k % 2 ? 1 : -1) * gap * 7)); f(); ctx.restore(); };
    at(0, () => {
      if (!have[0]) { for (let a = 0; a < 20; a++) R(Math.round(Math.cos(a * Math.PI / 10) * 11), Math.round(Math.sin(a * Math.PI / 10) * 11), 1, 1, '#c9b96a'); return; }
      ctx.lineWidth = 9; ctx.strokeStyle = DARK; ctx.beginPath(); ctx.arc(0, 0, 8.5, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 7; ctx.strokeStyle = G1; ctx.beginPath(); ctx.arc(0, 0, 8.5, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 2; ctx.strokeStyle = GL; ctx.beginPath(); ctx.arc(0, 0, 10, Math.PI, Math.PI * 1.6); ctx.stroke();
    });
    for (const k of [1, 2]) at(k, () => {
      const px = 13 + (k - 1) * 18;
      if (!have[k]) return dots([[px, -3, 16, 1], [px, 2, 16, 1], [px, -3, 1, 6], [px + 15, -3, 1, 6]]);
      RO(px, -3, 17, 6, G1); R(px, -3, 17, 1, GL); R(px, 2, 17, 1, GD);
      if (k === 1) R(px + 7, -3, 3, 6, GD);
    });
    at(3, () => {
      if (!have[3]) return dots([[49, -3, 18, 1], [67, -3, 1, 14], [61, 10, 6, 1], [61, 4, 1, 6], [55, 4, 6, 1], [55, 4, 1, 5], [50, 8, 5, 1], [50, 2, 1, 6]]);
      RO(49, -3, 18, 6, G1); RO(50, 3, 5, 6, G1); RO(60, 3, 7, 8, G1); R(49, -3, 18, 1, GL); R(50, 2, 5, 2, G1); R(60, 2, 7, 2, G1); R(66, -2, 1, 12, GD);
    });
    ctx.restore();
  }
  // the same key as a strip of four little pieces, 38 x 12 from (x, y), for the mission select and the map
  function icon(x, y, have = mine()) {
    const c = k => have[k] ? G1 : OFF, l = k => have[k] ? GL : '#3a4270';
    RO(x + 1, y + 1, 9, 9, c(0)); R(x + 1, y + 1, 9, 1, l(0)); R(x + 4, y + 4, 3, 3, DARK);
    for (const k of [1, 2]) { RO(x + 3 + k * 9, y + 4, 7, 3, c(k)); R(x + 3 + k * 9, y + 4, 7, 1, l(k)); }
    RO(x + 30, y + 4, 8, 3, c(3)); R(x + 31, y + 7, 2, 3, c(3)); R(x + 35, y + 7, 3, 4, c(3)); R(x + 30, y + 4, 8, 1, l(3));
  }

  // the Count himself (Mission 6's own picture), feet at (x, y)
  function draw(x, y, sc, facing, t) {
    ctx.save();
    try {
      ctx.translate(Math.round(x), Math.round(y)); ctx.scale(sc, sc);
      ENEMY_TYPES.countClockfang.draw({ x: 0, y: 0, t, timer: 20, state: 'rest', facing, hp: 80, max: 86, hitT: 0, turn: 0, attack: 'fan' });
    } catch (err) { errorOnce(err); } finally { ctx.restore(); }
  }
  // far away: a small dark shape with beating wings, middle at (x, y), about 30 px wide at scale 1
  function far(x, y, sc, t, col = '#0c0818') {
    const f = Math.sin(t * 0.16);
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(sc, sc); ctx.fillStyle = col;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(s * 2, -3); ctx.lineTo(s * 9, -8 - f * 5); ctx.lineTo(s * 17, -5 - f * 9); ctx.lineTo(s * 13, 0 - f * 4);
      ctx.lineTo(s * 9, 1 - f * 2); ctx.lineTo(s * 5, 4); ctx.lineTo(s * 2, 5); ctx.closePath(); ctx.fill();
    }
    ctx.fillRect(-3, -6, 6, 14); ctx.fillRect(-2, -10, 4, 5); ctx.fillRect(-3, -12, 1, 2); ctx.fillRect(0, -13, 1, 3); ctx.fillRect(2, -12, 1, 2);
    ctx.beginPath(); ctx.moveTo(-3, 6); ctx.lineTo(-6, 14); ctx.lineTo(6, 14); ctx.lineTo(3, 6); ctx.fill();
    ctx.fillStyle = '#ff4a3a'; ctx.fillRect(-1, -8, 1, 1); ctx.fillRect(1, -8, 1, 1);
    ctx.restore();
  }
  // his town at night: a moon with a clock's face, the hands creeping to midnight, dark clock towers
  function town(t, late = 0) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#141036'); g.addColorStop(1, '#3a2450');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) R(Math.floor(hsh(i) * W), Math.floor(hsh(i + 70) * 150) + 22, 1, 1, (t + i * 9) % 90 < 60 ? '#cfd2ff' : '#7a7aa0');
    const mx = 330, my = 94;
    ctx.fillStyle = 'rgba(233,239,208,0.10)'; circ(mx, my, 58); ctx.fillStyle = '#e9efd0'; circ(mx, my, 46);
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; R(Math.round(mx + Math.cos(a) * 39) - 1, Math.round(my + Math.sin(a) * 39) - 1, 3, 3, '#8a7a50'); }
    const hand = (a, n, w) => { for (let i = 0; i < n; i++) R(Math.round(mx + Math.sin(a) * i) - 1, Math.round(my - Math.cos(a) * i) - 1, w, w, '#4a3a2a'); };
    const left = 1 - late; hand(-left * 0.9, 34, 2); hand(-left * 0.12, 22, 3);
    for (const [x, w, h] of [[20, 60, 70], [90, 46, 50], [150, 54, 86], [250, 170, 54], [425, 50, 76]]) {
      R(x, 240 - h, w, h + 30, '#120c26'); for (let k = 0; k < w / 2; k += 2) R(x + k, Math.round(238 - h - k * 0.6), w - 2 * k, 2, '#120c26');
      for (let y = 250 - h; y < 228; y += 16) R(x + w / 2 - 3, y, 5, 7, '#ffb84a');
    }
  }

  // ---- the card after Mission 12 (story.js plays it): the pieces join, the Count takes the key, a tower to come ----
  // k: the line on screen, u: frames since it came up
  function snatch(k, u) {
    const E = (a, b) => { const q = clamp((u - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); };
    town(G.t, k < 1 ? 0 : k > 1 ? 1 : E(60, 190));
    const hero = (h, x, pose) => { ctx.save(); ctx.translate(x, 221); ctx.scale(2, 2); drawHero(HEROES[h], 0, 0, x < W / 2 ? 1 : -1, { pose, t: G.t + h * 16, aim: k ? 'up' : 'fwd', muzzle: 0, empty: true }); ctx.restore(); };
    if (k === 0) {
      const j = E(20, 90), y = 118 + Math.round(Math.sin(G.t * 0.06) * 2);
      key(86, y, 1.6, all(), 1 - j);
      if (j === 1) { const s = (u - 90) % 80; if (s < 24) { const x = 72 + s * 5; R(x, y - 8, 1, 5, '#ffffff'); R(x - 2, y - 6, 5, 1, '#ffffff'); } }
      hero(0, 48, 'idle'); hero(1, 214, 'idle');
    } else if (k === 1) {
      const inn = E(0, 46), out = E(80, 200), x = 520 - inn * 330 + out * 150, y = 40 + inn * 170 - out * 34;
      if (u < 46) key(86, 118, 1.6, all());
      draw(x, y, 1.15, -1, G.t);
      if (u >= 46) key(x - 74, y - 52, 1.1, all());
      hero(0, 48, u > 46 ? 'jump' : 'idle'); hero(1, 90, 'idle');
    } else {
      // the tower he flies to: the great clock, its hands at midnight
      const tx = 118, rise = E(0, 70), top = Math.round(238 - rise * 176);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 22, W, 214); ctx.clip();
      RO(tx - 34, top + 26, 68, 230, '#2a1c44'); R(tx - 34, top + 26, 5, 230, '#4a3468');
      for (let i = 0; i < 40; i += 2) R(tx - 40 + i, top + 26 - i, 80 - i * 2, 2, '#1a1030');
      R(tx - 1, top - 30, 2, 18, GD);
      ctx.fillStyle = DARK; circ(tx, top + 62, 27); ctx.fillStyle = GD; circ(tx, top + 62, 25); ctx.fillStyle = '#ffe9b0'; circ(tx, top + 62, 21);
      for (let i = 0; i < 12; i++) R(Math.round(tx + Math.cos(i * Math.PI / 6) * 17) - 1, Math.round(top + 62 + Math.sin(i * Math.PI / 6) * 17) - 1, 2, 2, '#7a4a08');
      R(tx - 1, top + 46, 2, 17, '#3a2a10'); R(tx, top + 51, 1, 12, '#a3151a');
      for (let i = 0; i < 4; i++) { R(tx - 18, top + 104 + i * 28, 8, 12, '#ffb84a'); R(tx + 10, top + 104 + i * 28, 8, 12, '#ffb84a'); }
      ctx.restore();
      draw(330, 196 + Math.round(Math.sin(G.t * 0.05) * 3), 1.3, -1, G.t);
      key(222, 128 + Math.round(Math.sin(G.t * 0.05) * 3), 0.9, all());
    }
  }
  return { FIRST, PIECES, has, count, full: () => count() === PIECES, all, mine, key, icon, draw, far, town, snatch };
})();
window.COUNT = COUNT;
