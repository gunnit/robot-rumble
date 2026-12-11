'use strict';
var L11 = L11 || {};
// =====================================================================================================================
// Mission 11 (PREHISTORIC SEAS): the ROBO-MEGALODON, the boss of MEGALODON LAGOON (the locked screen L11.BOSS_AT ..
// +480: a rock, a sand bar, a rock; the lagoon's water in front of them, its surface at L11.LAGOON_WATER).
//
//   circle     its fin cuts through the water in front of the rocks (it cannot be hurt: it is under water)
//   BIG LEAP   it stops, its lamp turns yellow, a big ring lies where the hero stands ('!', T_TELL frames); it leaps
//              out of the water at the side of the screen nearer the hero and comes down head first on the ring. Only
//              the ring hurts, and only while it comes down: run out of the ring. It lands with its body towards the
//              water it came from, so the open side is the way out.
//   STUCK      it lies on the rock, its gills glowing (T_STUCK frames): every hit counts double. It never hurts lying
//              there. Then it slides back into the water.
//   TAIL SPLASH its tail rises out of the water ('!', T_TAIL frames), then slaps: two waves run along the rocks to
//              either side (the engine's ground wave): jump them.
//   In its last third it first calls two Snapjaws (they leap one at a time, never while it leaps itself).
//   Hearts: one falls when it is down to two thirds and one at a third; a hero on his last heart gets one after each
//   time it is stuck, at most one every 10 seconds (L11.robotDown with a shorter wait).
//   HP 125. It glints, it does not flash (paintGlint; tools/flash/glint-test.mjs holds it to that).
// =====================================================================================================================
{
const Math = globalThis.Math;
const S = M11.spr, put = M11.put;
const LAGOON_WATER = 250;
L11.LAGOON_WATER = LAGOON_WATER;
const MG = { HP: 125, T_CIRCLE: [100, 80, 64], T_TELL: 72, T_LEAP: 54, T_STUCK: [150, 150, 140], T_SLIDE: 36, T_TAIL: 52, RING_R: 42, NOSE: 99, LIE: 79 };
L11.MG = MG;
const go = (e, s) => { e.state = s; e.st = 0; };
const heroUp = () => { const p = G.p; return !!p && !p.dead && !p.hidden && G.winT <= 0; };
const third = e => e.hp > MG.HP * 2 / 3 ? 0 : e.hp > MG.HP / 3 ? 1 : 2;
let boss = null;
// no Snapjaw leaps while it leaps or tells a leap
L11.noLeap = () => !!boss && !boss.dead && (boss.state === 'tell' || boss.state === 'leap');
const snapLeaping = () => G.enemies.some(e => e.type === 'snapjaw' && !e.dead && (e.state === 'warn' || e.state === 'leap'));
const SFX = {
  roar() { Snd.tone('sawtooth', 120, 60, 0.6, 0.09); Snd.noise(0.5, 0.06, 500); },
  thud() { Snd.noise(0.5, 0.16, 400); Snd.tone('sine', 90, 40, 0.4, 0.2); },
  tell(k) { Snd.tone('square', 660 + k * 220, 660 + k * 220, 0.06, 0.04); },
  slap() { Snd.noise(0.35, 0.14, 900); Snd.tone('triangle', 300, 120, 0.25, 0.08); }
};

ENEMY_TYPES.megalodon = {
  hp: MG.HP, boss: true, bossName: 'ROBO-MEGALODON', armored: true, edge: 40,
  contact: 'none',
  make(e) {
    boss = e;
    e.max = MG.HP; e.f = -1; e.side = 1; e.hearts = 0; e.called = false; e.next = 'leap'; e.cycle = 0;
    e.y = LAGOON_WATER; go(e, 'intro');
  },
  // damage: none under water, double while it lies on the rock with its gills glowing
  shield(e, d) {
    if (e.state === 'stuck') return d * 2;
    if (e.state === 'leap' || e.state === 'slide') return d;
    return 0;
  },
  update(e) {
    e.st++;
    const p = G.p, cam = G.cam.x, k = third(e);
    e.inv = !(e.state === 'stuck' || e.state === 'leap' || e.state === 'slide');
    // hearts at two thirds and at one third
    if (e.hearts < k) { e.hearts = k; dropItem('heart', clamp(p.x, cam + 40, cam + W - 40), 120, 0); G.texts.push({ x: p.x, y: 110, s: 'A HEART!', t: 70, c: '#ff8a9a' }); }
    if (e.state === 'intro') {
      e.x = Math.max(cam + W / 2 + 60, e.x - 1.6); e.y = LAGOON_WATER; e.f = -1;
      if (e.st === 1) L11.fact('megalodon', 150);          // over by the time the fight (and its health bar) begins
      if (e.st === 20) { SFX.roar(); G.shake = Math.max(G.shake, 4); }
      if (e.st === 40) L11.tip('meg', 'IT LANDS ON THE RING: RUN! THEN SHOOT ITS GILLS', 220);
      if (e.st >= 150) go(e, 'circle');
    } else if (e.state === 'circle') {
      // the fin goes to and fro across the screen
      const tgt = e.f < 0 ? cam + 60 : cam + W - 60;
      e.x += e.f * (1.5 + k * 0.3); e.y = LAGOON_WATER;
      if ((e.f < 0 && e.x < tgt) || (e.f > 0 && e.x > tgt)) e.f = -e.f;
      if (e.st >= MG.T_CIRCLE[k] && heroUp()) {
        if (k === 2 && !e.called) { go(e, 'call'); SFX.roar(); }
        else if (e.next === 'tail') { go(e, 'tailTell'); SFX.tell(0); e.tx = clamp(e.x, cam + 80, cam + W - 80); }
        else if (!snapLeaping()) startLeap(e);
      }
    } else if (e.state === 'call') {
      e.y = LAGOON_WATER;
      if (e.st === 30) for (const side of [-1, 1]) {
        const s = makeEnemy({ t: 'snapjaw', x: side < 0 ? cam - 30 : cam + W + 30, lagoon: true, side, cd: side < 0 ? 40 : 150 }, null);
        if (!s.dead) { s.active = true; s.lock = e.lock; G.enemies.push(s); }
      }
      if (e.st === 30) G.texts.push({ x: cam + W / 2, y: 120, s: 'IT CALLS FOR HELP!', t: 90, c: '#ffe066' });
      if (e.st >= 60) { e.called = true; go(e, 'circle'); }
    } else if (e.state === 'tell') {
      // it swims to its place under the screen's edge; the ring stays where it was put
      e.x += clamp(e.ox0 - e.x, -4, 4); e.y = LAGOON_WATER;
      if (e.st % 18 === 0) SFX.tell(e.st >= MG.T_TELL - 20 ? 1 : 0);
      if (e.st >= MG.T_TELL) { go(e, 'leap'); e.lx = e.x; e.ly = LAGOON_WATER + 26; SFX.roar(); L11.splash(e.x, LAGOON_WATER, 24); }
    } else if (e.state === 'leap') {
      const u = Math.min(1, e.st / MG.T_LEAP), ex = e.tx + e.side * MG.LIE, ey = groundAt(e.tx) - 22, h = (e.ly - ey) + 60;
      e.u = u;
      e.x = e.lx + (ex - e.lx) * u; e.y = e.ly + (ey - e.ly) * u - h * 4 * u * (1 - u);
      // only the ring hurts, and only on the way down
      if (u > 0.6 && heroUp() && Math.abs(p.x - e.tx) < MG.RING_R + 4 && p.y > groundAt(e.tx) - 46) hurtPlayer();
      if (e.st >= MG.T_LEAP) {
        go(e, 'stuck'); SFX.thud(); G.shake = Math.max(G.shake, 7);
        dust(e.tx, groundAt(e.tx), 12); debris(e.tx, groundAt(e.tx) - 4, 8, '#7a6478');
        if (heroUp() && Math.abs(p.x - e.tx) < MG.RING_R + 4 && p.onGround) hurtPlayer();
        L11.tip('gills', 'NOW! SHOOT IT WHILE IT IS STUCK!', 140);
      }
    } else if (e.state === 'stuck') {
      e.y = groundAt(e.tx) - 22;
      if (e.st % 20 === 0) sparks(e.x - e.f * 30, e.y - 10, 2, '#ffb060');
      if (e.st >= MG.T_STUCK[k]) {
        go(e, 'slide'); e.sx = e.x; e.sy = e.y;
        if (L11.robotDown) L11.robotDown(e, clamp(p.x, cam + 40, cam + W - 40), 150, 600);
      }
    } else if (e.state === 'slide') {
      const u = e.st / MG.T_SLIDE;
      e.x = e.sx + e.side * 150 * u * u; e.y = e.sy + (LAGOON_WATER + 20 - e.sy) * u;
      if (e.st === 1) Snd.noise(0.4, 0.08, 700);
      if (e.st >= MG.T_SLIDE) {
        L11.splash(e.x, LAGOON_WATER, 22);
        e.x = clamp(e.x, cam + 40, cam + W - 40); e.f = -e.side; e.y = LAGOON_WATER;
        e.cycle++; e.next = e.cycle % (k === 0 ? 2 : 3) === 0 ? 'tail' : 'leap';
        go(e, 'circle');
      }
    } else if (e.state === 'tailTell') {
      e.x += clamp(e.tx - e.x, -2, 2); e.y = LAGOON_WATER;
      if (e.st % 16 === 0) SFX.tell(1);
      if (e.st >= MG.T_TAIL) {
        go(e, 'tail'); SFX.slap(); G.shake = Math.max(G.shake, 5);
        L11.splash(e.x, LAGOON_WATER, 30);
        for (const v of [-2.3, 2.3]) G.eb.push({ k: 'wave', x: e.x + v * 4, y: groundAt(e.x), vx: v, vy: 0, life: 230 });
      }
    } else if (e.state === 'tail') {
      e.y = LAGOON_WATER;
      if (e.st >= 40) { e.next = 'leap'; go(e, 'circle'); }
    } else if (e.state === 'dying') {
      e.x += Math.sin(e.st / 3) * 0.6;
      if (e.st % 6 === 0) { boom(e.x + rand(-60, 60), e.y + rand(-24, 10), 0.6); sparks(e.x + rand(-50, 50), e.y - 10, 4, '#ffb060'); }
      if (e.st % 24 === 0) G.shake = Math.max(G.shake, 4);
      if (e.st > 70) e.y += 0.5;
      if (e.st === 100) { L11.splash(e.x, LAGOON_WATER, 30); SFX.slap(); }
      if (e.st >= 150) { bossDefeated(e); L11.fact('mixed'); }
    }
  },
  draw(e) {
    const s = e.state, warn = s === 'tell' || s === 'tailTell' || s === 'call';
    if (s === 'intro' || s === 'circle' || s === 'call' || s === 'tell' || s === 'tail' || s === 'tailTell') {
      // under water: a dark shape, the fin (the tail when it slaps)
      const x = Math.round(e.x), y = LAGOON_WATER;
      ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#04080e'; ctx.beginPath(); ctx.ellipse(x, y + 12, 90, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      paintGlint(e, () => put(S.megfin(warn), x, y + 2 + (s === 'tailTell' ? -6 - Math.round(Math.sin(e.st / 3) * 2) : 0) + (s === 'tail' ? -10 : 0), e.f));
      if (e.t % 5 === 0) G.parts.push({ type: 'spark', x: x - e.f * 30, y, vx: -e.f * 0.6, vy: -0.4, g: 0.03, life: 16, max: 16, size: 1, c: '#ffe8d0' });
      if (warn) M8.bang(x, y - 60, e.st);
      if (s === 'tell') L11.ring(e.tx, groundAt(e.tx) + 2, MG.RING_R, e.st > MG.T_TELL - 24);
      return;
    }
    const open = s === 'leap' || s === 'dying' && Math.floor(e.st / 10) % 2 === 0, gills = s === 'stuck' ? 1 : 0;
    let a = 0;
    if (s === 'leap') a = (e.u - 0.5) * 1.1 * (e.f < 0 ? 1 : -1) * -1;
    else if (s === 'stuck') a = 0.1 * -e.f;
    else if (s === 'slide') a = -0.25 * -e.f;
    else if (s === 'dying') a = Math.sin(e.st / 8) * 0.08 + (e.st > 70 ? 0.6 * -e.f : 0);
    paintGlint(e, () => {
      ctx.save(); ctx.translate(Math.round(e.x), Math.round(e.y)); ctx.rotate(a);
      put(S.megalodon(open, gills), 0, 0, e.f);
      ctx.restore();
    });
    if (s === 'stuck') { const gx = e.x + e.f * 34; M8.glow(gx, e.y, 22 + Math.sin(G.t / 5) * 3, '#ffb060', 0.45); }
    if (s === 'slide' || s === 'dying' && e.st > 70) { ctx.fillStyle = 'rgba(255,232,208,0.7)'; ctx.fillRect(Math.round(e.x) - 60, LAGOON_WATER, 120, 1); }
  },
  box(e) {
    const s = e.state;
    if (s === 'leap' || s === 'stuck' || s === 'slide' || s === 'dying') {
      const nose = e.x + e.f * MG.NOSE, tail = e.x - e.f * 80;
      return { x: Math.min(nose, tail), y: e.y - 30, w: Math.abs(nose - tail), h: 44 };
    }
    return L11.FAR;
  },
  onKill(e, cx, cy, b) {
    go(e, 'dying'); e.inv = true;
    G.winT = 360;
    boom(cx, cy, 1.6); G.shake = Math.max(G.shake, 8);
    addScore(5000, cx, b.y);
    say('Hooray!', 1.1, 1.1);
    G.texts.push({ x: cx, y: b.y - 20, s: 'MEGALODON STOPPED!', t: 150, c: '#ffe066' });
    for (const o of G.enemies) if (o !== e && !o.dead) { boom(o.x, o.y - 10, 0.6); o.dead = true; }
    return 'dying';
  }
};
// the leap: a ring where the hero stands; it comes from the side of the screen nearer to him, so the open side is
// the way out
function startLeap(e) {
  const p = G.p, cam = G.cam.x;
  e.tx = clamp(p.x, cam + 50, cam + W - 50);
  e.side = e.tx - cam < W / 2 ? 1 : -1;                  // the takeoff side: the far side, so it lies across the screen, not off its edge
  e.f = -e.side;
  e.ox0 = clamp(e.tx + e.side * 200, cam + 24, cam + W - 24);   // its fin stays on the screen while the ring shows
  go(e, 'tell'); SFX.tell(0);
}
L11.bossNow = () => boss;
}
