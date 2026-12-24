'use strict';
var L10 = L10 || {};
// =====================================================================================================================
// Mission 10: WINTER TOY WORKS (LEVELS[9]). A stand-alone winter adventure.
// The night before the winter fair the wind-up toys of the old Toy Works march out, wrap the village's pets up as
// presents and carry them off to the JACK-IN-THE-BOX KING. Ines or Mathias cross SNOWFALL VILLAGE, race the avalanche
// down THE SLED RUN, are shrunk to toy size in THE SHRINKING ROOM (the toy train, the paper plane) and wind the King
// down in THE MUSIC BOX HALL.
//
// This file: the level data, the hook wiring and the level rules:
//   - the sled run's ground: two points of the terrain follow the camera (L10.syncSlope), so the slope on screen stays
//     the same while the world scrolls under it: 152 at the screen's left edge, 232 at its right
//   - ice: on a patch the hero keeps part of his speed (L10.iceAt)
//   - hearts: L10.robotDown(e, cx, cy), called by every toy robot when it is beaten: one beaten while the hero is on
//     the last heart leaves a heart, at most one every 20 seconds (the King's WIND UP: every 10 seconds)
//   - the tips, the music by area, the shrink arch
// The rides and the avalanche: level10_rides.js. The robots: level10_enemies.js. The King: level10_boss.js.
// The picture: level10_scenery.js. The tunes: level10_music.js.
// Everything in the block is private except what hangs on L10.
// =====================================================================================================================
{
const Math = globalThis.Math;
const S0 = 2120, S1 = 5200, SLOPE_W = 480, TOP = 152, BOT = 232, K = (BOT - TOP) / SLOPE_W;
const ARCH_X = 5400, ROOM_X = 5470, RAIL0 = 5760, RAIL1 = 7700, HALL_X = 8300, BOSS_AT = 8420, LOCK1 = 800, LOCK3 = 6340;
const SECTIONS = [
  { x: 0, name: 'AREA 1: SNOWFALL VILLAGE' },
  { x: 2000, name: 'AREA 2: THE SLED RUN' },
  { x: 5300, name: 'AREA 3: THE SHRINKING ROOM' },
  { x: HALL_X, name: 'FINAL AREA: THE MUSIC BOX HALL' }
];
const ICE = [{ x0: 630, x1: 790 }, { x0: 1350, x1: 1570 }];
// the ground. TERR[IA] and TERR[IB] are the sled run's slope: they move with the camera (syncSlope)
const TERR = [
  [0, 230], [300, 230], [380, 226], [520, 226], [600, 232], [1000, 232], [1080, 224], [1240, 224], [1320, 232],
  [1640, 232], [1700, 222], [1760, 206], [1840, 180], [1920, 158], [1980, TOP],
  [S0, TOP], [S0 + SLOPE_W, BOT],
  [S1 + 20, BOT], [8900, BOT]
];
const IA = TERR.findIndex(q => q[0] === S0), IB = IA + 1;
const drum3 = (x, o = {}) => [0, 1, 2].map(i => ({ t: 'tindrummer', x: x + i * 24, i, ...o }));    // a row of three

const WORKS = {
  mission: 'MISSION 10', title: 'WINTER TOY WORKS', end: 8900, heroStart: 110, freedLabel: 'PETS RESCUED',
  music: 'toyvillage', bossMusic: 'jackking', clearMusic: 'victory', startText: 'MISSION 10 START!', startSay: 'Mission ten, start!',
  // the briefing (story.js): the radio's name, a note, and three lines in place of a clue
  briefFrom: 'SNOWFALL VILLAGE CALLING', briefNote: 'A WINTER ADVENTURE',
  briefGuide: ['TOY GUIDE', 'SLED: Z JUMPS, DOWN DUCKS', 'TOY TRAIN: C BLOWS THE WHISTLE'],
  sections: SECTIONS,
  terrain: TERR,
  // the shrinking room's block stairs up to the shelf (t: the letter on the block, or 'shelf')
  plats: [
    { x: 6880, y: 192, w: 40, t: 'T' }, { x: 6930, y: 152, w: 40, t: 'O' }, { x: 6980, y: 112, w: 150, t: 'shelf' }
  ],
  spawns: [
    // AREA 1: one new robot at a time: a Tick-Tock, on the first ice a Tick-Tock and the first Skid (a Skid keeps to
    // his place on the ice), a Flurry; the lock opens with one Tick-Tock and the first Tinker, who runs in behind the
    // hero (nobody else for three seconds: what he does is seen by itself; the second Tick-Tock that came here made
    // way for the two robots he winds up); its last wave is the first Bobble, alone. After the lock: a Poppet sits
    // just behind the heart parcel, alone (beyond the locked screen: a Poppet awake at a locked screen's edge is a box
    // that cannot open or be beaten while the fight lasts), two Skids on the
    // long ice and a Flurry behind them (they sleep until the hero has passed the Poppet). The first Nesty stands on
    // the climb's first step: she is off the screen until the hero is at the Skids, and waddles down to him when they
    // have slid (at the ice's end she walked into their slides: one heart more for a hero who never dodges). Then
    // one of each of the first three on the climb (a Bobble wakes 500 px ahead and floats to the hero)
    { t: 'ticktock', x: 470 }, { t: 'ticktock', x: 700, cd: 30 }, { t: 'skid', x: 765, cd: 60 }, { t: 'flurry', x: 940 },
    { t: 'poppet', x: 1335 }, { t: 'skid', x: 1500, cd: 30 }, { t: 'skid', x: 1555, cd: 110 }, { t: 'flurry', x: 1660 }, { t: 'nesty', x: 1760 },
    { t: 'flurry', x: 1830, cd: 60 }, { t: 'ticktock', x: 1900 }, { t: 'bobble', x: 1960, cd: 90 },
    // AREA 3: inside the door a Poppet in front of the coin parcel, then the first Sir Snap, alone (DUCK), before the
    // train. Along the rail a Whirly and two rows of drummers. After the train's buffer the last walk to the hall: Sir
    // Snap again, a row of drummers with a Tinker behind them, a Bobble, a Poppet, a Nesty, a Whirly. No Bobble wakes
    // while the hero can be on the train (x 8040 at least: the cork gun cannot aim up), and neither Sir Snap nor a
    // Poppet stands along the rail (nobody ducks or steps back on a train). The Poppet is off the screen once the hero
    // sits in the train (x 5539 at most): a shut box behind a train that cannot turn is a robot nobody can beat (the
    // test bot waits for ever in front of one). It rattles when the hero is 65 px past the arch, in the room's door,
    // and Sir Snap spits only at a hero who has passed it (190 px)
    { t: 'poppet', x: 5535 }, { t: 'sirsnap', x: 5700, cd: 20 }, { t: 'whirly', x: 5990 }, ...drum3(6130),
    ...drum3(7300), { t: 'whirly', x: 7460 },
    { t: 'sirsnap', x: 7850 }, ...drum3(7990, { cd: 60 }), { t: 'bobble', x: 8060, cd: 80 }, { t: 'tinker', x: 8100 },
    { t: 'poppet', x: 8170 }, { t: 'nesty', x: 8250 }, { t: 'whirly', x: 8330 }
  ],
  locks: [
    { at: LOCK1, waves: [
      { t: 'ticktock', side: 1, d: 20 }, { t: 'tinker', side: -1, d: 60 }, { t: 'flurry', side: 1, d: 190 },
      { t: 'ticktock', side: -1, d: 300 }, { t: 'flurry', side: -1, d: 430 }, { t: 'ticktock', side: 1, d: 520 },
      { t: 'bobble', side: 1, d: 700, cd: 30 }
    ] },
    { at: LOCK3, waves: [
      { t: 'whirly', side: 1, d: 20 },
      { t: 'tindrummer', side: 1, d: 120, i: 0 }, { t: 'tindrummer', side: 1, d: 136, i: 1 }, { t: 'tindrummer', side: 1, d: 152, i: 2 },
      { t: 'tinker', side: 1, d: 170 },    // in front of the train, behind the drummers: its cork gun fires forward only
      { t: 'whirly', side: -1, d: 330 }, { t: 'nesty', side: 1, d: 500 }
    ] },
    { at: BOSS_AT, boss: true, waves: [{ t: 'jackking', side: 1, d: 60 }] }
  ],
  // eight pets wrapped up as presents (puppy, kitten, bunny by their number)
  pows: [
    { x: 250, item: 'H', kind: 'giftpet' }, { x: 1480, item: 'heart', kind: 'giftpet' }, { x: 1955, item: 'B', kind: 'giftpet' },
    { x: 5700, item: 'heart', kind: 'giftpet' }, { x: 6500, item: 'S', kind: 'giftpet' }, { x: 7160, item: 'heart', kind: 'giftpet' },
    { x: 7960, item: 'H', kind: 'giftpet' }, { x: 8230, item: 'heart', kind: 'giftpet' }
  ],
  props: [
    { k: 'giftbox10', x: 180, item: 'coin' }, { k: 'giftbox10', x: 560, item: 'heart' }, { k: 'giftbox10', x: 1300, item: 'heart' },
    { k: 'giftbox10', x: 1600, item: 'coin' }, { k: 'giftbox10', x: 2050, item: 'heart' },
    { k: 'giftbox10', x: 5330, item: 'heart' }, { k: 'giftbox10', x: 5575, item: 'coin' }, { k: 'toytrain', x: RAIL0 },
    { k: 'giftbox10', x: 6300, item: 'heart' }, { k: 'planeperch', x: 7096, y: 112 }, { k: 'giftbox10', x: 7780, item: 'heart' },
    { k: 'giftbox10', x: 8050, item: 'B' }, { k: 'giftbox10', x: 8330, item: 'heart' }
  ],
  drawBG: cx => L10.drawBG && L10.drawBG(cx),
  drawBehind: cx => L10.drawBehind && L10.drawBehind(cx),
  drawGround: cx => L10.drawGround && L10.drawGround(cx),
  drawPlat: pl => L10.drawPlat && L10.drawPlat(pl),
  drawFront: cx => L10.drawFront && L10.drawFront(cx),
  drawOverlay: cx => L10.drawOverlay && L10.drawOverlay(cx),
  drawHUD() { if (L10.run) L10.run.hud(); },
  menuBG: () => L10.menuBG && L10.menuBG(),
  preview(x, y, w, h) { if (L10.card) L10.card(x, y, w, h); },
  pauseHint: 'FREE THE PETS FROM THE PRESENTS. YELLOW EYES MEAN: WATCH OUT!',
  beforePlayerUpdate() {
    L10.syncSlope(G.cam.x);
    if (L10.run) L10.run.before();
  },
  update() {
    L10.syncSlope(G.cam.x);
    if (L10.bakeSome && !G.intro && G.t % 4 === 0) L10.bakeSome(1);
    iceRule();
    if (L10.run) L10.run.update();
    if (L10.rail) L10.rail.update();
    arch();
    tips();
    musicByArea();
  },
  load(cp) {
    ST.slide = 0; ST.heartAt = -PITY; ST.tip = null; ST.small = cp >= ARCH_X - 60; ST.zap = 0;
    for (const q of ST.line) delete ST.said[q.id];             // a tip that was still waiting in line is due again
    ST.line = [];
    if (!cp) ST.said = {};
    L10.syncSlope(G.cam.x);
    // the sled run's slope was at another place when the engine put things on the ground: put them down again
    for (const o of G.pows) o.y = groundAt(o.x);
    if (G.p) { G.p.y = groundAt(G.p.x); G.p.hidden = false; }
    if (L10.run) L10.run.load(cp);
    if (L10.rail) L10.rail.load(cp);
    if (L10.sceneWarm) L10.sceneWarm();
  },
  intro: null
};
LEVELS.push(WORKS);
L10.level = WORKS;
Object.assign(L10, { S0, S1, K, TOP, BOT, ARCH_X, ROOM_X, RAIL0, RAIL1, HALL_X, BOSS_AT, ICE, SECTIONS });

const PITY = 1200;                      // frames of play between two hearts for a hero on the last one
const ST = { slide: 0, heartAt: -PITY, tip: null, line: [], said: {}, small: false, zap: 0 };
const inM10 = () => LV === WORKS;
L10.inM10 = inM10;
L10.small = () => ST.small;            // the hero has been through the shrink arch
L10.zap = () => ST.zap;

// ---------------------------------------------------------------------------------------------------------------------
// The sled run's slope. Its top (y 152) is at world x O = the camera's x, held between the run's start and 480 px
// before its end; from there the ground falls 80 px over 480 px and is flat beyond. So before the run the hilltop
// ends in a real slope, during the run the slope stands still on the screen, and at the end it runs out into the
// valley floor.
// ---------------------------------------------------------------------------------------------------------------------
L10.syncSlope = function (cam) {
  const o = clamp(cam, S0, S1 - SLOPE_W);
  TERR[IA][0] = o; TERR[IB][0] = o + SLOPE_W;
};
// where the camera will be after this frame's camera step, for a hero at x (the engine's rule; no lock is in the run)
L10.camAfter = function (x) {
  const c = G.cam.x, t = x - W * 0.42;
  return t > c ? Math.min(c + Math.min(t - c, 4), WORKS.end - W) : c;
};
L10.onRun = x => inM10() && x > S0 && x < S1;

// ---------------------------------------------------------------------------------------------------------------------
// Hearts (the rule of Mission 8): a toy robot beaten while the hero is on the last heart leaves one, at most one every
// PITY frames of play. Whoever plays well never sees it. The King gives one the same way when one of his attacks
// is over and while he winds up (mercy in level10_boss.js), with a shorter wait (gap: his landings come every few
// seconds, and nobody shoots a robot down for a heart meanwhile).
// ---------------------------------------------------------------------------------------------------------------------
L10.robotDown = function (e, cx, cy, gap = PITY) {
  const p = G.p;
  if (!inM10() || !p || p.dead || !DIFF.low(p) || G.time - ST.heartAt < DIFF.gap(gap)) return;
  ST.heartAt = G.time;
  dropItem('heart', cx, Math.min(cy, groundAt(cx) - 12), 0);
};

// ---------------------------------------------------------------------------------------------------------------------
// Ice: the engine has already moved the hero by his own speed this frame; on a patch that step is taken back and the
// slide's step is made instead. The slide follows his speed slowly, so he starts slowly and keeps going after the key
// is let go. In the air and off the ice nothing changes.
// ---------------------------------------------------------------------------------------------------------------------
L10.iceAt = x => { if (!inM10()) return null; for (const n of ICE) if (x >= n.x0 && x <= n.x1) return n; return null; };
function iceRule() {
  const p = G.p;
  if (!p || p.dead || p.ride || G.intro) { ST.slide = 0; return; }
  if (!p.onGround || p.onPlat || !L10.iceAt(p.x)) { ST.slide = p.vx; return; }
  ST.slide += (p.vx - ST.slide) * 0.07;
  if (Math.abs(ST.slide) < 0.03 && !p.vx) ST.slide = 0;
  p.x = clamp(p.x - p.vx + ST.slide, G.cam.x + 8, G.cam.x + W - 8);
  p.y = groundAt(p.x);
  if (Math.abs(ST.slide - p.vx) > 0.5 && G.t % 5 === 0) G.parts.push({ type: 'spark', x: p.x - Math.sign(ST.slide) * 5, y: p.y - 1, vx: -ST.slide * 0.3, vy: -0.6, g: 0.1, life: 12, max: 12, size: 1, c: '#d0f2fc' });
}

// ---------------------------------------------------------------------------------------------------------------------
// The shrink arch at the factory door: walking through it makes the hero toy-sized (the room beyond is painted giant).
// A sparkle and a sound, no flash.
// ---------------------------------------------------------------------------------------------------------------------
function arch() {
  const p = G.p;
  if (ST.zap > 0) ST.zap--;
  if (ST.small || !p || p.dead || p.x < ARCH_X) return;
  ST.small = true; ST.zap = 70;
  for (let i = 0; i < 18; i++) G.parts.push({ type: 'spark', x: p.x + rand(-9, 9), y: p.y - rand(2, 34), vx: rand(-0.6, 0.6), vy: rand(-1.4, -0.2), life: rand(18, 34), max: 34, size: i % 3 ? 1 : 2, c: i % 2 ? '#8be0f0' : '#ffe066' });
  Snd.tone('sine', 1400, 300, 0.5, 0.07); Snd.tone('triangle', 900, 1800, 0.25, 0.04, 0.2);
  say('Toy sized!', 1.3, 1.1);
  tip('zap', "ZAP! YOU'RE TOY-SIZED!", 160);
}

// ---------------------------------------------------------------------------------------------------------------------
// Tips: one yellow line over the hero's head that stays on the screen, each said once per try from the start.
// A line is left alone for TIP_READ frames, the time to read it, before another may take its place. Meanwhile a tip
// for something that happens once (the arch, getting on a ride: tip() called from outside) waits in line, and a tip
// for something on the screen (tips(), below) is simply asked again when the line is free. A tip that has been said
// keeps no other tip away: each line of tips() asks first whether its own tip is still due.
// ---------------------------------------------------------------------------------------------------------------------
const TIP_READ = 100;
L10.TIP_READ = TIP_READ;
const tipBusy = () => !!ST.tip && ST.tip.t > 1 && ST.tip.t0 - ST.tip.t < TIP_READ;
function showTip(s, t) {
  const p = G.p, cam = G.cam.x;
  if (ST.tip) ST.tip.t = Math.min(ST.tip.t, 2);
  ST.tip = { fixed: true, x: 0, y: 84, s, t, t0: t, c: '#ffe066', sx: clamp((p ? p.x : cam + 200) + 30 - cam, s.length * 3 + 8, W - s.length * 3 - 8) };
  ST.tip.x = cam + ST.tip.sx;
  G.texts.push(ST.tip);
}
// A tip can be read whatever is behind it. The engine paints it yellow with a shadow to the lower right only, which is
// lost on a Bobble's yellow gondola and key (on the climb to the sled a Bobble hovers right in this line), on the
// King's crown when he hops through it, and weak on snow. So the overlay paints it once more on a dark plate, like the
// panels at the top of the screen, with a black edge round every letter (as the engine gives its big letters). The
// plate fades in and out with the tip (8 frames).
const TIP_PLATE = 0.7;
L10.paintTip = function (cx) {
  const t = ST.tip;
  if (!t || t.t <= 0 || !G.texts.includes(t)) return;
  const x = t.x - cx, y = t.y, w = t.s.length * 6 - 1, k = clamp(Math.min(t.t0 - t.t, t.t) / 8, 0, 1);
  ctx.fillStyle = 'rgba(12,10,32,' + (TIP_PLATE * k).toFixed(2) + ')';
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
L10.tip = tip;
function tips() {
  if (ST.tip) { if (ST.tip.t > 1 && G.texts.includes(ST.tip)) { ST.tip.x = G.cam.x + ST.tip.sx; ST.tip.y = 84; } else ST.tip = null; }   // it stays where it is on the screen
  const p = G.p;
  if (!p || p.dead || G.intro) return;
  if (tipBusy()) return;                                        // the line on the screen is still being read
  if (ST.line.length) { const q = ST.line.shift(); showTip(q.s, q.t); return; }
  const cam = G.cam.x, due = id => !ST.said[id];
  const seen = t => G.enemies.some(e => e.type === t && e.active && !e.dead && e.x > cam + 8 && e.x < cam + W - 8);
  const bobble = f => G.enemies.some(e => e.type === 'bobble' && e.active && !e.dead && f(e));
  if (due('ring') && bobble(e => e.state === 'warn')) tip('ring', 'WALK OUT OF THE RING!');      // the one that cannot wait
  else if (due('snap') && seen('sirsnap')) tip('snap', 'SIR SNAP SPITS WALNUTS: DUCK!');                // his walnut is soon on its way
  else if (due('ice') && !p.ride && L10.iceAt(p.x + 40)) tip('ice', 'ICE IS SLIPPERY!');
  else if (due('skid') && seen('skid')) tip('skid', 'SKID SLIDES ON HIS BELLY: JUMP!');
  else if (due('poppet') && seen('poppet')) tip('poppet', 'A BOX WITH A CRANK: STEP BACK, THEN SHOOT!');
  else if (due('tinker') && seen('tinker')) tip('tinker', 'TINKER WINDS THEM UP AGAIN: SHOOT HIM FIRST!');
  else if (due('nesty') && seen('nesty')) tip('nesty', 'NESTY: A DOLL IN A DOLL IN A DOLL!');
  else if (due('ski') && seen('skitock')) tip('ski', 'SHOOT THE SKIER!');
  else if (due('ball') && seen('flurry')) tip('ball', 'SHOOT THE SNOWBALLS!');
  else if (due('blimp') && bobble(e => e.on > 0 && e.state !== 'home')) tip('blimp', 'LOOK UP!  UP + X SHOOTS THE BLIMP');
  else if (due('drum') && !p.ride && seen('tindrummer')) tip('drum', 'DRUM ROLL: JUMP THE ROW!');       // on foot: the toy train cannot jump
  else if (due('top') && seen('whirly')) tip('top', 'JUMP OVER THE SPINNING TOP!');
  else if (due('train') && !p.ride && p.x > RAIL0 - 150 && p.x < RAIL0) tip('train', 'RIDE THE TOY TRAIN!');
  else if (due('plane') && !p.ride && p.x > 6760 && p.x < 6860) tip('plane', 'CLIMB THE BLOCKS: A PAPER PLANE!');
}

// One tune per area; the boss's tune and the lullaby are left alone
function musicByArea() {
  if (G.state !== 'play') return;
  const want = L10.run && L10.run.active() ? 'sledrun' : G.section >= 2 ? 'toyroom' : 'toyvillage';
  const cur = Music.track;
  if (cur !== TRACKS[want] && (cur === TRACKS.toyvillage || cur === TRACKS.sledrun || cur === TRACKS.toyroom) && TRACKS[want]) Music.play(want);
}
}
