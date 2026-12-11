'use strict';
// =====================================================================================================================
// Mission 11: PREHISTORIC SEAS, the music (audio.js plays it: one entry per step, MIDI notes, 0 = rest). Four tunes:
//   turtlebeach  Turtle Beach: a calypso in C major on a bell (triangle): up the chord and a skip back
//   longneck     Ride the Long-Neck: a rolling sea song in G major, a long-short swing like a swimming stroke
//   seacave      The Sea Cave: slow and dark in D minor, a drip on the off beat
//   megalodon    the ROBO-MEGALODON: a gallop in E minor, the lead hammering the low note
//   reefboss     the mini-bosses (SCORPIO, KING COIL): a stomping march in A minor, the bass climbing by half steps
// Every tune: 16 steps a bar, 8 bars. Written as note names so they can be read: 'E5 . A5', '.' a rest, '|' for the
// eye only (C4 = 60). Nobody had heard them when this was written.
// =====================================================================================================================
{
const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const notes = s => s.split(/\s+/).filter(w => w && w !== '|').map(w => w === '.' ? 0 : 12 * (+w.slice(-1) + 1) + SEMI[w[0]] + (w[1] === '#' ? 1 : w[1] === 'b' ? -1 : 0));
const _ = null;
const bass = (roots, pat) => roots.flatMap(r => pat.map(o => o == null ? 0 : r + o));

// TURTLE BEACH, 200 bpm: C F G C | Am F G C
TRACKS.turtlebeach = {
  bpm: 200, lead: 'triangle',
  bass: bass([48, 41, 43, 48, 45, 41, 43, 48], [0, _, _, 7, _, _, 12, _, 0, _, _, 7, _, _, 12, _]),
  mel: notes(`
    E5 . G5 . C6 . . G5 . . A5 . G5 . E5 .   |  F5 . A5 . C6 . . A5 . . C6 . A5 . F5 .
    G5 . B5 . D6 . . B5 . . D6 . C6 . B5 .   |  C6 . . . G5 . E5 . C5 . . . . . . .
    A5 . C6 . E6 . . C6 . . D6 . C6 . A5 .   |  F5 . A5 . C6 . . A5 . . G5 . F5 . E5 .
    D5 . G5 . B5 . . D6 . . C6 . B5 . G5 .   |  C6 . . . E6 . . . C6 . . . . . . .`),
  drums: { kick: 'x.....x.', snare: '....x.......x...', hat: 'x.xx' }
};

// RIDE THE LONG-NECK, 230 bpm: G D Em C | G D C D
TRACKS.longneck = {
  bpm: 230,
  bass: bass([43, 50, 40, 48, 43, 50, 48, 50], [0, _, _, 12, _, _, 7, _, 0, _, _, 12, _, _, 7, _]),
  mel: notes(`
    G5 . . B5 . . D6 . . B5 . . G5 . A5 .    |  F#5 . . A5 . . D6 . . A5 . . F#5 . G5 .
    E5 . . G5 . . B5 . . E6 . . D6 . B5 .    |  C6 . . . . . G5 . E5 . . . . . D5 .
    B5 . . D6 . . G6 . . D6 . . B5 . G5 .    |  A5 . . F#5 . . D5 . . F#5 . . A5 . D6 .
    E6 . . C6 . . G5 . . C6 . . E6 . D6 .    |  D6 . . . C6 . . . B5 . . . A5 . . .`),
  drums: { kick: 'x.....x.........', snare: '........x.......', hat: 'x..x..x.' }
};

// THE SEA CAVE, 170 bpm: Dm Bb C A | Dm Bb Gm A
TRACKS.seacave = {
  bpm: 170, lead: 'triangle',
  bass: bass([50, 46, 48, 45, 50, 46, 43, 45], [0, _, _, _, 7, _, _, _, 12, _, _, _, 7, _, _, _]),
  mel: notes(`
    D5 . . . F5 . . . A5 . . . . . G5 .      |  F5 . . . D5 . . . Bb4 . . . . . . .
    C5 . . . E5 . . . G5 . . . C6 . . .      |  A5 . . . . . . . C#5 . . . E5 . . .
    D6 . . . A5 . . . F5 . . . A5 . . .      |  Bb5 . . . F5 . . . D5 . . . F5 . . .
    G5 . . . Bb5 . . . D6 . . . Bb5 . . .    |  A5 . . . E5 . . . C#5 . . . E5 . A4 .`),
  drums: { kick: 'x...............', hat: '......x.......x.' }
};

// THE ROBO-MEGALODON, 290 bpm: Em Em C D | Em Em C B
TRACKS.megalodon = {
  bpm: 290,
  bass: bass([40, 40, 48, 50, 40, 40, 48, 47], [0, _, 0, 12, 0, _, 0, 12, 0, _, 0, 12, 0, _, 0, 12]),
  mel: notes(`
    E5 E5 . E5 G5 . E5 . B5 . A5 . G5 . F#5 .   |  E5 E5 . E5 G5 . E5 . E6 . D6 . B5 . G5 .
    C5 C5 . C5 E5 . C5 . G5 . E5 . C6 . G5 .    |  D5 D5 . D5 F#5 . D5 . A5 . F#5 . D6 . A5 .
    B5 . . B5 . . G5 . E5 . . G5 . . B5 .       |  E6 . . D6 . . B5 . G5 . . A5 . . B5 .
    C6 . . B5 . . G5 . E5 . . G5 . . C6 .       |  B5 . . A5 . . F#5 . D#5 . . F#5 . . B4 .`),
  drums: { kick: 'x...x...', snare: '....x...', hat: 'xx.x' }
};

// THE MINI-BOSSES, 250 bpm: Am Am F E | Am Am Dm E
TRACKS.reefboss = {
  bpm: 250, lead: 'square',
  bass: bass([45, 45, 41, 40, 45, 45, 50, 40], [0, _, 0, _, 12, _, 0, _, 0, _, 0, _, 12, _, 11, _]),
  mel: notes(`
    A4 . C5 . E5 . A5 . G5 . E5 . C5 . E5 .     |  A5 . . . G#5 . . . A5 . C6 . B5 . A5 .
    F5 . A5 . C6 . A5 . F5 . A5 . C6 . D6 .     |  E6 . . . D6 . . . B5 . G#5 . E5 . . .
    A5 . A5 . C6 . A5 . E6 . D6 . C6 . B5 .     |  A5 . . . E5 . . . A5 . . . C6 . . .
    D6 . F6 . D6 . A5 . F5 . A5 . D6 . F5 .     |  E5 . G#5 . B5 . E6 . D6 . B5 . G#5 . E5 .`),
  drums: { kick: 'x...x...x...x.x.', snare: '....x.......x...', hat: 'x.x.' }
};
}
