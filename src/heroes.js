'use strict';
// ============================================================
// Heroes
// ============================================================
const SKIN = '#f8cfa8', SKIND = '#d9a07c';
const BOOT = '#5b3a26', BOOTD = '#3f281a', BOOTL = '#7d5236', SOLE = '#2a1a12';
const INES_HAIR = { h: '#e8762c', H: '#b4521a', j: '#ffab5e', y: '#ffd84d' };
const HEROES = [
  {
    name: 'INES', col: '#d7a6ef',
    out: '#9b59b6', outD: '#6c3483', outL: '#c58fe0', pants: '#33467d', pantsD: '#243258',
    strap: '#7a5230', acc: '#ffd84d', pack: '#6b7a3a', packL: '#8a9a4e',
    head: null,   // src/characters.js
    tail: makeSprite([
      '....kk.',
      '...kyyk',
      '..khhyk',
      '.khhhhk',
      'khhjhk.',
      'khhhHk.',
      '.kHHk..',
      '..kk...'
    ], { k: OUT, ...INES_HAIR })
  },
  {
    name: 'MATHIAS', col: '#8be0a8',
    out: '#2ecc71', outD: '#1d8a4a', outL: '#7be3a6', pants: '#6b6b45', pantsD: '#4d4d31',
    strap: '#6b4423', acc: '#ffd84d', pack: '#7a5a3a', packL: '#9a7a52',
    head: null   // src/characters.js
  }
];
function flashAt(x, y, big) {
  // a star with a long tongue forward, a hot core and two stray sparks (graphics polish, 2026-12)
  const a = big ? 6 : 4;
  R(x - a, y - 1, a * 2 + 1, 3, '#ff8c2e'); R(x - 1, y - a, 3, a * 2 + 1, '#ff8c2e');
  R(x - a + 1, y, a * 2 + 4, 1, '#ffb52e'); R(x, y - a + 1, 1, a * 2 - 1, '#ffb52e');
  R(x - 3, y - 3, 2, 2, '#ffb52e'); R(x + 2, y - 3, 2, 2, '#ffb52e'); R(x - 3, y + 2, 2, 2, '#ffb52e'); R(x + 2, y + 2, 2, 2, '#ffb52e');
  R(x - 2, y - 2, 5, 5, '#ffe066'); R(x - 1, y - 1, 3, 3, '#ffffff'); R(x + 2, y, a + 1, 1, '#fff6c0');
  R(x + a + 3, y - 3, 1, 1, '#ffe066'); R(x + a + 2, y + 3, 1, 1, '#ffe066');
}

// Draws a hero with feet at (x, y). o = { pose, t, aim, weapon, muzzle, knife, rot, empty, vy }
// (empty: empty hands, arms at the sides, for the story's rooms). The picture is painted in src/characters.js.
function drawHero(h, x, y, facing, o) { CHR.drawHero(h, x, y, facing, o); }
