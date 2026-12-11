'use strict';
var L11 = L11 || {};
// =====================================================================================================================
// Mission 11: PREHISTORIC SEAS (LEVELS[10]). A stand-alone adventure after Winter Toy Works.
// A storm woke an old Oggle lab on a lost island. Its robot sea creatures put the island's babies in cages. Ines or
// Mathias free them on TURTLE BEACH, RIDE THE LONG-NECK (Paddles, a plesiosaur) across the open sea, climb THE SEA
// CAVE before the tide and stop the ROBO-MEGALODON in MEGALODON LAGOON.
//
// This file: the level data, the hook wiring and the level rules:
//   - hearts: L11.robotDown(e, cx, cy): a robot beaten while the hero is on the last heart leaves one, at most one
//     every 20 seconds (the rule of Missions 8 and 10)
//   - the tips (one yellow line over the hero, each said once per try), the TRUE FACT cards, the music by area
// The sea ride and the cave's tide: level11_rides.js. The robots and the babies: level11_enemies.js. The boss:
// level11_boss.js. The picture: level11_scenery.js. The tunes: level11_music.js. Sprites: level11_kit.js.
// Everything in the block is private except what hangs on L11.
// =====================================================================================================================
{
const Math = globalThis.Math;
// the sea: from SEA0 to SEA1 the ground is the water's surface (SEA_Y); the hero rides Paddles there
const SEA0 = 1992, SEA1 = 4440, SEA_Y = 226;
const CAVE0 = 4456, CAVE1 = 6300, LAGOON = 6300, BOSS_AT = 6640, END = 7120;
const LOCK1 = 760, LOCK2 = 3100, LOCK3 = 5360;
const SECTIONS = [
  { x: 0, name: 'AREA 1: TURTLE BEACH' },
  { x: SEA0, name: 'AREA 2: RIDE THE LONG-NECK' },
  { x: CAVE0, name: 'AREA 3: THE SEA CAVE' },
  { x: LAGOON, name: 'FINAL AREA: MEGALODON LAGOON' }
];
// the ground. The beach's dunes, the jetty rock (1840..1980) Paddles waits beside, the sea, the cave's ledges that
// climb away from the tide, the lagoon's rocks with a sand bar between them (the boss's screen: 6640..7120)
const TERR = [
  [0, 226], [240, 226], [320, 232], [700, 232], [760, 222], [900, 222], [960, 232], [1400, 232], [1460, 224],
  [1600, 224], [1660, 232], [1800, 232], [1840, 214], [1980, 214], [SEA0, SEA_Y],
  [SEA1, SEA_Y], [CAVE0, 214],
  [4900, 214], [4940, 200], [5300, 200], [5340, 186], [5700, 186], [5740, 172], [6100, 172], [6200, 200], [6260, 214],
  [6820, 214], [6840, 228], [6940, 228], [6960, 214], [END, 214]
];

const SEAS = {
  mission: 'MISSION 11', title: 'PREHISTORIC SEAS', end: END, heroStart: 110, freedLabel: 'ANIMALS FREED',
  music: 'turtlebeach', bossMusic: 'megalodon', clearMusic: 'victory', startText: 'MISSION 11 START!', startSay: 'Mission eleven, start!',
  briefFrom: 'LOST ISLAND CALLING', briefNote: 'A SEA ADVENTURE',
  briefGuide: ['SEA GUIDE', 'PADDLES: DOWN DIVES UNDER', 'A RING SHOWS WHERE IT LANDS'],
  sections: SECTIONS,
  terrain: TERR,
  plats: [],
  spawns: [
    // AREA 1: one new robot at a time. A Clawbot alone, then the first Rolly alone, the lock (Clawbots from both
    // sides, two Rollys), then a Clawbot on the last dune and a Rolly with two Clawbots before the jetty
    { t: 'clawbot', x: 440 }, { t: 'rolly', x: 640, cd: 30 },
    { t: 'clawbot', x: 1340 }, { t: 'rolly', x: 1540 }, { t: 'clawbot', x: 1700, cd: 40 }, { t: 'clawbot', x: 1760, cd: 90 },
    // AREA 2 (the sea): a mine, the first Snapjaw alone, the first Skipper pair alone, a mine; after the lock the
    // three together, one after the other
    { t: 'mine11', x: 2280 }, { t: 'snapjaw', x: 2450 }, { t: 'skipper', x: 2780, pair: 0 }, { t: 'skipper', x: 2800, pair: 1 },
    { t: 'mine11', x: 2980 },
    { t: 'mine11', x: 3660 }, { t: 'snapjaw', x: 3760 }, { t: 'skipper', x: 4000, pair: 0 }, { t: 'skipper', x: 4020, pair: 1 },
    { t: 'mine11', x: 4140 }, { t: 'snapjaw', x: 4260 },
    // AREA 3 (the cave): a Clamp alone, the first Ironjaw alone, then both with Clawbots; the lock; then a Clamp and a
    // Clawbot (the lock's Ironjaws are the last)
    { t: 'clamp11', x: 4640 }, { t: 'ironjaw', x: 4800 }, { t: 'clawbot', x: 4980 }, { t: 'clamp11', x: 5080 }, { t: 'ironjaw', x: 5200 },
    { t: 'clamp11', x: 5900 }, { t: 'clawbot', x: 6080 },
    // the lagoon's shore before the boss
    { t: 'clawbot', x: 6420 }, { t: 'clamp11', x: 6560 }
  ],
  locks: [
    { at: LOCK1, waves: [
      { t: 'clawbot', side: 1, d: 20 }, { t: 'clawbot', side: -1, d: 100 }, { t: 'rolly', side: 1, d: 250 },
      { t: 'clawbot', side: 1, d: 400 }, { t: 'rolly', side: 1, d: 580 }, { t: 'clawbot', side: -1, d: 600 }
    ] },
    { at: LOCK2, waves: [
      { t: 'snapjaw', side: 1, d: 30 }, { t: 'mine11', side: 1, d: 160 },
      { t: 'skipper', side: 1, d: 260, pair: 0 }, { t: 'skipper', side: 1, d: 274, pair: 1 },
      { t: 'snapjaw', side: -1, d: 440 }, { t: 'mine11', side: 1, d: 560 }
    ] },
    { at: LOCK3, waves: [
      { t: 'ironjaw', side: 1, d: 30 }, { t: 'clawbot', side: -1, d: 140 }, { t: 'clawbot', side: 1, d: 300 },
      { t: 'rolly', side: 1, d: 460 }, { t: 'ironjaw', side: -1, d: 640 }
    ] },
    { at: BOSS_AT, boss: true, waves: [{ t: 'megalodon', side: 1, d: 70 }] }
  ],
  // eight babies in Oggle cages (on the beach a turtle, on a raft at sea a long-neck or an ichthyosaur)
  pows: [
    { x: 300, item: 'H', kind: 'turtle11' }, { x: 1120, item: 'heart', kind: 'turtle11' }, { x: 1720, item: 'S', kind: 'turtle11' },
    { x: 2620, item: 'heart', kind: 'longneck11' }, { x: 3560, item: 'B', kind: 'ichthy11' }, { x: 4200, item: 'heart', kind: 'ichthy11' },
    { x: 5160, item: 'H', kind: 'longneck11' }, { x: 5960, item: 'heart', kind: 'turtle11' }
  ],
  props: [
    { k: 'shell11', x: 190, item: 'coin' }, { k: 'shell11', x: 560, item: 'heart' }, { k: 'shell11', x: 1260, item: 'heart' },
    { k: 'shell11', x: 1900, item: 'heart' }, { k: 'paddles11', x: SEA0 + 34 },
    { k: 'barrel11', x: 2720, item: 'heart' }, { k: 'barrel11', x: 3880, item: 'heart' },
    { k: 'shell11', x: 4600, item: 'heart' }, { k: 'shell11', x: 5250, item: 'coin' }, { k: 'shell11', x: 5820, item: 'heart' },
    { k: 'shell11', x: 6240, item: 'heart' }, { k: 'shell11', x: 6520, item: 'heart' }
  ],
  drawBG: cx => L11.drawBG && L11.drawBG(cx),
  drawBehind: cx => L11.drawBehind && L11.drawBehind(cx),
  drawGround: cx => L11.drawGround && L11.drawGround(cx),
  drawPlat() {},
  drawFront: cx => L11.drawFront && L11.drawFront(cx),
  drawOverlay: cx => L11.drawOverlay && L11.drawOverlay(cx),
  drawHUD() { if (L11.sea) L11.sea.hud(); paintFact(); },
  menuBG: () => L11.menuBG && L11.menuBG(),
  preview(x, y, w, h) { if (L11.card) L11.card(x, y, w, h); },
  pauseHint: 'FREE THE BABIES. YELLOW EYES MEAN: WATCH OUT!',
  beforePlayerUpdate() { if (L11.sea) L11.sea.before(); },
  update() {
    if (L11.bakeSome && !G.intro && G.t % 4 === 0) L11.bakeSome(1);
    if (L11.sea) L11.sea.update();
    if (L11.tide) L11.tide.update();
    tips();
    facts();
    musicByArea();
  },
  load(cp) {
    ST.heartAt = -PITY; ST.tip = null; ST.fact = null; ST.factQ = [];
    for (const q of ST.line) delete ST.said[q.id];             // a tip that was still waiting in line is due again
    ST.line = [];
    if (!cp) { ST.said = {}; ST.facts = {}; }
    if (L11.sea) L11.sea.load(cp);
    if (L11.tide) L11.tide.load(cp);
    if (L11.sceneWarm) L11.sceneWarm();
  },
  intro: null
};
LEVELS.push(SEAS);
L11.level = SEAS;
Object.assign(L11, { SEA0, SEA1, SEA_Y, CAVE0, CAVE1, LAGOON, BOSS_AT, END, LOCK1, LOCK2, LOCK3, SECTIONS });

const PITY = 1200;                      // frames of play between two hearts for a hero on the last one
const ST = { heartAt: -PITY, tip: null, line: [], said: {}, fact: null, factQ: [], facts: {} };
const inM11 = () => LV === SEAS;
L11.inM11 = inM11;
L11.atSea = x => inM11() && x >= SEA0 && x < SEA1;
L11.inCave = x => inM11() && x >= CAVE0 && x < CAVE1;

// ---------------------------------------------------------------------------------------------------------------------
// Hearts: a robot beaten while the hero is on the last heart leaves one, at most one every PITY frames of play
// (the boss gives his own with a shorter wait: level11_boss.js)
// ---------------------------------------------------------------------------------------------------------------------
L11.robotDown = function (e, cx, cy, gap = PITY) {
  const p = G.p;
  if (!inM11() || !p || p.dead || p.hearts !== 1 || G.time - ST.heartAt < gap) return;
  ST.heartAt = G.time;
  dropItem('heart', cx, Math.min(cy, groundAt(cx) - 12), 0);
};

// ---------------------------------------------------------------------------------------------------------------------
// Tips (as Mission 10): one yellow line over the hero's head on a dark plate, each said once per try from the start.
// A line is left alone for TIP_READ frames before another may take its place; a tip for something that happens once
// (tip() called from outside) waits in line meanwhile, a tip for something on the screen is asked again later.
// ---------------------------------------------------------------------------------------------------------------------
const TIP_READ = 100;
const tipBusy = () => !!ST.tip && ST.tip.t > 1 && ST.tip.t0 - ST.tip.t < TIP_READ;
function showTip(s, t) {
  const p = G.p, cam = G.cam.x;
  if (ST.tip) { const i = G.texts.indexOf(ST.tip); if (i >= 0) G.texts.splice(i, 1); }   // the old tip goes at once: two never overlap
  ST.tip = { x: 0, y: 84, s, t, t0: t, c: '#ffe066', sx: clamp((p ? p.x : cam + 200) + 30 - cam, s.length * 3 + 8, W - s.length * 3 - 8) };
  ST.tip.x = cam + ST.tip.sx;
  G.texts.push(ST.tip);
}
L11.paintTip = function (cx) {
  const t = ST.tip;
  if (!t || t.t <= 0 || !G.texts.includes(t)) return;
  const x = t.x - cx, y = t.y, w = t.s.length * 6 - 1, k = clamp(Math.min(t.t0 - t.t, t.t) / 8, 0, 1);
  ctx.fillStyle = 'rgba(8,16,34,' + (0.7 * k).toFixed(2) + ')';
  ctx.fillRect(Math.round(x - w / 2) - 4, Math.round(y) - 3, w + 8, 13);
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) text(t.s, x + dx, y + dy, '#000000', 1, 'center', null);
  text(t.s, x, y, t.c, 1, 'center', null);
};
function tip(id, s, t = 170) {
  if (ST.said[id]) return false;
  ST.said[id] = true;
  if (tipBusy()) ST.line.push({ id, s, t }); else showTip(s, t);
  return true;
}
L11.tip = tip;
function tips() {
  if (ST.tip) { if (ST.tip.t > 1 && G.texts.includes(ST.tip)) { ST.tip.x = G.cam.x + ST.tip.sx; ST.tip.y = 84; } else ST.tip = null; }
  const p = G.p;
  if (!p || p.dead || G.intro) return;
  if (tipBusy()) return;
  if (ST.line.length) { const q = ST.line.shift(); showTip(q.s, q.t); return; }
  const cam = G.cam.x, due = id => !ST.said[id];
  const seen = (t, f) => G.enemies.some(e => e.type === t && e.active && !e.dead && e.x > cam + 8 && e.x < cam + W - 8 && (!f || f(e)));
  if (due('ring') && G.enemies.some(e => e.ring && e.state === 'warn' && e.active && !e.dead)) tip('ring', 'IT LANDS ON THE RING: MOVE AWAY!');
  else if (due('skip') && seen('skipper', e => e.state === 'warn')) tip('skip', 'SKIPPERS JUMP THE DOTS: PRESS DOWN TO DIVE!');
  else if (due('claw') && seen('clawbot')) tip('claw', 'CLAWS UP? STEP BACK, THEN SHOOT!');
  else if (due('rolly') && seen('rolly')) tip('rolly', 'ROLLY ROLLS: JUMP OVER IT!');
  else if (due('mine') && seen('mine11')) tip('mine', 'SHOOT THE MINES FROM FAR AWAY!');
  else if (due('clam') && seen('clamp11')) tip('clam', 'SHOOT THE PEARL WHEN THE CLAM OPENS!');
  else if (due('free') && G.pows.some(o => o.state === 'tied' && o.x > cam + 40 && o.x < cam + W - 40)) tip('free', 'FREE THE BABIES! TOUCH OR SHOOT THE CAGE');
  else if (due('jetty') && !p.ride && p.x > SEA0 - 200 && p.x < SEA0) tip('jetty', 'PADDLES IS WAITING: HOP ON HER BACK!');
}

// ---------------------------------------------------------------------------------------------------------------------
// TRUE FACT cards: each freed baby, and the first time each sea robot is met, tells one true thing about the animal
// it is (or copies). The card sits at the top of the screen for FACT_T frames; the game does not stop. Facts were
// checked against museum and encyclopaedia pages (tools/m11/notes.md lists the sources). Once per try each.
// ---------------------------------------------------------------------------------------------------------------------
const FACT_T = 330;
const FACTS = {
  turtle: ['SEA TURTLES SWAM IN THE SEA', 'WHEN DINOSAURS LIVED ON LAND!'],
  hatch: ['BABY SEA TURTLES HATCH ON THE BEACH', 'AND CRAWL STRAIGHT TO THE SEA.'],
  longneck: ['PLESIOSAURS LIKE PADDLES SWAM', 'WITH FOUR BIG FLIPPERS.'],
  ichthy: ['ICHTHYOSAURS LOOKED LIKE DOLPHINS,', 'BUT THEY WERE REPTILES!'],
  ichthy2: ['ICHTHYOSAUR MUMS DID NOT LAY EGGS:', 'THEIR BABIES WERE BORN ALIVE!'],
  snapjaw: ['MOSASAURS WERE GIANT SEA LIZARDS.', 'THEY WERE NOT DINOSAURS!'],
  rolly: ['AMMONITES HAD COILED SHELLS. THEY WERE', 'COUSINS OF SQUID AND OCTOPUS.'],
  ironjaw: ['DUNKLEOSTEUS HAD NO TEETH:', 'IT BIT WITH SHARP BONY PLATES.'],
  megalodon: ['MEGALODON TEETH WERE UP TO 18 CM:', 'LONGER THAN YOUR HAND!'],
  mixed: ['THESE ANIMALS LIVED MILLIONS OF YEARS', 'APART. ONLY A GAME PUTS THEM TOGETHER!']
};
L11.FACTS = FACTS;
function fact(id, t = FACT_T) {
  if (!FACTS[id] || ST.facts[id]) return false;
  ST.facts[id] = true;
  ST.factQ.push({ id, T: t });
  return true;
}
L11.fact = fact;
function facts() {
  if (ST.fact) { if (G.state === 'play' && ++ST.fact.t >= ST.fact.T) ST.fact = null; return; }
  if (ST.factQ.length && G.state === 'play' && !(G.banner && G.banner.t > 0) && !(G.big && G.big.t > 0)) { const q = ST.factQ.shift(); ST.fact = { id: q.id, T: q.T, t: 0 }; Snd.tone('triangle', 880, 1320, 0.12, 0.05); Snd.tone('triangle', 1320, 1760, 0.12, 0.05, 0.12); }
  const cam = G.cam.x;
  // a robot's fact, the first time one is on the screen
  for (const [t, id] of [['snapjaw', 'snapjaw'], ['rolly', 'rolly'], ['ironjaw', 'ironjaw']]) if (!ST.facts[id] && G.enemies.some(e => e.type === t && e.active && !e.dead && e.x > cam + 20 && e.x < cam + W - 20 && e.state !== 'swim')) fact(id);
}
// the card, at the top of the screen under the panels (the boss bar is hidden while the boss shows its fact), sliding in
function paintFact() {
  const f = ST.fact;
  if (!f || G.state !== 'play' && G.state !== 'pause') return;
  const L = FACTS[f.id], k = clamp(Math.min(f.t, f.T - f.t) / 12, 0, 1), y = Math.round(-40 + k * 76);
  const w = Math.max(L[0].length, L[1].length) * 6 + 34, x = Math.round(W / 2 - w / 2);
  ctx.fillStyle = 'rgba(6,20,40,0.86)'; ctx.fillRect(x, y, w, 36);
  ctx.fillStyle = '#ffe066'; ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + 35, w, 1); ctx.fillRect(x, y, 1, 36); ctx.fillRect(x + w - 1, y, 1, 36);
  ctx.fillStyle = '#3aa8b8'; ctx.fillRect(x + 1, y + 1, w - 2, 9);
  text('TRUE FACT!', x + 6, y + 2, '#ffffff', 1, 'left');
  // a little book
  ctx.fillStyle = '#fff6de'; ctx.fillRect(x + w - 16, y + 2, 5, 6); ctx.fillRect(x + w - 10, y + 2, 5, 6); ctx.fillStyle = '#e24a40'; ctx.fillRect(x + w - 11, y + 2, 1, 7);
  text(L[0], x + w / 2, y + 13, '#ffffff', 1, 'center');
  text(L[1], x + w / 2, y + 24, '#ffe066', 1, 'center');
}
L11.factOn = () => !!ST.fact;

// One tune per area; the boss's tune and the victory are left alone
function musicByArea() {
  if (G.state !== 'play') return;
  const x = G.cam.x + W / 2, want = x >= CAVE0 && x < LAGOON ? 'seacave' : x >= SEA0 - 120 && x < CAVE0 ? 'longneck' : x >= LAGOON ? 'longneck' : 'turtlebeach';
  const cur = Music.track, ours = [TRACKS.turtlebeach, TRACKS.longneck, TRACKS.seacave];
  if (TRACKS[want] && cur !== TRACKS[want] && ours.includes(cur)) Music.play(want);
}
}
