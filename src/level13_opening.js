'use strict';
// =====================================================================================================================
// Mission 13's opening (five seconds, Enter skips): New Year's Eve on the square, the Count flies to the clock with his
// golden key, one stroke, and a ring of still air runs over the town: everybody freezes but the hero.
// A full-screen picture of its own (level.intro); the mission underneath waits. Fire keys do nothing here.
// =====================================================================================================================
{
const Math = globalThis.Math;
const { abs, min, max, sin, cos, round, PI } = Math;
const S = L13.s, { level, FLOOR } = L13, { blit, blitF } = M8.px;
const FLY = 100, STROKE = 216, STOP = 400, TOWER = [330, 126];
let t = 0;
const reach = () => max(0, t - STROKE) * 4.4;          // how far the still air has come from the clock
const still = (x, y) => Math.hypot(x - TOWER[0], y - TOWER[1]) < reach();
level.intro = {
  start() { t = 0; G.introKeys = {}; },
  update() {
    t++;
    if (t % 30 === 1 && t < STROKE) Snd.tone('triangle', t % 60 === 1 ? 880 : 660, 640, 0.04, 0.07);   // tick, tock
    if (t === STROKE) { Snd.tone('sine', 196, 194, 1.6, 0.26); Snd.tone('triangle', 98, 97, 1.8, 0.22); G.shake = 4; }
    L13.warm();
    if (t < STOP && !(t > 12 && tap('ok'))) return false;
    G.fade = 0.8; G.banner = { s: level.sections[0].name, t: 170 }; G.big = { s: level.startText, t: 100 }; say(level.startSay, 1, 1);
    return true;
  },
  draw() {
    const A = L13.art, cold = reach();
    blit(A.dusk(), 0, 0); blit(A.far(), 0, 74); M8.glow(TOWER[0], TOWER[1], 66, '#ffe9a0', 0.34); blit(A.tower(), 330, 218); blit(A.near(), -150, 66); blit(A.street(), 0, FLOOR);
    // the fountain runs until the still air reaches it
    const ft = min(t, STROKE + 42);
    blit(A.fountain(), 238, FLOOR);
    for (const d of [-1, 1]) for (let j = 0; j < 3; j++) for (let i = 0; i < 10; i++) { const u = ((i / 10) + ft * 0.018 + j * 0.03) % 1; R(round(238 + d * u * (12 + j * 9)), round(184 - sin(u * 2.5) * (26 - j * 4) + u * u * 34), 2, 2, i % 3 ? '#7ae4ff' : '#ffffff'); }
    // the people of the town and their pigeons
    [[52, 0], [292, 1], [408, 2], [448, 0]].forEach(([x, k], i) => {
      const cut = STROKE + Math.hypot(x - TOWER[0], 206 - TOWER[1]) / 4.4, q = min(t, cut), px = x + sin(q * 0.02 + i) * 12, s = M13.cast.town[k]();
      if (still(x, 206)) { M13.ice(s, round(px), FLOOR); M13.moteFrozen(px, FLOOR - 22, t); } else blitF(s, round(px), FLOOR - abs(round(sin(q * 0.14 + i) * 2)), cos(q * 0.02 + i) > 0 ? 1 : -1);
    });
    for (let i = 0; i < 4; i++) { const q = min(t, STROKE + 30 + i * 8), x = 20 + i * 110 + q * 0.5, y = 96 + (i % 2) * 22 + sin(q * 0.07 + i) * 8; blitF(M13.cast.pigeon(), round(x), round(y), -1); }
    // the Count, on his way to the clock
    const k = min(1, max(0, t - FLY) / 100), e = k * k * (3 - 2 * k);
    if (t > FLY && t < STROKE + 10) { const x = -70 + e * 392, y = 60 + sin(t * 0.08) * 5 + e * 40, sc = 0.62 - e * 0.34; COUNT.draw(x, y + 40 * sc, sc, 1, t); COUNT.key(x + 40 * sc, y - 14 * sc, sc * 0.8, COUNT.all()); }
    // the ring of still air
    if (cold > 0 && cold < 560) { ctx.save(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(122,228,255,' + max(0, 0.6 - cold / 900).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(TOWER[0], TOWER[1], cold, 0, PI * 2); ctx.stroke(); ctx.restore(); }
    if (cold > 0) { ctx.save(); ctx.beginPath(); ctx.arc(TOWER[0], TOWER[1], cold, 0, PI * 2); ctx.clip(); ctx.fillStyle = 'rgba(80,150,255,0.12)'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    // the hero, who still moves
    const run = t < 80, x = run ? -20 + t * 1.7 : 116;
    ctx.save(); ctx.translate(x, FLOOR); ctx.scale(1.3, 1.3); drawHero(HEROES[G.hero], 0, 0, t > STROKE + 110 && t < STROKE + 140 ? -1 : 1, { pose: run ? 'run' : 'idle', t, aim: t > FLY + 30 && t < STROKE ? 'up' : 'fwd', muzzle: 0 }); ctx.restore();
    if (t > STROKE + 84) M8.bubble(124, FLOOR - 58, t < STROKE + 134 ? 'HELLO?' : 'STOP THAT CLOCK!');
    R(0, 0, W, 34, '#0b0d1c'); R(0, 236, W, 34, '#0b0d1c');
    text('MIDNIGHT CLOCK TOWER', W / 2, 10, '#ffe066', 2, 'center');
    text(t < FLY ? "NEW YEAR'S EVE. THE TOWN WAITS FOR MIDNIGHT." : t < STROKE ? 'COUNT CLOCKFANG FLIES TO THE GREAT CLOCK WITH HIS KEY!' : t < STROKE + 84 ? 'ONE STROKE, AND TIME STANDS STILL...' : 'THE GOLDEN KEY PIECES KEPT YOU SAFE. RUN!', W / 2, 242, '#ffffff', 1, 'center');
    text('ENTER TO SKIP', W / 2, 256, '#8a93b0', 1, 'center');
  }
};
}
