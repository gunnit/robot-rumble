'use strict';
// =====================================================================================================================
// Mission 13, the final fight: COUNT CLOCKFANG on the face of his own clock (Mission 6's picture of him, bigger).
//   Act 1 ELEVEN    cog discs along dotted paths; a stroke of the clock that runs along the floor
//   Act 2 TWELVE    also a dive onto a ring, and two Alarmos
//   Act 3 THIRTEEN  also gears on three rings; the four pieces of his key break off one after the other. The clock counts
//                   down: at thirteen it turns back an hour (he gets some health back), it never ends the game.
// The clock's long hand is a platform (S.hand: its tilt; onHand()): on it no floor wave reaches the hero. The two bells
// stop time for the Count too, and he takes more damage then. Every friend freed in the hall helps once an act.
// Every attack: tell (yellow glow, '!', its path or rings drawn, target fixed) -> attack -> rest, when he takes most damage.
// =====================================================================================================================
{
const Math = globalThis.Math;
const { abs, min, max, sin, cos, round, hypot, PI } = Math;
const S = L13.s, { CLOCK, level, tip } = L13;
const HUB = { x: CLOCK + 236, y: 190 }, LEN = 170, HOME = CLOCK + 378, GY = 238, SECONDS = 80;
const HP = 150, AIR = 118;
const go = (e, state) => { e.state = state; e.st = 0; };
const ping = () => Snd.tone('triangle', 660, 895, 0.14, 0.12);
level.locks.push({ at: CLOCK, boss: true, waves: [{ t: 'count13', side: 1, d: 60 }] });

// ---- the long hand ------------------------------------------------------------------------------------------------
const tilt = () => sin(S.hand) * [0.05, 0.08, 0.12][S.act];
const handY = x => HUB.y + (HUB.x - x) * tilt();
const overHand = x => x > HUB.x - LEN && x < HUB.x + 10;
const HAND = { t: 'hand', x: HUB.x - LEN, w: LEN, y: HUB.y };
let handWas = 0;
L13.onHand = () => {                                  // after the hero has moved (level.update)
  const p = G.p, on = G.section === 5 || G.cam.x > CLOCK - 200;
  if (!on || p.ride) { S.onHand = null; return; }
  const was = handWas;
  if (!L13.frozen()) S.hand += [0.012, 0.016, 0.022][S.act];
  handWas = tilt();
  if (p.dead || !overHand(p.x) || p.vy < 0 || p.dropT > 0) { S.onHand = null; return; }
  const y = handY(p.x), before = HUB.y + (HUB.x - p.x + p.vx) * was;
  if ((S.onHand && abs(p.y - y) < 9) || (p.y >= y - 0.5 && p.y - p.vy <= before + 1.5)) {
    if (!S.onHand && p.vy > 2) dust(p.x, y, 5);
    p.y = y; p.vy = 0; p.onGround = true; p.onPlat = HAND; S.onHand = HAND;
  } else S.onHand = null;
};

// ---- his attacks --------------------------------------------------------------------------------------------------
EB_TYPES.cog13 = { r: 7, shootable: true, draw(b) {
  ctx.save(); ctx.translate(round(b.x), round(b.y)); ctx.rotate((b.still ? 0 : G.time) * 0.18);
  for (let i = 0; i < 6; i++) { ctx.rotate(PI / 3); R(-2, -9, 4, 5, '#ff8a3c'); }
  ctx.fillStyle = '#7a1420'; circ(0, 0, 7); ctx.fillStyle = '#d8413e'; circ(0, 0, 6); ctx.fillStyle = '#ffe9a0'; circ(0, 0, 2.5); ctx.restore();
} };
EB_TYPES.gear13 = { r: 10, draw(b) { M8.ring(b.x, GY, 20, true); ctx.save(); ctx.translate(round(b.x), round(b.y)); ctx.rotate(G.time * 0.1); ctx.drawImage(L13.smallGear().img, -L13.smallGear().ox, -L13.smallGear().oy); ctx.restore(); },
  onGround(b) { dust(b.x, GY, 7); debris(b.x, GY - 6, 5, '#c49a3e'); G.shake = max(G.shake, 3); Snd.noise(0.2, 0.14, 420); } };
const ORDER = [['discs', 'stroke'], ['dive', 'discs', 'alarm', 'stroke'], ['rain', 'discs', 'dive', 'double', 'alarm']];
const TELL = { discs: 60, stroke: 58, double: 60, dive: 66, alarm: 50, rain: 66 };
const TIMES = { discs: 62, stroke: 40, double: 86, dive: 40, alarm: 30, rain: 60 };
const HELP = { discs: 'OFF THE DOTTED LINE!', stroke: 'JUMP THE WAVE, OR STAND ON THE HAND!', double: 'TWO WAVES! GET ON THE HAND!', dive: 'GET AWAY FROM THE RING!', alarm: 'HE CALLS THE ALARMOS!', rain: 'STEP BETWEEN THE RINGS!' };
const wave = (x, v) => { L13.noise(x, GY, v, 190); Snd.tone('sine', 190, 60, 0.5, 0.3); };
function prepare(e) {
  const list = ORDER[e.act], cx = G.cam.x;
  e.move = list[e.turn++ % list.length];
  if (e.move === 'alarm' && G.enemies.some(o => o.type === 'alarmo13')) e.move = 'discs';
  const x = clamp(G.p.x, cx + 24, cx + 290);
  e.tx = x; e.ty = G.p.y - 16; e.targets = e.move === 'rain' ? [x, x - 104, x + 104].filter(u => u > cx + 14 && u < cx + 330) : [x];
  go(e, 'tell'); ping(); tip(HELP[e.move], 110);
}
function attack(e, t) {
  const sx = e.x - 34, sy = e.y - 76;
  if (e.move === 'discs' && t % 22 === 1 && t < 46 + e.act * 1) { const d = hypot(e.tx - sx, e.ty - sy) || 1; G.eb.push({ k: 'cog13', x: sx, y: sy, vx: (e.tx - sx) / d * 2.7, vy: (e.ty - sy) / d * 2.7, life: 220 }); Snd.throw(); }
  if (e.move === 'stroke' && t === 1) { bong(); wave(e.x - 40, -2.7); }
  if (e.move === 'double' && (t === 1 || t === 46)) { bong(); wave(e.x - 40, -2.7); }
  if (e.move === 'alarm' && t === 1) for (const s of [-1, 1]) { const a = makeEnemy({ t: 'alarmo13', x: s < 0 ? G.cam.x - 14 : G.cam.x + 290 }); if (s > 0) { a.y = GY; dust(a.x, GY, 8); } a.active = true; G.enemies.push(a); }
  if (e.move === 'rain' && t === 1) for (const x of e.targets) G.eb.push({ k: 'gear13', x, y: 34, vx: 0, vy: 4.6, life: 60 });
  if (e.move === 'dive') {
    if (t <= 14) { const k = t / 14; e.x = M8.lerp(e.fx, e.tx, k * k); e.y = M8.lerp(AIR, GY, k * k); }
    if (t === 14) { G.shake = max(G.shake, 6); dust(e.x, GY, 14); Snd.boom(false); }
    if (t >= 10 && t <= 20 && !G.p.dead && !S.onHand && abs(G.p.x - e.x) < 42 && G.p.y > GY - 60) hurtPlayer();
  }
}
const bong = () => { Snd.tone('sine', 196, 194, 1.2, 0.24); Snd.tone('triangle', 98, 97, 1.4, 0.2); G.shake = max(G.shake, 4); };

// ---- the friends from the hall ------------------------------------------------------------------------------------
const FRIENDS = [
  { say: 'CATCH!', do() { L13.heart(G.p.x); dropItem('H', clamp(G.p.x + 40, CLOCK + 30, CLOCK + 300), 180, 0); } },
  { say: 'SPLASH!', do() { L13.stopTime(150); for (let i = 0; i < 26; i++) G.parts.push({ type: 'spark', x: CLOCK + 60 + i * 11, y: GY - 6, vx: 1.6, vy: -3 - hsh(i) * 2, g: 0.16, life: 50, max: 50, size: 2, c: '#7ae4ff' }); } },
  { say: 'BOOM!', do(e) { Snd.cannon(); G.later.push({ t: 26, x: e.x, y: e.y - 60, s: 0.9 }); damageEnemy(e, 9); } },
  { say: 'SHIELD!', do() { G.p.inv = max(G.p.inv, 300); Snd.freed(); sparks(G.p.x, G.p.y - 18, 16, '#ffd060'); } }
];
L13.FRIENDS = FRIENDS;
function friends(e) {
  if (S.guest) { const g = S.guest; if (++g.t === 46 && !e.dying) FRIENDS[g.i].do(e); if (g.t > 130) S.guest = null; return; }
  if (S.calls.length && e.state === 'rest' && !G.p.dead) { S.guest = { i: S.calls.shift(), t: 0 }; }
}

function update(e) {
  const p = G.p, cx = CLOCK;
  e.st++;
  if (e.state === 'dying') {
    e.x += clamp(HOME - 30 - e.x, -2, 2); e.y += clamp(GY - e.y, -4, 4);
    if (e.st % 22 === 1 && e.st < 120) { sparks(e.x + rand(-40, 40), e.y - rand(20, 120), 10, '#ffd060'); Snd.tone('triangle', 480 - e.st * 2, 200, 0.25, 0.1); }
    if (e.st === 150) { e.dead = true; L13.startEnding(); }
    return;
  }
  if (e.state !== 'intro' && !L13.frozen()) p.x = min(p.x, cx + 330);     // his side of the clock is his
  if (e.state === 'intro') {
    e.x = max(HOME, e.x - 2.2); e.y = GY - 60 - sin(e.st * 0.05) * 6;
    if (e.st === 20) tip("ONE MORE HOUR, AND TIME IS MINE!", 150);
    if (e.st > 150) { e.y = GY; e.inv = false; dust(e.x, GY, 10); go(e, 'ready'); }
    return;
  }
  const act = e.hp <= e.max / 3 ? 2 : e.hp <= e.max * 2 / 3 ? 1 : 0;
  if (act > e.act) {
    e.act = S.act = act; e.turn = 0; G.eb = []; L13.heart(); bong();
    S.calls = [0, 1, 2, 3].filter(i => L13.freedFriend(i));
    G.banner = { s: act === 1 ? 'THE CLOCK STRIKES TWELVE!' : 'STOP HIM BEFORE THIRTEEN!', t: 150 };
    if (act === 2) { S.clock = SECONDS * 60; e.keys = 4; }
    go(e, 'glide');
  }
  S.keep.boss = 1 - e.hp / e.max;
  if (e.act === 2) {
    const keys = max(1, Math.ceil(e.hp / (e.max / 12)));
    if (keys < e.keys) { e.keys = keys; Snd.clank(); Snd.freed(); debris(HUB.x, HUB.y + 14, 10, '#ffd95e'); G.texts.push({ x: HUB.x, y: HUB.y - 22, s: 'KEY PIECE ' + (4 - keys) + ' OF 4!', t: 90, c: '#ffe066' }); }
    if (!L13.frozen() && !p.dead && S.clock > 0) {
      S.clock--;
      if (S.clock < 600 && S.clock % 60 === 0) Snd.tone('square', 900, 880, 0.05, 0.08);
      if (S.clock === 0) {                                // thirteen: the clock turns back an hour
        const gain = S.back ? e.max / 12 : e.max / 6; S.back = (S.back || 0) + 1; S.clock = SECONDS * 60; e.hp = min(e.max / 3, e.hp + gain); e.keys = max(1, Math.ceil(e.hp / (e.max / 12)));
        bong(); L13.heart(); G.banner = { s: 'THE CLOCK TURNS BACK! TRY AGAIN!', t: 170 }; G.eb = []; go(e, 'glide');
      }
    }
  }
  friends(e);
  if (L13.frozen()) { e.st--; return; }
  if (e.state === 'glide') { e.x += clamp(HOME - e.x, -3.4, 3.4); e.y += clamp(GY - 26 * min(1, abs(HOME - e.x) / 40) - e.y, -3, 3); if (abs(HOME - e.x) < 2 && e.y > GY - 2 && e.st > 20) { e.x = HOME; e.y = GY; go(e, 'ready'); } }
  else if (e.state === 'ready') { if (e.st > 26 && !p.dead) prepare(e); }
  else if (e.state === 'tell') {
    if (e.move === 'dive') { e.y += (AIR - e.y) * 0.08; e.fx = e.x += (clamp(e.tx + 60, cx + 90, HOME) - e.x) * 0.05; }
    if (e.st === TELL[e.move] - 24 || e.st === TELL[e.move] - 12) ping();
    if (e.st >= TELL[e.move]) go(e, 'attack');
  } else if (e.state === 'attack') {
    attack(e, e.st);
    if (e.st >= TIMES[e.move]) { go(e, 'rest'); if (DIFF.low(p) && G.time - S.mercy > DIFF.gap(700)) { S.mercy = G.time; L13.heart(); } }
  } else if (e.state === 'rest' && e.st > [92, 84, 74][e.act]) go(e, abs(HOME - e.x) > 4 ? 'glide' : 'ready');
}
ENEMY_TYPES.count13 = {
  hp: HP, boss: true, bossName: 'COUNT CLOCKFANG', armored: true, contact: 'none', edge: 70,
  make(e) {
    Object.assign(e, { act: 0, turn: 0, keys: 4, y: GY - 60, inv: true, move: '' });
    go(e, 'intro'); S.act = 0; S.calls = []; S.guest = null; S.back = 0;
    // after a GAME OVER he keeps at most three quarters, at least a quarter, of the damage he took
    if (S.keep.boss > 0 && G.continues > 0) { const k = clamp(1 - S.keep.boss, 0.25, 0.75); e.hp = Math.round(e.max * k); }
  },
  box: e => ({ x: e.x - 28, y: e.y - 128, w: 56, h: 126 }),
  shield(e, d) {
    const third = e.max / 3, floor = e.act === 0 ? 2 * third : e.act === 1 ? third : 0;
    d *= L13.frozen() ? 1.7 : e.state === 'rest' ? 1.4 : e.state === 'glide' ? 0.4 : 1;
    return max(0.01, min(d, e.act < 2 ? e.hp - floor + 0.01 : d));       // no blow skips an act
  },
  update,
  draw(e) { L13.drawCount(e); },
  onKill(e, x, y) {
    go(e, 'dying'); G.eb = []; S.clock = 0; S.guest = null; for (const o of G.enemies) if (o !== e) o.dead = true;
    G.winT = 900;                                       // nothing can hurt him now; the ending scene takes over at 150
    if (G.p.dead && G.lives <= 1) G.lives = 2;
    addScore(8000, x, y); bong(); Snd.freed(); G.banner = { s: 'THE CLOCK STOPS AT TWELVE!', t: 150 };
    return 'dying';
  }
};
// the two bells of the arena are there from the start of the fight
level.props.push({ k: 'bell13', x: CLOCK + 44 }, { k: 'bell13', x: CLOCK + 296 });
Object.assign(L13, { HUB, LEN, handY, tilt, HOME, SECONDS, BOSSTELL: TELL });
}
