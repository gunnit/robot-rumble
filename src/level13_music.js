'use strict';
// Mission 13's tunes: a minor waltz-free march over a ticking clock (the hat is the tick, the high note on the bar the
// tock). The Count's tune is the same idea a step darker; it gets faster with each act (L13.music, called every frame).
{
const tick = { kick: 'x...x...', snare: '..x...x.', hat: 'xxxxxxxx' };
TRACKS.tower13 = { bpm: 126, lead: 'triangle', drums: { kick: 'x...', snare: '....x...', hat: 'x.' },
  bass: [38, 0, 45, 0, 38, 0, 45, 0, 34, 0, 41, 0, 34, 0, 41, 0, 36, 0, 43, 0, 36, 0, 43, 0, 33, 0, 40, 0, 33, 0, 37, 0],
  mel: [74, 0, 77, 81, 0, 77, 74, 0, 70, 0, 74, 77, 0, 74, 70, 0, 72, 0, 76, 79, 0, 76, 72, 0, 69, 73, 76, 0, 79, 76, 73, 0,
    86, 0, 81, 77, 0, 81, 86, 0, 82, 0, 77, 74, 0, 77, 82, 0, 84, 0, 79, 76, 0, 79, 84, 0, 81, 0, 79, 0, 76, 0, 73, 0] };
const fight = bpm => ({ bpm, lead: 'square', drums: tick,
  bass: [38, 38, 50, 38, 41, 41, 53, 41, 36, 36, 48, 36, 33, 33, 45, 37],
  mel: [74, 0, 74, 77, 81, 0, 80, 81, 82, 0, 81, 77, 74, 0, 73, 0, 72, 0, 72, 76, 79, 0, 78, 79, 81, 79, 76, 73, 69, 0, 73, 76] });
TRACKS.count13 = fight(150); TRACKS.count13b = fight(166); TRACKS.count13c = fight(184);
TRACKS.dawn13 = { bpm: 112, lead: 'triangle', drums: { kick: 'x...', snare: '....x...', hat: '.x' },
  bass: [50, 0, 57, 0, 55, 0, 62, 0, 47, 0, 54, 0, 45, 0, 52, 0], mel: [78, 0, 81, 0, 86, 0, 83, 81, 83, 0, 79, 0, 74, 0, 0, 0, 74, 78, 81, 0, 83, 0, 81, 78, 76, 0, 73, 76, 74, 0, 0, 0] };
let playing = 0;
L13.music = () => {
  const S = L13.s;
  if (!S.fight) { playing = 0; return; }
  if (S.act !== playing) { playing = S.act; Music.play(['count13', 'count13b', 'count13c'][playing]); }
};
}
