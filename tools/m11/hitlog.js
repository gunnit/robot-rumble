// --extra for the harness: prints every hit the hero takes (frame, place, section, hearts left, the robots near him
// and their states), every new area, the boss's states, and every 600 frames what is on the screen and the lock.
(() => {
  const orig = hurtPlayer;
  hurtPlayer = function () {
    const p = G.p, was = p.hearts, wasDead = p.dead;
    orig();
    if (G.p.hearts === was && G.p.dead === wasDead) return;
    const near = G.enemies.filter(e => e.active && !e.dead && Math.abs(e.x - p.x) < 200).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x)).slice(0, 3).map(e => e.type + ':' + e.state + '@' + Math.round(e.x - p.x)).join(' ');
    const eb = G.eb.filter(b => Math.hypot(b.x - p.x, b.y - (p.y - 16)) < 40).map(b => b.k).join(',');
    console.log('LOG HIT f=' + G.time + ' x=' + Math.round(p.x) + ' sec=' + G.section + ' hearts=' + G.p.hearts + (p.ride ? ' ride=' + p.ride.type : '') + ' tide=' + Math.round(L11.tideY()) + ' | ' + near + (eb ? ' | eb ' + eb : ''));
  };
  const up = updatePlay; let sec = -1, last = '';
  updatePlay = function () {
    up();
    if (!G.p) return;
    if (G.section !== sec) { sec = G.section; console.log('LOG AREA f=' + G.time + ' section ' + sec + ' x=' + Math.round(G.p.x)); }
    const k = G.enemies.find(e => e.type === 'megalodon');
    if (k) { const s = k.state; if (s !== last) { console.log('LOG MEG f=' + G.time + ' ' + s + ' hp=' + k.hp + ' x=' + Math.round(k.x - G.cam.x) + ' hero=' + Math.round(G.p.x - G.cam.x)); last = s; } }
    if (G.time % 600 === 0) {
      const lk = G.locks.find(l => l.active && !l.done);
      console.log('LOG NOW f=' + G.time + ' x=' + Math.round(G.p.x) + ' cam=' + Math.round(G.cam.x) + (lk ? ' lock@' + lk.at + ' t=' + lk.t + ' q=' + lk.queue.length : '') + ' | ' + G.enemies.filter(e => !e.dead && e.active).map(e => e.type + ':' + e.state + '@' + Math.round(e.x - G.cam.x) + (e.lock ? 'L' : '')).join(' '));
    }
  };
})();
