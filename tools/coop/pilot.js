'use strict';
// The harness drives Ines. Mathias uses only the inputs available to a real guest.
{
  const baseUpdate = update;
  window.devStart = () => CoopGame.start();
  update = function () {
    const p = G.p2;
    if (p && G.state === 'play') {
      const nearby = G.enemies.filter(e => e.active && !e.dead && !e.dying && e.x >= G.cam.x && e.x <= G.cam.x + W);
      nearby.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
      const target = nearby[0], dx = target ? target.x - p.x : W;
      const aimUp = target && Math.abs(dx) < 22 && target.y < p.y - 35;
      const direction = aimUp ? 4 : dx < 0 ? 1 : 2;
      const jumpHeld = G.time % 54 < 11, jumpTap = G.time % 54 === 0;
      const grenade = G.time % 86 === 0;
      CoopGame.setInput(direction | 32 | (jumpHeld ? 16 : 0), (jumpTap ? 16 : 0) | (grenade ? 64 : 0));
    }
    baseUpdate();
  };
}
