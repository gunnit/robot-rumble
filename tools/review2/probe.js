// Harness extra (sim) for the second review (2026-12): one JSON line per run with what a designer wants to see.
//   node tools/harness/harness.mjs sim --level N --seed S --extra tools/m8/jitter.js --extra tools/review2/probe.js
// The line is a console.warn starting with RV2 (the harness lists it under "warnings"):
//   sec    [[section, seconds at entry], ...]
//   locks  [{ at, boss, start, secs }]            every camera lock, with how long it took
//   kills  { type: n }                             robots beaten, by type
//   hits   [{ t, x, sec, ride, near, shots }]      every hit that cost something (a heart, a life, a ride's pip)
//   line   [[t, x, robots on screen, hearts, lives], ...]  every 5 s: the pace of the run
//   quiet  the longest stretch (s) on foot outside locks with no robot on screen, and where it began
//   boss   { type, hp, secs, weapon, hearts }      the last boss lock: what the hero carried in, how long it took
//   freed, pows, deaths, continues, weaponTime { weapon: seconds }
// A run that ends without a win prints the same line at every GAME OVER (the last one is the furthest).
(() => {
  const R = { sec: [], locks: [], kills: {}, hits: [], line: [], quiet: { secs: 0, x: 0, t: 0 }, boss: null, weaponTime: {}, deaths: 0 };
  const T = () => +(G.time / 60).toFixed(1);
  const onScreen = () => G.enemies.filter(e => e.active && !e.dead && e.x > G.cam.x - 10 && e.x < G.cam.x + W + 10).length;
  const kE = killEnemy;
  killEnemy = function (e) { R.kills[e.type] = (R.kills[e.type] || 0) + 1; return kE.apply(this, arguments); };
  const hP = hurtPlayer;
  let depth = 0;   // a ride's own hurt() may call hurtPlayer again (Mission 4's scuba): count the outer call only
  hurtPlayer = function () {
    const p = G.p; if (!p || depth) return hP.apply(this, arguments);
    const h0 = p.hearts, d0 = p.dead, r0 = p.ride ? (p.ride.pips ?? p.ride.armour ?? p.ride.hp ?? null) : null, x0 = p.x, ride = p.ride ? p.ride.type : null;
    const near = G.enemies.filter(e => e.active && !e.dead).map(e => ({ t: e.type, s: e.state || e.mode || '', d: Math.round(Math.hypot(e.x - p.x, e.y - p.y)) }))
      .sort((a, b) => a.d - b.d).slice(0, 2).map(n => n.t + '/' + n.s + '@' + n.d).join(',');
    const shots = G.eb.filter(b => Math.hypot(b.x - p.x, b.y - (p.y - 15)) < 34).map(b => b.k || (b.owner && b.owner.type) || '?').join(',');
    depth++; let r; try { r = hP.apply(this, arguments); } finally { depth--; }
    const q = G.p, r1 = q.ride ? (q.ride.pips ?? q.ride.armour ?? q.ride.hp ?? null) : null;
    if (q.hearts < h0 || (!d0 && q.dead) || (r0 != null && (r1 == null || r1 < r0))) {
      R.hits.push({ t: T(), x: Math.round(x0), sec: G.section, ride, near, shots });
      if (!d0 && q.dead) R.deaths++;
    }
    return r;
  };
  const start = {}, done = new Set();
  let sec = -1, quietFrom = -1, quietX = 0, lastLine = -1, lastState = '', bossLock = null;
  const emit = () => {
    R.freed = G.freed ? G.freed.size : 0; R.pows = LV.pows ? LV.pows.length : 0; R.continues = G.continues;
    R.missed = LV.pows ? LV.pows.map((o, i) => i).filter(i => !G.freed.has(i)).map(i => Math.round(LV.pows[i].x)) : [];
    R.state = G.state; R.x = G.p ? Math.round(G.p.x) : 0; R.t = T();
    const wt = {}; for (const k in R.weaponTime) wt[k] = Math.round(R.weaponTime[k]);
    console.warn('RV2' + JSON.stringify({ ...R, weaponTime: wt }));
  };
  const up = update;
  update = function () {
    const r = up.apply(this, arguments);
    if (G.state !== lastState) { if (G.state === 'over' || G.state === 'win') emit(); lastState = G.state; }
    if (G.state !== 'play' || !G.p || !G.locks || G.intro) return r;
    const p = G.p, t = T();
    if (G.section !== sec) { sec = G.section; R.sec.push([sec, t]); }
    for (const l of G.locks) {
      if (l.active && start[l.at] == null) {
        start[l.at] = G.time;
        if (l.boss) { bossLock = l; R.boss = { at: l.at, weapon: p.weapon, hearts: p.hearts, lives: G.lives, start: t }; }
      }
      if (l.done && start[l.at] != null && !done.has(l.at)) { done.add(l.at); R.locks.push({ at: l.at, boss: !!l.boss, start: +(start[l.at] / 60).toFixed(1), secs: +((G.time - start[l.at]) / 60).toFixed(1) }); }
    }
    if (bossLock && R.boss && R.boss.type == null) {
      const b = G.enemies.find(e => e.lock === bossLock && ENEMY_TYPES[e.type] && ENEMY_TYPES[e.type].boss);
      if (b) { R.boss.type = b.type; R.boss.hp = b.max || b.hp; }
    }
    if (G.winT && R.boss && R.boss.secs == null) R.boss.secs = +((G.time - start[R.boss.at]) / 60).toFixed(1);
    R.weaponTime[p.weapon] = (R.weaponTime[p.weapon] || 0) + 1 / 60;
    const locked = G.locks.some(l => l.active && !l.done), n = onScreen();
    if (!locked && !p.ride && !p.dead && n === 0 && !G.winT) { if (quietFrom < 0) { quietFrom = G.time; quietX = p.x; } }
    else if (quietFrom >= 0) { const s = (G.time - quietFrom) / 60; if (s > R.quiet.secs) R.quiet = { secs: +s.toFixed(1), x: Math.round(quietX), t: +(quietFrom / 60).toFixed(1) }; quietFrom = -1; }
    const slot = Math.floor(G.time / 300);
    if (slot !== lastLine) { lastLine = slot; R.line.push([Math.round(t), Math.round(p.x), n, p.hearts, G.lives]); }
    return r;
  };
})();
