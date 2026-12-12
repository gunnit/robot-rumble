// Checks for the fixes from the second review (2026-12). Run: node tools/review2/fixes-test.mjs
// (RR_GAME is not needed: the runtime loads src/ through src/manifest.json)
import { boot } from '../mission4/runtime.mjs';
let fails = 0;
const ok = (c, s) => { console.log((c ? 'ok   ' : 'FAIL ') + s); if (!c) fails++; };

// story screens: X (fire) does not skip a card before 3 s; Enter always does
{
  const e = boot(1), g = e.get, pressed = g('pressed'), storyKey = g('storyKey');
  pressed.KeyX = true;
  ok(!storyKey(50), 'story card: X at 0.8 s does not skip');
  ok(storyKey(200), 'story card: X after 3.3 s goes on');
  delete pressed.KeyX; pressed.Enter = true;
  ok(storyKey(5), 'story card: Enter goes on at once');
  delete pressed.Enter;
}

// Mission 11: Down held keeps Paddles under longer than a tap
{
  const e = boot(1), g = e.get, G = g('G');
  g('devStart')({ level: 11, x: 1900, god: true }); e.step(10);
  for (let i = 0; i < 400 && !(G.p.ride && G.p.ride.type === 'paddles11'); i++) e.step(1, ['right']);
  e.step(60, ['right']);
  let held = 0; for (let i = 0; i < 200; i++) { e.step(1, ['down']); if (G.p.ride.dive > 0) held++; else if (held) break; }
  e.step(150);
  let tap = 1; e.step(1, ['down']); for (let i = 0; i < 200; i++) { e.step(1, []); if (G.p.ride.dive > 0) tap++; else break; }
  ok(held > 110 && tap < 70, `Mission 11: a held dive lasts ${held} frames, a tapped one ${tap}`);
  ok(!e.errors.length, 'Mission 11: no errors');
}

// Mission 1: a hero who runs past a freed prisoner still gets its gift (the H.M.G. before the crab)
{
  const e = boot(1), g = e.get, G = g('G');
  g('devStart')({ level: 1, x: 4380, god: true }); e.step(10);
  e.step(300, ['right']);
  ok(G.p.weapon === 'hmg', `Mission 1: the running hero has the prisoner's gift (${G.p.weapon})`);
}

// Mission 5: a continue in the BIG SAUCER fight starts in its arena
{
  const e = boot(1), g = e.get, G = g('G');
  g('devStart')({ level: 5, x: 4300 });
  const lk = () => G.locks.find(l => l.at === 4400);
  for (let i = 0; i < 600 && !lk().active; i++) e.step(1, ['right']);
  e.step(5);
  G.lives = 1; G.p.hearts = 1; G.p.inv = 0; g('hurtPlayer')();
  for (let i = 0; i < 400 && G.state !== 'over'; i++) e.step(1);
  e.step(30); e.step(1, ['enter']); e.step(5);
  ok(G.cam.x >= 4400 && lk().active, `Mission 5: the continue starts at the saucer's arena (camera ${Math.round(G.cam.x)})`);
}

console.log(fails ? fails + ' FAILED' : 'ALL OK');
process.exit(fails ? 1 : 0);
