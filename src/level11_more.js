'use strict';
var L11 = L11 || {};
// =====================================================================================================================
// Mission 11 (PREHISTORIC SEAS), the second cast: five more robot sea creatures (looks: level11_kit2.js).
//
//   ENEMY_TYPES.pterodrone  hp 2, 150. A robot pterosaur (flying: aim UP). It flies in high, stops over the hero, shows
//                           a ring on the ground under it, its lamp and '!' (T_PT_WARN frames) and drops a pebble bomb
//                           (EB_TYPES.pebble11) that pops on the ring: step out of it. It drops three, then flies off.
//                           At sea the ring lies on the water: swim out, or dive.
//   ENEMY_TYPES.trilobot    hp 2, 100. A robot trilobite. It walks up; at 120 px it curls up into a ball (yellow lamp,
//                           '!', T_TR_WARN frames), then bowls along the ground at the hero (jump it) for 220 px,
//                           then bowls on off the screen (TR_RUN: where a later version may let it uncurl). Spec
//                           { ceil: true } (the cave): it crawls upside down on the ceiling; over the hero it curls up,
//                           a ring shows where it will fall, it drops and bowls away from the hero off the screen.
//   ENEMY_TYPES.jellybot    hp 3, 150. A robot jellyfish at sea, drifting over the water, its cables hanging in it.
//                           It glides over the hero, its cables glow yellow and a ring lies on the water (T_JB_WARN),
//                           then the cables zap for T_JB_ZAP frames: swim out of the ring or dive under it.
//   ENEMY_TYPES.helicobot   hp 3, 200. A robot Helicoprion (the spiral saw of teeth) at sea. It swims under (no shot
//                           reaches it), puts a ring on the water where the hero is and bubbles there ('!', T_HB_WARN),
//                           then bursts straight up out of the ring, saw spinning, and falls back in: move or dive.
//                           Shoot it while it is in the air. After its burst it swims away. It shares the leapers'
//                           slot (L11.slot): one leap at a time.
//   ENEMY_TYPES.belemnobot  hp 2, 150. A robot belemnite at the sea's surface (only at sea: elsewhere the water lies
//                           below the level shots). It keeps its
//                           distance, its lamp warns ('!', T_BL_WARN), then it squirts a slow ink blob at the hero
//                           (EB_TYPES.ink11): shoot it, jump or dive. After two it swims off.
//   The rule for all of them: no hit without yellow first.
// Everything is private to the block. rand() only in update code.
// =====================================================================================================================
{
const Math = globalThis.Math;
const S = M11.spr, put = M11.put;
const { SEA_Y } = L11;
const { go, heroUp, onScreen, scrap } = L11.bot;
const SFX = L11.SFX;
const T_PT_WARN = 44, T_TR_WARN = 36, T_JB_WARN = 54, T_JB_ZAP = 26, T_HB_WARN = 54, T_HB_UP = 22, T_HB_TOP = 18, T_BL_WARN = 40;
const PT_Y = 74, PEBBLE_R = 20, JB_R = 26, HB_R = 22, CEIL_Y = 46; // under the HUD panels, so a crawling trilobot is never hidden
L11.MORE = { T_PT_WARN, T_TR_WARN, T_JB_WARN, T_JB_ZAP, T_HB_WARN, T_BL_WARN, PEBBLE_R, JB_R, HB_R };
const riderDiving = () => { const r = L11.riding && L11.riding(); return !!r && r.dive > 0; };
const facts = (id) => { if (L11.fact) L11.fact(id); };

// ---------------------------------------------------------------------------------------------------------------------
// PEBBLE BOMB: falls from a Pterodrone and pops on its ring (PEBBLE_R px); its touch hurts on the way down too
// ---------------------------------------------------------------------------------------------------------------------
EB_TYPES.pebble11 = {
  r: 5, shootable: true,
  update(b) { L11.ring(b.tx, groundAt(b.tx) + 2, PEBBLE_R, true); },
  draw(b) { put(S.pebble(), b.x, b.y, 1); },
  onGround(b) {
    const gy = groundAt(b.x), p = G.p;
    boom(b.x, gy - 4, 0.55); G.shake = Math.max(G.shake, 2);
    if (L11.atSea(b.x)) L11.splash(b.x, gy, 12); else dust(b.x, gy, 6);
    if (heroUp() && Math.abs(p.x - b.x) < PEBBLE_R && p.y > gy - 40) hurtPlayer();
  }
};

ENEMY_TYPES.pterodrone = {
  hp: 2, flying: true, contact: 'none', activateMargin: 30,
  make(e, s) { e.cd = s.cd ?? 30; e.drops = 0; e.y = PT_Y - 20; e.vx = -1.6; go(e, 'fly'); e.facing = -1; },
  update(e) {
    e.st++;
    if (e.cd > 0) e.cd--;
    const p = G.p, cam = G.cam.x;
    const bob = Math.sin(e.t / 9) * 3;
    if (e.state === 'fly') {
      // it flies to a spot right over the hero (ahead of him), at its height
      const want = clamp(p.x + (e.x < p.x ? -10 : 10), cam + 30, cam + W - 30);
      e.vx += clamp((want - e.x) * 0.02, -0.12, 0.12); e.vx = clamp(e.vx, -2.2, 2.2);
      e.x += e.vx; e.y += (PT_Y + bob - e.y) * 0.08;
      e.facing = e.vx < 0 ? -1 : 1;
      if (heroUp() && e.cd <= 0 && onScreen(e, 30) && Math.abs(want - e.x) < 14) {
        e.tx = clamp(e.x, cam + 24, cam + W - 24); go(e, 'warn'); SFX.beep(0); facts('ptero');
      }
    } else if (e.state === 'warn') {
      e.vx *= 0.85; e.x += e.vx; e.y += (PT_Y - 4 + bob - e.y) * 0.1;
      e.tx = clamp(e.x, cam + 24, cam + W - 24);
      L11.ring(e.tx, groundAt(e.tx) + 2, PEBBLE_R, e.st > T_PT_WARN - 16);
      if (e.st === 22) SFX.beep(1);
      if (e.st >= T_PT_WARN) {
        G.eb.push({ k: 'pebble11', x: e.x, y: e.y + 14, vx: 0, vy: 0.5, g: 0.22, life: 200, tx: e.x });
        Snd.tone('triangle', 500, 200, 0.12, 0.05);
        e.drops++; go(e, 'up'); e.cd = 70 + Math.floor(rand(0, 30));
      }
    } else if (e.state === 'up') {
      // it climbs away after a drop; after three it leaves the screen
      e.y += (PT_Y - 24 - e.y) * 0.06; e.x += e.vx;
      if (e.drops >= 3) { e.vx = clamp(e.vx + (e.x < p.x ? -0.08 : 0.08), -2.6, 2.6); e.y -= 0.4; if (e.x < cam - 50 || e.x > cam + W + 50 || e.y < -30) e.dead = true; }
      else if (e.st >= 40) go(e, 'fly');
    }
  },
  draw(e) {
    const k = Math.floor(e.t / 7) % 3, drop = e.state === 'warn';
    FLASH = e.hitT > 0;
    put(S.pterodrone(k, drop), e.x, e.y, e.facing);
    FLASH = false;
    // its shadow on the ground
    const gy = groundAt(e.x);
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(Math.round(e.x) - 12, Math.round(gy) - 1, 24, 2);
    if (drop) M8.bang(e.x, e.y - 30, e.st);
  },
  box: e => ({ x: e.x - 22, y: e.y - 12, w: 44, h: 22 }),
  onKill(e, cx, cy, b) { scrap(e, cx, cy, b, 150, ['#2e8a8c', '#3c465c']); }
};

// ---------------------------------------------------------------------------------------------------------------------
// TRILOBOT
// ---------------------------------------------------------------------------------------------------------------------
const TR_ROLL = 2.4, TR_RUN = 200, TR_RUN_CEIL = 140;
ENEMY_TYPES.trilobot = {
  // flying: only the harness bot reads it (it aims UP at a target above its head: one on the ceiling)
  hp: 2, flying: true, contact: e => e.state === 'roll' || e.state === 'fall' ? 'hurt' : 'none', activateMargin: 20,
  make(e, s) {
    e.cd = s.cd ?? 30; e.ceil = !!s.ceil; e.a = 0; e.room = 30; e.rolls = 0;
    if (e.ceil) { e.y = CEIL_Y; go(e, 'crawl'); } else { e.y = groundAt(e.x); go(e, 'walk'); }
  },
  update(e) {
    e.st++;
    if (e.cd > 0) e.cd--;
    const p = G.p, cam = G.cam.x, dx = p.x - e.x, ad = Math.abs(dx);
    if (e.state === 'crawl') {
      // upside down on the ceiling, toward the hero; over him it curls up
      e.facing = dx < 0 ? -1 : 1;
      if (e.x > cam + W - 16) e.x -= 0.9; else if (e.x < cam + 16) e.x += 0.9; else e.x += e.facing * Math.min(0.8, ad);
      e.y = CEIL_Y;
      if (heroUp() && e.cd <= 0 && ad < 30 && onScreen(e, 24)) { e.tx = clamp(p.x, cam + 24, cam + W - 24); go(e, 'drop'); SFX.beep(0); facts('trilo'); }
    } else if (e.state === 'drop') {
      // curled on the ceiling, the ring under it: then it lets go
      e.y = CEIL_Y; e.a += 0.05 * e.facing;
      L11.ring(e.x, groundAt(e.x) + 2, 16, e.st > T_TR_WARN - 14);
      if (e.st === 18) SFX.beep(1);
      if (e.st >= T_TR_WARN + 8) { go(e, 'fall'); e.vy = 0; }
    } else if (e.state === 'fall') {
      e.vy += 0.3; e.y += e.vy; e.a += 0.2 * e.facing;
      L11.ring(e.x, groundAt(e.x) + 2, 16, true);
      if (e.y >= groundAt(e.x)) { e.y = groundAt(e.x); dust(e.x, e.y, 6); Snd.noise(0.12, 0.06, 1200); G.shake = Math.max(G.shake, 2); e.dir = dx < 0 ? 1 : -1; e.x0 = e.x; e.run = TR_RUN_CEIL; go(e, 'roll'); SFX.roll(); }   // it bowls away from the hero: only its fall was warned
    } else if (e.state === 'walk') {
      e.facing = dx < 0 ? -1 : 1;
      L11.bot.walk(e, ad > 90 ? e.facing * 0.8 : 0);
      if (heroUp() && e.cd <= 0 && ad < 130 && onScreen(e, 20) && Math.abs(p.y - e.y) < 40) { go(e, 'warn'); e.dir = e.facing; SFX.beep(0); facts('trilo'); }
    } else if (e.state === 'warn') {
      e.y = groundAt(e.x); e.a += e.dir * 0.04 * Math.min(1, e.st / 10);
      if (e.st === 18) SFX.beep(1);
      if (e.st >= T_TR_WARN) { e.x0 = e.x; e.run = TR_RUN; go(e, 'roll'); SFX.roll(); }
    } else if (e.state === 'roll') {
      e.x += e.dir * TR_ROLL; e.a += e.dir * 0.26; e.y = groundAt(e.x);
      if (e.st % 6 === 0) dust(e.x - e.dir * 8, e.y, 1, -e.dir);
      const out = e.x < cam + 10 || e.x > cam + W - 10;
      if (e.away) { if (e.x < cam - 30 || e.x > cam + W + 30) e.dead = true; }       // rolled off: not beaten, no points
      else if (Math.abs(e.x - e.x0) >= e.run || out) {
        if (e.ceil || ++e.rolls >= 1) e.away = true;
        else { e.x = clamp(e.x, cam + 12, cam + W - 12); go(e, 'uncurl'); }
      }
    } else if (e.state === 'uncurl') {
      e.y = groundAt(e.x);
      if (e.st >= 30) { e.a = 0; go(e, 'walk'); e.cd = 160 + Math.floor(rand(0, 70)); }
    }
  },
  draw(e) {
    const ball = e.state !== 'walk' && e.state !== 'crawl' && !(e.state === 'uncurl' && e.st > 16);
    FLASH = e.hitT > 0;
    if (e.state === 'crawl' || e.state === 'drop') {
      ctx.save(); ctx.translate(Math.round(e.x), CEIL_Y); ctx.scale(1, -1);
      if (e.state === 'crawl') put(S.trilobot(Math.floor(e.t / 6) % 2, false), 0, 0, e.facing);
      else { ctx.translate(0, 9); ctx.rotate(e.a); put(S.trilobot(0, true), 0, 9, 1); }
      ctx.restore();
    } else if (ball) {
      ctx.save(); ctx.translate(Math.round(e.x), Math.round(e.y - 9)); ctx.rotate(e.a); put(S.trilobot(0, true), 0, 9, 1); ctx.restore();
    } else put(S.trilobot(e.state === 'walk' ? Math.floor(e.t / 6) % 2 : 0, false), e.x, e.y + 1, e.facing);
    FLASH = false;
    if (e.state === 'warn') M8.bang(e.x, e.y - 30, e.st);
    if (e.state === 'drop') M8.bang(e.x, CEIL_Y + 30, e.st);
  },
  box: e => e.state === 'crawl' || e.state === 'drop' ? { x: e.x - 14, y: CEIL_Y, w: 28, h: 14 }
    : e.state === 'walk' || e.state === 'uncurl' && e.st > 16 ? { x: e.x - 15, y: e.y - 12, w: 30, h: 12 } : { x: e.x - 9, y: e.y - 18, w: 18, h: 18 },
  onKill(e, cx, cy, b) { scrap(e, cx, cy, b, 100, ['#b07a2c', '#3c465c']); }
};

// ---------------------------------------------------------------------------------------------------------------------
// JELLYBOT: its bell over the water at e.y, its cables down into it
// ---------------------------------------------------------------------------------------------------------------------
const JB_Y = 192;
ENEMY_TYPES.jellybot = {
  hp: 3, contact: 'none', activateMargin: 30,
  make(e, s) { e.cd = s.cd ?? 40; e.y = JB_Y; e.side = s.side === -1 ? -1 : 1; go(e, 'drift'); },
  update(e) {
    e.st++;
    if (e.cd > 0) e.cd--;
    const p = G.p, cam = G.cam.x, bob = Math.sin(e.t / 14) * 3;
    e.y = JB_Y + bob;
    if (e.state === 'drift') {
      // it keeps about 80 px from the hero, on the screen
      if (e.x < cam + 30) e.side = 1; else if (e.x > cam + W - 30) e.side = -1;
      const want = clamp(p.x + e.side * 80, cam + 24, cam + W - 24);
      e.x += clamp(want - e.x, -0.7, 0.7);
      if (heroUp() && e.cd <= 0 && onScreen(e, 24) && Math.abs(p.x - e.x) < 130) { e.tx = clamp(p.x, cam + 24, cam + W - 24); go(e, 'warn'); SFX.beep(0); facts('jelly'); }
    } else if (e.state === 'warn') {
      // it glides over the spot the hero was on, cables glowing; the ring shows where the zap will be
      e.x += clamp(e.tx - e.x, -1.6, 1.6);
      L11.ring(e.tx, SEA_Y + 2, JB_R, e.st > T_JB_WARN - 18);
      if (e.st % 14 === 0) Snd.tone('square', 1200, 1500, 0.03, 0.02);
      if (e.st >= T_JB_WARN) { e.x = e.tx; go(e, 'zap'); Snd.noise(0.3, 0.08, 4000); Snd.tone('sawtooth', 1600, 400, 0.25, 0.04); }
    } else if (e.state === 'zap') {
      L11.ring(e.x, SEA_Y + 2, JB_R, true);
      if (e.st % 3 === 0) sparks(e.x + rand(-JB_R, JB_R), SEA_Y - rand(0, 6), 2, '#9af0ff');
      if (heroUp() && !riderDiving() && Math.abs(p.x - e.x) < JB_R && p.y > SEA_Y - 60) hurtPlayer();
      if (e.st >= T_JB_ZAP) { go(e, 'drift'); e.cd = 100 + Math.floor(rand(0, 50)); e.side = p.x < e.x ? 1 : -1; }
    }
  },
  draw(e) {
    const on = e.state === 'zap' || e.state === 'warn' && e.st % 8 < 4, k = Math.floor(e.t / 10) % 3, X = Math.round(e.x), Y = Math.round(e.y);
    FLASH = e.hitT > 0;
    ctx.save(); ctx.beginPath(); ctx.rect(X - 40, Y - 40, 80, SEA_Y - (Y - 40) + 1); ctx.clip(); put(S.jellybot(k, on), X, Y, 1); ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.rect(X - 40, SEA_Y + 1, 80, 60); ctx.clip(); put(S.jellybot(k, on), X, Y, 1); ctx.restore();
    FLASH = false;
    if (e.state === 'zap') M8.glow(X, SEA_Y - 4, JB_R + 6, '#9af0ff', 0.35);
    if (e.state === 'warn') M8.bang(X, Y - 42, e.st);
  },
  box: e => ({ x: e.x - 16, y: e.y - 26, w: 32, h: 44 }),
  onKill(e, cx, cy, b) { scrap(e, cx, cy, b, 150, ['#7034a8', '#9af0ff']); L11.splash(cx, SEA_Y, 8); }
};

// ---------------------------------------------------------------------------------------------------------------------
// HELICOBOT
// ---------------------------------------------------------------------------------------------------------------------
const slotFree = e => !L11.slot || L11.slot === e || L11.slot.dead || !L11.slot.active || L11.slot.state === 'swim';
ENEMY_TYPES.helicobot = {
  hp: 3, armored: true, activateMargin: 40,
  contact: e => e.state === 'burst' && e.st < T_HB_UP + T_HB_TOP + T_HB_UP ? 'hurt' : 'none',
  make(e, s) { e.cd = s.cd ?? 90; e.y = SEA_Y; e.side = s.side === -1 ? -1 : 1; e.bursts = 0; go(e, 'swim'); },
  update(e) {
    e.st++;
    if (e.cd > 0) e.cd--;
    const p = G.p, cam = G.cam.x;
    if (e.state === 'swim') {
      if (L11.slot === e) L11.slot = null;
      if (p.x - e.x > 160) e.side = -1; else if (e.x - p.x > 160) e.side = 1;
      if (e.x < cam + 30) e.side = 1; else if (e.x > cam + W - 30) e.side = -1;
      const want = clamp(p.x + e.side * 100, cam + 24, cam + W - 24);
      e.x += clamp(want - e.x, -1.4, 1.4); e.y = SEA_Y; e.facing = p.x < e.x ? -1 : 1;
      if (heroUp() && e.cd <= 0 && slotFree(e) && onScreen(e, 30) && !riderDiving() && !(L11.noLeap && L11.noLeap())) {
        L11.slot = e; e.tx = clamp(p.x, cam + 24, cam + W - 24); go(e, 'warn'); SFX.beep(0); facts('heli');
      }
    } else if (e.state === 'warn') {
      // it swims under its ring and bubbles there
      e.x += clamp(e.tx - e.x, -2.4, 2.4); e.y = SEA_Y;
      if (e.st % 4 === 0) G.parts.push({ type: 'spark', x: e.tx + rand(-10, 10), y: SEA_Y, vx: 0, vy: -rand(0.4, 1.2), g: 0, life: 12, max: 12, size: 1, c: '#d8f6f4' });
      if (e.st === 28) SFX.beep(1);
      if (e.st >= T_HB_WARN) { e.x = e.tx; go(e, 'burst'); SFX.leap(); L11.splash(e.x, SEA_Y, 18); Snd.tone('sawtooth', 300, 900, 0.3, 0.04); }
    } else if (e.state === 'burst') {
      const t = e.st, top = SEA_Y - 86;
      if (t <= T_HB_UP) { const u = t / T_HB_UP; e.y = SEA_Y + (top - SEA_Y) * (1 - (1 - u) * (1 - u)); }
      else if (t <= T_HB_UP + T_HB_TOP) e.y = top + Math.sin((t - T_HB_UP) / T_HB_TOP * Math.PI) * -4;
      else { const u = Math.min(1, (t - T_HB_UP - T_HB_TOP) / T_HB_UP); e.y = top + (SEA_Y + 10 - top) * u * u; }
      if (t % 5 === 0) Snd.tone('square', 900, 700, 0.03, 0.015);
      if (t >= T_HB_UP * 2 + T_HB_TOP) { e.y = SEA_Y; L11.splash(e.x, SEA_Y, 16); SFX.splash(true); go(e, ++e.bursts >= 1 ? 'away' : 'swim'); e.cd = 200 + Math.floor(rand(0, 60)); if (L11.slot === e) L11.slot = null; }
    } else if (e.state === 'away') {
      e.x += e.side * 2; e.y = SEA_Y;
      if (e.x < cam - 40 || e.x > cam + W + 40) e.dead = true;                   // swam off: not beaten
    }
  },
  draw(e) {
    if (e.state !== 'burst') {
      const x = Math.round(e.x), warn = e.state === 'warn';
      ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = '#04101e'; ctx.beginPath(); ctx.ellipse(x, SEA_Y + 10, 24, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      // the saw's top cutting the water
      ctx.fillStyle = OUT; ctx.fillRect(x - 5, SEA_Y - 5, 11, 5);
      ctx.fillStyle = warn && e.st % 8 < 4 ? '#ffe066' : '#c8d0dc'; ctx.fillRect(x - 4, SEA_Y - 4, 9, 4);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 4 + (Math.floor(e.t / 3) % 4) * 2, SEA_Y - 4, 2, 1);
      if (warn) { M8.bang(x, SEA_Y - 28, e.st); L11.ring(e.tx, SEA_Y + 2, HB_R, e.st > T_HB_WARN - 18); }
      return;
    }
    const k = Math.floor(e.t / 2) % 4, X = Math.round(e.x), Y = Math.round(e.y);
    paintGlint(e, () => {
      ctx.save();
      ctx.beginPath(); ctx.rect(X - 80, 0, 160, SEA_Y + 1); ctx.clip();             // under the water line it is hidden
      ctx.translate(X, Y); ctx.rotate(-Math.PI / 2 * e.facing * (e.st <= T_HB_UP + T_HB_TOP ? 1 : -1) * 0.9);
      put(S.helicobot(k, true), 0, 0, e.facing);
      ctx.restore();
    });
  },
  box: e => e.state === 'burst' ? { x: e.x - 16, y: e.y - 34, w: 32, h: 60 } : L11.FAR,
  onKill(e, cx, cy, b) { if (L11.slot === e) L11.slot = null; scrap(e, cx, cy, b, 200, ['#3c465c', '#ffb060']); L11.splash(cx, SEA_Y, 10); }
};

// ---------------------------------------------------------------------------------------------------------------------
// BELEMNOBOT and its ink
// ---------------------------------------------------------------------------------------------------------------------
EB_TYPES.ink11 = {
  r: 6, shootable: true,
  draw(b) { put(S.inkblob(Math.floor(b.life / 6) % 3), b.x, b.y, 1); },
  onGround(b) { const gy = groundAt(b.x); for (let i = 0; i < 6; i++) G.parts.push({ type: 'spark', x: b.x + rand(-6, 6), y: gy - 1, vx: rand(-1, 1), vy: -rand(0.5, 1.5), g: 0.12, life: 18, max: 18, size: 2, c: i % 2 ? '#241e40' : '#3a3060' }); },
  onHit() { Snd.noise(0.1, 0.06, 1500); }
};
// the water a belemnobot swims at: the sea, the lagoon (from L11.LAGOON) or the cave's tide
const waterAt = x => L11.atSea(x) ? SEA_Y : x >= L11.LAGOON ? L11.LAGOON_WATER : (L11.tideY ? L11.tideY() : 262);
ENEMY_TYPES.belemnobot = {
  hp: 2, contact: 'none', activateMargin: 30,
  make(e, s) { e.cd = s.cd ?? 50; e.side = s.side === -1 ? -1 : 1; e.y = waterAt(e.x) - 4; go(e, 'swim'); },
  update(e) {
    e.st++;
    if (e.cd > 0) e.cd--;
    const p = G.p, cam = G.cam.x;
    const wy = waterAt(e.x);
    if (e.state === 'swim') {
      if (e.x < cam + 30) e.side = 1; else if (e.x > cam + W - 30) e.side = -1;
      const want = clamp(p.x + e.side * 170, cam + 30, cam + W - 30);
      e.x += clamp(want - e.x, -1.2, 1.2); e.facing = p.x < e.x ? -1 : 1;
      e.y = wy - 4 + Math.sin(e.t / 10) * 1.5;
      if (heroUp() && e.cd <= 0 && onScreen(e, 30) && Math.abs(p.x - e.x) > 70 && Math.abs(p.x - e.x) < 240) { go(e, 'warn'); SFX.beep(0); facts('belem'); }
    } else if (e.state === 'warn') {
      e.y = wy - 4; e.facing = p.x < e.x ? -1 : 1;
      if (e.st === 20) SFX.beep(1);
      if (e.st >= T_BL_WARN) {
        // a blob in a slow arc at the hero
        for (const [i, k] of [[0, 1]]) {
          const tx = e.x + (p.x - e.x) * k, T = 70 + i * 6, vy = -2.6;
          const g = 2 * (p.y - 16 - (e.y - 8) - vy * T) / (T * T);
          G.eb.push({ k: 'ink11', x: e.x + e.facing * 14, y: e.y - 8, vx: (tx - e.x) / T, vy, g: Math.max(0.03, g), life: 260 });
        }
        Snd.noise(0.15, 0.08, 800); Snd.tone('sine', 300, 150, 0.15, 0.05);
        e.shots = (e.shots || 0) + 1; go(e, 'rest');
      }
    } else if (e.state === 'rest') {
      e.y = wy - 4;
      if (e.st >= 40) { go(e, e.shots >= 2 ? 'away' : 'swim'); e.cd = 120 + Math.floor(rand(0, 60)); }
    } else if (e.state === 'away') {
      // after two squirts it swims off (not beaten)
      e.x += e.side * 1.8; e.y = wy - 4;
      if (e.x < cam - 40 || e.x > cam + W + 40) e.dead = true;
    }
  },
  draw(e) {
    const wy = waterAt(e.x), X = Math.round(e.x), Y = Math.round(e.y), k = Math.floor(e.t / 8) % 2;
    FLASH = e.hitT > 0;
    ctx.save(); ctx.beginPath(); ctx.rect(X - 50, Y - 30, 100, wy - (Y - 30) + 1); ctx.clip(); put(S.belemnobot(k), X, Y, e.facing); ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.rect(X - 50, wy + 1, 100, 30); ctx.clip(); put(S.belemnobot(k), X, Y, e.facing); ctx.restore();
    FLASH = false;
    ctx.fillStyle = 'rgba(216,246,244,0.7)'; ctx.fillRect(X - 22, Math.round(wy), 44, 1);
    if (e.state === 'warn') M8.bang(X, Y - 26, e.st);
  },
  box: e => ({ x: e.x - 22, y: e.y - 30, w: 44, h: 34 }),        // tall enough for a rider's level shot (y 197)
  onKill(e, cx, cy, b) { scrap(e, cx, cy, b, 150, ['#c4b0d8', '#241e40']); L11.splash(cx, waterAt(cx), 8); }
};
}
