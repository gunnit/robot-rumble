// Harness extra (sim), to be named AFTER tools/m8/flash-meter.js (which paints every frame with a generator of its own):
// how many single pixels turn to or from saturated red more than six times within one second (more than three
// flashes a second), the most per area, with the frame, the camera and the screen shake at that moment.
//   node tools/harness/harness.mjs sim --level 10 --seed 1 --extra tools/m8/flash-meter.js --extra tools/m10/red-pixels.js 2>&1 | grep -a REDPIX
// Why: the meter's "moving detail" counts cells of 10 x 10 pixels whole, so a thin edge reads as ten times its size.
// This counts the pixels themselves. It does not ask whether they turn in step (the meter's first lines do): red
// scenery that scrolls past, or shakes a pixel or two when something blows up, shows up here though it is no strobe.
// Readings on 2026-12-05: tools/m10/notes.md, "Flashing". Prints each time the play ends (a game over, the win).
(() => {
  const N = W * H, LIN = new Float64Array(256);
  for (let i = 0; i < 256; i++) { const c = i / 255; LIN[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  const last = new Uint8Array(N), cnt = new Uint8Array(N), hist = [], best = {};
  let f = 0, was = false;
  const u = update;
  update = function () {
    const r = u(), play = G.state === 'play';
    if (play) {
      const px = ctx.getImageData(0, 0, W, H).data, flip = new Uint8Array(N), old = hist.length >= 60 ? hist.shift() : null;
      let busy = 0;
      for (let i = 0, p = 0; i < N; i++, p += 4) {
        const R = LIN[px[p]], Gr = LIN[px[p + 1]], B = LIN[px[p + 2]], all = R + Gr + B, red = all > 0 && R / all >= 0.8 && R - Gr - B > 20 / 320 ? 1 : 0;
        if (f > 0 && red !== last[i]) { flip[i] = 1; cnt[i]++; }
        if (old && old[i]) cnt[i]--;
        last[i] = red;
        if (cnt[i] > 6) busy++;
      }
      hist.push(flip);
      const a = G.section + 1, b = best[a] || (best[a] = { px2: 0 });
      if (busy > b.px2) { b.px2 = busy; b.frame = f; b.cam = Math.round(G.cam.x); b.shake = +(+G.shake || 0).toFixed(1); }
      f++;
    } else if (was) console.log('REDPIX up to ' + (G.state === 'over' ? 'a game over' : 'the ' + G.state) + ', the most pixels flickering red at once, by area: ' + JSON.stringify(best));
    was = play;
    return r;
  };
})();
