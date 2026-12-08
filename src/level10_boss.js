'use strict';
var L10 = L10 || {};
// =====================================================================================================================
// Mission 10 (WINTER TOY WORKS): THE JACK-IN-THE-BOX KING, a cheeky jester on a spring. He is not scary: he laughs,
// gets dizzy and in the end simply winds down and falls asleep. Looks: level10_kit.js (he is painted in parts).
//
// The rule of the fight: nothing he does hurts without a warning first (yellow eyes, a red '!', a ring on the floor
// where something will land), every attack has a way out, and what you must shoot is pointed at with an arrow.
//
//   PART 1: IN HIS BOX (the first half of his health). The box is armoured: shots bounce off it. On its front the
//   CRANK turns his tune: every shot on the crank hurts him and fills the JAM gauge. Full (10) = the tune jams, he
//   flops out of the box DIZZY for 190 frames: now every shot on him counts double.
//     TOY TOSS   arm up with yellow eyes for 50 frames, two rings on the floor: one in front of the hero and one
//                behind him, never on him. Then two tin drummers fly to the rings (70 frames in the air: they can
//                be shot down; walking into one hurts). A drummer that lands plays its roll and charges like any
//                other. At most three of his drummers at a time.
//     POP!       he ducks into the box, the box sinks into the floor. Its shadow follows the hero for 90 frames,
//                stops, and after 60 more frames of a fast ring the box shoots up there: walk out of the ring
//                (a child standing in its middle can start as late as 36 frames in).
//                After being dizzy he always hides this way first (so he cannot be kept dizzy for ever).
//   PART 2: ON HIS SPRING (the box has fallen apart; a heart drops out of it).
//     BOING      yellow eyes and a ring where he will land (the hero's place when he squats): 44 frames, then a hop
//                of 46 frames. Landing on the hero hurts; touching him at rest does not, and he walls nobody in:
//                a walking hero passes his foot, beside a wall he moves a standing one out. Two hops, then
//     WIND UP    his spring has run down: he turns round to wind the big key in his back for 150 frames. Every shot
//                counts double. A hero on his last heart finds a heart beside him (at most one every 10 seconds).
//   Beaten: he winds down and falls asleep, his drummers topple; the pets hop round him (PROP kingwreck).
//
// ENEMY_TYPES.jackking  the King (boss). ENEMY_TYPES.jackcrank: the crank, a target of its own that passes every hit
// on to him. EB_TYPES.tossdrum: a tin drummer in the air. After a continue he comes back with the health he had
// (75 % at most, 25 % at least: L10.kingKeep). A big robot glints: his draw goes through paintGlint, he never flashes.
// Everything is private to the block. rand() only in update code.
// =====================================================================================================================
{
const Math = globalThis.Math;
const S = M10.spr, put = M10.put, blit = M8.px.blit, pxl = M10.pxLine, SFX = L10.SFX;
const FLOOR = 232;
const KG = {
  HP: 320, X: 372,                       // his health; where the box stops, from the screen's left edge
  IDLE: 84,                              // frames between attacks in the box
  TOSS_WARN: 50, TOSS_T: 70, TOSS_G: 0.12, KIDS: 3,
  POP_DOWN: 40, POP_FOLLOW: 90, POP_V: 2.2, POP_WARN: 60, POP_UP: 10, SINK: 70,
  JAM: 10, DIZZY: 190, FLOP: 14,
  BREAK: 90,
  AWAY_D: 190,                           // with no room to throw he comes up this far from the hero instead of under him
  HOP_WAIT: 44, HOP_T: 46, HOP_H: 112, HOPS: 2, WIND: 150, LAND: 28,
  HALF: 38, BOXH: 58, CRANK: 52          // half the box's width, its height, the crank's distance from its middle
};
L10.KG = KG;
const go = (e, s) => { e.state = s; e.st = 0; };
const heroUp = () => { const p = G.p; return !!p && !p.dead && !p.hidden && !G.intro && G.winT <= 0; };
const word = (x, y, s, c = '#ffe066', t = 50) => G.texts.push({ x, y, s, t, c });
const kids = () => G.enemies.filter(o => o.type === 'tindrummer' && o.kid && !o.dead);
const ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const B = {
  boing() { Snd.tone('sine', 180, 620, 0.22, 0.07); Snd.tone('triangle', 240, 760, 0.16, 0.04, 0.03); },
  laugh() { for (let i = 0; i < 4; i++) Snd.tone('square', 620 - i * 60, 520 - i * 60, 0.07, 0.035, i * 0.1); },
  clank() { Snd.tone('square', 1500, 1100, 0.04, 0.03); },
  crank() { Snd.tone('triangle', 900, 1500, 0.05, 0.05); Snd.noise(0.03, 0.04, 5000); },
  jam() { Snd.tone('sawtooth', 700, 160, 0.5, 0.07); Snd.tone('square', 1200, 300, 0.3, 0.04, 0.1); },
  rumble() { Snd.noise(0.12, 0.05, 260); },
  thud() { Snd.noise(0.16, 0.1, 420); Snd.tone('sine', 120, 50, 0.2, 0.09); },
  crack() { Snd.noise(0.2, 0.09, 1800); Snd.tone('square', 300, 90, 0.2, 0.05); },
  click() { Snd.tone('square', 1800, 1700, 0.025, 0.03); },
  down(k) { Snd.tone('triangle', 520 - k * 50, 420 - k * 50, 0.3, 0.05); }
};
const speak = (e, s, t = 80) => { e.say = { s, t }; };
const FALLS = { tindrummer: 1, nesty: 1, skid: 1 };         // the toys that topple when he is beaten

// ---------------------------------------------------------------------------------------------------------------------
// Where his parts are. Everything below is in his own frame, as the kit paints him (facing left): the crank and the
// hero he faces are at negative x, his back at positive x; y is measured from the floor (negative = up).
// wx(e, x) is the world x of his own x: e.x + x while he faces left (e.facing = -1), e.x - x when he faces right.
// ---------------------------------------------------------------------------------------------------------------------
const wx = (e, lx) => e.x + (e.facing < 0 ? lx : -lx);
// part 1: the neck (where the spring ends and his ruff begins)
function neck1(e) {
  const u = e.up, rx = 2 + Math.sin(e.t / 23) * 3 * Math.min(1, u), ry = 14 - 118 * u + Math.sin(e.t / 14) * 3 * Math.min(1, u);
  if (!(e.flop > 0)) return [rx, ry];
  const f = ease(e.flop), a = (1 - f) * (1 - f), b = 2 * f * (1 - f), c = f * f;
  return [a * rx + b * -66 + c * -58, a * ry + b * -112 + c * -8 + (f >= 1 ? Math.sin(e.t / 9) * 1.5 : 0)];
}
// part 2: how long his spring is (neck above the foot) and how high the foot is off the floor (e.hy)
const springLen = e => e.sl ?? 30;
// a coil spring from (x0, y0) to (x1, y1), bent through (cx, cy): n half turns, w wide
function spring(x0, y0, cx, cy, x1, y1, n, w) {
  let px = x0, py = y0;
  for (let i = 1; i <= n; i++) {
    const u = i / n, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u;
    let x = a * x0 + b * cx + c * x1, y = a * y0 + b * cy + c * y1;
    if (i < n) {
      const tx = 2 * (1 - u) * (cx - x0) + 2 * u * (x1 - cx), ty = 2 * (1 - u) * (cy - y0) + 2 * u * (y1 - cy), l = Math.hypot(tx, ty) || 1, s = (i % 2 ? 1 : -1) * w;
      x += -ty / l * s; y += tx / l * s;
    }
    pxl(px, py, x, y, 2, i % 2 ? '#c8ccd8' : '#7c8298');
    px = x; py = y;
  }
}
// can the crank be shot right now?
const crankOpen = e => e.ph === 1 && !e.inv && !e.dying && e.sink <= 0 && !(e.flop > 0) && (e.state === 'idle' || e.state === 'tossWarn' || e.state === 'toss');

// ---------------------------------------------------------------------------------------------------------------------
// Part 1
// ---------------------------------------------------------------------------------------------------------------------
function riseTo(e, target) {             // his spring: out of the box with a bounce, back in without one
  if (target > 0) { e.upV = ((e.upV || 0) + (target - e.up) * 0.22) * 0.74; e.up = Math.max(0, e.up + e.upV); }
  else { e.upV = 0; e.up = Math.max(0, e.up - 0.08); }
}
function broke(e) {
  if (e.hp > e.max / 2) return false;
  go(e, 'break'); e.inv = true; e.mood = 'dizzy'; e.jam = 0; e.pend = 0;
  G.eb = G.eb.filter(x => x.k !== 'tossdrum');           // drummers still in the air are dropped
  B.crack(); word(e.x, FLOOR - 96, 'CRACK!', '#ffe066', 60);
  return true;
}
function jammed(e) {
  if (e.jam < KG.JAM) return false;
  go(e, 'dizzy'); e.jam = 0; e.mood = 'dizzy'; e.pend = 0;
  B.jam(); word(wx(e, -40), FLOOR - 120, 'JAMMED!', '#ffe066', 70);
  sparks(wx(e, -KG.CRANK), FLOOR - 28, 10, '#ffe066');
  if (L10.robotDown) L10.robotDown(e, wx(e, -70), FLOOR - 60);
  say('Dizzy!', 1.3, 1.1);
  return true;
}
function nextAttack(e) {
  if (!heroUp()) { e.st = 0; return; }
  const want = e.force || ['toss', 'toss', 'pop'][e.n++ % 3];
  if (e.force) e.n = 0;                                  // after hiding he starts his round again: toss, toss, POP!
  e.force = null;
  e.away = false;
  if (want === 'toss' && tossPlan(e)) { go(e, 'tossWarn'); e.mood = 'toss'; SFX.tick(0); }
  else {
    // no room to throw (the hero is in the corner beside him): this time he does not come up under the hero, he moves
    // off towards the middle of the hall, and throws from there next. So a corner is safe from POP!, not from drummers.
    e.away = want === 'toss' && e.tight;
    go(e, 'popDown'); e.mood = 'laugh'; B.laugh();
  }
}
// Where the drummers will land: one in front of the hero and one behind him (46 px each way), never on him, never in
// the box. Where there is no room behind him (a wall), the second lands further in front instead.
function tossPlan(e) {
  const flying = G.eb.filter(b => b.k === 'tossdrum').length;                                   // thrown, not landed yet
  const p = G.p, cam = G.cam.x, room = KG.KIDS - kids().length - flying, s = e.facing < 0 ? 1 : -1;   // s: from the hero to the box
  const lo = e.facing < 0 ? cam + 20 : e.x + 92, hi = e.facing < 0 ? e.x - 92 : cam + W - 20;
  e.tight = false;                                       // true: there are drummers to throw, but nowhere to land them
  if (room < 1) return false;
  const ok = x => x >= lo && x <= hi && Math.abs(x - p.x) >= 30, tg = [];
  if (hi - lo >= 40) for (const x of [p.x + s * 46, p.x - s * 46, p.x + s * 96, p.x - s * 96]) if (tg.length < Math.min(2, room) && ok(x) && tg.every(q => Math.abs(q - x) >= 40)) tg.push(x);
  if (!tg.length) { e.tight = true; return false; }
  e.tg = tg; e.sqn = (e.sqn || 0) + 1;
  return true;
}
function throwOne(e, i) {
  const tx = e.tg[i], nk = neck1(e), hx = wx(e, nk[0] - 43), hy = FLOOR + nk[1] - 42, T = KG.TOSS_T, g = KG.TOSS_G;
  G.eb.push({ k: 'tossdrum', x: hx, y: hy, vx: (tx - hx) / T, vy: (FLOOR - hy - 0.5 * g * T * T) / T, g, life: 260, tx, sq: 'k' + e.sqn + ':' + i, t: 0 });
  SFX.toss();
}
// The crank sticks out of the front of the box. The hero cannot stand in it: his shots would start behind it.
function keepOff(e) {
  const p = G.p;
  if (!heroUp() || p.ride || e.sink > 0 || e.inv || p.y < FLOOR - 50) return;
  const d = (p.x - e.x) * (e.facing < 0 ? -1 : 1), edge = KG.CRANK + 24;          // d: how far in front of the box's middle he is
  if (d > 0 && d < edge) p.x = clamp(p.x + (e.facing < 0 ? -1 : 1) * Math.min(3, edge - d), G.cam.x + 8, G.cam.x + W - 8);
}
function phase1(e) {
  const p = G.p, cam = G.cam.x;
  e.y = FLOOR;
  keepOff(e);
  if (e.state === 'intro') {
    const tx = cam + KG.X;
    e.inv = true;
    // the box pushes the hero along in front of it and keeps him there until the fight begins (his entrance has no
    // contact): the fight starts with the crank facing him, and nobody ends up in the gap behind the box
    const front = Math.max(tx, e.x - 1.6) - KG.HALF - 8;
    if (p && !p.dead && p.x > front) p.x = Math.max(cam + 8, front);
    if (e.x > tx) {
      e.x = Math.max(tx, e.x - 1.6);
      if (e.st % 8 === 0) dust(e.x - 30, FLOOR, 1, 1);
      if (e.st % 16 === 0) B.rumble();
    } else {
      e.k = (e.k || 0) + 1;
      if (e.k === 20 || e.k === 30) B.click();
      if (e.k === 40) { e.lid = 1; B.boing(); }
      if (e.k >= 40) riseTo(e, 1);
      if (e.k === 62) { e.mood = 'laugh'; B.laugh(); speak(e, 'ALL THE TOYS ARE MINE!', 90); say('Ha ha ha! All the toys are mine!', 1.5, 1.15); }
      if (e.k >= 150) {
        e.inv = false; e.mood = 'idle'; e.wait = 50; go(e, 'idle');
        if (e.hp > e.max / 2) { if (L10.tip) L10.tip('crank', 'SHOOT THE CRANK TO JAM HIS TUNE!', 230); e.arrow = 260; }
      }
    }
    return;
  }
  if (e.state === 'idle') {
    riseTo(e, 1); e.ca += 0.14;
    if (e.st === 40) e.mood = 'idle';
    // the hero has got behind him (it takes a respawn): he turns round
    if (heroUp() && (p.x - e.x) * e.facing < -20) { if (++e.behind > 30) { e.facing = -e.facing; e.behind = 0; dust(e.x, FLOOR, 4, 0); B.thud(); } } else e.behind = 0;
    if (broke(e) || jammed(e)) return;
    if (e.st >= (e.wait || KG.IDLE)) { e.wait = KG.IDLE; nextAttack(e); }
  } else if (e.state === 'tossWarn') {
    riseTo(e, 1); e.ca += 0.2;
    if (e.st === 25) SFX.tick(1);
    if (broke(e) || jammed(e)) return;
    if (e.st >= KG.TOSS_WARN) { go(e, 'toss'); e.pend = e.tg.length; }
  } else if (e.state === 'toss') {
    riseTo(e, 1); e.ca += 0.14;
    if (broke(e) || jammed(e)) return;
    if (e.pend > 0 && e.st % 14 === 1) { throwOne(e, e.tg.length - e.pend); e.pend--; }
    if (e.st === 24) { e.mood = 'laugh'; }
    if (e.st >= 44) { e.mood = 'idle'; go(e, 'idle'); }
  } else if (e.state === 'dizzy') {
    e.flop = Math.min(1, e.flop + 1 / KG.FLOP);
    if (e.st % 30 === 0) Snd.tone('sine', 700, 500, 0.2, 0.03);
    if (broke(e)) return;
    if (e.st >= KG.DIZZY) { go(e, 'recover'); e.mood = 'idle'; }
  } else if (e.state === 'recover') {
    e.flop = Math.max(0, e.flop - 1 / 20);
    if (broke(e)) return;
    if (e.st >= 30 && e.flop <= 0) { e.force = 'pop'; e.wait = 24; go(e, 'idle'); }
  } else if (e.state === 'popDown') {
    e.inv = true;
    riseTo(e, 0);
    if (e.st === 16) { e.lid = 0; B.click(); }
    if (e.st > 18) { e.sink = Math.min(KG.SINK, e.sink + KG.SINK / (KG.POP_DOWN - 18)); if (e.st % 5 === 0) { dust(e.x - 30, FLOOR, 1, -1); dust(e.x + 30, FLOOR, 1, 1); } }
    if (e.st % 10 === 0) B.rumble();
    if (e.st >= KG.POP_DOWN) { e.sink = KG.SINK; go(e, 'under'); }
  } else if (e.state === 'under') {
    // his shadow follows the hero; moving off (e.away), it goes AWAY_D px past him towards the middle of the hall
    const to = e.away ? p.x + (p.x < cam + W / 2 ? KG.AWAY_D : -KG.AWAY_D) : p.x;
    if (heroUp()) e.x += clamp(to - e.x, -KG.POP_V, KG.POP_V);
    e.x = clamp(e.x, cam + 90, cam + W - 90);          // room for the hero on both sides of the box
    if (e.st % 12 === 0) { B.rumble(); dust(e.x + rand(-20, 20), FLOOR, 1, 0); }
    if (e.st >= KG.POP_FOLLOW) { go(e, 'popWarn'); SFX.tick(1); }
  } else if (e.state === 'popWarn') {
    if (e.st % 6 === 0) { B.rumble(); dust(e.x + rand(-30, 30), FLOOR, 1, 0); }
    if (e.st % 11 === 0) SFX.tick(1);
    if (e.st >= KG.POP_WARN) { go(e, 'popUp'); B.boing(); G.shake = Math.max(G.shake, 2); }
  } else if (e.state === 'popUp') {
    e.sink = Math.max(0, e.sink - KG.SINK / KG.POP_UP);
    if (e.st === 1) { dust(e.x - 36, FLOOR, 4, -1); dust(e.x + 36, FLOOR, 4, 1); }
    if (e.st >= KG.POP_UP) { e.sink = 0; e.facing = p.x < e.x ? -1 : 1; e.lid = 1; e.mood = 'laugh'; B.laugh(); go(e, 'popOut'); }
  } else if (e.state === 'popOut') {
    riseTo(e, 1);
    if (e.st >= 26) { e.inv = false; e.away = false; e.wait = 60; go(e, 'idle'); }
  } else if (e.state === 'break') {
    // the box falls apart: three cracks, then its boards fly and he is left on his spring
    e.flop = Math.max(0, e.flop - 1 / 12); riseTo(e, 1);
    if (e.st === 22 || e.st === 44) { B.crack(); debris(e.x + rand(-30, 30), FLOOR - rand(10, 50), 5, '#5a2a8c'); sparks(e.x, FLOOR - 30, 6, '#e8b830'); }
    if (e.st === 62) {
      B.crack(); boom(e.x, FLOOR - 30, 0.9);
      debris(e.x - 20, FLOOR - 40, 7, '#5a2a8c'); debris(e.x + 20, FLOOR - 30, 7, '#e8b830'); debris(wx(e, -KG.CRANK), FLOOR - 28, 4, '#b82a34');
      e.ph = 2; e.sl = 44; e.hy = 0; e.flop = 0; e.sink = 0; e.mood = 'sad';
      speak(e, 'MY BOX!', 70); say('My box!', 1.5, 1.1);
      dropItem('heart', wx(e, -40), FLOOR - 50, e.facing);
    }
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// Part 2
// ---------------------------------------------------------------------------------------------------------------------
const quick = e => e.hp < e.max * 0.2 ? 8 : 0;          // near the end he squats a little shorter
function phase2(e) {
  const p = G.p, cam = G.cam.x;
  e.y = FLOOR;
  // On the floor he gently moves the hero off his foot: nobody stands inside the King. But nobody is walled in by
  // him either: a hero who is walking (Left or Right held) walks through, and beside a wall the King moves him out
  // to the open side, so the way out of a BOING ring between the King and a wall is always open.
  if (heroUp() && !p.ride && !(e.hy > 0) && Math.abs(p.x - e.x) < 22 && p.y > FLOOR - 40 && !ctl('left') && !ctl('right')) {
    const d = p.x - e.x;
    const side = e.x - cam < 52 ? 1 : cam + W - e.x < 52 ? -1 : d > 0 || (d === 0 && e.facing > 0) ? 1 : -1;
    p.x = clamp(p.x + side * (d * side >= 0 ? Math.min(2.5, 22 - Math.abs(d)) : 2.5), cam + 8, cam + W - 8);
  }
  if (e.state === 'break') {
    e.sl += (30 - e.sl) * 0.2;
    if (e.st >= KG.BREAK) { e.inv = false; e.hopN = 0; go(e, 'hopWait'); }
    return;
  }
  if (e.state === 'hopWait') {
    if (e.st === 1) {
      if (!heroUp()) { e.st = 0; e.mood = 'idle'; e.sl += (30 - e.sl) * 0.2; return; }
      e.tx = clamp(p.x, cam + 30, cam + W - 30); e.facing = e.tx < e.x ? -1 : 1; e.mood = 'warn'; SFX.tick(0);
    }
    const n = KG.HOP_WAIT - quick(e);
    e.sl += ((e.st > n - 16 ? 16 : 30) - e.sl) * 0.25;                // he squats before the hop
    if (e.st === n - 16) SFX.tick(1);
    if (e.st >= n) { go(e, 'hop'); e.x0 = e.x; e.mood = 'laugh'; B.boing(); }
  } else if (e.state === 'hop') {
    const u = Math.min(1, e.st / KG.HOP_T);
    e.x = e.x0 + (e.tx - e.x0) * u; e.hy = 4 * KG.HOP_H * u * (1 - u);
    e.sl += ((u < 0.8 ? 46 : 22) - e.sl) * 0.3;
    if (u >= 1) {
      e.hy = 0; e.x = e.tx; e.hopN++;
      B.thud(); G.shake = Math.max(G.shake, 2); dust(e.x - 14, FLOOR, 4, -1); dust(e.x + 14, FLOOR, 4, 1);
      if (heroUp() && Math.abs(p.x - e.x) < KG.LAND && p.y > FLOOR - 36) hurtPlayer();
      if (e.hopN >= KG.HOPS) {
        go(e, 'wind'); e.mood = 'back'; e.hopN = 0;
        // a hero on his last heart: one falls out of the King's pocket between the two of them, 40 px from the King
        // at most (on a hero who stands closer), at most one every 10 seconds
        if (L10.robotDown) L10.robotDown(e, clamp(e.x + clamp(p.x - e.x, -40, 40), cam + 16, cam + W - 16), FLOOR - 50, 600);
        if (L10.tip && L10.tip('key', 'HE IS WINDING UP: SHOOT THE KEY!', 200)) e.arrow = 150;
      } else go(e, 'hopWait');
    }
  } else if (e.state === 'wind') {
    e.sl += (24 + Math.sin(e.st / 6) * 2 - e.sl) * 0.25;
    if (e.st % 18 === 0) { B.click(); word(e.x + rand(-10, 10), FLOOR - 74, 'CLICK', '#cfd6ea', 26); }
    if (e.st >= KG.WIND - quick(e) * 3) { e.mood = 'idle'; go(e, 'hopWait'); }
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// Beaten: he winds down. 150 frames later the mission is won and what is left of him is a prop (asleep).
// ---------------------------------------------------------------------------------------------------------------------
function downUpdate(e) {
  e.mood = 'sad'; e.flop = Math.max(0, (e.flop || 0) - 0.08);
  if (e.hy > 0) e.hy = Math.max(0, e.hy - 5);
  if (e.ph === 2) e.sl += ((e.st < 100 ? 30 + Math.sin(e.st / 5) * (100 - e.st) / 12 : 12) - e.sl) * 0.2; else riseTo(e, e.st < 100 ? 1 : 0.45);
  if (e.st % 30 === 5 && e.st < 130) { B.down(Math.floor(e.st / 30)); word(e.x + rand(-12, 12), FLOOR - 80 - (e.ph === 1 ? 60 : 0), e.st < 60 ? 'TICK' : 'tick', '#cfd6ea', 30); }
  if (e.st === 40) speak(e, 'SO... SLEEPY...', 90);
  if (e.st >= 150) {
    const o = makeProp({ k: 'kingwreck', x: e.x, y: FLOOR, f: e.facing, ph: e.ph, sl: e.ph === 2 ? e.sl : 12, up: e.up });
    if (o) G.props.push(o);
    G.big = { s: 'PRESENTS SAVED!', t: 130 };
    say('The presents are safe!', 1.1, 1.05);
    bossDefeated(e);
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// Painting. paintKing paints every part that glints (it runs twice while he glints); marks and words come after it.
// ---------------------------------------------------------------------------------------------------------------------
function paintKing(e, o) {
  const ph = o ? o.ph : e.ph, mood = e.mood || 'idle';
  ctx.save();
  ctx.translate(Math.round(e.x), FLOOR); ctx.scale(e.facing < 0 ? 1 : -1, 1);
  if (ph === 2) {
    const hy = Math.round(e.hy || 0), sl = springLen(e), nx = e.dying || o ? 0 : Math.sin(e.t / 17) * 2;
    ctx.translate(0, -hy);
    blit(S.kingFoot(), 0, 0);
    spring(0, -8, nx / 2, -sl / 2 - 4, nx, -sl + 4, 6, 6);
    blit(S.kingTop(mood), nx, -sl);
    ctx.restore(); return;
  }
  // part 1: nothing shows under the floor
  ctx.beginPath(); ctx.rect(-160, -300, 320, 300); ctx.clip();
  const shake = e.state === 'break' ? (e.st % 4 < 2 ? 1 : -1) : e.state === 'intro' && e.k > 18 && e.k < 40 && e.k % 6 < 3 ? 1 : 0;
  ctx.translate(shake, Math.round(e.sink));
  const nk = neck1(e), flopped = e.flop > 0;
  const top = () => { spring(0, -56, flopped ? nk[0] * 0.45 : nk[0] / 2, flopped ? Math.min(-100, nk[1] - 30) : (nk[1] - 56) / 2, nk[0], nk[1] + 4, flopped ? 11 : 8, 7); blit(S.kingTop(mood), nk[0], nk[1]); };
  if (e.lid >= 1) blit(S.kingLid(true), 0, -KG.BOXH);
  if (!flopped && e.up > 0.02) { ctx.save(); ctx.beginPath(); ctx.rect(-160, -400, 320, 400 - KG.BOXH); ctx.clip(); top(); ctx.restore(); }
  blit(S.kingBox(), 0, 0);
  blit(S.crank(Math.floor(e.ca) & 7, e.jam > 0 || e.arrow > 0), -44, -28);
  if (e.lid < 1) blit(S.kingLid(false), 0, -KG.BOXH);
  if (flopped) top();
  ctx.restore();
}
// a small yellow arrow that bobs over (x, y)
function arrow(x, y) {
  x = Math.round(x); y = Math.round(y + Math.sin(G.t / 6) * 2);
  ctx.fillStyle = '#1a1020'; ctx.fillRect(x - 4, y - 9, 9, 6); ctx.fillRect(x - 6, y - 4, 13, 3); ctx.fillRect(x - 4, y - 1, 9, 2); ctx.fillRect(x - 2, y + 1, 5, 2); ctx.fillRect(x, y + 3, 1, 1);
  ctx.fillStyle = '#ffe066'; ctx.fillRect(x - 3, y - 8, 7, 5); ctx.fillRect(x - 5, y - 3, 11, 1); ctx.fillRect(x - 4, y - 2, 9, 1); ctx.fillRect(x - 3, y - 1, 7, 1); ctx.fillRect(x - 2, y, 5, 1); ctx.fillRect(x - 1, y + 1, 3, 1); ctx.fillRect(x, y + 2, 1, 1);
}
function kingDraw(e) {
  const F = FLASH; FLASH = false;
  const ph = e.ph, st = e.state;
  // the trapdoor he sinks through, his shadow under the floor, the rings
  if (ph === 1 && e.sink > 0 && st !== 'under' && st !== 'popWarn') R(Math.round(e.x) - 41, FLOOR, 82, 3, '#1a1020');
  if (st === 'under' || st === 'popWarn') {
    ctx.fillStyle = 'rgba(20,8,14,0.45)'; ctx.fillRect(Math.round(e.x) - 34, FLOOR, 68, 3); ctx.fillRect(Math.round(e.x) - 26, FLOOR + 3, 52, 2);
    M8.ring(e.x, FLOOR + 1, KG.HALF + 4, st === 'popWarn');
  }
  if (st === 'tossWarn') for (const x of e.tg) M8.ring(x, FLOOR + 1, 14, false);
  if (ph === 2 && (st === 'hopWait' || st === 'hop') && e.tx != null && e.mood !== 'idle') M8.ring(e.tx, FLOOR + 1, KG.LAND - 6, st === 'hop' && e.st > KG.HOP_T - 20);
  if (ph === 2 && e.hy > 2) { ctx.fillStyle = 'rgba(20,8,14,0.35)'; const w = Math.round(16 - Math.min(8, e.hy / 14)); ctx.fillRect(Math.round(e.x) - w, FLOOR, w * 2, 2); }
  paintGlint(e, () => paintKing(e));
  // marks: never part of the glint
  if (st === 'tossWarn') M8.bang(wx(e, -46), FLOOR - 150, e.st);
  if (st === 'popWarn') M8.bang(e.x, FLOOR - 26, e.st);
  if (ph === 2 && st === 'hopWait' && e.mood === 'warn') M8.bang(e.x, FLOOR - springLen(e) - 78, e.st);
  if (st === 'dizzy') {
    const nk = neck1(e), hx = wx(e, nk[0] - 2), hy = FLOOR + nk[1] - 82;
    for (let i = 0; i < 4; i++) { const a = G.t / 10 + i * 1.57; drawStar(Math.round(hx + Math.cos(a) * 24), Math.round(hy + Math.sin(a) * 5), 3, i % 2 ? '#ffe066' : '#ffffff'); }
    if (e.flop >= 0.5) text('x2!', Math.round(hx), Math.round(hy - 24), '#ffe066', 2, 'center');
  }
  if (ph === 2 && st === 'wind') {
    // the key turns: two ticks round it
    const kx = e.x, ky = FLOOR - springLen(e) - 24, a = e.st / 7;
    ctx.fillStyle = '#ffe066';
    for (let i = 0; i < 2; i++) ctx.fillRect(Math.round(kx + Math.cos(a + i * Math.PI) * 19) - 1, Math.round(ky + Math.sin(a + i * Math.PI) * 15) - 1, 3, 3);
    if (!(e.arrow > 0)) text('x2!', Math.round(kx), Math.round(ky - 66), '#ffe066', 2, 'center');
  }
  if (crankOpen(e)) {
    const cx = wx(e, -KG.CRANK);
    if (e.jam > 0) {                                     // the JAM gauge
      R(Math.round(cx) - 12, FLOOR - 62, 24, 5, '#1a1020'); R(Math.round(cx) - 11, FLOOR - 61, Math.round(22 * Math.min(1, e.jam / KG.JAM)), 3, '#ffe066');
    }
    if (e.arrow > 0) arrow(cx, FLOOR - 70);
  }
  if (ph === 2 && st === 'wind' && e.arrow > 0) arrow(e.x, FLOOR - springLen(e) - 80);
  if (e.say && e.say.t > 0) {
    const nk = ph === 1 ? neck1(e) : [0, -springLen(e) - (e.hy || 0)];
    M8.bubble(clamp(wx(e, nk[0]), G.cam.x + 70, G.cam.x + W - 70), FLOOR + nk[1] - (ph === 1 ? 76 : 74), e.say.s, '#b82a34');
  }
  FLASH = F;
}

// ---------------------------------------------------------------------------------------------------------------------
ENEMY_TYPES.jackking = {
  hp: KG.HP, boss: true, bossName: 'JACK-IN-THE-BOX KING', armored: true, edge: 60, activateMargin: 80,
  // only what is announced hurts: the box shooting up out of the floor (a hop's landing is checked where it lands)
  contact: e => e.dying || e.inv && e.state !== 'popUp' ? 'none' : e.state === 'popUp' ? 'hurt' : e.ph === 1 ? 'block' : 'none',
  make(e) {
    e.max = e.hp; e.ph = 1; e.inv = true; e.facing = -1;
    e.sink = 0; e.up = 0; e.upV = 0; e.lid = 0; e.flop = 0; e.jam = 0; e.ca = 0; e.n = 0; e.k = 0; e.hy = 0; e.behind = 0;
    e.arrow = 0; e.mood = 'idle'; e.say = null; e.tg = []; e.pend = 0; e.turned = 0; e.away = false; e.tight = false;
    go(e, 'intro');
    const k = L10.kingKeep;                              // after a continue: the health he had, 75 % at most, 25 % at least
    if (k && k.run === G.freed && G.continues > 0) e.hp = clamp(Math.min(k.hp, Math.round(e.max * 0.75)), Math.round(e.max * 0.25), e.max);
    const c = makeEnemy({ t: 'jackcrank', x: e.x }, null);
    c.king = e; c.active = true; G.enemies.push(c);
  },
  update(e) {
    e.st++;
    if (e.say && e.say.t > 0) e.say.t--;
    if (e.dying) { downUpdate(e); return; }
    if (e.arrow > 0) e.arrow--;
    if (e.state !== 'intro') L10.kingKeep = { hp: e.hp, run: G.freed };
    if (e.ph === 1) phase1(e); else phase2(e);
  },
  draw: kingDraw,
  box(e) {
    if (e.ph === 2) { const sl = springLen(e), hy = e.hy || 0; return { x: e.x - 24, y: FLOOR - hy - sl - 46, w: 48, h: sl + 42 }; }
    const h = KG.BOXH - e.sink;
    if (h <= 4) return { x: e.x - 1, y: FLOOR + 60, w: 2, h: 2 };                    // under the floor: nothing to hit
    // dizzy: his head hangs in front of the box, and that is where he can be shot
    const f = ease(e.flop || 0), front = KG.HALF + (84 - KG.HALF) * f, top = h + (80 - KG.BOXH) * f;
    return e.facing < 0 ? { x: e.x - front, y: FLOOR - top, w: front + KG.HALF, h: top } : { x: e.x - KG.HALF, y: FLOOR - top, w: front + KG.HALF, h: top };
  },
  // the box is armour; dizzy, or winding his key, every shot counts double
  shield(e, d) {
    if (e.viaCrank) return d;
    if (e.ph === 2) return e.state === 'wind' ? d * 2 : d;
    if (e.state === 'dizzy' && e.flop >= 0.5) return d * 2;
    if (G.t - (e.clankAt ?? -99) > 8) { e.clankAt = G.t; B.clank(); }
    // shots keep bouncing off the box: point at the crank again
    if (crankOpen(e) && ++e.turned >= 10) { e.turned = 0; e.arrow = Math.max(e.arrow, 150); }
    return 0;
  },
  onKill(e, cx, cy, b) {
    const p = G.p;
    e.state = 'down'; e.st = 0; e.hitT = 0; e.mood = 'sad'; e.inv = false; e.say = null;
    G.eb = G.eb.filter(x => x.k !== 'tossdrum');
    for (const w of G.enemies) if (w !== e && w.active && !w.dead && !w.dying && FALLS[w.type]) damageEnemy(w, 99);
    G.winT = 360;
    if (p && p.dead && G.lives <= 1) G.lives = 2;
    addScore(10000, cx, Math.max(60, b.y));
    L10.kingKeep = null;
    B.jam(); say('The King is all wound down!', 1.1, 1.05);
    if (TRACKS.toylullaby) Music.play('toylullaby');
    return 'dying';
  }
};

// The crank: a target of its own on the front of the box. Every hit on it is passed on to the King and fills the JAM
// gauge. (While it cannot be shot its x is behind the King's, so that whoever aims at the nearest robot aims at him.)
ENEMY_TYPES.jackcrank = {
  hp: 9999, armored: true, contact: 'none',
  make(e) { e.max = e.hp; },
  update(e) {
    const K = e.king;
    if (!K || K.dead || K.dying || K.ph !== 1) { e.dead = true; return; }
    const open = crankOpen(K);
    e.inv = !open; e.y = FLOOR;
    e.x = wx(K, open ? -KG.CRANK : 30);
    const d = e.max - e.hp;
    if (d <= 0) return;
    e.hp = e.max;
    if (!open) return;
    K.jam += d; K.turned = 0;
    K.viaCrank = true; damageEnemy(K, d); K.viaCrank = false;
    K.hitT = Math.max(K.hitT, 5);
    sparks(e.x, FLOOR - 28, 4, '#ffe066'); B.crank();
  },
  draw() {},
  box(e) { const K = e.king; return K && crankOpen(K) ? { x: wx(K, -KG.CRANK) - 10, y: FLOOR - KG.BOXH, w: 20, h: KG.BOXH - 6 } : { x: e.x - 1, y: FLOOR + 60, w: 2, h: 2 }; }
};

// A tin drummer in the air: it flies to its ring; landed, it gets up and joins the fight.
EB_TYPES.tossdrum = {
  r: 9, shootable: true,
  update(b) { b.t++; },
  draw(b) {
    M8.ring(b.tx, FLOOR + 1, 14, b.vy > 0 && b.y > FLOOR - 70);
    ctx.save(); ctx.translate(Math.round(b.x), Math.round(b.y)); ctx.rotate(Math.floor(b.t / 5) * (Math.PI / 2) * Math.sign(b.vx || 1));
    blit(S.drummer(4), 0, 22);
    ctx.restore();
  },
  onGround(b) {
    const e = makeEnemy({ t: 'tindrummer', x: clamp(b.x, G.cam.x + 16, G.cam.x + W - 16), sq: b.sq, i: 0, cd: 50 }, null);
    if (!e.dead) { e.active = true; e.kid = true; e.facing = G.p.x < e.x ? -1 : 1; G.enemies.push(e); }
    dust(b.x - 6, FLOOR, 3, -1); dust(b.x + 6, FLOOR, 3, 1); SFX.drum(0);
  },
  onHit(b) { debris(b.x, b.y, 4, '#b82a34'); SFX.pop(); }
};

// What is left when he is beaten: the King asleep on his spring (or in his box), and the pets hopping round him.
PROP_TYPES.kingwreck = {
  box: () => null, hit() {},
  make(o) { o.t = 0; },
  update(o) {
    o.t++;
    if (o.t % 70 === 20) Snd.tone('sine', 330, 250, 0.5, 0.03);
    if (o.t % 45 === 10) Snd.tone('square', 900 + (o.t % 3) * 150, 1300, 0.05, 0.03);
  },
  draw(o) {
    const F = FLASH; FLASH = false;
    const e = { x: o.x, facing: o.f, ph: o.ph, sl: o.sl + Math.sin(o.t / 22) * 1.5, hy: 0, mood: 'sad', up: o.up ?? 0.45, flop: 0, sink: 0, lid: 1, ca: 0, jam: 0, arrow: 0, t: 0, state: 'down', dying: true };
    paintKing(e, o);
    const hx = o.x + 14, hy = FLOOR - (o.ph === 2 ? o.sl + 44 : 120);
    for (let i = 0; i < 3; i++) { const u = ((o.t + i * 30) % 90) / 90; text(i === 2 ? 'Z' : 'z', Math.round(hx + u * 16 + i * 2), Math.round(hy - u * 26), 'rgba(255,255,255,' + (1 - u).toFixed(2) + ')', 1, 'center'); }
    // the pets the hero set free come hopping (three of them at least: the presents are back)
    const n = clamp(G.freed.size, 3, 6), x0 = G.cam.x - 20, run = Math.max(0, o.t - 20) * 2.2;
    for (let i = 0; i < n; i++) {
      const goal = clamp(i < 3 ? o.x - 56 - i * 26 : o.x + 56 + (i - 3) * 26, G.cam.x + 16, G.cam.x + W - 16), x = Math.min(goal, x0 + run - i * 30), there = x >= goal;
      if (x <= x0) continue;
      const hop = there ? Math.abs(Math.sin((o.t + i * 9) / 7)) * 7 : Math.abs(Math.sin((o.t + i * 5) / 4)) * 4;
      put(S.pet(i, Math.floor((o.t + i * 4) / 6) % 2), x, FLOOR + 1 - hop, 1);
    }
    FLASH = F;
  }
};
}
