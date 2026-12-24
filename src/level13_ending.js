'use strict';
// =====================================================================================================================
// Mission 13's closing scene, and the story's: the clock stops at twelve, the Count gets a job, a party on the square.
// It is one of the engine's own full-screen scenes (level.updateScene / drawScene): four pictures, a line each. Enter turns
// to the next one; the last waits for Enter (or half a minute), then MISSION COMPLETE. Fire keys do nothing here.
// Also here: the hooks that join the mission's files (loadRest, beforeRest, tickRest).
// =====================================================================================================================
{
const Math = globalThis.Math;
const { abs, min, max, sin, cos, round, floor, PI } = Math;
const S = L13.s, { level, CLOCK, FLOOR } = L13, { blit } = M8.px;
const LINES = [
  ['THE GREAT CLOCK STOPS AT TWELVE.', 'TIME RUNS FREE AGAIN!'],
  ['THE COUNT SIGHS: I ONLY WANTED MORE TIME...', 'NOBODY EVER ASKED ME TO PLAY.'],
  ['A CLOCK NEEDS SOMEBODY WHO LOVES CLOCKS.', 'WILL YOU BE THE KEEPER OF THIS TOWER?'],
  ['MIDNIGHT! HAPPY NEW YEAR!', 'WELL DONE, ' + HEROES.map(h => h.name).join(' AND ') + '!']
];
const SLIDE = 330, LAST = LINES.length - 1;
L13.LINES = LINES;
L13.startEnding = () => { S.scene = { k: 0, t: 0, all: 0 }; S.fight = false; G.fade = 1; G.eb = []; G.pb = []; Music.play('dawn13'); };
level.updateScene = () => {
  const q = S.scene;
  if (!q) return false;
  q.t++; q.all++;
  if (q.k === LAST && q.t % 50 === 5) { const n = [523, 659, 784][floor(q.t / 50) % 3]; Snd.tone('sine', n, n, 0.7, 0.09); }
  if (q.k === 2 && q.t === 120) { Snd.tone('sine', 784, 780, 1.4, 0.16); Snd.freed(); }
  if (q.t > 24 && (pressed.Enter || q.t > (q.k === LAST ? 1800 : SLIDE))) {
    if (q.k < LAST) { q.k++; q.t = 0; G.fade = 0.8; Snd.select(); }
    else if (q.t > 60) { G.winT = 0; toWin(); }
  }
  return true;
};
const hero = (h, x, y, f, pose = 'idle', sc = 1.5) => { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); drawHero(HEROES[h], 0, 0, f, { pose, t: G.t + h * 16, aim: pose === 'cheer' ? 'up' : 'fwd', muzzle: 0, empty: true }); ctx.restore(); };
const count = (x, y, sc) => { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ENEMY_TYPES.countClockfang.draw({ x: 0, y: 0, t: G.t, timer: 20, state: 'rest', facing: -1, hp: 80, max: 86, hitT: 0, turn: 0, attack: 'fan' }); ctx.restore(); };
function party(t) {
  const A = L13.art;
  blit(A.dusk(), 0, 0); blit(A.far(), 0, 74); M8.glow(330, 126, 70, '#ffe9a0', 0.4); blit(A.tower12(), 330, 218); blit(A.near(), -150, 66);
  // slow fireworks: one opens about every second, small and far away
  for (let i = 0; i < 5; i++) { const u = (t + i * 58) % 290, x = 50 + hsh(i + floor((t + i * 58) / 290) * 7) * 280, y = 44 + hsh(i * 3 + floor((t + i * 58) / 290)) * 50; if (u < 70) for (let j = 0; j < 18; j++) { const a = j * PI / 9, r = u * 0.45 * (j % 2 ? 1 : 0.6); ctx.globalAlpha = 1 - u / 70; R(round(x + cos(a) * r), round(y + sin(a) * r + u * u * 0.003), 2, 2, ['#ffe066', '#ff8a9a', '#7ae4ff', '#8be0a8', '#d7a6ef'][i]); } ctx.globalAlpha = 1; }
  blit(A.street(), 0, FLOOR);
  ctx.save(); ctx.translate(214, 0); ctx.scale(-1, 1); L12.cast.dragon(0, 82 + sin(t * 0.04) * 5, t, 250); ctx.restore();
  blit(A.fountain(), 238, FLOOR); ctx.save(); ctx.translate(238, FLOOR - 14 + sin(t * 0.07) * 2); ctx.scale(0.5, 0.5); L11.drawPaddles(0, 0, -1, floor(t / 20) % 2, 0); ctx.restore();
  count(424, FLOOR, 0.95);
  L13.drawTops(334, FLOOR, -1); L12.cast.wick(196, 150 + sin(t * 0.06) * 5);
  [0, 1, 2].forEach(k => blit(M13.cast.town[k](), 26 + k * 28, FLOOR - abs(round(sin(t * 0.12 + k) * 4))));
  POW_KINDS.human.draw({ x: 276, y: FLOOR, state: 'salute', t, id: 0 });
  hero(0, 122, FLOOR, 1, floor(t / 40) % 2 ? 'jump' : 'idle', 1.3); hero(1, 158, FLOOR, 1, floor(t / 40) % 2 ? 'idle' : 'jump', 1.3);
  for (let i = 0; i < 40; i++) R(round(hsh(i) * W + sin(t * 0.03 + i) * 6), round((hsh(i + 50) * 230 + t * (0.4 + hsh(i + 9) * 0.4)) % 226), 2, 2, ['#ffe066', '#ff8a9a', '#7ae4ff', '#8be0a8'][i % 4]);
}
level.drawScene = () => {
  const q = S.scene;
  if (!q) return false;
  const t = q.t, A = L13.art;
  FLASH = false; ctx.globalAlpha = 1;
  if (q.k < LAST) {
    blit(A.clock(), 0, 0); M8.glow(236, 142, 130, '#ffe9a0', 0.12 + 0.12 * min(1, q.all / 200));
    text('XII', 236, 58, '#ffd95e', 2, 'center'); M13.pl(236, 190, 236, 92, '#b07c1a', 6); M13.pl(237, 190, 237, 74, '#ffd95e', 2);
    const k = min(1, t / 60);
    if (q.k === 0) { count(356, 238 + 8 * k, 1.25); hero(0, 60 + k * 50, 238, 1, k < 1 ? 'run' : 'idle'); hero(1, 20 + k * 50, 238, 1, k < 1 ? 'run' : 'idle'); }
    if (q.k === 1) { count(330, 244, 1.25); hero(0, 110, 238, 1); hero(1, 70, 238, 1); if (t > 30 && t < 200) M8.bubble(300, 104, 'SIGH...'); }
    if (q.k === 2) { count(330, 238, 1.25); hero(0, 200 - (1 - k) * 90, 238, 1, k < 1 ? 'run' : 'idle'); hero(1, 90, 238, 1); COUNT.key(214 + min(1, max(0, t - 70) / 50) * 56, 176, 0.8, COUNT.all()); if (t > 130) M8.bubble(300, 104, 'ME? YES! YES!'); }
  } else party(t);
  R(0, 0, W, 20, '#0b0d1c'); R(0, H - 36, W, 36, '#0b0d1c'); R(0, H - 36, W, 1, '#3a4270');
  const n = floor(max(0, t - 10) * 1.3), L = LINES[q.k];
  text(L[0].slice(0, n), W / 2, H - 30, '#ffffff', 1, 'center'); text(L[1].slice(0, max(0, n - L[0].length)), W / 2, H - 19, '#ffe066', 1, 'center');
  if (q.k === LAST && t > 60) text('THE END', W / 2, 24, '#ffe066', 2, 'center');
  if (t > 60 && floor(G.t / 25) % 2 === 0) text('ENTER', W - 8, H - 9, '#8a93b0', 1, 'right', null);
  if (G.fade > 0) { ctx.fillStyle = 'rgba(0,0,0,' + G.fade.toFixed(2) + ')'; ctx.fillRect(0, 0, W, H); }
  return true;
};

// ---- the mission's files joined -------------------------------------------------------------------------------------
L13.loadRest = () => { S.fight = false; S.calls = []; S.guest = null; S.back = 0; };
L13.beforeRest = () => { L13.hallCam(); L13.fly(); };
L13.tickRest = () => {
  L13.hall(); L13.onHand();
  if (G.time % 4 === 0) L13.warm();
  const boss = G.locks.find(l => l.boss);
  if (boss && boss.active && !G.winT) S.fight = true;
};
}
