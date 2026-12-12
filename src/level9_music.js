'use strict';
{
  // The same three notes as the course bells, answered first by the grandstand, then by the camera.
  const call=[72,0,76,0,79,79,0,76,74,0,72,0,67,0,0,0];
  const answer=[69,0,72,0,77,0,76,72,74,0,71,67,72,0,0,0];
  TRACKS.derby={bpm:160,lead:'triangle',mel:[...call,...answer],
    bass:[48,0,55,0,52,0,55,0,50,0,55,0,48,0,55,0,53,0,60,0,53,0,57,0,55,0,50,0,48,0,55,0],
    drums:{kick:'x.......x.......',snare:'....x.......x...',hat:'x.x.x.xx'}};
  TRACKS.derbySprint={bpm:185,lead:'triangle',mel:[...call,77,76,74,72,79,0,81,79,77,76,74,71,72,0,79,0],
    bass:[48,55,60,55,48,55,60,55,50,57,62,57,55,59,62,59],
    drums:{kick:'x...x...x...x.x.',snare:'....x.......x...',hat:'x.xxx.xx'}};
  TRACKS.derbyCamera={bpm:150,lead:'square',mel:[64,0,67,0,70,0,67,0,65,0,68,0,71,0,68,0,67,0,70,0,73,0,70,0,71,0,74,71,67,0,0,0],
    bass:[40,0,47,0,40,0,47,0,41,0,48,0,41,0,48,0,43,0,50,0,43,0,50,0,47,0,54,0,47,0,54,0],
    drums:{kick:'x.......x.......',snare:'....x.......x.x.',hat:'x...x.x.'}};
  // TICKET PUNCH: the derby call an octave down in square notes, with a clunking off-beat.
  TRACKS.derbyPunch={bpm:138,lead:'square',mel:[...call.map(n=>n&&n-12),...answer.map(n=>n&&n-12)],
    bass:[36,0,36,43,0,43,36,0,38,0,38,45,0,45,38,0,41,0,41,48,0,48,41,0,43,0,43,38,0,43,36,0],
    drums:{kick:'x..x....x..x....',snare:'....x.......x.x.',hat:'x.x.x.x.'}};
  // BELLOWS: the three bell notes as an organ waltz.
  TRACKS.derbyOrgan={bpm:150,lead:'sawtooth',mel:[72,0,76,0,79,0,79,0,76,0,72,0,74,0,77,0,81,0,79,0,0,0,0,0,
      76,0,79,0,84,0,83,0,79,0,76,0,77,0,74,0,71,0,72,0,0,0,0,0],
    bass:[48,0,0,0,55,0,55,0,0,0,52,0,50,0,0,0,57,0,53,0,0,0,57,0,48,0,0,0,55,0,52,0,0,0,55,0,43,0,0,0,50,0,48,0,0,0,55,0],
    drums:{kick:'x...........',snare:'....x...x...',hat:'....x...x...'}};
  TRACKS.derbyParade={bpm:148,lead:'triangle',
    mel:[72,76,79,0,76,0,72,0,74,77,81,0,77,0,74,0,79,0,79,81,83,81,79,76,77,74,71,0,72,0,0,0],
    bass:[48,0,55,0,52,0,55,0,50,0,57,0,53,0,57,0,55,0,62,0,55,0,59,0,53,0,55,0,48,0,55,0],
    drums:{kick:'x.......x.......',snare:'....x.......x.xx',hat:'x...x.x.'}};
}
