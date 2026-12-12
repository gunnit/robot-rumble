'use strict';
// =====================================================================================================================
// Mission 1 (ROBOT JUNGLE): the two mini-bosses (upgrade 2026-12, design proposals/next-steps/designs/upgrade-m1.json).
// Each stands behind an ordinary camera lock, so the engine says GO > when it is beaten; L1M.update (called by the
// level's update) gives the lock a WARNING, the mini-boss tune and a checkpoint at the arena.
//
// IRON RAM (the bridge tank, lock 3720, hp 56, armoured): SHELL (a ring on the landing spot for the whole flight), MACHINE
// GUN (a red sight line and DUCK!), and after its CRACK! at half health the RAM: the engine revs, chevrons slide along
// the deck and a steady yellow stop line lies where it will stop (60 frames, an arrow then JUMP!), then it drives at
// 4.5 px a frame and hurts only feet lower than 24 px (jump it), stopping with its front 90 px from the left edge. It
// stops with its glowing engine deck toward the hero: double damage for 2 s.
// CRATECOPTER (the camp, lock 2460, hp 45, flying): CRATE DROP (a ring and a dotted drop line, 60 frames), SOLDIER DROP
// (a soldier lowered on the rope: shoot it while it dangles), and after half health the SWOOP (a dashed line at head
// height and DUCK!; a crouching hero is under it).
// Both glint when hit, never turn white.
// =====================================================================================================================
const L1M = {};
{
const Math = globalThis.Math;
const { gateOpen, gate, MG_TELL, TANK_CD, drawTank, drawSoldier, heroHint, hintArrow, landRing, throwHeart, impact, RING_R, RING_Y } = L1K;
const RAM_AT = 3720, COPTER_AT = 2460;
const IR = { HP: 56, T_RAM: 60, RAM_V: 4.5, STOP: 90, OPEN: 120, FEET: 24 };
const go = (e, s) => { e.state = s; e.st = 0; };
const heroes = () => missionPlayers().filter(p => !p.dead);

// ---------------------------------------------------------------------------------------------------------------------
// The arenas: WARNING, the tune and the checkpoint (Mission 11's minis() pattern); robots left from before the lock leave
// ---------------------------------------------------------------------------------------------------------------------
const MINIS = [COPTER_AT, RAM_AT], on = {};
const LEAVE = { soldier: 'left', basher: 'left', drone: 'up', dangler: 'up' };   // who leaves when a mini-boss's WARNING sounds, and which way
L1M.load = () => { for (const k of MINIS) on[k] = false; };
L1M.fight = () => G.locks.some(l => MINIS.includes(l.at) && l.active && !l.done);
L1M.update = function () {
  const p = G.p;
  for (const at of MINIS) {
    const lk = G.locks.find(l => l.at === at);
    if (!lk) continue;
    if (lk.active && !lk.done) {
      G.checkpoint = at;
      if (!on[at]) {
        on[at] = true; G.warnT = 160; Music.play('reefboss'); Snd.noise(1.5, 0.3, 300);
        // the robots still about from before the lock go: soldiers run off to the left, drones rise away
        for (const e of G.enemies) if (!e.dead && e.active && e.x < at + W + 20 && !ENEMY_TYPES[e.type].boss && LEAVE[e.type]) e.leaving = LEAVE[e.type];
      }
    } else if (lk.done && on[at]) {
      on[at] = false;
      if (Music.track === TRACKS.reefboss) Music.play('main');
      if (p && p.x > at - 40 && G.checkpoint < at + 1) G.checkpoint = at + 1;
    }
  }
  for (const e of G.enemies) if (e.leaving && !e.dead) {
    e.inv = true;
    if (e.leaving === 'up') { e.y -= 2; if (e.y < -40) e.dead = true; }
    else { e.x -= 2.4; e.facing = -1; if (e.x < G.cam.x - 30) e.dead = true; }
  }
};

// ---------------------------------------------------------------------------------------------------------------------
// IRON RAM
// ---------------------------------------------------------------------------------------------------------------------
const T = ENEMY_TYPES.tank;
Object.assign(T, { hp: IR.HP, boss: true, bossName: 'IRON RAM', activateMargin: 80 });
T.contact = e => e.state === 'ramTell' || e.state === 'ram' ? 'none' : 'block';
T.shield = (e, d) => e.open > 0 ? d * 2 : d;
const baseMake = T.make;
T.make = function (e, s) { baseMake.call(this, e, s); Object.assign(e, { open: 0, ramAt: -1, rams: 0, stopX: 0 }); };
const baseKill = T.onKill;
T.onKill = function (e, cx, cy, b) { baseKill.call(this, e, cx, cy, b); G.eb = G.eb.filter(o => o.k !== 'mg'); };
const baseUpd = T.update;
T.update = function (e) {
  if (e.open > 0) e.open--;
  if (e.gift && e.ramAt < 0) e.ramAt = G.t + 60;   // the first RAM 60 frames after the CRACK!
  if (e.state === 'ramTell') return ramTell(e);
  if (e.state === 'ram') return ram(e);
  if (e.state === 'fight' && e.gift && !e.mgT && !e.burst && !G.eb.some(b => b.k === 'l1shell') && gateOpen()
      && (G.t >= e.ramAt && e.rams === 0 || e.rams > 0 && e.cd <= 1 && e.atk % 3 === 2)) {
    e.atk++; e.rams++; go(e, 'ramTell'); e.facing = -1; e.stopX = G.cam.x + IR.STOP + 46; gate(IR.T_RAM + 80);
    Snd.noise(0.5, 0.1, 300); return;
  }
  const cd = e.cd;
  if (e.open > 0) { e.y = groundAt(e.x); e.cd = Math.max(e.cd, 2); if (e.open === 1) e.tx = G.cam.x + W / 2 + 40; return; }
  baseUpd(e);
  // the machine gun keeps the gate shut until its burst has passed
  if (e.mgT === MG_TELL) gate(MG_TELL + 80);
  if (cd > 0 && e.cd === TANK_CD && e.state === 'fight') e.tx = clamp(e.tx, G.cam.x + 200, G.cam.x + W - 50);
};
function ramTell(e) {
  e.st++; e.y = groundAt(e.x);
  if (e.st % 6 === 0) { G.parts.push({ type: 'smoke', x: e.x + 36, y: e.y - 30, vx: rand(0.3, 0.9), vy: rand(-1, -0.4), life: 30, max: 30, size: 4, c: '#222222' }); Snd.noise(0.06, 0.08, 200 + e.st * 6); }
  e.tread += 0.6;
  if (e.st >= IR.T_RAM) { go(e, 'ram'); Snd.cannon(); G.shake = Math.max(G.shake, 4); }
}
function ram(e) {
  e.st++;
  e.x -= IR.RAM_V; e.tread += IR.RAM_V; e.y = groundAt(e.x);
  if (e.st % 3 === 0) G.parts.push({ type: 'smoke', x: e.x + 34, y: e.y - 4, vx: 1, vy: -0.4, life: 20, max: 20, size: 4 });
  // its own hurt test: the front and hull, feet lower than 24 px over the ground
  for (const p of heroes()) if (Math.abs(p.x - e.x) < 40 && p.y > e.y - IR.FEET) hurtPlayer(p);
  if (e.x <= e.stopX) {
    e.x = e.stopX; G.shake = Math.max(G.shake, 6); Snd.boom(true); sparks(e.x - 46, e.y - 14, 10);
    go(e, 'fight'); e.open = IR.OPEN; e.cd = IR.OPEN; e.tx = e.x;   // it waits, its glowing engine deck toward the hero who jumped it
    G.texts.push({ x: e.x, y: e.y - 56, s: 'ENGINE OPEN: x2', t: 90, c: '#ffb52e' });
  }
}
// The RAM's warning (world space): chevrons along the deck toward the hero, the steady stop line, arrow then JUMP!
L1M.ramTells = function (e) {
  if (e.state === 'ramTell') {
    const gy = Math.round(groundAt(e.x)), sx = Math.round(e.stopX - 46);
    // the stop line: a dark-backed red and yellow bar standing on the deck, with a yellow band along the deck
    ctx.fillStyle = 'rgba(20,10,10,0.75)'; ctx.fillRect(sx - 2, gy - 40, 7, 40); ctx.fillRect(sx - 14, gy - 3, 31, 4);
    for (let y = gy - 38; y < gy - 2; y += 6) { ctx.fillStyle = (y / 6 | 0) % 2 ? '#ff3b30' : '#ffe066'; ctx.fillRect(sx - 1, y, 5, 5); }
    ctx.fillStyle = '#ffe066'; ctx.fillRect(sx - 13, gy - 2, 29, 2);
    // chevrons sliding along the deck from the tank toward the stop line
    const k = e.st % 24;
    for (let x = e.x - 52 - k; x > sx + 10; x -= 24) {
      const xx = Math.round(x);
      ctx.fillStyle = 'rgba(20,10,10,0.6)'; ctx.fillRect(xx - 3, gy - 12, 8, 11);
      ctx.fillStyle = '#ffe066'; ctx.fillRect(xx, gy - 11, 3, 3); ctx.fillRect(xx - 2, gy - 8, 3, 3); ctx.fillRect(xx, gy - 5, 3, 3);
    }
    for (const p of heroes()) {
      if (p.x > e.x || p.x < sx) continue;
      const left = (IR.T_RAM - e.st) + (e.x - 34 - p.x) / IR.RAM_V;
      if (left <= 30) heroHint(p, 'JUMP!', true, '#ffe066');
      else if (Math.floor(G.t / 8) % 2) hintArrow(Math.round(p.x), Math.round(p.y) - (p.crouch ? 26 : 34) - 9, true, '#ffe066');
    }
  }
  if (e.state === 'ram') for (const p of heroes()) if (p.x < e.x && p.x > e.stopX - 46) heroHint(p, 'JUMP!', true, '#ffe066');
};
// the ram on the front, the engine deck (plate on until the CRACK!, then glowing), and the glint
function drawRam(e) {
  ctx.save(); ctx.translate(Math.round(e.x), Math.round(e.y)); ctx.scale(e.facing, 1);
  // the ram: a blunt riveted steel block with hazard stripes, on the front (the cannon's side, +x here)
  RO(35, -21, 12, 17, '#d3dcde'); R(35, -12, 12, 8, '#95a5a6');
  for (let i = 0; i < 3; i++) R(37 + i * 4, -19, 2, 15, i % 2 ? '#2c3e50' : '#f4d03f');
  R(36, -20, 1, 1, '#ffffff'); R(45, -20, 1, 1, '#ffffff');
  // the engine deck at the back (-x): a plate until the CRACK!, then a glowing grille
  if (!e.gift) { RO(-31, -28, 14, 4, '#5e5427'); R(-30, -28, 12, 1, '#b3a55c'); R(-29, -26, 1, 1, '#3f381a'); R(-20, -26, 1, 1, '#3f381a'); }
  else {
    const g = e.open > 0 ? 1 : 0.55;
    ctx.globalAlpha = g; R(-31, -28, 14, 4, '#ff7b6b'); for (let i = 0; i < 4; i++) R(-30 + i * 3, -27, 2, 2, '#ffb52e'); ctx.globalAlpha = 1;
    if (e.open > 0) { ctx.fillStyle = 'rgba(255,181,46,0.3)'; ctx.fillRect(-36, -36, 22, 9); }
  }
  ctx.restore();
}
T.draw = function (e) {
  const h = e.hitT; e.hitT = 0;
  paintGlintPieces(e, () => { drawTank(e); drawRam(e); });
  e.hitT = h;
  L1M.ramTells(e);
};
// ---------------------------------------------------------------------------------------------------------------------
// CRATECOPTER
// ---------------------------------------------------------------------------------------------------------------------
const CC = { HP: 45, Y: 92, T_CRATE: 60, T_LOWER: 60, T_SWOOP: 60, SWOOP_V: 4.6, SWOOP_GAP: 30, T_HANG: 90, REST: [80, 64] };
const ccOrder = e => e.hp > e.max / 2 ? ['crate', 'soldier', 'crate'] : ['crate', 'swoop', 'soldier', 'swoop'];
const ownSoldier = e => G.enemies.some(o => o.type === 'soldier' && o.dropBy === e && !o.dead);
ENEMY_TYPES.cratecopter = {
  hp: CC.HP, boss: true, bossName: 'CRATECOPTER', edge: 50, contact: 'hurt', flying: true,
  make(e) { Object.assign(e, { state: 'enter', st: 0, y: CC.Y, tx: 0, ty: CC.Y, atk: 0, rest: 60, gift: 0, tilt: 0, rope: 0, cargo: 'crate', look: 0, sx: 0, hang: null }); },
  box: e => ({ x: e.x - 30, y: e.y - 14, w: 60, h: 26 }),
  update: updCopter,
  draw(e) {
    paintGlintPieces(e, () => drawCopter(e));
    copterTells(e);
  },
  onKill(e, cx, cy, b) {
    boom(cx, cy, 1.4); debris(cx, cy, 12, '#8c7e3e'); debris(cx, cy, 6, '#5d6d7e');
    for (let i = 0; i < 5; i++) G.later.push({ t: 6 + i * 7, x: cx + rand(-24, 24), y: cy + rand(-10, 10), s: rand(0.8, 1.3) });
    if (e.hang && !e.hang.dead) { e.hang.dangle = false; }
    addScore(1000, cx, b.y);
    G.texts.push({ x: cx, y: b.y - 14, s: 'GREAT!', t: 90, c: '#ffe066' });
    throwHeart(cx, cy);
  }
};
function updCopter(e) {
  const p = nearestPlayer(e.x), L = G.cam.x;
  e.st++;
  e.look = clamp((p.x - e.x) / 30, -3, 3);
  if (!e.gift && e.hp <= e.max / 2) {
    e.gift = 1; throwHeart(e.x, e.y); debris(e.x, e.y, 8, '#8c7e3e'); sparks(e.x, e.y, 6);
    G.texts.push({ x: e.x, y: e.y - 24, s: 'CRACK!', t: 60, c: '#ffe066' });
  }
  const steer = (tx, ty, v) => { e.x += clamp(tx - e.x, -v, v); e.y += clamp(ty - e.y, -v * 0.7, v * 0.7); };
  e.tilt *= 0.9;
  switch (e.state) {
    case 'enter':
      steer(L + W - 120, CC.Y, 2.2);
      if (Math.abs(e.x - (L + W - 120)) < 3) { e.state = 'idle'; e.st = 0; e.rest = 40; e.tx = e.x; }
      break;
    case 'idle': {
      if (Math.abs(e.tx - e.x) < 2) e.tx = clamp(p.x + rand(-60, 60) + (p.x < L + W / 2 ? 90 : -90), L + 50, L + W - 50);
      steer(e.tx, CC.Y + Math.sin(e.st * 0.05) * 6, 1.1);
      e.tilt = clamp((e.tx - e.x) / 60, -0.15, 0.15);
      if (e.st >= e.rest && gateOpen() && !p.dead) {
        let a = ccOrder(e)[e.atk++ % ccOrder(e).length];
        if (a === 'soldier' && ownSoldier(e)) a = 'crate';
        if (a === 'swoop' && !heroes().every(h => h.onGround && !h.onPlat)) a = 'crate';
        e.state = a; e.st = 0;
        if (a === 'crate') { e.cargo = 'crate'; gate(CC.T_CRATE + 60); }
        if (a === 'soldier') { e.cargo = 'soldier'; gate(CC.T_LOWER + 40); Snd.tone('square', 300, 200, 0.4, 0.04); }
        if (a === 'swoop') { e.cargo = null; gate(CC.T_SWOOP + 120); e.sx = e.x < L + W / 2 ? -1 : 1; Snd.tone('sawtooth', 300, 900, 0.9, 0.04); }
      }
      break;
    }
    case 'crate': {
      // over the hero, then the ring stands still for T_CRATE frames, then the crate falls
      if (e.st < 40) { e.tx = clamp(p.x, L + 40, L + W - 40); steer(e.tx, CC.Y, 2); }
      if (e.st === 40) { e.dropX = Math.round(e.x); Snd.tone('square', 880, 880, 0.05, 0.05); Snd.tone('square', 880, 880, 0.05, 0.05, 0.12); }
      if (e.st > 40) steer(e.dropX, CC.Y, 1);
      if (e.st === 40 + CC.T_CRATE) {
        const gy = L1M.floorAt(e.dropX, e.y + 20);
        G.eb.push({ k: 'l1crate', x: e.dropX, y: e.y + 22, vx: 0, vy: 1, g: 0.35, r: 7, life: 200, ty: gy, e });
        e.cargo = null; Snd.throw();
      }
      if (e.st >= 40 + CC.T_CRATE + 20) toIdle(e);
      break;
    }
    case 'soldier': {
      // the winch lowers a soldier over T_LOWER frames; shoot it while it dangles
      if (e.st === 1) {
        const s = makeEnemy({ t: 'soldier', x: e.x, y: e.y + 20 });
        s.active = true; s.dangle = true; s.dropBy = e; s.facing = -1; G.enemies.push(s); e.hang = s; e.cargo = null;
      }
      const s = e.hang, gy = groundAt(e.x);
      if (s && !s.dead && s.dangle) {
        e.rope = Math.min(1, e.st / CC.T_LOWER);
        s.x = e.x; s.y = e.y + 22 + (gy - e.y - 22) * e.rope; s.vy = 0; s.state = 'walk'; s.cd = 60;
        if (e.rope >= 1) { s.dangle = false; s.y = gy; e.hang = null; }
      } else if (s && s.dead) { e.hang = null; G.texts.push({ x: e.x, y: e.y + 40, s: 'CRASH!', t: 50, c: '#ffe066' }); }
      if (!e.hang && e.st > 4) { e.rope = Math.max(0, e.rope - 0.05); if (e.rope <= 0) toIdle(e); }
      break;
    }
    case 'swoop': {
      // a dashed line at head height and DUCK!, then a pass low across the screen, then it hangs still to be shot
      const low = groundAt(e.x) - CC.SWOOP_GAP - 12;
      if (e.st < CC.T_SWOOP) { steer(e.sx < 0 ? L + 40 : L + W - 40, CC.Y - 10, 2.5); e.tilt = -e.sx * 0.25 * e.st / CC.T_SWOOP; }
      else if (e.st < CC.T_SWOOP + 16) { e.y += (low - e.y) * 0.25; }
      else if (e.st < CC.T_SWOOP + 16 + 200) {
        e.y = low; e.x -= e.sx * CC.SWOOP_V; e.tilt = -e.sx * 0.2;
        if (e.sx < 0 ? e.x > L + W - 40 : e.x < L + 40) { e.st = CC.T_SWOOP + 16 + 200; }
      } else if (e.st < CC.T_SWOOP + 16 + 200 + 30) { e.y += (CC.Y + 10 - e.y) * 0.1; }
      else if (e.st < CC.T_SWOOP + 16 + 200 + 30 + CC.T_HANG) { e.tilt = 0; }
      else toIdle(e);
      break;
    }
  }
  e.x = clamp(e.x, L + 30, L + W - 30);
}
function toIdle(e) { e.state = 'idle'; e.st = 0; e.rest = CC.REST[e.gift ? 1 : 0]; e.tx = e.x; e.cargo = e.cargo || (e.gift ? 'crate' : 'crate'); }
L1M.floorAt = (x, fromY) => { let f = groundAt(x); for (const pl of LV.plats || []) if (pl.y >= fromY && pl.y < f && x > pl.x - 2 && x < pl.x + pl.w + 2) f = pl.y; return f; };
// what it warns with (world space)
function copterTells(e) {
  if (e.state === 'crate' && e.st >= 40 && e.st < 40 + CC.T_CRATE) {
    const gy = L1M.floorAt(e.dropX, e.y + 20), soon = e.st > 40 + CC.T_CRATE - 18;
    landRing(e.dropX, gy, 14, soon);
    for (let y = gy - 30; y > e.y + 30; y -= 6) R(e.dropX, y, 1, 3, 'rgba(255,224,102,0.75)');
  }
  if (e.state === 'swoop' && e.st < CC.T_SWOOP + 16) {
    const y = Math.round(groundAt(e.x) - 30), L = Math.round(G.cam.x);
    for (let x = L + (G.t >> 1) % 12; x < L + W; x += 12) { R(x, y - 3, 9, 7, 'rgba(30,10,10,0.6)'); R(x + 1, y - 2, 7, 5, RING_R); R(x + 1, y - 2, 7, 1, '#ff8a80'); }
    if (e.st > CC.T_SWOOP - 36) for (const p of heroes()) heroHint(p, 'DUCK!', false, '#ffe066');
  }
  if (e.state === 'swoop' && e.st >= CC.T_SWOOP + 16 && e.st < CC.T_SWOOP + 216) for (const p of heroes()) if ((p.x - e.x) * -e.sx > 0) heroHint(p, 'DUCK!', false, '#ffe066');
}
// the picture: a khaki cargo drone, two rotors on outriggers, a camera eye, a winch and hook (local: origin its middle)
function drawCopter(e) {
  ctx.save(); ctx.translate(Math.round(e.x), Math.round(e.y)); ctx.rotate(e.tilt);
  const KH = '#8c7e3e', KHL = '#b3a55c', KHD = '#5e5427', KHDD = '#3f381a', f = Math.floor(G.t / 2) % 3;
  // outriggers and rotors
  RO(-30, -10, 60, 3, '#5d6d7e');
  for (const rx of [-28, 28]) {
    RO(rx - 2, -15, 4, 6, '#5d6d7e');
    const bw = [26, 10, 18][f];
    R(rx - bw / 2, -16, bw, 1, '#e8eef3'); R(rx - 13, -16, 26, 1, 'rgba(230,238,243,0.25)');
  }
  // hull
  RO(-22, -8, 44, 16, KH); R(-22, -8, 44, 3, KHL); R(-22, 5, 44, 3, KHD);
  for (let i = 0; i < 5; i++) R(-18 + i * 9, -3, 1, 1, KHDD);
  text('CC-1', -6, -1, KHDD, 1, 'left');
  // the camera eye under the nose, following the hero
  RO(-14, 6, 9, 6, '#22303c'); R(-11 + Math.round(e.look * 0.6), 8, 3, 3, '#d62a20'); R(-11 + Math.round(e.look * 0.6), 8, 1, 1, '#ffd0cc');
  // winch, cable and hook (with what hangs on it)
  RO(6, 8, 8, 4, '#5d6d7e');
  const ry = 14 + (e.state === 'soldier' ? 0 : 0);
  R(10, 12, 1, 6, '#333333'); R(8, 18, 5, 2, '#95a5a6'); R(8, 20, 1, 2, '#d3dcde');
  if (e.cargo === 'crate') { RO(3, 21, 14, 12, '#b7792b'); R(3, 21, 14, 2, '#d89a48'); R(9, 21, 2, 12, '#7a4f1c'); }
  ctx.restore();
  // the soldier's rope (world space)
  if (e.hang && !e.hang.dead) { const s = e.hang; R(Math.round(e.x + 10), Math.round(e.y + 12), 1, Math.max(0, Math.round(s.y - 30 - e.y - 12)), '#333333'); }
}
// its falling crate: hurts on the way down (in its ring), then lies as a supply crate to break
EB_TYPES.l1crate = {
  r: 7,
  update(b) {
    if (b.y + b.vy >= b.ty) {
      b.life = 0; impact(b.x, b.ty, 14, 0.7); G.shake = Math.max(G.shake, 3);
      const last = missionPlayers().some(p => !p.dead && p.hearts <= 1);
      G.props.push(makeProp({ k: 'supplycrate', x: b.x, y: b.ty, item: last ? 'heart' : 'coin' }));
    }
  },
  draw(b) { const x = Math.round(b.x), y = Math.round(b.y); RO(x - 7, y - 6, 14, 12, '#b7792b'); R(x - 7, y - 6, 14, 2, '#d89a48'); R(x - 1, y - 6, 2, 12, '#7a4f1c'); }
};
PROP_TYPES.supplycrate = {
  make(o) { o.hp = 2; },
  box: o => ({ x: o.x - 7, y: o.y - 12, w: 14, h: 12 }),
  hit(o, d) {
    if (!propHurt(o, d)) return;
    o.dead = true; debris(o.x, o.y - 6, 8, '#b7792b'); addScore(50, o.x, o.y - 12);
    if (o.item) dropItem(o.item, o.x, o.y - 10, 0);
    Snd.hit();
  },
  draw(o) { const x = o.x, y = o.y; RO(x - 7, y - 12, 14, 12, '#b7792b'); R(x - 7, y - 12, 14, 2, '#d89a48'); R(x - 1, y - 12, 2, 12, '#7a4f1c'); R(x - 5, y - 8, 3, 3, '#7a4f1c'); }
};
// a soldier on the rope cannot fire or walk; shot there it falls and breaks
{
  const t = ENEMY_TYPES.soldier, up = t.update;
  t.update = function (e) { if (e.dangle) { e.t++; return; } return up.call(this, e); };
}

// robots that leave when a mini-boss's WARNING sounds do nothing else on the way out
for (const k of Object.keys(LEAVE)) {
  const t = ENEMY_TYPES[k], up = t.update, c0 = t.contact;
  t.update = function (e) { if (e.leaving) return; return up.call(this, e); };
  t.contact = e => e.leaving ? 'none' : typeof c0 === 'function' ? c0(e) : c0 || 'hurt';
}
L1M.IR = IR; L1M.RAM_AT = RAM_AT; L1M.COPTER_AT = COPTER_AT;
}
