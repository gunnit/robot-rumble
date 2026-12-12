'use strict';
// =====================================================================================================================
// MISSION 1 UPGRADE, proposal KIT: new robots and a mini-boss of ROBOT JUNGLE, painted inside the real Mission 1.
// Screenshot fixtures, NOT game content: nothing here is in src/manifest.json and nothing here plays.
// Load it after the game, then ONE picker (m1-camp.js | m1-ram.js):
//   export RR_GAME=$PWD
//   node tools/harness/harness.mjs render --level 1 --x 2762 --frames 240 --hero 0 --god --scale 2 \
//     --extra proposals/next-steps/upgrade/m1.js --extra proposals/next-steps/upgrade/m1-camp.js \
//     --out proposals/next-steps/shots/upgrade-m1-camp.png
// (--x is the hero's x; the engine puts the camera 0.42 * 480 = 201.6 px to his left, so --x 2762 is camera 2560.)
// Painted the way src/level1.js paints its soldier, drone and tank: R / RO rectangles in the robot's own frame
// (front = +x, scaled by facing), the robot greys MET / METL / METD / METDD, the tank's khaki, OUT outlines. The tank of
// IRON RAM is the real drawTank (ENEMY_TYPES.tank.draw) with the ram, the open engine deck and the exhaust on top.
// A scene removes the real robots, pins the hero's pose and adds mock robots (ENEMY_TYPES.m1mock: they do nothing and
// only paint themselves), so scenery, hero, HUD, font and sizes are the game's own. Deterministic: no Math.random/rand.
// =====================================================================================================================
var M1U = {};
{
const Math = globalThis.Math;
const KH = '#8c7e3e', KHL = '#b3a55c', KHD = '#5e5427', KHDD = '#3f381a';
const STEEL = '#5d6d7e', STEELL = '#95a5a6', STEELLL = '#d3dcde', HAZY = '#f4d03f', HAZD = '#2c3e50';
const LENS = '#d62a20', LENSH = '#ffb3a8', SOCKET = '#22303c', GUNM = '#333333';
const YEL = '#ffe066', RED = '#ff3b30';

// the soldier's head (src/level1.js ROBOT_HEAD, private there): the BASHER wears it
const HEAD = makeSprite([
  '....kkkkk....',
  '..kkmllllkk..',
  '.kmmlllmmmmk.',
  '.kmllmmmmmmmk',
  'kmmlmmmmmmmmk',
  'kmmmmmkkkkkkk',
  'kdmmmkrrrRRRk',
  'kddmmkrrrrrrk',
  'kdddmkkkkkkkk',
  '.kdddmmmmmdk.',
  '..kkkkkkkkk..'
], { k: OUT, m: MET, l: METL, d: METD, r: LENS, R: LENSH });
function leg(lx, lift, back) {                          // src/level1.js robotLeg
  const y = -11 - lift, c = back ? METD : MET;
  RO(lx, y, 3, 4, c); RO(lx, y + 4, 2, 1, METDD); RO(lx, y + 5, 4, 4, c);
  if (!back) R(lx + 3, y + 5, 1, 4, METL);
  RO(lx - 1, y + 9, 7, 2, back ? METDD : METD);
}
// diagonal hazard stripes in a box (yellow and dark, 2 px wide)
function hazard(x, y, w, h) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) R(x + i, y + j, 1, 1, ((i + j) >> 1) % 2 ? HAZD : HAZY); }
function frame(e, paint) { ctx.save(); ctx.translate(Math.round(e.x), Math.round(e.y)); ctx.scale(e.facing, 1); try { paint(); } finally { ctx.restore(); } }

// ------------------------------------------------------------------------------------------------------- NESTGUN
// A khaki dome turret on a squat steel mount behind its sandbags; one big lens, short twin barrels at 28 px over the
// ground. o.warn: the muzzle is lit (the tank's machine-gun tell). Origin: between its feet, on the ground.
function drawNestgun(e, warn) {
  frame(e, () => {
    RO(-8, -20, 16, 6, METD); R(-8, -20, 16, 1, MET); R(-8, -15, 16, 1, METDD);          // the mount (mostly behind the bags)
    RO(-3, -24, 6, 4, METDD);                                                          // the neck
    blob([[-10, -31, 20, 8], [-8, -35, 16, 4], [-5, -37, 10, 2]], KH);                // the dome
    R(-8, -35, 7, 1, KHL); R(-5, -37, 5, 1, KHL); R(-10, -31, 2, 5, KHL); R(-9, -33, 3, 2, KHL);
    R(-10, -25, 20, 2, KHD); R(6, -33, 4, 8, KHD); R(-10, -23, 20, 1, KHDD);
    for (let i = 0; i < 5; i++) R(-7 + i * 3, -27, 1, 1, KHDD);
    R(-2, -42, 1, 6, GUNM); R(-2, -43, 1, 1, RED);                                      // the antenna (steady lamp)
    RO(1, -35, 7, 7, SOCKET); R(2, -35, 5, 1, '#3a4a58');                               // the big lens, looking at the hero
    R(4, -33, 3, 3, LENS); R(4, -33, 1, 1, LENSH); R(7, -32, 1, 2, '#7a1010');
    RO(9, -31, 9, 2, GUNM); RO(9, -27, 9, 2, GUNM); R(9, -31, 9, 1, '#4d5866'); R(9, -27, 9, 1, '#4d5866');
    if (warn) {                                                                         // the lit muzzle
      R(18, -32, 3, 7, RED); R(18, -31, 2, 2, '#ffffff'); R(18, -27, 2, 2, '#ffffff');
      ctx.fillStyle = 'rgba(255,70,50,0.35)'; circ(20, -28, 6);
    } else { R(18, -31, 1, 2, '#1a1a1a'); R(18, -27, 1, 2, '#1a1a1a'); }
  });
}
// the sight line of a machine gun: red dashes on dark from x0 to x1 (screen-world), y = the burst's height
function sightLine(x0, x1, y) {
  const d = Math.sign(x1 - x0) || -1;
  for (let x = x0; d < 0 ? x > x1 : x < x1; x += 8 * d) {
    R(Math.round(x) - (d < 0 ? 6 : 0), y - 2, 6, 4, 'rgba(30,10,10,0.5)');
    R(Math.round(x) - (d < 0 ? 5 : -1), y - 1, 4, 2, RED);
  }
}
// two sandbags lying in front of the mount, in the camp's own sandbag colours (so only the dome and barrels show)
function bagsFront(x, gy) {                              // the camp's BAG palette (src/level1_camp.js)
  const bag = (bx, by, w) => {
    RO(bx + 1, by, w - 2, 7, '#c8aa6e'); R(bx, by + 1, w, 5, '#c8aa6e'); R(bx + 2, by, w - 4, 1, '#f6e6b6'); R(bx + 1, by + 1, w - 3, 2, '#e4cc92');
    R(bx + 1, by + 6, w - 2, 1, '#a0824c'); R(bx + (w >> 1), by + 2, 1, 4, '#a0824c'); R(bx + w - 1, by + 2, 1, 4, '#a0824c');
  };
  bag(x - 12, gy - 7, 12); bag(x, gy - 7, 12); bag(x - 13, gy - 13, 12); bag(x - 1, gy - 13, 12); bag(x - 9, gy - 19, 11); bag(x + 1, gy - 19, 10);
}

// -------------------------------------------------------------------------------------------------------- BASHER
// The soldier's body behind a tall riot shield (6 x 24): steel, a light edge, hazard stripes and a viewing slot with
// its red eye behind it. Walking (legs frame f of RUN6). Origin between its feet.
function drawBasher(e, f) {
  frame(e, () => {
    const legs = RUN6[f], bob = f === 2 || f === 5 ? -1 : 0, ty = -21 + bob;
    leg(legs[0][0], legs[0][1], true);
    RO(-6, ty + 1, 4, 4, METD);                                       // back shoulder
    RO(-5, -13 + bob, 10, 2, METDD);                                  // pelvis
    RO(-6, ty, 12, 9, MET); R(-6, ty, 2, 9, METD); R(-4, ty, 9, 1, METL);
    RO(-2, ty + 2, 6, 5, METL); R(-2, ty + 6, 6, 1, METD); R(0, ty + 3, 2, 2, EVIL);
    spr(HEAD, -6, ty - 10);
    R(-3, ty - 13, 1, 3, METDD); R(-3, ty - 14, 1, 1, EVIL);
    leg(legs[1][0], legs[1][1], false);
    RO(-2, ty, 6, 4, METL); R(-2, ty + 3, 6, 1, METD);                // shoulder pad
    RO(3, ty + 4, 6, 2, METD); RO(8, ty + 3, 2, 4, METDD);            // the arm to the shield's grip
    // the shield
    RO(9, -28 + bob, 6, 24, STEEL); R(14, -28 + bob, 1, 24, STEELL); R(9, -28 + bob, 6, 1, STEELL);
    R(9, -5 + bob, 6, 1, '#3d4a57');
    R(10, -24 + bob, 4, 2, OUT); R(11, -24 + bob, 2, 1, LENS);        // the viewing slot and its eye
    hazard(9, -15 + bob, 6, 6);
    R(10, -19 + bob, 1, 1, STEELL); R(13, -19 + bob, 1, 1, STEELL); R(10, -7 + bob, 1, 1, STEELL); R(13, -7 + bob, 1, 1, STEELL);
  });
}
// sparks where a shot clanks off (screen-world)
function clank(x, y, n, s) {
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (0.55 + 0.9 * hsh(s + i)) * (i % 2 ? 1 : -1), r = 3 + 5 * hsh(s + i + 9);
    R(Math.round(x + Math.cos(a) * r * -1), Math.round(y + Math.sin(a) * r * 0.8), i % 3 ? 1 : 2, 1, i % 2 ? '#ffffff' : YEL);
  }
}

// ----------------------------------------------------------------------------------------------------- IRON RAM
// The real tank (src/level1.js drawTank) with a blunt riveted ram on its front, the engine plate gone (a steady glow),
// black exhaust puffs as it revs. Origin as the tank's: between its tracks, on the ground.
function drawIronRam(e) {
  ENEMY_TYPES.tank.draw({ x: e.x, y: e.y, facing: e.facing, hitT: 0, t: e.t, tread: e.tread || 0, recoil: 0, mgT: 0, burst: 0 });
  frame(e, () => {
    // the ram: a bracket from the hull, then the blunt steel block
    RO(31, -18, 5, 10, STEEL); R(31, -18, 5, 1, STEELL); R(31, -10, 5, 2, '#3d4a57');
    blob([[36, -23, 8, 20], [44, -21, 3, 16]], STEELLL);
    R(36, -23, 8, 1, '#ffffff'); R(44, -21, 3, 1, '#ffffff'); R(44, -20, 3, 15, STEELL); R(36, -5, 8, 2, STEELL); R(36, -22, 1, 18, STEELL);
    hazard(37, -17, 7, 9);
    for (const [rx, ry] of [[38, -21], [42, -21], [38, -6], [42, -6], [45, -13]]) { R(rx, ry, 1, 1, '#3d4a57'); R(rx, ry - 1, 1, 1, '#ffffff'); }
    // the engine deck: the plate is gone, a steady red-orange glow in the open bay
    ctx.fillStyle = 'rgba(255,140,70,0.25)'; ctx.beginPath(); ctx.ellipse(-24, -29, 11, 6, 0, 0, Math.PI * 2); ctx.fill();
    RO(-31, -27, 15, 4, '#2a1810');
    R(-30, -25, 13, 2, '#ff7b6b'); R(-29, -26, 11, 1, '#ffb52e'); R(-26, -27, 5, 1, '#ffe8a0');
    for (let i = 0; i < 4; i++) R(-28 + i * 4, -27, 1, 3, '#2a1810');
    // torn bolts where the plate was
    R(-32, -28, 2, 1, KHDD); R(-17, -28, 2, 1, KHDD);
  });
}
// a black exhaust puff (the game's smoke, darker): screen-world centre, radius, how faded
function puff(x, y, r, a) { ctx.fillStyle = 'rgba(34,32,38,' + a + ')'; circ(Math.round(x), Math.round(y), r); ctx.fillStyle = 'rgba(92,88,98,' + (a * 0.7) + ')'; circ(Math.round(x - r * 0.35), Math.round(y - r * 0.35), r * 0.45); }
// a chevron pointing left lying on the deck (steady yellow, dark edge)
function chevron(x, gy) {
  for (const [o, c] of [[1, OUT], [0, YEL]]) for (let j = 0; j < 4; j++) { R(x + 3 - j + o, gy - 4 + j + o, 3, 1, c); R(x + j + o, gy + j + o, 3, 1, c); }
}
// a star of four rays where a shot hits steel
function star(x, y) { R(x - 3, y, 7, 1, YEL); R(x, y - 3, 1, 7, YEL); R(x - 1, y - 1, 3, 3, '#ffffff'); R(x - 2, y - 2, 1, 1, YEL); R(x + 2, y + 2, 1, 1, YEL); R(x + 2, y - 2, 1, 1, YEL); R(x - 2, y + 2, 1, 1, YEL); }
// the stop line: a steady dashed yellow post standing on the deck, a bar across the planks
function stopLine(x, gy) {
  for (let y = gy - 4; y > gy - 46; y -= 7) { R(x - 1, y - 4, 4, 6, 'rgba(30,20,10,0.55)'); R(x, y - 3, 2, 4, YEL); }
  R(x - 5, gy - 1, 12, 4, OUT); R(x - 4, gy, 10, 2, YEL);
}

// ------------------------------------------------------------------------------------------------- shared helpers
ENEMY_TYPES.m1mock = { hp: 999, contact: () => 'none', update() {}, draw(e) { e.paint(e); }, box: e => ({ x: e.x - 1, y: e.y - 1, w: 2, h: 2 }) };
// a paint-only mini-boss: the engine's own boss bar reads its name and health
ENEMY_TYPES.m1ironram = { hp: 56, boss: true, bossName: 'IRON RAM', armored: true, contact: () => 'none', update() {}, draw(e) { e.paint(e); }, box: e => ({ x: e.x - 34, y: e.y - 38, w: 68, h: 38 }) };
const mock = (x, y, paint, t = 'm1mock') => { const e = makeEnemy({ t, x, y }); e.x = x; e.y = y; e.active = true; e.paint = paint; return e; };
const tipAt = (sx, s, c = YEL) => G.texts.push({ x: G.cam.x + sx, y: 84, s, t: 99, c });
const word = (x, y, s, c = YEL) => G.texts.push({ x, y, s, t: 99, c });
// what to do, over the hero's head (src/level1.js heroHint, steady here: a picture catches it in its on phase)
function cue(p, s, up, col = YEL) {
  const x = Math.round(p.x), top = Math.round(p.y) - (p.crouch ? 26 : 34);
  text(s, x, top - 18, col, 1, 'center');
  const y = top - 9;
  for (const [o, c] of [[1, OUT], [0, col]]) { for (let j = 0; j < 4; j++) R(x - j + o, (up ? y + j : y + 6 - j) + o, j * 2 + 1, 1, c); R(x - 1 + o, (up ? y + 4 : y) + o, 3, 3, c); }
}

const SCENES = {};
// ---- AREA 2: ENEMY CAMP, after CRATECOPTER's lock (camera 2560). The H.M.G. prisoner runs off; the hero ducks under a
// NESTGUN's sight line and lobs a grenade over a BASHER's shield ----
SCENES.camp = {
  hero: { sx: 150, crouch: true, weapon: 'hmg', ammo: 176, bombs: 9 },
  stage() {
    const c = G.cam.x, p = G.p, gy = groundAt(p.x), out = [];
    tipAt(240, 'RED LINE: DUCK!   A SHIELD: LOB A GRENADE (C)!');
    for (const o of G.pows) if (o.item === 'H') { o.state = 'run'; o.x = c + 72; o.y = groundAt(o.x); o.t = 1; }
    const nx = c + 380, bx = c + 280;
    out.push(mock(c + 72, groundAt(c + 72), e => {   // the freed prisoner's dust as he runs off
      for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(214,196,160,' + (0.7 - i * 0.2) + ')'; circ(e.x + 9 + i * 6, e.y - 2 - i, 2 + i); }
    }));
    // NESTGUN: the sight line first, so the BASHER and the hero stand in front of it
    out.push(mock(nx, groundAt(nx), e => { sightLine(e.x - 22, c - 4, e.y - 28); }));
    out.push(mock(nx, groundAt(nx), e => { e.facing = -1; drawNestgun(e, true); bagsFront(e.x + 2, e.y); }));
    out.push(mock(bx, groundAt(bx), e => {
      e.facing = -1; drawBasher(e, 1);
      // two H.M.G. shots clanking off the shield: one glancing up and away, sparks on the face
      const sx = e.x - 16;
      clank(sx, e.y - 18, 9, 3); clank(sx, e.y - 10, 7, 11); star(sx + 1, e.y - 18); star(sx + 1, e.y - 10);
      R(sx - 14, e.y - 31, 2, 8, '#ffb52e'); R(sx - 14, e.y - 28, 2, 3, '#ffffff');
      R(sx - 22, e.y - 15, 8, 2, '#ffb52e'); R(sx - 19, e.y - 15, 3, 2, '#ffffff');
      text('CLANK!', e.x - 4, e.y - 52, '#ffffff', 1, 'center');
    }));
    // the grenade, lobbed from the crouching hero over the shield (its path dotted)
    out.push(mock(p.x, gy, e => {
      const x0 = p.x + 4, y0 = p.y - 11, x1 = bx + 14, y1 = groundAt(bx) - 4, h = 46, u = 0.78;
      const at = v => [Math.round(x0 + (x1 - x0) * v), Math.round(y0 + (y1 - y0) * v - 4 * h * v * (1 - v))];
      for (let i = 2; i < 16; i++) {                  // where it flew: white puffs, older ones smaller
        const v = i / 16 * u; if (v > u - 0.06) break;
        const [x, y] = at(v), s = i > 8 ? 2 : 1;
        R(x - 1, y - 1, s + 2, s + 2, 'rgba(40,30,20,0.3)'); R(x, y, s, s, '#ffffff');
      }
      const [gx, gyy] = at(u);
      // the game's grenade (src/engine.js drawGrenades), its fuse lit and spinning, so it reads against the green tent
      ctx.fillStyle = 'rgba(255,250,220,0.5)'; circ(gx, gyy - 1, 5);
      RO(gx - 2, gyy - 3, 4, 5, '#3e6b35'); R(gx - 2, gyy - 3, 1, 3, '#6fa05e'); R(gx - 1, gyy - 4, 2, 1, '#c0c0c0');
      R(gx + 1, gyy - 6, 1, 2, '#ffffff'); R(gx + 2, gyy - 7, 1, 1, YEL); R(gx, gyy - 7, 1, 1, '#ff9f1c');
      R(gx - 6, gyy - 4, 2, 1, '#ffffff'); R(gx - 7, gyy - 2, 1, 2, '#ffffff'); R(gx + 4, gyy + 3, 2, 1, '#ffffff'); R(gx + 6, gyy + 1, 1, 2, '#ffffff');
      cue(p, 'DUCK!', false);
    }));
    return out;
  }
};

// ---- AREA 3: THE BIG BRIDGE, IRON RAM's fight (camera 3720): CRACK! the plate flies off, a heart flies to the hero,
// and it revs for the RAM: chevrons along the deck, a stop line, JUMP! ----
SCENES.ram = {
  hero: { sx: 170, bombs: 14 },
  stage() {
    const c = G.cam.x, p = G.p, out = [];
    G.pows = [];
    tipAt(240, 'IRON RAM REVS UP: JUMP OVER IT!');
    const tx = c + 418, gy = groundAt(tx), sx = c + 90;
    out.push(mock(sx, gy, e => {
      for (let x = tx - 62; x > sx + 8; x -= 22) chevron(Math.round(x), e.y + 3);
      stopLine(Math.round(e.x), e.y);
    }));
    const ram = mock(tx, gy, e => {
      e.facing = -1; e.tread = 3;
      // black exhaust puffs behind (the exhaust stack is at the tank's back, to the right)
      puff(e.x + 35, e.y - 35, 3.5, 0.8); puff(e.x + 39, e.y - 43, 5, 0.65); puff(e.x + 45, e.y - 52, 6, 0.48); puff(e.x + 52, e.y - 62, 7, 0.3);
      drawIronRam(e);
      // revving on the spot: dust kicked up behind the tracks
      for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(214,190,160,' + (0.65 - i * 0.13) + ')'; circ(Math.round(e.x + 36 + i * 5), Math.round(e.y - 3 - i * 2), 2.5 + i); }
      // the engine plate flying off, CRACK!
      ctx.save(); ctx.translate(Math.round(e.x + 30), Math.round(e.y - 66)); ctx.rotate(-0.5);
      RO(-6, -2, 13, 3, KH); R(-6, -2, 13, 1, KHL); R(-4, 0, 1, 1, KHDD); R(4, 0, 1, 1, KHDD); ctx.restore();
      for (let i = 0; i < 5; i++) R(Math.round(e.x + 18 + i * 4), Math.round(e.y - 36 - (i * 7) % 11), 1, 1, i % 2 ? '#ffb52e' : YEL);
      text('CRACK!', e.x + 22, e.y - 86, YEL, 1, 'center');
    }, 'm1ironram');
    ram.hp = 25;
    out.push(ram);
    // the CRACK! heart flying to the hero (src/level1.js throwHeart: it homes in by itself)
    out.push(mock(c + 246, gy, e => {
      const hx = e.x, hy = e.y - 52;
      for (let i = 0; i < 3; i++) R(Math.round(hx + 10 + i * 3), Math.round(hy - 12 + i * 4), 10 - i * 3, 1, 'rgba(255,214,222,0.85)');
      drawHeart(Math.round(hx) - 7, Math.round(hy) - 12, 2, true);
      cue(p, 'JUMP!', true);
    }));
    return out;
  }
};

M1U.S = { drawNestgun, drawBasher, drawIronRam, sightLine, bagsFront, hazard, clank, chevron, stopLine, puff };
M1U.tools = { mock, tipAt, word, cue };
M1U.SCENES = SCENES;
// A scene: { hero: fields pinned on G.p (sx = place on the screen), stage(): returns the mock robots, may push G.texts }
M1U.scene = name => {
  const sc = SCENES[name], u0 = update;
  if (!sc) throw new Error('no scene ' + name);
  update = function () {
    const r = u0();
    const p = G.p, h = sc.hero || {};
    G.enemies = G.enemies.filter(e => false);
    G.eb = []; G.pb = []; G.grenades = []; G.items = [];
    G.texts = []; G.banner = null; G.big = null; G.goT = 0; G.warnT = 0; G.shake = 0;
    if (h.sx != null) p.x = G.cam.x + h.sx;
    p.y = groundAt(p.x) - (h.up || 0);
    p.vx = 0; p.vy = 0; p.kb = 0; p.inv = 0; p.facing = 1; p.aim = 'fwd';
    p.onGround = !h.up; p.crouch = !!h.crouch; p.muzzle = 0; p.knife = 0;
    if (h.weapon) { p.weapon = h.weapon; p.ammo = h.ammo || 0; }
    if (h.bombs != null) p.bombs = h.bombs;
    for (const e of sc.stage() || []) G.enemies.push(e);
    return r;
  };
};
}
