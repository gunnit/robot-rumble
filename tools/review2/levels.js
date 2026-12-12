// Harness extra: prints every mission's structure as one console.warn line (LVL + JSON) for tools/review2/agg.mjs.
(() => { console.warn('LVL' + JSON.stringify(LEVELS.map(L => ({ mission: L.mission, title: L.title, end: L.end, sections: (L.sections || []).map(s => ({ x: s.x, name: s.name })),
  spawns: (L.spawns || []).map(s => [s.t, Math.round(s.x)]), locks: (L.locks || []).map(k => ({ at: k.at, boss: !!k.boss, waves: (k.waves || []).map(w => w.t) })),
  pows: (L.pows || []).map(p => [Math.round(p.x), p.item, p.kind || 'human']), props: (L.props || []).map(p => [p.k, Math.round(p.x), p.item || '']), music: L.music, bossMusic: L.bossMusic })))); })();
