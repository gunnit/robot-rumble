'use strict';
var L10 = L10 || {};
// =====================================================================================================================
// Mission 10 (WINTER TOY WORKS), the second cast: five more toy robots. Looks: level10_kit.js. Where they stand: the
// level data (level10.js; the sled run's Skids: level10_rides.js).
//
//   ENEMY_TYPES.skid        hp 2, 150 points. The wind-up penguin. Waddles up to 60 px from the hero; from 84 px it
//                           stops, lifts its flippers and shows yellow eyes for 40 frames ('!', a honk), then slides on
//                           its belly at 3 px a frame: 110 px over snow, and over ice for as long as the ice lasts
//                           (L10.iceAt) and 110 px more. Only the slide hurts: jump over him (18 px tall), or shoot
//                           him while he warns (a standing shot passes over him once he slides). On snow, walking
//                           away is enough. He lies still for 60 frames afterwards.
//   ENEMY_TYPES.sirsnap     hp 5, 200. The nutcracker guard. He stands his ground: he never walks after the hero.
//                           With the hero within 190 px he opens his jaw and shows yellow eyes for 44 frames ('!'),
//                           then spits one walnut (EB walnut10) straight ahead at head height (30 px up), slowly
//                           (1.7 px a frame). DUCK: a hero who ducks is never hit by a walnut (the rule is in the
//                           walnut's own update, it does not depend on pixels). Or jump it. It can be shot, but a
//                           standing shot leaves the gun 19 px up and passes under it: from a hop. He never hurts
//                           by touch and spits at nobody on a ride.
//   ENEMY_TYPES.sledskid    hp 2, 300. A Skid on the sled run: he comes from behind (see his block below).
//   ENEMY_TYPES.nesty       hp 3 / 2 / 1, 100 / 100 / 150. The nesting doll (see her block below).
//   ENEMY_TYPES.poppet      hp 3, 200. The surprise box: armoured while shut (see its block below).
//   ENEMY_TYPES.tinker      hp 2, 200. The mechanic who winds beaten robots up again; PROP toypile10 (see his block).
// The rule of the first cast holds: no hit without yellow eyes first; e.stun (the train's whistle) stops them.
// Everything is private to the block except the dials on L10. rand() only in update code.
// =====================================================================================================================
{
const Math = globalThis.Math;
const S = M10.spr, put = M10.put, blit = M8.px.blit;
const { go, heroUp, onScreen, walk, stunned, stars, bang, scrap } = L10.bot;
const SFX = L10.SFX, snowPuff = L10.snowPuff;
Object.assign(SFX, {
  honk() { Snd.tone('square', 330, 300, 0.09, 0.05); Snd.tone('square', 392, 350, 0.12, 0.05, 0.1); },
  crack() { Snd.noise(0.05, 0.08, 2600); Snd.tone('square', 900, 320, 0.07, 0.05); }
});
const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
// What to do, over the hero's head: JUMP! (an arrow up) or DUCK! (an arrow down), as Missions 1 and 2 show it.
// World space. Steady: it does not blink.
function cue(s, up, col = '#ffe066') {
  const p = G.p;
  if (!heroUp() || p.ride && p.ride.type !== 'sled') return;
  const x = Math.round(p.x), top = Math.round(p.y) - (p.ride ? 40 : p.crouch ? 26 : 34);
  text(s, x, top - 18, col, 1, 'center');
  for (const [o, c] of [[1, '#1a1020'], [0, col]]) {
    for (let j = 0; j < 4; j++) R(x - j + o, (up ? top - 9 + j : top - 3 - j) + o, j * 2 + 1, 1, c);
    R(x - 1 + o, (up ? top - 5 : top - 9) + o, 3, 3, c);
  }
}
L10.cue = cue;

// ---------------------------------------------------------------------------------------------------------------------
// SKID, the wind-up penguin
// ---------------------------------------------------------------------------------------------------------------------
const SKID = { WARN: 40, NEAR: 84, PACE: 24, V: 3, SNOW: 110, REST: 60 };
L10.SKID = SKID;
const flat = e => e.state === 'slide' || e.state === 'rest';
ENEMY_TYPES.skid = {
  hp: 2, melee: true, activateMargin: 20,
  contact: e => e.state === 'slide' && !(e.stun > 0) ? 'hurt' : 'none',
  make(e, s) { e.cd = s.cd ?? 40; e.home = 'walk'; e.room = 26; e.x0 = e.x; go(e, 'walk'); },
  update(e) {
    if (stunned(e)) return;
    e.st++;
    if (e.cd > 0) e.cd--;
    const p = G.p, dx = p.x - e.x, ad = Math.abs(dx);
    if (e.state === 'walk') {
      e.facing = dx < 0 ? -1 : 1;
      // a Skid keeps to his place: he waddles SKID.PACE px towards the hero at most, never off his ice, and waits
      // there (his slide leaves it all the same). So he is met where the mission puts him, not at the edge of his ice
      // beside the next robot, and left behind he does not come hurrying after the hero
      const v = ad > 60 ? e.facing * 0.7 : 0, nx = e.x + v * 8;
      const stay = Math.abs(nx - e.x0) > SKID.PACE || (L10.iceAt(e.x) && !L10.iceAt(nx));
      if (onScreen(e, 16)) walk(e, stay ? 0 : v); else e.y = groundAt(e.x);        // off the screen he stands where he is
      if (heroUp() && e.cd <= 0 && ad < SKID.NEAR && onScreen(e) && Math.abs(p.y - e.y) < 46) { go(e, 'warn'); SFX.honk(); }
    } else if (e.state === 'warn') {
      e.y = groundAt(e.x);
      if (e.st === 22) SFX.honk();
      if (e.st >= SKID.WARN) { go(e, 'slide'); e.left = SKID.SNOW; SFX.zip(); }
    } else if (e.state === 'slide') {
      // over ice the slide costs nothing: it goes on for as long as the ice does
      const nx = e.x + e.facing * SKID.V;
      if (nx < G.cam.x + 14 || nx > G.cam.x + W - 14 || e.left <= 0 || e.st >= 240) go(e, 'rest');
      else {
        e.x = nx;
        if (!L10.iceAt(nx)) e.left -= SKID.V;
        if (e.st % 3 === 0) G.parts.push({ type: 'spark', x: e.x - e.facing * 12, y: groundAt(e.x) - 1, vx: -e.facing * rand(0.4, 1.4), vy: -rand(0.4, 1.4), g: 0.1, life: 12, max: 12, size: e.st % 2 ? 1 : 2, c: e.st % 2 ? '#ffffff' : '#cfe0f6' });
      }
      e.y = groundAt(e.x);
    } else {
      e.y = groundAt(e.x);
      if (e.st === SKID.REST - 14) SFX.wind();
      if (e.st >= SKID.REST) { go(e, 'walk'); e.cd = 70 + Math.floor(rand(0, 40)); }
    }
  },
  draw(e) {
    const pose = e.state === 'warn' ? 1 : e.state === 'slide' ? 2 : e.state === 'rest' ? 3 : 0;
    const rock = pose === 0 && Math.floor(e.t / 9) % 2 ? 1 : 0;
    FLASH = e.hitT > 0;
    put(S.skid(pose), e.x + (pose === 1 && e.st % 6 < 3 ? 1 : 0), e.y + 1 - rock, e.facing);
    FLASH = false;
    if (e.state === 'warn') bang(e, 44);
    stars(e, flat(e) ? 24 : 36);
  },
  box: e => flat(e) ? { x: e.x - 12, y: e.y - 18, w: 24, h: 18 } : { x: e.x - 9, y: e.y - 30, w: 18, h: 30 },
  onKill(e, cx, cy, b) { scrap(e, cx, cy, b, 150, ['#2a48a8', '#f8e4bc']); }
};

// ---------------------------------------------------------------------------------------------------------------------
// The sled run's Skid: the one robot that comes from BEHIND (level10_rides.js puts him there when the sled passes one
// of the run's two places, RUN.skids). He comes out of the avalanche's snow with a honk and a '!' and slides along
// behind the sled for SSK.HONK frames at least (and until the sled has reached s.runAt). Then he slides up at SSK.V px
// a frame faster than the sled and under it: JUMP and let him pass. Past the sled he pulls ahead (SSK.AWAY px a
// frame, slow enough for the sled's shots to catch him) and off the screen; shot there he is worth a bonus.
// Fair for a child: the sled's own rock is the measure (|dx| < 15, 11 px up, met at the sled's speed).
//   - he bumps a sled only within SSK.HALF px and lower than SSK.H px: a little kinder than the rock
//   - he starts his slide only at a sled that is on the snow and not blinking from a hit; a child who jumped too soon
//     comes down first. If he cannot start within SSK.LATE px of his place he gives up and drops back into the snow
//   - while he slides up, a tap of the jump key is a full jump (the sled's short hop, 19 px for 25 frames, would have
//     to be timed to a few frames). So JUMP!, which stands over the hero from the start of the slide, is right for
//     the whole approach: any press in its first 28 frames clears him
// ---------------------------------------------------------------------------------------------------------------------
const SSK = { HONK: 50, V: 3, AWAY: 2, BACK: 92, HALF: 10, H: 8, LATE: 65, PTS: 300 };
L10.SSK = SSK;
// where he honks: behind the sled, on the screen, and in front of the avalanche's face
const behind = () => Math.max(G.cam.x + 40, Math.min(L10.run.state.av.x + 80, G.p.x - SSK.BACK));
ENEMY_TYPES.sledskid = {
  hp: 2, activateMargin: 9999,
  contact: 'none',                                             // his own rule, below
  make(e, s) { e.facing = 1; e.runAt = s.runAt || 0; e.cue = false; if (G.p && L10.run) { e.x = behind(); e.y = groundAt(e.x); } go(e, 'honk'); },
  update(e) {
    const p = G.p, cam = G.cam.x, r = p && !p.dead && p.ride && p.ride.type === 'sled' ? p.ride : null;
    e.st++; e.cue = false;
    if (!r) { e.x += 5; e.y = groundAt(e.x); if (e.x > cam + W + 30) e.dead = true; return; }      // nobody to pass: off he slides
    const RUN = L10.run.state;
    if (e.state === 'honk') {
      e.x = behind();
      if (e.st % 26 === 1) { SFX.honk(); G.texts.push({ x: e.x + 30, y: groundAt(e.x) - 40, s: 'HONK!', t: 22, c: '#ffffff' }); }
      if (p.x > e.runAt + SSK.LATE) go(e, 'back');
      else if (e.st >= SSK.HONK && p.x >= e.runAt && !(p.inv > 0) && r.jy <= 0) { go(e, 'run'); SFX.zip(); }
    } else if (e.state === 'back') {
      e.x += r.v - 3;                                          // he drops back into the avalanche's snow
      if (e.x < RUN.av.x + 30 || e.x < cam - 20) e.dead = true;
    } else {
      e.x += r.v + (e.x > p.x + 30 ? SSK.AWAY : SSK.V);
      if (e.x < p.x + SSK.HALF) RUN.whee = Math.max(RUN.whee, 2);
      if (Math.abs(p.x - e.x) < SSK.HALF && r.jy < SSK.H) hurtPlayer(p);
      if (e.st % 3 === 0) G.parts.push({ type: 'spark', x: e.x - 14, y: groundAt(e.x) - 1, vx: -rand(0.6, 1.6), vy: -rand(0.4, 1.4), g: 0.1, life: 12, max: 12, size: e.st % 2 ? 1 : 2, c: e.st % 2 ? '#ffffff' : '#cfe0f6' });
      if (e.x > cam + W + 30) e.dead = true;
    }
    e.cue = e.state === 'run' && e.x < p.x + SSK.HALF;         // JUMP! over the hero while he comes
    e.y = groundAt(e.x);
  },
  draw(e) {
    ctx.save(); ctx.translate(Math.round(e.x), Math.round(e.y) + 1); ctx.rotate(Math.atan(L10.K));
    FLASH = e.hitT > 0;
    put(S.skid(2), 0, 0, 1);
    FLASH = false;
    ctx.restore();
    if (e.state === 'honk') bang(e, 34);
    else if (e.cue && heroUp()) cue('JUMP!', true);
  },
  box: e => ({ x: e.x - 12, y: e.y - 18, w: 24, h: 18 }),
  onKill(e, cx, cy, b) { scrap(e, cx, cy, b, SSK.PTS, ['#2a48a8', '#f8e4bc']); G.texts.push({ x: cx, y: b.y - 22, s: 'BONUS!', t: 50, c: '#ffe066' }); }
};

// ---------------------------------------------------------------------------------------------------------------------
// SIR SNAP, the nutcracker guard, and his walnut
// ---------------------------------------------------------------------------------------------------------------------
const SNAP = { WARN: 44, RANGE: 190, H: 30, V: 1.7, R: 4, LIFE: 230, CD: 120 };
L10.SNAP = SNAP;
const ducking = p => !!p && !p.dead && !p.ride && p.crouch && p.onGround;
L10.ducking = ducking;
ENEMY_TYPES.sirsnap = {
  hp: 5, melee: true, contact: 'none', activateMargin: 20,
  make(e, s) { e.cd = s.cd ?? 30; e.home = 'march'; go(e, 'march'); },
  update(e) {
    if (stunned(e)) return;
    e.st++;
    if (e.cd > 0) e.cd--;
    const p = G.p, dx = p.x - e.x;
    if (e.state === 'march') {                                    // he stands; from outside the screen he marches in
      if (Math.abs(dx) > 1) e.facing = dx < 0 ? -1 : 1;
      if (e.x > G.cam.x + W - 16) walk(e, 0); else e.y = groundAt(e.x);
      if (heroUp() && !p.ride && e.cd <= 0 && onScreen(e) && Math.abs(dx) <= SNAP.RANGE && Math.abs(p.y - e.y) < 40) { go(e, 'warn'); SFX.tick(0); }
    } else if (e.state === 'warn') {
      e.y = groundAt(e.x);
      if (e.st === 22) SFX.tick(1);
      if (e.st >= SNAP.WARN) {
        G.eb.push({ k: 'walnut10', x: e.x + e.facing * 9, y: e.y - SNAP.H, vx: e.facing * SNAP.V, vy: 0, life: SNAP.LIFE });
        G.texts.push({ x: e.x, y: e.y - 66, s: 'CRACK!', t: 30, c: '#ffffff' });
        SFX.crack(); go(e, 'shut');
      }
    } else {
      e.y = groundAt(e.x);
      if (e.st >= 24) { go(e, 'march'); e.cd = SNAP.CD + Math.floor(rand(0, 30)); }
    }
  },
  draw(e) {
    const open = e.state === 'warn' || e.state === 'shut' && e.st < 10;
    FLASH = e.hitT > 0;
    put(S.snap(open ? 1 : 0), e.x + (e.state === 'warn' && e.st % 6 < 3 ? 1 : 0), e.y + 1, e.facing);
    FLASH = false;
    if (e.state === 'warn') bang(e, 64);
    stars(e, 50);
  },
  box: e => ({ x: e.x - 8, y: e.y - 44, w: 16, h: 44 }),
  onKill(e, cx, cy, b) { scrap(e, cx, cy, b, 200, ['#b82a34', '#2a48a8']); }
};
EB_TYPES.walnut10 = {
  r: SNAP.R, shootable: true,
  // THE RULE: a hero who ducks is never hit by a walnut (r < 0: the engine's test can never be true)
  update(b) { b.r = ducking(G.p) ? -1 : SNAP.R; },
  draw(b) {
    blit(S.nut(), b.x, b.y);
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(Math.round(b.x - Math.sign(b.vx) * 9), Math.round(b.y - 1), 4, 1); ctx.fillRect(Math.round(b.x - Math.sign(b.vx) * 14), Math.round(b.y + 1), 3, 1);
    const p = G.p;
    if (heroUp() && !ducking(p) && (p.x - b.x) * b.vx > 0 && Math.abs(p.x - b.x) < 110 && Math.abs(p.y - SNAP.H - b.y) < 12) cue('DUCK!', false);
  },
  onHit(b) { debris(b.x, b.y, 4, '#8c562e'); SFX.crack(); }
};

// ---------------------------------------------------------------------------------------------------------------------
// NESTY, the nesting doll: three dolls, one inside the other (e.size 0 the big red one, 1 the middle, 2 the baby).
// Beaten, a doll opens and the next one hops out of it where it stood (state 'pop': it hurts nobody on its way out);
// the three belong to the same locked fight. Each walks up, wobbles with yellow eyes, then bumps with one short hop.
// ---------------------------------------------------------------------------------------------------------------------
const NEST = { HP: [3, 2, 1], V: [0.5, 0.8, 1.15], NEAR: [52, 48, 44], WARN: 36, HOP: [40, 44, 48], HOP_T: 22, HOP_H: [10, 12, 14], REST: 44, POP_T: 24, PTS: [100, 100, 150], BOX: [[11, 34], [9, 26], [8, 22]], SEAM: [16, 12, 9] };
L10.NEST = NEST;
const NEST_COLS = [['#b82a34', '#f8e4bc'], ['#1c747c', '#f8e4bc'], ['#c08c1c', '#f8e4bc']];
ENEMY_TYPES.nesty = {
  hp: 3, melee: true, activateMargin: 20,
  contact: e => e.state === 'hop' && !(e.stun > 0) ? 'hurt' : 'none',
  make(e, s) {
    e.size = clamp(s.size | 0, 0, 2); e.hp = NEST.HP[e.size]; e.max = e.hp; e.cd = s.cd ?? 40; e.home = 'walk'; e.room = 22; e.shell = 0;
    if (s.pop) { e.x0 = s.x; e.shell = 46; e.cd = Math.max(e.cd, 30); go(e, 'pop'); } else go(e, 'walk');
  },
  update(e) {
    if (e.shell > 0) e.shell--;
    if (e.state !== 'pop' && stunned(e)) return;
    e.st++;
    if (e.cd > 0) e.cd--;
    const p = G.p, dx = p.x - e.x, ad = Math.abs(dx), k = e.size, cam = G.cam.x;
    if (e.state === 'pop') {                                      // out of the bigger doll, a little way from the hero
      e.x = clamp(e.x - Math.sign(dx || 1) * 0.5, cam + 14, cam + W - 14);
      e.y = groundAt(e.x) - Math.sin(Math.PI * e.st / NEST.POP_T) * 18;
      if (e.st >= NEST.POP_T) { e.y = groundAt(e.x); go(e, 'walk'); }
    } else if (e.state === 'walk') {
      e.facing = dx < 0 ? -1 : 1;
      walk(e, ad > NEST.NEAR[k] - 8 ? e.facing * NEST.V[k] : 0);
      if (heroUp() && e.cd <= 0 && ad < NEST.NEAR[k] && onScreen(e) && Math.abs(p.y - e.y) < 46) { go(e, 'warn'); SFX.tick(0); }
    } else if (e.state === 'warn') {
      e.y = groundAt(e.x);
      if (e.st === 18) SFX.tick(1);
      if (e.st >= NEST.WARN) { go(e, 'hop'); SFX.lunge(); }
    } else if (e.state === 'hop') {
      e.x = clamp(e.x + e.facing * NEST.HOP[k] / NEST.HOP_T, cam + 12, cam + W - 12);
      e.y = groundAt(e.x) - Math.sin(Math.PI * Math.min(1, e.st / NEST.HOP_T)) * NEST.HOP_H[k];
      if (e.st >= NEST.HOP_T) { e.y = groundAt(e.x); dust(e.x, e.y, 2, 0); go(e, 'rest'); }
    } else {
      e.y = groundAt(e.x);
      if (e.st >= NEST.REST) { go(e, 'walk'); e.cd = 50 + Math.floor(rand(0, 30)); }
    }
  },
  draw(e) {
    const k = e.size, warn = e.state === 'warn' || e.state === 'hop';
    if (e.shell > 0) {                                            // the doll it came out of: the lower half stands open, the upper one tumbles off
      const t = 46 - e.shell, gy = groundAt(e.x0);
      if (e.shell < 12) ctx.globalAlpha = e.shell / 12;
      blit(S.nest(k - 1, 1, false), e.x0, gy + 1);
      ctx.save(); ctx.translate(Math.round(e.x0 + e.facing * -t * 0.9), Math.round(gy - NEST.SEAM[k - 1] - 3.2 * t + 0.11 * t * t)); ctx.rotate(-e.facing * t * 0.09); blit(S.nest(k - 1, 2, false), 0, 0); ctx.restore();
      ctx.globalAlpha = 1;
    }
    const wob = e.state === 'warn' ? Math.round(Math.sin(e.st * 0.9) * (1 + e.st / 18)) : 0;
    FLASH = e.hitT > 0;
    put(S.nest(k, 0, warn), e.x + wob, e.y + 1, e.facing);
    FLASH = false;
    if (e.state === 'warn') bang(e, NEST.BOX[k][1] + 14);
    stars(e, NEST.BOX[k][1] + 4);
  },
  box: e => { const [r, h] = NEST.BOX[e.size]; return { x: e.x - r, y: e.y - h, w: r * 2, h }; },
  onKill(e, cx, cy, b) {
    scrap(e, cx, cy, b, NEST.PTS[e.size], NEST_COLS[e.size]);
    if (e.size >= 2) return;
    const n = makeEnemy({ t: 'nesty', x: e.x, size: e.size + 1, pop: true }, e.lock);
    n.active = true; n.facing = e.facing; n.y = groundAt(n.x);
    G.enemies.push(n);
    G.texts.push({ x: e.x, y: groundAt(e.x) - 56, s: 'POP!', t: 36, c: '#ffe066' });
    SFX.pop();
  }
};

// ---------------------------------------------------------------------------------------------------------------------
// POPPET, the surprise box (the King's little cousin). It sits on the path like a parcel: shut, shots bounce off it.
// A hero closer than POP.NEAR makes it rattle: the lid lifts and yellow eyes peek for POP.WARN frames ('!'). Then it
// springs open and a boxing glove punches along the floor towards him, POP.REACH px, and snaps back. Open (POP.OPEN
// frames) it can be shot; then it shuts again. Only the glove hurts, on its way out, and only a hero with his feet on
// the floor (under POP.H px: the King's GLOVE follows the same rule): step back out of reach, or hop over it.
// Shots that bounce off the shut box knock on it: POP.KNOCKS of them wake it just the same. So a child who stands
// back and only shoots is not stuck in front of a box that never opens (nor is the test bot, which stands and fires
// at whatever its shots reach): from there the glove reaches nobody and the open box can be beaten.
// ---------------------------------------------------------------------------------------------------------------------
const POP = { HP: 3, NEAR: 70, KNOCKS: 3, TALL: 30, WARN: 44, REACH: 56, OUT: 8, HOLD: 12, BACK: 14, OPEN: 110, CD: 80, GY: 9, H: 6 };
L10.POP = POP;
// how far the glove is out, st frames after the box sprang open
const popExt = st => st < POP.OUT ? POP.REACH * st / POP.OUT : st < POP.OUT + POP.HOLD ? POP.REACH : Math.max(0, POP.REACH * (1 - (st - POP.OUT - POP.HOLD) / POP.BACK));
const popFist = e => { const x = e.x + e.facing * (12 + popExt(e.st)); return { x: e.facing < 0 ? x : x - 14, y: e.y - POP.GY - 6, w: 14, h: 12 }; };
L10.popFist = popFist;
let clinkAt = -99;
ENEMY_TYPES.poppet = {
  hp: POP.HP, melee: true, contact: 'none', activateMargin: 20,
  make(e, s) { e.cd = s.cd ?? 0; e.knocks = 0; go(e, 'shut'); },
  shield(e, d) {
    if (e.state === 'open') return d;
    if (e.state === 'shut') e.knocks++;
    if (G.t - clinkAt > 8) { clinkAt = G.t; Snd.clank(); sparks(e.x, e.y - 14, 2, '#c8a4f4'); }
    return 0;
  },
  update(e) {
    e.y = groundAt(e.x);
    if (e.stun > 0) { e.stun--; if (e.state === 'warn') go(e, 'shut'); if (e.state === 'shut') return; }   // the whistle: it stays shut
    e.st++;
    if (e.cd > 0) e.cd--;
    const p = G.p, dx = p.x - e.x;
    if (e.state === 'shut') {
      const near = Math.abs(dx) < POP.NEAR && Math.abs(p.y - e.y) < 40;
      if (heroUp() && e.cd <= 0 && onScreen(e) && (near || e.knocks >= POP.KNOCKS)) { e.facing = dx < 0 ? -1 : 1; e.knocks = 0; go(e, 'warn'); SFX.tick(0); }
    } else if (e.state === 'warn') {
      if (e.st % 8 === 0) SFX.drum(e.st % 16 === 0);
      if (e.st >= POP.WARN) { if (Math.abs(dx) > 1) e.facing = dx < 0 ? -1 : 1; go(e, 'open'); SFX.pop(); Snd.tone('sawtooth', 200, 700, 0.12, 0.05); }
    } else {
      // the King's rule in small: the glove hurts on its way out only, and only a hero with his feet on the floor
      if (e.st <= POP.OUT && popExt(e.st) > 6 && heroUp() && p.y > groundAt(p.x) - POP.H) {
        const f = popFist(e), b = pbox(p);
        if (b.x < f.x + f.w && b.x + b.w > f.x) hurtPlayer(p);
      }
      if (e.st >= POP.OPEN) { go(e, 'shut'); e.cd = POP.CD; }
    }
  },
  draw(e) {
    const open = e.state === 'open', warn = e.state === 'warn';
    if (open) {
      const ext = popExt(e.st), gx = e.x + e.facing * (12 + ext), gy = e.y - POP.GY;
      if (ext > 2) { coil(e.x + e.facing * 10, gy, gx, gy, Math.max(3, Math.round(ext / 5)), 3); put(S.glove(0), gx, gy, e.facing); }
    }
    FLASH = e.hitT > 0;
    put(S.poppet(open ? 2 : warn ? 1 : 0), e.x + (warn && e.st % 4 < 2 ? 1 : 0), e.y + 1, e.facing);
    FLASH = false;
    if (warn) bang(e, 40);
    stars(e, open ? 56 : 30);
  },
  // shut, the box is 20 px tall and a standing shot flies 19 px up: a few px of slope and every shot would pass over
  // it without a clank. So shots meet it up to POP.TALL px (nothing else uses this box: its contact is 'none')
  box: e => e.state === 'open' ? { x: e.x - 10, y: e.y - 44, w: 20, h: 44 } : { x: e.x - 10, y: e.y - POP.TALL, w: 20, h: POP.TALL },
  onKill(e, cx, cy, b) { scrap(e, cx, cy, b, 200, ['#6e42b0', '#e8b830']); }
};
// a coil spring from (x0, y0) to (x1, y1): n half turns, w wide
function coil(x0, y0, x1, y1, n, w) {
  let px = x0, py = y0;
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1;
  for (let i = 1; i <= n; i++) {
    const u = i / n, s = i < n ? (i % 2 ? 1 : -1) * w : 0, x = x0 + dx * u - dy / l * s, y = y0 + dy * u + dx / l * s;
    M10.pxLine(px, py, x, y, 2, i % 2 ? '#c8ccd8' : '#7c8298');
    px = x; py = y;
  }
}
L10.coil = coil;

// ---------------------------------------------------------------------------------------------------------------------
// TINKER, the little mechanic. He never attacks. While he is on the screen (and has a wind left) a toy robot of the
// first cast that is beaten leaves a pile (PROP toypile10; L10.wound, called by scrap()). He runs to the nearest pile
// and winds it up with his big key: TINK.CLICKS clicks, one every TINK.CLICK_T frames, shown as a ring of lamps over
// the pile. At the last click the robot stands again where it fell (in the same locked fight, and it waits before it
// attacks). Shoot him first, or beat the robot again. After TINK.MAX robots he runs off; so he does when there has
// been nothing to wind and nobody left to fall for TINK.IDLE frames: he never holds a locked screen by himself.
// A pile nobody winds is gone after TINK.PILE_T frames.
// ---------------------------------------------------------------------------------------------------------------------
const TINK = { HP: 2, V: 1.5, CLICKS: 8, CLICK_T: 18, MAX: 2, PILE_T: 420, IDLE: 300, SIDE: 26 };
L10.TINK = TINK;
const WIND = { ticktock: 1, flurry: 1, tindrummer: 1, whirly: 1, skid: 1 };
const tinkers = () => G.enemies.filter(o => o.type === 'tinker' && o.active && !o.dead && o.state !== 'leave' && o.done < TINK.MAX && onScreen(o, -20));
L10.wound = function (e) {
  if (!WIND[e.type] || e.kid || !tinkers().length) return;
  const spec = { t: e.type, x: e.x };
  if (e.type === 'tindrummer') { spec.i = e.i; spec.sq = e.sq; }
  const o = makeProp({ k: 'toypile10', x: e.x, spec, lock: e.lock || null });
  if (o) G.props.push(o);
};
PROP_TYPES.toypile10 = {
  make(o) { o.clicks = 0; o.t = TINK.PILE_T; o.by = null; },
  box: () => null,
  update(o) {
    o.y = groundAt(o.x);
    if (o.by && (o.by.dead || !G.enemies.includes(o.by) || o.by.pile !== o)) o.by = null;
    if (!o.by && --o.t <= 0) o.dead = true;
  },
  draw(o) {
    if (o.t < 40 && !o.by) ctx.globalAlpha = Math.max(0.15, o.t / 40);
    blit(S.pile(), o.x, o.y + 1);
    ctx.globalAlpha = 1;
    if (o.clicks > 0 || o.by && o.by.state === 'wind') {
      for (let i = 0; i < TINK.CLICKS; i++) {
        const a = -Math.PI / 2 + i / TINK.CLICKS * Math.PI * 2, x = o.x + Math.cos(a) * 8, y = o.y - 30 + Math.sin(a) * 8;
        R(x - 1, y - 1, 3, 3, '#10142a'); R(x, y, 2, 2, i < o.clicks ? '#ffe066' : '#3a3f5c');
      }
    }
  }
};
ENEMY_TYPES.tinker = {
  hp: TINK.HP, melee: true, contact: 'none', activateMargin: 20,
  make(e, s) { e.home = 'walk'; e.done = 0; e.idle = 0; e.pile = null; go(e, 'walk'); },
  update(e) {
    const cam = G.cam.x, p = G.p;
    if (e.state === 'leave') {                                    // off he runs, by the side away from the hero
      e.st++; e.x += e.facing * 2; e.y = groundAt(clamp(e.x, cam, cam + W));
      if (e.x < cam - 20 || e.x > cam + W + 20) e.dead = true;
      return;
    }
    if (G.locks.some(l => l.boss && l.active)) { leave(e); return; }      // the King's hall: nothing there is his to wind
    if (stunned(e)) return;
    e.st++;
    if (e.pile && (e.pile.dead || !G.props.includes(e.pile))) { e.pile = null; if (e.state === 'wind') go(e, 'walk'); }
    if (e.state === 'walk') {
      if (!e.pile) {
        let best = null;
        for (const o of G.props) if (o.k === 'toypile10' && !o.dead && !o.by && o.x > cam + 14 && o.x < cam + W - 14 && (!best || Math.abs(o.x - e.x) < Math.abs(best.x - e.x))) best = o;
        if (best) { e.pile = best; best.by = e; }
      }
      if (e.pile) {
        e.idle = 0;
        const side = e.pile.x + TINK.SIDE > cam + W - 14 ? -1 : e.pile.x - TINK.SIDE < cam + 14 ? 1 : e.x >= e.pile.x ? 1 : -1;
        const tx = e.pile.x + side * TINK.SIDE, d = tx - e.x;
        if (Math.abs(d) <= TINK.V) { e.x = tx; e.y = groundAt(e.x); e.facing = -side; go(e, 'wind'); }
        else { e.facing = d < 0 ? -1 : 1; if (e.x > cam + W - 16 || e.x < cam + 16) walk(e, e.facing * TINK.V); else { e.x += e.facing * TINK.V; e.y = groundAt(e.x); } }
      } else {
        // nothing to wind: he keeps well away from the hero and waits for somebody to fall
        const dx = p.x - e.x, ad = Math.abs(dx), to = dx < 0 ? -1 : 1;
        e.facing = to;
        walk(e, ad > 200 ? to * 0.8 : ad < 140 ? -to * 1.2 : 0);
        const more = e.lock && e.lock.queue && e.lock.queue.length || G.enemies.some(o => o !== e && WIND[o.type] && o.active && !o.dead);
        e.idle = more ? 0 : e.idle + 1;
        if (e.idle >= TINK.IDLE) leave(e);
      }
    } else {                                                      // 'wind': a click every CLICK_T frames
      e.y = groundAt(e.x);
      if (e.st % TINK.CLICK_T === 0) {
        const o = e.pile;
        o.clicks++; SFX.tick(o.clicks % 2);
        G.texts.push({ x: e.x, y: e.y - 40, s: 'CLICK', t: 14, c: '#cfd6ea' });
        if (o.clicks >= TINK.CLICKS) {
          const n = makeEnemy({ ...o.spec, x: o.x, cd: 60 }, o.lock);
          if (!n.dead) { n.active = true; n.cd = Math.max(n.cd || 0, 60); G.enemies.push(n); }
          sparks(o.x, o.y - 14, 8, '#ffe066'); SFX.wind();
          o.dead = true; e.pile = null; e.done++;
          if (e.done >= TINK.MAX) leave(e); else go(e, 'walk');
        }
      }
    }
  },
  draw(e) {
    const wind = e.state === 'wind', hop = !wind && Math.floor(e.t / 5) % 2 ? 1 : 0;
    FLASH = e.hitT > 0;
    put(S.tinker(wind ? 1 : 0), e.x, e.y + 1 - hop - (wind && e.st % TINK.CLICK_T < 4 ? 1 : 0), e.facing);
    FLASH = false;
    stars(e, 32);
  },
  box: e => ({ x: e.x - 7, y: e.y - 26, w: 14, h: 26 }),
  onKill(e, cx, cy, b) { scrap(e, cx, cy, b, 200, ['#2a48a8', '#e8b830']); }
};
function leave(e) {
  const p = G.p;
  if (e.pile) { e.pile.by = null; e.pile = null; }
  e.facing = e.x >= p.x ? 1 : -1;
  go(e, 'leave');
}
}
