'use strict';
// =====================================================================================================================
// Mission 13, area 4: THE HALL OF HOURS. Four doors, each into a small piece of an old mission with its own rule. ENTER
// at a door goes in, a finished room frees a friend, and each friend helps once an act in the fight with the Count
// (level13_boss.js). One friend opens the gate at the end; the others are for whoever wants them.
//   0 jungle (Mission 1)  beat the robots         1 coral (Mission 4)  float and pop the bubbles
//   2 valley (Mission 8)  step off the rings      3 roofs (Mission 12)  jump and light the lanterns
// A room is played in place: the hall's robots, props, platforms and locks are put aside (S.room.kept) and come back when it
// ends. The way out (ENTER at the door on the left) is always open.
// =====================================================================================================================
{
const Math = globalThis.Math;
const { abs, min, max, sin, round, PI } = Math;
const S = L13.s, { HALL, FLIGHT, FLOOR, tip } = L13;
const FIRST = 3;                                     // the friends follow the three townspeople in level.pows
const DOORS = [
  { name: 'ROBOT JUNGLE', friend: 'THE CAPTIVE', help: 'BEAT THE ROBOTS TO OPEN THE CAGE!', hour: 1 },
  { name: 'CORAL KINGDOM', friend: 'PADDLES', help: 'HOLD Z TO FLOAT. POP THE BUBBLES!', hour: 4 },
  { name: 'DINOSAUR VALLEY', friend: 'TOPS', help: 'STEP OFF THE RINGS! BREAK THE ROCKS!', hour: 8 },
  { name: 'SKY DRAGON', friend: 'WICK', help: 'JUMP UP AND LIGHT THE LANTERNS!', hour: 12 }
].map((d, i) => ({ ...d, i, x: HALL + 170 + i * 260, id: FIRST + i }));
const GATE = HALL + 1130;
const freed = i => G.freed.has(FIRST + i), anyFriend = () => DOORS.some(d => freed(d.i));

function enter(d) {
  const p = G.p, cx = G.cam.x;
  const kept = { enemies: G.enemies, props: G.props, pows: G.pows, locks: G.locks, items: G.items, x: p.x, plats: L13.plats.splice(0) };
  S.room = { i: d.i, d, t: 0, cx, kept, left: 0, won: 0, goals: [], rocks: [] };
  G.enemies = []; G.props = []; G.pows = []; G.items = []; G.eb = []; G.pb = []; G.grenades = [];
  G.locks = [{ at: cx, waves: [], done: false, active: true, t: 0, queue: [{ d: Infinity }] }];   // the camera stays
  p.x = cx + 60; p.y = FLOOR; p.vx = p.vy = 0; p.facing = 1; p.inv = max(p.inv, 80);
  const r = S.room, bot = (t, x, extra) => { const e = makeEnemy({ t, x: cx + x, ...extra }); e.active = true; G.enemies.push(e); };
  if (d.i === 0) { bot('penny13', 280); bot('alarmo13', 325); bot('minute13', 355); bot('sandy13', 385); L13.plats.push({ x: cx + 170, y: 180, w: 90, t: 'wood' }); }
  if (d.i === 1) { for (const [x, y] of [[130, 150], [190, 92], [250, 160], [310, 84], [370, 140], [430, 96]]) r.goals.push({ x: cx + x, y, y0: y }); bot('penny13', 340); bot('sandy13', 385); }
  if (d.i === 2) { for (const x of [170, 270, 370]) r.goals.push({ x: cx + x, y: FLOOR, hp: 5 }); }
  if (d.i === 3) {
    for (const [x, y, w] of [[110, 184, 80], [214, 148, 80], [318, 184, 80], [400, 146, 66]]) L13.plats.push({ x: cx + x, y, w, t: 'roof' });
    for (const [x, y] of [[150, 146], [254, 108], [358, 146], [432, 106], [90, 184]]) r.goals.push({ x: cx + x, y });
    bot('alarmo13', 300);
  }
  G.fade = 1; G.banner = { s: d.name, t: 130 }; tip(d.help, 260); Snd.select(); S.next = G.time + 60;
}
function leave(won) {
  const r = S.room, k = r.kept, p = G.p;
  S.room = null;
  Object.assign(G, { enemies: k.enemies, props: k.props, pows: k.pows, locks: k.locks, items: k.items, eb: [], pb: [], grenades: [], fade: 1 });
  L13.plats.length = 0; L13.setPlats();
  p.x = k.x; p.y = FLOOR; p.vx = p.vy = 0; p.inv = max(p.inv, 100); p.kb = 0;
  if (!won) { tip('COME BACK ANY TIME!', 120); return; }
  freePow({ id: r.d.id, x: p.x, y: p.y, kind: 'friend13', state: 'tied', item: null });
  G.checkpoint = HALL;
  L13.heart();
  const n = DOORS.filter(d => freed(d.i)).length;
  tip(n === 4 ? 'ALL FOUR FRIENDS! THEY WILL ALL HELP YOU!' : r.d.friend + ' WILL HELP YOU AT THE TOP!', 220);
}
function shotAt(x, y, rad) { const b = G.pb.find(b => b.life > 0 && Math.hypot(b.x - x, b.y - y) < rad); if (b) b.life = 0; return !!b || G.grenades.some(g => Math.hypot(g.x - x, g.y - y) < rad + 6); }
function room() {
  const r = S.room, p = G.p, t = ++r.t, cx = r.cx;
  G.cam.x = cx; p.x = clamp(p.x, cx + 14, cx + W - 14);
  if (r.won) { if (++r.won > 80 && !p.dead) leave(true); return; }
  if (p.dead) return;
  const touch = (g, rad) => distToBox(g.x, g.y, pbox(p)) < rad;
  if (r.i === 1) {                                   // under water: he sinks slowly and Z lifts him
    if (!p.onGround && p.vy > -1) p.vy -= p.vy > 1.4 ? 0.3 : 0.12;
    if (ctl('jump') && !p.onGround) p.vy = max(-2.1, p.vy - 0.3);
    if (p.y < 74) p.vy = max(p.vy, 0.4);
    for (const g of r.goals) { g.y = g.y0 + sin(t * 0.04 + g.x) * 8; if (!g.done && (touch(g, 9) || shotAt(g.x, g.y, 13))) { g.done = true; Snd.tone('sine', 500, 1100, 0.16, 0.14); sparks(g.x, g.y, 10, '#a8f0ff'); addScore(100, g.x, g.y - 12); } }
  } else if (r.i === 2) {                            // rocks fall on rings; three boulders to break
    if (!L13.frozen() && t % 110 === 50) { r.rocks.push({ x: p.x, t: 0 }); if (t > 500) r.rocks.push({ x: clamp(p.x + (p.x < cx + 240 ? 110 : -110), cx + 20, cx + W - 20), t: 0 }); Snd.tone('triangle', 660, 895, 0.14, 0.1); }
    for (const q of r.rocks) { q.t++; q.y = q.t < 56 ? -30 : (q.t - 56) * 9 - 30; if (q.y >= FLOOR - 12) { q.done = true; if (abs(p.x - q.x) < 22 && p.y > FLOOR - 40) hurtPlayer(); debris(q.x, FLOOR - 6, 8, '#8a6a50'); dust(q.x, FLOOR, 6); G.shake = max(G.shake, 2); Snd.noise(0.2, 0.14, 420); } }
    r.rocks = r.rocks.filter(q => !q.done);
    for (const g of r.goals) if (!g.done && (shotAt(g.x, g.y - 20, 24) || (p.knife === 9 && abs(p.x - g.x) < 30))) { g.hitT = 3; Snd.hit(); if (--g.hp <= 0) { g.done = true; boom(g.x, g.y - 16, 0.8); debris(g.x, g.y - 14, 12, '#a88060'); addScore(150, g.x, g.y - 40); } }
    for (const g of r.goals) { if (g.hitT > 0) g.hitT--; if (!g.done && abs(p.x - g.x) < 22 && p.y > g.y - 30) p.x = g.x + (p.x < g.x ? -22 : 22); }
  } else if (r.i === 3) {
    for (const g of r.goals) if (!g.done && (touch(g, 12) || shotAt(g.x, g.y, 12))) { g.done = true; Snd.tone('triangle', 740, 740, 0.4, 0.14); Snd.tone('triangle', 1110, 1110, 0.4, 0.08, 0.1); sparks(g.x, g.y, 8, '#ffd060'); addScore(100, g.x, g.y - 14); }
  }
  const won = r.i === 0 ? !G.enemies.length : r.goals.every(g => g.done);
  if (won) { r.won = 1; G.eb = []; r.rocks = []; for (const e of G.enemies) killEnemy(e); Snd.freed(); G.banner = { s: r.d.friend + ' IS FREE!', t: 90 }; return; }
  if (t > 40 && p.x < cx + 40 && pressed.Enter) leave(false);
}
// out in the hall: it scrolls both ways, and the gate waits for one friend
L13.hall = () => {
  const p = G.p;
  S.near = null;
  if (G.section !== 3 || p.dead || G.intro) return;
  if (S.room) { room(); return; }
  if (!anyFriend() && p.x > GATE - 16 && p.x < GATE + 40) { p.x = GATE - 16; L13.tip('ONE FRIEND OPENS THIS GATE. TRY A DOOR!', 90); }
  S.near = DOORS.find(d => abs(d.x - p.x) < 30 && !freed(d.i)) || null;
  if (S.near && pressed.Enter && p.onGround) enter(S.near);
};
// the camera goes back with him inside the hall, so no door is ever lost
L13.hallCam = () => { const p = G.p; if (G.section === 3 && !S.room && !p.dead && p.x - G.cam.x < 170 && G.cam.x > HALL) G.cam.x = max(HALL, G.cam.x - 4, p.x - 170); };
Object.assign(L13, { DOORS, GATE, freedFriend: freed, enterRoom: enter, leaveRoom: leave });
}
