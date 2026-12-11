'use strict';
var L11 = L11 || {};
// =====================================================================================================================
// Mission 11 (PREHISTORIC SEAS): the two mini-bosses (looks: level11_kit2.js). Each stands behind an ordinary camera
// lock (level11.js: L11.SCORP_AT, L11.COIL_AT), so the engine says GO > when it is beaten; level11.js plays their tune
// and keeps a checkpoint at the arena.
//
// SCORPIO (hp SC.HP), the robot sea scorpion at the end of TURTLE BEACH. It walks to keep its claws about 110 px from
// the hero and takes its attacks in turn (claws, sting, claws, dig):
//   CLAWS  it raises both claws, lamps yellow, '!' (SC.T_CLAW), then snaps them forward along the sand: JUMP them.
//          Afterwards they lie out for a moment.
//   STING  its tail rises, a ring lies where the hero stands and dots show the way (SC.T_STING); the sting flies along
//          the dots and splashes in the ring: RUN out of it. In its last third it stings twice.
//   DIG    it digs into the sand (no shot reaches it), a mound runs at the hero, stops, a big ring shows (SC.T_BURST),
//          and it bursts up out of the ring: move away. Then it is dizzy (SC.T_DAZE): every hit counts double.
//   Its body is solid (jump over it) and armoured: shots clank but count. A heart falls at two thirds and at a third.
// KING COIL (hp KC.HP), the giant robot ammonite at the end of the sea ride, in the storm. Its shell sits half in the
// water at the right of the screen; shots spark off it. It takes its turns in order (eye, slam, eye, ink):
//   SLAM   a ring on the water where the hero is; an arm rises high over it (KC.T_SLAM), then slams down: swim out of
//          the ring or DIVE. In its last third it slams twice.
//   INK    its head glows yellow (KC.T_INK), it squirts two slow ink blobs (EB_TYPES.ink11): shoot them, dive.
//   EYE    it rises, its head out of the water, and opens its eye (a target glows round it) for KC.T_OPEN frames:
//          SHOOT THE EYE. Only the eye takes damage.
//   Its arms keep Paddles KC.WALL px from its middle. A heart falls at two thirds and at a third. Both glint, they do not flash (paintGlint).
// =====================================================================================================================
{
const Math = globalThis.Math;
const S = M11.spr, put = M11.put;
const { SEA_Y } = L11;
const go = (e, s) => { e.state = s; e.st = 0; };
const heroUp = () => { const p = G.p; return !!p && !p.dead && !p.hidden && G.winT <= 0 && !G.intro; };
const SFX = {
  roar() { Snd.tone('sawtooth', 160, 70, 0.5, 0.08); Snd.noise(0.4, 0.06, 600); },
  tell(k) { Snd.tone('square', 600 + k * 240, 600 + k * 240, 0.06, 0.04); },
  snap() { Snd.tone('square', 1000, 260, 0.1, 0.06); Snd.noise(0.08, 0.08, 2400); },
  thud() { Snd.noise(0.4, 0.14, 400); Snd.tone('sine', 110, 50, 0.3, 0.16); },
  dig() { Snd.noise(0.25, 0.06, 500); }
};
// hearts at two thirds and at one third of its health (next to the hero, on the screen)
function hearts(e) {
  const k = e.hp > e.max * 2 / 3 ? 0 : e.hp > e.max / 3 ? 1 : 2, p = G.p, cam = G.cam.x;
  if (e.hearts < k) { e.hearts = k; dropItem('heart', clamp(p.x, cam + 40, cam + W - 40), 120, 0); G.texts.push({ x: p.x, y: 110, s: 'A HEART!', t: 70, c: '#ff8a9a' }); }
  return k;
}
// a mini-boss comes apart: booms for a while, then it is gone (no bossDefeated: the mission goes on)
function fallApart(e, cols, n = 110) {
  if (e.st % 7 === 0) { boom(e.x + rand(-50, 50), e.y - rand(10, 60), 0.6); sparks(e.x + rand(-40, 40), e.y - 30, 4, '#ffb060'); }
  if (e.st % 20 === 0) { G.shake = Math.max(G.shake, 3); debris(e.x + rand(-30, 30), e.y - 30, 4, cols[e.st / 20 % 2 | 0]); }
  if (e.st >= n) { boom(e.x, e.y - 30, 1.3); debris(e.x, e.y - 30, 10, cols[0]); debris(e.x, e.y - 30, 6, cols[1]); e.dead = true; }
}

// =====================================================================================================================
// SCORPIO. Local coordinates of the sprite (facing left, origin between its feet): the front of its head at x -52,
// the snapped claws reach x -138, the raised tail's sting at (70, -80). World x of a local x: e.x - e.facing * lx.
// =====================================================================================================================
const SC = { HP: 56, T_CLAW: [44, 40, 34], T_SNAP: 14, T_CLAW_REST: 40, T_STING: [54, 50, 44], T_FLY: 28, T_DIG: 30, T_UNDER: 90, T_BURST: 46, T_UP: 16, T_DAZE: 100, KEEP: 110, BURST_R: 36, STING_R: 22, WALK: [0.8, 0.9, 1.1], GAP: [70, 56, 44] };
L11.SC = SC;
const lx = (e, x) => e.x - e.facing * x;
const ORDER = ['claw', 'sting', 'claw', 'dig'];
const scorpBox = e => { const a = lx(e, -52), b = lx(e, 42); return { x: Math.min(a, b), y: e.y - 48, w: Math.abs(b - a), h: 48 }; };
const clawBox = e => { const a = lx(e, -138), b = lx(e, -56); return { x: Math.min(a, b), y: e.y - 28, w: Math.abs(b - a), h: 28 }; };
EB_TYPES.sting11 = {
  r: 5,
  update(b) { L11.ring(b.tx, groundAt(b.tx) + 2, SC.STING_R, true); },
  draw(b) {
    const a = Math.atan2(b.vy, b.vx);
    ctx.save(); ctx.translate(Math.round(b.x), Math.round(b.y)); ctx.rotate(a);
    ctx.fillStyle = OUT; ctx.fillRect(-7, -3, 12, 6); ctx.fillStyle = '#ffe066'; ctx.fillRect(-6, -2, 10, 4); ctx.fillStyle = '#ffffff'; ctx.fillRect(1, -1, 3, 2);
    ctx.restore();
    if (G.t % 2 === 0) G.parts.push({ type: 'spark', x: b.x, y: b.y, vx: 0, vy: 0, g: 0, life: 10, max: 10, size: 1, c: '#b8f060' });
  },
  onGround(b) {
    const gy = groundAt(b.x), p = G.p;
    for (let i = 0; i < 14; i++) G.parts.push({ type: 'spark', x: b.x + rand(-8, 8), y: gy - 2, vx: rand(-2, 2), vy: -rand(1, 3.5), g: 0.15, life: 24, max: 24, size: i % 3 ? 1 : 2, c: i % 2 ? '#b8f060' : '#76b03a' });
    Snd.noise(0.2, 0.08, 1500); G.shake = Math.max(G.shake, 2);
    if (heroUp() && Math.abs(p.x - b.x) < SC.STING_R && p.y > gy - 40) hurtPlayer();
  }
};
function stingAt(e, tx) {
  const x0 = lx(e, 70), y0 = e.y - 80, gy = groundAt(tx), T = SC.T_FLY, g = 0.3;
  G.eb.push({ k: 'sting11', x: x0, y: y0, vx: (tx - x0) / T, vy: (gy - y0 - 0.5 * g * T * T) / T, g, life: 120, tx });
  Snd.tone('sawtooth', 900, 400, 0.15, 0.05);
}
ENEMY_TYPES.scorpio = {
  hp: SC.HP, boss: true, bossName: 'SCORPIO', armored: true, edge: 140, activateMargin: 160,
  contact: e => e.state === 'walk' || e.state === 'clawTell' || e.state === 'clawRest' || e.state === 'stingTell' || e.state === 'sting' || e.state === 'daze' ? 'block' : 'none',
  make(e) {
    e.max = SC.HP; e.hearts = 0; e.facing = -1; e.y = groundAt(e.x); e.n = 0; e.wait = 50; e.sink = 0; e.claw = 0; e.tail = 0;
    go(e, 'intro'); e.inv = true;
  },
  shield(e, d) {
    if (e.state === 'daze') return d * 2;
    if (e.state === 'dig' || e.state === 'under' || e.state === 'burstTell') return 0;
    return d;
  },
  update(e) {
    e.st++;
    const p = G.p, cam = G.cam.x;
    if (e.state === 'dying') { fallApart(e, ['#8a2430', '#3c465c']); return; }
    const k = hearts(e);
    e.inv = e.state === 'intro' || e.state === 'dig' || e.state === 'under' || e.state === 'burstTell';
    if (e.state !== 'under' && e.state !== 'burstTell' && e.state !== 'dig') e.y = groundAt(e.x);
    if (e.state === 'intro') {
      e.x = Math.max(cam + 330, e.x - 1.2);
      if (e.st === 1 && L11.fact) L11.fact('scorp');
      if (e.st === 30) { SFX.roar(); G.shake = Math.max(G.shake, 4); }
      if (e.st === 60 && L11.tip) L11.tip('scorp', 'JUMP THE CLAWS! RUN FROM THE RING!', 200);
      if (e.st >= 140) go(e, 'walk');
    } else if (e.state === 'walk') {
      // keep the claws about SC.KEEP px from the hero, turned to him
      if (Math.abs(p.x - e.x) > 30) e.facing = p.x < e.x ? -1 : 1;
      const want = clamp(p.x - e.facing * (SC.KEEP + 52), cam + 70, cam + W - 70);
      const v = clamp(want - e.x, -SC.WALK[k], SC.WALK[k]);
      e.x += v; e.moving = Math.abs(v) > 0.2;
      if (e.st >= SC.GAP[k] && heroUp()) {
        const a = ORDER[e.n++ % ORDER.length];
        if (a === 'claw') { go(e, 'clawTell'); SFX.tell(0); }
        else if (a === 'sting') { go(e, 'stingTell'); e.tx = clamp(p.x, cam + 24, cam + W - 24); e.stings = k === 2 ? 2 : 1; SFX.tell(0); }
        else { go(e, 'dig'); SFX.dig(); }
      }
    } else if (e.state === 'clawTell') {
      e.claw = 1;
      if (e.st % 14 === 0) SFX.tell(e.st >= SC.T_CLAW[k] - 14 ? 1 : 0);
      if (e.st >= SC.T_CLAW[k]) { go(e, 'snap'); e.claw = 2; SFX.snap(); }
    } else if (e.state === 'snap') {
      e.x = clamp(e.x - e.facing * -3, cam + 60, cam + W - 60);       // it lunges forward
      if (e.st % 3 === 0) dust(lx(e, -120), e.y, 2, e.facing);
      if (heroUp() && overlap(pbox(p), clawBox(e))) hurtPlayer();
      if (e.st >= SC.T_SNAP) go(e, 'clawRest');
    } else if (e.state === 'clawRest') {
      if (e.st >= SC.T_CLAW_REST) { e.claw = 0; go(e, 'walk'); }
    } else if (e.state === 'stingTell') {
      e.tail = 1;
      if (e.st % 16 === 0) SFX.tell(e.st >= SC.T_STING[k] - 16 ? 1 : 0);
      if (e.st >= SC.T_STING[k]) { stingAt(e, e.tx); go(e, 'sting'); }
    } else if (e.state === 'sting') {
      if (e.st >= 30) {
        if (--e.stings > 0) { e.tx = clamp(p.x, cam + 24, cam + W - 24); go(e, 'stingTell'); e.st = Math.floor(SC.T_STING[k] / 3); }
        else { e.tail = 0; go(e, 'walk'); }
      }
    } else if (e.state === 'dig') {
      e.sink = Math.min(1, e.st / SC.T_DIG); e.y = groundAt(e.x);
      if (e.st % 4 === 0) dust(e.x + rand(-50, 50), e.y, 2);
      if (e.st % 10 === 0) SFX.dig();
      if (e.st >= SC.T_DIG) { go(e, 'under'); e.claw = 0; e.tail = 0; }
    } else if (e.state === 'under') {
      // a mound runs at the hero
      e.x = clamp(e.x + clamp(p.x - e.x, -1.8, 1.8), cam + 60, cam + W - 60); e.y = groundAt(e.x);
      if (e.st % 6 === 0) dust(e.x + rand(-20, 20), e.y, 1);
      if (e.st >= SC.T_UNDER || Math.abs(p.x - e.x) < 6 && e.st > 20) { go(e, 'burstTell'); SFX.tell(0); }
    } else if (e.state === 'burstTell') {
      e.y = groundAt(e.x);
      if (e.st % 12 === 0) { SFX.tell(e.st >= SC.T_BURST - 14 ? 1 : 0); dust(e.x + rand(-30, 30), e.y, 2); }
      if (e.st >= SC.T_BURST) { go(e, 'burst'); e.facing = p.x < e.x ? -1 : 1; SFX.thud(); G.shake = Math.max(G.shake, 6); dust(e.x, e.y, 14); debris(e.x, e.y - 6, 8, '#d8b878'); }
    } else if (e.state === 'burst') {
      e.sink = Math.max(0, 1 - e.st / SC.T_UP);
      if (e.st >= 2 && e.st <= 10 && heroUp() && Math.abs(p.x - e.x) < SC.BURST_R && p.y > e.y - 56) hurtPlayer();
      if (e.st >= SC.T_UP) { e.sink = 0; go(e, 'daze'); if (L11.tip) L11.tip('scdaze', 'IT IS DIZZY: SHOOT IT NOW!', 120); }
    } else if (e.state === 'daze') {
      if (e.st >= SC.T_DAZE) go(e, 'walk');
    }
  },
  draw(e) {
    const s = e.state, gy = groundAt(e.x), legs = s === 'walk' && e.moving ? Math.floor(e.t / 8) % 2 : 0;
    if (s === 'under' || s === 'burstTell') {
      put(S.sandMound(s === 'burstTell' ? 2 : Math.floor(e.t / 10) % 2), e.x, gy + 2, 1);
      if (s === 'burstTell') { L11.ring(e.x, gy + 2, SC.BURST_R, e.st > SC.T_BURST - 16); M8.bang(e.x, gy - 40, e.st); }
      return;
    }
    const sink = e.sink * 64;
    paintGlint(e, () => {
      ctx.save();
      if (sink > 0) { ctx.beginPath(); ctx.rect(e.x - 200, 0, 400, gy + 2); ctx.clip(); }
      put(S.scorpio(e.claw, e.tail, legs), e.x, e.y + 2 + sink, e.facing);
      ctx.restore();
    });
    if (sink > 0) put(S.sandMound(1), e.x, gy + 2, 1);
    if (s === 'clawTell') M8.bang(lx(e, -60), e.y - 80, e.st);
    if (s === 'stingTell') {
      M8.bang(lx(e, 70), e.y - 110, e.st);
      // the dots of the sting's way, and its ring
      const x0 = lx(e, 70), y0 = e.y - 80, g = 0.3, T = SC.T_FLY, ty = groundAt(e.tx), vx = (e.tx - x0) / T, vy = (ty - y0 - 0.5 * g * T * T) / T, on = Math.floor(G.t / 5) % 2 === 0;
      for (let i = 2; i < T; i += 3) { const px = x0 + vx * i, py = y0 + vy * i + 0.5 * g * i * i; ctx.fillStyle = OUT; ctx.fillRect(Math.round(px) - 1, Math.round(py) - 1, 4, 4); ctx.fillStyle = on ? '#ffe066' : '#ff3b30'; ctx.fillRect(Math.round(px), Math.round(py), 2, 2); }
      L11.ring(e.tx, ty + 2, SC.STING_R, e.st > SC.T_STING[0] - 18);
    }
    if (s === 'daze') for (let i = 0; i < 3; i++) { const a = e.t / 9 + i * 2.1, x = Math.round(lx(e, -30) + Math.cos(a) * 14), y = Math.round(e.y - 62 + Math.sin(a) * 4); R(x - 1, y, 3, 1, '#ffe066'); R(x, y - 1, 1, 3, '#ffe066'); }
  },
  box: e => e.state === 'under' || e.state === 'burstTell' || e.state === 'dig' && e.st > SC.T_DIG / 2 ? L11.FAR : scorpBox(e),
  onKill(e, cx, cy, b) {
    go(e, 'dying'); e.inv = true; e.claw = 0; e.tail = 0; e.sink = 0;
    G.eb = G.eb.filter(x => x.k !== 'sting11');
    addScore(3000, cx, b.y - 10);
    boom(cx, cy, 1.2); SFX.roar(); say('Scorpio is down!');
    G.texts.push({ x: cx, y: b.y - 20, s: 'SCORPIO STOPPED!', t: 130, c: '#ffe066' });
    return 'dying';
  }
};

// =====================================================================================================================
// KING COIL: its shell's middle at (e.x, e.y); the robot head in the shell's mouth at local (-50, 32), its eye at
// (-60, 34) (it always faces the hero, on the left). Down (KC.DOWN) the head is under water; up (KC.UP) it is out.
// =====================================================================================================================
const KC = { HP: 40, WALL: 100, DOWN: 202, UP: 174, T_SLAM: [56, 50, 44], T_DROP: 8, T_LIE: 34, T_BACK: 20, T_INK: [40, 36, 30], T_RISE: 22, T_OPEN: [160, 150, 140], GAP: [60, 50, 40], SLAM_R: 26, TOP: 92 };
L11.KC = KC;
const KORDER = ['eye', 'slam', 'eye', 'ink'];
const riderDiving = () => { const r = L11.riding && L11.riding(); return !!r && r.dive > 0; };
const armBase = (e, i = 0) => [e.x - 62 + i * 5, e.y + 12];
const eyeBox = e => ({ x: e.x - 100, y: e.y - 12, w: 72, h: 70 });        // its head out of the water, eye and helmet
// an arm from its base to its tip, bending through a point between them pulled up by lift
function drawArm(x0, y0, x1, y1, lift, n = 22) {
  const cx = (x0 + x1) / 2, cy = Math.min(y0, y1) - lift;
  for (let i = n - 1; i >= 0; i--) {
    const u = i / (n - 1), a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u;
    put(S.coilArm(Math.min(9, Math.floor(u * 10))), a * x0 + b * cx + c * x1, a * y0 + b * cy + c * y1, 1);
  }
}
ENEMY_TYPES.kingcoil = {
  hp: KC.HP, boss: true, bossName: 'KING COIL', armored: true, edge: 120, activateMargin: 160, contact: 'none',
  make(e) {
    e.max = KC.HP; e.hearts = 0; e.facing = -1; e.n = 0; e.y = 300; e.eye = 0; e.slams = 0;
    go(e, 'intro'); e.inv = true;
  },
  shield(e, d) { return e.state === 'open' ? d : 0; },
  update(e) {
    e.st++;
    const p = G.p, cam = G.cam.x;
    if (e.state === 'dying') { e.y += 0.5; if (e.st % 9 === 0) L11.splash(e.x + rand(-60, 60), SEA_Y, 8); fallApart(e, ['#d8a070', '#3c465c'], 120); return; }
    const k = hearts(e);
    e.inv = e.state !== 'open';
    const home = cam + 392;
    if (e.state === 'intro') {
      e.x = home; e.y = Math.max(KC.DOWN, 300 - e.st * 1.2);
      if (e.st === 1 && L11.fact) L11.fact('ammo2');
      if (e.st % 6 === 0) L11.splash(e.x + rand(-70, 70), SEA_Y, 6);
      if (e.st === 40) { SFX.roar(); G.shake = Math.max(G.shake, 5); }
      if (e.st === 70 && L11.tip) L11.tip('coil', 'DIVE FROM THE ARM! SHOOT ITS EYE!', 200);
      if (e.st >= 150) go(e, 'idle');
      return;
    }
    e.x = home + Math.sin(e.t / 40) * 4;
    // its waving arms keep the rider KC.WALL px from its middle (she cannot swim under the shell)
    if (p && !p.dead && p.ride && p.x > e.x - KC.WALL) { p.x = e.x - KC.WALL; if (p.ride.v > 0) p.ride.v = 0; }
    if (e.state === 'idle') {
      e.y += (KC.DOWN + Math.sin(e.t / 30) * 3 - e.y) * 0.1;
      if (e.st >= KC.GAP[k] && heroUp()) {
        const a = KORDER[e.n++ % KORDER.length];
        if (a === 'slam') { e.slams = k === 2 ? 2 : 1; slamTell(e); }
        else if (a === 'ink') { go(e, 'inkTell'); SFX.tell(0); }
        else { go(e, 'rise'); Snd.tone('sine', 120, 260, 0.3, 0.08); }
      }
    } else if (e.state === 'slamTell') {
      e.y += (KC.DOWN - e.y) * 0.1;
      if (e.st % 14 === 0) SFX.tell(e.st >= KC.T_SLAM[k] - 14 ? 1 : 0);
      if (e.st >= KC.T_SLAM[k]) go(e, 'slam');
    } else if (e.state === 'slam') {
      if (e.st === KC.T_DROP) {
        L11.splash(e.tx, SEA_Y, 26); SFX.thud(); G.shake = Math.max(G.shake, 5);
        if (heroUp() && !riderDiving() && Math.abs(p.x - e.tx) < KC.SLAM_R) hurtPlayer();
      }
      if (e.st >= KC.T_DROP + KC.T_LIE) go(e, 'armBack');
    } else if (e.state === 'armBack') {
      if (e.st >= KC.T_BACK) { if (--e.slams > 0) slamTell(e, 16); else go(e, 'idle'); }
    } else if (e.state === 'inkTell') {
      e.eye = 1;
      if (e.st % 12 === 0) SFX.tell(e.st >= KC.T_INK[k] - 12 ? 1 : 0);
      if (e.st >= KC.T_INK[k]) {
        const x0 = e.x - 78, y0 = SEA_Y - 8;
        for (const [i, d] of [[0, 0], [1, -50]]) {
          const tx = clamp(p.x + d, cam + 10, e.x - 100), T = 64 + i * 8, vy = -3.2, g = 2 * (p.y - 14 - y0 - vy * T) / (T * T);
          G.eb.push({ k: 'ink11', x: x0, y: y0, vx: (tx - x0) / T, vy, g: Math.max(0.03, g), life: 300 });
        }
        Snd.noise(0.25, 0.1, 700); Snd.tone('sine', 260, 120, 0.2, 0.06);
        e.eye = 0; go(e, 'inkRest');
      }
    } else if (e.state === 'inkRest') {
      if (e.st >= 40) go(e, 'idle');
    } else if (e.state === 'rise') {
      e.y = KC.DOWN + (KC.UP - KC.DOWN) * Math.min(1, e.st / KC.T_RISE);
      if (e.st === 4) L11.splash(e.x - 60, SEA_Y, 18);
      if (e.st >= KC.T_RISE) { go(e, 'open'); if (L11.tip) L11.tip('coileye', 'ITS EYE IS OPEN: SHOOT IT!', 120); }
    } else if (e.state === 'open') {
      e.y = KC.UP + Math.sin(e.st / 12) * 1.5;
      if (e.st >= KC.T_OPEN[k]) go(e, 'sink');
    } else if (e.state === 'sink') {
      e.y = KC.UP + (KC.DOWN - KC.UP) * Math.min(1, e.st / KC.T_RISE);
      if (e.st >= KC.T_RISE) go(e, 'idle');
    }
  },
  draw(e) {
    const s = e.state, X = Math.round(e.x), Y = Math.round(e.y), warn = s === 'slamTell' || s === 'inkTell';
    const shell = () => {
      const spr = S.coilShell(Math.floor(e.t / 10) % 4, warn ? 1 : 0);
      ctx.save(); ctx.beginPath(); ctx.rect(X - 100, 0, 200, SEA_Y + 2); ctx.clip(); put(spr, X, Y, -1); ctx.restore();
      ctx.save(); ctx.globalAlpha *= 0.35; ctx.beginPath(); ctx.rect(X - 100, SEA_Y + 2, 200, 60); ctx.clip(); put(spr, X, Y, -1); ctx.restore();
    };
    // the waving arms (behind the slam arm)
    const arms = () => {
      for (let a = 3; a >= 1; a--) {
        const [bx, by] = armBase(e, a), tx = bx - 50 - a * 22 + Math.sin(e.t / 20 + a) * 8;
        drawArm(bx, by, tx, SEA_Y - 4 + Math.sin(e.t / 12 + a) * 4, 14 + a * 4, 16);
      }
      const [bx, by] = armBase(e, 0);
      if (s === 'slamTell') { const u = Math.min(1, e.st / 20); drawArm(bx, by, bx + (e.tx - bx) * u, by + (KC.TOP - by) * u, 50 * u); }
      else if (s === 'slam') { const u = Math.min(1, e.st / KC.T_DROP); drawArm(bx, by, e.tx, KC.TOP + (SEA_Y - 6 - KC.TOP) * u, 50 - 30 * u); }
      else if (s === 'armBack') { const u = Math.min(1, e.st / KC.T_BACK); drawArm(bx, by, e.tx + (bx - 60 - e.tx) * u, SEA_Y - 6, 20); }
      else drawArm(bx, by, bx - 46, SEA_Y - 2 + Math.sin(e.t / 14) * 3, 18, 16);
    };
    // only the shell glints: a second white coat over the arms' overlapping pieces would whiten them several times over
    arms(); paintGlint(e, shell);
    if (s === 'slamTell' || s === 'slam') L11.ring(e.tx, SEA_Y + 2, KC.SLAM_R, s === 'slam' || e.st > KC.T_SLAM[0] - 18);
    if (warn) M8.bang(X - 40, Y - 84, e.st);
    if (s === 'open') {
      // the target round its open eye
      const ex = X - 60, ey = Y + 34, r = 14 + Math.round(Math.sin(G.t / 5) * 2);
      M8.glow(ex, ey, r + 6, '#ffb060', 0.4);
      for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2 + G.t / 30; ctx.fillStyle = i % 2 ? '#ffffff' : '#ffb060'; ctx.fillRect(Math.round(ex + Math.cos(a) * r), Math.round(ey + Math.sin(a) * r), 2, 2); }
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { ctx.fillStyle = '#ffffff'; ctx.fillRect(ex + dx * (r + 3) + (dx < 0 ? -4 : 0), ey + dy * (r + 3) + (dy < 0 ? -4 : 0), dx ? 5 : 2, dy ? 5 : 2); }
    }
    // foam round the shell where it meets the water
    ctx.fillStyle = 'rgba(232,250,248,0.85)';
    for (let i = 0; i < 12; i++) ctx.fillRect(Math.round(X - 72 + i * 12 + Math.sin(e.t / 9 + i) * 2), SEA_Y + (i % 3), 7, 1);
  },
  box: e => e.state === 'intro' || e.state === 'dying' ? L11.FAR : e.state === 'open' ? eyeBox(e) : { x: e.x - 74, y: e.y - 74, w: 148, h: SEA_Y - (e.y - 74) },
  onKill(e, cx, cy, b) {
    go(e, 'dying'); e.inv = true;
    G.eb = G.eb.filter(x => x.k !== 'ink11');
    addScore(3000, cx, b.y - 10);
    boom(cx, cy, 1.2); SFX.roar(); say('King Coil is down!');
    G.texts.push({ x: cx, y: 100, s: 'KING COIL STOPPED!', t: 130, c: '#ffe066' });
    return 'dying';
  }
};
function slamTell(e, st = 0) {
  const p = G.p, cam = G.cam.x;
  e.tx = clamp(p.x, cam + 24, e.x - 90);
  go(e, 'slamTell'); e.st = st; SFX.tell(0);
}
}
