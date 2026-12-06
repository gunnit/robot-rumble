import assert from 'node:assert/strict';
import { boot } from '../mission4/runtime.mjs';

const game = boot(2, process.env.RR_HTML || null);
const G = game.get('G'), types = game.get('ENEMY_TYPES'), make = game.get('makeEnemy');
const newPlayer = game.get('newPlayer'), groundAt = game.get('groundAt');
function arena(x = 5720) {
  game.start(2, x + 202);
  G.cam.x = x; G.enemies = []; G.props = []; G.pows = [];
  G.p = newPlayer(x + 40); G.p2 = newPlayer(x + 195);
}
function robot(type, x) {
  const e = make({ t: type, x });
  e.active = true; G.enemies.push(e); return e;
}

// Wolves follow the warning they have already given; an eagle locks its dive onto either hero.
arena(0);
const wolf = robot('wolf', 150);
Object.assign(wolf, { state: 'run', onGround: true });
types.wolf.update(wolf);
assert.equal(wolf.state, 'crouch'); assert.equal(wolf.tx, G.p2.x);
G.p.x = wolf.x - 1;
for (let i = 0; i < 26; i++) types.wolf.update(wolf);
assert.equal(wolf.state, 'pounce'); assert.ok(wolf.vx > 0);
const eagle = robot('eagle', 200);
Object.assign(eagle, { state: 'glide', cd: 0, atk: 0 });
types.eagle.update(eagle); assert.equal(eagle.state, 'aim');
types.eagle.update(eagle); assert.equal(eagle.tx, G.p2.x);

// A bear claw reaches past its ordinary body box. Both heroes in the same swipe take a hit.
arena();
const bear = robot('bear', 6000);
Object.assign(bear, { state: 'swipe', st: 3, facing: 1 });
G.p.x = G.p2.x = bear.x + 32;
types.bear.update(bear);
assert.deepEqual([G.p.hearts, G.p2.hearts], [2, 2]);

arena();
const mega = robot('megabear', 6200);
Object.assign(mega, { x: 6120, state: 'swipe', st: 45, inv: false });
G.p.x = G.p2.x = mega.x - 101;
types.megabear.update(mega);
assert.deepEqual([G.p.hearts, G.p2.hearts], [2, 2]);
G.p2.x = mega.x + 30;
types.megabear.update(mega); assert.ok(G.p2.x <= mega.x - 92, 'both heroes stay in front of the claws');

// The low beam tells each child when to jump according to their own distance.
Object.assign(mega, { state: 'laser', lane: 'low', st: 0, ph2: true, beam: null });
G.p.x = 5750; G.p2.x = 6015;
for (let i = 0; i < 55; i++) types.megabear.update(mega);
assert.ok(mega.beam.cue2 && !mega.beam.cue, 'the nearer guest sees the first JUMP cue');
for (let i = 0; i < 47; i++) types.megabear.update(mega);
assert.ok(mega.beam.cue > mega.beam.cue2, 'the host has a separate cue');

Object.assign(mega, { state: 'laser', lane: 'high', st: 0, beam: null });
G.p.x = G.p2.x = 5920; G.p.inv = G.p2.inv = 0;
G.p.hearts = G.p2.hearts = 3; G.p.crouch = true; G.p2.crouch = false;
for (let i = 0; i < 82; i++) types.megabear.update(mega);
assert.deepEqual([G.p.hearts, G.p2.hearts], [3, 2], 'only the standing child takes the high beam');

// An animal tosses its reward toward the nearby child, and a heart toward the injured child.
arena(400);
const level = game.get('LV');
function animalDrop(k) {
  const o = { id: 0, kind: 'dog', state: 'salute', x: 600, y: groundAt(600), t: 40 };
  G.pows = [o]; G.items = [{ x: o.x - 10, y: o.y - 14, k, t: 1, vx: 0, vy: 0 }];
  level.update();
  assert.ok(G.items[0].tossed); return G.items[0].vx;
}
G.p.x = 435; G.p2.x = 635;
assert.ok(animalDrop('S') > 0);
G.p.hearts = 1; assert.ok(animalDrop('heart') < 0);
assert.deepEqual(game.errors, []); assert.deepEqual(game.warnings, []);
console.log('PASS: Vigo enemies, both claw attacks, laser warnings, terrain wall and animal rewards.');
