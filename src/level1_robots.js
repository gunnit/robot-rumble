'use strict';
// =====================================================================================================================
// Mission 1 (ROBOT JUNGLE): four new robots (upgrade 2026-12, design proposals/next-steps/designs/upgrade-m1.json), a
// new one to learn in every area before the crab. Every attack starts through Mission 1's one-at-a-time gate.
//   DANGLER (jungle, hp 2, flying)  reels down a vine (the vine shakes and leaves fall first), hangs 70 px up and fires
//            one slow laser (red charge and '!'), reels up and drops again further on, three times. UP + X.
//   NESTGUN (camp, hp 6)  a dome turret behind sandbags: the tank's machine-gun tell (sight line, DUCK!), three bullets
//            28 px up. DOWN.
//   BASHER  (camp and bridge, hp 3)  a soldier with a riot shield: shots from the front clank off; every 2.5 s it plants
//            the shield, lowers it and aims ('!'), fires, lifts it again. Grenades (C) hurt it from any side.
//   BUZZWHEEL (bridge, hp 2)  a yellow arrow and '!' on the screen edge for 45 frames, then a spiked wheel rolls across;
//            JUMP!, or duck and shoot it: it bursts and breaks robots and barrels near it.
// =====================================================================================================================
{
const Math = globalThis.Math;
const { SOLDIER_AIM, GATE_SOLDIER, gateOpen, gate, MG_TELL, drawSoldier, heroHint, hintArrow } = L1K;
const heroes = () => missionPlayers().filter(p => !p.dead);
const lockOn = () => G.locks.some(l => l.active && !l.done);
const onScreen = (x, m = 0) => x > G.cam.x + m && x < G.cam.x + W - m;
const NOBOX = { x: 0, y: -400, w: 0, h: 0 };
const said = {};
function tip(id, s, p = G.p) { if (said[id] || !p || p.dead) return; said[id] = true; G.texts.push({ x: p.x + 16, y: p.y - 60, s, t: 220, c: '#ffe066' }); }
L1R_load = () => { for (const k in said) delete said[k]; };
function laserAt(mx, my, p) {
  const a = Math.atan2(p.y - (p.crouch ? 12 : 18) - my, p.x - mx);
  G.eb.push({ k: 'laser', x: mx, y: my, vx: Math.cos(a) * 2.1, vy: Math.sin(a) * 2.1, r: 3, life: 280 });
  Snd.laser();
}
function chargeDot(x, y, st) {
  const k = clamp(1 - st / SOLDIER_AIM, 0, 1), on = st % (st < 16 ? 4 : 8) < (st < 16 ? 2 : 4), r = 2 + Math.round(k * 3);
  ctx.fillStyle = 'rgba(255,70,50,' + (on ? 0.55 : 0.3) + ')'; circ(x, y, r + 2);
  ctx.fillStyle = on ? '#ffffff' : '#ff8a80'; circ(x, y, r);
  if (st % 10 < 7) text('!', Math.round(x) + 1, Math.round(y) - 20, st < 16 ? '#ffe066' : '#ff3b30', 1, 'center');
}

// ---------------------------------------------------------------------------------------------------------------------
// DANGLER
// ---------------------------------------------------------------------------------------------------------------------
const DG = { HANG: 70, T_SHAKE: 40, T_DROP: 30, DROPS: 3, STEP: 70 };
ENEMY_TYPES.dangler = {
  hp: 2, flying: true, contact: 'hurt', activateMargin: 10,
  make(e, s) { Object.assign(e, { state: 'canopy', st: 0, cd: 30, drops: 0, y: -30, hx: e.x, wait: s.wait || 0, sway: 0 }); },
  box: e => e.state === 'canopy' || e.state === 'shake' ? NOBOX : { x: e.x - 7, y: e.y - 9, w: 14, h: 18 },
  update(e) {
    const p = nearestPlayer(e.x), gy = groundAt(e.hx), hy = gy - DG.HANG;
    if (e.state !== 'aim') e.st++;
    e.sway = Math.sin(e.t * 0.06) * 2;
    if (e.state === 'canopy') {
      // up in the canopy it is out of the play (and out of the bot's sight); after its last drop it is gone
      e.y = -30; e.inv = true; e.x = e.hx + 5000;
      if (e.drops >= DG.DROPS) { e.dead = true; return; }
      if (lockOn() || (e.wait && !G.locks.some(l => l.at === e.wait && l.done))) return;
      if (--e.cd <= 0 && onScreen(e.hx, 40) && Math.abs(p.x - e.hx) < 220 && !p.dead) { e.state = 'shake'; e.st = 0; }
    } else if (e.state === 'shake') {
      if (e.st % 8 === 0) G.parts.push({ type: 'spark', x: e.hx + rand(-6, 6), y: rand(10, 40), vx: rand(-0.3, 0.3), vy: 0.7, g: 0.02, life: 70, max: 70, size: 2, c: e.st % 16 ? '#6fae3a' : '#4a6b2a' });
      if (e.st >= DG.T_SHAKE) { e.state = 'drop'; e.st = 0; e.inv = false; tip('dangler', 'UP + X: SHOOT UP!', p); }
    } else if (e.state === 'drop') {
      e.y = -30 + (hy + 30) * Math.min(1, e.st / DG.T_DROP);
      if (e.st >= DG.T_DROP) { e.state = 'hang'; e.st = 0; }
    } else if (e.state === 'hang') {
      e.y = hy; e.facing = p.x < e.x ? -1 : 1;
      if (e.st >= 30 && gateOpen() && !p.dead) { e.state = 'aim'; e.st = SOLDIER_AIM; gate(GATE_SOLDIER); Snd.tone('square', 620, 930, 0.09, 0.035); }
      if (e.st > 240) { e.state = 'up'; e.st = 0; }
    } else if (e.state === 'aim') {
      e.y = hy; e.facing = p.x < e.x ? -1 : 1;
      if (--e.st <= 0) { laserAt(e.x + e.facing * 6, e.y + 8, p); e.state = 'after'; e.st = 0; }
    } else if (e.state === 'after') {
      e.y = hy; if (e.st >= 40) { e.state = 'up'; e.st = 0; }
    } else if (e.state === 'up') {
      e.y -= 3;
      if (e.y <= -30) {
        e.drops++; e.state = 'canopy'; e.st = 0; e.cd = 90;
        e.hx = clamp(e.hx + Math.sign(p.x - e.hx || 1) * DG.STEP, G.cam.x + 50, G.cam.x + W - 50); e.x = e.hx;
      }
    }
    if (e.state === 'canopy') return;
    if (e.state !== 'aim' && e.state !== 'hang') e.x = e.hx;
    else e.x = e.hx + e.sway;
  },
  draw(e) {
    if (e.state === 'canopy') return;
    const x = Math.round(e.x), y = Math.round(e.y);
    // the vine, from the top of the screen
    const vy = e.state === 'shake' ? 50 : y - 9;
    for (let yy = 0; yy < vy; yy += 2) R(x + (e.state === 'shake' ? (G.t >> 1) % 2 : 0), yy, 1, 2, '#4a6b2a');
    for (let yy = 8; yy < vy; yy += 14) R(x + 1, yy, 3, 2, '#6fae3a');
    if (e.state === 'shake') return;
    ctx.save(); ctx.translate(x, y);
    FLASH = e.hitT > 0;
    // grippers on the vine
    R(-3, -11, 2, 3, METD); R(1, -11, 2, 3, METD);
    RO(-7, -8, 14, 14, MET); R(-7, -8, 14, 3, METL); R(-7, 3, 14, 3, METD); R(-6, -6, 1, 9, METL);
    RO(-3, -3, 6, 5, '#22303c'); R(-1 + (e.facing > 0 ? 1 : -1), -2, 2, 3, '#d62a20'); R(-1 + (e.facing > 0 ? 1 : -1), -2, 1, 1, '#ffb3a8');
    RO(-2, 6, 4, 3, METDD); R(e.facing > 0 ? 2 : -5, 7, 3, 1, '#2c3440');
    FLASH = false; ctx.restore();
    if (e.state === 'aim') chargeDot(x + e.facing * 6, y + 8, e.st);
  },
  onKill(e, cx, cy, b) { boom(cx, cy, 0.6); debris(cx, cy, 6, MET); addScore(150, cx, b.y); L1K.rescueHeart(cx, cy); }
};

// ---------------------------------------------------------------------------------------------------------------------
// NESTGUN
// ---------------------------------------------------------------------------------------------------------------------
ENEMY_TYPES.nestgun = {
  hp: 6, armored: true, contact: 'none', activateMargin: 0,
  make(e) { Object.assign(e, { cd: 60, mgT: 0, burst: 0, burstT: 0, look: 0 }); },
  box: e => ({ x: e.x - 10, y: e.y - 30, w: 20, h: 16 }),
  update(e) {
    const p = nearestPlayer(e.x);
    e.facing = p.x < e.x ? -1 : 1;
    e.look += (clamp((p.x - e.x) / 40, -2, 2) - e.look) * 0.2;
    if (e.burst > 0 && --e.burstT <= 0) {
      G.eb.push({ k: 'mg', x: e.x + e.facing * 12, y: e.y - 28, vx: e.facing * 3, vy: 0, r: 2, life: 200 });
      e.burst--; e.burstT = 9; Snd.shoot();
    }
    if (e.mgT > 0 && --e.mgT === 0) { e.burst = 3; e.burstT = 1; }
    if (lockOn() || e.mgT > 0 || e.burst > 0) return;
    if (--e.cd <= 0 && !p.dead && onScreen(e.x, 30) && Math.abs(p.x - e.x) < 200 && gateOpen()) {
      e.mgT = MG_TELL; gate(MG_TELL + 60); e.cd = 150;
      Snd.noise(0.04, 0.12, 2400); Snd.noise(0.04, 0.12, 2400, 0.12); Snd.noise(0.04, 0.12, 2400, 0.24);
      tip('nest', 'DOWN: DUCK!', p);
    }
  },
  draw(e) {
    const x = Math.round(e.x), y = Math.round(e.y), KH = '#8c7e3e';
    paintGlintPieces(e, () => {
      RO(x - 7, y - 16, 14, 4, '#5d6d7e');
      RO(x - 10, y - 28, 20, 12, KH); R(x - 9, y - 28, 18, 3, '#b3a55c'); R(x - 10, y - 19, 20, 3, '#5e5427');
      RO(x - 3 + Math.round(e.look), y - 26, 7, 6, '#22303c'); R(x - 1 + Math.round(e.look), y - 24, 3, 3, '#d62a20');
      RO(x + (e.facing > 0 ? 9 : -19), y - 29, 10, 2, '#333333'); RO(x + (e.facing > 0 ? 9 : -19), y - 26, 10, 2, '#333333');
    });
    // its sandbags in front
    for (let i = 0; i < 3; i++) { RO(x - 14 + i * 10, y - 8, 9, 8, '#a8935c'); R(x - 13 + i * 10, y - 8, 7, 2, '#c9b47a'); }
    RO(x - 9, y - 15, 9, 7, '#a8935c'); RO(x + 1, y - 15, 9, 7, '#a8935c');
    const mg = e.mgT > 0 || e.burst > 0;
    if (mg) {
      const on = G.t % 20 < 10, mx = x + e.facing * 20, end = e.facing > 0 ? G.cam.x + W : G.cam.x;
      R(mx - 2, y - 30, 4, 4, on ? '#ffffff' : '#ff3b30');
      for (let i = 4 + (G.t >> 1) % 8; i < Math.abs(end - mx); i += 8) { const xx = mx + e.facing * i; R(xx - 1, y - 30, 6, 4, 'rgba(30,10,10,0.5)'); R(xx, y - 29, 4, 2, on ? '#ff3b30' : '#ffe066'); }
    }
    for (const p of heroes()) if (mg || G.eb.some(b => b.k === 'mg' && (p.x - b.x) * b.vx > 0)) heroHint(p, 'DUCK!', false, '#ffe066', e.y - 28);
  },
  onKill(e, cx, cy, b) { boom(cx, cy, 0.9); debris(cx, cy, 8, '#8c7e3e'); addScore(300, cx, b.y); }
};

// ---------------------------------------------------------------------------------------------------------------------
// BASHER
// ---------------------------------------------------------------------------------------------------------------------
const BS = { V: 0.5, STOP: 50, EVERY: 150, PLANT: 12 };
ENEMY_TYPES.basher = {
  hp: 3, melee: true, contact: 'block',
  make(e, s) { Object.assign(e, { state: 'walk', st: 0, cd: 90, sleep: s.sleep || 0, clankT: 0, moving: false }); },
  box: e => ({ x: e.x - 7, y: e.y - 31, w: 14, h: 31 }),
  update(e) {
    const p = nearestPlayer(e.x), dx = p.x - e.x;
    e.moving = false;
    if (e.sleep) { e.inv = true; if (G.locks.some(l => l.at === e.sleep && l.done)) { e.sleep = 0; e.inv = false; } else return; }
    if (e.clankT > 0) e.clankT--;
    // shots from the front clank off the shield while it is up
    if (e.state !== 'aim') for (const b of G.pb) {
      if (b.life <= 0 || Math.sign(b.vx) !== -e.facing) continue;
      const nx = b.x + b.vx, fx = e.x + e.facing * 9;
      if ((b.x - fx) * e.facing >= -2 && (nx - fx) * e.facing <= 4 && b.y > e.y - 30 && b.y < e.y) {
        b.life = 0; sparks(fx, b.y, 3, '#ffffff'); Snd.clank();
        if (!e.clankT) { e.clankT = 40; G.texts.push({ x: fx, y: e.y - 40, s: 'CLANK!', t: 30, c: '#c3cdd8' }); tip('basher', 'C: THROW A GRENADE!', p); }
      }
    }
    if (e.state === 'walk') {
      e.facing = dx < 0 ? -1 : 1;
      if (Math.abs(dx) > BS.STOP && onScreen(e.x, 10)) { e.x += Math.sign(dx) * BS.V; e.moving = true; }
      else if (!onScreen(e.x, 10)) { e.x += (e.x < G.cam.x + W / 2 ? 1 : -1) * BS.V; e.moving = true; }
      if (--e.cd <= 0 && onScreen(e.x, 16) && !p.dead && gateOpen()) { e.state = 'plant'; e.st = 0; Snd.noise(0.15, 0.1, 300); }
    } else if (e.state === 'plant') {
      if (++e.st >= BS.PLANT) { e.state = 'aim'; e.st = SOLDIER_AIM; gate(GATE_SOLDIER); Snd.tone('square', 620, 930, 0.09, 0.035); }
    } else if (e.state === 'aim') {
      e.facing = dx < 0 ? -1 : 1;
      if (--e.st <= 0) { laserAt(e.x + e.facing * 19, e.y - 16, p); e.state = 'lift'; e.st = 0; }
    } else if (e.state === 'lift') {
      if (++e.st >= BS.PLANT) { e.state = 'walk'; e.cd = BS.EVERY; }
    }
    const py = e.y; e.vy = Math.min(e.vy + 0.26, 6); e.y += e.vy; land(e, py);
  },
  draw(e) {
    drawSoldier(e);
    // the riot shield: up in front, or lowered while it aims
    const x = Math.round(e.x), y = Math.round(e.y), f = e.facing, down = e.state === 'aim' ? 1 : e.state === 'plant' || e.state === 'lift' ? 0.5 : 0;
    const sy = Math.round(y - 29 + down * 12), sx = x + f * 9 - (f > 0 ? 0 : 6);
    FLASH = e.hitT > 0;
    RO(sx, sy, 6, 24, '#5d6d7e'); R(sx + (f > 0 ? 5 : 0), sy, 1, 24, '#95a5a6');
    R(sx, sy + 15, 6, 2, '#f4d03f'); R(sx, sy + 17, 6, 1, '#2c3e50'); R(sx, sy + 19, 6, 2, '#f4d03f');
    R(sx + 1, sy + 5, 4, 2, '#22303c'); R(sx + 2, sy + 5, 2, 1, e.sleep ? '#5a1a1a' : EVIL);
    FLASH = false;
    if (e.sleep) text('Z', x + 6, y - 44 - (G.t >> 4) % 3, '#c3cdd8', 1, 'center');
  },
  onKill(e, cx, cy, b) { boom(cx, cy, 0.7); debris(cx, cy, 7, MET); debris(cx, cy, 4, '#5d6d7e'); addScore(200, cx, b.y); L1K.rescueHeart(cx, cy); }
};

// ---------------------------------------------------------------------------------------------------------------------
// BUZZWHEEL
// ---------------------------------------------------------------------------------------------------------------------
const BZ = { V: 2, T_WARN: 45 };
ENEMY_TYPES.buzzwheel = {
  hp: 2, contact: 'hurt', activateMargin: 200,
  make(e, s) { Object.assign(e, { state: 'wait', st: 0, side: s.side || 1, rot: 0, at: e.x }); },
  box: e => e.state === 'roll' ? { x: e.x - 7, y: e.y - 14, w: 14, h: 14 } : NOBOX,
  update(e) {
    e.st++;
    if (e.state === 'wait') {
      e.inv = true;
      if (G.cam.x + W / 2 >= e.at && !lockOn() && gateOpen()) {
        e.state = 'warn'; e.st = 0; gate(BZ.T_WARN + 50);
        Snd.tone('square', 980, 980, 0.06, 0.05); Snd.tone('square', 980, 980, 0.06, 0.05, 0.15);
      }
      e.x = e.at + 5000;   // parked out of the play until its roll-in (out of the bot's sight too)
    } else if (e.state === 'warn') {
      e.x = e.side > 0 ? G.cam.x + W + 10 : G.cam.x - 10;
      if (e.st >= BZ.T_WARN) { e.state = 'roll'; e.st = 0; e.inv = false; tip('buzz', 'Z: JUMP OVER IT!'); }
    } else {
      e.x -= e.side * BZ.V; e.rot += BZ.V / 7 * -e.side;
      if (e.st % 5 === 0) G.parts.push({ type: 'smoke', x: e.x + e.side * 6, y: e.y - 2, vx: e.side * 0.4, vy: -0.3, life: 18, max: 18, size: 3 });
      if (e.side > 0 ? e.x < G.cam.x - 20 : e.x > G.cam.x + W + 20) e.dead = true;
    }
    e.y = groundAt(e.x);
  },
  draw(e) {
    const gy = Math.round(groundAt(G.cam.x + (e.side > 0 ? W - 10 : 10)));
    if (e.state === 'warn') {
      const ex = Math.round(e.side > 0 ? G.cam.x + W - 14 : G.cam.x + 14), on = Math.floor(G.t / 10) % 2;
      for (const [o, c] of [[1, OUT], [0, '#ffe066']]) for (let j = 0; j < 5; j++) R(ex + (e.side > 0 ? -j : j) * 1 + o - (e.side > 0 ? 0 : 0), gy - 12 - j + o, 1, j * 2 + 1, c);
      text('!', ex - e.side * 4, gy - 34 - on, on ? '#ff3b30' : '#ffe066', 2, 'center');
      return;
    }
    if (e.state !== 'roll') return;
    const x = Math.round(e.x), y = Math.round(e.y) - 7;
    ctx.save(); ctx.translate(x, y); ctx.rotate(e.rot);
    FLASH = e.hitT > 0;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; R(Math.round(Math.cos(a) * 7) - 1, Math.round(Math.sin(a) * 7) - 1, 2, 2, '#d3dcde'); }
    ctx.fillStyle = OUT; circ(0, 0, 6); ctx.fillStyle = '#3d4a57'; circ(0, 0, 5);
    ctx.fillStyle = '#f4d03f'; ctx.fillRect(-5, -1, 10, 2);
    ctx.fillStyle = '#d62a20'; ctx.fillRect(-1, -1, 2, 2);
    FLASH = false; ctx.restore();
    for (const p of heroes()) {
      const left = (e.x - p.x) * e.side;
      if (left <= -6) continue;
      if (left / BZ.V <= 30) heroHint(p, 'JUMP!', true, '#ffe066');
      else if (Math.floor(G.t / 8) % 2) hintArrow(Math.round(p.x), Math.round(p.y) - (p.crouch ? 26 : 34) - 9, true, '#ffe066');
    }
  },
  onKill(e, cx, cy, b) { e.dead = true; e.hp = 0; addScore(150, cx, b.y); blast(e.x, e.y - 7, 30, 4, 'buzz'); G.texts.push({ x: cx, y: cy - 16, s: 'BANG!', t: 40, c: '#ffe066' }); }
};
}
var L1R_load;
