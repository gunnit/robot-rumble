'use strict';
// =====================================================================================================================
// MISSION 9 UPGRADE PROPOSAL KIT (DERBY DAY: a real race, three real fights). Screenshot fixtures painted by the real
// engine inside the real Mission 9. NOT game content: nothing here is in src/manifest.json and nothing here plays.
// Load the derby's scenery pass first (proposals/next-steps/detail/m9.js: lanterns on the trestle, the rock arch of the
// tunnel mouth), then this kit, then ONE picker (m9-springfin.js | m9-photo.js):
//   export RR_GAME=$PWD
//   node tools/harness/harness.mjs render --level 9 --x 4540 --frames 240 --hero 0 --god --scale 2 \
//     --extra proposals/next-steps/detail/m9.js --extra proposals/next-steps/upgrade/m9.js \
//     --extra proposals/next-steps/upgrade/m9-springfin.js --out proposals/next-steps/shots/upgrade-m9-springfin.png
// Deterministic: hsh and G.t only, never Math.random / rand.
// A scene removes the real robots it does not want, pins the camera and the hero, and adds mock robots
// (ENEMY_TYPES.m9umock: they do nothing and only paint themselves). The new robots are painted the way DerbyArt paints
// the derby's own machines (ink outlines, brass, cream, teal, wood; canvas shapes, disks and outlined rects).
// =====================================================================================================================
var M9U = {};
{
const Math = globalThis.Math;
const A = DerbyArt, DERBY = LEVELS[8];
const { ink, wood, brass, cream, red, teal, mint } = A;
const SLATE = '#5c777c', SLATE_L = '#86a3a6', SLATE_D = '#3b4f56', LAVA = '#ff7a1e', LAVA_L = '#ffc23a';
const disk = A.disk, line = A.line, shape = A.shape;
const NET = 5410 + 1140, PHOTO = 6350 + 1140;
const railY = x => Math.round(groundAt(x) - 8 - 53 * clamp((x - 3785) / 360, 0, 1) * clamp((NET + 130 - x) / 300, 0, 1));
const oval = (x, y, rx, ry, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y), rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };

// ------------------------------------------------------------------------------------------------- warning language
// a dashed ring lying on the ground: red and cream dashes (no blinking), a soft shadow under it
function ring(x, y, r, c2 = cream) {
  x = Math.round(x); y = Math.round(y);
  const n = Math.max(14, Math.round(r * 1.6));
  ctx.fillStyle = 'rgba(20,8,14,0.4)'; ctx.fillRect(x - Math.round(r * 0.6), y - 1, Math.round(r * 0.6) * 2 + 1, 2);
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, px = Math.round(x + Math.cos(a) * r), py = Math.round(y - 1 + Math.sin(a) * r * 0.3);
    ctx.fillStyle = '#1a1020'; ctx.fillRect(px - 1, py - 2, 4, 4);
    ctx.fillStyle = i % 2 ? c2 : '#ff3b30'; ctx.fillRect(px, py - 1, 2, 2);
  }
}
const bang = (x, y) => M8.bang(x, y, 0);                // the red '!' (always on in a still picture)
// the chalk frame of the derby's camera and stamp (DerbyMachines' own stripe, painted again: it is private there)
function stripe(x, y, w, h) {
  R(x - w / 2, y - h, w, h, 'rgba(45,28,44,0.27)');
  R(x - w / 2, y - 3, w, 4, ink);
  for (let i = 0; i < w; i += 8) R(x - w / 2 + i, y - 3, 4, 2, brass);
  for (const dir of [-1, 1]) {
    const end = x + dir * w / 2;
    R(end - 2, y - h - 2, 5, h + 2, ink); R(end - 1, y - h, 2, h - 2, cream);
    const start = end - (dir > 0 ? 10 : 1);
    R(start, y - h - 3, 13, 5, ink); R(start + 1, y - h - 2, 10, 2, cream);
  }
}
// a number tag on a frame (which picture snaps first)
function tag(x, y, n) { RO(x - 5, y - 6, 11, 11, ink); R(x - 4, y - 5, 9, 1, brass); text(String(n), x + 1, y - 3, cream, 1, 'center', null); }
// a small wind-up key (the derby's A.key is sized for the big machines)
function smallKey(x, y, t, dir = 1) {
  line(x, y, x + 6 * dir, y - 3, 3, brass);
  const sp = 1 + Math.abs(Math.sin(t / 12)) * 2;
  for (const d of [-1, 1]) { disk(x + 7 * dir, y - 4 + d * sp, 3, ink); disk(x + 7 * dir, y - 4 + d * sp, 2, brass); }
}

// ------------------------------------------------------------------------------------------------------ SPRINGFIN
// A round tin lava fish on a fat coil spring, facing LEFT; (x, y) = the middle of its body. up: the spring trails below
function springfin(x, y, t, warn = true) {
  x = Math.round(x); y = Math.round(y);
  // the coil spring instead of a tail: out of its back, curling down towards the crack it came from
  let px = x + 11, py = y + 5;
  for (let i = 1; i <= 7; i++) {
    const qx = x + 13 + (i % 2 ? 5 : -3), qy = y + 5 + i * 3;
    line(px, py, qx, qy, 5, ink); px = qx; py = qy;
  }
  px = x + 11; py = y + 5;
  for (let i = 1; i <= 7; i++) {
    const qx = x + 13 + (i % 2 ? 5 : -3), qy = y + 5 + i * 3;
    line(px, py, qx, qy, 2, i % 2 ? brass : '#ffe3a2'); px = qx; py = qy;
  }
  RO(x + 9, y + 26, 10, 3, brass);                      // the spring's foot plate
  // fins with brass edges: the dorsal fin, a tail fin over the spring
  shape([[x - 3, y - 8], [x + 3, y - 15], [x + 9, y - 14], [x + 8, y - 7]], ink);
  shape([[x - 1, y - 8], [x + 3, y - 13], [x + 7, y - 12], [x + 6, y - 7]], SLATE_D);
  line(x + 1, y - 10, x + 4, y - 13, 1, brass);
  shape([[x + 12, y - 3], [x + 21, y - 10], [x + 20, y + 1], [x + 13, y + 3]], ink);
  shape([[x + 13, y - 2], [x + 19, y - 8], [x + 18, y], [x + 14, y + 2]], SLATE_D);
  line(x + 15, y - 4, x + 19, y - 8, 1, brass);
  // the round tin body: slate, a lit back, a cream belly, a riveted seam
  oval(x, y, 16, 10, ink);
  oval(x, y, 14.5, 8.5, SLATE);
  oval(x + 1, y - 4, 10, 3.5, SLATE_L);
  ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, 14.5, 8.5, 0, 0, Math.PI * 2); ctx.clip();
  oval(x - 1, y + 7, 13, 5, cream); R(x - 14, y + 2, 28, 1, '#d9c08e');
  ctx.restore();
  for (let i = 0; i < 5; i++) { R(x - 3 + i * 4, y - 1 + (i % 2), 2, 2, brass); R(x - 3 + i * 4, y - 1 + (i % 2), 1, 1, '#ffe3a2'); }
  // the pectoral fin
  shape([[x + 1, y + 1], [x + 8, y + 3], [x + 5, y + 8]], ink); shape([[x + 2, y + 2], [x + 7, y + 3], [x + 5, y + 6]], SLATE_D);
  // one big round eye with a red rim: yellow lamp while it warns
  disk(x - 7, y - 2, 6, ink); disk(x - 7, y - 2, 5, red); disk(x - 7, y - 2, 3.5, warn ? '#ffe276' : cream);
  R(x - 9, y - 3, 3, 3, ink); R(x - 9, y - 4, 1, 1, '#ffffff');
  // the mouth with tin teeth
  line(x - 15, y + 3, x - 8, y + 4, 2, ink); R(x - 13, y + 4, 1, 1, cream); R(x - 11, y + 4, 1, 1, cream);
  // the little key on its side
  smallKey(x + 4, y - 5, t);
  // molten drips falling off it, back into the crack
  for (let i = 0; i < 4; i++) {
    const dx = [-6, 2, 9, -1][i], dy = 12 + ((t * 2 + i * 13) % 30);
    R(x + dx, y + dy, 2, 3, i % 2 ? LAVA : LAVA_L); R(x + dx, y + dy - 2, 1, 2, LAVA);
  }
  oval(x - 2, y + 9, 5, 1.5, LAVA);                      // still glowing under the belly
}
// a lava crack in the lane: jagged orange, bubbling, glowing
function crack(x, y, t) {
  x = Math.round(x); y = Math.round(y);
  M8.glow(x, y - 2, 26, '#ff5a1e', 0.42);
  const pts = [[-16, 0], [-10, -1], [-5, 1], [0, -1], [5, 1], [11, -1], [16, 0]];
  for (let i = 1; i < pts.length; i++) line(x + pts[i - 1][0], y + pts[i - 1][1], x + pts[i][0], y + pts[i][1], 4, '#2a1414');
  for (let i = 1; i < pts.length; i++) line(x + pts[i - 1][0], y + pts[i - 1][1], x + pts[i][0], y + pts[i][1], 2, LAVA);
  for (let i = 0; i < 4; i++) {
    const f = (t + i * 11) % 24, bx = x - 10 + i * 7, by = y - 2 - f * 0.35;
    disk(bx, by, 1.5 + (f < 12 ? f / 12 : 1), i % 2 ? LAVA : LAVA_L);
  }
}

// ------------------------------------------------------------------------------------------------------ SHUTTERBUG
// A flying box camera, facing LEFT; (x, y) = the middle of its body. aim: the lens tilts to the floor, yellow glass
function shutterbug(x, y, t, aim = false) {
  x = Math.round(x); y = Math.round(y);
  // the brass propeller on a mast: its blades turn (their width swings, no blinking)
  R(x, y - 13, 2, 6, ink); R(x, y - 12, 1, 5, brass);
  const s = 5, k = Math.round(Math.sin(t / 3) * 2);
  RO(x + 1 - s, y - 15 + k * 0, s - 1, 2, brass); RO(x + 2, y - 15, s - 1, 2, brass); R(x + 1 - s, y - 15, s * 2 - 1, 1, '#ffe3a2');
  for (const d of [-1, 1]) { R(x + 1 + d * (s + 2) - (d < 0 ? 2 : 0), y - 16, 3, 1, 'rgba(255,240,189,0.55)'); R(x + 1 + d * (s + 4) - (d < 0 ? 2 : 0), y - 14, 2, 1, 'rgba(255,240,189,0.4)'); }
  disk(x + 1, y - 14, 1.5, cream);
  // the box: teal with a lit top and a dark slot
  RO(x - 4, y - 7, 14, 14, teal); R(x - 3, y - 6, 12, 2, '#80c6a9'); R(x + 1, y + 2, 7, 2, '#184f56');
  R(x + 6, y - 3, 2, 2, red);                             // its little record lamp
  // the accordion bellows in wood and ink, tapering to the lens
  ctx.save(); ctx.translate(x - 4, y); if (aim) ctx.rotate(-0.45);
  for (let i = 0; i < 3; i++) { const h = 12 - i * 2; RO(-3 - i * 2, -h / 2, 2, h, i % 2 ? '#8a5640' : wood); }
  // the lens 8 px across: ink ring, mint glass (yellow while it aims)
  disk(-11, 0, 5, ink); disk(-11, 0, 4, '#264456'); disk(-11, 0, 3, aim ? '#ffe276' : mint); R(-12, -2, 1, 1, '#ffffff');
  ctx.restore();
  smallKey(x + 10, y + 1, t);
}

// -------------------------------------------------------------------------------------------------------- mock robots
ENEMY_TYPES.m9umock = { hp: 999, contact: () => 'none', update() {}, draw(e) { e.paint(e); }, box: e => ({ x: e.x - 1, y: e.y - 1, w: 2, h: 2 }) };
const mock = (x, y, paint) => { const e = makeEnemy({ t: 'm9umock', x, y }); e.x = x; e.y = y; e.active = true; e.paint = paint; return e; };

// ---------------------------------------------------------------------------------------------------- scenery bits
// a small far-off pterosaur towing the EGGCUP DERBY banner (screen space, in the backdrop, above y 60)
function bannerPtero(x, y, t) {
  x = Math.round(x); y = Math.round(y);
  const dusk = '#3a2840', dusk2 = '#55405a', flap = Math.round(Math.sin(t / 9) * 3);
  // the banner first, on a tow line
  line(x + 12, y + 2, x + 24, y + 5, 1, dusk);
  const bw = 80, bx = x + 24, by = y;
  for (let i = 0; i < bw; i += 4) { const wy = Math.round(Math.sin((i + t * 0.6) / 9) * 1.5); R(bx + i, by + wy, 4, 11, dusk); R(bx + i, by + 1 + wy, 4, 9, i % 8 ? '#f0e2b4' : '#fff0bd'); }
  ctx.save(); ctx.globalAlpha = 0.9; text('EGGCUP DERBY', bx + bw / 2, by + 2, '#b8413f', 1, 'center', null); ctx.restore();
  shape([[bx + bw, by], [bx + bw + 7, by + 3], [bx + bw, by + 6], [bx + bw + 7, by + 10], [bx + bw, by + 11]], dusk);
  // the pterosaur: a dusky little silhouette far off, wings beating, a long beak and a crest
  shape([[x - 16, y + 1], [x - 6, y - 1], [x - 2, y - 3], [x + 8, y - 1], [x + 14, y + 2], [x + 6, y + 4], [x - 4, y + 3]], dusk);
  shape([[x - 4, y - 2], [x - 8, y - 7], [x - 2, y - 4]], dusk);           // the crest
  shape([[x - 1, y - 1], [x + 3, y - 13 - flap], [x + 9, y - 14 - flap], [x + 6, y]], dusk2);
  shape([[x + 1, y + 2], [x + 12, y + 9 + flap], [x + 7, y + 2]], dusk);
  R(x - 5, y - 1, 1, 1, '#c98a6a');                                       // its eye catches the lava light
}
// a leaning ash plume over the crater (screen space; puffs that drift slowly up and to the right)
function ashPlume(x, y, t) {
  // a column of soft ash puffs bending right with the wind; the low ones lit orange by the crater
  for (let i = 0; i < 16; i++) {
    const f = ((t * 0.22 + i * 11) % 176), k = f / 176;
    const px = x + 4 + f * 0.62 + k * k * 60 + Math.sin((f + i * 20) / 17) * 2, py = y - 8 - f * 0.3 + k * k * 4;
    ctx.globalAlpha = 0.5 * (1 - k * 0.65);
    oval(px, py, 5 + k * 14, 3.5 + k * 6, i % 2 ? '#3e3346' : '#4d4052');
    if (k < 0.3) { ctx.globalAlpha = 0.35 * (1 - k / 0.3); oval(px, py + 2, 4 + k * 10, 1.5 + k * 3, '#c8643a'); }
  }
  ctx.globalAlpha = 1;
}
// slow drifting embers over the lava lane (world space)
function embers(x0, x1, cx, t) {
  for (let i = 0; i < 26; i++) {
    const h = hsh(i * 3.7 + 11), wx = x0 + h * (x1 - x0);
    if (wx < cx - 10 || wx > cx + W + 10) continue;
    const f = (t * (0.35 + hsh(i * 1.3) * 0.3) + i * 29) % 150, y = groundAt(wx) - 4 - f;
    const x = wx + Math.sin((f + i * 13) / 19) * 6 + f * 0.12;
    ctx.globalAlpha = 1 - f / 150;
    R(Math.round(x), Math.round(y), i % 3 ? 1 : 2, i % 3 ? 1 : 2, i % 2 ? LAVA_L : LAVA);
  }
  ctx.globalAlpha = 1;
}
// what is left of a barrier the horns broke: two stumps, the board on the ground, brass bits
function brokenBarrier(x, g) {
  RO(x - 9, g - 9, 6, 9, wood); RO(x + 6, g - 6, 6, 6, wood);
  R(x - 8, g - 10, 4, 1, '#da9a54');
  ctx.save(); ctx.translate(x + 14, g - 4); ctx.rotate(0.12);
  RO(-12, -4, 26, 6, ink); for (let i = 0; i < 3; i++) line(-9 + i * 8, 1, -4 + i * 8, -3, 3, brass);
  ctx.restore();
  for (const [dx, dy, w] of [[-18, -2, 3], [-13, -1, 2], [3, -2, 2], [30, -1, 3], [35, -2, 2]]) { R(x + dx, g + dy, w, 2, brass); R(x + dx, g + dy, 1, 1, '#ffe3a2'); }
}

// --------------------------------------------------------------------------------------- the finish (Photo Finish)
// a grandstand of hatchlings behind the finish arch: two teal benches on wood legs, fans with pennants
function finishStand(x0, g, t) {
  const w = 150;
  for (const [dy, dx] of [[-46, 0], [-72, 14]]) {
    for (let x = x0 + dx + 4; x < x0 + w; x += 24) line(x, g + dy + 4, x, g, 3, wood);
    RO(x0 + dx, g + dy, w - dx, 5, teal); R(x0 + dx + 1, g + dy, w - dx - 2, 1, cream);
  }
  const fans = [[x0 + 30, -72, 0, 'hop'], [x0 + 54, -72, 3, 'hop'], [x0 + 80, -72, 1, 'hop'], [x0 + 106, -72, 2, 'duck'], [x0 + 130, -72, 0, 'duck'],
    [x0 + 22, -46, 2, 'hop'], [x0 + 44, -46, 1, 'hop'], [x0 + 70, -46, 3, 'hop'], [x0 + 104, -46, 0, 'hop'], [x0 + 128, -46, 2, 'hop']];
  fans.forEach(([x, dy, v, pose], j) => {
    const hop = pose === 'hop' ? Math.round(Math.max(0, Math.sin((t - j * 9) / 15)) * 3) : 4;
    if (pose === 'hop' && j % 3 === 1) {
      const sw = Math.sin(t / 13 + j) * 3, y = g + dy - 14 - hop;
      line(x + 6, y + 8, x + 6 + sw, y - 10, 1, '#d7cdb5');
      shape([[x + 6 + sw, y - 11], [x + 17 + sw, y - 7], [x + 6 + sw, y - 3]], [red, cream, mint][j % 3]);
    }
    ctx.save(); ctx.translate(x, g + dy - hop); ctx.scale(0.8, 0.8);
    M8.hatchling(0, 0, -1, { v, pose: pose === 'duck' ? 'sit' : 'hop', t: t + j * 7 });
    ctx.restore();
    if (j === 4) {   // the top row's rail: the two at its end duck behind it as the camera aims
      RO(x0 + 16, g - 80, w - 18, 17, teal); R(x0 + 17, g - 80, w - 20, 1, cream); R(x0 + 17, g - 64, w - 20, 1, '#184f56');
      for (let k = 0; k < 6; k++) { R(x0 + 24 + k * 22, g - 77, 2, 3, brass); R(x0 + 30 + k * 22, g - 78, 1, 14, '#184f56'); }
      for (const dx of [100, 124]) { RO(x0 + dx, g - 82, 3, 2, '#8fbf7a'); RO(x0 + dx + 7, g - 82, 3, 2, '#8fbf7a'); }   // paws on the rail
    }
  });
}
// the egg-cup trophy on a little table
function trophy(x, g) {
  RO(x - 13, g - 22, 26, 4, wood); R(x - 12, g - 22, 24, 1, '#da9a54');
  for (const dx of [-11, 9]) RO(x + dx, g - 18, 2, 18, wood);
  const y = g - 23;
  RO(x - 5, y - 3, 10, 3, brass); RO(x - 2, y - 9, 4, 6, brass);
  shape([[x - 9, y - 22], [x + 9, y - 22], [x + 7, y - 13], [x + 3, y - 9], [x - 3, y - 9], [x - 7, y - 13]], ink);
  shape([[x - 8, y - 21], [x + 8, y - 21], [x + 6, y - 14], [x + 2, y - 10], [x - 2, y - 10], [x - 6, y - 14]], brass);
  R(x - 6, y - 20, 2, 7, '#ffe3a2');
  for (const d of [-1, 1]) { ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + d * 10, y - 17, 3, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = brass; ctx.lineWidth = 1; ctx.stroke(); }
  shape([[x - 2, y - 13], [x - 5, y - 4], [x - 1, y - 6]], red); shape([[x + 2, y - 13], [x + 5, y - 4], [x + 1, y - 6]], red);
  text('1', x + 1, y - 19, ink, 1, 'center', null);
}

// ------------------------------------------------------------------------------------------------------------ scenes
const SCENES = {};
// ---- AREA 4, TOPS TAKES THE INSIDE LANE: a SPRINGFIN at the top of its first boing, a SHUTTERBUG waiting behind it
SCENES.springfin = {
  cam: 4540, keep: () => false,
  setup() {
    const p = G.p;
    G.props = G.props.filter(o => o.k !== 'tops' && o.k !== 'topsrun');
    if (!p.ride) boardRide(p, L8.newTops());
    Derby.breakBarrier(4140); Derby.breakBarrier(4520);
  },
  hero: { x: 4604 },
  cart: 4840,
  hint: 'SPRINGFIN! WAIT TILL THE RING GOES OUT   C: CHARGE',
  bg(cx) { ashPlume(VOLC.x, VOLC.y, G.t); bannerPtero(52, 44, G.t); },
  ground(cx) { brokenBarrier(4548, groundAt(4548)); },
  front(cx) { ctx.save(); ctx.translate(-cx, 0); embers(4300, 4930, cx, G.t); ctx.restore(); },
  stage() {
    const out = [], fx = 4680, g = groundAt(fx), t = G.t;
    out.push(mock(fx, g, e => {
      crack(e.x, e.y, t);
      ring(e.x, e.y, 30);
      // the two boings it will make: one lit (this one), one to come
      for (const [k, on] of [[-1, true], [1, false]]) { const dx = e.x + k * 6; RO(dx - 2, e.y + 7, 5, 5, on ? '#ffe276' : '#3a3f5c'); }
      const fy = e.y - 76;
      for (let i = 0; i < 3; i++) R(e.x - 1, e.y - 8 - i * 10, 2, 5, 'rgba(255,190,90,0.55)');      // the boing's path
      springfin(e.x, fy, t);
      bang(e.x - 1, fy - 18);
      text('BOING!', e.x + 30, fy - 20, cream, 1, 'center');
    }));
    const sx = 4966, sg = groundAt(sx);
    out.push(mock(sx, sg - 72, e => { for (let i = 0; i < 3; i++) R(e.x + 14 + i * 3, e.y - 3 + i * 4, 6 - i, 1, "rgba(255,240,189,0.5)"); shutterbug(e.x, e.y, t, false); }));
    return out;
  }
};
const VOLC = { x: 312, y: 58 };          // the crater on the screen at camera 4540 (Mission 8's volcano backdrop)

// ---- PHOTO FINISH, ACT 2: DOUBLE EXPOSURE (frame 1, a portrait, on the hero; frame 2, a low shot, under it)
const isCam = e => e.type === 'photoFinish';
SCENES.photo = {
  cam: PHOTO, keep: isCam,
  hero: { x: PHOTO + 150, facing: -1, vx: -1.2 },
  hint: '1: STEP OUT OF THE FRAME  2: JUMP AT THE BEEP',
  setup() { ENEMY_TYPES.photoFinish.draw = e => paintGlintPieces(e, () => A.camera(e)); },
  pin() {
    const e = G.enemies.find(isCam); if (!e) return;
    e.active = true; e.dead = false; e.dying = false; e.max = 7; e.hp = 4; e.x = PHOTO + 350; e.y = groundAt(e.x);
    e.phase = 'aim'; e.clock = 48; e.wave = null; e.frames = []; e.shot = 'portrait'; e.mark = PHOTO + 150;
    G.items = []; G.warnT = 0;
  },
  behind(cx) {
    const g = groundAt(PHOTO + 400);
    finishStand(PHOTO + 330, g, G.t);
  },
  ground(cx) {
    A.dryingLine(PHOTO, 3);
    const g = groundAt(PHOTO + 400);
    A.flags(PHOTO + 226, g - 152, 250);                  // the doubled bunting
    trophy(PHOTO + 428, g);
    M8.captain(PHOTO + 456, g, -1, { pose: 'wave', t: G.t });
  },
  stage() {
    const out = [], x = PHOTO + 150, g = groundAt(x), p = G.p;
    out.push(mock(x, g, e => {
      stripe(e.x, g, 124, 11); tag(e.x - 70, g - 8, 2);     // frame 2: the LOW SHOT strip
      stripe(e.x, g, 66, 80); tag(e.x - 42, g - 76, 1);       // frame 1: the PORTRAIT frame on the hero
    }));
    // the cue: what to do for each picture, each with its own bar
    out.push(mock(x, g, e => {
      const s1 = '1: STEP OUT!', s2 = '2: JUMP!', w = 154, bx = e.x - w / 2, by = g - 80 - 30;
      RO(bx, by, w, 17, ink);
      text(s1, bx + 6, by + 3, cream, 1, 'left', null); text(s2, bx + w - 6, by + 3, cream, 1, 'right', null);
      R(bx + 4, by + 13, 70, 2, '#3a3f5c'); R(bx + 4, by + 13, Math.round(70 * 2 / 3), 2, brass);
      R(bx + w - 54, by + 13, 50, 2, '#3a3f5c'); R(bx + w - 54, by + 13, 25, 2, mint);
    }));
    return out;
  },
  hud() {
    // the act lamps under the boss bar: act 2 of 3
    const x = 151, y = 56;
    RO(x, y, 178, 12, ink);
    text('ACT 2: ACTION SHOTS', x + 5, y + 3, '#ffe066', 1, 'left', null);
    for (let i = 0; i < 3; i++) { R(x + 122 + i * 18, y + 3, 12, 6, '#10142a'); R(x + 123 + i * 18, y + 4, 10, 4, i < 2 ? '#ffe066' : '#3a3f5c'); }
  }
};

// ------------------------------------------------------------------------------------------------------- the runner
M9U.S = { springfin, shutterbug, ring, stripe, bannerPtero, ashPlume, embers, crack, trophy, finishStand };
M9U.SCENES = SCENES; M9U.VOLC = VOLC;
M9U.scene = name => {
  const sc = SCENES[name], L = DERBY, u0 = update;
  if (!sc) throw new Error('no scene ' + name);
  let ready = false;
  update = function () {
    if (sc.cam != null) G.cam.x = sc.cam;
    const r = u0();
    const p = G.p, h = sc.hero || {};
    if (!ready) { ready = true; if (sc.setup) sc.setup(); }
    if (sc.cam != null) G.cam.x = sc.cam;
    G.enemies = G.enemies.filter(e => e.type !== 'm9umock' && (!sc.keep || sc.keep(e)));
    G.eb = []; G.pb = []; G.texts = []; G.banner = null; G.big = null; G.shake = 0; G.goT = 0; G.warnT = 0;
    if (h.x != null) { p.x = h.x; p.y = groundAt(p.x); }
    p.vx = h.vx || 0; p.vy = 0; p.kb = 0; p.inv = 0; p.facing = h.facing || 1; p.aim = 'fwd';
    p.onGround = true; p.crouch = false; p.muzzle = 0; p.knife = 0;
    if (p.ride) { p.ride.charge = 0; p.ride.ccd = 0; p.ride.jab = 0; p.ride.hitT = 0; }
    if (sc.pin) sc.pin();
    for (const e of sc.stage() || []) G.enemies.push(e);
    return r;
  };
  const bg0 = L.drawBG, gr0 = L.drawGround, fr0 = L.drawFront, hud0 = L.drawHUD;
  L.drawBG = function (cx) { bg0.call(this, cx); if (sc.bg) sc.bg(cx); };
  L.drawGround = function (cx) {
    if (sc.behind) sc.behind(cx);
    const c0 = A.cart;
    if (sc.cart != null) A.cart = () => {};
    try { gr0.call(this, cx); } finally { A.cart = c0; }
    if (sc.cart != null) A.cart(sc.cart, railY(sc.cart) - 1, sc.cart / 6, 0, clamp((sc.cart - 1700) / (NET - 1700), 0, 1) * 0.9);
    if (sc.ground) sc.ground(cx);
  };
  L.drawFront = function (cx) { if (fr0) fr0.call(this, cx); if (sc.front) sc.front(cx); };
  L.drawHUD = function () {
    // the level's own hint is replaced by the scene's (same box, same font); the Egg Cam is off (the cart is on screen)
    const R0 = R, T0 = text, ec = A.eggCam;
    R = (x, y, w, h, c) => (y === H - 19 && h === 14 ? undefined : R0(x, y, w, h, c));
    text = (s, x, y, ...a) => (y === H - 16 ? undefined : T0(s, x, y, ...a));
    A.eggCam = () => {};
    try { hud0.call(this); } finally { R = R0; text = T0; A.eggCam = ec; }
    if (sc.hint) { const w = sc.hint.length * 6 + 14; R((W - w) / 2, H - 19, w, 14, 'rgba(22,28,33,0.9)'); text(sc.hint, W / 2, H - 16, cream, 1, 'center'); }
    if (sc.hud) sc.hud();
  };
};
}
