'use strict';
var L10 = L10 || {};
// =====================================================================================================================
// Mission 10 (WINTER TOY WORKS): THE JACK-IN-THE-BOX KING, a cheeky jester on a spring. He is not scary: he laughs,
// gets dizzy and in the end simply winds down and falls asleep. Looks: level10_kit.js (he is painted in parts).
//
// The rule of the fight: nothing he does hurts without a warning first (yellow eyes, a red '!', a ring on the floor
// where something will land), every attack has a way out, and what you must shoot is pointed at with an arrow.
//
//   His show has three acts; three lamps under his name show which one is on (L10.kingHud). Each act keeps what he
//   did before and adds one attack that asks for another move. The warnings keep their full length to the end.
//
//   ACT 1: IN HIS BOX (the first third of his health). The box is armoured: shots bounce off it. On its front the
//   CRANK turns his tune: every shot on the crank hurts him and fills the JAM gauge. Full (10) = the tune jams, he
//   flops out of the box DIZZY for 190 frames: now every shot on him counts double. His round: TOY TOSS, GLOVE, POP!
//     TOY TOSS   arm up with yellow eyes for 50 frames, two rings on the floor: one in front of the hero and one
//                behind him, never on him. Then two tin drummers fly to the rings (70 frames in the air; walking
//                into one hurts). A drummer that lands plays its roll and charges like any other. At most three of
//                his drummers at a time.
//     KNOCK BACK a drummer shot in the air flies back at him: BONK, worth three shots on the crank (+3 JAM).
//     GLOVE      a hatch opens low on the box, yellow eyes, a dashed line on the floor shows how far it will reach
//                (56 frames). Then a boxing glove on a spring punches along the floor (150 px in 20 frames) and snaps
//                back. Only its way out hurts, and only a hero with his feet on the floor: jump it (JUMP! shows over
//                the hero 30 frames before the fist is at him), or stand beyond the line. The crank stays open.
//     POP!       he ducks into the box, the box sinks into the floor. Its shadow follows the hero for 90 frames,
//                stops, and after 60 more frames of a fast ring the box shoots up there: walk out of the ring
//                (a child standing in its middle can start as late as 36 frames in).
//                After being dizzy he always hides this way first (so he cannot be kept dizzy for ever).
//   ACT 2: ON HIS SPRING (the box has fallen apart; a heart drops out of it). His round: BOING, BIG BOING, WIND UP.
//     BOING      yellow eyes and a ring where he will land (the hero's place when he squats): 44 frames, then a hop
//                of 46 frames. Landing on the hero hurts; touching him at rest does not, and he walls nobody in:
//                a walking hero passes his foot, beside a wall he moves a standing one out.
//     BIG BOING  a longer squat (64 frames) and a higher hop (58). Where he lands the floor bulges for 30 frames,
//                then a ripple runs away each way, 170 px from where he landed, as fast as the glove (a hero's
//                walk moves the moment it reaches him by a few frames only). It hurts a hero with his feet on the
//                floor as it passes under him: jump it (JUMP! shows 30 frames before it is there, sooner over a
//                hero who walks into it), or be further away than the dashed line on the floor. The hard landing
//                shakes a present off the belt: a coin in the first, a heart in every second one.
//     WIND UP    his spring has run down: he turns round to wind the big key in his back for 150 frames. Every shot
//                counts double.
//   ACT 3: THE GRAND FINALE (the last third; it begins when the attack he is at is over, with a heart between him
//   and the hero, as ACT 2 begins with the one out of the box). His round: BOING, SWING, BIG BOING, a short WIND UP
//   (100 frames). After a BOING and a BIG BOING one of his last toys drops from above onto a ring (60 frames, never
//   on the hero) while fewer than two of his drummers are about; shot in the air it bonks him too.
//     SWING      he rises on his spring and leans back with yellow eyes; a dashed line at head height shows how far
//                his mitt will reach (60 frames). Then the mitt sweeps across in front of him (150 px in 16 frames).
//                A ducking hero is never hit: duck (DUCK! shows over the hero for the last 36 frames of the warning),
//                or be out of reach, or behind him: he does not turn once he has leaned back.
//   MERCY (all three acts): a hero on his last heart finds a heart beside the King, at most one every 10 seconds:
//   as soon as the attack that left him there is over (the glove is back, the box is up again after POP!, a BOING or
//   a BIG BOING has landed, the mitt has swept) and all through WIND UP. His rounds can land two or three hits
//   between two WIND UPs, so the heart does not wait for the next one. Whoever dodges never sees it. (function mercy)
//   Beaten: he winds down and falls asleep, his drummers topple; the pets hop round him (PROP kingwreck).
//
// ENEMY_TYPES.jackking  the King (boss). ENEMY_TYPES.jackcrank: the crank, a target of its own that passes every hit
// on to him. EB_TYPES.tossdrum: a tin drummer in the air; bonkdrum: one flying back at him; kinggift: a present
// falling off the belt. After a continue he comes back with the health he had (75 % at most, 25 % at least:
// L10.kingKeep), in the act that goes with it. A big robot glints: his draw goes through paintGlint, he never flashes.
// Everything is private to the block. rand() only in update code.
// =====================================================================================================================
{
const Math = globalThis.Math;
const S = M10.spr, put = M10.put, blit = M8.px.blit, pxl = M10.pxLine, SFX = L10.SFX;
const FLOOR = 232;
const KG = {
  HP: 320, X: 372,                       // his health; where the box stops, from the screen's left edge
  ACT2: 2 / 3, ACT3: 1 / 3,              // the part of his health at which the box breaks (ACT 2) and the finale begins
  // what he does in each act, in order (in his box POP! always follows dizzy, then the round goes on where it was)
  ROUND: { 1: ['toss', 'glove', 'pop'], 2: ['boing', 'big', 'wind'], 3: ['boing', 'swing', 'big', 'wind'] },
  IDLE: 84,                              // frames between attacks in the box
  TOSS_WARN: 50, TOSS_T: 70, TOSS_G: 0.12, KIDS: 3,
  BONK: 3, BONK_T: 16,                   // a drummer knocked back at him: worth three shots; its flight
  // GLOVE: the warning; the fist's speed and how far its knuckles get from the box's front; frames it stays out and
  // takes to snap back; it hurts a hero within HALF px of the fist's middle whose feet are under H px
  GLOVE_WARN: 56, GLOVE_V: 7.5, GLOVE_REACH: 150, GLOVE_HOLD: 6, GLOVE_BACK: 14, GLOVE_HALF: 14, GLOVE_H: 6,
  // JUMP! shows CUE frames before the fist or the ripple would be at the hero where he stands, and sooner over a
  // hero who is walking into it (he meets it sooner). A walk away from it does not count: he may stop.
  CUE: 30,
  POP_DOWN: 40, POP_FOLLOW: 90, POP_V: 2.2, POP_WARN: 60, POP_UP: 10, SINK: 70,
  JAM: 10, DIZZY: 190, FLOP: 14,
  BREAK: 90, FINALE: 50,
  AWAY_D: 190,                           // with no room to throw he comes up this far from the hero instead of under him
  HOP_WAIT: 44, HOP_T: 46, HOP_H: 112, WIND: 150, WIND3: 100, LAND: 28,
  BIG_WAIT: 64, BIG_T: 58, BIG_H: 150, BIG_REST: 40,
  // the ripples of a BIG BOING: they start DELAY frames after the landing, START px from it, run at V to RUN px from
  // it, and hurt a hero within HALF px whose feet are under H px. GIFT: how far beyond the hero the present falls
  RIP_DELAY: 30, RIP_START: 34, RIP_V: 7.5, RIP_RUN: 170, RIP_HALF: 8, RIP_H: 6, GIFT: 50,
  // SWING: the warning, of which DUCK! shows the last CUE frames; the sweep, from NEAR to REACH px in front of him;
  // the mitt hurts a hero within HALF px of it who is not ducking
  SWING_WARN: 60, SWING_CUE: 36, SWING_T: 16, SWING_NEAR: 16, SWING_REACH: 150, SWING_HALF: 12, SWING_REST: 30,
  DROP_T: 60, DROP_KIDS: 2,              // the finale's toys: frames in the air; none drops while this many are about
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
  punch() { Snd.tone('sawtooth', 200, 900, 0.1, 0.06); Snd.noise(0.06, 0.05, 2200); },
  bonk() { Snd.tone('square', 240, 120, 0.12, 0.07); Snd.tone('triangle', 900, 500, 0.08, 0.04); },
  big() { Snd.tone('sine', 120, 700, 0.34, 0.08); Snd.tone('triangle', 160, 860, 0.28, 0.05, 0.04); },
  whoosh() { Snd.noise(0.22, 0.06, 1400); Snd.tone('sine', 500, 180, 0.2, 0.04); },
  ding() { Snd.tone('sine', 1320, 1320, 0.18, 0.05); Snd.tone('sine', 1760, 1760, 0.25, 0.04, 0.09); },
  down(k) { Snd.tone('triangle', 520 - k * 50, 420 - k * 50, 0.3, 0.05); }
};
const speak = (e, s, t = 80) => { e.say = { s, t }; };
const FALLS = { tindrummer: 1, nesty: 1, skid: 1 };         // the toys that topple when he is beaten
// which act of his show is on: 1 in his box, 2 on his spring, 3 the grand finale
const actOf = e => e.ph === 1 ? 1 : e.fin ? 3 : 2;
L10.kingAct = actOf;
const inFront = (e, p) => (p.x - e.x) * e.facing;           // how far in front of his middle the hero is (negative: behind him)
const onFloor = (p, h) => !p.ride && p.y > FLOOR - h;       // the hero's feet are less than h px above the hall's floor
const mid = x => clamp(x, G.cam.x + 60, G.cam.x + W - 60);  // a place for a word that is not cut off by the screen's edge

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
const OPEN = { idle: 1, tossWarn: 1, toss: 1, gloveWarn: 1, glove: 1 };
const crankOpen = e => e.ph === 1 && !e.inv && !e.dying && e.sink <= 0 && !(e.flop > 0) && !!OPEN[e.state];

// ---------------------------------------------------------------------------------------------------------------------
// Act 1: in his box
// ---------------------------------------------------------------------------------------------------------------------
function riseTo(e, target) {             // his spring: out of the box with a bounce, back in without one
  if (target > 0) { e.upV = ((e.upV || 0) + (target - e.up) * 0.22) * 0.74; e.up = Math.max(0, e.up + e.upV); }
  else { e.upV = 0; e.up = Math.max(0, e.up - 0.08); }
}
function broke(e) {
  if (e.hp > e.max * KG.ACT2) return false;
  go(e, 'break'); e.inv = true; e.mood = 'dizzy'; e.jam = 0; e.pend = 0; e.gx = 0; e.gout = false;
  G.eb = G.eb.filter(x => x.k !== 'tossdrum'); e.air.length = 0;       // drummers still in the air are dropped
  B.crack(); word(e.x, FLOOR - 96, 'CRACK!', '#ffe066', 60);
  return true;
}
function jammed(e) {
  if (e.jam < KG.JAM) return false;
  go(e, 'dizzy'); e.jam = 0; e.mood = 'dizzy'; e.pend = 0; e.gx = 0; e.gout = false;
  B.jam(); word(wx(e, -40), FLOOR - 120, 'JAMMED!', '#ffe066', 70);
  sparks(wx(e, -KG.CRANK), FLOOR - 28, 10, '#ffe066');
  if (L10.robotDown) L10.robotDown(e, wx(e, -70), FLOOR - 60);
  say('Dizzy!', 1.3, 1.1);
  return true;
}
function nextAttack(e) {
  if (!heroUp()) { e.st = 0; return; }
  const R1 = KG.ROUND[1], want = e.force || R1[e.n++ % R1.length];
  // POP! after being dizzy: his round goes on where it was (a child who jams him after every attack still meets the
  // GLOVE), only the POP! that was its next step is done with. A throw he owed is the round's first step.
  if (e.force === 'pop') { if (R1[e.n % R1.length] === 'pop') e.n++; } else if (e.force) e.n = 1;
  e.force = null;
  e.away = false;
  if (want === 'toss' && tossPlan(e)) { go(e, 'tossWarn'); e.mood = 'toss'; SFX.tick(0); }
  else if (want === 'glove' && inFront(e, G.p) > 0) {
    go(e, 'gloveWarn'); e.mood = 'warn'; e.gx = 0; e.gout = false; e.gcue = false; SFX.tick(0);
    if (L10.tip) L10.tip('glove', 'THE GLOVE: JUMP!', 200);
  } else {
    // no room to throw (the hero is in the corner beside him): this time he does not come up under the hero, he moves
    // off towards the middle of the hall, and throws from there next. So a corner is safe from POP!, not from drummers.
    e.away = want === 'toss' && e.tight;
    if (e.away) e.force = 'toss';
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
  const b = { k: 'tossdrum', x: hx, y: hy, vx: (tx - hx) / T, vy: (FLOOR - hy - 0.5 * g * T * T) / T, g, life: 260, tx, sq: 'k' + e.sqn + ':' + i, t: 0 };
  G.eb.push(b); e.air.push(b);
  SFX.toss();
}
// KNOCK BACK. e.air: the drummers he has thrown or dropped that are still in the air. One that is gone and has not
// landed, hit the hero or been dropped by him (the list is emptied then) was shot down: it flies back at his head.
function headAt(e) {
  if (e.ph === 2) return [wx(e, e.lx || 0), FLOOR - (e.hy || 0) - springLen(e) - 24];
  if (e.sink > 0 || e.up < 0.5) return [e.x, FLOOR - KG.BOXH + e.sink];
  const nk = neck1(e);
  return [wx(e, nk[0] - 2), FLOOR + nk[1] - 24];
}
function knocks(e) {
  if (!e.air.length) return;
  for (const b of e.air) {
    if (b.life > 0 && G.eb.includes(b)) continue;
    b.gone = true;
    if (b.landed || b.hitHero) continue;
    G.eb.push({ k: 'bonkdrum', x: b.x, y: b.y, vx: 0, vy: 0, life: KG.BONK_T + 4, t: 0, king: e, spin: b.x < e.x ? 1 : -1 });
  }
  e.air = e.air.filter(b => !b.gone);
}
function bonk(e, hx, hy) {
  word(mid(hx + (e.facing < 0 ? -44 : 44)), hy - 30, 'BONK!', '#ffffff', 40); B.bonk();
  sparks(hx, hy, 6, '#ffe066'); debris(hx, hy, 4, '#b82a34');
  e.bonkT = 12;
  if (crankOpen(e)) {                                    // as three shots on the crank
    e.jam += KG.BONK; e.turned = 0;
    e.viaCrank = true; damageEnemy(e, KG.BONK); e.viaCrank = false;
    word(mid(wx(e, -KG.CRANK - 34)), FLOOR - 66, '+' + KG.BONK + ' JAM', '#ffe066', 50);
  } else damageEnemy(e, KG.BONK);                        // on his spring, or dizzy: a hit like any other
}
// The GLOVE. e.gx: how far its knuckles are out of the box's front (the fist is 21 px long, its middle 10 px back).
// The fist's box while it hurts, which is on its way out only:
function fistBox(e) {
  if (e.state !== 'glove' || !e.gout) return null;
  const x = wx(e, -(KG.HALF + e.gx - 10));
  return { x: x - KG.GLOVE_HALF, y: FLOOR - 16, w: KG.GLOVE_HALF * 2, h: 16 };
}
L10.kingFist = fistBox;
// How fast the hero really walks (px a frame, + is to the right), from one update of the King to the next: a hero
// whom the King's box or a wall holds back does not move, whatever he presses. More than a walk in one frame (he was
// knocked back, or put somewhere else) is not walking.
function heroV(e) {
  const p = G.p, dx = heroUp() && e.hx != null ? p.x - e.hx : 0;
  e.hx = heroUp() ? p.x : null;
  return Math.abs(dx) > 3.4 ? 0 : clamp(dx, -1.7, 1.7);
}
// In how many frames is a danger at the hero? gap: px between its front and him; wait: frames before it starts;
// v: its speed; away: how fast he walks away from it (negative: towards it). See KG.CUE.
const cueIn = (gap, wait, v, away) => (Math.max(0, gap) + v * wait) / (v - Math.min(0, away));
// JUMP! for the GLOVE: from KG.CUE frames before the fist is at the hero until it has passed him. Once it shows it
// stays (e.gcue): it does not blink for a hero who stops or turns.
function gloveCue(e) {
  const p = G.p;
  if (!heroUp() || p.ride || e.state === 'glove' && !e.gout) return false;
  const d = inFront(e, p), gx = e.state === 'glove' ? e.gx : 0, wait = e.state === 'glove' ? 0 : KG.GLOVE_WARN - e.st;
  const front = KG.HALF + gx - 10 + KG.GLOVE_HALF, end = KG.HALF + KG.GLOVE_REACH - 10 + KG.GLOVE_HALF;   // the front of where it hurts, now and at its full reach
  if (d <= front - 2 * KG.GLOVE_HALF) return false;                                    // behind him, or it has passed him
  if (e.gcue && d < end) return true;
  const away = e.hv * e.facing, t = cueIn(d - front, wait, KG.GLOVE_V, away);
  if (d >= end && !(away < 0 && d + away * t < end)) return false;                     // beyond its reach, and not walking into it
  return e.gcue = t <= KG.CUE;
}
// On his spring he moves a standing hero off his foot (phase2), FOOT px from his middle: to which side?
const FOOT = 22;
function footSide(e, p) {
  const cam = G.cam.x, d = p.x - e.x;
  return e.x - cam < 52 ? 1 : cam + W - e.x < 52 ? -1 : d > 0 || (d === 0 && e.facing > 0) ? 1 : -1;
}
// MERCY: a hero on his last heart finds a heart, at most one every 10 seconds. It falls out of the King's pocket
// between the two of them, where a hero who does not move will stand: on his spring 40 px from his middle at most,
// on a hero who stands closer, beside his foot where his landing has just hit one; in his box just in front of the
// crank (keepOff moves a hero there). Called when an attack is over (the glove is back, the box is up after POP!,
// a BOING or BIG BOING has landed, the mitt has swept) and all through WIND UP (BIG BOING's ripples are still
// running when it begins).
function mercy(e) {
  const p = G.p, cam = G.cam.x;
  if (!L10.robotDown || !p) return;
  const R = e.ph === 1 ? KG.CRANK + 24 : 40;
  let d = clamp(p.x - e.x, -R, R);
  if (e.ph === 1) { if (inFront(e, p) > 0) d = e.facing * R; }
  else if (Math.abs(d) < FOOT) d = FOOT * footSide(e, p);
  L10.robotDown(e, clamp(e.x + d, cam + 16, cam + W - 16), FLOOR - 50, 600);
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
        if (e.hp > e.max * KG.ACT2) { if (L10.tip) L10.tip('crank', 'SHOOT THE CRANK TO JAM HIS TUNE!', 230); e.arrow = 260; }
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
  } else if (e.state === 'gloveWarn') {
    riseTo(e, 1); e.ca += 0.2;
    if (e.st === 28) SFX.tick(1);
    if (broke(e) || jammed(e)) return;
    if (e.st >= KG.GLOVE_WARN) { go(e, 'glove'); e.gx = 0; e.gout = true; e.gh = 0; e.mood = 'laugh'; B.punch(); }
  } else if (e.state === 'glove') {
    riseTo(e, 1); e.ca += 0.14;
    if (broke(e) || jammed(e)) return;
    if (e.gout) {
      e.gx = Math.min(KG.GLOVE_REACH, e.gx + KG.GLOVE_V);
      if (heroUp() && onFloor(p, KG.GLOVE_H) && Math.abs(p.x - wx(e, -(KG.HALF + e.gx - 10))) < KG.GLOVE_HALF) hurtPlayer();
      if (e.gx >= KG.GLOVE_REACH) { e.gout = false; e.gh = KG.GLOVE_HOLD; }
    } else if (e.gh > 0) e.gh--;
    else {
      e.gx = Math.max(0, e.gx - KG.GLOVE_REACH / KG.GLOVE_BACK);
      if (e.gx <= 0) { e.mood = 'idle'; go(e, 'idle'); mercy(e); }
    }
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
    if (e.st >= 26) { e.inv = false; e.away = false; e.wait = 60; go(e, 'idle'); mercy(e); }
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
// Acts 2 and 3: on his spring
// ---------------------------------------------------------------------------------------------------------------------
// The next step of his round. The finale begins here, when the step he was at is over.
function advance(e) {
  const p = G.p, cam = G.cam.x;
  if (!e.fin && e.hp <= e.max * KG.ACT3) {
    e.fin = true; e.rn = -1; go(e, 'finale'); e.mood = 'laugh'; B.laugh(); B.ding();
    speak(e, 'THE GRAND FINALE!', 90); say('The grand finale!', 1.5, 1.15);
    // the last act begins with a heart, as ACT 2 does (the one out of the broken box): between the King and the hero
    if (p) dropItem('heart', clamp(e.x + clamp(p.x - e.x, -40, 40), cam + 16, cam + W - 16), FLOOR - 50, 0);
    return;
  }
  const R2 = KG.ROUND[actOf(e)], s = R2[e.rn = (e.rn + 1) % R2.length];
  if (s !== 'wind') { go(e, s === 'big' ? 'bigWait' : s === 'swing' ? 'swingWarn' : 'hopWait'); return; }
  go(e, 'wind'); e.mood = 'back';
  if (L10.tip && L10.tip('key', 'HE IS WINDING UP: SHOOT THE KEY!', 200)) e.arrow = 150;
}
// BIG BOING's ripples: { x, x0: where it starts, dir, t: frames it has run (0 or less: the floor still bulges at x0),
// cue: JUMP! has shown for it }
function ripples(e) {
  if (!e.rips.length) return;
  const p = G.p, cam = G.cam.x;
  for (const r of e.rips) {
    if (++r.t <= 0) continue;
    if (r.t === 1) B.rumble(); else r.x += r.dir * KG.RIP_V;
    if (Math.abs(r.x - r.x0) > KG.RIP_RUN - KG.RIP_START || r.x < cam + 6 || r.x > cam + W - 6) { r.dead = true; continue; }
    if (heroUp() && onFloor(p, KG.RIP_H) && Math.abs(p.x - r.x) < KG.RIP_HALF) hurtPlayer();
    if (r.t % 3 === 0) dust(r.x - r.dir * 12, FLOOR, 1, -r.dir);
  }
  e.rips = e.rips.filter(r => !r.dead);
}
L10.kingRipples = e => e.rips.filter(r => r.t > 0).map(r => r.x);
// JUMP! for a ripple: from KG.CUE frames before it is under the hero until it has passed him (it stays once it shows)
function rippleCue(e) {
  const p = G.p;
  if (!e.rips.length || !heroUp() || p.ride) return false;
  const end = KG.RIP_RUN - KG.RIP_START + KG.RIP_HALF;                                // how far from its start it still hurts
  for (const r of e.rips) {
    const ahead = (p.x - r.x) * r.dir, from = (p.x - r.x0) * r.dir;                   // how far it still has to run to him; he from its start
    if (ahead <= -KG.RIP_HALF) continue;                                             // it has passed him, or runs the other way
    if (r.cue && from < end) return true;
    const away = e.hv * r.dir, t = cueIn(ahead - KG.RIP_HALF, Math.max(0, 1 - r.t), KG.RIP_V, away);
    if (from >= end && !(away < 0 && from + away * t < end)) continue;                // further away than it runs, and not walking into it
    if (t <= KG.CUE) return r.cue = true;
  }
  return false;
}
// the hard landing shakes a present off the belt: it falls GIFT px beyond the hero (60 px from the King at least)
function shakeGift(e) {
  const p = G.p, cam = G.cam.x, s = p && p.x > e.x ? 1 : -1, lo = cam + 24, hi = cam + W - 24;
  let x = clamp((p ? p.x : e.x) + s * KG.GIFT, lo, hi);
  if (Math.abs(x - e.x) < 60) x = e.x + s * 60 >= lo && e.x + s * 60 <= hi ? e.x + s * 60 : e.x - s * 60;
  G.eb.push({ k: 'kinggift', x, y: FLOOR - 60, vx: 0, vy: -1.6, g: 0.12, life: 240, t: 0, n: e.gifts, what: e.gifts++ % 2 ? 'heart' : 'coin' });
}
// the finale: one of his last toys drops from above onto a ring, 60 px from the hero (never on him, never on the King)
function dropToy(e) {
  if (!e.fin || !heroUp()) return;
  const p = G.p, cam = G.cam.x, s = p.x < e.x ? -1 : 1, T = KG.DROP_T, g = KG.TOSS_G;
  if (kids().length + G.eb.filter(b => b.k === 'tossdrum').length >= KG.DROP_KIDS) return;
  for (const tx of [p.x + s * 60, p.x - s * 60, p.x + s * 110, p.x - s * 110]) {
    if (tx < cam + 24 || tx > cam + W - 24 || Math.abs(tx - e.x) < 44) continue;
    e.sqn = (e.sqn || 0) + 1;
    const b = { k: 'tossdrum', x: tx, y: -14, vx: 0, vy: (FLOOR + 14 - 0.5 * g * T * T) / T, g, life: 260, tx, sq: 'k' + e.sqn + ':0', t: 0 };
    G.eb.push(b); e.air.push(b);
    return;
  }
}
// SWING. e.mx: how far in front of his middle the mitt is (52 at rest: his arm hangs there). His neck follows it
// (e.lx, in his own frame). The mitt's box while it sweeps:
function mittBox(e) { return e.state === 'swing' ? { x: wx(e, -e.mx) - 8, y: FLOOR - 44, w: 16, h: 20 } : null; }
L10.kingMitt = mittBox;
function swingCue(e) {
  const p = G.p;
  if (!heroUp() || p.ride) return null;
  const d = inFront(e, p), left = KG.SWING_T - e.st + (e.state === 'swingWarn' ? KG.SWING_WARN : 0);  // frames until the mitt is at its full reach
  const walkIn = Math.max(0, -e.hv * e.facing) * left;                                            // a hero who walks towards him gets this much nearer by then
  if (d <= KG.SWING_NEAR - KG.SWING_HALF || d > KG.SWING_REACH + KG.SWING_HALF + walkIn) return null;   // behind him, or out of reach
  if (e.state === 'swingWarn') return e.st >= KG.SWING_WARN - KG.SWING_CUE ? 'DUCK!' : null;
  return d > e.mx - KG.SWING_HALF ? 'DUCK!' : null;                                               // until the mitt has passed him
}
function phase2(e) {
  const p = G.p, cam = G.cam.x;
  e.y = FLOOR;
  // On the floor he gently moves the hero off his foot: nobody stands inside the King. But nobody is walled in by
  // him either: a hero who is walking (Left or Right held) walks through, and beside a wall the King moves him out
  // to the open side, so the way out of a BOING ring between the King and a wall is always open.
  if (heroUp() && !p.ride && !(e.hy > 0) && Math.abs(p.x - e.x) < FOOT && p.y > FLOOR - 40 && !ctl('left') && !ctl('right')) {
    const d = p.x - e.x, side = footSide(e, p);
    p.x = clamp(p.x + side * (d * side >= 0 ? Math.min(2.5, FOOT - Math.abs(d)) : 2.5), cam + 8, cam + W - 8);
  }
  ripples(e);
  const st = e.state, leans = st === 'swingWarn' || st === 'swing' || st === 'swingRest';
  if (!leans) e.mx += (52 - e.mx) * 0.3;
  act23(e);
  e.lx = 52 - e.mx;
  e.cue = e.state === 'swingWarn' || e.state === 'swing' ? swingCue(e) : rippleCue(e) ? 'JUMP!' : null;
}
// a squat begins (BOING, BIG BOING): he marks where the hero stands and turns to it. False: no hero to aim at yet.
function aim(e) {
  const p = G.p, cam = G.cam.x;
  if (!heroUp()) { e.st = 0; e.mood = 'idle'; e.sl += (30 - e.sl) * 0.2; return false; }
  e.tx = clamp(p.x, cam + 30, cam + W - 30); e.facing = e.tx < e.x ? -1 : 1; e.mood = 'warn'; SFX.tick(0);
  return true;
}
function act23(e) {
  const p = G.p, cam = G.cam.x;
  if (e.state === 'break') {
    e.sl += (30 - e.sl) * 0.2;
    if (e.st >= KG.BREAK) { e.inv = false; e.rn = -1; advance(e); }
  } else if (e.state === 'finale') {
    e.sl += (30 + Math.sin(e.st / 3) * 7 - e.sl) * 0.4;              // he bounces on the spot
    if (e.st >= KG.FINALE) { e.mood = 'idle'; advance(e); }
  } else if (e.state === 'hopWait') {
    if (e.st === 1 && !aim(e)) return;
    const n = KG.HOP_WAIT;
    e.sl += ((e.st > n - 16 ? 16 : 30) - e.sl) * 0.25;                // he squats before the hop
    if (e.st === n - 16) SFX.tick(1);
    if (e.st >= n) { go(e, 'hop'); e.x0 = e.x; e.mood = 'laugh'; B.boing(); }
  } else if (e.state === 'hop') {
    const u = Math.min(1, e.st / KG.HOP_T);
    e.x = e.x0 + (e.tx - e.x0) * u; e.hy = 4 * KG.HOP_H * u * (1 - u);
    e.sl += ((u < 0.8 ? 46 : 22) - e.sl) * 0.3;
    if (u >= 1) {
      e.hy = 0; e.x = e.tx;
      B.thud(); G.shake = Math.max(G.shake, 2); dust(e.x - 14, FLOOR, 4, -1); dust(e.x + 14, FLOOR, 4, 1);
      if (heroUp() && Math.abs(p.x - e.x) < KG.LAND && p.y > FLOOR - 36) hurtPlayer();
      mercy(e); dropToy(e);
      advance(e);
    }
  } else if (e.state === 'bigWait') {
    if (e.st === 1) {
      if (!aim(e)) return;
      word(mid(e.x), FLOOR - 150, 'BIG BOING!', '#ffe066', 60);
      if (L10.tip) L10.tip('bigboing', 'BIG BOING: JUMP THE RIPPLE!', 200);
    }
    const n = KG.BIG_WAIT;
    e.sl += ((e.st > n - 30 ? 11 : 30 + Math.sin(e.st / 3) * 3) - e.sl) * 0.25;     // he shakes, then squats deeper than for a BOING
    if (e.st === n - 32 || e.st === n - 16) SFX.tick(1);
    if (e.st >= n) { go(e, 'bigHop'); e.x0 = e.x; e.mood = 'laugh'; B.big(); }
  } else if (e.state === 'bigHop') {
    const u = Math.min(1, e.st / KG.BIG_T);
    e.x = e.x0 + (e.tx - e.x0) * u; e.hy = 4 * KG.BIG_H * u * (1 - u);
    e.sl += ((u < 0.85 ? 50 : 18) - e.sl) * 0.3;
    if (u >= 1) {
      e.hy = 0; e.x = e.tx;
      B.thud(); B.rumble(); G.shake = Math.max(G.shake, 4);
      for (const d of [-1, 1]) { dust(e.x + d * 14, FLOOR, 5, d); dust(e.x + d * 26, FLOOR, 3, d); }
      if (heroUp() && Math.abs(p.x - e.x) < KG.LAND && p.y > FLOOR - 36) hurtPlayer();
      e.rips = [-1, 1].map(dir => ({ x: e.x + dir * KG.RIP_START, x0: e.x + dir * KG.RIP_START, dir, t: -KG.RIP_DELAY }));
      mercy(e); shakeGift(e); dropToy(e);
      go(e, 'bigRest'); e.mood = 'idle';
    }
  } else if (e.state === 'bigRest') {
    e.sl += (30 + Math.sin(e.st / 4) * (KG.BIG_REST - e.st) / 5 - e.sl) * 0.3;      // his spring rings on
    if (e.st >= KG.BIG_REST) advance(e);
  } else if (e.state === 'swingWarn') {
    if (e.st === 1) {
      if (!heroUp()) { e.st = 0; e.mood = 'idle'; return; }
      e.facing = p.x < e.x ? -1 : 1; e.mood = 'warn'; SFX.tick(0);
      word(mid(e.x), FLOOR - 150, 'SWING!', '#ffe066', 60);
      if (L10.tip) L10.tip('swing', 'SWING: DUCK!', 200);
    }
    e.mx += (KG.SWING_NEAR - e.mx) * 0.12; e.sl += (56 - e.sl) * 0.15;              // he rises on his spring and leans back
    if (e.st === KG.SWING_WARN - 20) SFX.tick(1);
    if (e.st >= KG.SWING_WARN) { go(e, 'swing'); e.mx = KG.SWING_NEAR; e.mood = 'laugh'; B.whoosh(); }
  } else if (e.state === 'swing') {
    const was = e.mx;
    e.mx = KG.SWING_NEAR + (KG.SWING_REACH - KG.SWING_NEAR) * Math.min(1, e.st / KG.SWING_T); e.sl += (59 - e.sl) * 0.5;
    // whoever the mitt passes this frame, unless he ducks (or has jumped right over it)
    if (heroUp() && onFloor(p, 40) && !L10.ducking(p)) { const d = inFront(e, p); if (d > was - KG.SWING_HALF && d <= e.mx + KG.SWING_HALF) hurtPlayer(); }
    if (e.st >= KG.SWING_T) { go(e, 'swingRest'); mercy(e); }
  } else if (e.state === 'swingRest') {
    e.mx += (52 - e.mx) * 0.14; e.sl += (30 - e.sl) * 0.2;
    if (e.st === 14) e.mood = 'idle';
    if (e.st >= KG.SWING_REST) advance(e);
  } else if (e.state === 'wind') {
    e.sl += (24 + Math.sin(e.st / 6) * 2 - e.sl) * 0.25;
    if (e.st % 18 === 0) { B.click(); word(e.x + rand(-10, 10), FLOOR - 74, 'CLICK', '#cfd6ea', 26); }
    mercy(e);
    if (e.st >= (e.fin ? KG.WIND3 : KG.WIND)) { e.mood = 'idle'; advance(e); }
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// Beaten: he winds down. 150 frames later the mission is won and what is left of him is a prop (asleep).
// ---------------------------------------------------------------------------------------------------------------------
function downUpdate(e) {
  e.mood = 'sad'; e.flop = Math.max(0, (e.flop || 0) - 0.08); e.mx += (52 - e.mx) * 0.2; e.lx = 52 - e.mx;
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
    // lx: how far his neck leans (SWING); the spring then rises from the foot and bends over to it
    const hy = Math.round(e.hy || 0), sl = springLen(e), lx = o ? 0 : e.lx || 0, nx = lx + (e.dying || o ? 0 : Math.sin(e.t / 17) * 2), k = Math.min(1, Math.abs(lx) / 40);
    ctx.translate(0, -hy);
    blit(S.kingFoot(), 0, 0);
    spring(0, -8, nx / 2 * (1 - k) + nx * 0.08 * k, (-sl / 2 - 4) * (1 - k) + (-sl - 2) * k, nx, -sl + 4, 6 + Math.round(Math.abs(lx) / 14), 6);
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
  if (e.state === 'gloveWarn' || e.state === 'glove') {     // the hatch low on its front, open
    ctx.fillStyle = '#1a1020'; ctx.fillRect(-KG.HALF - 4, -20, 6, 20);
    ctx.fillStyle = '#5a2a8c'; ctx.fillRect(-KG.HALF - 6, -21, 3, 9); ctx.fillRect(-KG.HALF - 6, -9, 3, 9);
  }
  blit(S.crank(Math.floor(e.ca) & 7, e.jam > 0 || e.arrow > 0), -44, -28);
  if (e.lid < 1) blit(S.kingLid(false), 0, -KG.BOXH);
  if (flopped) top();
  ctx.restore();
}
// The GLOVE (world space): it peeks out of the hatch while he warns, then its spring shoots it along the floor.
function paintGlove(e) {
  const s = e.facing < 0 ? -1 : 1, x0 = e.x + s * (KG.HALF + 2), gy = FLOOR - 10;        // s: the way it punches
  const out = e.state === 'gloveWarn' ? Math.min(10, e.st / 3) + (e.st > KG.GLOVE_WARN - 24 && e.st % 6 < 3 ? 2 : 0) : e.gx;
  const cuff = Math.round(x0 + s * (out - 21));
  if (out <= 0) return;
  ctx.save(); ctx.beginPath(); ctx.rect(s < 0 ? x0 - 400 : x0, FLOOR - 40, 400, 44); ctx.clip();      // nothing of it shows inside the box
  if ((cuff - x0) * s > 3) L10.coil(x0, gy, cuff, gy, Math.max(3, Math.round(Math.abs(cuff - x0) / 9)), 4);
  put(S.glove(1), cuff, gy, s);
  if (e.state === 'glove' && e.gout) for (let i = 0; i < 3; i++) R(cuff - s * (10 + i * 9) - (s < 0 ? 0 : 7), gy - 9 + i * 7, 7, 1, '#ffffff');      // speed lines behind it
  ctx.restore();
}
// dashes from x0 to x1 at height y, sagging in the middle: how far an attack will reach
function dashes(x0, x1, y, sag = 0) {
  const n = Math.max(1, Math.round(Math.abs(x1 - x0) / 9));
  for (let i = 0; i <= n; i += 2) { const u = i / n, x = Math.round(x0 + (x1 - x0) * u), yy = Math.round(y + sag * (1 - (2 * u - 1) ** 2)); R(x - 3, yy - 1, 6, 3, '#1a1020'); R(x - 2, yy, 4, 1, '#ffe066'); }
}
// a small burst of rays (a bonk)
function burst(x, y, r) {
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.3; pxl(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, x + Math.cos(a) * r, y + Math.sin(a) * r, i % 2 ? 1 : 2, i % 2 ? '#ffffff' : '#ffe066'); }
}
// the hall's floor rippling away from a hard landing: a low bump of raised tiles (k: how tall, 0 to 1), moving dir
function paintRipple(x, dir, k) {
  const hs = [3, 7, 11, 13, 11, 7, 3];
  x = Math.round(x);
  for (let i = 0; i < hs.length; i++) {
    const px = x + (i - 3) * 4, h = Math.round(hs[i] * k);
    if (h < 1) continue;
    R(px - 1, FLOOR - h - 1, 6, h + 1, '#1a1020'); R(px, FLOOR - h, 4, h, i % 2 ? '#f4e2b0' : '#b82a34'); R(px, FLOOR - h, 4, Math.min(2, h), '#ffe066'); R(px, FLOOR - h, 1, h, 'rgba(255,255,255,0.35)');
  }
  if (k < 1) return;
  for (let i = 0; i < 3; i++) R(x - dir * (20 + i * 7) - (dir < 0 ? 0 : 8 - i * 2), FLOOR - 3 - i * 4, 8 - i * 2, 1, '#ffffff');
  for (let i = 0; i < 5; i++) R(x + dir * (4 + i * 5) - 1, FLOOR - 15 - ((i * 5) % 7), 2, 2, i % 2 ? '#ffe066' : '#ffffff');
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
  if (ph === 2 && (st === 'bigWait' || st === 'bigHop') && e.tx != null && e.mood !== 'idle') {
    // BIG BOING: the ring where he will land, and dashes along the floor as far as its ripples will run
    const lo = G.cam.x + 6, hi = G.cam.x + W - 6;
    for (const d of [-1, 1]) dashes(clamp(e.tx + d * KG.RIP_START, lo, hi), clamp(e.tx + d * KG.RIP_RUN, lo, hi), FLOOR - 3);
    M8.ring(e.tx, FLOOR + 1, KG.LAND - 6, st === 'bigHop' && e.st > KG.BIG_T - 20);
  }
  if (st === 'gloveWarn') dashes(wx(e, -KG.HALF - 8), wx(e, -KG.HALF - KG.GLOVE_REACH), FLOOR - 3);
  if (st === 'swingWarn') dashes(wx(e, -KG.SWING_NEAR), wx(e, -KG.SWING_REACH - 6), FLOOR - 38, 5);
  for (const r of e.rips) {
    if (r.t <= 0) paintRipple(r.x0, r.dir, 0.25 + 0.5 * (1 + r.t / KG.RIP_DELAY));      // the floor bulges where he landed
    else paintRipple(r.x, r.dir, Math.min(1, 0.75 + r.t / 12, (KG.RIP_RUN - KG.RIP_START - Math.abs(r.x - r.x0)) / 24 + 0.2));
  }
  if (ph === 2 && e.hy > 2) { ctx.fillStyle = 'rgba(20,8,14,0.35)'; const w = Math.round(16 - Math.min(8, e.hy / 14)); ctx.fillRect(Math.round(e.x) - w, FLOOR, w * 2, 2); }
  paintGlint(e, () => paintKing(e));
  if (st === 'gloveWarn' || st === 'glove') paintGlove(e);
  if (st === 'swing') { const mx = Math.round(wx(e, -e.mx)), s = e.facing < 0 ? 1 : -1; for (let i = 0; i < 3; i++) R(mx + s * (12 + i * 8) - (s > 0 ? 0 : 12), FLOOR - 40 + i * 6, 12 - i * 3, 1, '#ffffff'); }      // speed lines behind the mitt
  // marks: never part of the glint
  if (st === 'tossWarn') M8.bang(wx(e, -46), FLOOR - 150, e.st);
  if (st === 'gloveWarn') M8.bang(wx(e, -KG.HALF - 10), FLOOR - 36, e.st);
  if (st === 'popWarn') M8.bang(e.x, FLOOR - 26, e.st);
  if (ph === 2 && (st === 'hopWait' || st === 'bigWait') && e.mood === 'warn') M8.bang(e.x, FLOOR - springLen(e) - 78, e.st);
  if (st === 'swingWarn' && e.mood === 'warn') M8.bang(wx(e, e.lx), FLOOR - springLen(e) - 78, e.st);
  if (e.bonkT > 0) { const h = headAt(e); burst(h[0], h[1], 20 - e.bonkT); }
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
  if (e.cue && !e.dying) L10.cue(e.cue, e.cue === 'JUMP!');       // what to do, over the hero's head
  FLASH = F;
}
// The three lamps under his name (screen space, from the level's drawOverlay): which act is on. Returns the act
// shown, 0 while his name is not on the screen.
L10.kingHud = function () {
  const e = G.enemies.find(o => o.type === 'jackking');
  if (!e || offStage(e) || G.state === 'over') return 0;
  const n = actOf(e);
  text('ACT ' + n + ' OF 3', 141, 55, '#ffe066');
  for (let i = 0; i < 3; i++) { ctx.fillStyle = '#1a1020'; ctx.fillRect(212 + i * 10, 55, 7, 7); ctx.fillStyle = i < n ? '#ffe066' : '#3a3f5c'; ctx.fillRect(213 + i * 10, 56, 5, 5); }
  return n;
};

// ---------------------------------------------------------------------------------------------------------------------
ENEMY_TYPES.jackking = {
  hp: KG.HP, boss: true, bossName: 'JACK-IN-THE-BOX KING', armored: true, edge: 60, activateMargin: 80,
  // only what is announced hurts: the box shooting up out of the floor (a hop's landing is checked where it lands)
  contact: e => e.dying || e.inv && e.state !== 'popUp' ? 'none' : e.state === 'popUp' ? 'hurt' : e.ph === 1 ? 'block' : 'none',
  make(e) {
    e.max = e.hp; e.ph = 1; e.inv = true; e.facing = -1;
    e.sink = 0; e.up = 0; e.upV = 0; e.lid = 0; e.flop = 0; e.jam = 0; e.ca = 0; e.n = 0; e.k = 0; e.hy = 0; e.behind = 0;
    e.arrow = 0; e.mood = 'idle'; e.say = null; e.tg = []; e.pend = 0; e.turned = 0; e.away = false; e.tight = false;
    e.fin = false; e.rn = 0; e.air = []; e.rips = []; e.gifts = 0; e.gx = 0; e.gout = false; e.gcue = false; e.gh = 0; e.mx = 52; e.lx = 0; e.cue = null; e.hx = null; e.hv = 0; e.bonkT = 0;
    go(e, 'intro');
    const k = L10.kingKeep;                              // after a continue: the health he had, 75 % at most, 25 % at least
    if (k && k.run === G.freed && G.continues > 0) e.hp = clamp(Math.min(k.hp, Math.round(e.max * 0.75)), Math.round(e.max * 0.25), e.max);
    const c = makeEnemy({ t: 'jackcrank', x: e.x }, null);
    c.king = e; c.active = true; G.enemies.push(c);
  },
  update(e) {
    e.st++;
    if (e.say && e.say.t > 0) e.say.t--;
    if (e.bonkT > 0) e.bonkT--;
    e.cue = null; e.hv = heroV(e);
    if (e.dying) { downUpdate(e); return; }
    if (e.arrow > 0) e.arrow--;
    if (e.state !== 'intro') L10.kingKeep = { hp: e.hp, run: G.freed };
    knocks(e);
    if (e.ph === 1) { phase1(e); if ((e.state === 'gloveWarn' || e.state === 'glove') && gloveCue(e)) e.cue = 'JUMP!'; } else phase2(e);
  },
  draw: kingDraw,
  box(e) {
    if (e.ph === 2) { const sl = springLen(e), hy = e.hy || 0, nx = wx(e, e.lx || 0) - e.x; return { x: e.x + Math.min(0, nx) - 24, y: FLOOR - hy - sl - 46, w: 48 + Math.abs(nx), h: sl + 42 }; }      // from his foot to where he leans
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
    e.state = 'down'; e.st = 0; e.hitT = 0; e.mood = 'sad'; e.inv = false; e.say = null; e.cue = null;
    G.eb = G.eb.filter(x => x.k !== 'tossdrum' && x.k !== 'bonkdrum'); e.air = []; e.rips = []; e.gx = 0; e.gout = false;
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
    b.landed = true;
    const e = makeEnemy({ t: 'tindrummer', x: clamp(b.x, G.cam.x + 16, G.cam.x + W - 16), sq: b.sq, i: 0, cd: 50 }, null);
    if (!e.dead) { e.active = true; e.kid = true; e.facing = G.p.x < e.x ? -1 : 1; G.enemies.push(e); }
    dust(b.x - 6, FLOOR, 3, -1); dust(b.x + 6, FLOOR, 3, 1); SFX.drum(0);
  },
  onHit(b) { b.hitHero = true; debris(b.x, b.y, 4, '#b82a34'); SFX.pop(); }
};
// A drummer knocked back: it flies to the King's head, wherever that is by then, and bonks him. It hurts nobody.
EB_TYPES.bonkdrum = {
  r: -1,
  update(b) {
    const e = b.king, left = KG.BONK_T - b.t++;
    if (!e || e.dead || e.dying) { b.life = 0; debris(b.x, b.y, 4, '#b82a34'); return; }
    const h = headAt(e);
    if (left <= 1) { bonk(e, h[0], h[1]); b.life = 0; return; }
    b.vx = (h[0] - b.x) / left; b.vy = (h[1] - b.y) / left;
  },
  draw(b) {
    ctx.save(); ctx.translate(Math.round(b.x), Math.round(b.y)); ctx.rotate(Math.floor(b.t / 3) * (Math.PI / 2) * b.spin);
    blit(S.drummer(4), 0, 22);
    ctx.restore();
  }
};
// A present shaken off the belt: it hops off, falls, and opens on the floor (a coin or a heart). It hurts nobody.
EB_TYPES.kinggift = {
  r: -1,
  update(b) { b.t++; },
  draw(b) {
    ctx.save(); ctx.translate(Math.round(b.x), Math.round(b.y) - 12); ctx.rotate(Math.sin(b.t / 5) * 0.3);
    blit(S.present(b.n + 1), 0, 12);
    ctx.restore();
  },
  onGround(b) {
    dropItem(b.what, b.x, FLOOR - 14, 0);
    debris(b.x, FLOOR - 8, 4, '#f4e2b0'); sparks(b.x, FLOOR - 10, 5, '#ffe066'); SFX.pop(); B.ding();
  }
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
