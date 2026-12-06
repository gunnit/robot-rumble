import assert from 'node:assert/strict';
import { boot } from '../mission4/runtime.mjs';

const game = boot(1, process.env.RR_HTML || null);
const G = game.get('G'), coop = game.get('CoopGame'), ground = game.get('groundAt');
const keys = game.get('keys'), pressed = game.get('pressed'), update = game.get('update'), draw = game.get('draw');
const ebox = game.get('ebox'), enemyTypes = game.get('ENEMY_TYPES');
const codes = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyZ', 'KeyX', 'KeyC', 'Enter'];
const LEFT = 1, RIGHT = 2, UP = 4, DOWN = 8, JUMP = 16, FIRE = 32, BOMB = 64, ENTER = 128;
let lastGuest = 0;

function tick(host = 0, guest = 0, paint = false) {
  for (const [i, code] of codes.entries()) {
    const held = !!(host & (1 << i));
    if (held && !keys[code]) pressed[code] = true;
    keys[code] = held;
  }
  coop.setInput(guest, guest & ~lastGuest);
  lastGuest = guest;
  update();
  for (const key in pressed) delete pressed[key];
  if (paint) draw();
}

game.run(`const capturedLabels = [], drawLabel = text;
  text = function(label, ...args) {
    capturedLabels.push(String(label));
    return drawLabel(label, ...args);
  };`);
function labels() {
  game.run('capturedLabels.length = 0; draw()');
  return Array.from(game.get('capturedLabels'));
}
function checkHeroLabels() {
  const messages = labels();
  for (const name of ['INES', 'MATHIAS']) assert.ok(messages.includes(name), 'HUD names ' + name);
}
function advanceFromVictory(nextLevel) {
  assert.equal(G.state, 'win');
  const before = G.score;
  for (let i = 0; i < 136; i++) tick();
  const messages = labels();
  assert.ok(messages.some(s => s.includes('INES') && s.includes('MATHIAS')));
  const prompt = nextLevel === 1 ? 'INES: PRESS ENTER FOR VIGO HILLS' : 'INES: ENTER TO REPLAY BOTH MISSIONS';
  assert.ok(messages.includes(prompt), 'Victory card displays the next action');
  tick(FIRE, JUMP);
  assert.equal(G.state, 'win', 'Combat buttons leave the victory screen open');
  tick(ENTER);
  tick();
  assert.equal(G.state, 'play');
  assert.ok(coop.active && G.p2 && G.p !== G.p2);
  assert.equal(G.level, nextLevel);
  assert.equal(G.score, nextLevel === 0 ? 0 : before);
  assert.equal(G.hero, 0);
  assert.equal(G.lives, 3);
  assert.deepEqual([G.p.hearts, G.p2.hearts], [3, 3]);
}
function playIntro(skip = false) {
  assert.ok(G.intro, 'Vigo opens with its house cutscene');
  let ticks = 0;
  while (G.intro && ticks < 460) {
    tick(skip && ticks === 20 ? ENTER : 0, 0, ticks % 50 === 0);
    ticks++;
  }
  assert.ok(!G.intro);
  assert.ok(skip ? ticks < 120 : ticks > 270);
  assert.ok(!G.p.hidden && !G.p2.hidden && Math.abs(G.p.x - G.p2.x) > 8, 'Both heroes emerge separately');
  checkHeroLabels();
}
function pilot(slot, frame) {
  const p = slot ? G.p2 : G.p, buddy = slot ? G.p : G.p2;
  if (p.dead || G.intro) return 0;
  if (buddy.dead && !G.lives && p.onGround && G.winT === 0) return DOWN;
  const visible = G.enemies.filter(e => e.active && !e.dead && !e.dying && e.state !== 'dying' &&
    e.x >= G.cam.x - 4 && e.x <= G.cam.x + 480);
  const target = visible.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
  const dx = target ? target.x - p.x : 480;
  const box = target && ebox(target);
  const hits = y => box && y >= box.y && y <= box.y + box.h;
  const up = target && enemyTypes[target.type].flying && Math.abs(dx) < 27 && target.y < p.y - 28;
  const crouch = p.onGround && !p.ride && !up && !hits(p.y - 19) && hits(p.y - 11);
  const turn = target && Math.abs(dx) > 2 && p.facing !== (dx < 0 ? -1 : 1);
  // Mathias closes in while Ines covers him from her firing line.
  const approach = slot ? Math.abs(dx) > 18 : !hits(p.y - 19) && !crouch && Math.abs(dx) > 17;
  const phase = frame + (slot ? 18 : 0);
  let mask = FIRE;
  if (!target || turn || (!up && approach)) mask |= dx < 0 ? LEFT : RIGHT;
  if (up) mask |= UP;
  if (crouch) mask |= DOWN;
  if (!crouch && phase % 49 < 11) mask |= JUMP;
  if (target && phase % 84 === 0) mask |= BOMB;
  const parked = G.props.find(o => o.k === 'tractor' && !o.dead && o.armed && Math.abs(o.x - p.x) < 85);
  if (parked && !p.ride && !buddy.ride) return FIRE | (parked.x < p.x ? LEFT : RIGHT);
  return mask;
}

function playMission(level) {
  const sections = new Set(), riders = new Set(), gear = new Set(), bosses = new Set();
  for (let frame = 0; frame < 26000; frame++) {
    sections.add(G.section);
    for (const [i, p] of [G.p, G.p2].entries()) {
      if (p.ride) riders.add(i ? 'Mathias' : 'Ines');
      if (p.weapon !== 'pistol') gear.add(p.weapon);
    }
    for (const e of G.enemies) if (e.active && enemyTypes[e.type].boss) bosses.add(e.type);
    if (G.state === 'win') {
      assert.equal(sections.size, level === 0 ? 4 : 5);
      assert.ok(bosses.size > 0);
      assert.equal(G.freed.size, 7);
      if (level === 1) {
        assert.ok(bosses.has('megabear'));
        assert.ok(gear.has('shotgun'));
        assert.ok(riders.size > 0, 'A teammate boarded the tractor');
      }
      console.log(JSON.stringify({ mission: level + 1, frames: frame, score: G.score, freed: G.freed.size,
        riders: [...riders], gear: [...gear], bosses: [...bosses], continues: G.continues }));
      return G.score;
    }
    if (G.state === 'over') tick(G.overT < 566 && frame % 45 === 0 ? ENTER : 0);
    else tick(pilot(0, frame), pilot(1, frame), frame % 20 === 0);
  }
  throw new Error('Pilot timed out in mission ' + (level + 1) + ', section ' + G.section + ', camera x ' + G.cam.x);
}

coop.start();
const jungleScore = playMission(0);
advanceFromVictory(1);
playIntro();
assert.ok(playMission(1) > jungleScore);
advanceFromVictory(0);
checkHeroLabels();
assert.equal(G.checkpoint, 0);

// Focused checks after the full run through both bosses above.
game.get('toWin')();
advanceFromVictory(1);
playIntro(true);
G.cam.x = 350;
G.enemies = [];
const dog = G.pows.find(o => o.kind === 'dog');
function place(p, x) {
  p.x = x;
  p.y = ground(x);
}
place(G.p, 395);
place(G.p2, dog.x - 2);
for (let i = 0; i < 105; i++) tick();
assert.ok(G.freed.has(dog.id));
assert.equal(G.p2.weapon, 'shotgun', 'Mathias receives the rescued dog’s reward');
assert.equal(G.p.weapon, 'pistol');

G.checkpoint = 2850;
G.lives = 0;
for (const p of [G.p, G.p2]) {
  p.inv = 0;
  p.hearts = 1;
  game.get('hurtPlayer')(p);
}
for (let i = 0; i < 170; i++) tick();
assert.equal(G.state, 'over');
tick(ENTER);
assert.equal(G.state, 'play');
assert.equal(G.level, 1);
assert.equal(G.cam.x, 2850);
assert.deepEqual([G.p.hearts, G.p2.hearts, G.lives, G.continues], [3, 3, 3, 1]);
checkHeroLabels();
const tractor = G.props.find(o => o.k === 'tractor' && !o.dead);
assert.ok(tractor);
place(G.p, G.cam.x + 30);
place(G.p2, tractor.x - 42);
for (let i = 0; i < 24; i++) tick(0, RIGHT);
for (let i = 0; i < 45; i++) tick();
assert.equal(G.p2.ride?.type, 'tractor');
assert.equal(G.p.ride, null);
const footX = G.p.x, tractorX = G.p2.x, shells = G.p2.ride.shells;
for (let i = 0; i < 20; i++) tick(0, RIGHT | FIRE | (i === 1 ? BOMB : 0));
assert.ok(G.p2.x > tractorX + 3 && Math.abs(G.p.x - footX) < 3, 'Only the guest drives');
assert.ok(G.p2.ride.shells < shells, 'Mathias fires the cannon');
tick();
tick(0, DOWN | JUMP);
tick();
assert.equal(G.p2.ride, null);
coop.stop();
assert.deepEqual(game.errors, []);
assert.deepEqual(game.warnings, []);
console.log('PASS: shared campaign, score, replay, rewards, checkpoint and guest tractor controls.');
