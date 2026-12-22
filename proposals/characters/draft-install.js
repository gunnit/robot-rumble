'use strict';
// PROPOSAL DRAFT: puts the repainted characters into the running game, for the screenshots of sheet.mjs only.
{
  const X = CHR.robots, S = ENEMY_TYPES, oldSoldier = S.soldier.draw;
  drawHero = CHR.drawHero;
  drawPlayer = (p = G.p, hero = G.hero) => {
    if (p.ride) { RIDES[p.ride.type].draw(p, p.ride, hero); return; }
    if (p.hidden) return;
    CHR.shadow(p.x, p.onPlat ? p.onPlat.y : groundAt(p.x), 9, Math.max(0, groundAt(p.x) - p.y));
    if (p.inv > 0 && !p.dead && !p.steady && Math.floor(p.inv / 3) % 2) return;
    const pose = p.dead ? 'jump' : p.crouch ? 'crouch' : !p.onGround ? 'jump' : p.vx ? 'run' : 'idle';
    drawHero(HEROES[hero], p.x, p.y, p.facing, { pose, t: p.t, vy: p.vy, aim: p.aim, weapon: p.weapon, muzzle: p.muzzle, knife: p.knife, rot: p.dead ? p.rot : 0 });
  };
  S.soldier.draw = e => {
    CHR.shadow(e.x, e.y, 9); X.drawSoldier(e);
    if (e.state !== 'aim') return;
    // the same red charge and '!' as in src/level1.js
    const k = clamp(1 - e.st / L1K.SOLDIER_AIM, 0, 1), on = e.st % 8 < 4, r = 2 + Math.round(k * 3), x = Math.round(e.x) + 20 * e.facing, y = Math.round(e.y) - 16;
    ctx.fillStyle = 'rgba(255,70,50,' + (on ? 0.55 : 0.3) + ')'; circ(x, y, r + 2); ctx.fillStyle = on ? '#ffffff' : '#ff8a80'; circ(x, y, r); ctx.fillStyle = on ? '#ff8a80' : '#ff3b30'; circ(x, y, Math.max(1, r - 2));
    if (e.st % 10 < 7) text('!', Math.round(e.x) + 1, Math.round(e.y) - 49, '#ff3b30', 1, 'center');
  };
  S.drone.draw = X.drawDrone;
  S.tank.draw = e => { const h = e.hitT; e.hitT = 0; CHR.shadow(e.x, e.y, 40); X.drawTank(e); e.hitT = h; L1M.ramTells(e); };
  S.cratecopter.draw = X.drawCopter;
  S.ziptail.draw = e => { CHR.shadow(e.x, e.y, 9); X.drawZiptail(e); };
  S.corny.draw = e => { CHR.shadow(e.x, e.y, 14); X.drawCorny(e); };
}
