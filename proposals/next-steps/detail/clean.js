'use strict';
// Harness extra for scenery pictures (NOT game content): no robots, no shots, no floating texts or banners, every
// camera lock open, so that a "before" and an "after" frame differ only by the scenery a detail file adds.
//   node tools/harness/harness.mjs render --level N --x X --frames 240 --god --scale 2 \
//     --extra proposals/next-steps/detail/clean.js [--extra proposals/next-steps/detail/m<N>.js] --out ...
{
  const u0 = update;
  update = function () {
    const r = u0();
    if (G.state === 'play' && G.p && G.locks) {
      G.enemies = []; G.eb = []; G.pb = []; G.texts = []; G.banner = null; G.big = null; G.shake = 0; G.warnT = 0;
      for (const l of G.locks) l.done = true;
    }
    return r;
  };
}
