'use strict';
var L11 = L11 || {};
// =====================================================================================================================
// Mission 11 (PREHISTORIC SEAS): Paddles (the sea ride), the cave's tide and the landing rings.
//
//   RIDES.paddles11   AREA 2, from L11.SEA0 to L11.SEA1, the water's surface (L11.SEA_Y). Whoever is in the sea is on
//                     Paddles' back: at the jetty she waits (PROP_TYPES.paddles11), after a lost heart's new life she
//                     comes up under the hero. LEFT / RIGHT swim (1.8 px a frame), Z hops, X fires the hero's own
//                     weapon (UP + X fires up), DOWN dives: for DIVE frames both are under water and nothing can
//                     hurt them, no shot either; then DIVE_CD frames before the next dive. At the far end she puts the
//                     hero on the cave's rock and swims home. Her HUD shows when the next dive is ready.
//   L11.tide          AREA 3: the sea comes up the cave. Its level (L11.tideY(), world y) rises TIDE_RISE px a frame
//                     while the hero is in the cave, not while a locked screen's fight lasts. Water at the hero's feet
//                     costs one heart, and a wave lifts him onto the next higher ledge (RIDES.wave11); the water then
//                     falls back TIDE_BACK px. The ledges climb faster than the water for a hero who keeps going.
//   L11.ring(x, y, r, fast)   a landing ring, noted by a robot's draw and painted over everybody (level11_scenery.js)
// =====================================================================================================================
{
const Math = globalThis.Math;
const S = M11.spr, blit = M8.px.blit, blitF = M8.px.blitF;
const { SEA0, SEA1, SEA_Y, CAVE0, CAVE1 } = L11;
const DIVE = 56, DIVE_MAX = 130, DIVE_CD = 36, DEEP = 42, SPEED = 1.8, BACK = SEA_Y - 10;   // BACK: where the rider stands on her back
const SEA = { boarded: false, bye: null, landed: false };
const riding = () => { const p = G.p; return p && !p.dead && p.ride && p.ride.type === 'paddles11' ? p.ride : null; };
L11.riding = riding;

// the rings painted this frame (world coordinates)
const RINGS = [];
L11.ring = (x, y, r, fast) => { if (RINGS.length < 32) RINGS.push([Math.round(x), Math.round(y), r, !!fast]); };
L11.takeRings = () => { const a = RINGS.slice(); RINGS.length = 0; RMARK = 0; return a; };
// Painting may run more than once a frame (a pause, a test drawing twice): the rings an update showed stay for every
// draw of that frame, the ones a draw added go once painted. drawBG marks, drawFront paints and cuts back to the mark.
let RMARK = 0;
L11.markRings = () => { RMARK = RINGS.length; };
L11.paintRings = () => { const a = RINGS.slice(); RINGS.length = RMARK; return a; };

function board(p) {
  if (!boardRide(p, { type: 'paddles11', v: 0, jy: 0, vy: 0, dive: 0, cd: 0, depth: 0, stroke: 0, land: null })) return;
  p.facing = 1; p.fireCd = 0;
  L11.splash(p.x, SEA_Y, 14); L11.SFX.splash(false);
  if (!SEA.boarded) {
    SEA.boarded = true;
    say('Go, Paddles!', 1.1, 1.1);
    L11.tip('ride', 'DOWN: PADDLES DIVES!  Z: HOP  X: FIRE', 220);
    L11.fact('longneck');
  }
}

L11.sea = {
  load(cp) { SEA.boarded = cp > SEA0 + 200; SEA.bye = null; SEA.landed = cp >= CAVE0 - 100; L11.slot = null; RINGS.length = 0; },
  // before the hero moves: whoever is in the sea is put on Paddles (on the jetty's end she waits; a new life falls in)
  before() {
    const p = G.p;
    if (!L11.inM11() || !p || p.dead || p.ride || G.intro) return;
    if (p.x >= SEA0 + 6 && p.x < SEA1 - 24 && p.y >= SEA_Y - 8) board(p);
  },
  update() {
    if (SEA.bye) { const b = SEA.bye; b.t++; b.x -= b.t > 40 ? 1.4 : 0; if (b.t > 260) SEA.bye = null; }
  },
  // world space, behind the hero: Paddles swimming home after the ride
  drawBehind(cx) {
    const b = SEA.bye;
    if (!b || b.x < cx - 100 || b.x > cx + W + 100) return;
    const sink = Math.max(0, b.t - 150) * 0.25;
    drawPaddles(b.x, BACK + sink, -1, Math.floor(b.t / 14) % 2, 0);
    if (b.t > 8 && b.t < 110) M8.bubble(b.x + 30, BACK - 76, 'BYE!', '#2a7c68');
  },
  hud() {
    const r = riding();
    if (!r || G.state !== 'play' && G.state !== 'pause') return;
  },
  state: SEA
};

// Paddles at (x, y = where the rider stands), facing f; the part under the water line seen dimly through it
function drawPaddles(x, y, f, k, depth) {
  const s = S.paddles(k), X = Math.round(x), Y = Math.round(y + depth);
  ctx.save(); ctx.beginPath(); ctx.rect(X - 120, Y - 100, 240, SEA_Y - (Y - 100) + 1); ctx.clip();
  blitF(s, X, Y, f);
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(X - 120, SEA_Y + 1, 240, 80); ctx.clip(); ctx.globalAlpha = 0.4;
  blitF(s, X, Y, f);
  ctx.restore();
  // foam where she meets the water
  ctx.fillStyle = 'rgba(232,250,248,0.85)';
  const w = depth > 20 ? 18 : 46;
  ctx.fillRect(X - f * 6 - w / 2, SEA_Y, w, 1); ctx.fillRect(X - f * 6 - w / 2 + 4, SEA_Y + 1, w - 8, 1);
}
L11.drawPaddles = drawPaddles;

RIDES.paddles11 = {
  help: 'DOWN: DIVE   Z: HOP   X: FIRE   UP+X: UP',
  update(p, r) {
    if (p.muzzle > 0) p.muzzle--;
    if (p.fireCd > 0) p.fireCd--;
    if (r.land) { landing(p, r); return; }
    const L = ctl('left') && !ctl('right'), Rt = ctl('right') && !ctl('left'), mv = L ? -1 : Rt ? 1 : 0;
    if (mv) p.facing = mv;
    r.v += (mv * SPEED - r.v) * 0.18;
    p.x = clamp(p.x + r.v, Math.max(G.cam.x + 14, SEA0 + 8), G.cam.x + W - 14);
    p.vx = r.v;
    if (mv && G.t % 18 === 0) r.stroke ^= 1;
    // the dive
    if (r.cd > 0) r.cd--;
    if (r.dive > 0) {
      // Down held keeps her under, up to DIVE_MAX frames in all (review 2026-12: a dive pressed when a ring or the dots
      // appeared surfaced before the robot landed); she then needs a longer breath
      r.under = (r.under || 0) + 1;
      if (r.dive <= 12 && ctl('down') && r.under < DIVE_MAX - 12) r.dive = 13;
      r.dive--;
      p.inv = Math.max(p.inv, 2);                                          // under water: nothing reaches them
      const t = DIVE - r.dive;
      r.depth = t < 10 ? DEEP * t / 10 : r.dive < 10 ? DEEP * r.dive / 10 : DEEP;
      if (r.dive % 7 === 0) G.parts.push({ type: 'spark', x: p.x + rand(-8, 8), y: SEA_Y - 1, vx: 0, vy: -0.5, g: 0, life: 10, max: 10, size: 1, c: '#d8f6f4' });
      if (r.dive === 0) { r.cd = r.cdMax = DIVE_CD + Math.max(0, Math.round((r.under - DIVE) / 2)); r.under = 0; r.depth = 0; L11.splash(p.x, SEA_Y, 12); L11.SFX.splash(false); }
    } else if (ctl('down') && r.cd <= 0 && r.jy <= 0) {
      r.dive = DIVE; r.under = 0; L11.splash(p.x, SEA_Y, 14); L11.SFX.splash(true);
      if (L11.tip) L11.tip('dove', 'UNDER WATER NOTHING CAN HURT YOU!', 140);
    }
    // the hop
    if (ctlTap('jump') && r.jy <= 0 && r.dive <= 0) { r.vy = 3.6; r.jy = 0.01; Snd.jump(); }
    if (r.jy > 0) {
      if (!ctl('jump') && r.vy > 1.8) r.vy = 1.8;
      r.jy += r.vy; r.vy -= 0.22;
      if (r.jy <= 0) { r.jy = 0; r.vy = 0; L11.splash(p.x, SEA_Y, 6); }
    }
    p.y = BACK - r.jy; p.onGround = r.jy <= 0; p.onPlat = null; p.crouch = false;
    // the hero's own weapon (no shot from under the water)
    p.aim = ctl('up') ? 'up' : 'fwd';
    const wp = weaponOf(p.weapon);
    if (r.dive <= 0 && ((ctlTap('fire') && p.fireCd <= (wp.tapCd ?? 4)) || (ctl('fire') && p.fireCd <= 0))) shoot(p);
    // the far shore: she puts the hero on the rock
    if (p.x >= SEA1 - 20 && r.dive <= 0) { r.land = { t: 0, x0: p.x, y0: p.y }; r.v = 0; p.facing = 1; }
  },
  box: (p, r) => r.dive > 0 ? { x: p.x - 8, y: SEA_Y + 20, w: 16, h: 8 } : { x: p.x - 11, y: p.y - 31, w: 22, h: 31 },
  draw(p, r, hero) {
    const bob = r.dive > 0 || r.jy > 0 ? 0 : Math.round(Math.sin(p.t / 14) * 1.2);
    const lx = r.land ? r.land.x0 : p.x;
    drawPaddles(lx, BACK + bob, r.land ? 1 : p.facing, r.stroke, r.depth);
    const show = r.dive > 0 || !(p.inv > 0 && Math.floor(p.inv / 3) % 2);
    if (!show) return;
    const pose = r.land || r.jy > 0 ? 'jump' : 'idle', hy = Math.round(p.y + bob + r.depth);
    const opts = { pose, t: p.t, aim: p.aim, weapon: p.weapon, muzzle: p.muzzle };
    if (r.depth > 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(p.x - 40, hy - 60, 80, SEA_Y - (hy - 60)); ctx.clip();
      drawHero(HEROES[hero], p.x, hy, p.facing, opts); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(p.x - 40, SEA_Y, 80, 60); ctx.clip(); ctx.globalAlpha = 0.35;
      drawHero(HEROES[hero], p.x, hy, p.facing, opts); ctx.restore();
    } else drawHero(HEROES[hero], p.x, hy, p.facing, opts);
  },
  hurt(p, r) {
    if (r.dive > 0 || r.land) return;
    p.hearts--;
    G.shake = Math.max(G.shake, 4);
    if (p.hearts <= 0) {
      exitRide(p, false);
      p.dead = 1; p.vy = -4.5; p.vx = -0.8; p.rot = 0; p.knife = 0; p.muzzle = 0;
      Snd.die();
    } else { p.inv = DIFF.safe(110); Snd.hurt(); }
  },
  hud(r) {
    text('PADDLES', 131, 8, '#8be0a8');
    const ready = r.dive <= 0 && r.cd <= 0;
    // a down arrow and DIVE, with a bar that fills while she gets her breath back
    R(131, 22, 5, 2, '#ffffff'); R(132, 24, 3, 1, '#ffffff'); R(133, 25, 1, 1, '#ffffff'); R(133, 19, 1, 3, '#ffffff');
    text(r.dive > 0 ? 'DIVING' : 'DIVE', 140, 20, ready ? '#ffffff' : r.dive > 0 ? '#5ad0ff' : '#7a8aa0');
    const u = r.dive > 0 ? 1 - (r.under || 0) / DIVE_MAX : r.cd > 0 ? 1 - r.cd / (r.cdMax || DIVE_CD) : 1;
    R(184, 22, 40, 3, '#1a2a3a'); R(184, 22, Math.round(40 * u), 3, r.dive > 0 ? '#5ad0ff' : ready ? '#8be0a8' : '#3a6a5a');
  }
};
// she puts the hero on the rock of the cave: an arc of 30 frames, then he is on his feet; she swims home
function landing(p, r) {
  const q = r.land, T = 30, tx = CAVE0 + 26, ty = groundAt(tx);
  q.t++;
  const u = Math.min(1, q.t / T);
  p.x = q.x0 + (tx - q.x0) * u; p.y = q.y0 + (ty - q.y0) * u - 34 * 4 * u * (1 - u);
  p.onGround = false;
  if (q.t >= T) {
    exitRide(p, false);
    p.x = tx; p.y = ty; p.vy = 0; p.onGround = true; p.inv = Math.max(p.inv, 30);
    SEA.bye = { x: q.x0, t: 0 }; SEA.landed = true;
    dust(p.x, p.y, 6);
    say('Thank you, Paddles!', 1.1, 1.1);
    G.texts.push({ x: p.x, y: p.y - 46, s: 'THANK YOU, PADDLES!', t: 90, c: '#8be0a8' });
    addScore(1000, p.x, p.y - 30);
  }
}

// the long-neck waiting at the jetty for the hero (gone once he rides her)
PROP_TYPES.paddles11 = {
  box: () => null, hit() {},
  update(o) { if (SEA.boarded || riding()) o.dead = true; },
  draw(o) {
    const k = Math.floor(G.t / 30) % 2, bob = Math.round(Math.sin(G.t / 16) * 1.5);
    drawPaddles(o.x, BACK + bob, -1, k, 0);
    if (Math.floor(G.t / 20) % 2) arrow(o.x - 4, BACK - 40 + bob);
    const p = G.p;
    if (p && p.x > o.x - 260) M8.bubble(o.x + 44, BACK - 80 + bob, 'HOP ON!', '#2a7c68');
  }
};
function arrow(x, y) {
  x = Math.round(x); y = Math.round(y);
  ctx.fillStyle = '#1a1a26'; ctx.fillRect(x - 3, y - 9, 7, 7); ctx.fillRect(x - 6, y - 3, 13, 3); ctx.fillRect(x - 4, y, 9, 2); ctx.fillRect(x - 2, y + 2, 5, 2);
  ctx.fillStyle = '#ffe066'; ctx.fillRect(x - 2, y - 8, 5, 6); ctx.fillRect(x - 5, y - 2, 11, 2); ctx.fillRect(x - 3, y, 7, 2); ctx.fillRect(x - 1, y + 2, 3, 1);
}

// ---------------------------------------------------------------------------------------------------------------------
// THE TIDE
// ---------------------------------------------------------------------------------------------------------------------
const TIDE_LOW = 268, TIDE_RISE = 0.024, TIDE_BACK = 34, TIDE_END = CAVE1 - 160;
const TIDE = { y: TIDE_LOW, warned: false };
L11.tideY = () => TIDE.y;
const lockOn = () => G.locks.some(l => l.active && !l.done);
// the next ledge the wave puts the hero on: the first place ahead at least 10 px higher than his, else a little ahead
function nextLedge(x) {
  const y0 = groundAt(x);
  for (let d = 24; d < 420; d += 4) { const gx = x + d; if (gx > G.cam.x + W - 20) break; if (groundAt(gx) <= y0 - 10) return gx + 18; }
  return Math.min(x + 60, G.cam.x + W - 30);
}
L11.tide = {
  load(cp) { TIDE.y = TIDE_LOW; TIDE.warned = cp > CAVE0 + 300; },
  update() {
    if (!L11.inM11()) return;
    const p = G.p;
    const inCave = !!p && p.x >= CAVE0 && p.x < TIDE_END;
    if (!inCave || !p || G.intro) { TIDE.y = Math.min(TIDE_LOW, TIDE.y + 0.6); return; }
    if (p.dead) return;
    if (p.inv > 150) TIDE.y = Math.max(TIDE.y, groundAt(p.x) + 40);   // a new life: the water is well below him
    if (!lockOn() && !(p.ride && p.ride.type === 'wave11')) TIDE.y -= TIDE_RISE;
    TIDE.y = Math.max(TIDE.y, groundAt(p.x) - 4);                      // it never stands over a hero it has not caught
    if (!TIDE.warned && TIDE.y < groundAt(p.x) + 30) { TIDE.warned = true; L11.tip('tide', 'THE TIDE IS COMING IN: KEEP CLIMBING!', 190); }
    if (!p.ride && p.onGround && TIDE.y <= p.y + 0.5 && p.inv <= 0) {
      hurtPlayer();
      if (!p.dead) {
        const tx = nextLedge(p.x);
        boardRide(p, { type: 'wave11', t: 0, x0: p.x, y0: p.y, tx, ty: groundAt(tx) });
        p.inv = Math.max(p.inv, 100);
        G.texts.push({ x: p.x, y: p.y - 40, s: 'SPLASH!', t: 60, c: '#b8f0dc' });
      }
      L11.splash(p.x, p.y, 20, ['#ffffff', '#b8f0dc', '#66ccba']); L11.SFX.splash(true);
      TIDE.y += TIDE_BACK;
    }
  },
  state: TIDE
};
// the wave that lifts a caught hero onto the next ledge (36 frames)
RIDES.wave11 = {
  update(p, r) {
    r.t++;
    const u = Math.min(1, r.t / 36);
    p.x = r.x0 + (r.tx - r.x0) * u; p.y = r.y0 + (r.ty - r.y0) * u - 40 * 4 * u * (1 - u);
    if (r.t % 3 === 0) L11.splash(p.x, p.y + 4, 2, ['#ffffff', '#b8f0dc']);
    if (r.t >= 36) { exitRide(p, false); p.x = r.tx; p.y = r.ty; p.vy = 0; p.onGround = true; }
  },
  box: p => ({ x: p.x - 8, y: p.y - 30, w: 16, h: 30 }),
  draw(p, r, hero) {
    drawHero(HEROES[hero], p.x, p.y, 1, { pose: 'jump', t: p.t, aim: 'fwd', weapon: p.weapon });
    ctx.fillStyle = 'rgba(184,240,220,0.8)'; ctx.fillRect(Math.round(p.x) - 12, Math.round(p.y) + 1, 24, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(Math.round(p.x) - 8, Math.round(p.y), 16, 1);
  },
  hurt() {},
  hud() { text('WHOOSH!', 131, 8, '#b8f0dc'); }
};
}
