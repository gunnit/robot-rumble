'use strict';
// =====================================================================================================================
// Mission 13: the clock robots. All of them follow the same rules (proposals/level13/proposal.md):
//   seek -> tell (yellow eyes, a red '!', nothing hurts yet) -> strike -> rest -> seek
//   One robot at a time starts an attack (S.next); none starts off the screen; touching one hurts only while it strikes;
//   a bell stops them all (L13.frozen()).
//   alarmo13  rings: a noise wave each way along the floor (jump it)      sandy13   turns over, fires two shots; three hits while
//   minute13  lifts his clock hand, lunges as far as the red line            the sand runs send her back to rest
//             (guards while he walks, open after the lunge)              penny13   winds up, rolls (jump her)
//   cuckoo13  on the wall: the door shakes, the bird shoots out to the marked spot (step aside)
//   clockbat13  the flight's bat: stops, one aimed shot
// e.pl: the ledge a robot lives on in the gear shaft (it never leaves it and moves with it).
// =====================================================================================================================
{
const Math = globalThis.Math;
const { abs, min, max, sin, cos, round, hypot, PI } = Math;
const S = L13.s, C = M13.cast, { blitF } = M8.px;
const TELL = { alarmo13: 54, sandy13: 58, minute13: 50, penny13: 48, cuckoo13: 54, clockbat13: 52 };
L13.TELL = TELL;
const go = (e, state) => { e.state = state; e.st = 0; };
const ping = () => Snd.tone('triangle', 660, 895, 0.14, 0.11);
const seen = e => e.x > G.cam.x + 18 && e.x < G.cam.x + W - 18 && e.y > 40 && e.y < H;
const token = () => G.time > S.next && !G.p.dead && !G.intro && !G.winT;
const foot = e => e.pl ? e.pl.y : groundAt(e.x);

// where a walker may stand: on its ledge, or on the street and not in a pit
function step(e, dx) {
  const x = e.x + dx;
  if (e.pl) { const a = e.pl.x + 12, b = e.pl.x + e.pl.w - 12; e.x = clamp(x, a, b); return x === e.x; }
  if (L13.pit(x + Math.sign(dx) * 12) && !L13.pit(e.x)) return false;
  e.x = x; return true;
}
function begin(e) { e.dir = e.facing = G.p.x < e.x ? -1 : 1; e.tx = G.p.x; e.ty = G.p.y - (G.p.crouch ? 10 : 17); go(e, 'tell'); ping(); S.next = G.time + 36; }

EB_TYPES.sand13 = { r: 3, shootable: true, draw(b) { M13.shot(round(b.x), round(b.y)); } };
EB_TYPES.batshot13 = EB_TYPES.sand13;
// the alarm's noise: three bars that run along the floor (or straight on, off a ledge)
EB_TYPES.noise13 = { r: 6, draw(b) {
  const x = round(b.x), y = round(b.y) + 6, s = Math.sign(b.vx || (b.still ? b.still.vx : 1));
  for (let i = 0; i < 3; i++) { const h = 15 - i * 3; R(x - s * i * 5 - 1, y - h, 4, h, '#4a1034'); R(x - s * i * 5, y - h + 1, 2, h - 2, i ? '#ff8a4a' : '#fff0a0'); }
} };
L13.noise = (x, y, vx, life = 104) => G.eb.push({ k: 'noise13', x, y: y - 6, vx, vy: 0, life });

const ROBOTS = {
  alarmo13: { hp: 6, w: 14, h: 40, reach: 225, walk: 0.8,
    strike(e) { if (e.st === 1) { L13.noise(e.x - 10, foot(e), -2.3); L13.noise(e.x + 10, foot(e), 2.3); Snd.tone('square', 1200, 1100, 0.3, 0.07); Snd.tone('square', 1500, 1400, 0.3, 0.05, 0.1); } return e.st > 22; } },
  sandy13: { hp: 7, w: 13, h: 50, reach: 290, walk: 0.5,
    strike(e) {
      if (e.st === 1 || e.st === 44) { const d = hypot(e.tx - e.x, e.ty - (e.y - 25)) || 1, v = 2.1; G.eb.push({ k: 'sand13', x: e.x + e.dir * 22, y: e.y - 25, vx: (e.tx - e.x) / d * v, vy: (e.ty - e.y + 25) / d * v, life: 220 }); Snd.tone('triangle', 450, 118, 0.2, 0.1); }
      return e.st > 52;
    } },
  minute13: { hp: 11, w: 12, h: 54, reach: 104, walk: 1.25, contact: true, rest: 74,
    strike(e) { if (e.st < 25) step(e, e.dir * 4.2); if (e.st === 1) Snd.slash(); return e.st > 30; } },
  penny13: { hp: 5, w: 14, h: 31, reach: 235, walk: 0.8, contact: true,
    strike(e) {
      if (e.st % 12 === 1) Snd.noise(0.05, 0.05, 900);
      if (!step(e, e.dir * 3.1) || e.x < G.cam.x + 16 || e.x > G.cam.x + W - 16) { e.dir = -e.dir; e.facing = e.dir; e.x = clamp(e.x, G.cam.x + 16, G.cam.x + W - 16); if (++e.turns > 1) return true; }
      return e.st > 92;
    } }
};
function walker(id, q) {
  ENEMY_TYPES[id] = {
    hp: q.hp, melee: true, activateMargin: 0,
    make(e, o) { go(e, 'seek'); e.pl = o.pl || null; const hole = !e.pl && L13.pit(e.x); if (hole) e.x = hole[0] - 16; e.y = foot(e); e.dir = -1; e.turns = 0; e.hurtT = 0; },
    box: e => ({ x: e.x - q.w, y: e.y - q.h, w: q.w * 2, h: q.h }),
    contact: e => q.contact && e.state === 'strike' && !L13.frozen() ? 'hurt' : 'none',
    // Sir Minute parries from the front while he walks, and is wide open after his lunge
    shield(e, d) { if (id !== 'minute13') { if (id === 'sandy13' && e.state === 'tell') e.hurtT += d; return d; } if (L13.frozen() || e.state === 'rest') return d * 1.6; return e.state === 'seek' && (G.p.x < e.x ? -1 : 1) === e.facing ? d * 0.4 : d; },
    update(e) {
      e.y = foot(e);
      if (G.intro || L13.frozen()) return;
      e.st++;
      const p = G.p, dx = p.x - e.x, dist = abs(dx), cx = G.cam.x;
      if (e.state === 'seek') {
        e.facing = dx < 0 ? -1 : 1;
        const inside = e.x > cx + 30 && e.x < cx + W - 30;
        if (!inside && !e.pl) step(e, (e.x < cx + W / 2 ? 1 : -1) * 1.3);
        else if (dist > q.reach) step(e, clamp(dx, -q.walk, q.walk));
        else if (dist < 46 && e.st % 90 < 40) step(e, -clamp(dx, -q.walk, q.walk));
        if (inside && dist <= q.reach + 6 && abs(p.y - e.y) < 74 && e.st > 6 && seen(e) && token()) { e.hurtT = 0; e.turns = 0; begin(e); }
      } else if (e.state === 'tell') {
        if (e.st === TELL[id] - 14) ping();
        if (id === 'sandy13' && e.hurtT >= 3) { go(e, 'rest'); sparks(e.x, e.y - 30, 8, '#ffc860'); G.texts.push({ x: e.x, y: e.y - 60, s: 'STOPPED!', t: 60, c: '#7ae4d0' }); return; }
        if (e.st >= TELL[id]) go(e, 'strike');
      } else if (e.state === 'strike') { if (q.strike(e)) go(e, 'rest'); }
      else if (e.st > (q.rest || 58)) go(e, 'seek');
    },
    draw(e) {
      const warn = e.state === 'tell', key = id.slice(0, -2), s = C[key](warn), x = round(e.x), still = L13.frozen();
      let y = round(e.y);
      if (warn && !still) {
        M8.bang(x, y - q.h - 10);
        if (id === 'minute13') for (let u = 14; u < 118; u += 9) R(x + e.dir * u - 2, y - 2, 5, 2, '#ff6a4a');
        if (id === 'penny13') for (let u = 18; u < 90; u += 9) R(x + e.dir * u - 2, y - 2, 5, 2, '#ff6a4a');
        if (id === 'alarmo13') for (const d of [-1, 1]) for (let u = 18; u < 60; u += 9) R(x + d * u - 2, y - 2, 5, 2, '#ff6a4a');
        if (id === 'sandy13') for (let u = 1; u < 9; u++) R(round(M8.lerp(e.x + e.dir * 22, e.tx, u / 9)) - 1, round(M8.lerp(e.y - 25, e.ty, u / 9)) - 1, 2, 2, '#ff9a7a');
      }
      if (e.state === 'seek' && !still) y -= abs(round(sin(e.t * 0.16) * 1.6));
      ctx.save(); ctx.translate(x, y);
      if (id === 'penny13' && !still) { const a = e.state === 'strike' ? e.st * 0.3 * e.dir : warn ? sin(e.st * 0.9) * 0.16 : 0; ctx.translate(0, -16); ctx.rotate(a); ctx.translate(0, 16); }
      if (id === 'alarmo13' && (warn || e.state === 'strike') && !still) ctx.translate(e.st % 4 < 2 ? -1 : 1, 0);
      if (id === 'sandy13' && warn && !still && e.st < 24) { ctx.translate(0, -28); ctx.rotate(PI * 2 * e.st / 24); ctx.translate(0, 28); }
      if (id === 'minute13' && e.state === 'strike') ctx.translate(e.dir * 3, 0);
      FLASH = e.hitT > 0;
      if (still && !FLASH) { ctx.scale(-e.facing, 1); M13.ice(s, 0, 0); } else blitF(s, 0, 0, -e.facing);
      FLASH = false; ctx.restore();
      if (still) M13.moteFrozen(x, y - 22, e.t);
    },
    onKill(e, x, y) { boom(x, y, 0.7); debris(x, y, 7, '#c49a3e'); sparks(x, y, 6, '#ffe9a0'); addScore(q.hp * 40, x, y - 14); L13.mercy(x); }
  };
}
for (const [id, q] of Object.entries(ROBOTS)) walker(id, q);

// CUCKOO: the clock hangs on the wall (e.y = the middle of its door); the bird is e.b, 0..1 of the way to (tx, ty)
const OUT_T = 14, HOLD_T = 20, IN_T = 22;
const bird = e => { const t = e.state !== 'strike' ? 0 : e.st < OUT_T ? e.st / OUT_T : e.st < OUT_T + HOLD_T ? 1 : max(0, 1 - (e.st - OUT_T - HOLD_T) / IN_T); return { k: t, x: M8.lerp(e.x, e.tx, t), y: M8.lerp(e.y, e.ty, t) }; };
L13.bird = bird;
ENEMY_TYPES.cuckoo13 = {
  hp: 6, flying: true, activateMargin: 0, contact: 'none',
  make(e, o) { go(e, 'seek'); e.y = o.y || 150; e.tx = e.x; e.ty = e.y; e.cd = 30; },
  box: e => ({ x: e.x - 20, y: e.y - 30, w: 40, h: 56 }),
  update(e) {
    if (G.intro || L13.frozen()) return;
    e.st++;
    const p = G.p, d = hypot(p.x - e.x, p.y - 16 - e.y);
    if (e.state === 'seek') { if (e.st > e.cd && d < 150 && seen(e) && token()) { begin(e); const k = min(1, 118 / max(1, hypot(e.tx - e.x, e.ty - e.y))); e.tx = e.x + (e.tx - e.x) * k; e.ty = e.y + (e.ty - e.y) * k; } }
    else if (e.state === 'tell') { if (e.st % 18 === 1) Snd.clank(); if (e.st >= TELL.cuckoo13) { go(e, 'strike'); Snd.tone('square', 880, 880, 0.12, 0.09); Snd.tone('square', 660, 660, 0.2, 0.09, 0.14); } }
    else if (e.state === 'strike') {
      const b = bird(e);
      if (b.k > 0.15 && e.st < OUT_T + HOLD_T && !p.dead && distToBox(b.x, b.y, pbox(p)) < 9) hurtPlayer();
      if (e.st >= OUT_T + HOLD_T + IN_T) { go(e, 'seek'); e.cd = 80; }
    }
  },
  draw(e) {
    const still = L13.frozen(), warn = e.state === 'tell', x = round(e.x) + (warn && !still ? (e.st % 4 < 2 ? -1 : 1) : 0), y = round(e.y), b = bird(e);
    if (b.k > 0) M13.arm(x, y - 4, round(b.x), round(b.y));
    FLASH = e.hitT > 0; const s = C.cuckoo(b.k > 0);
    if (still && !FLASH) M13.ice(s, x, y); else M8.px.blit(s, x, y);
    if (b.k > 0) blitF(C.bird(true), b.x, b.y, e.tx < e.x ? 1 : -1);
    FLASH = false;
    if (warn && !still) { M8.bang(x, y - 46); ctx.strokeStyle = '#ff6a4a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(e.tx, e.ty, 10, 0, PI * 2); ctx.stroke(); for (let u = 1; u < 8; u++) R(round(M8.lerp(x, e.tx, u / 8)), round(M8.lerp(y, e.ty, u / 8)), 2, 2, '#ff9a7a'); }
    if (still) M13.moteFrozen(x, y, e.t);
  },
  onKill(e, x, y) { boom(x, y, 0.8); debris(x, y, 9, '#8c5628'); addScore(220, x, y - 14); L13.mercy(x); }
};

// CLOCK BAT: one of the Count's bats (Mission 6's picture) for the flight round the tower
ENEMY_TYPES.clockbat13 = {
  hp: 3, flying: true, activateMargin: 0, edge: 20,
  contact: () => 'none',
  make(e, o) { go(e, 'seek'); e.y = o.y || 120; e.home = o.y || 120; e.slot = o.slot || 0; },
  box: e => ({ x: e.x - 17, y: e.y - 15, w: 34, h: 22 }),
  update(e) {
    if (G.intro || L13.frozen()) return;
    e.st++;
    const p = G.p, want = G.cam.x + 388 + (e.slot % 3) * 26;
    e.facing = p.x < e.x ? -1 : 1;
    if (e.state !== 'tell') { e.x += clamp(want - e.x, -2.4, 2.4); e.y = e.home + sin(e.t * 0.045 + e.slot * 2) * 24; }
    if (e.state === 'seek' && e.st > 40 && abs(want - e.x) < 30 && token()) begin(e);
    else if (e.state === 'tell' && e.st >= TELL.clockbat13) { const y = e.y - 4, d = hypot(e.tx - e.x, e.ty - y) || 1; G.eb.push({ k: 'batshot13', x: e.x - 12, y, vx: (e.tx - e.x) / d * 2.3, vy: (e.ty - y) / d * 2.3, life: 240 }); Snd.tone('triangle', 520, 140, 0.2, 0.1); go(e, 'rest'); }
    else if (e.state === 'rest' && e.st > 70) go(e, 'seek');
  },
  draw(e) {
    if (e.state === 'tell') { M8.bang(e.x, e.y - 24); for (let u = 1; u < 10; u++) R(round(M8.lerp(e.x, e.tx, u / 10)), round(M8.lerp(e.y - 4, e.ty, u / 10)), 2, 2, '#ff9a7a'); }
    ENEMY_TYPES.caveRobotBat.draw({ x: e.x, y: e.y, facing: e.facing, t: e.t, state: 'roam', hitT: e.hitT });
  },
  onKill(e, x, y) { boom(x, y, 0.6); addScore(120, x, y - 12); L13.mercy(x); }
};
}
