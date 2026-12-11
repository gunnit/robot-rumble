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
//   It fights in three ACTS, one for each third of its health:
//   ACT 1      leaps and tail splashes, as above.
//   ACT 2      THE TORPEDO RACK: the lab's rack is strapped to its back. It first calls two Snapjaws (they leap one at
//              a time, never while it leaps itself). While it circles, the rack fires torpedoes high into the sky
//              (two at a time); each falls on a ring it showed from the start (TORP_R): step out.
//   ACT 3      THE STORM: rain, far lightning (L11.stormK, painted by level11_scenery.js). After a leap it leaps a
//              second time straight away (a shorter rest on the rock between), and the torpedoes keep coming.
//   Hearts: one falls when it is down to two thirds and one at a third; a hero on his last heart gets one after each
//   time it is stuck, at most one every 10 seconds (L11.robotDown with a shorter wait).
//   HP MG.HP. It glints, it does not flash (paintGlint; tools/flash/glint-test.mjs holds it to that).
// =====================================================================================================================
{
const Math = globalThis.Math;
const S = M11.spr, put = M11.put;
const LAGOON_WATER = 250;
L11.LAGOON_WATER = LAGOON_WATER;
const MG = { HP: 140, T_CIRCLE: [100, 90, 80], T_TELL: 72, T_LEAP: 54, T_STUCK: [150, 140, 120], T_STUCK2: 90, T_SLIDE: 36, T_TAIL: 52, RING_R: 42, NOSE: 99, LIE: 79, TORP_R: 20, TORPS: [0, 2, 2] };
L11.MG = MG;
const go = (e, s) => { e.state = s; e.st = 0; };
const heroUp = () => { const p = G.p; return !!p && !p.dead && !p.hidden && G.winT <= 0; };
const third = e => e.hp > MG.HP * 2 / 3 ? 0 : e.hp > MG.HP / 3 ? 1 : 2;
let boss = null;
L11.megReset = () => { boss = null; };
// the storm of act 3 (0..1): the scenery darkens, rains and lightens with it
L11.stormK = () => boss && G.enemies.includes(boss) ? boss.storm || 0 : 0;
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
    e.max = MG.HP; e.f = -1; e.side = 1; e.hearts = 0; e.called = false; e.next = 'leap'; e.cycle = 0; e.act = 0; e.storm = 0; e.dbl = false;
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
    e.storm += ((e.act >= 2 && e.state !== 'dying' ? 1 : 0) - e.storm) * 0.01;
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
      // a new act begins with its name across the screen
      if (e.act < k && heroUp()) {
        e.act = k; SFX.roar(); G.shake = Math.max(G.shake, 5);
        G.texts.push({ x: cam + W / 2, y: 140, s: k === 1 ? 'ACT 2: THE TORPEDO RACK!' : 'ACT 3: THE STORM!', t: 140, c: '#ffb060' });
        if (k === 1) L11.tip('torp', 'TORPEDOES FALL ON THE RINGS: STEP OUT!', 170);
        e.st = 0;
      }
      if (e.act >= 1 && !e.dbl && e.st === 24 && heroUp()) volley(e, MG.TORPS[e.act]);
      if (e.st >= (e.dbl ? 30 : MG.T_CIRCLE[k]) && heroUp()) {
        if (k >= 1 && !e.called) { go(e, 'call'); SFX.roar(); }
        else if (e.next === 'tail') { go(e, 'tailTell'); SFX.tell(0); e.tx = clamp(e.x, cam + 80, cam + W - 80); }
        else if (!snapLeaping()) startLeap(e);
      }
    } else if (e.state === 'call') {
      e.y = LAGOON_WATER;
      if (e.st === 30) for (const side of [-1, 1]) {
        const s = makeEnemy({ t: 'snapjaw', x: side < 0 ? cam - 30 : cam + W + 30, lagoon: true, side, cd: side < 0 ? 40 : 150 }, null);
        if (!s.dead) { s.active = true; s.lock = e.lock; G.enemies.push(s); }
      }
      if (e.st === 30) G.texts.push({ x: cam + W / 2, y: 160, s: 'IT CALLS FOR HELP!', t: 90, c: '#ffe066' });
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
      if (e.st >= (e.act >= 2 && !e.dbl ? MG.T_STUCK2 : MG.T_STUCK[k])) {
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
        // act 3: a second leap straight after the first
        if (e.act >= 2 && !e.dbl) { e.dbl = true; e.next = 'leap'; }
        else { e.dbl = false; e.cycle++; e.next = e.cycle % (k === 0 ? 2 : 3) === 0 ? 'tail' : 'leap'; }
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
      ctx.save(); ctx.globalAlpha *= 0.3; ctx.fillStyle = '#04080e'; ctx.beginPath(); ctx.ellipse(x, y + 12, 90, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      const fy = y + 2 + (s === 'tailTell' ? -6 - Math.round(Math.sin(e.st / 3) * 2) : 0) + (s === 'tail' ? -10 : 0);
      paintGlint(e, () => put(S.megfin(warn), x, fy, e.f));
      if (e.act >= 1) {
        // under water only the rack's mast shows behind the fin, its lamp blinking
        const mx = Math.round(x - e.f * 30);
        R(mx - 1, y - 16, 3, 17, OUT); R(mx, y - 15, 1, 15, '#8a96a8');
        R(mx - 2, y - 20, 5, 5, OUT); R(mx - 1, y - 19, 3, 3, Math.floor(e.t / 8) % 2 ? '#ff3b30' : '#ffe066');
      }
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
      if (e.act >= 1) put(S.megGear(Math.floor(e.t / 12) % 3), -e.f * 10, -22, e.f);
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
// ACT 2 and 3: the rack on its back fires torpedoes high up; each falls on its ring (one where the hero stands, the
// others to his sides). The ring shows from the launch, about 80 frames before the torpedo comes down.
function volley(e, n) {
  const p = G.p, cam = G.cam.x, side = rand(0, 1) < 0.5 ? -1 : 1;
  const spots = [p.x, p.x + side * 64, p.x - side * 64].slice(0, n);
  spots.forEach((x, i) => {
    const tx = clamp(x, cam + 24, cam + W - 24);
    G.eb.push({ k: 'torp11', x: e.x + e.f * 8 + i * 6, y: Math.min(LAGOON_WATER, groundAt(e.x)) - 24, vx: 0, vy: i ? 0 : -7, g: 0, life: 400, tx, wait: i * 14, up: true, r: -1 });
  });
}
EB_TYPES.torp11 = {
  r: 6, shootable: true,
  update(b) {
    L11.ring(b.tx, groundAt(b.tx) + 2, MG.TORP_R, !b.up);
    if (b.wait > 0) { b.wait--; b.vy = 0; if (b.wait === 0) { b.vy = -7; Snd.tone('sawtooth', 200, 900, 0.25, 0.04); } return; }
    if (b.up) {
      if (G.t % 2 === 0) G.parts.push({ type: 'smoke', x: b.x, y: b.y + 8, vx: 0, vy: 0.3, life: 18, max: 18, size: 2 });
      if (b.y < -24) { b.up = false; b.x = b.tx; b.y = -30; b.vy = 1.5; b.g = 0.16; b.r = null; Snd.tone('square', 1200, 600, 0.3, 0.03); }
    }
  },
  draw(b) {
    if (b.wait > 0) return;
    ctx.save(); ctx.translate(Math.round(b.x), Math.round(b.y)); ctx.rotate(b.up ? Math.PI / 2 : -Math.PI / 2);   // nose up, then nose down
    put(S.torpedo(1), 0, 0, 1);
    ctx.restore();
  },
  onGround(b) {
    if (b.up) return true;                                            // it set off from the rock: keep climbing
    const gy = groundAt(b.x), p = G.p;
    boom(b.x, gy - 6, 0.9); G.shake = Math.max(G.shake, 3); debris(b.x, gy - 4, 4, '#7a6478');
    Snd.noise(0.3, 0.12, 800);
    if (heroUp() && Math.abs(p.x - b.x) < MG.TORP_R && p.y > gy - 40) hurtPlayer();
  }
};
L11.bossNow = () => boss;
}
