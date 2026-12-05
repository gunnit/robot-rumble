// What a player meets, mission by mission: node tools/m10/variety.mjs   (RR_GAME = the game folder)
// For every mission: its areas, the kinds of robot in each (placed ones and those of the locked screens), the props
// and the pickups. Read from the level data, so a robot that a script puts in (a boss's helpers) is not counted.
// Made on 2026-12-05 to answer "is there a good variety in Mission 10?": tools/m10/notes.md, "Variety".
import { boot } from '../mission4/runtime.mjs';
const game = boot(1, null), g = game.get, LEVELS = g('LEVELS');
const out = [];
LEVELS.forEach((L, i) => {
  if (!L || !L.sections) return;
  const secs = L.sections.map(s => s.x).concat([L.end || 1e9]);
  const bySec = L.sections.map(() => ({ sp: {}, lk: {} }));
  const secOf = x => { let k = 0; for (let j = 0; j < L.sections.length; j++) if (x >= L.sections[j].x) k = j; return k; };
  for (const s of L.spawns || []) { const b = bySec[secOf(s.x)].sp; b[s.t] = (b[s.t] || 0) + 1; }
  for (const l of L.locks || []) { if (l.boss) continue; const b = bySec[secOf(l.at)].lk; for (const w of l.waves || []) b[w.t] = (b[w.t] || 0) + 1; }
  const types = new Set(); bySec.forEach(b => { Object.keys(b.sp).forEach(t => types.add(t)); Object.keys(b.lk).forEach(t => types.add(t)); });
  const props = {}; for (const p of L.props || []) props[p.k] = (props[p.k] || 0) + 1;
  const pows = {}; for (const p of L.pows || []) pows[(p.kind || 'pow') + ':' + p.item] = (pows[(p.kind || 'pow') + ':' + p.item] || 0) + 1;
  console.log(`\n== ${i + 1} ${L.title}  end ${L.end}  sections ${L.sections.length}  plats ${(L.plats || []).length}  locks ${(L.locks || []).filter(l => !l.boss).length}  enemy types ${types.size}: ${[...types].join(', ')}`);
  L.sections.forEach((s, j) => console.log(`   ${s.name} [${s.x}..${secs[j + 1]}]  spawns ${JSON.stringify(bySec[j].sp)}  lock ${JSON.stringify(bySec[j].lk)}`));
  console.log('   props ' + JSON.stringify(props));
  console.log('   pows ' + JSON.stringify(pows));
});
