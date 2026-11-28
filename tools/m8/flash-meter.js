// Harness extra (sim): how much does a mission flash?
//
// Why: a picture that flashes more than three times a second over part of the view can set off a seizure in a
// photosensitive child. The limits used here are those of WCAG 2.3.1 ("three flashes or below threshold"):
//   - a flash is a pair of opposing changes in relative luminance of a tenth of white or more, the darker state
//     below 0.8; a red flash is such a pair to or from a saturated red (R / (R + G + B) >= 0.8 in linear light, a
//     change of more than 20 in (R - G - B) x 320);
//   - no more than three within any one second, unless the flashing area is small: under a quarter of a 10 degree
//     field of view, which for this picture shown full-screen is about 3600 of its 129600 pixels (2.8 %).
// This is a meter after those published limits, not a certified analyser, and it reads one run of the bot.
//
//   node tools/harness/harness.mjs sim --level 8 --seed 1 --extra tools/m8/flash-meter.js 2>&1 | grep FLASH
//       (three to five minutes for a mission that the bot wins; a run holds about half a gigabyte)
//   node tools/m8/flash-meter-test.mjs          the meter on pictures whose answer is known (a minute)
//
// How it measures. Every frame is painted, and painting takes its random numbers from a generator of its own, as in
// paint-apart.js: what is painted cannot change the game. (So the run is the bot's, but not to the frame the
// harness's plain run, where the picture of every 15th frame takes the screen shake's numbers from the game's own:
// Mission 8, seed 1, is 206.4 s and 27550 points in both, with one of the eleven hits in another area.) The picture
// is cut into cells of 10 x 10 pixels and each cell's mean luminance (and redness) is followed: a change of the size
// above, opposite to the cell's last one, is a "turn"; two turns are a flash. A cell counts whole or not at all, so
// area is rough: a solid shape reads up to twice its size, a bright line one pixel thin reads as every cell it runs
// through (ten times its size), and specks spread thinly over many cells are not seen. Near 3600 px2, look at the
// frames before believing a reading.
//   in step   cells that turn the same way within 3 frames, more of them one way than the other by the area named
//             (3600 px2, or a quarter of the picture). That is a strobe: a hit flash, a blinking banner, lightning.
//             Counted: the most flashes within any one second, and for how long there were more than three.
//   moving    the largest area of cells that each flash more than three times a second, in step or not. Detail
//             that scrolls past (a streaked ground at a run) shows up here and not above: it turns some cells
//             lighter and as many darker at once. A regular grating scrolling past does count in step, as it should.
// Each time the play ends (the win, or a game over, after which the bot goes on with a continue) it prints, to
// stderr, six lines that start with FLASH: everything up to there. The last six are the whole run:  ... | tail -6
{
  const CELL = 10, SECOND = 60, LIMIT = 3, SMALL = 3600;
  const LIN = new Float64Array(256);
  for (let i = 0; i < 256; i++) { const c = i / 255; LIN[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }

  // FLASHMETER(w, h): frame(rgba) once per frame, result() at the end
  window.FLASHMETER = function (w, h) {
    const bw = Math.ceil(w / CELL), n = bw * Math.ceil(h / CELL);
    // one follower per measure: where each cell last turned (ref), how far it has gone since (ext), which way (dir),
    // the frames of its turns within the last second (times); per frame, how many cells turned up and down
    const follower = (step, dark) => ({ step, dark, ref: new Float64Array(n), ext: new Float64Array(n), dir: new Int8Array(n), times: Array.from({ length: n }, () => []), ups: [], downs: [], busy: [] });
    const light = follower(0.1, 0.8), red = follower(20 / 320, Infinity);
    const sumL = new Float64Array(n), sumR = new Float64Array(n), count = new Float64Array(n);
    let f = 0;
    function follow(S, i, v) {
      if (f === 0) { S.ref[i] = S.ext[i] = v; return 0; }
      const d = S.dir[i];
      if (d === 0) {                                      // before its first turn: any change of the size counts
        if (Math.abs(v - S.ref[i]) < S.step || Math.min(v, S.ref[i]) >= S.dark) return 0;
        S.dir[i] = v > S.ref[i] ? 1 : -1; S.ext[i] = v; S.times[i].push(f); return S.dir[i];
      }
      if ((v - S.ext[i]) * d > 0) { S.ext[i] = v; return 0; }                    // further the same way
      if ((S.ext[i] - v) * d < S.step || Math.min(v, S.ext[i]) >= S.dark) return 0;
      S.dir[i] = -d; S.ref[i] = S.ext[i]; S.ext[i] = v; S.times[i].push(f); return -d;
    }
    function frame(px) {
      sumL.fill(0); sumR.fill(0); count.fill(0);
      for (let y = 0, p = 0; y < h; y++) {
        const row = Math.floor(y / CELL) * bw;
        for (let x = 0; x < w; x++, p += 4) {
          const r = LIN[px[p]], g = LIN[px[p + 1]], b = LIN[px[p + 2]], i = row + Math.floor(x / CELL), all = r + g + b;
          sumL[i] += 0.2126 * r + 0.7152 * g + 0.0722 * b;
          if (all > 0 && r / all >= 0.8) sumR[i] += r - g - b;
          count[i]++;
        }
      }
      for (const [S, sum] of [[light, sumL], [red, sumR]]) {
        let up = 0, down = 0, busy = 0;
        for (let i = 0; i < n; i++) {
          const t = follow(S, i, sum[i] / count[i]);
          if (t > 0) up++; else if (t < 0) down++;
          const q = S.times[i]; while (q.length && q[0] <= f - SECOND) q.shift();
          if (q.length > LIMIT * 2) busy++;
        }
        S.ups.push(up); S.downs.push(down); S.busy.push(busy);
      }
      f++;
    }
    // flashes in step over `cells` cells or more
    function inStep(S, cells) {
      const turns = [];                                  // [frame, +1 | -1], each the opposite of the one before
      for (let k = 1; k < f - 1; k++) {
        const net = S.ups[k - 1] + S.ups[k] + S.ups[k + 1] - S.downs[k - 1] - S.downs[k] - S.downs[k + 1];
        const d = net >= cells ? 1 : net <= -cells ? -1 : 0;
        if (d && (!turns.length || turns[turns.length - 1][1] !== d)) turns.push([k, d]);
      }
      let most = 0, at = 0, over = 0;
      for (let k = 0, a = 0, b = 0; k < f; k++) {       // turns[a .. b - 1] are those of the second that ends at frame k
        while (b < turns.length && turns[b][0] <= k) b++;
        while (a < b && turns[a][0] <= k - SECOND) a++;
        if (b - a > most) { most = b - a; at = k; }
        if (b - a > LIMIT * 2) over++;
      }
      return { turns: turns.length, most: most / 2, at, over };
    }
    const result = () => {
      const part = S => ({ small: inStep(S, Math.round(SMALL / (CELL * CELL))), quarter: inStep(S, Math.round(n / 4)), moving: Math.max(0, ...S.busy) * CELL * CELL, movingAt: S.busy.indexOf(Math.max(0, ...S.busy)) });
      return { frames: f, light: part(light), red: part(red) };
    };
    return { frame, result };
  };

  // in a run of the game: paint and measure every frame, report when the play ends
  if (typeof update === 'function' && typeof draw === 'function' && typeof ctx !== 'undefined') {
    const game = Math.random;
    let b = 12345, painting = false, ended = false;
    Math.random = function () { if (!painting) return game(); b = (Math.imul(b, 1103515245) + 12345) >>> 0; return b / 4294967296; };
    const d = draw, u = update, M = window.FLASHMETER(W, H), area = [];
    draw = function () {};                               // (the harness's own pictures, every 15th frame: not needed here)
    update = function () {
      const r = u();
      painting = true; try { d(); } finally { painting = false; }
      M.frame(ctx.getImageData(0, 0, W, H).data);
      area.push(G.state === 'play' ? G.section + 1 : 0);
      // a report each time the play ends, of everything up to there: a bot that is game over goes on after a continue
      const end = G.state === 'win' || G.state === 'allclear' || G.state === 'over', first = end && !ended;
      ended = end;
      if (first) {
        const R = M.result(), where = k => 'frame ' + k + (area[k] ? ', area ' + area[k] : '');
        const line = (name, q) => 'FLASH   ' + name + ': at most ' + q.most.toFixed(1) + ' a second' + (q.most ? ' (' + where(q.at) + ')' : '') + ', more than ' + LIMIT + ' a second for ' + (q.over / SECOND).toFixed(1) + ' s';
        console.log('FLASH mission ' + (G.level + 1) + ' up to ' + (G.state === 'over' ? 'a game over' : 'the win') + ': ' + R.frames + ' frames (' + (R.frames / SECOND).toFixed(0) + ' s), every one painted. Flashes in step:');
        console.log(line('light and dark, ' + SMALL + ' px2 or more', R.light.small));
        console.log(line('light and dark, a quarter of the picture or more', R.light.quarter));
        console.log(line('saturated red, ' + SMALL + ' px2 or more', R.red.small));
        console.log(line('saturated red, a quarter of the picture or more', R.red.quarter));
        console.log('FLASH   moving detail (cells that flash more than ' + LIMIT + ' times a second, in step or not): light and dark up to ' + R.light.moving + ' px2 (' + where(R.light.movingAt) + '), saturated red up to ' + R.red.moving + ' px2 (' + where(R.red.movingAt) + ')');
      }
      return r;
    };
  }
}
