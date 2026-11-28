#!/usr/bin/env node
// The flash meter (tools/m8/flash-meter.js) tried on pictures whose answer is known: a meter nobody checked proves
// nothing about a mission. Each case paints a few seconds of 480 x 270 frames, 60 a second, and reads the meter.
//   node tools/m8/flash-meter-test.mjs          Exit code 1 when a check fails.
//   node tools/m8/flash-meter-test.mjs memory   only this: the meter in a real run of the harness (half a minute)
import fs from 'node:fs';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (process.argv[2] === 'memory') {
  // The canvas library gives the memory of a picture that was read back only when the event loop turns, so the
  // harness's run loop lets it turn now and then (harness.mjs, sim). Without that a run with the meter holds half a
  // megabyte per frame to its end, about 6 GB for Mission 8. Here: the first 1500 frames of Mission 8.
  const here = p => fileURLToPath(new URL(p, import.meta.url));
  const tell = 'data:text/javascript,' + encodeURIComponent('process.on("exit", () => process.stderr.write("HELD " + process.memoryUsage().rss + "\\n"));');
  const r = spawnSync(process.execPath, ['--import', tell, here('../harness/harness.mjs'), 'sim', '--level', '8', '--seed', '1', '--frames', '1500', '--extra', here('./flash-meter.js')],
    { encoding: 'utf8', maxBuffer: 1 << 26, env: { ...process.env, RR_GAME: process.env.RR_GAME || here('../..') } });
  const m = /HELD (\d+)/.exec(r.stderr || ''), mb = m ? Math.round(+m[1] / 1048576) : NaN;
  let res = null; try { res = JSON.parse(r.stdout); } catch (e) { /* said below */ }
  const good = !!res && res.frames === 1500 && res.errors.length === 0 && mb < 600;
  console.log((good ? 'ok   ' : 'FAIL ') + 'the meter in a harness run, 1500 frames of Mission 8: ' + mb + ' MB held at the end (it must stay under 600)' + (res ? ', errors: ' + res.errors.length : '; the run gave no result: ' + String(r.stderr).slice(-300)));
  process.exit(good ? 0 : 1);
}
const box = {};
box.window = box;
vm.runInNewContext(fs.readFileSync(new URL('./flash-meter.js', import.meta.url), 'utf8'), box, { filename: 'flash-meter.js' });
const W = 480, H = 270, CELL = 100;
let fails = 0, checks = 0;
const ok = (c, m) => { checks++; if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
// paint(d, f) draws frame f on black; returns the meter's result after `seconds`
function run(seconds, paint) {
  const m = box.FLASHMETER(W, H), d = new Uint8ClampedArray(W * H * 4);
  for (let f = 0; f < seconds * 60; f++) { d.fill(0); for (let i = 3; i < d.length; i += 4) d[i] = 255; paint(d, f); m.frame(d); }
  return m.result();
}
const rect = (d, x0, y0, w, h, r, g, b) => { for (let y = Math.max(0, y0); y < Math.min(H, y0 + h); y++) for (let x = Math.max(0, x0); x < Math.min(W, x0 + w); x++) { const p = (y * W + x) * 4; d[p] = r; d[p + 1] = g; d[p + 2] = b; } };
const on = (f, hz) => Math.floor(f / (30 / hz)) % 2 === 0;      // hz flashes a second: lit for 30 / hz frames, dark for as many

{ const r = run(3, d => rect(d, 0, 0, W, H, 90, 120, 200));
  ok(r.light.small.turns === 0 && r.red.small.turns === 0 && r.light.moving === 0 && r.red.moving === 0, 'a still picture: no flash of any kind'); }
{ const r = run(3, (d, f) => { if (on(f, 5)) rect(d, 0, 0, W, H, 255, 255, 255); });
  ok(r.light.quarter.most === 5 && r.light.small.most === 5 && r.light.quarter.over > 100, 'the whole picture black and white 5 times a second: ' + r.light.quarter.most + ' flashes a second, over the limit for ' + r.light.quarter.over + ' frames');
  ok(r.light.moving === W * H, 'and every cell of it flashes (' + r.light.moving + ' px2)'); }
{ const r = run(3, (d, f) => { if (on(f, 3)) rect(d, 0, 0, W, H, 255, 255, 255); });
  ok(r.light.quarter.most === 3 && r.light.quarter.over === 0, 'the whole picture 3 times a second: ' + r.light.quarter.most + ' flashes a second, which is the limit and not over it (' + r.light.quarter.over + ' frames over)');
  ok(r.light.moving === 0, 'and no cell of it counts as flashing MORE than 3 times a second (' + r.light.moving + ' px2)'); }
{ const r = run(3, (d, f) => { if (on(f, 5)) rect(d, 100, 60, 160, 120, 255, 255, 255); });
  ok(r.light.small.most === 5 && r.light.quarter.turns === 0, 'a field of 160 x 120 (15 % of the picture) 5 times a second: ' + r.light.small.most + ' on the small area, none on a quarter of the picture'); }
{ const r = run(3, (d, f) => { if (on(f, 5)) rect(d, 100, 60, 240, 140, 255, 255, 255); });
  ok(r.light.quarter.most === 5, 'a field of 240 x 140 (26 % of the picture) 5 times a second: ' + r.light.quarter.most + ' on a quarter of the picture'); }
{ // a flash that takes two frames to cross its area: the left half one frame before the right half (1800 px2 each)
  const r = run(3, (d, f) => { if (on(f, 5)) rect(d, 100, 100, 30, 60, 255, 255, 255); if (on(f - 1, 5)) rect(d, 130, 100, 30, 60, 255, 255, 255); });
  ok(r.light.small.most === 5, 'a square of 60 x 60 whose halves light up one frame apart: still one flash, ' + r.light.small.most + ' a second'); }
{ const r = run(3, (d, f) => { if (on(f, 5)) rect(d, 100, 100, 60, 60, 255, 255, 255); });
  ok(r.light.small.most === 5 && r.light.quarter.turns === 0, 'a square of 60 x 60 (3600 px2) 5 times a second: ' + r.light.small.most + ' flashes a second on the small area, none on a quarter of the picture'); }
{ const r = run(3, (d, f) => { if (on(f, 5)) rect(d, 100, 100, 50, 50, 255, 255, 255); });
  ok(r.light.small.turns === 0 && r.light.moving === 25 * CELL, 'a square of 50 x 50 (2500 px2) 5 times a second: too small to count in step; its 25 cells show as flashing cells (' + r.light.moving + ' px2)'); }
{ // a scrolling ground with bright streaks at odd places (a texture, not a grating): 4 px a frame
  const streaks = []; let s = 7; const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
  for (let i = 0; i < 400; i++) streaks.push([Math.floor(rnd() * 4000), 200 + Math.floor(rnd() * 66), 3 + Math.floor(rnd() * 14), 2 + Math.floor(rnd() * 3)]);
  const r = run(4, (d, f) => { for (const [x, y, w, h] of streaks) { const sx = ((x - f * 4) % 4000 + 4000) % 4000; if (sx < W + 20) rect(d, sx - 20, y, w, h, 255, 240, 200); } });
  ok(r.light.moving >= 5000 && r.light.small.over === 0, 'a streaked ground scrolling 4 px a frame: cells flash (' + r.light.moving + ' px2 at once), but not in step (at most ' + r.light.small.most + ' flashes a second, 0 frames over)'); }
{ // the same speed, bars of 20 px every 40 px: a grating in step with itself IS a flash, and the meter says so
  const r = run(4, (d, f) => { for (let x = (f * 4) % 40 - 40; x < W; x += 40) rect(d, x, 200, 20, 70, 255, 255, 255); });
  ok(r.light.small.most > 3 && r.light.small.over > 0, 'bars of 20 px every 40 px scrolling 4 px a frame (a grating): counted as flashing, ' + r.light.small.most + ' a second'); }
{ const r = run(6, (d, f) => { const v = Math.round(127.5 + 127.5 * Math.sin(f / 120 * Math.PI * 2)); rect(d, 0, 0, W, H, v, v, v); });
  ok(r.light.quarter.most <= 1 && r.light.quarter.turns >= 4, 'a slow swell (once in two seconds): at most ' + r.light.quarter.most + ' flash a second'); }
{ const r = run(3, (d, f) => { const v = on(f, 5) ? 70 : 40; rect(d, 0, 0, W, H, v, v, v); });
  ok(r.light.quarter.turns === 0 && r.light.moving === 0, 'a faint flicker (under a tenth of white) 5 times a second: not a flash'); }
{ const r = run(3, (d, f) => { const v = on(f, 5) ? 255 : 240; rect(d, 0, 0, W, H, v, v, v); });
  ok(r.light.quarter.turns === 0, 'white to near-white 5 times a second (the darker state above 0.8): not a flash'); }
{ const r = run(3, (d, f) => { if (on(f, 5)) rect(d, 100, 100, 80, 80, 255, 30, 20); });
  ok(r.red.small.most === 5, 'a red square of 80 x 80 5 times a second: ' + r.red.small.most + ' red flashes a second'); }
{ const r = run(3, (d, f) => { rect(d, 100, 100, 80, 80, on(f, 5) ? 255 : 20, 30, on(f, 5) ? 20 : 255); });
  ok(r.red.small.most === 5, 'red to blue 5 times a second: ' + r.red.small.most + ' red flashes a second'); }
{ const r = run(3, (d, f) => { if (on(f, 5)) rect(d, 100, 100, 80, 80, 255, 160, 60); });
  ok(r.red.small.turns === 0 && r.light.small.most === 5, 'an orange square 5 times a second: no red flash, ' + r.light.small.most + ' flashes of light'); }
{ const r = run(3, (d, f) => { if (on(f, 5)) rect(d, 100, 100, 80, 80, 97, 5, 5); });
  ok(r.red.small.most === 5, 'a dark red square 5 times a second (a change of 0.12 in R - G - B): ' + r.red.small.most + ' red flashes a second'); }
{ const r = run(3, (d, f) => { if (on(f, 5)) rect(d, 100, 100, 80, 80, 60, 3, 3); });
  ok(r.red.small.turns === 0, 'a very dark red square 5 times a second (a change of 0.04, under the limit of 0.0625): no red flash'); }
{ const r = run(3, (d, f) => { if (on(f, 5)) rect(d, 100, 100, 80, 80, 0, 255, 0); });
  ok(r.light.small.most === 5, 'a green square 5 times a second (luminance 0.72): ' + r.light.small.most + ' flashes a second'); }
{ const r = run(3, (d, f) => { if (on(f, 5)) rect(d, 100, 100, 80, 80, 0, 0, 255); });
  ok(r.light.small.turns === 0, 'a blue square 5 times a second (luminance 0.07, under a tenth of white): not a flash'); }
{ const r = run(2, (d, f) => { if (f >= 30 && f < 36) rect(d, 100, 100, 80, 80, 255, 255, 255); });
  ok(r.light.small.turns === 2 && r.light.small.most === 1, 'one flash alone (lit for 6 frames): ' + r.light.small.turns + ' turns, ' + r.light.small.most + ' flash'); }
{ // The glint of Mission 8's giants (level8_bosses.js), on 11000 px2 in a giant's green. As it is: a white tint of 15 %
  // for 6 frames, 30 frames apart or more, too faint to be a flash (a change of 0.07 of white). As it was built first:
  // a tint of 45 % for 3 frames, a flash each time: two a second 30 frames apart, three (the limit itself) 20 apart.
  const glints = (gap, len, a) => run(4, (d, f) => { const t = v => (f % gap < len ? Math.round(v + (255 - v) * a) : v); rect(d, 150, 60, 110, 100, t(60), t(150), t(80)); });
  const now = glints(30, 6, 0.15), r = glints(30, 3, 0.45), r20 = glints(20, 3, 0.45);
  ok(now.light.small.turns === 0 && now.light.moving === 0, 'a glint of 15 % white for 6 frames every 30 frames on 11000 px2: not a flash (' + now.light.small.turns + ' turns)');
  ok(r.light.small.most === 2 && r.light.small.over === 0, 'a glint of 45 % white for 3 frames every 30 frames: ' + r.light.small.most + ' flashes a second');
  ok(r20.light.small.most === 3 && r20.light.small.over === 0, 'the same every 20 frames: ' + r20.light.small.most + ' flashes a second, which is the limit and not over it'); }
{ const r = run(2, (d, f) => { if (on(f, 5)) rect(d, 0, 0, W, H, 255, 255, 255); });
  ok(r.frames === 120 && typeof r.light.small.at === 'number' && r.light.small.at > 0 && r.light.small.at < 120, 'the meter says how many frames it saw (' + r.frames + ') and at which frame the worst second ended (' + r.light.small.at + ')'); }
{ // The part that hangs the meter on a game, tried on a little game of its own (120 x 80): played for 119 frames, over
  // at frame 120, on again at 151 (a continue), won at 300. Its picture is all white or all black, 5 times a second, and
  // painting it takes two random numbers, as the engine's screen shake does.
  const lines = [], g = { console: { log: s => lines.push(String(s)) } };
  g.window = g;
  vm.createContext(g);
  vm.runInContext(`
    var W = 120, H = 80, G = { state: 'play', section: 2, level: 7 }, frames = 0, painted = 0, gameNumbers = 0;
    var data = new Uint8ClampedArray(W * H * 4), ctx = { getImageData: function () { return { data: data }; } };
    Math.random = function () { gameNumbers++; return 0.25; };
    function update() { frames++; Math.random(); G.state = frames < 120 ? 'play' : frames <= 150 ? 'over' : frames < 300 ? 'play' : 'win'; }
    function draw() { painted++; Math.random(); Math.random(); data.fill(Math.floor(frames / 6) % 2 ? 255 : 0); }`, g);
  vm.runInContext(fs.readFileSync(new URL('./flash-meter.js', import.meta.url), 'utf8'), g, { filename: 'flash-meter.js' });
  const heads = () => lines.filter(s => /^FLASH mission/.test(s));
  let played = -1, over = [], overStill = -1;
  for (let f = 1; f <= 300; f++) {
    g.update(); if (f % 15 === 0) g.draw();              // as the harness does: a picture of its own every 15th frame
    if (f === 119) played = lines.length;
    if (f === 120) over = heads();
    if (f === 299) overStill = heads().length;
  }
  const all = heads(), text = lines.join('\n');
  ok(played === 0, 'in a game: nothing is said while it is played (' + played + ' lines)');
  ok(over.length === 1 && /^FLASH mission 8 up to a game over: 120 frames \(2 s\), every one painted\./.test(over[0]), 'in a game: a report at the game over: ' + over[0]);
  ok(overStill === 1, 'in a game: no other report while the game is over or goes on after a continue (' + overStill + ')');
  ok(all.length === 2 && /^FLASH mission 8 up to the win: 300 frames \(5 s\), every one painted\./.test(all[1]), 'in a game: and one of the whole run at the win: ' + all[1]);
  ok(g.painted === 300, 'in a game: every frame is painted once, and not again when the harness asks for its picture (' + g.painted + ' pictures in 300 frames)');
  ok(g.gameNumbers === 300, 'in a game: painting takes no random number from the game (' + g.gameNumbers + ' in 300 frames, one each by the game itself)');
  const q = lines.filter(s => /light and dark, a quarter of the picture or more/.test(s)).pop() || '';
  ok(/: at most 5\.0 a second \(frame \d+, area 3\), more than 3 a second for 4\.[0-5] s$/.test(q), 'in a game: the report says what the picture did:' + q.replace('FLASH', '')); }
console.log(fails ? fails + ' of ' + checks + ' checks FAILED' : 'ALL OK (' + checks + ' checks)');
process.exit(fails ? 1 : 0);
