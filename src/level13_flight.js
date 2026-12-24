'use strict';
// =====================================================================================================================
// Mission 13, area 5: THE DRAGON'S CLIMB. The parade dragon of Mission 12 waits at the hall's balcony and flies the hero
// round the outside of the tower: the arrows fly, X fires. It stops at four chains; each one's lock has to be shot off
// (level with it) while the Count's bats come. The hero keeps his own hearts; a fallen hero comes back on the dragon.
// RIDES.dragon13 boards by itself (the balcony, or a hero who comes back in the air) and ends on the clock's terrace.
// =====================================================================================================================
{
const Math = globalThis.Math;
const { abs, min, max, sin, cos, round } = Math;
const S = L13.s, { FLIGHT, CLOCK, level } = L13;
const BOARD = FLIGHT + 128, SPEED = 1.7, SLOT = [74, 198];
const CHAINS = [FLIGHT + 260, FLIGHT + 620, FLIGHT + 980, FLIGHT + 1340];
CHAINS.forEach((at, i) => {
  const bat = (d, y, slot) => ({ t: 'clockbat13', side: 1, d, y, slot });
  level.locks.push({ at, waves: [{ t: 'chain13', side: 1, d: 10, y: [128, 92, 168, 128][i], i }, bat(60, 90, 0), ...(i > 0 ? [bat(120, 170, 1)] : []), ...(i > 1 ? [bat(300, 120, 2)] : []), ...(i > 2 ? [bat(360, 70, 0)] : [])] });
});

ENEMY_TYPES.chain13 = {
  hp: 15, armored: true, contact: 'none', edge: 60,
  make(e, o) { e.y = o.y; e.i = o.i; },
  box: e => ({ x: e.x - 15, y: e.y - 17, w: 32, h: 34 }),
  update(e) { e.x += clamp(G.cam.x + 330 - e.x, -2.6, 2.6); if (e.t === 60) L13.once('chain', 'FLY LEVEL WITH THE LOCK AND FIRE!', 240); },
  draw(e) { L13.drawChain(e); },
  onKill(e, x, y) { S.chains++; boom(x, y, 1.1); debris(x, y, 14, '#dba62e'); addScore(400, x, y - 14); Snd.clank(); L13.tip(S.chains >= 4 ? 'ALL FOUR CHAINS! TO THE CLOCK!' : 'CHAIN ' + S.chains + ' OF 4!', 130); if (S.chains === 2 || DIFF.low(G.p)) dropHeart(x); }
};
// a heart floats to him in the air
const dropHeart = x => G.eb.push({ k: 'airheart13', x, y: 120, vx: -1.5, vy: 0, life: 400, r: -1 });
EB_TYPES.airheart13 = {
  r: 1,
  update(b) { if (distToBox(b.x, b.y, pbox(G.p)) < 16 && !G.p.dead) { b.life = 0; Snd.pickup(); ITEMS.heart.collect({ x: b.x, y: b.y }, G.p); } b.vy = sin(G.time * 0.06) * 0.6 + clamp(G.p.y - b.y, -0.5, 0.5); },
  draw(b) { M8.glow(b.x, b.y, 14, '#ff8a9a', 0.4); drawHeart(round(b.x) - 7, round(b.y) - 6, 2, true); }
};

const airborne = p => p.x > BOARD && G.cam.x < CLOCK - 0.5;
L13.fly = () => {
  const p = G.p;
  if (p.dead || p.ride || G.intro || !airborne(p)) return;
  if (!boardRide(p, { type: 'dragon13', t: 0, sx: clamp(p.x - G.cam.x, 40, SLOT[1]), hold: 0 })) return;
  p.y = clamp(p.y, 90, 190);
  Snd.tone('triangle', 330, 660, 0.4, 0.14); Snd.tone('triangle', 440, 880, 0.4, 0.12, 0.16);
  L13.once('dragon', 'ARROWS: FLY   X: FIRE   C: GRENADE', 240);
};
RIDES.dragon13 = {
  help: 'ARROWS: FLY   X: FIRE', controls: ['ARROWS: FLY THE DRAGON', 'X: FIRE   C: GRENADE'],
  update(p, r, control, controlTap) {
    r.t++;
    const lock = G.locks.find(l => !l.done), end = lock ? lock.at : CLOCK;
    G.cam.x = min(end, G.cam.x + SPEED);
    r.sx = clamp(r.sx + (control('right') ? 1.9 : 0) - (control('left') ? 1.9 : 0), SLOT[0] - 40, SLOT[1]);
    if (r.sx < SLOT[0]) r.sx += 1;
    const vy = (control('down') ? 2.1 : 0) - (control('up') || control('jump') ? 2.1 : 0);
    r.vy = M8.lerp(r.vy || 0, vy, 0.25);
    p.y = clamp(p.y + r.vy + sin(r.t * 0.06) * 0.25, 78, 214); p.x = G.cam.x + r.sx;
    p.facing = 1; p.aim = 'fwd'; p.crouch = false; p.onGround = false; p.onPlat = null; p.vx = p.vy = 0;
    if (p.fireCd > 0) p.fireCd--;
    if (p.muzzle > 0) p.muzzle--;
    if ((controlTap('fire') && p.fireCd <= 4) || (control('fire') && p.fireCd <= 0)) shoot(p);
    if (controlTap('bomb') && p.bombs > 0 && G.grenades.length < 2) { p.bombs--; G.grenades.push({ x: p.x + 14, y: p.y - 18, vx: 4.4, vy: -2, b: 0, t: 0 }); Snd.throw(); }
    if (G.cam.x >= CLOCK - 0.5) {                      // the terrace in front of the clock
      exitRide(p, false); p.x = CLOCK + clamp(r.sx, 40, 150); p.y = min(p.y, 200); p.inv = max(p.inv, 90); S.waved = 200;
    }
  },
  box: p => ({ x: p.x - 9, y: p.y - 30, w: 32, h: 36 }),
  draw(p, r, hero) {
    const x = round(p.x), y = round(p.y);
    ctx.save(); ctx.translate(x + 22, 0); ctx.scale(-1, 1); L12.cast.dragon(0, y + 17, r.t, 250); ctx.restore();
    if (!(p.inv > 0 && !p.steady && Math.floor(p.inv / 3) % 2)) drawHero(HEROES[hero], p.x, p.y, 1, { pose: 'crouch', t: p.t, aim: 'fwd', weapon: p.weapon, muzzle: p.muzzle });
  },
  hurt(p) {
    p.hearts--; G.shake = max(G.shake, 4);
    if (p.hearts > 0) { p.inv = DIFF.safe(110); Snd.hurt(); return; }
    p.ride = null; p.dead = 1; p.vy = -4; p.vx = -1; p.rot = 0; p.knife = p.muzzle = 0; Snd.die();
  },
  hud() { weaponHud(); }
};
function weaponHud() { const p = G.p, w = weaponOf(p.weapon); text('DRAGON', 131, 8, '#8be0a8'); text((w.label || p.weapon) + (p.ammo > 0 ? ' ' + p.ammo : ''), 131, 20, '#ffffff'); }
Object.assign(L13, { BOARD, CHAINS });
}
