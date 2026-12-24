'use strict';
// ============================================================
// THE STORY SO FAR: the map between the missions of a NEW GAME / CONTINUE run (campaign.js shows it after a win and on
// a CONTINUE to a mission's start). Three chapters, every mission's own card picture, its stars, the hero walking on to
// the mission that comes next and, in Chapter 3, the pieces of the Count's golden key.
// The pictures are painted once when the map opens and kept on a canvas of their own.
// A new mission: add its short name to NAMES and raise its chapter's n.
// Loads after count_story.js and before campaign.js. Global: STORYMAP.
// ============================================================
const STORYMAP = (() => {
  const GOLD = '#ffe066', WALK = 60;
  const CHAPTERS = [
    { name: 'CHAPTER 1: WHO BUILT THE ROBOTS?', col: '#8be0a8', n: 4 },
    { name: 'CHAPTER 2: THE HUNT FOR MEGA OGGLE', col: '#bfe3ff', n: 4 },
    { name: "CHAPTER 3: THE COUNT'S GOLDEN KEY", col: '#ffc08a', n: 5 }
  ];
  const NAMES = ['ROBOT JUNGLE', 'VIGO HILLS', 'VOLCANO ISLAND', 'CORAL KINGDOM', 'MOTHERSHIP', 'CLOCKFANG', 'LIGHTHOUSE', 'DINO VALLEY', 'EGGCUP DERBY', 'TOY WORKS', 'LOST SEAS', 'SKY DRAGON', 'CLOCK TOWER'];
  let still = null;

  // where mission i's picture sits
  function spot(i) {
    let r = 0, c = i;
    while (r < CHAPTERS.length - 1 && c >= CHAPTERS[r].n) c -= CHAPTERS[r++].n;
    const n = Math.max(CHAPTERS[r].n, c + 1), step = Math.floor((W - 20) / n);
    return { x: 14 + c * step, y: 36 + r * 82, w: step - 9, h: 46, r, c };
  }
  function paint(i) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a1f42'); g.addColorStop(1, '#0b0d1c'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    CHAPTERS.forEach((ch, r) => { R(8, 20 + r * 82, W - 16, 78, 'rgba(255,255,255,0.05)'); text(ch.name, 14, 24 + r * 82, ch.col, 1, 'left'); });
    for (let k = 0; k < LEVELS.length; k++) {
      const s = spot(k), open = k <= i;
      if (s.c > 0) R(s.x - 9, s.y + 22, 8, 3, open ? GOLD : '#3a4270');
      RO(s.x, s.y, s.w, s.h, '#10122a');
      ctx.save(); ctx.beginPath(); ctx.rect(s.x, s.y, s.w, s.h); ctx.clip();
      const q = Math.max(s.w / 180, s.h / 96);
      ctx.save(); ctx.translate(s.x, s.y - Math.round((96 * q - s.h) / 2)); ctx.scale(q, q);
      try { if (LEVELS[k].preview) LEVELS[k].preview(0, 0, 180, 96); } catch (err) { errorOnce(err); }
      ctx.restore();
      if (!open) { ctx.fillStyle = 'rgba(10,12,34,0.62)'; ctx.fillRect(s.x, s.y, s.w, s.h); }
      ctx.restore();
      const rec = G.rec && G.rec[k];
      if (rec && rec.stars > 0) {
        R(s.x, s.y + s.h - 13, 38, 13, 'rgba(10,12,34,0.7)');
        for (let j = 0; j < 3; j++) drawStar(s.x + 8 + j * 11, s.y + s.h - 6, 4, j < rec.stars ? '#ffd23f' : '#3a3a4a');
      }
      text((k + 1) + ' ' + (NAMES[k] || LEVELS[k].title || ''), s.x + s.w / 2, s.y + s.h + 5, open ? '#ffffff' : '#8790b0', 1, 'center');
    }
  }
  const open = i => { still = null; return { i, t: 0 }; };
  function draw(m) {
    const { i, t } = m, to = spot(i), from = i > 0 ? spot(i - 1) : to, same = from.r === to.r;
    if (!still) {   // the first frame: paint every card once and keep a copy of the screen
      const now = G.t; G.t = 20;   // the same calm moment of every card, never a shot or a hit
      try { paint(i); } finally { G.t = now; }
      still = document.createElement('canvas'); still.width = cvs.width; still.height = cvs.height;
      still.getContext('2d').drawImage(cvs, 0, 0);
    } else ctx.drawImage(still, 0, 0, W, H);
    text('THE STORY SO FAR', 12, 6, GOLD, 1, 'left');
    text(DIFF.name + '   MISSION ' + (i + 1) + ' OF ' + LEVELS.length, W - 12, 6, '#bfe3ff', 1, 'right');
    COUNT.icon(W - 54, 185);
    // the frame of the next mission glows softly; the hero walks over from the one just won
    const a = 0.65 + 0.35 * Math.sin(t * 0.08);
    ctx.save(); ctx.globalAlpha = a;
    R(to.x - 2, to.y - 2, to.w + 4, 2, GOLD); R(to.x - 2, to.y + to.h, to.w + 4, 2, GOLD); R(to.x - 2, to.y, 2, to.h, GOLD); R(to.x + to.w, to.y, 2, to.h, GOLD);
    ctx.restore();
    const k = clamp((t - 24) / WALK, 0, 1), mid = s => s.x + s.w / 2, x = same ? mid(from) + (mid(to) - mid(from)) * k : mid(to), y = to.y + to.h - 1;
    ctx.save(); ctx.translate(Math.round(x), y); drawHero(HEROES[G.hero], 0, 0, 1, { pose: same && k > 0 && k < 1 ? 'run' : 'idle', t, aim: 'fwd', muzzle: 0, empty: true }); ctx.restore();
    if (t > 24 + WALK && Math.floor(G.t / 25) % 2 === 0) { R(W / 2 - 40, 5, 80, 10, '#1a1f42'); text('PRESS ENTER', W / 2, 6, GOLD, 1, 'center'); }
  }
  return { open, draw, CHAPTERS, NAMES };
})();
window.STORYMAP = STORYMAP;
