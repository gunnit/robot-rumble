// --extra for the harness: prints every hit the hero takes (frame, place, section, hearts left, the ride and its
// health, the robots near him and their states) and every change of the King's state. tools/m10/run.sh "<args>" log
(() => {
  const orig = hurtPlayer; let last = '';
  hurtPlayer = function () {
    const p = G.p, was = p.hearts, wasDead = p.dead, ride = p.ride, rhp = ride ? ride.hp : 0, rt = ride ? ride.type : '';
    orig();
    if (G.p.hearts === was && G.p.dead === wasDead && !(ride && ride.hp !== rhp)) return;
    const near = G.enemies.filter(e => e.active && !e.dead && Math.abs(e.x - p.x) < 200).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x)).slice(0, 3).map(e => e.type + ':' + e.state + '@' + Math.round(e.x - p.x)).join(' ');
    const eb = G.eb.filter(b => Math.hypot(b.x - p.x, b.y - (p.y - 16)) < 40).map(b => b.k).join(',');
    console.log('LOG HIT f=' + G.time + ' x=' + Math.round(p.x) + ' sec=' + G.section + ' hearts=' + G.p.hearts + (rt ? ' ride=' + rt + (ride.hp != null ? ' hp=' + ride.hp : '') : '') + ' | ' + near + (eb ? ' | eb ' + eb : ''));
  };
  const up = updatePlay; let sec = -1;
  updatePlay = function () {
    up();
    if (G.section !== sec) { sec = G.section; console.log('LOG AREA f=' + G.time + ' section ' + sec + ' x=' + Math.round(G.p.x)); }
    const k = G.enemies.find(e => e.type === 'jackking');
    if (k) { const s = k.ph + ':' + k.state; if (s !== last) { console.log('LOG KING f=' + G.time + ' ' + s + ' hp=' + k.hp + ' x=' + Math.round(k.x - G.cam.x) + ' hero=' + Math.round(G.p.x - G.cam.x)); last = s; } }
  };
})();
