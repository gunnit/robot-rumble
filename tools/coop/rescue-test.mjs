import assert from 'node:assert/strict';
import { boot } from '../mission4/runtime.mjs';

const game = boot(1, process.env.RR_HTML || null);
const G = game.get('G'), coop = game.get('CoopGame'), hurt = game.get('hurtPlayer');
const step = (n, actions = []) => game.step(n, actions);
game.run("const drawn = []; const paintText = text; text = function(s, ...args) { drawn.push(String(s)); return paintText(s, ...args); }");
function labels() { game.run('drawn.length = 0; draw()'); return Array.from(game.get('drawn')); }
function start() {
  game.input([]); coop.start();
  G.enemies = []; G.pows = []; G.props = [];
  for (const lock of G.locks) lock.done = true;
}
function knockOut(p) { p.inv = 0; p.hearts = 1; hurt(p); }
function crouch(guest, ticks) {
  coop.setInput(guest ? 8 : 0, 0);
  step(ticks, guest ? [] : ['down']);
}

for (const guestHelps of [false, true]) {
  start();
  const fallen = guestHelps ? G.p : G.p2, buddy = guestHelps ? G.p2 : G.p;
  assert.ok(labels().filter(s => s === 'MATHIAS').length >= 2, 'name marker and HUD at spawn');
  G.lives = 0; knockOut(fallen);
  // The downed hero lies behind the one-way camera.
  G.cam.x = 900; buddy.x = 1080; step(160);
  assert.ok(fallen.x < G.cam.x && fallen.dead);
  assert.ok(labels().includes((guestHelps ? 'MATHIAS' : 'INES') + ' HOLD DOWN'));

  crouch(guestHelps, 24); assert.ok(labels().includes('CALLING'));
  coop.setInput(0, 0); step(1); assert.equal(coop.rescueProgress, 0, 'release resets rescue');
  crouch(guestHelps, 24); step(1, ['pause']); step(90);
  assert.equal(G.state, 'pause'); assert.ok(fallen.dead); assert.equal(coop.rescueProgress, 0);
  step(1, ['pause']); step(1);
  crouch(guestHelps, 24); coop.clearInput(); game.input([]); step(1);
  assert.equal(coop.rescueProgress, 0, 'lost connection clears the partial rescue');
  crouch(guestHelps, 59); assert.ok(fallen.dead && coop.rescueProgress > 0.9);
  crouch(guestHelps, 1);
  const returned = guestHelps ? G.p : G.p2;
  assert.notEqual(returned, fallen);
  assert.equal(returned.dead, 0); assert.equal(returned.hearts, 2);
  assert.ok(Math.abs(returned.x - buddy.x) < 30 && returned.inv > 0 && returned.nameUntil > G.t);
  assert.equal(G.lives, 0); assert.ok(G.texts.some(t => t.s === 'TEAM SAVE!'));
  assert.equal(coop.rescueProgress, 0);
}

start(); G.lives = 1; knockOut(G.p2); crouch(false, 80);
assert.ok(G.p2.dead); assert.equal(coop.rescueProgress, 0, 'spare revives take priority');
step(32); assert.equal(G.p2.hearts, 3); assert.equal(G.lives, 0);
knockOut(G.p2); crouch(false, 30); knockOut(G.p); step(115);
assert.equal(G.state, 'over'); assert.equal(coop.rescueProgress, 0);
G.checkpoint = 1600; step(40); step(1, ['enter']);
assert.equal(G.state, 'play'); assert.equal(G.cam.x, 1600);
assert.equal(G.p.hearts, 3); assert.equal(G.p2.hearts, 3); assert.equal(G.lives, 3);

start(); G.lives = 0; knockOut(G.p2); G.winT = 160; crouch(false, 112);
assert.equal(G.p2.hearts, 3, 'a victory already secured brings both heroes back');
assert.equal(coop.rescueProgress, 0); assert.equal(G.lives, 0);
coop.stop(); assert.equal(G.p2, null);
assert.deepEqual(game.errors, []); assert.deepEqual(game.warnings, []);
console.log('PASS: both teammates can call a rescue, interrupted calls clear, normal revives and checkpoint retries work.');
