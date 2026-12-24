// Link scenes (src/scenes.js, cut scenes batch 1): node tools/audit/scenes-test.mjs
// For every scene (into Missions 2, 3, 4, 6, 7, 10, 11 and 12), entered after the win, from CHOOSE MISSION (startMission) and from
// CONTINUE: the fire keys never end it before its last shot has played, an Enter held over from the screen before is
// ignored, Enter after 30 frames jumps to the last shot and a second Enter starts the mission, untouched it reaches its
// held picture, the mission under it is the one startMission builds (one loadLevel), captions follow the reading rule,
// two runs paint the same pixels, nothing flashes. Then the two new openings and Mission 5's HE GOT AWAY! moment.
import { boot } from '../mission4/runtime.mjs';
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (c) console.log('ok   ' + m); else { fails++; console.log('FAIL ' + m); } };
const HTML = process.env.RR_HTML || null;
const ALL = [[1, 'MISSION 2'], [2, 'MISSION 3'], [3, 'MISSION 4'], [5, 'MISSION 6'], [6, 'MISSION 7'], [9, 'MISSION 10'], [10, 'MISSION 11'], [11, 'MISSION 12']];
// ONLY=2,3 checks the scenes into Missions 2 and 3 alone (four such runs side by side are quicker than one)
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean).map(Number), SC = ONLY.length ? ALL.filter(([i]) => ONLY.includes(i + 1)) : ALL;
const lum = g => { const d = g.canvas.getContext('2d').getImageData(0, 0, 480, 270).data, L = new Float32Array(480 * 270); for (let i = 0; i < L.length; i++) L[i] = (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255; return L; };
const tap = (g, k) => { g.step(1, [k]); g.step(1, []); };
function enterScene(i, how, hold = false) {
  const g = boot(1, HTML), G = g.get('G');
  g.run('var __loads=0;{const l0=loadLevel;loadLevel=function(){__loads++;return l0.apply(this,arguments);};}');
  if (how === 'win') { g.run(`devStart({level:${i},x:LEVELS[${i - 1}].end-100,god:true});toWin()`); g.step(130); g.run('__loads=0'); if (hold) g.step(1, ['enter']); else tap(g, 'enter'); }
  else { g.run(`G.hero=0;G.state='missions';__loads=0;startMission(${i})`); g.step(1, hold ? ['enter'] : []); }
  return { g, G };
}
for (const [i, name] of SC) {
  // the words: at most 44 characters a line, two lines, white words <= frames / 30
  {
    const g = boot(1, HTML), d = g.run(`SCENES.defs[${i}]`);
    for (const [k, s] of d.shots.entries()) {
      const white = [].concat(typeof s.line === 'function' ? s.line(0) : s.line || []);
      const words = white.join(' ').split(/\s+/).filter(Boolean).length;
      ok(white.length + (s.order ? 1 : 0) <= 2 && white.concat(s.order ? [s.order] : []).every(l => l.length <= 44) && words <= s.frames / 30,
        `scene into ${name}, shot ${k + 1}: ${words} words in ${s.frames} frames, lines of 44 characters at most`);
    }
    ok(d.shots.length <= 3 && g.run(`SCENES.total(SCENES.defs[${i}])`) <= 540, `scene into ${name}: three shots and 9 s at most`);
  }
  for (const how of ['win', 'menu']) {
    // the fire keys, every 8 frames, never end a shot before the last one has played out; then a fresh press does
    let { g, G } = enterScene(i, how);
    const S = () => g.run('STORY.scene()'), total = g.run(`SCENES.total(SCENES.defs[${i}])`);
    ok(S() && S().i === i && g.run('__loads') === 1, `${how}: the scene into ${name} plays over its mission, built once (${g.run('__loads')} loadLevel)`);
    let f = 0;
    while (S() && f < total + 40) { g.step(8); f += 8; if (f % 2) g.step(1, ['fire']); else { g.run(f % 3 ? 'pressed.KeyZ=true' : 'pressed.Space=true'); g.step(1); } f++; }
    ok(f >= total, `${how}: X, Z and Space never cut it short (it ran ${f} of ${total} frames)`);
    ok(!S() && G.level === i && G.state === 'play', `${how}: a fresh fire press once the last shot has played starts ${name}`);
    // an Enter held over from the screen before is ignored; Enter at 31 jumps to the last shot; Enter 31 later: go
    ({ g, G } = enterScene(i, how, true));
    g.step(40, ['enter']); g.run('pressed.Enter=true'); g.step(1, ['enter']);
    ok(g.run('STORY.scene()')?.shot === 0, `${how}: an Enter held from the screen before does nothing`);
    g.step(1); tap(g, 'enter');
    const st = g.run('STORY.scene()');
    ok(st && st.shot === g.run(`SCENES.defs[${i}].shots.length`) - 1 && st.t <= 2, `${how}: Enter jumps to the START of the last shot`);
    g.step(10); tap(g, 'enter');
    ok(!!g.run('STORY.scene()'), `${how}: Enter in the last shot's first 30 frames does not start yet`);
    g.step(31); tap(g, 'enter');
    ok(!g.run('STORY.scene()') && G.level === i, `${how}: Enter on the held picture starts the mission`);
    ok(g.errors.length === 0, `${how}: no errors (${g.errors.slice(0, 1)})`);
  }
  // untouched: the held picture comes by itself; two runs give the same pixels; no flash (big swings in brightness)
  {
    const a = enterScene(i, 'menu'), b = enterScene(i, 'menu'), total = a.g.run(`SCENES.total(SCENES.defs[${i}])`);
    let heldAt = -1, same = true, prev = null, runs = [], on = false;
    for (let f = 1; f <= total + 30; f++) {
      a.g.step(1); b.g.step(1);
      if (heldAt < 0 && a.g.run('STORY.scene()?.held')) heldAt = f;
      a.g.run('draw()'); b.g.run('draw()');   // both paint every frame: Mission 2's sparkles move on as they are painted
      const L = lum(a.g);
      if (f % 60 === 0) { const M = lum(b.g); for (let k = 0; k < L.length; k += 7) if (Math.abs(L[k] - M[k]) > 0.002) { same = false; break; } }
      // a flash: a 60 x 60 block (3600 px) whose mean brightness jumps by a tenth of white in one frame; count the jumps
      const B = []; for (let by = 0; by < 4; by++) for (let bx = 0; bx < 8; bx++) { let m = 0; for (let y = by * 60 + 15; y < by * 60 + 75; y += 2) for (let x = bx * 60; x < bx * 60 + 60; x += 2) m += L[y * 480 + x]; B.push(m / 900); }
      if (prev) for (let k = 0; k < B.length; k++) if (Math.abs(B[k] - prev[k]) >= 0.1) runs.push(f);
      prev = B;
    }
    ok(heldAt > 0 && heldAt <= total + 10, `scene into ${name}: the held picture by itself at frame ${heldAt} (scene ${total})`);
    ok(same, `scene into ${name}: two runs paint the same pixels`);
    let most = 0; for (const s of runs) most = Math.max(most, new Set(runs.filter(x => x >= s && x < s + 60)).size);
    ok(most <= 6, `scene into ${name}: no flashing: at most 6 jumps of brightness (3 flashes) in a second (most ${most}; at ${runs.join(',')})`);
  }
}
// the openings of Missions 10 and 11: they play after the scene, the hero ends on the start spot, Enter skips
for (const i of [9, 10]) {
  for (const skip of [false, true]) {
    const { g, G } = enterScene(i, 'menu');
    g.step(40); tap(g, 'enter'); g.step(40); tap(g, 'enter');
    ok(G.intro, `Mission ${i + 1}: the new opening plays after the scene`);
    const x0 = g.run(`LEVELS[${i}].heroStart`);
    if (skip) { g.step(30); tap(g, 'enter'); }
    let f = 0; while (G.intro && f < 400) { g.step(1); f++; }
    ok(!G.intro && Math.abs(G.p.x - x0) <= 3 && !G.p.hidden && G.big && /START/.test(G.big.s), `Mission ${i + 1}: ${skip ? 'Enter skips' : 'the opening ends'} (${f} frames) with the hero on the start spot and ${G.big && G.big.s}`);
    g.step(40); ok(G.banner && /AREA 1/.test(G.banner.s) && g.errors.length === 0, `Mission ${i + 1}: then the area's name, no errors`);
  }
}
// Mission 5: HE GOT AWAY! inside the boss's ending
{
  const g = boot(5, HTML), G = g.get('G');
  g.start(5, 6200, 0, true); g.run('dbg.god=true');
  let b; for (let i = 0; i < 900 && !(b = G.enemies.find(e => e.type === 'megaoggle' && e.state !== 'intro')); i++) g.step(1);
  g.step(60); let guarded = true;
  g.run('(e=>{e.inv=false;e.hp=1;damageEnemy(e,5)})(G.enemies.find(e=>e.type==="megaoggle"))');
  let f = 0, esc = -1; while (G.state !== 'win' && f < 1000) { g.step(1); f++; if (esc < 0 && b.escT != null) esc = f; if (esc > 0 && G.state === 'play' && !(G.winT > 0)) guarded = false; }
  ok(esc > 0, 'Mission 5: the escape plays once MEGA OGGLE is down');
  ok(G.state === 'win' && f - esc <= 210 + 160 + 10, `Mission 5: the win screen comes ${f - esc} frames after MEGA OGGLE DOWN! (was 210, now at most 160 more)`);
  ok(guarded, 'Mission 5: the win timer runs all through it (nothing can hurt the hero)');
  ok(g.errors.length === 0, 'Mission 5: no errors (' + g.errors.slice(0, 1) + ')');
}
// STORY.scenes = false: the old briefing card for every mission
{
  const g = boot(1, HTML);
  g.run('STORY.scenes=false;G.state="missions";startMission(9)'); g.step(5);
  ok(g.run('!!STORY.briefing()&&!STORY.scene()'), 'STORY.scenes = false: the briefing card again');
}
console.log(fails ? fails + ' of ' + n + ' checks FAILED' : 'ALL OK (' + n + ' checks)');
process.exit(fails ? 1 : 0);
