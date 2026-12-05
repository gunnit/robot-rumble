'use strict';
// =====================================================================================================================
// Mission 10: WINTER TOY WORKS, the music (audio.js plays it: one entry per step, MIDI notes, 0 = rest, every step a
// short note). Five tunes that belong together:
//   toyvillage  Snowfall Village: a sleigh tune in G major on a bell (triangle); it opens with three rising notes
//               (D G B) that come back in every other tune
//   sledrun     The Sled Run: the same three notes in E minor at a gallop, the lead hammering the low note
//   toyroom     The Shrinking Room: a music-box waltz in C major (three beats a bar), slow and wide for a giant room
//   jackking    the JACK-IN-THE-BOX KING: a circus jig in D minor (two beats of three). Every eight bars the tune
//               stops for half a bar and one high note pops out, like the lid of his box
//   toylullaby  he is asleep: the village's three notes again, slow, on a sine, over a harp (level10_boss.js starts
//               it when he is beaten; under ALL MISSIONS COMPLETE the game's own victory tune plays)
// Tunes are written as note names so that they can be read and checked: tools/m10/music-check.mjs counts the bars and
// lists every clash between tune and bass. Nobody had heard them when this was written.
// =====================================================================================================================
{
const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
// 'E5 . A5 . | F#5 Bb4': one word per step, '.' a rest, '|' only for the eye (C4 = 60)
const notes = s => s.split(/\s+/).filter(w => w && w !== '|').map(w => w === '.' ? 0 : 12 * (+w.slice(-1) + 1) + SEMI[w[0]] + (w[1] === '#' ? 1 : w[1] === 'b' ? -1 : 0));
const _ = null;
// one bar (or half bar) of bass per entry: a root played in the shared pattern, or [root, a pattern of its own];
// the pattern's numbers are semitones above the root, null a rest
const bass = (roots, pat) => roots.flatMap(r => { const [root, p] = Array.isArray(r) ? r : [r, pat]; return p.map(o => o == null ? 0 : root + o); });

// ---------------------------------------------------------------------------------------------------------------------
// SNOWFALL VILLAGE: 16 steps a bar at 208, 16 bars (37 s).
// A: G G C D | G Em C-D G     the sleigh tune: three notes up, a little turn, the same a step higher
// B: Em Em C G | Am D G D     long notes over the roofs, then the three notes climb through Am, D and G and the last
//                             bar walks back up to the start
// The hat is the sleigh bells; the kick is a horse at a walk.
// ---------------------------------------------------------------------------------------------------------------------
const SLEIGH = [0, _, _, _, 7, _, _, _, 0, _, _, _, 7, _, 12, _];
TRACKS.toyvillage = {
  bpm: 208, lead: 'triangle',
  bass: bass([43, 43, 48, 50, 43, 40, [48, [0, _, _, _, 7, _, _, _, 2, _, _, _, 9, _, 14, _]], 43, 40, 40, 48, 43, 45, 50, 43, 50], SLEIGH),
  mel: notes(`
    D5 . G5 . B5 . G5 .    D5 . G5 . B5 . . .    |  A5 . B5 . A5 . G5 .    D5 . . . . . D5 .
    E5 . G5 . C6 . G5 .    E5 . G5 . C6 . . .    |  A5 . F#5 . D5 . F#5 .  A5 . . . . . D5 .
    D5 . G5 . B5 . G5 .    D6 . B5 . G5 . . .    |  E5 . G5 . B5 . G5 .    E6 . D6 . B5 . . .
    C6 . . B5 A5 . G5 .    F#5 . A5 . D6 . C6 .  |  B5 . . . G5 . . .      D5 . G5 . . . . .
    B5 . . B5 . . G5 .     E5 . . . G5 . B5 .    |  G5 . . F#5 . . E5 .    B4 . . . . . . .
    C6 . . C6 . . G5 .     E5 . . . G5 . C6 .    |  B5 . . A5 . . G5 .     D5 . . . . . . .
    A5 . C6 . E6 . C6 .    A5 . C6 . E6 . . .    |  D6 . C6 . A5 . F#5 .   D5 . F#5 . A5 . . .
    G5 . B5 . D6 . B5 .    G5 . B5 . D6 . . .    |  D6 . . . A5 . F#5 .    D5 . E5 . F#5 . A5 .`),
  drums: { kick: 'x.......', snare: '....x...........', hat: 'x.xxx.xx' }
};

// ---------------------------------------------------------------------------------------------------------------------
// THE SLED RUN: 16 steps a bar at 280, 8 bars (14 s). Em Em C D | Em Em C B.
// Four bars of gallop (two short, one long: the lead hammers the root while the top note climbs: E G B, the village's
// three notes in the minor), then three bars of falling chords and a bar on the dominant that climbs back in.
// ---------------------------------------------------------------------------------------------------------------------
TRACKS.sledrun = {
  bpm: 280,
  bass: bass([40, 40, 48, 50, 40, 40, 48, 47], [0, _, 0, 12, 0, _, 0, 12, 0, _, 0, 12, 0, _, 0, 12]),
  mel: notes(`
    E5 E5 G5 . E5 E5 B5 .   E5 E5 G5 . B5 . E6 .    |  D6 . B5 . G5 . B5 .     E5 E5 G5 . B5 . G5 .
    C5 C5 E5 . C5 C5 G5 .   C5 C5 E5 . G5 . C6 .    |  D5 D5 F#5 . D5 D5 A5 .  D6 . C6 . A5 . F#5 .
    E6 . . B5 . . G5 .      E6 . . B5 . . G5 .      |  D6 . . B5 . . G5 .      E5 . G5 . B5 . D6 .
    C6 . . G5 . . E5 .      C6 . A5 . G5 . E5 .     |  B4 B4 D#5 . B4 B4 F#5 . B4 B4 A5 . B5 . B5 .`),
  drums: { kick: 'x...', snare: '....x...', hat: 'x.xx' }
};

// ---------------------------------------------------------------------------------------------------------------------
// THE SHRINKING ROOM: a waltz, 12 steps a bar (three beats of four) at 200, 16 bars (29 s).
// A: C C F G | C Am Dm G      a music box: one note a beat going up the chord, then a turn in eighths
// B: Am Em F C | Dm G C G     a falling line, a long note and two short ones, three times; then up through Dm and G
// ---------------------------------------------------------------------------------------------------------------------
const WALTZ = [0, _, _, _, 7, _, 12, _, 7, _, 12, _];
TRACKS.toyroom = {
  bpm: 200, lead: 'triangle',
  bass: bass([48, 48, 41, 43, 48, 45, 50, 43, 45, 40, 41, 48, 50, 43, 48, 43], WALTZ),
  mel: notes(`
    E5 . . . G5 . . . C6 . . .    |  C6 . D6 . E6 . D6 . C6 . G5 .  |  A5 . . . C6 . . . F5 . . .    |  G5 . A5 . B5 . A5 . G5 . D5 .
    E5 . . . G5 . . . C6 . . .    |  E6 . . . C6 . . . A5 . . .     |  F5 . . . A5 . . . D6 . . .    |  B5 . . . G5 . A5 . B5 . D6 .
    C6 . . . . . B5 . A5 . . .    |  B5 . . . . . A5 . G5 . . .     |  A5 . . . . . G5 . F5 . . .    |  G5 . . . E5 . . . C5 . . .
    D5 . F5 . A5 . . . D6 . . .   |  B5 . D6 . G5 . . . B5 . . .    |  C6 . . . G5 . E5 . C5 . . .   |  D5 . . . G5 . B5 . D6 . . .`),
  drums: { kick: 'x...........', hat: '....x...x...' }
};

// ---------------------------------------------------------------------------------------------------------------------
// THE JACK-IN-THE-BOX KING: a jig, 6 steps a bar (two beats of three) at 250, 32 bars (23 s).
// A  (Dm Dm Gm A | Dm Dm Gm-A Dm)  his tune: up the chord with a skip; its last bar is silent, then one high D pops
// B  (F C F A | Bb F Gm A)          the same skip in the major, as if it were all a joke, ending on the dominant
// A' (as A)                         the tune again in running notes; the pop again
// C  (Bb C Dm A | Bb C A A)         the crank is being wound: a chord a bar going up, then one note hammered faster
//                                   and faster up the dominant, and three high Es spring back into bar 1
// The bass is a circus oom-pah (root, fifth), the snare on the second beat.
// ---------------------------------------------------------------------------------------------------------------------
const JIG = [0, _, 12, 7, _, 12], JIG2 = [0, _, 12, 2, _, 14];
TRACKS.jackking = {
  bpm: 250,
  bass: [
    ...bass([50, 50, 43, 45, 50, 50, [43, JIG2], 50], JIG),
    ...bass([41, 48, 41, 45, 46, 41, 43, 45], JIG),
    ...bass([50, 50, 43, 45, 50, 50, [43, JIG2], 50], JIG),
    ...bass([46, 48, 50, 45, 46, 48, 45, 45], JIG)
  ],
  mel: notes(`
    D5 . F5 A5 . F5     |  D5 . F5 A5 . D6     |  Bb5 . G5 Bb5 . D6   |  C#6 . A5 E5 . A5
    D5 . F5 A5 . F5     |  D6 . A5 F5 . D5     |  G5 . Bb5 A5 . C#6   |  . . . D6 . .
    F5 . A5 C6 . A5     |  E5 . G5 C6 . G5     |  A5 . C6 F5 . A5     |  E5 . A5 C#6 . E6
    D6 . Bb5 F5 . Bb5   |  C6 . A5 F5 . A5     |  Bb5 . G5 D5 . G5    |  A5 . C#6 E6 . .
    D5 E5 F5 A5 F5 D5   |  D5 F5 A5 D6 A5 F5   |  G5 Bb5 D6 Bb5 G5 Bb5 |  A5 C#6 E6 C#6 A5 E5
    D5 E5 F5 A5 F5 D5   |  D6 A5 F5 D6 A5 F5   |  G5 Bb5 D6 A5 C#6 E6 |  . . . D6 . .
    Bb4 . D5 F5 . D5    |  C5 . E5 G5 . E5     |  D5 . F5 A5 . F5     |  E5 . A5 C#6 . A5
    D5 . F5 Bb5 . D6    |  E5 . G5 C6 . E6     |  A5 A5 A5 C#6 C#6 C#6 |  E6 E6 E6 . . .`),
  drums: { kick: 'x.....', snare: '...x..', hat: 'x.xx.x' }
};

// ---------------------------------------------------------------------------------------------------------------------
// GOODNIGHT, KING (he has wound down; it plays until the win screen): 16 steps a bar at 160, 8 bars (24 s).
// G C G D | Em C G-D G: the village's three notes, slow, a harp of fifths underneath, hardly a drum.
// ---------------------------------------------------------------------------------------------------------------------
const HARP = [0, _, 7, _, 12, _, 7, _];
TRACKS.toylullaby = {
  bpm: 160, lead: 'sine',
  bass: bass([43, 43, 48, 48, 43, 43, 50, 50, 40, 40, 48, 48, 43, 50, 43, 43], HARP),
  mel: notes(`
    D5 . G5 . B5 . . .   G5 . . . D5 . . .   |  E5 . G5 . C6 . . .   G5 . . . E5 . . .
    D5 . G5 . B5 . . .   D6 . . . B5 . . .   |  A5 . . . F#5 . . .   D5 . . . . . . .
    E5 . G5 . B5 . . .   G5 . . . E5 . . .   |  E5 . G5 . C6 . . .   E6 . . . C6 . . .
    B5 . . . G5 . . .    A5 . . . F#5 . . .  |  G5 . . . . . . .     D5 . G5 . . . . .`),
  drums: { hat: '........x.......' }
};
}
